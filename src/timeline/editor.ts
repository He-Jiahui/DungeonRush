import {dataGroups,gameplayEntries,gameplayValue,overrideGameplay,fullGameplay,type DataValue} from '../objects/gameplayData';
import {dataRoots} from '../objects/dataSchema';
import {inspectData} from '../objects/dataInspector';
import {worldContent,sceneAsset,saveWorldAsset,nativeSceneId} from '../objects/worldContent';
import {scenePage} from '../objects/scenePage';
import {dungeonPage} from '../objects/dungeonPage';
import {BLUEPRINTS} from '../run/dungeons';
import {summonInspector} from './summonInspector';
import {volumeEditor} from './volumeEditor';
import {statusPage} from '../objects/statusPage';
import {allStatuses,getStatus,hasStatusDef} from '../core/registry';
import {statusName} from '../ui/content';
import {statusAssets,readStatusAsset,storeStatusAsset,nativeStatus} from '../objects/statusLibrary';
import { installFlowPanel } from './flowPanel';
import { editPhase, minimumRecovery, moveAxisItems, setClipDuration, trimAxisItem, type Edge } from './timingEdits';
import { editorAxis, editTracks, laneKeys, removeItems, removeLane, removePhase, splitRepeats } from './trackEdits';
import { detailsFilter, installEditorMenus, installOutline } from './editorChrome';
import {skillProperties} from './skillProperties';
import { jsonSheet } from './jsonSheet';
import {channelNames, localTime, recordKey, sampleChannel, type Channel} from './automation';
import {automationControls, drawCurveTrack} from './curveTrack';
import {retimeKeys,trimKeys} from './automation';
import { currentObject, editObjectJSON } from '../objects/workbench';
import {installContextMenus} from './contextMenus';
import {battles,storeBattle,eraseBattle} from '../objects/battleAssets';
import {battlePage} from '../objects/battlePage';
import {sourceModel,putModel,modelRecords} from '../objects/modelCatalog';
import {editorModels,modelMotions} from '../objects/modelLibrary';
import {motionRig,bakeRetarget,sourceDuration as motionLength} from '../objects/retargetMotion';
import {nativeMotionRecords,nativeSource,nativeMotionFamily,shippedMotions,hasNativeMotion,installNativeMotion} from './assets';
import {formationEditor,type Formation} from './formation';
import { contentBrowser, chooseAsset, dialogPage, command, dropRef, refKey, type AssetEntry, type AssetRef } from './contentBrowser';
import { assetLinks } from './assetLinks';
import { units } from '../objects/install';
import { iconArt, statusArtId } from '../ui/iconArt';
import { glyph, skillGlyphDef, symbol } from '../ui/glyphs';
import { illustration } from '../ui/astraArt';
import { modelPage,leaveModelPage } from './modelPage';
import { ITEM_BASES,equipmentTemplates } from '../data/items';
import { gearPage } from '../objects/gearPage';
import {gearPowers} from '../data/gear/powers';
import {importModel,importedModels,modelServer} from '../objects/importedModel';
import {activeProject,currentAsset} from '../objects/project';
import {bakedMotions} from '../objects/motionData';
import {replaceReferences,builtInAsset} from '../objects/assetOperations';
import {askValues} from '../objects/workbench';
import {previewObjectDrafts} from '../objects/workbench';
import {installEquipment,gearIconId,equipmentReplacements,getItemBase} from '../data/items';
import {compatibleEquipment} from '../data/gear/replacements';
import {RigLibrary} from '../view/rig';
import {PRESETS} from '../audio/presets';
import {readPackage,uploadModel} from '../objects/modelPackage';
import { assetReference,configureReferences } from './assetReference';
import { showWorkspace } from './workspace';
import { motionThumb } from '../objects/modelStage';
import { trackDialog, laneColors } from './trackDialog';
import { axisTracks, trackOf, itemKind, trackKindNames, type AxisTrack, type TrackKind } from './axis';
import {flowAssetId,type SkillFlow} from './flows';
import { activate, currentTarget, remoteRevision,rememberDeleted,undoDeleted } from '../objects/connection';
import { validateProject } from '../objects/projectValidation';
import { serverPanel } from '../objects/serverPanel';
import type { ProjectConfig } from '../objects/project';
import nativeAxes from '../data/skill-axes';
import { projectObjects, fileDownload, acceptSavedObjects } from '../objects/workbench';
import {
  packSkill,
  importObjects,
  setupObjects,
  openObject,
  createSkill,
  saveSkillObject,
  menu,
  speedValue,
  trimValues,
  favorite,
  starred,
  fxIds,
  thumb,
  objectFields,
  button,
  libraryTiming,
} from '../objects/workbench';
import { authored, fxObject, sourceDuration } from '../objects/catalog';
import { recipe, selectionNames, schools, shape as makeShape } from '../objects/recipes';
import { anchors, axes, clipSpan, clipTime, eventTime, maxFxCount, type SkillAxis, type AxisClip, type BattleKey } from './axis';
import { motionAssets, parts, compatibleMotion } from './assets';
import { validateAxis } from './validate';
import { category, definition, modelForSkill, Preview, type Scenario } from './preview';
import { createCanvasView } from '../view';
import { abilityName } from '../ui/content';
import { CLIPS } from '../view/anim';
import { CORE_CASTS, CLASS_CASTS, CORE_RELEASES, CLASS_RELEASES } from '../view/presets';
import { enemyLooks } from '../art/actorModels';
import type { EffectDef, Settings } from '../core/types';
import { CLASS_ROLE,type ClassKey } from '../core/types';
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const input = (id: string) => el<HTMLInputElement>(id),
  select = (id: string) => el<HTMLSelectElement>(id);
const baseline = new Map([...axes].map(([id, a]) => [id, structuredClone(a)]));
const drafts = new Map<string, SkillAxis>();
const phases = { windup: '前摇', release: '释放', channel: '引导', pulse: '每次脉冲', recovery: '后摇' };
const triggers = { start: '起手', release: '释放', hit: '实际命中', pulse: '实际脉冲', projectile: '弹体生成' };
const sockets = {
  caster: '施法者',
  weapon: '武器',
  handR: '右手',
  handL: '左手',
  target: '目标',
  ground: '瞄准地面',
  projectile: '弹体',
};
const snap = (s: number) => Math.max(0, Math.round(s * 60) / 60);
const pretty = (v: unknown) => JSON.stringify(v, null, 2) + '\n';
let axis = structuredClone(axes.get(currentAsset('skill','tank.slam'))!),
  selected = 'skill',
  asset = 'slash',
  frame = 0,
  playing = false,
  acc = 0,
  last = 0;
let undo: SkillAxis[] = [],
  redo: SkillAxis[] = [],
  previewAxis = axis;
const surface = await createCanvasView(document.querySelector<HTMLCanvasElement>('.screen canvas')!, 'editor');
const preview = new Preview(surface.canvas, surface.view);
preview.load(previewAxis);
function status(s: string, error = false) {
  const o = el('status');
  o.textContent = s;
  o.classList.toggle('error', error);
}
function opts(s: HTMLSelectElement, entries: [string, string][], value?: string) {
  s.replaceChildren(...entries.map(([id, name]) => new Option(name, id)));
  if (value !== undefined) s.value = value;
}
const entries = (v: readonly string[]): [string, string][] => v.map((x) => [x, x]);
function report(e: unknown) {
  status(e instanceof Error ? e.message : String(e), true);
}
function skillList() {
  const q = input('find').value.toLowerCase(),
    g = select('group').value;
  opts(
    select('skills'),
    [...baseline.keys()]
      .filter(
        (id) => currentAsset('skill',id)===id && (!g || category(id) === g) && `${id} ${abilityName(definition(id))}`.toLowerCase().includes(q),
      )
      .map((id) => [id, `${abilityName(definition(id))} · ${id}`]),
    axis.id,
  );
}
function changeSkill(id: string) {
  multi.clear();
  if (axis.id !== id) skillViews.set(axis.id,{ selected,frame,undo,redo,activeLane,camera:preview.cameraPose(),zoom:input('axisZoom').value });
  activeLane = '';
  if (preview) preview.unit = undefined;
  select('skills').value = id;
  axis = structuredClone(drafts.get(id) ?? baseline.get(id)!);
  preview.formation=formations.get(id);
  const saved = skillViews.get(id);
  selected = saved?.selected ?? 'skill';
  undo = saved?.undo ?? [];
  redo = saved?.redo ?? [];
  frame = saved?.frame ?? 0;
  activeLane = saved?.activeLane ?? '';
  input('axisZoom').value=saved?.zoom??'1';
  if(saved)preview.restoreCamera(saved.camera);
  load();
  render();
  status(drafts.has(id) ? '已恢复草稿' : '已载入');
}
let activeFlow: SkillFlow | undefined;
let playbackRequest = 0;
let scrubRequest = 0;
const motionTiming = new Map<string, { speed: number; trim: number; duration: number }>();
let reloadTimer = 0;
function load() {
  activeFlow = undefined;
  if (preview) preview.flow = undefined;
  stop();
  previewAxis = axis;
  preview?.load(axis);
  clearTimeout(reloadTimer);
  reloadTimer = window.setTimeout(() => {
    if (previewAxis === axis && !playing) seek(frame);
  }, 180);
}
function edit(fn: (a: SkillAxis) => void, replace = false) {
  let next = structuredClone(axis);
  const linked=new Map<string,{id:string;payload:string}>();
  for(const e of next.events){
    const asset=e.eventAsset&&battles.get(e.eventAsset.id);
    if(asset){e.effect=structuredClone(asset.effect);linked.set(e.key,{id:asset.id,payload:JSON.stringify(asset.effect)});}
  }
  if (replace) fn(next);
  else next = editTracks(next, fn);
  for(const e of next.events){
    const before=linked.get(e.key);
    if(before&&e.eventAsset?.id===before.id&&JSON.stringify(e.effect)!==before.payload)delete e.eventAsset;
  }
  if (next.motion) {
    if (next.recovery !== axis.recovery) {
      const last = Math.floor(next.recovery * 60 + 1e-8);
      next.motion.link = Math.min(next.motion.link, last);
      next.motion.dodge = Math.min(next.motion.dodge, last);
    }
    next.motion.windup = next.windup * 60;
    next.motion.recover = next.recovery * 60;
  }
  undo.push(axis);
  if (undo.length > 60) undo.shift();
  redo = [];
  axis = next;
  drafts.set(axis.id, axis);
  document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'skill',id:axis.id,name:axis.display?.name??abilityName(definition(axis.id))}}));
  load();
  render();
  status('草稿已修改');
}
function history(from: SkillAxis[], to: SkillAxis[]) {
  const a = from.pop();
  if (a) {
    multi.clear();
    to.push(axis);
    axis = a;
    drafts.set(a.id, a);
    document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'skill',id:a.id,name:a.display?.name??abilityName(definition(a.id))}}));
    load();
    render();
    status('草稿已修改');
  }
}
function eventSpan(key:BattleKey){
  const e=(key.eventAsset&&battles.get(key.eventAsset.id)?.effect)??key.effect;
  return e.type==='summon'?e.lifetime??undefined:e.type==='hitVolume'&&e.duration>0?e.duration:undefined;
}
function endTime() {
  const current = previewAxis;
  if (activeFlow)
    return Math.max(
      2,
      activeFlow.steps.reduce((total, id) => {
        const a = axes.get(id)!;
        return total + a.windup + a.recovery + (a.channel?.duration ?? 0) + 0.1;
      }, 0) + 1,
    );
  return Math.max(
    1.2,
    current.windup + current.recovery + (current.channel?.duration ?? 0) + 0.5,
    current.windup + (current.channel?.interval ?? 0) + .2,
    (current.motion?.buffer ?? 0) / 60 + .2,
    ...current.events.map(e=>eventTime(current,e)+(eventSpan(e)??0)+.2),
    ...current.clips.map((c) => clipTime(current, c) + clipSpan(c) + 0.2),
  );
}
function stop() {
  cancelAnimationFrame(scrubRequest);
  cancelAnimationFrame(playbackRequest);
  playing = false;
  el('play').textContent = '播放';
}
function currentPreview() {
  preview.scenario = select('scenario').value as Scenario;
  preview.distance = Number(input('distance').value);
  preview.quality = select('quality').value as Settings['quality'];
  preview.shape = input('shapes').checked;
  preview.selectedEvent = selected;
  return preview;
}
function seek(n: number) {
  try {
    validateAxis(previewAxis);
    frame = Math.max(0, Math.min(Math.round(n), Math.ceil(endTime() * 60)));
    currentPreview().seek(frame);
    clock();
  } catch (e) {
    stop();
    report(e);
  }
}
function play() {
  if (playing) {
    stop();
    return;
  }
  if (frame >= Math.ceil(endTime() * 60)) frame = 0;
  seek(frame);
  if (el('status').classList.contains('error')) return;
  playing = true;
  acc = 0;
  last = performance.now();
  el('play').textContent = '暂停';
  playbackRequest = requestAnimationFrame(tick);
}
function tick(now: number) {
  if (!playing) return;
  if (preview.preparing) {
    last = now;
    playbackRequest = requestAnimationFrame(tick);
    return;
  }
  acc += Math.min(0.1, (now - last) / 1000) * 60 * Number(select('speed').value);
  last = now;
  if (acc >= 1) {
    const steps = Math.floor(acc);
    acc -= steps;
    const end = Math.ceil(endTime() * 60);
    const next = frame + steps;
    seek(input('loop').checked ? next % (end + 1) : Math.min(next, end));
    if (!input('loop').checked && next >= end) stop();
  }
  if (playing) playbackRequest = requestAnimationFrame(tick);
}
function clock() {
  updateAnimatedFields();
  if(activeFlow?.edges){
    const debug=preview.graphFrame;
    for(const b of document.querySelectorAll<HTMLElement>('.flow-graph [data-state]'))b.classList.toggle('running',b.dataset.state===debug?.state);
    for(const line of document.querySelectorAll<SVGPathElement>('.flow-graph path[data-edge]')){
      const index=Number(line.dataset.edge);
      const reason=debug?.reasons[index]??'等待起手';line.classList.toggle('last-transition',debug?.taken===index);
      line.querySelector('title')!.textContent=reason||'条件已满足';
    }
    const note=document.querySelector<HTMLElement>('.flow-inspector [data-conditions]');
    if(note)note.textContent=debug?activeFlow.edges.map((edge,i)=>({edge,reason:debug.reasons[i]})).filter(({edge})=>edge.from===debug.state||edge.from==='*')
      .map(({edge,reason})=>`${edge.to} · ${reason||'条件已满足'}`).join('\n'):'';
  }
  el('flowNow').textContent = activeFlow ? activeFlow.name + ' · ' + (preview?.flowState ?? '') : '';
  el('time').textContent = `${frame} F · ${(frame / 60).toFixed(3)} s`;
  input('scrub').value = String(frame);
  el('lanes').style.setProperty('--playhead', `${(frame / (endTime() * 60)) * 100}%`);
  el('log').textContent =
    preview?.events
      .slice(-9)
      .map((e) => `${e.frame}F ${e.type}${e.key ? ' · ' + e.key : ''}`)
      .join('　') ?? '';
}
const assetsPerPage = 8;
let assetPage = 0;
function choicesFor(kind: string): [string, string][] {
  if(kind==='timing')return Object.entries(windowLabels);
  if(kind==='presentation')return [['camera','镜头震动与推拉'],['soundCue','空间音效'],['hitPause','打击停顿'],...choicesFor('fx')];
  if (kind === 'fx') {
    const draftFx=projectObjects().filter(o=>o.kind==='fx');
    return [...new Map([...fxIds().map(k=>[k,fxObject(k)?.name??parts[k as keyof typeof parts]??k] as [string,string]),...draftFx.map(o=>[o.id,o.name] as [string,string])])];
  }
  if (kind === 'battle') return [...battles.values()].map(e=>[e.id,e.name]);
  return modelMotions(modelForSkill(axis.id));
}
function thumbnail(kind: string, id: string, refresh = false) {
  return kind === 'fx' ? thumb(id, refresh) : motionThumb(modelForSkill(axis.id), id, refresh);
}
function assets() {
  const kind = select('kind').value, query = input('searchAsset').value.toLowerCase();
  let items = choicesFor(kind);
  if (input('favorites').checked) items = items.filter(([k]) => starred(k));
  items = items.filter(([k, v]) => (k + v).toLowerCase().includes(query));
  const pages = Math.ceil(items.length / assetsPerPage);
  assetPage = Math.max(0, Math.min(assetPage, pages - 1));
  const visible = items.slice(assetPage * assetsPerPage, (assetPage + 1) * assetsPerPage);
  if (!visible.some(([k]) => k === asset)) asset = visible[0]?.[0] ?? '';
  el('assetPage').textContent = pages ? `${assetPage + 1} / ${pages}` : '0 项';
  el('assetPage').title = `共 ${items.length} 项`;
  el<HTMLButtonElement>('assetPrev').disabled = assetPage === 0;
  el<HTMLButtonElement>('assetNext').disabled = assetPage + 1 >= pages;
  el<HTMLButtonElement>('solo').disabled = el<HTMLButtonElement>('add').disabled = !asset;
  if (!visible.length) {
    const empty = document.createElement('p');
    empty.className = 'asset-empty';
    empty.textContent = '没有匹配的素材';
    el('assets').replaceChildren(empty);
    return;
  }
  el('assets').replaceChildren(
    ...visible.map(([k, v]) => {
      const b = document.createElement('button');
      b.className = 'asset' + (asset === k ? ' active' : '');
      b.title = v;
      b.setAttribute('aria-pressed', String(asset === k));
      const name = document.createElement('span');
      name.className = 'asset-name';
      name.textContent = v;
      b.append(name);
      if (kind !== 'battle') {
        b.classList.add('fxCard');
        const img = document.createElement('img');
        img.draggable = false;
        img.loading = 'lazy';
        img.alt = '';
        b.prepend(img);
        void thumbnail(kind, k)
          .then((url) => {
            if (img.isConnected) img.src = url;
          })
          .catch(report);
        const time = document.createElement('small'),
          fx = fxObject(k);
        time.textContent =
          (fx?.loop ? '循环 · ' : '') +
          (kind === 'motion' ? motionAssets[k as keyof typeof motionAssets].duration : sourceDuration(k)).toFixed(2) +
          ' s' +
          (fx?.tail ? ' + ' + fx.tail + ' s 拖尾' : '') +
          (starred(k) ? ' ★' : '');
        b.append(time);
      }
      b.oncontextmenu = (ev) =>
        menu(ev, [
          [
            kind === 'fx' ? '编辑特效' : '编辑片段',
            () => {
              if (kind === 'fx') openObject('fx', k);
              else add(k);
            },
          ],
          ['加速', () => libraryTiming(k, 'speed', () => assets())],
          ['裁剪', () => libraryTiming(k, 'trim', () => assets())],
          [
            starred(k) ? '取消收藏' : '收藏',
            () => {
              favorite(k);
              assets();
            },
          ],
        ]);
      b.draggable = true;
      if (kind === 'motion')
        b.oncontextmenu = (ev) => {
          const row = motionTiming.get(k) ?? {
            speed: 1,
            trim: 0,
            duration: motionAssets[k as keyof typeof motionAssets].duration,
          };
          menu(ev, [
            ['编辑', () => add(k)],
            [
              '加速',
              () =>
                speedValue(row.speed, (v) => {
                  motionTiming.set(k, { ...row, speed: v, duration: (row.duration * row.speed) / v });
                  assets();
                }),
            ],
            [
              '裁剪',
              () =>
                trimValues(row.trim, row.duration, row.speed, (trim, duration) => {
                  motionTiming.set(k, { ...row, trim, duration });
                  assets();
                }),
            ],
            [
              starred(k) ? '取消收藏' : '收藏',
              () => {
                favorite(k);
                assets();
              },
            ],
          ]);
        };
      if (kind === 'battle')
        b.oncontextmenu = (ev) =>
          menu(ev, [
            ['编辑', () => add(k)],
            [
              starred(k) ? '取消收藏' : '收藏',
              () => {
                favorite(k);
                assets();
              },
            ],
          ]);
      b.onclick = () => {
        asset = k;
        for (const item of el('assets').querySelectorAll('button')) {
          item.classList.toggle('active', item === b);
          item.setAttribute('aria-pressed', String(item === b));
        }
      };
      b.ondblclick = () => add(k);
      b.ondragstart = (e) => {
        e.dataTransfer?.setData('text/plain', k);
        e.dataTransfer?.setData('application/x-dungeonrush-asset', kind);
      };
      return b;
    }),
  );
}
function newEffect(k: string): EffectDef {
  if(k==='soundCue'||k==='hitPause')return {type:k,sound:'hit.crit',gain:1,duration:.06};
  const asset=battles.get(k);
  if(asset)return structuredClone(asset.effect);
  if(k==='camera')return recipe(k)!;
  throw Error('找不到战斗事件 '+k);
}
let activeLane = '';
const formations=new Map<string,Formation>();
let multi = new Set<string>();
const windowLabels={link:'连段取消窗口',dodge:'闪避取消窗口',buffer:'输入缓冲窗口'};
const defaultWindows={'buffer-span':'buffer',link:'link',dodge:'dodge'} as const;
function defaultWindow(key:string) {
  return Object.hasOwn(defaultWindows,key) ? defaultWindows[key as keyof typeof defaultWindows] : undefined;
}
const skillViews = new Map<string,{selected:string;frame:number;undo:SkillAxis[];redo:SkillAxis[];activeLane:string;camera:ReturnType<Preview['cameraPose']>;zoom:string}>();
function insert(a: SkillAxis, k: string, t: number, track?: string, kind = select('kind').value, effect?:EffectDef) {
  const key = unique();
  if(kind==='timing'){
    const at=snap(t),duration=.15;
    (a.windows??=[]).push({key,kind:'timing',action:k as keyof typeof windowLabels,at,duration,track});
    a.recovery=Math.max(a.recovery,snap(at+duration-a.windup-(a.channel?.duration??0)));
  } else if (kind === 'battle' || kind==='presentation' && ['camera','soundCue','hitPause'].includes(k)) {
    const phase = t + 1e-6 < a.windup ? 'windup' : 'release',
      at = snap(phase === 'windup' ? t : t - a.windup);
    a.events.push({ key, phase, at, effect: effect??newEffect(k), track, ...(kind==='presentation'?{presentation:true}:(effect||k==='hitVolume'||k==='summon')?{}:{eventAsset:{kind:'battle' as const,id:k}}) });
    if (phase === 'release' && at > a.recovery + (a.channel?.duration ?? 0))
      a.recovery = snap(at - (a.channel?.duration ?? 0) + 0.1);
  } else {
    const motion = kind === 'motion';
    const d = motion
      ? (bakedMotions.get(k)?.duration??motionAssets[k as keyof typeof motionAssets]?.duration ?? importedModels.get(k.split('/')[0])?.motions.find(m=>m.id===k)?.duration ?? 0.4)
      : sourceDuration(k) + (fxObject(k)?.tail ?? 0);
    a.clips.push({
      key,
      track,
      kind: motion ? 'motion' : 'fx',
      asset: k,
      ...(kind==='presentation'?{presentation:true}:{}),
      trigger: 'start',
      at: snap(t),
      duration: d,
      anchor: motion ? 'caster' : k === 'slash' ? 'weapon' : k === 'burst' ? 'target' : 'ground',
      offset: [0, 0, 0],
      yaw: 0,
      scale: 1,
      speed: 1,
      trim: 0,
      blend: motion ? 0.04 : 0,
    });
    if (motion && motionTiming.has(k)) Object.assign(a.clips.at(-1)!, motionTiming.get(k));
    if (motion) a.recovery = Math.max(a.recovery, snap(t + d - a.windup - (a.channel?.duration ?? 0)));
  }
  return key;
}
function add(k: string, t = frame / 60, target?: AxisTrack, kind = (target?.kind ?? select('kind').value) as TrackKind) {
  if (!k) return;
  const lanes = axisTracks(editorAxis(axis));
  const lane = (target&&lanes.find(l=>l.id===target.id)) ?? lanes.find((v) => v.id === activeLane && v.kind === kind) ?? lanes.find((v) => v.kind === kind);
  if (lane && lane.kind !== kind) return status('请选择同类型素材', true);
  edit((a) => {
    multi.clear();
    const created = { id: unique(), name: trackKindNames[kind], kind };
    if (!lane) (a.tracks ??= axisTracks(a)).push(created);
    activeLane = (lane ?? created).id;
    selected = insert(a, k, t, activeLane, kind);
  });
}
function solo() {
  if (!asset) return;
  const draft = structuredClone(axis);
  delete draft.tracks;
  draft.source = null;
  draft.clips = [];
  draft.events = [];
  insert(draft, asset, 0);
  if (select('kind').value === 'battle') {
    draft.events[0].phase = 'release';
  }
  previewAxis = draft;
  currentPreview().load(draft);
  frame = 0;
  status('素材试播');
  stop();
  play();
}
const presetLabels = { cast: '蓄力', release: '释放', impact: '命中' };
let armed: Channel | undefined, expanded: Channel | undefined;
let updateAnimatedFields = () => {};
const phaseLabels = { 'windup-span': '前摇', 'channel-span': '引导', 'recovery-span': '后摇' };
function isItem(a: SkillAxis, key: string) {
  return a.clips.some(c => c.key === key) || a.events.some(e => e.key === key) ||
    !!a.windows?.some(w => w.key === key);
}
function selectKey(key: string, group = false) {
  if (!group) multi.clear();
  selected = key;
  fields();
  el('lanes').querySelectorAll<HTMLElement>('.curve-lane').forEach(row=>row.hidden=row.dataset.clip!==key);
  el('lanes').querySelectorAll<HTMLElement>('.block').forEach(b =>
    b.classList.toggle('sel', b.dataset.key === selected || multi.has(b.dataset.key!)));
  revealSelection();
}
function revealSelection(){
  const host=el('lanes');
  const block=host.querySelector<HTMLElement>('.block.sel[data-key="'+CSS.escape(selected)+'"]');
  if(!block)return;
  const box=host.getBoundingClientRect(),rect=block.getBoundingClientRect();
  const rows=[...host.querySelectorAll<HTMLElement>('.curve-lane:not([hidden])')];
  const focus=rows.find(r=>r.dataset.row==='curve-'+expanded)??rows[0];
  const bottom=Math.max(rect.bottom,focus?.getBoundingClientRect().bottom??0);
  if(rect.top<box.top)host.scrollTop+=rect.top-box.top-5;
  else if(bottom>box.bottom)host.scrollTop+=Math.min(rect.top-box.top-5,bottom-box.bottom+8);
}
function deleteTrack(lane: AxisTrack) {
  const count = laneKeys(editorAxis(axis), lane.id).size;
  if (count && !confirm(`同时删除「${lane.name}」中的 ${count} 个片段？`)) return;
  edit(a => {
    removeLane(a, lane.id);
    multi.clear();
    selected = 'skill';
    activeLane = '';
  });
}
function lanes() {
  const root = el('lanes'),
    end = endTime();
  root.replaceChildren();
  input('scrub').max = String(Math.ceil(end * 60));
  const view = editorAxis(axis);
  const definitions = axisTracks(view);
  function pickClip(lane: AxisTrack, time: number) {
    chooseAsset(`插入${trackKindNames[lane.kind]} · ${Math.round(time*60)} F`,
      choicesFor(lane.kind).map(([id,name]) => ({kind:lane.kind==='timing'?'battle':lane.kind==='presentation'?'fx':lane.kind,id,name})),r => add(r.id,time,lane));
  }
  function trackActions(lane?: AxisTrack, time = frame/60): [string, () => void][] {
    const kind = lane?.kind ?? select('kind').value as TrackKind;
    const create = () => trackDialog({ id: unique(), kind, name: trackKindNames[kind] }, true, (next) => {
      edit((a) => {
        (a.tracks ??= axisTracks(a)).push(next);
        activeLane = next.id;
        multi.clear();
        selected = 'track:' + next.id;
      });
      root.querySelector('.active-lane')?.scrollIntoView({block: 'nearest'});
    });
    const actions: [string, () => void][] = [['增加轨道…', create]];
    actions.push(['在此帧添加战斗事件…',()=>pickClip(lane?.kind==='battle'?lane:axisTracks(axis).find(l=>l.kind==='battle')??{id:unique(),kind:'battle',name:trackKindNames.battle},time)]);
    if (!lane) {
      actions.push(['插入片段…',()=>chooseAsset('选择片段类型',Object.entries(trackKindNames).map(([id,name])=>({kind:'battle',id,name})),r=>{
        const kind=r.id as TrackKind;pickClip(axisTracks(axis).find(l=>l.kind===kind)??{id:unique(),kind,name:trackKindNames[kind]},time);
      })]);
      return actions;
    }
    actions.unshift(['插入片段…', () => pickClip(lane,time)]);
    actions.push(['编辑轨道…', () => trackDialog(lane, false, (next) =>
      edit((a) => { a.tracks = axisTracks(a).map((l) => l.id === lane.id ? next : l); }))]);
    actions.push([lane.muted ? '启用轨道' : '静音轨道', () => edit((a) => {
      a.tracks = axisTracks(a).map((l) => l.id === lane.id ? { ...l, muted: !l.muted } : l);
    })]);
    actions.push(['删除轨道', () => deleteTrack(lane)]);
    return actions;
  }
  el('addTrack').onclick = () => trackActions()[0][1]();
  root.oncontextmenu = (ev) => menu(ev, trackActions());
  function row(id: string, name: string, lane?: AxisTrack) {
    const wrap = document.createElement('div');
    wrap.style.minWidth=`${Number(input('axisZoom').value)*100}%`;
    wrap.className = 'lane';
    wrap.dataset.row = id;
    if (lane) {
      wrap.dataset.kind = lane.kind;
      wrap.style.setProperty('--lane-color', lane.color ?? laneColors[lane.kind]);
      wrap.classList.toggle('muted', !!lane.muted);
      wrap.classList.toggle('active-lane', lane.id === activeLane);
    }
    const label = document.createElement('span');
    label.textContent = name;
    const track = document.createElement('div');
    track.className = 'track';
    wrap.append(label, track);
    root.append(wrap);
    wrap.oncontextmenu = (ev) => {
      ev.stopPropagation();
      const time = track.contains(ev.target as Node) ? Math.max(0,(ev.clientX-track.getBoundingClientRect().left)/track.clientWidth*end) : frame/60;
      menu(ev, trackActions(lane,time));
    };
    if (lane) wrap.addEventListener('pointerdown', () => {
      activeLane = lane.id;
      root.querySelector('.active-lane')?.classList.remove('active-lane');
      wrap.classList.add('active-lane');
    });
    if (lane || id !== 'ruler') label.onclick = ev => {
      if (ev.target === label) selectKey(lane ? 'track:' + lane.id : id);
    };
    track.onpointerdown = (e) => {
      if (e.button === 0 && e.target === track) {
        if(id!=='ruler' && !id.startsWith('curve-')) selectKey(lane ? 'track:' + lane.id : id);
        stop();
        seek(((e.clientX - track.getBoundingClientRect().left) / track.clientWidth) * end * 60);
      }
    };
    track.ondragover = (e) => e.preventDefault();
    if (lane) {
      track.dataset.dropKind=lane.kind;
      track.addEventListener('dr-drag-probe',e=>{
        const ref=(e as CustomEvent<AssetRef>).detail;
        if(ref.kind==='status'&&lane.kind==='battle'&&hasStatusDef(ref.id))e.preventDefault();
        if(ref.kind==='unit'&&lane.kind==='battle'&&unitCatalog().get(ref.id)?.player===false)e.preventDefault();
        if((ref.kind===lane.kind||ref.kind==='fx'&&lane.kind==='presentation')&&choicesFor(lane.kind).some(([id])=>id===ref.id))e.preventDefault();
      });
      const plus = command('＋片段', () => pickClip(lane,frame/60));
      plus.title = `插入${lane.name}片段`; label.append(plus);
      track.ondblclick = ev => { if (ev.target === track) pickClip(lane,(ev.clientX-track.getBoundingClientRect().left)/track.clientWidth*end); };
    }
    track.ondrop = (e) => {
      e.preventDefault();
      const ref = dropRef(e);
      if (!ref || !lane) return;
      if(ref.kind==='status'&&lane.kind==='battle'&&hasStatusDef(ref.id)){
        const at=Math.max(0,(e.clientX-track.getBoundingClientRect().left)/track.clientWidth*end);
        edit(a=>{
          const positive=getStatus(ref.id).kind==='buff';
          selected=insert(a,'status',at,lane.id,'battle',{type:'status',status:ref.id,
            shape:positive?{kind:'circle',at:'self',radius:.1}:{kind:'target'},affects:positive?'self':'enemies'});
        });
        return;
      }
      if(ref.kind==='unit'&&lane.kind==='battle'&&unitCatalog().get(ref.id)?.player===false){
        const at=Math.max(0,(e.clientX-track.getBoundingClientRect().left)/track.clientWidth*end);
        edit(a=>{selected=insert(a,'summon',at,lane.id,'battle');const event=a.events.find(k=>k.key===selected)!;if(event.effect.type==='summon')event.effect.enemyId=ref.id;});return;
      }
      if ((ref.kind !== lane.kind && !(ref.kind==='fx' && lane.kind==='presentation')) || !choicesFor(lane.kind).some(([id]) => id === ref.id)){
        track.querySelector('.track-error')?.remove();
        const feedback=document.createElement('output');feedback.className='track-error';feedback.setAttribute('role','alert');
        feedback.textContent=ref.kind==='motion'&&lane.kind==='motion'?'动作骨架与当前施放单位不兼容':`此轨道需要${trackKindNames[lane.kind]}片段`;
        track.append(feedback);window.setTimeout(()=>feedback.remove(),4000);return;
      }
      add(ref.id, ((e.clientX - track.getBoundingClientRect().left) / track.clientWidth) * end, lane);
    };
    return track;
  }
  const ruler = row('ruler', '时间 / 秒');
  for (let i = 0; i < 6; i++) {
    const t = document.createElement('span');
    t.className = 'ticks';
    t.style.left = `${i * 18}%`;
    t.textContent = (end * i * 0.18).toFixed(2);
    ruler.append(t);
  }
  const tracks = new Map<HTMLElement, number[]>();
  function block(track: HTMLElement, key: string, label: string, t: number, d: number, drag = true) {
    const ends = tracks.get(track) ?? [];
    tracks.set(track, ends);
    const minSec = ((drag ? 23 : 114) / Math.max(1, track.clientWidth)) * end;
    let index = ends.findIndex((last) => last <= t + 1e-8);
    if (index < 0) index = ends.length;
    ends[index] = t + Math.max(minSec, d);
    const b = document.createElement('button');
    b.className = 'block' + (key === selected || multi.has(key) ? ' sel' : '');
    b.textContent = label;
    b.title = label + ` · ${t.toFixed(3)} s`;
    b.dataset.key = key;
    const authoredClip = view.clips.find((c) => c.key === key);
    const authoredItem = authoredClip ?? axis.events.find(event=>event.key===key) ?? axis.windows?.find(w=>w.key===key);
    const phaseBar = !authoredItem && Object.hasOwn(phaseLabels, key);
    if (authoredClip || phaseBar) b.title += ` · ${Number(d.toFixed(4))} 秒 · 拖动两端调整时长`;
    if (authoredClip?.count && authoredClip.count > 1) {
      const gap = authoredClip.interval ?? authoredClip.duration;
      b.title += ` · ${authoredClip.count} 次，间隔 ${+gap.toFixed(4)} 秒`;
      for (let i = 1; gap > 0 && i < authoredClip.count; i++) {
        const mark = document.createElement('span');
        mark.className = 'repeat-start';
        mark.style.left = `${(i * gap / d) * 100}%`;
        b.append(mark);
      }
    }
    const battleEvent=axis.events.find(event=>event.key===key);
    if(battleEvent&&!eventSpan(battleEvent))b.dataset.point='';
    if(battleEvent?.phase==='pulse')b.title+=' · 水平拖动调整引导脉冲间隔';
    b.oncontextmenu = (ev) => {
      ev.stopPropagation();
      selectKey(key, multi.has(key));
      const actions: [string, () => void][] = [
        [
          '编辑片段', () => fields(),
        ],
      ];
      if (authoredClip) {
        if (authoredClip.kind === 'fx') actions.push(['打开特效资产', () => openObject('fx', authoredClip.asset)]);
        actions.push(
          [
            '加速',
            () =>
              speedValue(authoredClip.speed, (v) =>
                edit((a) => {
                  const c = a.clips.find((x) => x.key === key)!;
                  retimeKeys(c,c.speed/v);
                  c.duration = (c.duration * c.speed) / v;
                  c.speed = v;
                }),
              ),
          ],
          [
            '裁剪',
            () =>
              trimValues(authoredClip.trim, authoredClip.duration, authoredClip.speed, (t, d) =>
                edit((a) => {
                  const c = a.clips.find((x) => x.key === key)!;
                  trimKeys(c,(t-c.trim)/c.speed);
                  c.trim = t;
                  c.duration = d;
                }),
              ),
          ],
          [
            starred(authoredClip.asset) ? '取消收藏' : '收藏',
            () => {
              favorite(authoredClip.asset);
              assets();
            },
          ],
        );
      }
      const at=Math.max(0,(ev.clientX-track.getBoundingClientRect().left)/track.clientWidth*end);
      if (authoredItem) actions.push(['复制所选片段',()=>el('copy').click()]);
      if (!el<HTMLButtonElement>('del').disabled) actions.push(['删除所选片段',()=>el('del').click()]);
      const lane = authoredItem && trackOf(view, authoredItem);
      menu(ev, lane ? [...actions, ...trackActions(lane,at)] : actions);
    };
    const resizable = battleEvent&&eventSpan(battleEvent)&&!battleEvent.eventAsset || !!authoredClip || authoredItem && 'kind' in authoredItem && authoredItem.kind==='timing' || phaseBar || key==='buffer-span';
    if (resizable) b.classList.add('resizable');
    if(phaseBar)b.classList.add('phase-span');
    b.style.left = `${(t / end) * 100}%`;
    b.style.width = `${(d / end) * 100}%`;
    b.style.top = `${index * 24 + 3}px`;
    track.style.height = `${ends.length * 24 + 6}px`;
    track.append(b);
    if(authoredClip)b.ondblclick=()=>openAsset({kind:authoredClip.kind,id:authoredClip.asset});
    b.onclick = (ev) => {
      if(authoredItem && (ev.ctrlKey||ev.metaKey||ev.shiftKey)){
        if(!multi.size&&selected!==key && isItem(view, selected))multi.add(selected);
        if(multi.has(key)){multi.delete(key);selected=[...multi].at(-1)??key;}
        else{multi.add(key);selected=key;}
      }else {multi.clear();selected=key;}
      selectKey(selected, true);
      if (preview) {
        preview.selectedEvent = selected;
        preview.seek(frame);
      }
    };
    b.onpointerdown = (e) => {
      if (!drag || e.button !== 0) return;
      const start = e.clientX, rect=b.getBoundingClientRect(), pointerY=e.clientY;
      const grip=Math.min(7,rect.width/3);
      const edge:Edge=resizable&&start>=rect.right-grip?'right':resizable&&start<=rect.left+grip?'left':'body';
      const width=b.style.width, left=b.style.left;
      const reset=()=>{b.onpointermove=null;b.style.width=width;b.style.left=left;};
      b.setPointerCapture(e.pointerId);
      b.onpointermove = (v) => {
        const dx = v.clientX-start;
        const fixedStart=key==='windup-span'||key==='buffer-span';
        if(edge!=='right'&&!fixedStart)b.style.left=`calc(${left} + ${dx}px)`;
        if(edge!=='body'||fixedStart)b.style.width=`${Math.max(2,rect.width+(edge==='left'&&!fixedStart?-dx:dx))}px`;
      };
      b.onpointercancel=reset;
      b.onpointerup = (v) => {
        reset();
        if(Math.abs(v.clientX-start)<=3 && Math.abs(v.clientY-pointerY)<=4)return;
        const delta=(v.clientX-start)*end/track.clientWidth;
        const dest=document.elementFromPoint(v.clientX,v.clientY)?.closest<HTMLElement>('.lane')?.dataset.row;
        try{
          edit(a=>{
            if(!authoredItem)editPhase(a,key,edge,delta);
            else if(edge!=='body')trimAxisItem(a,key,edge,delta);
            else moveAxisItems(a,key,multi.has(key)?multi:new Set(),delta,dest);
            if (!multi.has(key)) multi.clear();
            selected=key;
          });
        }catch(error){report(error);}
      };
    };
  }
  const timing = row('phases', '施法阶段');
  if(axis.windup>0)block(timing,'windup-span','前摇',0,axis.windup);
  if(axis.channel)block(timing,'channel-span','引导',axis.windup,axis.channel.duration);
  if(axis.recovery>0)block(timing,'recovery-span','后摇',axis.windup+(axis.channel?.duration??0),axis.recovery);
  const marker = document.createElement('span');
  marker.className = 'release-marker';
  marker.style.left = `${axis.windup / end * 100}%`;
  marker.title = `释放 · ${Math.round(axis.windup * 60)} 帧`;
  marker.ariaLabel = marker.title;
  marker.onpointerdown = e => {
    if (e.button !== 0) return;
    marker.setPointerCapture(e.pointerId);
    marker.onpointermove = v => { marker.style.transform = 'translateX('+(v.clientX-e.clientX)+'px)'; };
    marker.onpointercancel = () => {marker.onpointermove=null;marker.style.transform='';};
    marker.onpointerup = v => {
      marker.onpointermove=null;
      marker.style.transform='';
      const delta=(v.clientX-e.clientX)*end/timing.clientWidth;
      if(Math.abs(delta*60)>=.5)edit(a=>{editPhase(a,'timing','body',delta);multi.clear();selected='phases';});
      else selectKey('phases');
    };
  };
  timing.append(marker);
  if (axis.motion) {
    const cancels = row('cancels', '输入与取消');
    const off=axis.motion.disabledWindows;
    if(!off?.includes('buffer'))block(cancels,'buffer-span','输入缓冲',0,axis.motion.buffer/60);
    for (const k of ['link','dodge'] as const)
      if(!off?.includes(k))block(cancels,k,k==='link'?'连段':'闪避',axis.windup+(axis.channel?.duration??0)+axis.motion[k]/60,0);
  }
  const native = row('presets', '动作与预设');
  if (axis.motion || axis.visual.anim)
    block(native, 'base', axis.motion?.clip ?? axis.visual.anim!, 0, axis.windup + axis.recovery + (axis.channel?.duration ?? 0), false);
  for (const key of Object.keys(presetLabels) as (keyof typeof presetLabels)[]) {
    const name = axis.visual[key];
    if (name && name !== 'none') block(native, 'preset:' + key, presetLabels[key] + ' · ' + name,
      key === 'cast' ? 0 : axis.windup, key === 'cast' ? axis.windup : 0, false);
  }
  // Keep the spell row in place after its first edit turns it into a persisted lane.
  const spellLane = view !== axis ? definitions.at(-1) : definitions.find(t => /^source-fx-*$/.test(t.id));
  for (const lane of spellLane ? [spellLane, ...definitions.filter(t => t !== spellLane)] : definitions) {
    const track = row(lane.id, lane.name + (lane.muted ? ' · 静音' : ''), lane);
    for (const c of view.clips) if (trackOf(view, c)?.id === lane.id)
      block(track, c.key, (c.count ?? 1) > 1 ? `×${c.count} · ${c.asset}` : c.asset, clipTime(axis, c), clipSpan(c));
    for (const k of axis.events) if (trackOf(axis, k)?.id === lane.id)
      block(track, k.key,k.effect.type==='summon'?'生成单位':k.effect.type==='hitVolume'?'命中判定':k.effect.type,eventTime(axis,k),eventSpan(k)??.12);
    for(const w of axis.windows??[])if(trackOf(axis,w)?.id===lane.id)block(track,w.key,windowLabels[w.action],w.at,w.duration);
    for(const focus of view.clips.filter(c=>trackOf(view,c)?.id===lane.id)) {
    if (focus.curves) for (const channel of Object.keys(focus.curves) as Channel[]) {
      const keys=focus.curves[channel];
      if (!keys?.length) continue;
      const line = row('curve-'+channel,'◆ '+channelNames[channel]);
      line.parentElement!.classList.add('curve-lane');
      line.parentElement!.dataset.clip=focus.key;
      line.parentElement!.hidden=selected!==focus.key;
      const label=line.previousElementSibling as HTMLElement;
      label.onclick=()=>{expanded=channel;fields();el('fields').querySelector('.automation-controls')?.scrollIntoView({block:'nearest'});};
      drawCurveTrack(line, keys, clipTime(view,focus), focus.duration, end,
        t=>{stop();seek(Math.round(t*60));},
        points=>edit(a=>{a.clips.find(c=>c.key===focus.key)!.curves![channel]=points;}));
    }
    }
  }
  clock();
}
let lastSelection = '', showSkillRules = false;
const summaryTabs = { skill: '技能属性', phases: '施法阶段', presets: '动作与预设' };
function fields() {
  const panel = el('fields');
  const view = editorAxis(axis);
  const selectedTrack = selected.startsWith('track:') ? axisTracks(view).find(t => t.id === selected.slice(6)) : undefined;
  const c = view.clips.find(v => v.key === selected);
  const e = axis.events.find(v => v.key === selected);
  const window = axis.windows?.find(w => w.key === selected);
  const item = c ?? e;
  const defaultKey = !item && !window && axis.motion ? defaultWindow(selected) : undefined;
  const cancel = defaultKey || selected==='cancels';
  const phase = Object.hasOwn(phaseLabels, selected) ? selected as keyof typeof phaseLabels : undefined;
  const preset = selected.startsWith('preset:') ? selected.slice(7) as keyof typeof presetLabels : undefined;
  const deletable = !!(selectedTrack || item || window || phase || preset || selected === 'base' ||
    (defaultKey && !axis.motion?.disabledWindows?.includes(defaultKey)));
  el<HTMLButtonElement>('copy').disabled = !item && !window;
  const del = el<HTMLButtonElement>('del');
  del.disabled = !deletable;
  del.textContent = selectedTrack ? '删除轨道' : phase ? '删除阶段' : '删除片段';
  del.title = '删除选中项 (Delete)';
  if (lastSelection !== axis.id + '/' + selected) {
    armed=expanded=undefined;
    panel.parentElement!.scrollTop = 0;
    lastSelection = axis.id + '/' + selected;
  }
  panel.replaceChildren();
  const animated: (()=>void)[] = [];
  updateAnimatedFields = () => animated.forEach(fn=>fn());
  const tabs = document.createElement('nav');
  tabs.className = 'axis-sections';
  for (const [id, label] of Object.entries(summaryTabs)) {
    const tab = command(label, () => selectKey(id));
    tab.setAttribute('aria-pressed', String(id === selected));
    tabs.append(tab);
  }
  const detailTitle = document.querySelector<HTMLElement>('main > .inspector > h2')!;
  const lane = selectedTrack ?? (item || window ? trackOf(view,(item ?? window)!) : undefined);
  detailTitle.textContent = lane ? '轨道详情 · '+lane.name : phase ? '阶段详情 · '+phaseLabels[phase] :
    cancel ? '输入与取消' : preset || selected==='base' ? '演出详情' : '技能详情';
  if (lane && !selectedTrack) {
    tabs.append(command('轨道属性',()=>selectKey('track:'+lane.id)),
      command('复制',()=>el('copy').click()),command('删除',()=>del.click()));
    tabs.append(command('技能属性',()=>selectKey('skill')));
    tabs.replaceChildren(...[...tabs.children].slice(-4));
  }
  panel.append(tabs);
  if (cancel && axis.motion) {
    const last = Math.floor(axis.recovery*60+1e-8);
    for(const key of Object.values(defaultWindows)){
      if(defaultKey && defaultKey!==key)continue;
      if(axis.motion.disabledWindows?.includes(key)){
        button(panel,'恢复'+windowLabels[key],()=>edit(a=>{
          const motion=a.motion!;
          motion.disabledWindows=motion.disabledWindows!.filter(k=>k!==key);
          if(!motion.disabledWindows.length)delete motion.disabledWindows;
        }));
      }else if(key==='buffer')num('输入缓冲 / 帧',axis.motion.buffer,(a,v)=>{a.motion!.buffer=v;});
      else num(key==='link'?'连击 / 帧':'闪避 / 帧',axis.motion[key],(a,v)=>{a.motion![key]=v;},0,last);
    }
    if(defaultKey && deletable)button(panel,'删除'+windowLabels[defaultKey],()=>del.click());
    return;
  }
  if(selectedTrack){
    title('轨道属性 · '+selectedTrack.name);
    button(panel,'编辑名称与颜色',()=>trackDialog(selectedTrack,false,t=>edit(a=>{a.tracks=axisTracks(a).map(v=>v.id===t.id?t:v);})));
    button(panel,selectedTrack.muted?'启用轨道':'静音轨道',()=>edit(a=>{a.tracks=axisTracks(a).map(v=>v.id===selectedTrack.id?{...v,muted:!v.muted}:v);}));
    button(panel, '删除轨道', () => deleteTrack(selectedTrack));
    return;
  }
  function title(t: string) {
    const h = document.createElement('h3');
    h.textContent = t;
    panel.append(h);
  }
  function field(
    t: string,
    v: string | number,
    choices: [string, string][] | null,
    commit: (v: string) => void,
  ) {
    const l = document.createElement('label'),
      s = choices ? document.createElement('select') : document.createElement('input');
    l.append(t, s);
    panel.append(l);
    if (s instanceof HTMLSelectElement) opts(s, choices!, String(v));
    else {
      s.type = typeof v === 'number' ? 'number' : 'text';
      s.step = 'any';
      s.value = String(v);
    }
    s.onchange = () => {
      if (s.checkValidity()) commit(s.value);
    };
  }
  function num(t: string, v: number, set: (a: SkillAxis, n: number) => void,
    min = /偏移|朝向|角度|重力/.test(t) ? -Infinity : Math.min(0,v), max = Infinity, channel?:Channel) {
    const row = document.createElement('label'), control = document.createElement('span');
    const slider = document.createElement('input'), value = document.createElement('input');
    const integral = /帧|数量|弹数|穿透|次数/.test(t);
    const ceiling = Math.max(integral ? 60 : /度$/.test(t) ? 360 : 2, Math.ceil(Math.abs(v)*2));
    slider.type = 'range';
    slider.ariaLabel = '拖动调整' + t;
    slider.min = String(Number.isFinite(min) ? min : -ceiling);
    slider.max = String(Number.isFinite(max) ? max : ceiling);
    slider.step = integral ? '1' : 'any';
    slider.value = String(v);
    value.type = 'number';
    value.required = true;
    value.ariaLabel = t;
    value.step = slider.step;
    if (Number.isFinite(min)) value.min = String(min);
    if (Number.isFinite(max)) value.max = String(max);
    let initial = String(+v.toFixed(6));
    value.value = initial;
    slider.oninput = () => { value.value = String(+Number(slider.value).toFixed(4)); };
    value.onkeydown = ev => {
      if (ev.key === 'Escape') { value.value = initial; slider.value = String(v); }
      if (ev.key === 'Enter') value.blur();
    };
    slider.onchange = value.onchange = () => {
      if (!value.checkValidity() || !Number.isFinite(value.valueAsNumber)) {
        status(t + ' · ' + value.validationMessage, true);
        value.value = initial;
        slider.value = String(v);
      } else if (value.value !== initial) {
        const n=value.valueAsNumber;
        if(channel && c && armed===channel) {
          stop();
          expanded=channel;
          edit(a=>recordKey(clip(a),channel,localTime(c,frame/60-clipTime(axis,c)),n));
        } else edit(a=>set(a,n));
      }
    };
    control.className = 'scrub-value';
    control.append(slider, value);
    row.append(t, control);
    panel.append(row);
    if (!channel || !c) return;
    const keys=c.curves?.[channel];
    const time=()=>localTime(c,frame/60-clipTime(axis,c));
    const insert=()=>{stop();edit(a=>recordKey(clip(a),channel,time(),sampleChannel(c,channel,time())));};
    const arm=()=>{
      expanded=channel;
      armed=armed===channel?undefined:channel;
      if(armed)insert();else fields();
    };
    const diamond=command(keys?'◆':'◇',arm);
    diamond.className='keyframe';
    diamond.ariaLabel='关键帧 · '+t;
    diamond.title='开启或停止录制 · 录制时调整数值会写入当前帧';
    diamond.ariaPressed=String(armed===channel);
    control.append(diamond);
    if (!keys) return;
    slider.disabled=value.disabled=armed!==channel;
    const sync=()=>{
      if (document.activeElement===value || slider.matches(':active'))return;
      initial=String(+sampleChannel(c,channel,time()).toFixed(6));
      slider.value=value.value=initial;
      diamond.classList.toggle('at-key',keys.some(k=>Math.abs(k.x-time())<1/120));
    };
    animated.push(sync);
    sync();
    if (expanded===channel) automationControls(panel,t,keys,c.duration,min,max,armed===channel,
      points=>edit(a=>{clip(a).curves![channel]=points;}),arm,insert,()=>{
        armed=expanded=undefined;
        edit(a=>{const curves=clip(a).curves!;delete curves[channel];if(!Object.keys(curves).length)delete clip(a).curves;});
      });
  }
  const clip = (a: SkillAxis) => a.clips.find((v) => v.key === selected)!;
  const event = (a: SkillAxis) => a.events.find((v) => v.key === selected)!;
  function reference(label: string, kind: 'fx' | 'motion', id: string, choices: [string,string][], replace: (key: string) => void) {
    assetReference(panel, {
      label, kind, id, choices, replace, report,
      thumbnail: (key, force) => thumbnail(kind, key, force),
      selected: () => drawer?.selected()?.kind === kind ? drawer.selected()?.id : undefined,
      open: key => openAsset({kind,id:key}),
      locate: (key) => drawer.locate({kind,id:key}),
      incompatible:kind==='motion'?'此动作的骨架与技能施放单位不兼容':'此字段需要兼容的特效资产',
    });
  }
  if(window) {
    title(windowLabels[window.action]);
    field('所属轨道',trackOf(axis,window)?.id??'',axisTracks(axis).filter(t=>t.kind==='timing').map(t=>[t.id,t.name]),id=>edit(a=>{
      a.windows!.find(w=>w.key===selected)!.track=id;activeLane=id;
    }));
    for(const [k,label] of [['at','开始帧'],['duration','持续帧']] as const)
      num(label,Math.round(window[k]*60),(a,v)=>{
        const w=a.windows!.find(w=>w.key===selected)!;w[k]=Math.max(k==='duration'?1:0,Math.round(v))/60;
        a.recovery=Math.max(a.recovery,w.at+w.duration-a.windup-(a.channel?.duration??0));
      });
    return;
  }
  if (item) field('所属轨道', trackOf(view, item)?.id ?? '',
    axisTracks(view).filter(t => t.kind === itemKind(item) ||
      c?.kind === 'fx' && (t.kind === 'fx' || t.kind === 'presentation')).map(t => [t.id, t.name]),
    id => edit(a => { moveAxisItems(a, selected, new Set(), 0, id); activeLane = id; }));
  if (c) {
    if(c.kind==='motion'){
      field('动作层',c.poseLayer??'full',[['full','全身覆盖'],['upper','上半身覆盖'],['additive','叠加动作']],s=>edit(a=>{clip(a).poseLayer=s as AxisClip['poseLayer'];}));
      button(panel,'编辑骨骼遮罩',()=>{
        const m=modelForSkill(axis.id),rig=new RigLibrary().get(m.visual,m.player?'':m.model,m.player?m.model as import('../core/types').ClassKey:undefined);
        const d=dialogPage('参与混合的骨骼'),checked=new Set(c.bones??rig.bones.map(b=>b.name));
        for(const b of rig.bones){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=checked.has(b.name);i.onchange=()=>{if(i.checked)checked.add(b.name);else checked.delete(b.name);};l.append(i,b.name);d.append(l);}
        d.append(command('应用遮罩',()=>{edit(a=>{clip(a).bones=[...checked];});d.close();}));
      });
    }
    reference('片段资产', c.kind, c.asset, choicesFor(c.kind), (id) => edit((a) => {
      const next = clip(a);
      if (next.asset === id) return;
      next.asset = id;
      delete next.parameters;
      delete next.attributes;
    }));
    title('播放时间');
    field('触发', c.trigger, Object.entries(triggers).filter(([id]) =>
      id === 'start' || id === 'release' || c.kind === 'fx' && (id !== 'pulse' || axis.channel || c.trigger === id)),
      s => edit(a => {
        clip(a).trigger = s as AxisClip['trigger'];
        if (s === 'start' || s === 'release') delete clip(a).event;
      }));
    num(c.trigger === 'start' ? '开始 / 秒' : '延迟 / 秒', c.at, (a,v) => { clip(a).at = v; });
    num('时长 / 秒', c.duration, (a,v) => setClipDuration(clip(a), v), .000001);
    if (c.kind === 'fx') {
      num('播放数量', c.count ?? 1, (a,v) => { clip(a).count = v; }, 1, maxFxCount);
      if ((c.count ?? 1) > 1) {
        num('起始间隔 / 秒', c.interval ?? c.duration, (a,v) => { clip(a).interval = v; });
        num('每次旋转 / 度', c.yawStep ?? 0, (a,v) => { clip(a).yawStep = v; }, -Infinity);
        button(panel, '拆分为独立片段', () => edit(a => { multi.clear(); splitRepeats(a, c.key, unique); }));
      }
    }
    const span = document.createElement('small');
    span.className = 'clip-span';
    span.textContent = `预计 ${+clipTime(axis,c).toFixed(4)} – ${+(clipTime(axis,c)+clipSpan(c)).toFixed(4)} 秒 · ${Math.round(clipSpan(c)*60)} 帧`;
    panel.append(span);
    num('素材起点 / 秒', c.trim, (a,v) => { clip(a).trim = v; });
    num('播放速度', c.speed, (a,v) => { clip(a).speed = v; }, .000001);
    if (c.kind === 'fx') {
      title('外观与位置');
      num('特效强度', c.gain ?? 1, (a,v) => { clip(a).gain = v; },0,Infinity,'gain');
      num('大小', c.scale, (a,v) => { clip(a).scale = v; }, .000001,Infinity,'scale');
      num('朝向 / 度', c.yaw, (a,v) => { clip(a).yaw = v; },-Infinity,Infinity,'yaw');
      for(const key of ['opacity','red','green','blue','pitch','roll'] as const) {
        const angle = key==='pitch'||key==='roll';
        num(channelNames[key], c[key] ?? (angle?0:1), (a,v)=>{clip(a)[key]=v;},
          angle?-Infinity:0,angle?Infinity:1,key);
      }
    } else num('混合 / 秒', c.blend, (a,v) => { clip(a).blend = v; });
    if(c.kind==='fx')for(const p of fxObject(c.asset)?.parameters??[])
      num(`${p.name} (${p.min}–${p.max})`,c.parameters?.[p.id]??p.value,(a,v)=>{(clip(a).parameters??={})[p.id]=v;},p.min,p.max);
    if(c.kind==='fx')for(const p of fxObject(c.asset)?.attributes??[]){
      const value=c.attributes?.[p.id]??p.value;
      if(Array.isArray(value))value.forEach((v,i)=>num(`${p.name} ${'XYZ'[i]}`,v,(a,n)=>{const next=[...value] as [number,number,number];next[i]=n;(clip(a).attributes??={})[p.id]=next;}));
      else if(typeof value==='boolean')field(p.name,String(value),[['true','开启'],['false','关闭']],s=>edit(a=>{(clip(a).attributes??={})[p.id]=s==='true';}));
      else {const l=document.createElement('label'),n=document.createElement('input');l.textContent=p.name;n.type='color';n.value=value;l.append(n);panel.append(l);n.onchange=()=>edit(a=>{(clip(a).attributes??={})[p.id]=n.value;});}
    }
    if (c.kind === 'motion')
      field(
        '过渡曲线',
        c.transition ?? 'linear',
        [
          ['linear', '线性'],
          ['smooth', '平滑'],
        ],
        (s) => edit((a) => (clip(a).transition = s as AxisClip['transition'])),
      );
    if (c.kind === 'fx') {
      field(
        '跟随挂点',
        c.anchor,
        anchors.map((k) => [k, sockets[k]]),
        (s) =>
          edit((a) => {
            clip(a).anchor = s as AxisClip['anchor'];
          }),
      );
      if (c.trigger !== 'start' && c.trigger !== 'release' || c.event) field(
        '来源事件',
        c.event ?? '',
        [['', '全部事件'], ...axis.events.map((k): [string, string] => [k.key, k.key + ' · ' + k.effect.type])],
        (s) =>
          edit((a) => {
            clip(a).event = s || undefined;
          }),
      );
    }
    if (c.kind === 'fx')
      for (let i = 0; i < 3; i++) num('偏移 ' + 'XYZ'[i], c.offset[i], (a, n) => (clip(a).offset[i] = n),-Infinity,Infinity,'xyz'[i] as Channel);
  } else if (e) {
    title(e.effect.type);
    field('阶段', e.phase, Object.entries(phases), (s) =>
      edit((a) => {
        event(a).phase = s as BattleKey['phase'];
        if (s === 'pulse') event(a).at = 0;
      }),
    );
    num('延迟 / 秒', e.at, (a, n) => (event(a).at = n));
    const eff = (e.eventAsset&&battles.get(e.eventAsset.id)?.effect)||e.effect;
    assetReference(panel,{label:'战斗事件引用',kind:'battle',id:e.eventAsset?.id??'',choices:[['','独立事件'],...choicesFor('battle')],compact:true,
      replace:id=>edit(a=>{const k=event(a);if(id){k.eventAsset={kind:'battle',id};k.effect=newEffect(id);}else delete k.eventAsset;})});
    if(eff.type==='summon')summonInspector(panel,eff,next=>edit(a=>{const item=event(a);delete item.eventAsset;item.effect=next;}));
    else if(eff.type==='hitVolume')volumeEditor(panel,eff,next=>edit(a=>{const item=event(a);delete item.eventAsset;item.effect=next;}));
    else if (eff.type === 'damage' || eff.type === 'heal') {
      num('基础数值', eff.amount.base ?? 0, (a, n) => {
        const v = event(a).effect;
        if (v.type === 'damage' || v.type === 'heal') v.amount.base = n;
      });
      num('威力系数', eff.amount.power ?? 0, (a, n) => {
        const v = event(a).effect;
        if (v.type === 'damage' || v.type === 'heal') v.amount.power = n;
      });
      field(
        '作用阵营',
        eff.affects ?? (eff.type === 'heal' ? 'allies' : 'enemies'),
        [
          ['enemies', '敌人'],
          ['allies', '友方'],
          ['self', '自身'],
          ['all', '所有单位'],
        ],
        (s) => edit((a) => (event(a).effect.affects = s as EffectDef['affects'])),
      );
      field(
        '范围',
        eff.shape.kind,
        [
          ['target', '单体'],
          ['cone', '扇形'],
          ['circle', '圆形'],
          ['line', '直线'],
          ['ring', '圆环'],
        ],
        (s) =>
          edit((a) => {
            const v = event(a).effect;
            if (v.type === 'heal' || v.type === 'damage')
              v.shape =
                s === 'cone'
                  ? { kind: s, range: 3, arcDeg: 90 }
                  : s === 'circle'
                    ? { kind: s, radius: 3 }
                    : s === 'line'
                      ? { kind: s, length: 4, width: 1 }
                      : s === 'ring'
                        ? { kind: s, inner: 1, outer: 3 }
                        : { kind: 'target' };
          }),
      );
      for (const [k, val] of Object.entries(eff.shape))
        if (typeof val === 'number')
          num(k, val, (a, n) => {
            const v = event(a).effect;
            if (v.type === 'heal' || v.type === 'damage') Object.assign(v.shape, { [k]: n });
          });
    } else if (eff.type === 'projectile') {
      for (const k of ['speed', 'range', 'radius', 'pierce', 'count', 'spreadDeg'] as const)
        num(
          { speed: '速度', range: '射程', radius: '半径', pierce: '穿透', count: '数量', spreadDeg: '散射角' }[
            k
          ],
          eff[k] ?? (k === 'count' ? 1 : 0),
          (a, n) => {
            const v = event(a).effect;
            if (v.type === 'projectile') v[k] = n;
          },
        );
    }
    field(
      '选点方式',
      eff.selectAt?.mode ?? 'default',
      [['default', '技能默认'], ...Object.entries(selectionNames)],
      (s) =>
        edit((a) => {
          const e = event(a).effect;
          if (s === 'default') delete e.selectAt;
          else
            e.selectAt = {
              mode: s as import('../core/types').Selection['mode'],
              range: definition(a.id).range || 12,
              sample: 'release',
              center: 'point',
            };
        }),
    );
    if (eff.selectAt) {
      field(
        '取样',
        eff.selectAt.sample,
        [
          ['start', '起手锁定'],
          ['release', '释放锁定'],
          ['each', '每段重选'],
        ],
        (s) =>
          edit((a) => (event(a).effect.selectAt!.sample = s as import('../core/types').Selection['sample'])),
      );
      num('搜索与施法距离', eff.selectAt.range, (a, n) => (event(a).effect.selectAt!.range = n));
      field(
        '判定起点',
        eff.selectAt.center,
        [
          ['caster', '施法者'],
          ['point', '选中位置'],
        ],
        (s) => edit((a) => (event(a).effect.selectAt!.center = s as 'caster' | 'point')),
      );
    }
    if (eff.type === 'damage')
      field('伤害元素', eff.school ?? 'physical', entries(schools), (s) =>
        edit((a) => Object.assign(event(a).effect, { school: s })),
      );
    if(eff.type==='soundCue') {
      field('声音资源',eff.sound,entries([...PRESETS.keys()]),s=>edit(a=>Object.assign(event(a).effect,{sound:s})));
      num('音量倍率',eff.gain,(a,v)=>Object.assign(event(a).effect,{gain:Math.max(0,v)}));
    }else if(eff.type==='hitPause')num('停顿帧数',Math.round(eff.duration*60),(a,v)=>Object.assign(event(a).effect,{duration:Math.min(.35,Math.max(0,v/60))}));
    else if (!['damage', 'heal', 'projectile'].includes(eff.type)) {
      const copy = structuredClone(eff);
      const commit = () => edit((a) => (event(a).effect = copy));
      if ('shape' in copy && copy.shape)
        field('形状', copy.shape.kind, entries(['target', 'circle', 'ring', 'line', 'cone']), (s) =>
          edit((a) => Object.assign(event(a).effect, { shape: makeShape(s) })),
        );
      objectFields(panel, copy, commit, {
        skip: ['type', 'selectAt'],
        choices: (k) =>
          k === 'direction'
            ? ['aim', 'move', 'back', 'toTarget']
            : k === 'team'
              ? ['caster', 'opponent']
              : k === 'mode' && copy.type === 'displace'
                ? ['push', 'pull']
                : k === 'school'
                  ? schools
                  : k === 'at'
                    ? ['self', 'aim', 'target']
                    : undefined,
      });
      if (copy.type === 'zone') {
        for (const k of ['onEnter', 'onLeave'] as const)
          button(panel, k === 'onEnter' ? '添加进入效果' : '添加离开效果', () => {
            (copy[k] ??= []).push({
              type: 'damage',
              shape: { kind: 'target' },
              amount: { power: 0.2 },
              school: 'nature',
            });
            commit();
          });
      }
      if (copy.type === 'scatter') {
        button(panel, '附加落点毒池', () => {
          copy.residue = recipe('zone') as import('../core/types').ZoneEffect;
          commit();
        });
      }
    }
    const details = document.createElement('details'),
      summary = document.createElement('summary'),
      area = document.createElement('textarea'),
      apply = document.createElement('button');
    summary.textContent = '完整效果 JSON';
    area.value = pretty(eff);
    area.setAttribute('aria-label', '完整效果 JSON');
    apply.textContent = '应用效果';
    apply.onclick = () => {
      try {
        const next = structuredClone(axis);
        event(next).effect = JSON.parse(area.value);
        validateAxis(next);
        edit((a) => (event(a).effect = event(next).effect));
      } catch (err) {
        report(err);
      }
    };
    details.append(summary, area, apply);
    panel.append(details);
  } else if (selected === 'presets' || selected === 'base' || preset) {
    if (!preset) {
      title('动作');
      if (axis.motion) {
        reference('武器动作', 'motion', axis.motion.clip,
          entries([...new Set([...baseline.values()].flatMap(a => a.motion ? [a.motion.clip] : []))]),
          s => edit(a => { a.motion!.clip = s as NonNullable<SkillAxis['motion']>['clip']; }));
        num('动作接触点', axis.motion.contact, (a,n) => { a.motion!.contact = n; }, 0, .999999);
        button(panel,'编辑输入与取消',()=>selectKey('cancels'));
      }
      field('姿势', axis.visual.anim ?? '', [['', '自动'], ...entries(Object.keys(CLIPS))],
        s => edit(a => { a.visual.anim = s || undefined; }));
    }
    if (selected !== 'base') {
      title('默认反馈');
      for (const [k, names] of [
        ['cast', [...CORE_CASTS, ...CLASS_CASTS]],
        ['release', [...CORE_RELEASES, ...CLASS_RELEASES]],
        ['impact', [...new Set([...baseline.values()].map(a => a.visual.impact ?? 'none'))]],
      ] as const) {
        if (preset && preset !== k) continue;
        field(presetLabels[k], axis.visual[k] ?? '',
          [['', '自动'], ['none', '关闭'], ...entries(names.filter(n => n !== 'none'))],
          s => edit(a => { a.visual[k] = s || undefined; if (s === 'none' || !s) selected = 'presets'; }));
      }
      if (preset) button(panel, '替换为可调特效片段…', () => {
        chooseAsset('选择替换特效', choicesFor('fx').map(([id,name]) => ({kind:'fx',id,name})), r => edit(a => {
          const lane = axisTracks(a).find(t => t.kind === 'fx' && !t.muted);
          activeLane = lane?.id ?? unique();
          if (!lane) (a.tracks ??= axisTracks(a)).push({ id: activeLane, kind: 'fx', name: '特效' });
          a.visual[preset] = 'none';
          selected = insert(a, r.id, 0, activeLane, 'fx');
          a.clips.at(-1)!.trigger = preset === 'cast' ? 'start' : preset === 'impact' ? 'hit' : 'release';
        }));
      });
    }
  } else if (phase || selected === 'phases') {
    title(phase ? phaseLabels[phase] : '施法阶段');
    if (!phase || phase === 'windup-span')
      num('前摇 / 秒', axis.windup, (a,n) => { a.windup = n; }, Math.max(0, ...axis.events.filter(k=>k.phase==='windup').map(k=>k.at)));
    if (axis.channel && (!phase || phase === 'channel-span')) {
      const earliestEnd = Math.max(.000001, ...axis.events.filter(k=>k.phase==='channel').map(k=>k.at),
        ...axis.events.filter(k=>k.phase==='release').map(k=>k.at-axis.recovery),
        ...(axis.windows ?? []).map(w => w.at + w.duration - axis.windup - axis.recovery));
      num('引导 / 秒', axis.channel.duration, (a,n) => { a.channel!.duration = n; }, earliestEnd);
      num('脉冲间隔 / 秒', axis.channel.interval, (a,n) => { a.channel!.interval = n; }, .000001);
    }
    if (!phase || phase === 'recovery-span')
      num('后摇 / 秒', axis.recovery, (a,n) => { a.recovery = n; }, minimumRecovery(axis));
    if (!phase && !axis.channel)
      button(panel, '添加引导阶段', () => edit(a => { a.channel = { duration: 3, interval: 1 }; selected = 'channel-span'; }));
  } else {
    skillProperties(panel, axis, definition(axis.id), edit);
    button(panel, '在当前帧插入特效…', () => chooseAsset('选择特效',
      choicesFor('fx').map(([id,name]) => ({kind:'fx',id,name})), r => add(r.id,frame/60,undefined,'fx')));
    const rules = document.createElement('details'), summary = document.createElement('summary');
    summary.textContent = '冷却、资源与施放方式';
    rules.open = showSkillRules;
    rules.ontoggle = () => { if (rules.isConnected) showSkillRules = rules.open; };
    rules.append(summary);
    panel.append(rules);
    if (axis.rules) {
      num('冷却 / 秒', axis.rules.cooldown, (a, n) => (a.rules!.cooldown = n));
      num('资源消耗', axis.rules.cost ?? 0, (a, n) => (a.rules!.cost = n));
      num('释放回复', axis.rules.gain ?? 0, (a, n) => (a.rules!.gain = n));
    }
    field(
      '施放方式',
      axis.targeting ?? definition(axis.id).targeting,
      [
        ['none', '自身'],
        ['direction', '方向'],
        ['enemy', '敌人'],
        ['ally', '友方'],
        ['ground', '地面确认'],
      ],
      (s) => edit((a) => (a.targeting = s as SkillAxis['targeting'])),
    );
    if ((axis.targeting ?? definition(axis.id).targeting) !== 'none') num('最大施法距离', axis.range ?? definition(axis.id).range, (a, n) => (a.range = n));
    while (rules.nextSibling) rules.append(rules.nextSibling);
  }
  if (deletable) button(panel, del.textContent!, () => del.click());
}
function render() {
  el('skillId').textContent = axis.id;
  el('name').textContent = axis.display?.name??abilityName({...definition(axis.id),display:undefined});
  fields();
  lanes();
  revealSelection();
  el<HTMLButtonElement>('undo').disabled = !undo.length;
  el<HTMLButtonElement>('redo').disabled = !redo.length;
}
el('copy').onclick = () =>
  edit((a) => {
    const originals=[...a.clips,...a.events,...a.windows??[]].filter(c=>c.key===selected||multi.has(c.key));
    const remap=new Map(originals.map(c=>[c.key,unique()]));
    for(const k of originals){
      const cp=structuredClone(k);cp.key=remap.get(k.key)!;
      if('asset' in cp){if(cp.event&&remap.has(cp.event))cp.event=remap.get(cp.event);a.clips.push(cp);}
      else if('effect' in cp)a.events.push(cp);else a.windows!.push(cp);
    }
    selected=remap.get(selected)??selected;multi=new Set(remap.values());
  });
el('del').onclick = () => {
  const view = editorAxis(axis);
  const lane = selected.startsWith('track:') && axisTracks(view).find(t => t.id === selected.slice(6));
  if (lane) return deleteTrack(lane);
  const item = isItem(view, selected);
  const defaultKey = !item && axis.motion ? defaultWindow(selected) : undefined;
  if(defaultKey)return edit(a=>{
    const off=(a.motion!.disabledWindows??=[]);
    if(!off.includes(defaultKey))off.push(defaultKey);
    multi.clear();
    selected='cancels';
  });
  const phase = !item && Object.hasOwn(phaseLabels, selected);
  if (phase) {
    const message = selected === 'channel-span'
      ? '删除引导和关联的引导事件、脉冲特效？'
      : '移除此阶段并将阶段内的战斗事件移到边界？超出技能时长的取消窗口会被裁剪或移除。';
    if (!confirm(message)) return;
  }
  if (!item && selected === 'base' && axis.motion && !confirm('移除武器动作及其取消设置，恢复自动姿势？')) return;
  edit(a => {
    if (item) removeItems(a, new Set([...multi, selected]));
    else if (phase) removePhase(a, selected);
    else if (selected === 'base') { delete a.motion; delete a.visual.anim; }
    else if (selected.startsWith('preset:')) a.visual[selected.slice(7) as keyof typeof presetLabels] = 'none';
    multi.clear();
    selected = phase ? 'phases' : item ? 'skill' : 'presets';
  });
};
function unique() {
  return globalThis.crypto?.randomUUID?.() ?? `key-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function download() {
  try {
    validateAxis(axis);
    const url = URL.createObjectURL(new Blob([pretty(axis)], { type: 'application/json' })),
      b = document.createElement('a');
    b.href = url;
    b.download = axis.id + '.json';
    b.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status('已导出 ' + b.download);
  } catch (e) {
    report(e);
  }
}
type WritableFile = FileSystemFileHandle;
let dir: FileSystemDirectoryHandle | undefined;
async function save() {
  const value = axis;
  try {
    if (await saveSuite()) return;
    validateAxis(value);
    if (await saveSkillObject(value)) {
      status('已保存技能对象');
      return;
    }
    const pick = (
      window as Window & { showDirectoryPicker?: (o: unknown) => Promise<FileSystemDirectoryHandle> }
    ).showDirectoryPicker;
    if (!pick) throw Error('在本机 localhost 使用 Chrome / Edge 保存到项目，或选择导出 JSON');
    status('请选择 src/data/skill-axes 目录');
    dir ??= await pick.call(window, { id: 'dungeonrush-axes', mode: 'readwrite' });
    let handle: WritableFile;
    try {
      handle = (await dir.getFileHandle(value.id + '.json')) as WritableFile;
    } catch {
      dir = undefined;
      throw Error('请选择项目中的 src/data/skill-axes 目录');
    }
    const stored = JSON.parse((await (await handle.getFile()).text()).replace(/^\uFEFF/, ''));
    if (pretty(stored) !== pretty(baseline.get(value.id)) && pretty(stored) !== pretty(value))
      throw Error('磁盘版本已更新，请先导出草稿并重新载入');
    const writer = await handle.createWritable();
    await writer.write(pretty(value));
    await writer.close();
    baseline.set(value.id, structuredClone(value));
    if (drafts.get(value.id) === value) drafts.delete(value.id);
    status('已保存 ' + value.id + '.json');
  } catch (e) {
    report(e);
  }
}
el('save').onclick = () => {
  if(['unit','fx','stats'].includes(document.body.dataset.page!)) el('objSave').click();
  else void save();
};
input('axisZoom').oninput=lanes;
el('export').onclick = download;
el('import').onclick = () => input('file').click();
input('file').onchange = async () => {
  try {
    const f = input('file').files?.[0];
    if (!f) return;
    const a: unknown = await readPackage(f);
    if (a && typeof a === 'object' && 'axes' in a && 'objects' in a) {
      const project = a as ProjectConfig;
      validateProject(project);
      if (window.confirm('将整套备份载入编辑器并替换当前草稿？保存后才会写入服务器。'))
        await activate(currentTarget(), { project, etag: remoteRevision, draft: true });
      return;
    }
    if (a && typeof a === 'object' && 'objects' in a && Array.isArray(a.objects)) {
      importObjects(a.objects,'battleAssets' in a?a.battleAssets as import('../objects/battleAssets').BattleLibrary:undefined);
      return;
    }
    validateAxis(a);
    if (a.id !== axis.id) changeSkill(a.id);
    edit((v) => {
      for (const k of Object.keys(v)) Reflect.deleteProperty(v, k);
      Object.assign(v, a);
      selected = 'skill';
      multi.clear();
    }, true);
    select('group').value = '';
    input('find').value = '';
    skillList();
    status('已导入草稿 ' + a.id);
  } catch (e) {
    report(e);
  } finally {
    input('file').value = '';
  }
};
el('undo').onclick = () => history(undo, redo);
el('redo').onclick = () => history(redo, undo);
el('solo').onclick = solo;
el('add').onclick = () => add(asset);
el('play').onclick = () => {
  status('预览');
  if (previewAxis !== axis) {
    load();
    frame = 0;
  }
  play();
};
el('prev').onclick = () => {
  stop();
  seek(frame - 1);
};
el('next').onclick = () => {
  stop();
  seek(frame + 1);
};
input('scrub').oninput = () => {
  stop();
  const requested = Number(input('scrub').value);
  scrubRequest = requestAnimationFrame(() => seek(requested));
};
for (const k of ['scenario', 'distance', 'quality', 'shapes'])
  el(k).onchange = () => {
    if (document.body.dataset.page === 'flow' && activeFlow) {
      stop();
      currentPreview().load(axis);
      seek(0);
      return;
    }
    load();
    seek(frame);
  };
input('find').oninput = skillList;
select('group').onchange = skillList;
select('skills').onchange = () => changeSkill(select('skills').value);
function showAssetPage(index: number) {
  assetPage = index;
  assets();
  el('assets').scrollTop = 0;
}
el('assetPrev').onclick = () => showAssetPage(assetPage - 1);
el('assetNext').onclick = () => showAssetPage(assetPage + 1);
input('searchAsset').oninput = () => showAssetPage(0);
select('kind').onchange = () => showAssetPage(0);
el('skillPack').onclick = () => {
  try {
    packSkill(axis);
  } catch (e) {
    report(e);
  }
};
const openFlow = installFlowPanel(
  () => [...baseline.keys()].filter(id=>currentAsset('skill',id)===id).map((id) => drafts.get(id) ?? baseline.get(id)!),
  (root, index, flow) => {
    const next = structuredClone(drafts.get(root) ?? baseline.get(root)!);
    next.flows![index] = flow;
    validateAxis(next);
    if (axis.id !== root) changeSkill(root);
    edit((a) => (a.flows = next.flows));
  },
  ({ root, flow }, autoplay) => {
    if (autoplay && activeFlow === flow && axis.id === root) {
      stop();
      if (frame > 0) seek(0);
      status('连招试放');
      play();
      return;
    }
    changeSkill(root);
    clearTimeout(reloadTimer);
    activeFlow = flow;
    const p = currentPreview();
    p.flow = flow;
    p.load(axis);
    lanes();
    frame = 0;
    el('name').textContent = flow.name;
    status(autoplay ? '连招试放' : '连招预览');
    seek(0);
    if (autoplay) play();
  },
  () => {
    stop(); activeFlow = undefined; preview.flow = undefined;
    el('name').textContent = '连招预览'; el('skillId').textContent = ''; el('flowNow').textContent = '';
  },
  fileDownload,
);
el('flowHome').onclick = () => {
  stop();
  drawer.filter('flow');
  openFlow();
};
function refreshObjects() {
  for (const [id, a] of axes) if (!baseline.has(id)) baseline.set(id, structuredClone(a));
  skillList();
  render();
}
function suite(): ProjectConfig {
  const objects = projectObjects();
  for (const object of objects) {
    const draft = drafts.get(object.id);
    if (object.kind === 'skill' && draft) object.axis = structuredClone(draft);
  }
  const bySkill = new Map(objects.flatMap((o) => (o.kind === 'skill' ? [[o.id, o.axis] as const] : [])));
  return {
    version: 1,
    axes: nativeAxes.map((row) => drafts.get(row.id) ?? bySkill.get(row.id) ?? baseline.get(row.id)!),
    ...(activeProject.replacements?.length?{replacements:structuredClone(activeProject.replacements)}:{}),
    objects,
    ...(activeProject.gameplay?{gameplay:activeProject.gameplay}:{}),
    ...(activeProject.worldContent&&(activeProject.worldContent.scenes.length||activeProject.worldContent.dungeons.length)?{worldContent:structuredClone(activeProject.worldContent)}:{}),
    ...(statusAssets.size?{statuses:structuredClone([...statusAssets.values()])}:{}),
    ...(equipmentTemplates.size?{equipment:[...equipmentTemplates.values()].map(v=>structuredClone(v))}:{}),
    ...(equipmentReplacements.size?{equipmentReplacements:[...equipmentReplacements.values()].map(v=>structuredClone(v))}:{}),
    ...(importedModels.size?{models:[...importedModels.values()]}:{}),
    ...(bakedMotions.size?{motions:[...bakedMotions.values()]}:{}),
    ...(activeProject.battleAssets?{battleAssets:structuredClone(activeProject.battleAssets)}:{}),
    ...(modelRecords.size?{modelAssets:[...modelRecords.values()].map(r=>structuredClone(r))}:{}),
    ...(nativeMotionRecords.size?{motionAssets:[...nativeMotionRecords.values()].map(r=>structuredClone(r))}:{}),
    ...(gearPowers.sets.length||gearPowers.specials.length?{gearPowers:structuredClone(gearPowers)}:{}),
  };
}
setupObjects({
  saveSuite: () => saveSuite(),
  current: () => axis,
  skill: (id) => {
    refreshObjects();
    changeSkill(id);
  },
  changed: refreshObjects,
  pause: stop,
  previewUnit: (u) => {
    const id = u.abilities.find((id) => axes.has(id));
    if (id) {
      changeSkill(id);
      currentPreview().unit = u;
      load();
      seek(0);
    }
  },
});
const assetPageHost = document.createElement('section');
assetPageHost.id = 'assetPageHost'; document.body.append(assetPageHost);
const opened = new Map<string,AssetEntry>();
const dirtyTabs=new Set<string>();
let tabKey='';
const unitCatalog = () => {
  const all = units();
  for (const o of projectObjects()) if (o.kind==='unit') all.set(o.id,o);
  return all;
};
let drawerModels:ReturnType<typeof editorModels>;
let drawerUnits:ReturnType<typeof unitCatalog>;
function assetEntries(): AssetEntry[] {
  const list: AssetEntry[] = [];
  for (const [id,base] of baseline) {
    if(currentAsset('skill',id)!==id)continue;
    const a=drafts.get(id)??base;
    list.push({kind:'skill',id,name:a.display?.name??(a.rules?.name!==base.rules?.name?a.rules?.name??abilityName(definition(id)):abilityName({...definition(id),display:undefined})),folder:category(id)});
    for (const [i,f] of (a.flows??[]).entries()) list.push({kind:'flow',id:flowAssetId(id,f,i),name:f.name,folder:f.owner});
  }
  drawerUnits=unitCatalog();drawerModels=editorModels();
  for(const u of drawerUnits.values()) {
    list.push({kind:'unit',id:u.id,name:u.name,folder:u.player?'主控单位 / 职业':u.npc?.category==='proxy'?'NPC / 技能马甲':u.npc?.category==='summon'?'NPC / 召唤物':'NPC / 敌人'});
  }
  for(const m of drawerModels.values())list.push({kind:'model',id:m.id,name:m.name,folder:modelRecords.get(m.id)?.source?'模型副本':importedModels.has(m.id)?'导入的模型':m.visual.archetype});
  const fx = new Map(choicesFor('fx')); for(const o of projectObjects()) if(o.kind==='fx')fx.set(o.id,o.name);
  const effectDrafts = new Map(projectObjects().filter(o => o.kind === 'fx').map(o => [o.id,o]));
  for(const [id,name] of fx) {
    const o = effectDrafts.get(id) ?? fxObject(id);
    const period = o?.duration ?? sourceDuration(id), tail = o?.tail ?? 0;
    const info = o?.loop ? `循环 ${+period.toFixed(3)}s + ${+tail.toFixed(3)}s 拖尾` : `特效 · ${+(period+tail).toFixed(3)} s`;
    list.push({kind:'fx',id,name,info,folder:id.split('/')[0]===id?'特效':id.split('/')[0]});
  }
  for(const id of Object.keys(motionAssets))if(hasNativeMotion(id))list.push({kind:'motion',id,name:nativeMotionRecords.get(id)?.name??id,folder:Object.hasOwn(shippedMotions,id)?'动作':'动作副本'});
  for(const m of bakedMotions.values())list.push({kind:'motion',id:m.id,name:m.name,folder:'重定向动作'});
  for(const m of importedModels.values()){
    for(const a of m.motions)list.push({kind:'motion',id:a.id,name:a.name,folder:m.name});
  }
  for(const e of battles.values())list.push({kind:'battle',id:e.id,name:e.name,folder:'战斗事件'});
  const environment=worldContent();
  for(const [id,name] of new Map([...BLUEPRINTS.map(b=>[nativeSceneId(b.info.id),b.info.name] as const),...environment.scenes.map(s=>[s.id,s.name] as const)]))list.push({kind:'scene',id,name,folder:'场景流程'});
  for(const d of environment.dungeons)list.push({kind:'dungeon',id:d.id,name:d.name,folder:'已注册地下城'});
  for(const d of allStatuses()){
    const categories=[d.kind==='buff'?'正面效果':'负面效果'];
    if(d.aura||d.tags?.includes('aura'))categories.push('光环');
    if(d.dot||d.authoredModifiers?.some(m=>m.mode==='periodic'&&m.action==='damage'))categories.push('持续伤害');
    if(d.hot||d.authoredModifiers?.some(m=>m.mode==='periodic'&&m.action==='heal'))categories.push('持续治疗');
    list.push({kind:'status',id:d.id,name:statusAssets.get(d.id)?.name??statusName(d.id),folder:categories[0],categories});
  }
  for(const it of ITEM_BASES)list.push({kind:'gear',id:it.id,name:it.name,folder:it.slot});
  for(const data of gameplayEntries()){const val=gameplayValue(data.key);const name=val&&typeof val==='object'&&!Array.isArray(val)&&typeof val.name==='string'?val.name:data.id;list.push({kind:'gameplay',id:data.key,name,folder:dataGroups[data.group]});}
  return list;
}
function markTab(r:AssetEntry) {
  tabKey=refKey(r);
  opened.set(refKey(r),r);
  paintTabs();
}
function paintTabs(){
  el('assetTabs').replaceChildren(...[...opened.values()].map(v=>{
    const container=document.createElement('span');container.className='document-tab';
    const b=command(v.name,()=>openAsset(v));b.title=v.id;b.ariaCurrent=String(refKey(v)===tabKey);b.dataset.tab=refKey(v);b.dataset.kind=v.kind;
    if(dirtyTabs.has(refKey(v))||v.kind==='skill'&&drafts.has(v.id)){b.textContent+='  •';b.title+='（有未保存的修改）';}
    const close=command('×',()=>{
      if(opened.size===1)return;
      const current=refKey(v)===tabKey;opened.delete(refKey(v));
      if(current)openAsset([...opened.values()].at(-1)!);else paintTabs();
    });close.className='tab-close';close.ariaLabel='关闭标签 '+v.name;close.disabled=opened.size===1;
    container.append(b,close);return container;
  }));
}
document.addEventListener('dr-document-dirty',e=>{
  const item=(e as CustomEvent<AssetEntry>).detail;
  dirtyTabs.add(refKey(item));
  if(opened.has(refKey(item)))opened.set(refKey(item),item);
  else if(item.kind==='unit'||item.kind==='fx'){opened.set(refKey(item),item);tabKey=refKey(item);}
  paintTabs();
  if(document.body.classList.contains('drawer-open'))drawer.refresh();
});
function openAsset(r:AssetRef, key?:string) {
  if(['fx','unit','stats'].includes(document.body.dataset.page!)){
    try{previewObjectDrafts();}catch(e){report(e);return;}
  }
  const entry = 'name' in r ? r as AssetEntry : assetEntries().find(v=>refKey(v)===refKey(r));
  if(!entry)return report('找不到资产 '+r.id);
  if(r.kind==='gameplay'){
    if(r.id.startsWith('ability/')){const skill=assetEntries().find(v=>v.kind==='skill'&&v.id===r.id.slice(8));if(skill){inspectAxis(skill);return;}}
    inspectGameplay(entry);return;
  }
  stop(); leaveModelPage();markTab(entry); assetPageHost.replaceChildren();
  if (r.kind==='skill') {
    showWorkspace('skill'); if(axis.id!==r.id)changeSkill(r.id); else {load();render();}
    if(key){selectKey(key);lanes();} seek(frame);
  } else if(r.kind==='unit'||r.kind==='fx'){
    openObject(r.kind,r.id);
    if(key&&r.kind==='fx'){const layer=el('objectProperties').querySelector<HTMLSelectElement>('[aria-label="选择发射器"]');if(layer){layer.selectedIndex=Number(key);layer.dispatchEvent(new Event('change'));layer.focus();}}
    if(key&&r.kind==='unit'){
      const state=[...el('objectProperties').querySelectorAll('button')];
      const obj=currentObject();
      if(obj?.kind==='unit'&&(obj.lifecycle?.states.some(s=>s.id===key)||obj.animation?.states.some(s=>s.id===key))){
        const title=obj.lifecycle?.states.some(s=>s.id===key)?'敌人生命周期':'动作动画状态机';
        state.find(b=>b.textContent===title)?.click();
        document.querySelector<HTMLButtonElement>('.machine-map [data-state="'+CSS.escape(key)+'"] button')?.click();
        return;
      }
      if(key.startsWith('starter/')){
        [...el('objectProperties').querySelectorAll('button')].find(b=>b.textContent==='属性与成长曲线')?.click();
        assetPageHost.querySelector('.stat-workspace')?.dispatchEvent(new CustomEvent('dr-starter-slot',{detail:key.slice(8)}));
        return;
      }
      const field=key.startsWith('skill/')?[...el('objItems').querySelectorAll('button')].find(b=>b.title===key.slice(6)):[...el('objectProperties').querySelectorAll<HTMLElement>('[data-field]')].find(n=>n.dataset.field===key);
      if(field){field.tabIndex=-1;field.focus();field.scrollIntoView({block:'nearest'});}
    }
  }
  else if(r.kind==='flow'){openFlow('',entry.id);if(key)[...document.querySelectorAll<HTMLButtonElement>('.flow-graph [data-state]')].find(n=>n.dataset.state===key)?.click();}
  else if(r.kind==='scene'||r.kind==='dungeon'){
    document.body.dataset.page=r.kind;
    const changed=(name:string)=>document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:r.kind,id:r.id,name}}));
    if(r.kind==='scene')scenePage(assetPageHost,r.id,changed,key);
    else dungeonPage(assetPageHost,r.id,changed);
  }
  else if(r.kind==='status'){
    document.body.dataset.page='status';statusPage(assetPageHost,r.id,name=>document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'status',id:r.id,name}})));
  }
  else if(r.kind==='battle'){
    document.body.dataset.page='battle';
    battlePage(assetPageHost,r.id,()=>document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'battle',id:r.id,name:battles.get(r.id)!.name}})),()=>{
      openAsset({kind:'skill',id:axis.id});add(r.id,frame/60,undefined,'battle');
    });
  }
  else if(r.kind==='model'||r.kind==='motion'){
    document.body.dataset.page='model';
    const m=r.kind==='model'?editorModels().get(r.id):modelForMotion(r.id);
    if(m)void modelPage(assetPageHost,m,r.kind==='motion'?r.id:undefined).catch(report);
  } else {
    document.body.dataset.page='gear'; const item=ITEM_BASES.find(x=>x.id===r.id)!;
    gearPage(assetPageHost,item,()=>{document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'gear',id:r.id,name:equipmentTemplates.get(r.id)?.name??item.name}}));status('装备草稿已修改');drawer.refresh();},id=>openAsset({kind:'gear',id}));
  }
}
function inspectAxis(r:AssetEntry){
  const value=drafts.get(r.id)??baseline.get(r.id)!;
  inspectData({title:r.name+' · 完整技能轴',key:'axis/'+r.id,value:structuredClone(value) as unknown as DataValue,schema:dataRoots.axis,commit:next=>{
    validateAxis(next);if(next.id!==r.id)throw Error('轴标识不匹配');openAsset(r);
    edit(a=>{for(const k of Object.keys(a))Reflect.deleteProperty(a,k);Object.assign(a,structuredClone(next));}, true);
  }});
}
function inspectGameplay(r:AssetEntry){
  const group=r.id.split('/')[0],d=inspectData({title:r.name+' · '+dataGroups[group as keyof typeof dataGroups],key:r.id,schema:dataRoots[group],value:gameplayValue(r.id),commit:async value=>{
    const p=suite();p.gameplay=overrideGameplay(p.gameplay,r.id,value);validateProject(p);
    await activate(currentTarget(),{project:p,etag:remoteRevision,draft:true});
  }});
  if(group==='ability'){const id=r.id.slice(8),a=assetEntries().find(v=>v.kind==='skill'&&v.id===id);if(a)d.querySelector('footer')!.prepend(command('编辑生效的技能轴',()=>{d.close();inspectAxis(a);}));}
}
function showLinks(r:AssetEntry) {
  const snapshot=suite();
  const links=assetLinks([...baseline].map(([id,a])=>drafts.get(id)??a),[...unitCatalog().values()],snapshot.objects.filter(o=>o.kind==='fx'),snapshot);
  const d=dialogPage(r.name+' · 引用关系');
  for(const [label,reverse] of [['引用的资产',false],['使用此资产',true]] as const){
    const h=document.createElement('h3');h.textContent=label;d.append(h);
    const matches=links.filter(l=>refKey(reverse?l.ref:l.owner)===refKey(r));
    if(!matches.length)d.append('无');
    for(const l of matches){const target=reverse?l.owner:l.ref;d.append(command(`${l.field} · ${target.id}`,()=>{d.close();openAsset(target,reverse?l.clip:undefined);}));}
  }
}
function removeAsset(r:AssetEntry) {
  const p=suite(),uses=assetLinks(p.axes.concat(p.objects.flatMap(o=>o.kind==='skill'?[o.axis]:[])),[...unitCatalog().values()],p.objects.filter(o=>o.kind==='fx'),p)
    .filter(l=>refKey(l.ref)===refKey(r)&&refKey(l.owner)!==refKey(r));
  const d=dialogPage(`删除 ${r.name}`);const info=document.createElement('p');
  const native=builtInAsset(p,r);
  const legacy=p.replacements?.filter(row=>row.to.kind===r.kind&&row.to.id===r.id)??[];
  info.textContent=uses.length?`还有 ${uses.length} 处引用，请先选择替换资产。`:'此资产没有其他使用位置。';d.append(info);
  for(const l of uses){const row=document.createElement('div');row.textContent=l.owner.id+' · '+l.field;d.append(row);}
  for(const l of legacy){const row=document.createElement('div');row.textContent='历史引用 · '+l.from.id;d.append(row);}
  if(native)d.append('旧存档和游戏内置引用将使用选定的替代资产。');
  const commit=async(replacement?:string)=>{
    const copy=structuredClone(p);
    if(replacement && r.kind!=='gear'){
      const saved=new Set(copy.objects.filter(o=>o.kind==='unit').map(o=>o.id));
      for(const owner of uses.map(l=>l.owner))if(owner.kind==='unit'&&!saved.has(owner.id)){
        const u=unitCatalog().get(owner.id);if(u){copy.objects.push(structuredClone(u));saved.add(owner.id);}
      }
    }
    if(replacement){
      try{replaceReferences(copy,r,replacement);}
      catch(error){info.textContent=String(error);return;}
      if(native&&(r.kind==='skill'||r.kind==='unit'||r.kind==='fx'))(copy.replacements??=[]).push({from:{kind:r.kind,id:r.id},to:{kind:r.kind,id:replacement}});
    }
    copy.objects=copy.objects.filter(o=>o.id!==r.id||o.kind!==r.kind);
    if(r.kind==='status')copy.statuses=copy.statuses?.filter(s=>s.id!==r.id);
    if(copy.worldContent){
      if(r.kind==='scene')copy.worldContent.scenes=copy.worldContent.scenes.filter(s=>s.id!==r.id);
      if(r.kind==='dungeon')copy.worldContent.dungeons=copy.worldContent.dungeons.filter(s=>s.id!==r.id);
    }
    if(r.kind==='gear'){
      const old=getItemBase(r.id),next=replacement&&getItemBase(replacement);
      if(!old||!next||!compatibleEquipment(old,next)){info.textContent='请选择同部位且原职业可以穿戴的替代装备';return;}
      copy.equipment=copy.equipment?.filter(v=>v.id!==r.id);
      const {id,slot,name,icon,iconAsset,role,main,secondaries}=old;
      (copy.equipmentReplacements??=[]).push({previous:{id,slot,name,icon,iconAsset,role,main,secondaries:[...secondaries]},to:{kind:'gear',id:next.id}});
    }
    if(r.kind==='model'){
      const record=modelRecords.get(r.id);
      copy.modelAssets=(copy.modelAssets??[]).filter(v=>v.id!==r.id);
      if(importedModels.has(r.id))copy.models=copy.models?.filter(v=>v.id!==r.id);
      else if(!record?.source)copy.modelAssets.push({id:r.id,name:r.name,removed:true,...(replacement?{source:{kind:'model' as const,id:replacement}}:{})});
    }
    if(r.kind==='battle')eraseBattle(copy.battleAssets??={items:[],removed:[]},r.id);
    if(r.kind==='motion'){
      const imported=copy.models?.find(m=>m.motions.some(c=>c.id===r.id));
      if(imported)imported.motions=imported.motions.filter(c=>c.id!==r.id);
      copy.motions=copy.motions?.filter(v=>v.id!==r.id);
      copy.motionAssets=(copy.motionAssets??[]).filter(v=>v.id!==r.id);
      if(Object.hasOwn(shippedMotions,r.id)){
        if(!replacement||!hasNativeMotion(replacement)){info.textContent='请选择可供当前骨架采样的原生替代动作';return;}
        copy.motionAssets.push({id:r.id,name:r.name,source:{kind:'motion',id:nativeSource(replacement)},removed:true});
      }
    }
    try{validateProject(copy);await rememberDeleted({project:p,etag:remoteRevision,draft:true});await activate(currentTarget(),{project:copy,etag:remoteRevision,draft:true});}
    catch(e){info.textContent=String(e);}
  };
  const runtimeMotion=r.kind==='motion'&&Object.hasOwn(shippedMotions,r.id);
  const equipment=r.kind==='gear'?getItemBase(r.id):undefined;
  if(equipment)d.append('选择替代模板后，新掉落和初始装备使用该模板。已获得装备按原词条和强化档位读取。');
  if(runtimeMotion)d.append('此动作属于内置动作库。请选择同类骨架动作承接游戏中的默认播放。');
  const needsReplacement=uses.length||runtimeMotion||equipment||native||legacy.length;
  const unit=r.kind==='unit'?unitCatalog().get(r.id):undefined;
  const roomSkill=(id:string)=>{const obj=authored.get('skill/'+id);return (obj?.kind==='skill'?obj.base:id).startsWith('beat.');};
  d.append(command(needsReplacement?'替换全部引用并删除…':'删除资产',()=>{
    if(!needsReplacement)void commit();else chooseAsset('选择替换资产',assetEntries().filter(a=>a.kind===r.kind&&a.id!==r.id&&
      (!unit||drawerUnits.get(a.id)?.player===unit.player&&(!unit.player||CLASS_ROLE[unit.base as ClassKey]===CLASS_ROLE[drawerUnits.get(a.id)!.base as ClassKey]))&&
      (r.kind!=='skill'||roomSkill(r.id)===roomSkill(a.id))&&(!equipment||compatibleEquipment(equipment,getItemBase(a.id)!))&&(!runtimeMotion||
      (hasNativeMotion(a.id)&&nativeSource(a.id)!==r.id&&nativeMotionFamily(nativeSource(a.id))===nativeMotionFamily(r.id)))),a=>void commit(a.id));
  }));
}
function modelForMotion(id:string,models=editorModels()){
  const target=bakedMotions.get(id)?.target;
  if(target)return models.get(target);
  const imported=importedModels.get(id.split('/')[0]);if(imported)return models.get(imported.id);
  const preferred=models.get(modelForSkill(axis.id).model);
  const fits=(u:NonNullable<typeof preferred>)=>!importedModels.has(sourceModel(u.model))&&compatibleMotion(id,u.visual.archetype,enemyLooks.get(sourceModel(u.model)));
  return preferred&&fits(preferred)?preferred:[...models.values()].find(fits);
}
async function copyMotion(id:string,name:string){
  if(hasNativeMotion(id)){
    const copy={id:'motion.'+unique(),name,source:{kind:'motion' as const,id:nativeSource(id)}};
    installNativeMotion(copy);return copy;
  }
  const original=bakedMotions.get(id);
  if(original){const m={...structuredClone(original),id:'rt.'+unique(),name};bakedMotions.set(m.id,m);return m;}
  const model=modelForMotion(id),duration=motionLength(id);
  if(!model||!duration)throw Error('没有可用于复制此动作的骨架');
  const src=await motionRig(model);
  try{
    const dst=await motionRig(model);
    try{const m=bakeRetarget(src,dst,id,model.model,name,new Map(dst.bones.map(b=>[b.name,b.name])),duration);bakedMotions.set(m.id,m);return m;}
    finally{dst.dispose();}
  }finally{src.dispose();}
}
function referenceName(r:AssetRef){
  if(!r.id)return;
  if(r.kind==='fx')return fxObject(r.id)?.name??parts[r.id as keyof typeof parts];
  if(r.kind==='skill')return (drafts.get(r.id)??baseline.get(r.id))?.display?.name??(definition(r.id)&&abilityName(definition(r.id)));
  if(r.kind==='status'&&hasStatusDef(r.id))return statusName(r.id);
  if(r.kind==='battle')return battles.get(r.id)?.name;
}
function studioIcon(r:AssetRef){
    if(r.kind==='status'&&hasStatusDef(r.id))return iconArt(statusArtId(statusAssets.get(r.id)?.base??r.id),getStatus(r.id).icon??'✦');
    if(r.kind==='scene'||r.kind==='dungeon'){
      const scene=r.kind==='scene'?r.id:worldContent().dungeons.find(d=>d.id===r.id)?.stages[0];
      const source=worldContent().scenes.find(s=>s.id===scene)?.source??(scene?.startsWith('scene:')?scene.slice(6):undefined);
      if(source)return illustration('route.'+source,'',true)??undefined;
    }
    if(r.kind==='battle'){
      const event=battles.get(r.id)?.effect.type;
      const marks={damage:'arc',heal:'bloom',status:'sigil',projectile:'bolt',shield:'shield',hitVolume:'ring',zone:'ring',dash:'dash'} as const;
      return glyph(symbol(marks[event as keyof typeof marks]??'burst','#cfad78'),battles.get(r.id)?.name??r.id,32);
    }
    if(r.kind==='skill'){
      const def=definition(r.id);
      if(!def)return;
      const art=(drafts.get(r.id)??baseline.get(r.id))?.display?.iconAsset??'skill.'+r.id;
      return iconArt(art,()=>glyph(skillGlyphDef(def),abilityName(def),32));
    }
    if(r.kind==='gear')return iconArt(gearIconId(r.id),ITEM_BASES.find(v=>v.id===r.id)?.icon??'◇');
    if(['fx','motion','unit','model'].includes(r.kind)){
      const img=document.createElement('img');img.alt='';img.draggable=false;
      const m=r.kind==='model'?(drawerModels??editorModels()).get(r.id):r.kind==='motion'?modelForMotion(r.id,drawerModels):r.kind==='unit'?(drawerUnits??units()).get(r.id):undefined;
      const imported=m&&importedModels.get(sourceModel(m.model));
      const job=m?motionThumb(m,r.kind==='motion'?r.id:imported?.motions[0]?.id??'idle'):thumbnail(r.kind,r.id);
      void job.then(url=>{img.src=url;}).catch(()=>{});return img;
    }
    return undefined;
}
const drawer=contentBrowser({entries:assetEntries,open:openAsset,starred:r=>starred(refKey(r)),
  icon:studioIcon,
  context:(ev,r,refresh)=>{
    const actions:[string,()=>void][]=[['打开编辑',()=>openAsset(r)],['资产属性',()=>{
      const d=dialogPage(r.name+' · 资产属性');
      for(const [label,value] of [['名称',r.name],['资产 ID',r.id],['目录',r.folder??'内容']]){const row=document.createElement('p');row.textContent=`${label}　${value}`;d.append(row);}
      d.append(command('编辑属性',()=>{d.close();openAsset(r);}),command('查看引用',()=>{d.close();showLinks(r);}));
    }],['查看引用',()=>showLinks(r)]];
    if(r.kind==='gameplay'&&r.id.startsWith('ability/'))actions.push(['编辑继承模板',()=>inspectGameplay(r)]);
    if(r.kind==='skill')actions.push(['编辑完整技能轴',()=>inspectAxis(r)]);
    if(r.kind==='battle')actions.push(['编辑完整效果字段',()=>{const value=battles.get(r.id)!;inspectData({title:r.name,key:'battle/'+r.id,schema:dataRoots.effect,value:structuredClone(value.effect) as unknown as DataValue,commit:next=>{const effect=next as unknown as EffectDef;const sample={...structuredClone(axis),events:[{key:'inspect',phase:'release',at:0,effect}],tracks:undefined};validateAxis(sample);storeBattle({...value,effect});refresh();openAsset(r);}}); }]);
    if(r.kind==='scene'||r.kind==='dungeon')actions.push(['克隆',()=>{const source=r.kind==='scene'?sceneAsset(r.id):worldContent().dungeons.find(d=>d.id===r.id)!;const copy={...structuredClone(source),id:r.kind+'.'+unique(),name:source.name+' 副本'};saveWorldAsset(copy);refresh();openAsset({kind:r.kind,id:copy.id});dirtyTabs.add(r.kind+'/'+copy.id);paintTabs();}]);
    if(r.kind==='status')actions.push(['克隆',()=>{const original=readStatusAsset(r.id);const copy={...original,id:'st.custom.'+unique(),name:original.name+' 副本'};storeStatusAsset(copy);refresh();openAsset({kind:'status',id:copy.id});dirtyTabs.add('status/'+copy.id);paintTabs();}]);
    if(r.kind==='battle'){
      const value=battles.get(r.id)!;
      actions.push(['克隆',()=>{const copy={...structuredClone(value),id:'event.'+unique(),name:r.name+' 副本'};storeBattle(copy);refresh();openAsset({kind:'battle',id:copy.id});}],
        ['重命名',()=>askValues('战斗事件名称',[['名称',r.name]],([name])=>{storeBattle({...value,name});refresh();})],['删除',()=>removeAsset(r)]);
    }
    if(r.kind==='motion'){
      actions.push(['克隆',()=>{void copyMotion(r.id,r.name+' 副本').then(m=>{document.dispatchEvent(new CustomEvent('dr-asset-created',{detail:{kind:'motion',id:m.id}}));openAsset({kind:'motion',id:m.id});}).catch(report);}]);
    }
    if(r.kind==='model'){
      actions.push(['克隆',()=>{const m={id:'model.'+unique(),name:r.name+' 副本',source:{kind:'model' as const,id:sourceModel(r.id)}};putModel(m);refresh();openAsset({kind:'model',id:m.id});dirtyTabs.add('model/'+m.id);paintTabs();}]);
    }
    if(r.kind==='motion'&&hasNativeMotion(r.id))
      actions.push(['重命名',()=>askValues('动作名称',[['名称',r.name]],([name])=>{
        installNativeMotion({id:r.id,name,source:{kind:'motion',id:nativeSource(r.id)}});refresh();markTab({kind:'motion',id:r.id,name});dirtyTabs.add(refKey(r));paintTabs();
      })]);
    const editableMotion=r.kind==='motion'?(bakedMotions.get(r.id)??importedModels.get(r.id.split('/')[0])?.motions.find(m=>m.id===r.id)):undefined;
    if(editableMotion){
      actions.push(['重命名',()=>askValues('动作名称',[['名称',r.name]],([name])=>{
        if(!name.trim())throw Error('名称不能为空');
        editableMotion.name=name.trim();refresh();
        document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:'motion',id:r.id,name:editableMotion.name}}));
        if(tabKey===refKey(r))openAsset({kind:'motion',id:r.id});
      })]);
    }
    if(r.kind==='flow'){
      const source=[...baseline].map(([id,a])=>drafts.get(id)??a).find(a=>a.flows?.some((f,i)=>flowAssetId(a.id,f,i)===r.id))!;
      const change=(action:'clone'|'delete'|'rename',name=r.name)=>{
        showWorkspace('skill');changeSkill(source.id);
        edit(a=>{a.flows=(a.flows??[]).map((f,i)=>({...f,id:flowAssetId(a.id,f,i)}));const i=a.flows.findIndex(f=>f.id===r.id);
          if(action==='delete')a.flows.splice(i,1);else if(action==='rename')a.flows[i].name=name;else a.flows.push({...structuredClone(a.flows[i]),id:'flow.'+unique(),name});});
        drawer.refresh();
      };
      actions.push(['克隆',()=>change('clone',r.name+' 副本')],['重命名',()=>askValues('连招名称',[['名称',r.name]],([name])=>change('rename',name))],['删除',()=>{const d=dialogPage('删除连招');d.append('所属技能　'+source.id,command('删除此连招',()=>{d.close();change('delete');}));}]);
    }
    if(r.kind==='skill') actions.push(['克隆',()=>createSkill(drafts.get(r.id)??baseline.get(r.id)!,id=>openAsset({kind:'skill',id}))]);
    if(r.kind==='unit'||r.kind==='fx')actions.push(['克隆',()=>{openAsset(r);el('objClone').click();}]);
    if(r.kind==='gear')actions.push(['克隆',()=>{openAsset(r);[...assetPageHost.querySelectorAll('button')].find(b=>b.textContent==='克隆装备')?.click();}]);
    if(['skill','unit','fx','gear','model','status','scene','dungeon'].includes(r.kind))actions.push(['重命名',()=>{
      askValues('资产显示名称',[['名称',r.name]],([name])=>{
        if(!name.trim())throw Error('名称不能为空');
        if(r.kind==='skill'){openAsset(r);edit(a=>{(a.display??={}).name=name;if(a.rules)a.rules.name=name;});const o=authored.get('skill/'+r.id);if(o)o.name=name;}
        else if(r.kind==='gear'){const g=ITEM_BASES.find(g=>g.id===r.id)!;installEquipment({...g,...equipmentTemplates.get(r.id),name,drop:equipmentTemplates.get(r.id)?.drop??{minDepth:1,maxDepth:50,weight:1,source:'any'}});}
        else if(r.kind==='model'){const m=importedModels.get(r.id);if(m)m.name=name;else putModel({...modelRecords.get(r.id),id:r.id,name});}
        else if(r.kind==='status'||r.kind==='scene'||r.kind==='dungeon'){
          if(r.kind==='status')storeStatusAsset({...readStatusAsset(r.id),name});
          else saveWorldAsset({...(r.kind==='scene'?sceneAsset(r.id):worldContent().dungeons.find(d=>d.id===r.id)!),name});
          dirtyTabs.add(refKey(r));openAsset({...r,name} as AssetEntry);paintTabs();
        }
        else {openAsset(r);const n=el('objectProperties').querySelector<HTMLInputElement>('input');if(n){n.value=name;n.dispatchEvent(new Event('change'));}}
        refresh();
      });
    }]);
    if((r.kind==='motion'&&(editableMotion||hasNativeMotion(r.id)))||['model','gear','skill','unit','fx','dungeon'].includes(r.kind)||
       r.kind==='scene'&&!BLUEPRINTS.some(b=>nativeSceneId(b.info.id)===r.id)||
       r.kind==='status'&&statusAssets.has(r.id)&&!nativeStatus(r.id))actions.push(['删除',()=>removeAsset(r)]);
    actions.push([starred(refKey(r))?'取消收藏':'收藏',()=>{favorite(refKey(r));refresh();}]);menu(ev,actions);
  }});
configureReferences({open:openAsset,locate:drawer.locate,icon:studioIcon,name:referenceName});
document.addEventListener('dr-model-source',e=>{
  const {id,source}=(e as CustomEvent<{id:string;source:string}>).detail,record=modelRecords.get(id);
  if(!record?.source)return;
  const next={...record,source:{kind:'model' as const,id:source}},candidate=suite();
  candidate.modelAssets=(candidate.modelAssets??[]).map(m=>m.id===id?next:m);
  try{validateProject(candidate);putModel(next);dirtyTabs.add('model/'+id);drawer.refresh();openAsset({kind:'model',id});}
  catch(error){report(error);}
});
installContextMenus(drawer.locate,openAsset);
document.addEventListener('dr-asset-created',e=>{activeProject.motions=[...bakedMotions.values()];const r=(e as CustomEvent<AssetRef>).detail;if(r)dirtyTabs.add(refKey(r));drawer.refresh();paintTabs();status('重定向动作草稿已更新');});
el('drawerToggle').onclick=()=>drawer.show(!document.body.classList.contains('drawer-open'));
el('formation').onclick=()=>formationEditor(formations.get(axis.id),preview.distance,assetEntries().filter(r=>r.kind==='unit'),f=>{
  if(f)formations.set(axis.id,f);else formations.delete(axis.id);
  preview.formation=f;stop();currentPreview().load(axis);seek(0);play();
});
el('browseCurrent').onclick=()=>{const current=opened.get(tabKey);if(current)drawer.locate(current);};
const contentDock=el('contentDrawer'),glb=document.createElement('input');glb.type='file';glb.accept='.glb';glb.hidden=true;
async function loadModel(file:File){
  try{
    const target=currentTarget();modelServer(target.origin);
    const m=await importModel(file,uploadModel);
    activeProject.models=[...importedModels.values()];drawer.locate({kind:'model',id:m.id});openAsset({kind:'model',id:m.id});status('已导入模型，保存整套配置后生效');
  }catch(e){report(e);}
}
modelServer(currentTarget().origin);
glb.onchange=()=>{if(glb.files?.[0])void loadModel(glb.files[0]);glb.value='';};
contentDock.querySelector('.drawer-commands')!.append(command('完整项目字段',()=>{inspectData({title:'项目草稿 · 完整字段',key:'project',value:structuredClone(suite()) as unknown as DataValue,commit:async next=>{const p=next as unknown as ProjectConfig;validateProject(p);await activate(currentTarget(),{project:p,etag:remoteRevision,draft:true});}});}),command('导入 GLB',()=>glb.click()),glb);
contentDock.querySelector('.drawer-commands')!.append(command('＋ 添加',()=>{
  const d=dialogPage('新建资产');
  d.append(command('技能',()=>{d.close();createSkill(axis,id=>openAsset({kind:'skill',id}));}),
    command('场景',()=>{d.close();chooseAsset('选择场景模板',assetEntries().filter(v=>v.kind==='scene'),r=>askValues('新建场景',[['名称',r.name+' 副本']],([name])=>{const id='scene.'+unique();saveWorldAsset({...structuredClone(sceneAsset(r.id)),id,name});drawer.filter('scene');openAsset({kind:'scene',id});dirtyTabs.add('scene/'+id);paintTabs();}));}),
    command('地下城',()=>{d.close();chooseAsset('选择首个场景',assetEntries().filter(v=>v.kind==='scene'),r=>askValues('新建地下城',[['名称',r.name+' 地下城']],([name])=>{const id='dungeon.'+unique();saveWorldAsset({id,name,description:name,stages:[r.id],timeLimit:600,difficulty:[{depth:1,hp:1,damage:1}],penalties:[]});drawer.filter('dungeon');openAsset({kind:'dungeon',id});dirtyTabs.add('dungeon/'+id);paintTabs();}));}),
    command('状态效果',()=>{d.close();askValues('新建状态',[['名称','新状态']],([name])=>{const id='st.custom.'+unique();storeStatusAsset({id,name,description:'',kind:'buff',duration:5});drawer.filter('status');openAsset({kind:'status',id});dirtyTabs.add('status/'+id);paintTabs();});}),
    command('特效',()=>{d.close();openObject('fx');el('objNew').click();}),
    command('单位',()=>{d.close();openObject('unit');el('objNew').click();}),
    command('连招状态机',()=>{d.close();showWorkspace('skill');
      const owners=assetEntries().filter(r=>r.kind==='unit');
      chooseAsset('选择连招所属单位',owners,u=>askValues('新建连招',[['名称',u.name+'连招']],([name])=>{
        if(!name.trim())throw Error('请输入连招名称');
        edit(a=>{(a.flows??=[]).push({id:'flow.'+unique(),owner:u.id,name,trigger:'attack',steps:[a.id],window:1,edges:[]});});
        openFlow(name);drawer.filter('flow');
      }));
    }),command('装备',()=>{d.close();const all=assetEntries().filter(r=>r.kind==='gear');chooseAsset('选择装备模板',all,r=>{openAsset(r);[...assetPageHost.querySelectorAll('button')].find(b=>b.textContent==='克隆装备')?.click();});}));
}));
if(sessionStorage.getItem('dr.asset-delete.undo'))contentDock.querySelector('footer')!.append(command('撤销删除',()=>{
  void undoDeleted().catch(report);
}));
contentDock.ondragover=e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault();};
contentDock.ondrop=e=>{const f=e.dataTransfer?.files[0];if(f){e.preventDefault();void loadModel(f);}};
el('unitHome').onclick = () => {drawer.filter('unit');openAsset({kind:'unit',id:unitCatalog().keys().next().value!});};
el('fxHome').onclick = () => {drawer.filter('fx');openAsset({kind:'fx',id:fxIds().includes(asset)?asset:fxIds()[0]});};
for (const [kind,label] of [['status','Buff'],['scene','场景'],['dungeon','关卡'],['gear','装备'],['model','模型']] as const) {
  const btn = command(label, () => drawer.filter(kind));
  btn.title = '筛选' + label + '资产';
  el('flowHome').parentElement!.append(btn);
}
el('drawerToggle').title = 'Ctrl + K 全局搜索 · Ctrl + Space 显示或收起';
function editCurrentJSON() {
  const page = document.body.dataset.page;
  if(page==='flow')return el('flowJson').click();
  const r = opened.get(tabKey);
  if (page === 'skill') return jsonSheet({kind:'skill',id:axis.id}, axis, v => {
    validateAxis(v);
    edit(a => {
      for (const key of Object.keys(a)) Reflect.deleteProperty(a,key);
      Object.assign(a,v);
      multi.clear();
      selected = 'skill';
    },true);
  }, fileDownload);
  const obj = currentObject();
  if (obj && (page === 'unit' || page === 'fx' || page === 'stats'))
    return jsonSheet(obj, obj, v => editObjectJSON(v as typeof obj), fileDownload);
  if (!r) return;
  const data = suite();
  const notify = (name:string) => {
    document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{...r,name}}));
    openAsset({...r,name} as AssetEntry);
  };
  if(r.kind==='gear'){
    type Gear=import('../data/items').EquipmentTemplate;
    assetPageHost.querySelector('aside')?.dispatchEvent(new CustomEvent('dr-gear-json',{detail:{
      show:(value:Gear,apply:(t:Gear)=>void)=>jsonSheet(r,value,v=>{
        const next=v as Gear;
        data.equipment=[...(data.equipment??[]).filter(g=>g.id!==r.id),next];
        validateProject(data);
        apply(next);
      },fileDownload),
    }}));
    return;
  }
  if (r.kind === 'status') return jsonSheet(r, readStatusAsset(r.id), v => {
    const next = v as ReturnType<typeof readStatusAsset>;
    data.statuses = [...(data.statuses??[]).filter(s=>s.id!==r.id),next];
    validateProject(data);
    storeStatusAsset(next);
    notify(next.name);
  }, fileDownload);
  if (r.kind === 'scene' || r.kind === 'dungeon') {
    const world = data.worldContent = structuredClone(worldContent());
    const entry = r.kind === 'scene' ? sceneAsset(r.id) : world.dungeons.find(d=>d.id===r.id)!;
    return jsonSheet(r, entry, v => {
      const next = v as typeof entry;
      if ('stages' in next && r.kind === 'dungeon') world.dungeons = [...world.dungeons.filter(d=>d.id!==r.id),next];
      else if ('regions' in next && r.kind === 'scene') world.scenes = [...world.scenes.filter(s=>s.id!==r.id),next];
      else throw Error('场景或关卡结构不匹配');
      validateProject(data);
      saveWorldAsset(next);
      notify(next.name);
    }, fileDownload);
  }
  if (r.kind === 'battle') return jsonSheet(r, battles.get(r.id), v => {
    const next = v as import('../objects/battleAssets').BattleAsset;
    const library = data.battleAssets ??= {items:[],removed:[]};
    library.items = [...library.items.filter(b=>b.id!==r.id),next];
    validateProject(data);
    storeBattle(next);
    notify(next.name);
  }, fileDownload);
  status('此页可通过「项目服务器」导出整套配置');
}
el('flowHome').parentElement!.append(command('JSON',editCurrentJSON));
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')|| (e.target instanceof HTMLElement && e.target.matches('input,textarea,select,[contenteditable]')))return;
  if(e.ctrlKey&&e.code==='Space'){e.preventDefault();el('drawerToggle').click();}
  else if (document.body.dataset.page === 'skill' && (e.key === 'Delete' || e.key === 'Backspace') &&
      !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey &&
      !(e.target instanceof Element && e.target.closest('#contentDrawer, #assetTabs, #objectMenu'))) {
    e.preventDefault();
    el('del').click();
  }
  else if(['fx','unit'].includes(document.body.dataset.page!)&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'objSave':e.key.toLowerCase()==='y'||e.shiftKey?'objRedo':'objUndo').click();
  }
  else if(document.body.dataset.page==='gear'&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'save':e.key.toLowerCase()==='y'||e.shiftKey?'gearRedo':'gearUndo').click();
  }
  else if(['scene','dungeon'].includes(document.body.dataset.page!)&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'save':e.key.toLowerCase()==='y'||e.shiftKey?'worldRedo':'worldUndo').click();
  }
  else if(document.body.dataset.page==='flow'&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'save':e.key.toLowerCase()==='y'||e.shiftKey?'flowRedo':'flowUndo').click();
  }
  else if(document.body.dataset.page==='battle'&&e.ctrlKey&&['z','y','s'].includes(e.key.toLowerCase())){
    e.preventDefault();el(e.key.toLowerCase()==='s'?'save':e.key.toLowerCase()==='y'||e.shiftKey?'battleRedo':'battleUndo').click();
  }
  else if(document.body.dataset.page==='skill'&&e.ctrlKey&&['s','z','y','d'].includes(e.key.toLowerCase())){
    e.preventDefault();el(({s:'save',z:e.shiftKey?'redo':'undo',y:'redo',d:'copy'} as Record<string,string>)[e.key.toLowerCase()]).click();
  }
});
document.addEventListener('dr-open-asset',ev=>openAsset((ev as CustomEvent<AssetRef>).detail));
el('skillHome').onclick = () => {
  drawer.filter('skill');markTab({kind:'skill',id:axis.id,name:abilityName(definition(axis.id))});
  showWorkspace('skill');
  refreshObjects();
  if (preview) preview.unit = undefined;
  load();
  seek(frame);
};
el('newSkill').onclick = () => createSkill(axis, changeSkill);
input('favorites').onchange = () => showAssetPage(0);
opts(select('group'), [['', '全部技能'], ...entries([...new Set([...axes.keys()].map(category))])]);
skillList();
render();
markTab({kind:'skill',id:axis.id,name:abilityName(definition(axis.id))});
installEditorMenus();
installOutline(el('lanes'));
detailsFilter(el('fields'),document.querySelector('.details-filter')!);
drawer.show(false);
status(`${axes.size} 个技能`);
const saveSuite = serverPanel(
  suite,
  status,
  (data) => fileDownload('DungeonRush-project.json',{...data,gameplay:fullGameplay()}),
  (data) => {
    acceptSavedObjects(data.objects);
    for (const saved of [...data.axes, ...data.objects.flatMap((o) => (o.kind === 'skill' ? [o.axis] : []))]) {
      baseline.set(saved.id, saved);
      if (JSON.stringify(drafts.get(saved.id)) === JSON.stringify(saved)) drafts.delete(saved.id);
    }
    for(const r of [...opened.values()]){
      if(r.kind==='skill' && drafts.has(r.id))continue;
      if(r.kind==='fx'||r.kind==='unit'){
        const current=projectObjects().find(o=>o.kind===r.kind&&o.id===r.id),saved=data.objects.find(o=>o.kind===r.kind&&o.id===r.id);
        if(JSON.stringify(current)!==JSON.stringify(saved))continue;
      }
      if(r.kind==='gear'&&JSON.stringify(equipmentTemplates.get(r.id))!==JSON.stringify(data.equipment?.find(t=>t.id===r.id)))continue;
      dirtyTabs.delete(refKey(r));
    }
    paintTabs();
  },
);
requestAnimationFrame(() => {
  const q = new URL(location.href).searchParams.get('flow');
  if (q) openFlow(q);
  else seek(0);
});
// Newly loaded shaders, models and resized targets can finish while the playhead is paused.
setInterval(() => {
  if (!playing && !document.hidden && ['skill','flow'].includes(document.body.dataset.page!)) preview?.paint();
}, 160);
