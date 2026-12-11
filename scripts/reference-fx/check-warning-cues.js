import * as T from 'three';
import {DecalPool, DS} from '../../src/view/decals';
import {loadSourceSpell} from '../../src/view/vfx/sourceSpellRuntime';

// Freeze two real casts on the same simulation step. Read the shared HDR attachment
// before grading so changes in bloom or exposure cannot masquerade as a clearer warning.
export async function checkWarningCues(frame, target, scene, foreground, camera, wall, layer) {
  const pool = new DecalPool(scene, 1, {value:.4});
  const point = {x:0,z:0};
  const world = {getEntity:id=>({id,team:'party',pos:point})};
  const settings = {quality:'medium',fxDensity:'full'};
  const sources = [
    {id:'mage.hf.ult',family:'shots',key:'cryo',placement:'ground'},
    {id:'mage.hf.quill3',family:'linear',key:'ice',placement:'target'},
  ];
  const read = async (showSpells, showCue, late, blocked) => {
    wall.visible=blocked;
    cue.mesh.visible=showCue;
    frame.hasVisibleSpells=()=>late;
    const effects=()=>{if(showSpells)layer.drawNative(frame,camera);};
    if(target){
      frame.drawHeight(foreground,camera,target);
      frame.drawOverlay(target,null,scene,camera,effects);
    } else frame.draw(scene,camera,effects);
    const raw=await frame.renderer.readRenderTargetPixelsAsync(target??frame.world,0,0,256,160);
    return Float32Array.from(raw,T.DataUtils.fromHalfFloat);
  };
  camera.position.set(0,6,4);camera.lookAt(0,0,0);camera.updateMatrixWorld();
  wall.position.copy(camera.position).multiplyScalar(.65);wall.quaternion.copy(camera.quaternion);
  pool.begin();
  const cue=pool.next().look(DS.teleHostile,new T.Color(.82,.075,.025),new T.Color(1,.55,.12),.8,.98,
    {verb:'avoid',urgent:true,fill:0}).resolved({kind:'circle',pos:point,radius:1.2,yaw:0});
  pool.end();
  const previous=frame.hasVisibleSpells;
  try {
    await layer.prepareLoadout(sources.map(s=>s.id),undefined,frame);
    for(const [i,source] of sources.entries()){
      await layer.warmNative(frame,await loadSourceSpell(source.family,source.key),0);
      layer.handle({type:'abilityRelease',id:i+1,castId:513+i,abilityId:source.id,pos:point,aimPoint:point,yaw:0,feel:'large'},
        world,1,settings,0,{source,duration:4,speed:1,age:0,scale:1,place:g=>g.position.set(0,0,0)});
    }
    await new Promise(resolve=>setTimeout(resolve,0));
    for(let i=0;i<44;i++)layer.update(1/60,world,settings,1);
    const casts=[...layer.casts].filter(c=>c.stage && c.group.visible).map(c=>c.stage.family+'/'+c.stage.key);
    const clean=await read(false,true,false,false), spells=await read(true,false,false,false);
    const old=await read(true,true,false,false), current=await read(true,true,true,false);
    const blocked=await read(true,true,true,true), blockedBase=await read(true,false,true,true);
    let overlap=0, changed=0, occludedLeaks=0, oldError=0, newError=0;
    const delta=(a,b,i)=>Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
    for(let i=0;i<clean.length;i+=4){
      if(delta(blocked,blockedBase,i)>.002)occludedLeaks++;
      if(clean[i]<.1 || Math.max(spells[i],spells[i+1],spells[i+2])<.04)continue;
      overlap++;
      oldError+=delta(old,clean,i);
      newError+=delta(current,clean,i);
      if(delta(old,current,i)>.015)changed++;
    }
    return {casts,overlap,changed,occludedLeaks,oldError:oldError/Math.max(1,overlap),newError:newError/Math.max(1,overlap)};
  }finally{
    frame.hasVisibleSpells=previous;layer.reset();pool.dispose();wall.visible=false;
  }
}
