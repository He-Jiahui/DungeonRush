import {attribute,float,normalWorldGeometry,positionWorld,vec3} from 'three/tsl';

// The dungeon owns these finishes; the standalone Vale presentation keeps its own grade.
export function finishValeStone(source,material){
  material.aoMap=source.aoMap;material.aoMapIntensity=source.aoMapIntensity;
  material.lightMap=source.lightMap;material.lightMapIntensity=source.lightMapIntensity;
  material.vertexColors=source.vertexColors;
  const {wet,layer,outdoor}=source.userData.valeInterior;
  const tile=layer==='architecture'?attribute('aMat','float').add(.5).floor():float(layer);
  if(outdoor){const dry=material.roughnessNode;material.roughnessNode=tile.equal(2).select(dry.mul(.47).add(.34),dry);}
  if(!wet)return;
  const world=positionWorld,waterline=world.x.mul(.64).add(world.z.mul(.31)).sin().mul(.11)
    .add(world.z.mul(1.3).sub(world.x.mul(.44)).sin().mul(.046)).add(.76);
  // The imported material applies uniform wetness; recover the stone's dry roughness first.
  const microR=material.roughnessNode.mul(2).min(1);
  const level=world.y.sub(waterline).sub(microR.sub(.5).mul(.16));
  const damp=level.smoothstep(-.10,.18).oneMinus().mul(microR.smoothstep(.28,.76).mul(.45).add(.55));
  const stone=tile.equal(2).or(tile.equal(6)).or(tile.equal(7)).select(0,1);
  const n=normalWorldGeometry.abs().pow(5),side=float(1).sub(n.y.div(n.dot(vec3(1))));
  const salt=level.sub(.105).abs().smoothstep(.025,.125).oneMinus().mul(side).mul(stone);
  material.colorNode=material.colorNode.mul(damp.mul(stone).mix(vec3(1),vec3(.53,.67,.68))).add(salt.mul(vec3(.090,.095,.071)));
  material.roughnessNode=microR.mul(damp.mix(.96,.47)).clamp(.16,1);
}
