import { effectPayloads } from '../core/effectPayloads';
import { replaceDefinition } from '../montage/compile';
import {montageTime} from '../montage/sampling';
import { meta } from '../meta';
import type { SkillFlow } from './flows';
import {graphEdges,inspectFlow} from './flows';
import { authored, type UnitObject } from '../objects/catalog';
import { installContent } from '../content';
import { allClasses, allEnemies, getAbility, hasAbility } from '../core/registry';
import { specRole } from '../core/specs';
import {
  SIM_DT,
  type ClassKey,
  type Entity,
  type IGameSession, type IView,
  type Settings,
  type SimEvent,
} from '../core/types';
import { createSession } from '../game/session';
import { defaultSettings, newProfile } from '../meta/profile';
import { roomCastById } from '../run/beats/casts';
import { applyAxis, axes, feedbackFor, liveEvents, type HitFeedback, type SkillAxis } from './axis';
import { createAudio, type SourceAudio } from '../../assets/greywolf/audio.js';
import { contactLayer } from '../audio';
import { sourceCue } from '../audio/greywolfCues';
import { strongestContact } from '../game/feel';
import { isHighlight } from '../game/impact';
import { resolveShape } from '../sim/shapes';
import { KITS } from '../data';
import { PreviewReplay } from './replay';
import { PerspectiveCamera } from 'three';
import { viewportControls } from './viewportControls';
import { buildLayout } from '../run/layout';
installContent();
const players = new Map<string, ClassKey>();
for (const k of KITS) for (const a of k.abilities) players.set(a.id, k.def.key);
const owners = new Map<string, string>();
for (const e of allEnemies()) for (const id of e.abilities) if (!owners.has(id)) owners.set(id, e.id);
export const definition = (id: string) => (hasAbility(id) ? getAbility(id) : roomCastById.get(id)!);
export const category = (id: string) =>
  players.get(id) ?? (id.startsWith('beat.') ? '房间' : id.startsWith('boss.') ? 'Boss' : '敌人与机制');
export function modelFor(id: string) {
  return modelForSkill(id).visual;
}
export function modelForSkill(id: string) {
  const custom = authored.get('skill/' + id);
  if (custom?.kind === 'skill' && custom.base !== id) id = custom.base;
  const k = players.get(id);
  const model = k ?? owners.get(id) ?? 'mob.ember.crusher';
  const unit = authored.get('unit/' + model);
  if (unit?.kind === 'unit') return unit;
  return { model, player: !!k, visual: k ? allClasses().find((c) => c.key === k)!.visual :
    allEnemies().find((e) => e.id === model)!.visual };
}
export type Scenario = 'hit' | 'miss' | 'interrupt' | 'hold' | 'release' | 'health';
export class Preview {
  formation?:import('./formation').Formation;
  private formationTarget?:Entity;
  flow?: SkillFlow;
  flowState = '';
  graphFrame:ReturnType<typeof inspectFlow>;
  private nextStep = 0;
  private graphState = '';
  private graphCount = 0;
  private deadline = 0;
  private waitingRelease = false;
  private hostile!: Entity;
  private session!: IGameSession;
  private replay!: PreviewReplay;
  private simFrame = 0;
  private camera = new PerspectiveCamera(55, 1, .05, 250);
  private navigation: ReturnType<typeof viewportControls>;
  private framed = false;
  private arena?: { seed: number; layout: ReturnType<typeof buildLayout> };
  private layoutFor = (id: string, seed: number) => {
    if (this.arena?.seed !== seed || this.arena.layout.dungeonId !== id) {
      this.arena = {seed, layout: buildLayout(id,seed)};
    }
    // Each simulation owns its doors and collision cells; keep an untouched seed layout.
    return structuredClone(this.arena.layout);
  };
  private simFlow = '';
  private log: Preview['events'] = [];
  private actor!: Entity;
  private target!: Entity;
  private axis!: SkillAxis;
  private settings = defaultSettings();
  private dirty = false;
  preparing = false;
  private visible = false;
  private requestedFrame = 0;
  unit?: UnitObject;
  seed = 242;
  frame = 0;
  scenario: Scenario = 'hit';
  scenarioValue=30;
  get ruler(){
    const a=this.replay?.world.getEntity(this.actor.id)?.action,m=this.axis?.montage;
    if(m&&a&&m.sections[a.section])return {name:m.sections[a.section].name,time:montageTime(a,m)};
  }
  private held(){
    if(this.scenario==='hold'||this.scenario==='release'){
      this.actor.loadout.a1=this.axis.id;
      this.actor.intent.held=this.simFrame<this.scenarioValue?1<<2:0;
    }
  }
  distance = 2.3;
  shape = true;
  selectedEvent?: string;
  quality: Settings['quality'] = 'low';
  readonly events: { frame: number; type: string; key?: string; contact?: boolean; feedback?: HitFeedback }[] = [];
  private audio?: SourceAudio;
  private variation = 0;
  private audible = false;
  audition(enabled: boolean) {
    this.audible = enabled;
    if (enabled) (this.audio ??= createAudio()).unlock();
  }
  private playContact(events: SimEvent[]) {
    if (!this.audible || !this.audio || this.quality === 'low') return;
    const player = this.replay.playerId;
    const peak = events.find((e): e is Extract<SimEvent,{type:'damage'}>=>e.type==='damage' && isHighlight(e,player));
    const hit = peak ?? strongestContact(events,player);
    if (!hit) return;
    const layer = contactLayer(hit, this.replay, !!peak, this.variation);
    if (!layer) return;
    this.variation++;
    this.audio.play(sourceCue(layer.key), {gain:layer.gain, pitch:layer.pitch});
  }
  constructor(private canvas: HTMLCanvasElement, private view: IView) {
    this.navigation = viewportControls(this.camera, canvas, () => {
      this.view.setPreviewCamera?.(this.camera.position, this.navigation.target);
      this.paint();
    });
    this.settings = { ...this.settings, quality: this.quality };
    const host = canvas.parentElement!;
    let initialized = false;
    const resize = (width: number, height: number) => {
      this.visible = width >= 1 && height >= 1;
      if (!this.visible) return;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      if (!initialized) {
        this.view.init(canvas, this.settings);
        initialized = true;
      }
      this.view.resize(width, height);
      if (this.axis) this.seek(this.requestedFrame);
    };
    resize(host.clientWidth, host.clientHeight);
    new ResizeObserver(([entry]) => resize(entry.contentRect.width, entry.contentRect.height)).observe(host);
  }
  load(axis: SkillAxis) {
    this.axis = axis;
    this.dirty = true;
    this.frame = 0;
    this.requestedFrame = 0;
    this.events.length = 0;
  }
  cameraPose() {
    return { position:this.camera.position.clone(),target:this.navigation.target.clone() };
  }
  restoreCamera(pose:ReturnType<Preview['cameraPose']>) {
    this.camera.position.copy(pose.position);
    this.navigation.target.copy(pose.target);
    this.framed=true;
    this.navigation.update();
    this.view.setPreviewCamera?.(this.camera.position,this.navigation.target);
  }
  reset() {
    this.dirty = false;
    this.flowState = '';
    this.nextStep = 0;
    this.graphState='';this.graphCount=0;
    this.deadline = 0;
    this.waitingRelease = false;
    const route = this.flow;
    const ownerClass =
      route && allClasses().find((c) => c.key === route.owner || c.specs?.some((s) => s.id === route.owner));
    const ownerEnemy = route && allEnemies().find((e) => e.id === route.owner);
    const a = this.axis;
    axes.set(a.id, a);
    const object = authored.get('skill/' + a.id);
    const def = applyAxis(definition(a.id), a),
      cls = this.unit?.player
        ? (this.unit.id as ClassKey)
        : (ownerClass?.key ?? players.get(object?.kind === 'skill' ? object.base : a.id) ?? 'tank');
    // The preview runs in its own page. Cache lookups in the actor graph read the same draft as the simulation.
    if(!a.display){delete def.display;delete definition(a.id).display;}
    if(!a.powerEnvelope){delete def.powerEnvelope;delete definition(a.id).powerEnvelope;}
    replaceDefinition(definition(a.id), def);
    this.settings = { ...this.settings, quality: this.quality };
    this.view.applySettings(this.settings);
    const spec = ownerClass?.specs?.find((s) => s.id === route?.owner)?.index ?? 0;
    const s = (this.session = createSession(
      {
        dungeonId: 'dg.emberfall',
        classKey: cls,
        spec,
        role: specRole({ classKey: cls, spec }),
        depth: 1,
        seed: this.seed,
        partyMode: 'solo',
      },
      newProfile(this.settings), false, this.layoutFor,
    ));
    const w = s.world,
      p = s.player;
    p.brain = null;
    for (const e of [...w.hostiles()]) w.despawn(e.id);
    const dist = this.scenario === 'miss' ? Math.max(14, def.range + 4) : this.distance;
    const center = w.layout.rooms.find((r) => r.kind === 'boss')!.center;
    const formation=this.formation;
    const placed=(v:{x:number;z:number})=>({x:center.x+v.x,z:center.z+v.z});
    w.teleport(p, w.nearestWalkable(formation?placed(formation.player):center, p.radius), 0);
    const enemy = w.spawnEnemy(
      this.unit && !this.unit.player
        ? this.unit.id
        : (ownerEnemy?.id ?? owners.get(a.id) ?? 'mob.ember.crusher'),
      w.nearestWalkable(formation?placed(formation.enemy):{ x: p.pos.x, z: p.pos.z + dist }, 0.75),
    );
    enemy.brain = null;
    this.actor = (this.unit ? this.unit.player : players.has(a.id) || object?.kind === 'skill') ? p : enemy;
    this.hostile = this.actor === p ? enemy : p;
    if (route) {
      this.actor.custom.phase = route.phase ?? 1;
      this.actor.specId = ownerClass ? route.owner : this.actor.specId;
      this.hostile.stats.maxHp = Math.max(this.hostile.stats.maxHp, this.actor.stats.power * 250);
      this.hostile.hp = this.hostile.stats.maxHp;
    }
    this.target = def.targeting === 'ally' ? this.actor : this.actor === p ? enemy : p;
    this.target.hp = Math.max(1, Math.floor(this.target.stats.maxHp * 0.55));
    const payload = effectPayloads([...(def.effects ?? []), ...(def.channelEffects ?? [])]);
    this.formationTarget=undefined;
    if(formation){
      const staged=new Map<string,Entity>([['player',p],['enemy',enemy]]);
      for(const extra of formation.extras){
        const pos=w.nearestWalkable(placed(extra),.6);
        const actor=extra.side==='enemy'?w.spawnEnemy(extra.unit,pos):w.spawnPartyMember(meta.buildMemberSpec(newProfile(this.settings),extra.unit as ClassKey,{isPlayer:false,playerRole:specRole({classKey:cls,spec})}),pos,0);
        actor.brain=null;if(extra.side==='friend')actor.hp*=.6;staged.set(extra.key,actor);
      }
      const chosen=staged.get(formation.target??'');
      if(chosen && (def.targeting==='ally'?chosen.team===this.actor.team:chosen.team!==this.actor.team)){this.target=chosen;this.formationTarget=chosen;}
    } else if (payload.some((e) => e.type === 'chain' || e.type === 'pulseWave')) {
      // Stage a diagonal so neighbouring recipients are visible from the player's orbit.
      for (const [i, cls] of (['healer', 'dps'] as const).entries()) {
        const z = p.pos.z + 2 + i * 2;
        const ally = w.spawnPartyMember(
          meta.buildMemberSpec(newProfile(this.settings), cls, { isPlayer: false, playerRole: 'tank' }),
          w.nearestWalkable({ x: p.pos.x - 2.4 - i * 1.5, z }, 0.5),
          0,
        );
        ally.brain = null;
        ally.hp *= 0.42 + i * 0.1;
        const mob = w.spawnEnemy(
          'mob.ember.thrall',
          w.nearestWalkable({ x: p.pos.x + 2.4 + i * 1.4, z: z + 1 }, 0.5),
        );
        mob.brain = null;
      }
    }
    if (formation)w.teleport(this.actor,this.actor.pos,Math.atan2(this.target.pos.x-this.actor.pos.x,this.target.pos.z-this.actor.pos.z));
    else if (this.actor !== p) w.teleport(enemy, enemy.pos, Math.PI);
    this.actor.abilities = [
      ...this.actor.abilities.filter((x) => x.def.id !== a.id),
      { def, cooldownLeft: 0, lockout: 0, charges: 1 },
    ];
    if (route)
      for (const id of route.steps) {
        if (this.actor.abilities.some((k) => k.def.id === id)) continue;
        const d = definition(id);
        this.actor.abilities.push({ def: d, cooldownLeft: 0, lockout: 0, charges: d.charges ?? 1 });
      }
    if (route?.trigger === 'wounded' || route?.trigger === 'defend') this.actor.hp *= 0.45;
    this.actor.resource = Math.max(def.cost ?? 0, this.actor.stats.maxResource);
    this.frame = this.simFrame = 0;
    if(this.scenario==='health')this.target.hp=Math.max(1,this.target.stats.maxHp*Math.min(100,this.scenarioValue)/100);
    this.held();
    const sameArena = this.replay?.options.dungeonId === s.options.dungeonId && this.replay.options.seed === s.options.seed;
    this.replay = new PreviewReplay(s, sameArena ? this.replay.world.layout : undefined);
    this.log = [];
    this.events.length = 0;
    w.onEvent((e) => this.record(e));
    if (route) this.fireStep();
    else {
      const used = w.tryUseAbility(this.actor, a.id, {
        yaw: this.actor.yaw, targetId: this.target.id, point: { ...this.target.pos },
      });
      if (!used) this.log.push({ frame: 0, type: '施放受限 · ' + w.canUse(this.actor, a.id) });
    }
    this.simFlow = this.flowState;
    this.replay.record([], this.simFlow, this.target.id, this.log.length,route?.edges?inspectFlow(w,this.actor):undefined);
    this.replay.show(0);
    if (sameArena) this.view.rewindPreview!(this.replay, true);
    else this.view.setSession(this.replay, true);
    this.prepareScene(s, !sameArena);
    this.paintShape();
  }
  private sceneGeneration = 0;
  private sceneReady?: Promise<void>;
  private sceneQuality?: Settings['quality'];
  private catalogue?: IterableIterator<string>;
  private warmingCatalogue = false;
  private lastActivity = 0;

  private async warmCatalogue() {
    if (this.warmingCatalogue || !this.catalogue) return;
    this.warmingCatalogue = true;
    try {
      for (;;) {
        await new Promise<void>(resolve => {
          if (window.requestIdleCallback) window.requestIdleCallback(() => resolve(), {timeout:1000});
          else window.setTimeout(resolve, 32);
        });
        if (document.hidden || !this.visible || this.preparing || performance.now() - this.lastActivity < 300) {
          await new Promise(resolve => setTimeout(resolve, 350));
          continue;
        }
        // Skip shared, already-hot variants in small batches. Leave at most one
        // background skill in the compiler queue when the user requests another.
        for (let i = 0; i < 8; i++) {
          const next = this.catalogue.next();
          if (next.done) { this.catalogue = undefined; return; }
          const job = this.view.prewarmPreview?.([next.value]);
          if (job) {
            await job.catch(error => console.warn('预热特效', next.value, error));
            break;
          }
        }
      }
    } finally { this.warmingCatalogue = false; }
  }
  private prepareScene(s: IGameSession, newScene: boolean) {
    const generation = ++this.sceneGeneration;
    if (newScene) this.view.resize(this.canvas.parentElement!.clientWidth, this.canvas.parentElement!.clientHeight);
    if (!this.framed) {
      const {x,z} = s.player.pos, y = s.player.pos.y ?? 0;
      this.navigation.target.set(x, y+1.2, z);
      this.camera.position.set(x-1.4,y+3.85,z-5.8);
      this.navigation.update();
      this.framed = true;
    }
    const screen = this.canvas.parentElement!;
    if (newScene || this.sceneQuality !== this.quality) {
      this.sceneQuality = this.quality;
      const ready = Promise.resolve(this.view.entryReady?.()).finally(() => {
        if (this.sceneReady === ready) this.sceneReady = undefined;
      });
      this.sceneReady = ready;
      this.catalogue = axes.keys();
    }
    const ids = this.flow?.steps ?? [this.axis.id];
    // The native scene compiler and spell samples both bind scratch render targets.
    // Finish the initial scene pass before giving the same device to spell warm-up.
    const warm = () => this.sceneGeneration === generation ? this.view.prewarmPreview?.(ids) : undefined;
    const ready = this.sceneReady ? this.sceneReady.then(warm) : warm();
    this.preparing = !!ready;
    if (!ready) {
      delete screen.dataset.loading;
      void this.warmCatalogue();
      return;
    }
    screen.dataset.loading = this.sceneReady ? '正在准备预览场景…' : '正在预热此技能的特效…';
    ready.catch(error => {
      if (this.sceneGeneration === generation) console.error(error);
    }).finally(() => {
      if (this.sceneGeneration !== generation) return;
      this.preparing = false;
      delete screen.dataset.loading;
      this.paint();
      void this.warmCatalogue();
    });
  }
  private fireStep() {
    const flow = this.flow;
    if (!flow || this.nextStep >= flow.steps.length || this.waitingRelease || this.flowState.startsWith('停止'))
      return;
    if(flow.edges && this.graphState){
      const edge=graphEdges(this.session.world,this.actor)[0];
      if(!edge){
        if(!flow.edges.some(e=>e.from===this.graphState||e.from==='*'))this.flowState=`已完成 ${this.graphCount} 招`;
        else if(this.simFrame>this.deadline)this.flowState='停止 · 未满足转移条件';
        return;
      }
      this.nextStep=flow.steps.indexOf(edge.to);
    }
    const id = flow.steps[this.nextStep],
      def = this.actor.abilities.find((s) => s.def.id === id)!.def;
    const candidate=this.formationTarget;
    const target=candidate && (def.targeting==='ally'?candidate.team===this.actor.team:candidate.team!==this.actor.team)?candidate:def.targeting === 'ally' ? this.actor : this.hostile;
    this.target = target;
    const w = this.session.world;
    const aim = { yaw: this.actor.yaw, targetId: target.id, point: { ...target.pos } };
    if (this.nextStep > 0 && this.simFrame > this.deadline) {
      this.flowState = '停止 · 超出续招时限';
      return;
    }
    this.waitingRelease = true;
    if (!w.tryUseAbility(this.actor, id, aim)) {
      this.waitingRelease = false;
      const check = w.canUse(this.actor, id);
      if (check !== 'busy' && check !== 'locked') {
        this.flowState = `停止 · ${id} · ${check}`;
      }
      return;
    }
    if (this.waitingRelease) this.flowState = `第 ${this.nextStep + 1}/${flow.steps.length} 招 · ${id}`;
  }
  paint() {
    if (this.visible && this.session) this.view.render(0, 0, 1);
  }
  private record(e: SimEvent) {
    const types = [
      'abilityStart',
      'abilityRelease',
      'damage',
      'heal',
      'projectileSpawn',
      'projectileHit',
      'abilityPulse',
      'zoneSpawn',
      'zoneArmed',
      'zoneEnd',
      'objectFx',
      'skillCamera',
      'presentationCue',
      'skillLink',
      'skillWave',
      'interrupted',
      'abilityEnd',
    ];
    const flow = this.flow;
    if (flow && 'id' in e && e.id === this.actor.id) {
      if (e.type === 'interrupted') {
        this.flowState = '停止 · 已打断';
        this.waitingRelease = false;
      }
      if (e.type === 'abilityRelease' && flow.steps[this.nextStep] === e.abilityId) {
        if(flow.edges){
          this.graphState=e.abilityId;this.graphCount++;this.waitingRelease=false;
          this.deadline=this.simFrame+Math.ceil(60*Math.max(flow.window,...flow.edges.map(edge=>edge.end)));
          this.flowState=`状态 ${e.abilityId} · 已释放 ${this.graphCount} 招`;
        }else{
        this.nextStep++;
        this.deadline = this.simFrame + Math.ceil(flow.window * 60);
        this.waitingRelease = false;
        this.flowState =
          this.nextStep === flow.steps.length
            ? `已完成 ${this.nextStep} 招`
            : `已释放 ${this.nextStep}/${flow.steps.length} 招`;
        }
      }
    }
    if (
      !types.includes(e.type) ||
      ('abilityId' in e && e.abilityId !== this.axis.id && !(e.abilityId && flow?.steps.includes(e.abilityId)))
    )
      return;
    this.log.push({
      frame: this.simFrame,
      type: e.type,
      key: flow && 'abilityId' in e ? e.abilityId : e.timelineKey,
      contact: e.type === 'damage' && e.amount > 0,
      feedback: e.type === 'damage' ? feedbackFor(e) : undefined,
    });
  }
  private paintShape() {
    const state = this.replay.world;
    const actor = state.getEntity(this.actor.id), target = state.getEntity(state.state.target);
    const events = liveEvents(this.axis);
    const entry = events.find((k) => k.key === this.selectedEvent) ?? events.find((k) => 'shape' in k.effect);
    const shape =
      entry && 'shape' in entry.effect
        ? entry.effect.shape
        : entry?.effect.type === 'projectile'
          ? { kind: 'line' as const, length: entry.effect.range, width: entry.effect.radius * 2 }
          : null;
    this.view.setGroundPreview?.(
      this.shape && shape && actor && target
        ? resolveShape(shape, actor.pos, actor.yaw, target.pos, target)
        : null,
    );
  }
  seek(frame: number, playing = false) {
    this.lastActivity = performance.now();
    this.requestedFrame = frame;
    if (!this.visible) return;
    if (this.dirty) this.reset();
    this.flowState = this.simFlow;
    while (this.simFrame < frame) {
      this.simFrame++;
      this.held();
      if (this.scenario === 'interrupt' && this.simFrame === Math.max(1, Math.floor(this.axis.windup * 30)))
        this.session.world.interrupt(this.actor, { force: true });
      if (this.flow) this.fireStep();
      const events = this.session.step();
      this.replay.record(events, this.flowState, this.target.id, this.log.length,this.flow?.edges?inspectFlow(this.session.world,this.actor):undefined);
    }
    this.simFlow = this.flowState;
    const audition = playing && frame >= this.frame && frame - this.frame <= 60;
    if (frame < this.frame || frame - this.frame > 60) {
      this.frame = this.replay.restoreBefore(frame);
      this.view.rewindPreview!(this.replay);
      // Restore long-lived casts before their subsequent release/interrupt events are delivered.
      if (this.frame) this.view.render(0, 0, 1, false);
    }
    // Jump across quiet spans, but deliver each recorded event at its own tick.
    while (this.frame < frame) {
      let next = this.frame + 1;
      const limit = Math.min(frame, this.frame + 6);
      while (next < limit && !this.replay.frames[next].events.length && !this.replay.frames[next+1].events.length) next++;
      const elapsed = (next - this.frame) * SIM_DT;
      this.frame = next;
      this.replay.show(next);
      this.view.handleEvents(this.replay.frames[next].events);
      if (audition) this.playContact(this.replay.frames[next].events);
      this.view.render(elapsed, elapsed, 1, false);
    }
    const state = this.replay.frames[frame];
    this.flowState = state.flow;
    this.graphFrame=state.graph;
    this.events.length = Math.min(this.events.length, state.logLength);
    while (this.events.length < state.logLength) this.events.push(this.log[this.events.length]);
    this.paintShape();
    this.view.render(0, 0, 1);
  }
}
