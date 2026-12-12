import * as THREE from 'three';
import type { DungeonLayout, ISessionView, ResolvedShape, SimEvent, Vec2 } from '../core/types';
import { playerObjectivePos } from '../run/beats/interact';
import type { ActorView } from './actors';
import { groundOf, type GroundFn } from './ground';
import { installFixtures } from './fixtures';
import { Disposer, hash2 } from './util';
import { TerrainLod, type Surface } from './terrainLod';

// The first pass needs no downloads, shadow maps, post-processing or spell shaders.
// Bake lighting into the same floor and collision cells used by gameplay.
export function entryTerrain(layout: DungeonLayout, ground: GroundFn, compact = false) {
  const { cols, rows, cell, origin, tiles, theme } = layout;
  const meadow = layout.dungeonId === 'scene.golden-line';
  const terrain = new TerrainLod(meadow ? 'golden-sky' : !theme.sky ? undefined :
    theme.style==='town' || theme.style==='citadel' ? 'lantern-sky' : 'vale-sky');
  const batches = new Map<number,{vertices:number[];colors:number[];uv:number[];surface?:Surface;detailOnly:boolean}>();
  const paving = theme.style==='town' || theme.style==='citadel' ? 'lantern-cobble' : 'golden-ashlar';
  const stride = Math.ceil(cols*cell/16)+1;
  function batch(x:number,z:number,wall:boolean,detailOnly=false) {
    const chunk = Math.floor((z-origin.z)/16)*stride + Math.floor((x-origin.x)/16);
    const key = compact ? 3*chunk+(detailOnly ? 2 : Number(wall)) : Number(detailOnly);
    let data = batches.get(key);
    if (!data) {
      const surface = !compact ? undefined : wall ? 'golden-brick' : meadow ? undefined : paving;
      batches.set(key,data={vertices:[],colors:[],uv:[],surface,detailOnly});
    }
    return data;
  }
  let current:ReturnType<typeof batch>;
  const floor = new THREE.Color(meadow ? 0xa86f29 : theme.floor);
  const stone = new THREE.Color(theme.wall), trim = new THREE.Color(theme.trim);
  const moss = new THREE.Color(meadow ? 0x526831 : theme.accent);
  const timber = new THREE.Color(0x55301c), steel = new THREE.Color(0x878483);
  const tint = new THREE.Color();
  function face(color: THREE.Color, light: number, ax: number, ay: number, az: number,
    bx: number, by: number, bz: number, cx: number, cy: number, cz: number, dx: number, dy: number, dz: number) {
    const {vertices,colors,uv,surface} = current;
    vertices.push(ax,ay,az, bx,by,bz, cx,cy,cz, ax,ay,az, cx,cy,cz, dx,dy,dz);
    for (let i = 0; i < 6; i++) colors.push(color.r * light, color.g * light, color.b * light);
    if (surface) {
      const side = ax===cx, vertical = side || az===cz;
      for (let i=vertices.length-18;i<vertices.length;i+=3)
        uv.push(vertices[i+(side?2:0)]/3,vertices[i+(vertical?1:2)]/3);
    }
  }
  function block(x: number, y: number, z: number, w: number, h: number, d: number, color: THREE.Color) {
    const a = x - w, b = x + w, c = z - d, e = z + d, top = y + h;
    face(color,1.25, a,top,c, a,top,e, b,top,e, b,top,c);
    face(color,.6, a,y,c, a,y,e, a,top,e, a,top,c);
    face(color,1, b,y,e, b,y,c, b,top,c, b,top,e);
    face(color,.48, a,y,e, b,y,e, b,top,e, a,top,e);
    face(color,.85, b,y,c, a,y,c, a,top,c, b,top,c);
  }
  const half = cell / 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, tile = tiles[i];
    if (!tile) continue;
    const x = origin.x + c * cell, z = origin.z + r * cell;
    const y = layout.elevation?.[i] ?? 0;
    const noise = hash2(c, r);
    if (tile !== 1) {
      if (![tiles[i-1],tiles[i+1],tiles[i-cols],tiles[i+cols]].includes(1)) continue;
      current = batch(x,z,true);
      if (meadow) {
        // The uphill boundary follows the rail bed. Draw sleepers and both
        // rails outside the playable cells without adding a train simulation.
        if (compact && tiles[i-1]===1 && c>cols/2) {
          current=batch(x,z,false);
          block(x+1.1,y-.38,z+half,1.3,.4,half,stone);
          block(x+1.1,y,z+half,1.18,.1,.13,timber);
          for (const offset of [.38,1.82]) block(x+offset,y+.08,z+half,.075,.14,half+.05,steel);
          continue;
        }
        const alongZ = tiles[i-1]===1 || tiles[i+1]===1;
        block(x+half,y-.25,z+half,.08,1.55,.08,stone);
        for (const height of [.45,1]) block(x+half,y+height,z+half,alongZ ? .04 : half,.12,alongZ ? half : .04,trim);
        continue;
      }
      const h = tile === 3 ? theme.ledgeHeight ?? 1.1 : theme.wallHeight;
      block(x+half,y-.3,z+half, half,h+.3,half,stone);
      block(x+half,y+h-.18,z+half, half+.04,.18,half+.04,trim);
      continue;
    }
    current = batch(x,z,false);
    const a = ground(x,z), b = ground(x,z+cell), d = ground(x+cell,z), e = ground(x+cell,z+cell);
    const nearWall = tiles[i-1] !== 1 || tiles[i+1] !== 1 || tiles[i-cols] !== 1 || tiles[i+cols] !== 1;
    const shade = (.88 + noise*.22 + (a-e)*.2) * (nearWall ? .65 : 1);
    tint.copy(floor).lerp(moss, meadow ? .27+.23*Math.sin(x*.25+z*.17) : noise*.05);
    face(tint,shade, x,a,z, x,b,z+cell, x+cell,e,z+cell, x+cell,d,z);
    if (meadow) {
      current=batch(x,z,false,true);
      for (let j = 0; j < 4; j++) {
        const px = x + hash2(i,j)*cell, pz = z + hash2(j,i)*cell, py = ground(px,pz);
        const h = .09 + noise*.19;
        face(tint,1.4+noise*.5, px-.06,py,pz, px+.08,py+h,pz, px+.09,py+h,pz, px+.05,py,pz);
      }
    }
  }
  for (const {pos,scale,kind,solid} of layout.props) {
    const {x,z} = pos, y = ground(x,z);
    current = batch(x,z,true);
    if (kind === 'tree') {
      block(x,y,z,.15*scale,2.8*scale,.15*scale,stone);
      block(x,y+1.8*scale,z,scale,1.5*scale,scale,moss);
    } else if (solid || kind === 'lamp' || kind === 'brazier') {
      const h = (kind === 'pillar' || kind === 'column' ? 3 : kind === 'lamp' ? 2.3 : 1) * scale;
      const w = (solid ? .43 : .11) * scale;
      block(x,y,z,w,h,w,stone);
      block(x,y+h,z,w+.04,.13,w+.04,trim);
    }
  }
  for (const {vertices,colors,uv,surface,detailOnly} of batches.values()) {
    if (!vertices.length) continue;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if (surface) geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    terrain.patch(geometry,surface,compact && detailOnly,detailOnly);
  }
  return terrain;
}

// Rebuild only the small overlay buffer. Sample the perimeter on the actual
// heightfield so cones, rings and ground targeting stay aligned on slopes.
class EntryCues {
  private readonly positions = new THREE.BufferAttribute(new Float32Array(32768 * 3),3);
  private readonly colors = new THREE.BufferAttribute(new Float32Array(32768 * 3),3);
  private readonly color = new THREE.Color();
  private count = 0;
  readonly mesh = new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({
    vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.85,depthWrite:false,toneMapped:false,
  }));
  constructor(private layout:DungeonLayout, private ground:GroundFn) {
    this.mesh.frustumCulled=false;
    this.mesh.geometry.setAttribute('position',this.positions);
    this.mesh.geometry.setAttribute('color',this.colors);
  }
  private point(x:number, z:number, y:number) {
    this.positions.setXYZ(this.count,x,y,z);
    this.colors.setXYZ(this.count++,this.color.r,this.color.g,this.color.b);
  }
  private edge(x:number,z:number,xx:number,zz:number,width=.055) {
    const {origin,cell,cols,rows,tiles,solid}=this.layout;
    const vx=xx-x,vz=zz-z, scale=width/Math.max(.001,Math.hypot(vx,vz));
    const dx=-vz*scale,dz=vx*scale;
    // Split long sides at cell borders and at the same a-e diagonal used by
    // entryTerrain. Never stretch a cone edge from one side of a gap to the other.
    const gx=(x-origin.x)/cell,gz=(z-origin.z)/cell;
    const cuts=[0,1];
    const split=(start:number,delta:number)=>{
      const end=start+delta;
      for(let i=Math.floor(Math.min(start,end))+1;i<Math.max(start,end);i++) cuts.push((i-start)/delta);
    };
    split(gx,vx/cell);split(gz,vz/cell);split(gx-gz,(vx-vz)/cell);
    cuts.sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++) {
      if (this.count+6>this.positions.count) return;
      const t=cuts[i-1],u=cuts[i],mid=(t+u)/2;
      if (u-t<1e-6) continue;
      const c=Math.floor(gx+mid*vx/cell),r=Math.floor(gz+mid*vz/cell),index=r*cols+c;
      if (c<0 || r<0 || c>=cols || r>=rows || tiles[index]!==1 || solid[index]) continue;
      const left=origin.x+c*cell,top=origin.z+r*cell;
      const a=this.ground(left,top),e=this.ground(left+cell,top+cell);
      const b=this.ground(left,top+cell),d=this.ground(left+cell,top);
      const project=(f:number,sign:number)=>{
        const px=x+vx*f+dx*sign,pz=z+vz*f+dz*sign;
        const s=(px-left)/cell,h=(pz-top)/cell;
        this.point(px,pz,a+(s<h ? (b-a)*h+(e-b)*s : (d-a)*s+(e-d)*h)+.012);
      };
      project(t,-1);project(t,1);project(u,1);
      project(t,-1);project(u,1);project(u,-1);
    }
  }
  shape(shape:ResolvedShape,color:number) {
    const {kind,pos:{x,z},yaw} = shape;
    this.color.setHex(color);
    if (kind === 'line') {
      const s = Math.sin(yaw), c = Math.cos(yaw), half = (shape.width??1)/2, length = shape.length??0;
      for (const sign of [-1,1]) {
        const dx = c*half*sign, dz = -s*half*sign;
        this.edge(x+dx,z+dz,x+dx+s*length,z+dz+c*length);
        const t = sign>0 ? length : 0;
        this.edge(x-dx+s*t,z-dz+c*t,x+dx+s*t,z+dz+c*t);
      }
      return;
    }
    const half = kind==='cone' ? (shape.arcDeg??90)*Math.PI/360 : Math.PI;
    for (const r of kind==='ring' ? [shape.inner,shape.outer] : [shape.range??shape.radius]) {
      if (!r) continue;
      let px = x+Math.sin(yaw-half)*r, pz = z+Math.cos(yaw-half)*r;
      if (kind==='cone') this.edge(x,z,px,pz);
      for (let i=1; i<=32; i++) {
        const angle = yaw-half+2*half*i/32;
        const nx = x+Math.sin(angle)*r, nz = z+Math.cos(angle)*r;
        this.edge(px,pz,nx,nz,Math.min(.07,r*.18));
        px=nx;pz=nz;
      }
      if (kind==='cone') this.edge(x,z,px,pz);
    }
  }
  bar(x:number,y:number,z:number,dx:number,dz:number,color:number) {
    if (this.count+6 > this.positions.count) return;
    this.color.setHex(color);
    this.point(x,z,y);this.point(x+dx,z+dz,y);this.point(x,z,y+.09);
    this.point(x+dx,z+dz,y);this.point(x+dx,z+dz,y+.09);this.point(x,z,y+.09);
  }
  flush() {
    this.mesh.geometry.setDrawRange(0,this.count);
    for (const attr of [this.positions,this.colors]) {
      attr.clearUpdateRanges();
      if (this.count) attr.addUpdateRange(0,this.count*3);
      attr.needsUpdate=true;
    }
    this.count=0;
  }
}

type EntryActor = Pick<ActorView,'id'|'body'|'group'|'mat'|'topY'|'x'|'z'> & {readonly importedRoot?:THREE.Object3D};

/** Live terrain for the web preset and the first frames of detailed presets.
 * ActorManager owns the skeletons and geometries across scene changes. */
export class EntryScene {
  readonly scene = new THREE.Scene();
  readonly ground:GroundFn;
  private readonly cues:EntryCues;
  private readonly terrain:TerrainLod;
  private readonly skins = new Map<THREE.Texture|null,THREE.MeshLambertMaterial>();
  private readonly actors = new Map<EntryActor,THREE.SkinnedMesh>();
  private readonly imported = new Map<EntryActor,Map<THREE.Mesh,THREE.Mesh>>();
  private readonly flashes:{pos:Vec2;time:number;color:number}[] = [];
  private readonly resources = new Disposer();
  private readonly updateFixtures?: ReturnType<typeof installFixtures>;
  constructor(private session:ISessionView, readonly compact = false) {
    const layout = session.world.layout;
    this.ground=groundOf(layout);
    this.cues=new EntryCues(layout,this.ground);
    this.terrain=entryTerrain(layout,this.ground,compact);
    const haze = layout.dungeonId==='scene.golden-line' ? 0xd6a064 : layout.theme.sky?.horizon ?? layout.theme.fog;
    this.scene.background=new THREE.Color(haze);
    this.scene.fog=new THREE.Fog(haze,12,72);
    const sun = new THREE.DirectionalLight(0xffe4b2,1.8);
    sun.position.set(4,6,-3);
    this.scene.add(this.terrain,this.cues.mesh,sun,new THREE.HemisphereLight(0xfff9ef,0x9987a0,1.55));
    if (compact) {
      const fixtures = new THREE.Group();
      this.updateFixtures = installFixtures(layout.dungeonId,fixtures,this.ground,this.resources);
      this.scene.add(fixtures);
    }
  }
  startDetails() {
    if (this.compact) this.terrain.start();
  }
  event(event:SimEvent) {
    if (event.type==='damage' || event.type==='heal' || event.type==='abilityRelease') {
      this.flashes.push({pos:{...event.pos},time:this.session.world.time,
        color:event.type==='damage'?0xffb452:event.type==='heal'?0x68ffad:0x7deaff});
    }
  }
  update(actors:ReadonlyMap<number,EntryActor>, camera:THREE.Camera, preview:ResolvedShape|null) {
    const {world,playerId} = this.session, cues=this.cues;
    this.terrain.update(camera);
    this.updateFixtures?.(this.session.run);
    if (preview) cues.shape(preview,0x5affdc);
    for (const zone of world.zones) cues.shape(zone.shape,zone.team==='hostile'?0xff3321:0x5bdfce);
    for (const e of world.entities) {
      if (e.action?.telegraph) cues.shape(e.action.telegraph,e.team==='hostile'?0xff4935:0x62d7ff);
    }
    const right = camera.matrixWorld.elements;
    for (const [id,actor] of actors) {
      let mesh=this.actors.get(actor);
      if (!mesh) {
        mesh=actor.body.clone(false);
        const map=actor.mat.map;
        let skin=this.skins.get(map);
        if (!skin) {
          skin=new THREE.MeshLambertMaterial({map,vertexColors:true,toneMapped:false});
          this.skins.set(map,skin);
        }
        mesh.material=skin;
        this.scene.add(mesh);
        this.actors.set(actor,mesh);
      }
      // The compact scene has separate draw objects. Share the live skeleton and material,
      // and copy each mesh's world transform so animated rigid attachments follow it too.
      if(actor.importedRoot){
        let parts=this.imported.get(actor);
        if(!parts){
          const copies=new Map<THREE.Mesh,THREE.Mesh>();
          actor.importedRoot.traverse(o=>{
            if(!(o instanceof THREE.Mesh))return;
            const draw=o.clone(false);draw.matrixAutoUpdate=false;
            this.scene.add(draw);copies.set(o,draw);
          });
          this.imported.set(actor,parts=copies);
        }
        for(const [source,draw] of parts){
          draw.visible=actor.group.visible&&source.visible;
          draw.matrix.copy(source.matrixWorld);draw.matrixWorldNeedsUpdate=true;
          draw.morphTargetInfluences=source.morphTargetInfluences;
        }
      }
      mesh.visible=actor.group.visible&&!this.imported.get(actor)?.size;
      mesh.position.copy(actor.group.position);
      mesh.quaternion.copy(actor.group.quaternion);
      mesh.scale.copy(actor.group.scale);
      const e=world.getEntity(id);
      if (!e?.alive || !actor.group.visible) continue;
      const hostile=e.team==='hostile';
      if (!this.compact && id!==playerId) {
        const hp=Math.max(0,Math.min(1,e.hp/e.stats.maxHp));
        cues.bar(actor.x-right[0]*.5,actor.topY()+.23,actor.z-right[2]*.5,right[0]*hp,right[2]*hp,hostile?0xff4935:0x63ffb9);
      }
      cues.shape({kind:'circle',pos:actor,yaw:0,radius:e.radius},hostile?0xbf3829:0x55cfbf);
    }
    for (const [actor,mesh] of this.actors) if (actors.get(actor.id)!==actor) {
      mesh.removeFromParent();
      this.imported.get(actor)?.forEach(draw=>draw.removeFromParent());this.imported.delete(actor);
      this.actors.delete(actor);
    }
    const objective=playerObjectivePos(this.session);
    if (objective) cues.shape({kind:'circle',pos:objective,yaw:0,radius:1.2},0xffdf55);
    const beat = this.session.run.beat;
    if (this.compact && beat && !beat.grade) {
      for (const [index,actor] of beat.actors.entries()) {
        if (actor.done || (beat.keystone==='sequence' && !actor.usable)) continue;
        const highlighted = actor.lit || beat.cue === index;
        cues.shape({kind:'circle',pos:actor,yaw:0,radius:actor.radius??2.2},highlighted ? 0xffdd44 : 0x65cedd);
      }
    }
    for (const door of world.layout.doors) if (!door.open) {
      const {x,z}=door.pos, dx=door.width*Math.cos(door.yaw), dz=-door.width*Math.sin(door.yaw);
      for(let i=0;i<12;i++) cues.bar(x-dx/2,this.ground(x,z)+i*.15,z-dz/2,dx,dz,0xc58845);
    }
    for (const p of world.projectiles) {
      const y=this.ground(p.pos.x,p.pos.z)+.9;
      cues.bar(p.pos.x-right[0]*.18,y,p.pos.z-right[2]*.18,right[0]*.36,right[2]*.36,p.team==='hostile'?0xff5e21:0x8eefff);
    }
    while(this.flashes.length && this.flashes[0].time<world.time-.3)this.flashes.shift();
    for (const flash of this.flashes) cues.shape({kind:'circle',pos:flash.pos,yaw:0,radius:.25+3*(world.time-flash.time)},flash.color);
    cues.flush();
  }
  dispose() {
    this.resources.dispose();
    this.actors.clear();
    this.imported.clear();
    this.scene.clear();
    for (const skin of this.skins.values()) skin.dispose();
    this.skins.clear();
    this.terrain.dispose();
    this.cues.mesh.material.dispose();
    this.cues.mesh.geometry.dispose();
  }
}
