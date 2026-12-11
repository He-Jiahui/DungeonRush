import { MeshBasicNodeMaterial, MeshStandardNodeMaterial } from 'three/webgpu';
import { abs, cameraProjectionMatrix, cameraViewMatrix, clamp, diffuseColor, dot, float, max, mix, normalGeometry, normalView, normalWorld, output, positionGeometry, positionViewDirection, positionWorld, reference, smoothstep, texture, transformNormalToView, uniform, uv, varying, vec2, vec3, vec4, wgslFn } from 'three/tsl';
import skyModules from './generated/greywolf-sky.json';

const skySun = wgslFn(skyModules.sun.wgsl);
const skyMoon = wgslFn(skyModules.moon.wgsl);

function skyMaterial(source) {
  const moon = source.defines.GW_MOON !== undefined;
  const module = moon ? skyModules.moon : skyModules.sun;
  const shade = moon ? skyMoon : skySun;
  const material = new MeshBasicNodeMaterial({side:source.side,depthWrite:false,fog:false,toneMapped:false});
  const viewDirection = cameraViewMatrix.mul(vec4(positionGeometry,0));
  const p = cameraProjectionMatrix.mul(vec4(viewDirection.xyz,1));
  material.vertexNode = vec4(p.xy,p.w,p.w);
  const noise = texture(source.uniforms.tNoise.value);
  const args = {dir:varying(positionGeometry),noiseTex:noise,noiseSampler:noise};
  for(const [name,type] of Object.entries(module.uniforms)) {
    const box=source.uniforms[name];
    args[name]=uniform(box.value,box.value?.isColor ? 'color' : type).onRenderUpdate(()=>box.value);
  }
  material.fragmentNode=shade(args);
  return material;
}

function standard(source) {
  const material=new MeshStandardNodeMaterial();
  for(const key of ['name','side','vertexColors','transparent','alphaTest','alphaHash','opacity','blending','depthTest','depthWrite','colorWrite','fog','metalness','roughness'])
    material[key]=source[key];
  material.color=source.color;
  return material;
}

function surfaceMaterial(source,u) {
  const material=standard(source);
  const basis=uniform(u.gwBasis.value,'mat3');
  const point=u.gwMapP.value.y>.5 ? positionWorld : positionGeometry;
  const pos=point.mul(basis).mul(u.gwMapP.value.x);
  const weights=abs(normalGeometry.mul(basis)).pow(8);
  const blend=weights.div(max(dot(weights,vec3(1)),.00001));
  const sample=map=>texture(map,pos.zy).mul(blend.x).add(texture(map,pos.xz).mul(blend.y)).add(texture(map,pos.xy).mul(blend.z));
  const albedo=sample(u.gwT0.value), packed=sample(u.gwT1.value);
  const wet=uniform(u.gwWet.value).onRenderUpdate(()=>u.gwWet.value);
  const wetness=clamp(wet.mul(u.gwWetB.value.x).mul(mix(u.gwWetA.value.z,1,smoothstep(.1,.8,normalWorld.y))),0,1);
  const tint=uniform(source.color);
  const paint=source.defines?.GW_PAINT!==undefined;
  const metal=paint || source.defines?.GW_EMBER!==undefined ? uniform(0) : packed.a;
  material.colorNode=albedo.rgb.mul(paint ? mix(vec3(1),tint,packed.a) : mix(tint,vec3(1),metal.mul(u.gwOpt.value.x).clamp()))
    .mul(wetness.mul(u.gwWetA.value.x).mul(metal.oneMinus()).oneMinus());
  material.roughnessNode=packed.b.mul(source.roughness).mul(mix(1,u.gwWetA.value.y,wetness)).clamp(.045,1);
  material.metalnessNode=metal.mul(source.metalness).clamp();
  material.aoNode=mix(1,albedo.a,u.gwFx.value.z);
  if(source.defines?.GW_EMBER!==undefined)material.emissiveNode=vec3(1,.28,.04).mul(packed.a).mul(u.gwFx.value.w);
  return material;
}

function groundMaterial(source,u) {
  const material=standard(source), xz=positionWorld.xz;
  const rect=uniform(u.gwMaskRect.value);
  const mask=texture(u.gwMask.value,xz.sub(rect.xy).mul(rect.zw).clamp());
  const tiles=u.gwTiles.value;
  const uvMud=xz.mul(tiles.x);
  const uvPave=vec2(xz.x.mul(.966).add(xz.y.mul(.259)),xz.y.mul(.966).sub(xz.x.mul(.259))).mul(tiles.z);
  const uvTurf=vec2(xz.x.mul(.6).add(xz.y.mul(.8)),xz.y.mul(.6).sub(xz.x.mul(.8))).mul(tiles.w);
  const mud=texture(u.gwMud0.value,uvMud),paving=texture(u.gwPav0.value,uvPave),turf=texture(u.gwTurf0.value,uvTurf);
  const pave=smoothstep(.30,.44,mask.r.add(paving.a.sub(.5).mul(.46))).mul(smoothstep(.02,.14,mask.r));
  const moss=smoothstep(.36,.60,mask.g.add(turf.a.sub(.7).mul(.45)));
  const turfWeight=mix(moss,paving.a.oneMinus().mul(mask.g).mul(.85),pave);
  const surface=(a,b,c)=>mix(mix(a,b,pave),c,turfWeight);
  const packed=surface(texture(u.gwMud1.value,uvMud),texture(u.gwPav1.value,uvPave),texture(u.gwTurf1.value,uvTurf));
  const wet=uniform(u.gwWet.value).onRenderUpdate(()=>u.gwWet.value);
  const puddle=smoothstep(.5,.78,mask.b).mul(wet);
  material.colorNode=surface(mud.rgb,paving.rgb,turf.rgb).mul(puddle.mul(.45).oneMinus());
  material.roughnessNode=mix(packed.b,.07,puddle).clamp(.045,1);
  material.normalNode=transformNormalToView(normalWorld.add(vec3(packed.r.mul(2).sub(1),0,packed.g.mul(2).sub(1)).mul(puddle.oneMinus())).normalize());
  material.aoNode=surface(mud.a,paving.a,turf.a);
  return material;
}

export function greywolfMaterial(source, object) {
  if(source.userData.paintedActor){
    const material=standard(source);
    material.map=source.map;
    material.emissive=source.emissive;
    material.opacityNode=reference('opacity','float',source);
    material.roughness=.87;
    if(source.map){
      // The original paint atlas reserves individual cells for plate, chain, leather and cloth.
      const cell=uv().clamp(0,.99999).mul(vec2(4,8)).floor();
      const tile=cell.x.add(float(7).sub(cell.y).mul(4));
      const plate=tile.equal(9),chain=tile.equal(12),metal=plate.or(chain);
      const pigment=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      material.roughnessNode=metal.select(mix(chain.select(.68,.60),chain.select(.55,.48),smoothstep(.12,.7,pigment)),
        tile.equal(10).select(.67,tile.equal(11).or(tile.equal(17)).or(tile.equal(22)).select(.91,.82)));
      material.metalnessNode=plate.select(.65,chain.select(.50,source.metalness));
    }
    // Blend the lit diffuse with its hand-painted albedo before adding specular and hit emission.
    material.backdropNode=diffuseColor.rgb.mul(.88);
    material.backdropAlphaNode=float(.42);
    const strength=uniform(.55).onRenderUpdate(()=>source.userData.contour?.value??.55);
    const edge=smoothstep(.035,.28,abs(dot(normalView,positionViewDirection))).oneMinus().mul(strength).mul(.82);
    material.outputNode=vec4(mix(output.rgb,diffuseColor.rgb.mul(.16),edge),output.a);
    return material;
  }
  if(source.name==='gw_sky' || source.name==='gw_sky_env')return skyMaterial(source);
  if(source.name==='gw_ground' && object.userData.gw?.uniforms)return groundMaterial(source,object.userData.gw.uniforms);
  const uniforms=source.userData.gw?.uniforms;
  if(uniforms?.gwT0 && uniforms.gwT1)return surfaceMaterial(source,uniforms);
}
