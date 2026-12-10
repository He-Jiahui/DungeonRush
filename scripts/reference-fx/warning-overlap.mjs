import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

/** Compare warning contrast on precisely the same source spell frame. */
export async function checkWarningOverlap(page,url,out,dungeonId,quality) {
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>!!window.__viewHarness,null,{timeout:120000});
  const report=await page.evaluate(async({dungeonId,quality})=>{
    const h=window.__viewHarness;
    const ids=h.gallery({classes:['mage'],enemies:['mob.ember.crusher'],enemyDist:5,dungeonId,quality,seed:242,depth:1});
    const w=h.session.world, player=h.session.player, enemy=w.getEntity(ids['mob.ember.crusher']);
    for(const e of w.hostiles())if(e!==enemy)w.despawn(e.id);
    const {getAbility}=await import('/game.js');
    const spell=getAbility('mage.hf.ult');
    if(!player.abilities.some(s=>s.def.id===spell.id))player.abilities.push({def:spell,charges:1,cooldownLeft:0,lockout:0});
    h.view.fx.referenceCasts.preload('',[spell.id],h.view.renderer);
    await h.sceneryReady();
    h.camera(player.yaw,.48,6.5);
    if(!h.fire(player.id,spell.id,{targetId:enemy.id,seconds:0}))throw Error('Hoarfrost channel refused');
    const zone=w.spawnZone({team:'hostile',ownerId:enemy.id,pos:{...enemy.pos},abilityId:'mech.010',def:{
      type:'zone',at:'self',shape:{kind:'circle',radius:1.8},delay:4,duration:0,
      onTick:[{type:'damage',shape:{kind:'target'},amount:{power:3},canCrit:false}]}});
    h.frozen=false;
    // Freeze during the actual visible release; its lifetime depends on the skill axis and the hit outcome.
    let releaseAt;
    for(let n=0;n<240;n++){
      h.frames(1,1/60);await new Promise(requestAnimationFrame);
      if(h.view.scene.getObjectByName('Source spell node pass'))releaseAt??=w.time;
      if(releaseAt!==undefined&&w.time-releaseAt>=.85)break;
    }
    h.frozen=true;
    const source=h.view.scene.getObjectByName('Source spell node pass');
    if(!source || !w.zones.includes(zone) || zone.delayLeft<=0)throw Error('Missing active spell or ground warning');
    const warnings=h.view.decals.slots.filter(s=>s.mesh.visible && s.mesh.material.uniforms.uHostile.value>.5);
    if(!warnings.length)throw Error('No hostile decal');
    const canvas=h.canvas,gl=canvas.getContext('webgl2'), width=canvas.width,height=canvas.height;
    const targetIds=new Map(), traces=[];
    let phase='';
    const snapshot=(label,renderer,camera)=>{
      const fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
      if(!targetIds.has(fb))targetIds.set(fb,targetIds.size+1);
      if(traces.length<50)traces.push({phase,label,fb:fb?targetIds.get(fb):0,view:[...gl.getParameter(gl.VIEWPORT)],
        scissor:[gl.isEnabled(gl.SCISSOR_TEST),...gl.getParameter(gl.SCISSOR_BOX)],camera:camera?.uuid,frame:renderer.info.render.frame});
    };
    for(const [label,node] of [['spell',source],...warnings.map(s=>['warning',s.mesh])]){
      for(const hook of ['onBeforeRender','onAfterRender']){
        const old=node[hook];
        node[hook]=function(...args){snapshot(label+'-'+hook,args[0],args[2]);old.apply(this,args);};
      }
    }
    const states=warnings.map(s=>({mesh:s.mesh,order:s.mesh.renderOrder,fill:s.mesh.material.uniforms.uFill.value}));
    const capture=(withSource,visible,top,outline=false,image=false)=>{
      phase=[withSource,visible,top,outline].map(Number).join('');
      source.visible=withSource;
      for(const {mesh,order,fill} of states){
        mesh.visible=visible;mesh.renderOrder=top?order:26;
        mesh.material.uniforms.uFill.value=outline?0:fill;
      }
      h.view.draw(0);
      const bytes=new Uint8Array(width*height*4);
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      return {bytes,image:image?canvas.toDataURL('image/png').split(',')[1]:undefined};
    };
    const ground=capture(false,false,false), edge=capture(false,true,false,true), clean=capture(false,true,false);
    const spellOnly=capture(true,false,false), before=capture(true,true,false,false,true),after=capture(true,true,true,false,true);
    const diff=(a,b,i)=>Math.max(Math.abs(a.bytes[i]-b.bytes[i]),Math.abs(a.bytes[i+1]-b.bytes[i+1]),Math.abs(a.bytes[i+2]-b.bytes[i+2]));
    let overlap=0,oldContrast=0,newContrast=0,protectedPixels=0;
    let oldInkError=0,newInkError=0,oldLegible=0,newLegible=0;
    for(let i=0;i<ground.bytes.length;i+=4){
      if(diff(edge,ground,i)<24 || diff(spellOnly,ground,i)<18)continue;
      overlap++;
      const oldInk=diff(before,spellOnly,i), newInk=diff(after,spellOnly,i);
      oldContrast+=oldInk;newContrast+=newInk;
      oldInkError+=diff(before,clean,i);newInkError+=diff(after,clean,i);
      if(oldInk>=24)oldLegible++;
      if(newInk>=24)newLegible++;
      if(diff(after,before,i)>=8)protectedPixels++;
    }
    return {dungeonId,quality,width,height,warningCount:warnings.length,orders:states.map(s=>s.order),
      sourceOrder:source.renderOrder,overlap,protectedPixels,oldContrast:oldContrast/Math.max(1,overlap),
      newContrast:newContrast/Math.max(1,overlap),oldInkError:oldInkError/Math.max(1,overlap),
      newInkError:newInkError/Math.max(1,overlap),oldLegible,newLegible,traces,before:before.image,after:after.image};
  },{dungeonId,quality});
  const {before,after,...metrics}=report;
  await mkdir(out,{recursive:true});
  const name=dungeonId+'-'+quality;
  for(const [side,data] of [['before',before],['after',after]])
    await writeFile(`${out}/${name}-${side}.png`,Buffer.from(data,'base64'));
  await writeFile(`${out}/${name}.json`,JSON.stringify(metrics,null,2));
  console.log({...metrics,traces:metrics.traces.length});
  assert.ok(metrics.overlap>=32,'The source effect must cross the warning stroke');
  const late=metrics.traces.filter(t=>t.phase==='1110');
  const enter=late.find(t=>t.label==='spell-onBeforeRender'), rim=late.find(t=>t.label==='warning-onBeforeRender');
  assert.ok(enter && rim,'Both passes must draw in the frozen frame');
  assert.deepEqual([rim.fb,rim.view,rim.scissor],[enter.fb,enter.view,enter.scissor],'Restore the current render target in device pixels');
  assert.ok(metrics.protectedPixels>=20 && metrics.newContrast>metrics.oldContrast,'Warning stroke must gain measurable contrast');
}
