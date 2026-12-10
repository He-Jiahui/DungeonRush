// Identical material clones use one compiled program. Ignore checkout line endings.
const hashes=new Map();
function hash(text) {
  let result=hashes.get(text);
  if(result!==undefined)return result;
  let value=2166136261;
  for(let i=0;i<text.length;i++)if(text.charCodeAt(i)!==13)value=Math.imul(value^text.charCodeAt(i),16777619);
  result=(value>>>0).toString(36);
  hashes.set(text,result);
  return result;
}
export function shaderKey(material, object) {
  return [hash(material.vertexShader),hash(material.fragmentShader),
    ...Object.entries(material.defines??{}).sort(([a],[b])=>a.localeCompare(b)).flat(),
    ...(object?.isInstancedMesh && material.vertexShader.includes('USE_INSTANCING') ? ['instanced'] : [])].join('.');
}
