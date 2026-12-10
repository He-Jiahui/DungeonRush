// Keep the source PCF and blocker search; pass a concrete comparison texture to
// each helper. WebGPU samples render targets from the top left.
export function shadowSampling(source){
  if(!source.includes('float shadowTap(sampler2DShadow'))return source;
  const start=source.indexOf('float shadowTap(sampler2DShadow');
  const end=source.indexOf('#ifdef SOFT_SHADOWS',source.indexOf('float shadowPcf(',start));
  if(end<0)throw Error('Unknown Vale shadow sampling code');
  const pcf=source.slice(source.indexOf('float shadowPcf(',start),end);
  let helpers='';
  for(const [suffix,texture] of [['Cascade','uShadowCsm'],['Static','uShadowStatic']]){
    helpers+=`float tap${suffix}(vec3 c){return textureLod(${texture},vec3(c.x,1.0-c.y,c.z*0.5+0.5),0.0);}\n`;
    helpers+=pcf.replace('shadowPcf(sampler2DShadow tex, ','pcf'+suffix+'(').replaceAll('shadowTap(tex, ','tap'+suffix+'(');
  }
  source=source.slice(0,start)+helpers+source.slice(end);
  return source.replaceAll('shadowTap(uShadowCsm, ','tapCascade(').replaceAll('shadowTap(uShadowStatic, ','tapStatic(')
    .replaceAll('shadowPcf(uShadowCsm, ','pcfCascade(').replaceAll('shadowPcf(uShadowStatic, ','pcfStatic(')
    .replaceAll('(q.x + float(i)) * 0.5, q.y','(q.x + float(i)) * 0.5, 1.0-q.y')
    .replace('textureLod(uShadowRaw, vec2((q.x + float(i)) * 0.5, 1.0-q.y), 0.0)',
      'texelFetch(uShadowRaw,clamp(ivec2(vec2((q.x+float(i))*.5,1.-q.y)*vec2(textureSize(uShadowRaw,0))),ivec2(0),textureSize(uShadowRaw,0)-1),0)')
    .replace('float v = terrainSunVis(p) * cloudShadow(p);','float v = terrainSunVis(p) * cloudShadow(p); if(uShadowInfo.w<0.5)return v;')
    .replace('if (max(abs(sc.x), abs(sc.y)) < 0.995) vis','if (uShadowInfo.w>0.5 && max(abs(sc.x), abs(sc.y)) < 0.995) vis');
}
