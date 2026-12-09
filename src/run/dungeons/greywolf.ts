import { unzlibSync } from 'three/addons/libs/fflate.module.js';
import navigation from '../../../assets/greywolf/navigation.json';
import { maps } from '../../../assets/greywolf/maps.js';
import type { Blueprint } from '../blueprint';
import type { DungeonBeatScript } from '../beats/types';
import { EMBERFALL } from './emberfall';
import { MOONWAKE } from './moonwake';

export const greyWolfDungeons:Blueprint[]=maps.map(map=>{
  const nav=navigation[map.id as keyof typeof navigation];
  const base=map.theme==='classic'?EMBERFALL:MOONWAKE;
  const practice=map.id==='courtyard';
  const points=[nav.spawn,nav.goal,nav.exit];
  const raw=unzlibSync(Uint8Array.from(atob(nav.floor),c=>c.charCodeAt(0)));
  const heights=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
  const rooms:Blueprint['rooms']=[
    {id:'entry',kind:'start',name:nav.names[0],expectedClear:0},
    {id:'relic',kind:'pack',name:nav.names[1],expectedClear:35},
    {id:'exit',kind:'boss',name:nav.names[2],expectedClear:60},
  ];
  const enemyId=map.theme==='classic'?'mob.ember.thrall':'mob.moon.bowman';
  const boss=practice?'mob.town.watch.liveryman':map.theme==='classic'?'boss.dross':'boss.bellwarden';
  return {
    cols:nav.cols,rows:nav.rows,spawn:nav.spawn,spawnYaw:nav.yaw,
    info:{...base.info,id:'gw.'+map.id,name:String(map.name),blurb:nav.names.join(' → '),roomCount:3,parTime:300,
      bossName:practice?'演武教头':map.theme==='classic'?'Kiln-Warden Dross':'Bell Warden',minibossName:undefined,
      theme:{...base.info.theme,id:'theme.'+map.id,style:'dungeon',sky:undefined}},
    rooms,
    carve(canvas){
      for(const [i,room] of rooms.entries()) canvas.room(room.id,room.kind,room.name,points[i],points[i],[],{floor:0});
      for(let i=0;i<nav.cols*nav.rows;i++) {
        const y=heights.getInt16(i*2,true);
        if(y===-32768)continue;
        const x=i%nav.cols+.5,z=Math.floor(i/nav.cols)+.5;
        canvas.floor[i]=1;canvas.elev[i]=y/100;
        canvas.owner[i]=points.reduce((best,p,j)=>Math.hypot(x-p.x,z-p.z)<Math.hypot(x-points[best].x,z-points[best].z)?j:best,0);
      }
    },
    tables:{patrol:{entries:[{id:enemyId,cost:1,weight:1}],elite:{id:enemyId,cost:1},maxCount:practice?1:3}},
    packs:[{room:'relic',at:nav.goal,budget:practice?1:3,table:'patrol'}],arenas:[],bosses:[{room:'exit',enemyId:boss,final:true}],
    beats:[{room:'entry',type:'teach',intensity:1},{room:'relic',type:'combat',intensity:3},{room:'exit',type:'climax',intensity:5}],
  };
});

// Use the game's ordinary encounter controller and objective HUD for source-map runs.
export const greyWolfScripts:DungeonBeatScript[]=greyWolfDungeons.map(bp=>({
  dungeonId:bp.info.id,thread:{id:'ember',label:'beat.ember.thread',tokenMax:4,spendAtBoss:bp.info.bossName},
  beats:bp.rooms.map((room,i)=>({
    room:room.id,id:bp.info.id+'.'+room.id,type:i===2?'boss':'lesson',slot:i===0?'start':i===1?'trash2':'boss',
    title:i===2?'beat.idg.ember.8.title':'play.dungeon',instruction:i===2?'beat.idg.ember.8.job':'play.dungeon',
    params:{points:[],budgets:[]},budget:{bodies:i===1?3:0,forces:i===1?3:0},
  })),
}));
