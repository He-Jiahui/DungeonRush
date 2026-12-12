import { DirectionalLight, Matrix4, ShadowNode, SpotLight, Vector3 } from 'three/webgpu';
import { mix, positionWorld, smoothstep, uniform } from 'three/tsl';

// Keep the level's fitted map for the long range. The smaller orthographic
// footprint has a fixed scale; translate it only by whole texels in light space.
export function nearShadows(scene,sun){
  const near=new DirectionalLight(), map=near.shadow, center=uniform(new Vector3());
  const radius=10, resolution=1024, texel=2*radius/resolution;
  near.name='Near sunlight';near.castShadow=true;
  Object.assign(map.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:120});
  map.camera.updateProjectionMatrix();
  map.mapSize.set(resolution,resolution);map.autoUpdate=false;
  map.radius=1.6;map.bias=-.00006;map.normalBias=.018;
  const farNode=new ShadowNode(sun), nearNode=new ShadowNode(near);
  const blend=smoothstep(6.8,9.65,positionWorld.distance(center));
  sun.shadow.shadowNode=mix(nearNode,farNode,blend);
  const basis=new Matrix4(), axis=new Vector3(), focus=new Vector3(), projected=new Vector3();
  const fire=scene.getObjectByName('fire0');
  const spot=fire?.isPointLight ? new SpotLight(0xffffff,0,8,1.42,.22) : null;
  if(spot){
    spot.name='Brazier pool';spot.castShadow=true;
    spot.shadow.mapSize.set(384,384);spot.shadow.autoUpdate=false;
    spot.shadow.camera.near=.22;spot.shadow.normalBias=.025;spot.shadow.bias=-.0003;
    scene.add(spot,spot.target);
  }
  let deadline=0,original=0;
  return {
    sun,
    update(camera){
      camera.getWorldDirection(focus).multiplyScalar(6).add(camera.position);
      if(!map.map || sun.shadow.needsUpdate || focus.distanceToSquared(center.value)>1){
        axis.subVectors(sun.position,sun.target.position).normalize();
        basis.lookAt(sun.position,sun.target.position,sun.shadow.camera.up);
        projected.copy(focus).applyMatrix4(basis.transpose());
        projected.x=Math.round(projected.x/texel)*texel;
        projected.y=Math.round(projected.y/texel)*texel;
        center.value.copy(projected).applyMatrix4(basis.transpose());
        near.position.copy(center.value).addScaledVector(axis,60);
        near.target.position.copy(center.value);
        near.updateMatrixWorld();near.target.updateMatrixWorld();map.needsUpdate=true;
      }
      if(!spot)return;
      original=fire.intensity;
      // The pool reassigns its nearest slot. Snap on a handoff, otherwise
      // retain the shadow and projection together between 15 Hz refreshes.
      const now=performance.now();
      if(!spot.shadow.map || (original>0 && (now>=deadline || spot.position.distanceToSquared(fire.position)>.25))){
        spot.position.copy(fire.position);
        spot.target.position.copy(fire.position);spot.target.position.y-=1;
        spot.distance=Math.max(1,fire.distance || 8);
        spot.shadow.needsUpdate=true;deadline=now+1000/15;
      }
      spot.color.copy(fire.color);
      // A downward shadow cone cannot replace the sideways light on actors.
      spot.intensity=original*.28;
      fire.intensity=original-spot.intensity;
    },
    restore(){if(spot)fire.intensity=original;},
    dispose(){
      if(spot){spot.removeFromParent();spot.target.removeFromParent();spot.dispose();}
      delete sun.shadow.shadowNode;
      sun.dispatchEvent({type:'dispose'});
      nearNode.dispose();farNode.dispose();sun.shadow.map=null;sun.shadow.needsUpdate=true;
    },
  };
}
