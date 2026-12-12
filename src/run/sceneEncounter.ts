import type {IWorld,Vec2,Entity} from '../core/types';
import type {SceneAsset,SceneEvent,SceneWave} from '../objects/worldContent';

/** Each encounter owns its flags, once bits and live wave handles, including repeated uses of one scene. */
export class SceneEncounter {
  private flags=new Map<string,boolean>();private fired=new Set<string>();private cleared=new Set<string>();
  private live=new Map<string,Set<number>>();private occupied=new Set<string>();private elapsed=0;private started=false;private done=false;
  constructor(private world:IWorld,private scene:SceneAsset,private offset:Vec2,private depth:number,private scaling:{hpMult:number;dmgMult:number},private advance:()=>void,private doorPrefix=''){}
  update(dt:number){
    if(this.done)return;const previous=this.elapsed;this.elapsed+=dt;
    const start=!this.started;this.started=true;const events:SceneEvent[]=[];
    if(start){
      for(const p of this.scene.placements??[])if(p.onStart)this.spawnAt(p);
      events.push({kind:'start'});
    }
    for(const [id,ids] of this.live){if(![...ids].some(i=>this.world.getEntity(i)?.alive)){this.live.delete(id);this.cleared.add(id);events.push({kind:'clear',wave:id});}}
    const party=this.world.party().filter(e=>e.kind==='player'&&e.alive);
    for(const r of this.scene.regions){const inside=party.some(e=>Math.abs(e.pos.x-this.offset.x-r.x)<=r.width/2&&Math.abs(e.pos.z-this.offset.z-r.z)<=r.length/2);
      if(inside===this.occupied.has(r.id))continue;
      if(inside)this.occupied.add(r.id);else this.occupied.delete(r.id);events.push({kind:inside?'enter':'exit',region:r.id});}
    for(const rule of this.scene.rules){if(this.done)break;if(rule.once&&this.fired.has(rule.id))continue;
      const e=rule.event;const matches=e.kind==='timer'?((start&&e.seconds===0)||(e.seconds>0&&(rule.once?previous<e.seconds&&this.elapsed>=e.seconds:Math.floor(previous/e.seconds)<Math.floor(this.elapsed/e.seconds)))):
        events.some(v=>v.kind===e.kind&&(!('region'in v)||'region'in e&&v.region===e.region)&&(!('wave'in v)||'wave'in e&&v.wave===e.wave));
      if(!matches||!rule.conditions.every(c=>c.kind==='depth'?this.depth>=c.min:c.kind==='flag'?(this.flags.get(c.name)??false)===c.value:this.cleared.has(c.wave)))continue;
      this.fired.add(rule.id);
      for(const a of rule.actions){
        if(a.kind==='flag')this.flags.set(a.name,a.value);
        if(a.kind==='spawn'){
          const point=this.scene.placements?.find(p=>p.id===a.wave);
          if(point)this.spawnAt(point);else this.spawn(this.scene.waves.find(w=>w.id===a.wave)!);
        }
        if(a.kind==='status')for(const member of this.world.party())this.world.applyStatus(member,a.status,{srcId:member.id});
        if(a.kind==='door')this.world.setDoorOpen(this.doorPrefix+a.door,a.open);
        if(a.kind==='advance'){this.done=true;this.advance();break;}
      }
    }
  }
  private spawnAt(p:NonNullable<SceneAsset['placements']>[number]){
    const pos={x:p.x+this.offset.x,z:p.z+this.offset.z};
    const e=this.world.spawnEnemy(p.unit.id,this.world.nearestWalkable(pos,.6),{...this.scaling,inCombat:p.inCombat,yaw:p.yaw*Math.PI/180});
    this.cleared.delete(p.id);
    const ids=this.live.get(p.id)??new Set<number>();
    ids.add(e.id);this.live.set(p.id,ids);
  }
  private spawn(wave:SceneWave){
    const r=this.scene.regions.find(r=>r.id===wave.region)!;this.cleared.delete(wave.id);const ids=this.live.get(wave.id)??new Set<number>();this.live.set(wave.id,ids);
    for(const m of wave.members)for(let i=0;i<m.count;i++){
      const pos={x:this.offset.x+r.x+this.world.rng.range(-.45,.45)*r.width,z:this.offset.z+r.z+this.world.rng.range(-.45,.45)*r.length};
      const e=this.world.spawnEnemy(m.unit,this.world.nearestWalkable(pos,.6),{...this.scaling,inCombat:true});ids.add(e.id);
    }
  }
  get enemies():Entity[]{return [...this.live.values()].flatMap(ids=>[...ids].map(id=>this.world.getEntity(id)).filter((e):e is Entity=>!!e&&e.alive));}
  dispose(){for(const e of this.enemies)this.world.despawn(e.id);this.done=true;}
}
