import {MeshStandardNodeMaterial} from 'three/webgpu';
import {attribute,cameraViewMatrix,normalView,normalWorldGeometry,positionWorld,vec4,wgslFn} from 'three/tsl';
import {authoredBindings} from './combat-materials';
import stages from './generated/crags-ground.json';
import {earthFinish} from './earthFinish';

const paint=wgslFn(stages.paint.wgsl),relief=wgslFn(stages.detail.wgsl);
export function cragsTerrainMaterial(source,detailed=false){
  const uniforms=source.userData.cragsTerrain;
  const inputs={in_siteP:positionWorld,in_siteN:normalWorldGeometry,in_siteMask:attribute('cragWear','vec4')};
  const material=new MeshStandardNodeMaterial({side:source.side});
  const surface=paint({...authoredBindings(stages.paint,{uniforms}),...inputs}).toVar('gorgeSurface');
  const detail=relief({...authoredBindings(stages.detail,{uniforms}),...inputs}).toVar('gorgeRelief');
  material.name=source.name;material.colorNode=surface.rgb;material.roughnessNode=surface.a;
  material.normalNode=normalView.add(cameraViewMatrix.mul(vec4(detail.xyz,0)).xyz).normalize();
  material.aoNode=detail.a.mul(attribute('cragShade','float').mul(.48).oneMinus());
  if(detailed)earthFinish(material,inputs.in_siteMask.w,inputs.in_siteMask.x.oneMinus());
  return material;
}
