import {sourceMusters} from './sourceMusters';
import { unzlibSync } from 'fflate';
import {assets_greywolf_navigation as navigation} from '../../objects/gameplayResources';
import {assets_stonehenge_navigation as solstice} from '../../objects/gameplayResources';
import {assets_lanterntown_navigation as lanternTown} from '../../objects/gameplayResources';
import {assets_golden_line_navigation as goldenLine} from '../../objects/gameplayResources';
import {assets_unsung_vale_navigation as unsungVale} from '../../objects/gameplayResources';
import {assets_combat_stages_navigation as combatStages} from '../../objects/gameplayResources';
import { maps } from '../../../assets/greywolf/maps.js';
import type { Vec2 } from '../../core/types';
import type { LabelKey } from '../../i18n/types';
import { sourceRouteEnglish } from '../../i18n/sourceRoutes';
import { doorId, type Blueprint } from '../blueprint';
import type { DungeonBeatScript } from '../beats/types';
import { EMBERFALL } from './emberfall';
import { MOONWAKE } from './moonwake';
import { guardianId, jobKey, keystones } from '../keystones';
import { fixtureSites } from '../fixtureSites';

const sourceMaps = [
  ...maps.map(map=>({...map,id:String(map.id),dungeonId:`gw.${map.id}`,nav:navigation[map.id as keyof typeof navigation]})),
  {id:'stonehenge-solstice',dungeonId:'scene.stonehenge-solstice',name:'Stonehenge Solstice',theme:'classic',nav:solstice},
  {id:'lanterntown',dungeonId:'scene.lanterntown',name:'LanternTown',theme:'classic',nav:lanternTown},
  {id:'golden-line',dungeonId:'scene.golden-line',name:'The Golden Line',theme:'classic',nav:goldenLine},
  {id:'unsung-vale',dungeonId:'scene.unsung-vale',name:'Unsung Vale',theme:'youming',nav:unsungVale},
  ...Object.entries(combatStages).map(([id,nav])=>({id,dungeonId:`scene.${id}`,name:
    id==='night-watch'?'Moonlit Night Watch':id==='rune-court'?'Runic Casting Court':id==='ritual-circle'?'Candlelit Ritual Circle':'Elemental Bending Yard',theme:'classic',nav})),
];
// Tight landmarks give the party fewer uninterrupted attack windows during a five-minute run.
function guardianBalance(id:string,theme:string|number|undefined) {
  if(id==='stonehenge-solstice')return {healthScale:.97,damageScale:.27};
  if(id==='lanterntown')return {healthScale:.93,damageScale:.43};
  if(id==='sunken_bell_mine')return {healthScale:1,damageScale:.76};
  if(id==='rune-court'||id==='ritual-circle')return {soloHealthScale:1.07};
  if(theme==='youming')return {healthScale:1,damageScale:.56};
  return {};
}
/** A portal can be on a stair landing or between two monoliths. Keep the trigger at the
 * original landmark and use the closest broad fighting surface on its own level. */
function guardianCourt(exit:Vec2, otherLandmarks:Vec2[], heights:DataView, cols:number, rows:number, keepAway=0): Vec2 {
  const cell=(x:number,z:number)=>z*cols+x;
  const start=cell(Math.floor(exit.x),Math.floor(exit.z));
  const elevation=heights.getInt16(start*2,true);
  const inside=(x:number,z:number)=>x>=1&&x<cols-1&&z>=1&&z<rows-1&&Math.abs(heights.getInt16(cell(x,z)*2,true)-elevation)<=50;
  const seen=new Set([start]),queue=[start];
  let best=exit,bestScore=-Infinity;
  for(let i=0;i<queue.length;i++){
    const x=queue[i]%cols,z=Math.floor(queue[i]/cols);
    let clearance=8;
    for(let dz=-7;dz<=7;dz++)for(let dx=-7;dx<=7;dx++)
      if(!inside(x+dx,z+dz))clearance=Math.min(clearance,Math.hypot(dx,dz));
    const distance=Math.hypot(x+.5-exit.x,z+.5-exit.z);
    const overlaps=otherLandmarks.some(p=>Math.hypot(x+.5-p.x,z+.5-p.z)<Math.min(12,Math.hypot(exit.x-p.x,exit.z-p.z)-1));
    const score=clearance-distance*.12-(overlaps?20:0)-Math.max(0,keepAway-distance)*4;
    if(score>bestScore){bestScore=score;best={x:x+.5,z:z+.5};}
    for(const [nx,nz] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){
      const next=cell(nx,nz);
      if(!seen.has(next)&&inside(nx,nz)&&Math.hypot(nx+.5-exit.x,nz+.5-exit.z)<=12){seen.add(next);queue.push(next);}
    }
  }
  return best;
}
export const greyWolfDungeons:Blueprint[]=sourceMaps.map(map=>{
  const nav=map.nav;
  const [name, entry, relic, exit] = sourceRouteEnglish[map.dungeonId];
  const base=map.theme==='classic'?EMBERFALL:MOONWAKE;
  const objective=fixtureSites[map.dungeonId][0]?.pos??nav.goal;
  const muster=sourceMusters[map.dungeonId];
  const points=[nav.spawn,objective,muster.pos,nav.exit];
  const radius = points.map((p,i) => Math.min(10, ...points.filter((_,j)=>i!==j).map(q=>Math.max(Math.abs(q.x-p.x),Math.abs(q.z-p.z))*.45)));
  const raw=unzlibSync(Uint8Array.from(atob(nav.floor),c=>c.charCodeAt(0)));
  const heights=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
  const court=map.id==='lanterntown'||map.id==='stonehenge-solstice'
    ? guardianCourt(nav.exit,[nav.spawn,nav.goal],heights,nav.cols,nav.rows):nav.exit;
  const rooms:Blueprint['rooms']=[
    {id:'entry',kind:'start',name:entry,expectedClear:0},
    {id:'relic',kind:'pack',name:relic,expectedClear:35},
    {id:'muster',kind:'arena',name:muster.name,expectedClear:68},
    {id:'exit',kind:'boss',name:exit,expectedClear:60},
  ];
  const route=keystones[map.dungeonId];
  // The optional escort guards a side approach. Both groups occupy valid floor in the same room.
  const side=guardianCourt(objective,[nav.spawn,nav.exit],heights,nav.cols,nav.rows,9);
  const flank=guardianCourt(objective,[nav.spawn,nav.exit,side],heights,nav.cols,nav.rows,9);
  return {
    alternateForcesPacks:true,
    cols:nav.cols,rows:nav.rows,spawn:nav.spawn,spawnYaw:nav.yaw,
    info:{...base.info,id:map.dungeonId,name,blurb:rooms.map(r=>r.name).join(' → '),roomCount:rooms.length,parTime:375,
      bossName:route.boss[0],minibossName:undefined,
      theme:{...base.info.theme,id:'theme.'+map.id,style:'dungeon',sky:undefined}},
    rooms,
    carve(canvas){
      for(const [i,room] of rooms.entries()) canvas.room(room.id,room.kind,room.name,room.id==='exit'?court:points[i],points[i],[],{floor:0});
      for(let i=0;i<nav.cols*nav.rows;i++) {
        const y=heights.getInt16(i*2,true);
        if(y===-32768)continue;
        const x=i%nav.cols+.5,z=Math.floor(i/nav.cols)+.5;
        canvas.floor[i]=1;canvas.elev[i]=y/100;
        // Only landmarks trigger encounters. The space between them remains freely traversable.
        const room=points.findIndex((p,j)=>Math.max(Math.abs(x-p.x),Math.abs(z-p.z))<=radius[j]);
        canvas.owner[i]=room<0&&Math.hypot(x-court.x,z-court.z)<=8?3:room;
      }
      // The original extraction site is open ground. Lighting it summons its guardian.
      canvas.doors.push({id:doorId('relic','muster'),kind:'gate',cells:[],pos:muster.pos,yaw:nav.yaw,width:0,open:false});
      canvas.doors.push({id:doorId('muster','exit'),kind:'boss',cells:[],pos:nav.exit,yaw:nav.yaw,width:0,open:false});
    },
    tables:{patrol:{entries:[
      {id:route.lead,cost:3,weight:1,max:1},
      {id:route.escort,cost:2,weight:3},
      {id:route.swarm,cost:1,weight:2,max:3},
    ],elite:{id:route.elite,cost:6},maxCount:5},
      flank:{entries:[{id:route.swarm,cost:1,weight:1},{id:route.escort,cost:2,weight:2}],
        elite:{id:route.elite,cost:6},maxCount:5}},
    packs:[{room:'relic',at:objective,budget:11,table:'patrol',lead:route.lead,formation:'ranks'},
      {room:'relic',at:side,budget:6,table:'flank',optional:true,elite:true,formation:'ring',stance:'hold'},
      {room:'relic',at:flank,budget:6,table:'flank',optional:true,lead:route.escort,formation:'scatter',stance:'hold'}],
    arenas:[{room:'muster',table:'patrol',waves:[
      {budget:8,lead:route.escort,ambush:true}, {budget:10,lead:route.lead,ambush:true},
      {budget:13,elite:true,lead:route.escort,ambush:true},
    ]}],bosses:[{room:'exit',enemyId:guardianId(map.dungeonId),final:true,summonAtGate:doorId('muster','exit'),
      ...guardianBalance(map.id,map.theme)}],
    beats:[{room:'entry',type:'teach',intensity:.2},{room:'relic',type:'combat',intensity:.65},{room:'muster',type:'combat',intensity:.82},{room:'exit',type:'climax',intensity:1}],
  };
});

export const greyWolfScripts:DungeonBeatScript[]=greyWolfDungeons.map((bp,index)=>{
  const {nav}=sourceMaps[index];
  const route=keystones[bp.info.id];
  return {
    dungeonId:bp.info.id,thread:{id:'relic',label:'gw.reserve',tokenMax:4,spendAtBoss:'beat.thread.relic'},
    beats:bp.rooms.map(room=>{
      const base={room:room.id,id:`${bp.info.id}.${room.id}`,params:{points:[],budgets:[]},budget:{bodies:0,forces:0}};
      switch(room.id){
        case 'entry': return {...base,type:'lesson',slot:'start',title:'gw.entry',instruction:'key.entry'};
        case 'relic': return {...base,type:'recover',slot:'trash2',title:`key.${route.task}` as LabelKey,instruction:jobKey(bp.info.id),keystone:route.task,
          params:{points:fixtureSites[bp.info.id].map(site=>site.pos),budgets:[11]},budget:{bodies:5,forces:11}};
        case 'muster': {
          const arena=bp.arenas[0], budgets=arena.waves.map(w=>w.budget);
          return {...base,type:'counterattack',slot:'arena3',title:'key.counterattack',instruction:'key.counterJob',
            params:{points:[sourceMusters[bp.info.id].pos],budgets},budget:{bodies:budgets.length*bp.tables[arena.table].maxCount,forces:budgets.reduce((a,b)=>a+b,0)}};
        }
        default: return {...base,type:'boss',slot:'boss',title:'gw.guardian',instruction:'key.boss',params:{points:[nav.exit],budgets:[]}};
      }
    }),
  };
});
