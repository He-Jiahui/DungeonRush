// Constant indices let the native shader read each packed shape directly.
const maskChecks = Array.from({ length: 12 }, (_, i) => `
  if (uMaskCount <= ${i} || risk <= 0.) return risk;
  risk = min(risk, shapeRisk(world, pad, uMasks[${i}], uSizes[${i}]));`).join('');

// Local-space hit tests shared by the conformed decals and the raised spell surfaces.
export const RISK_GLSL = /* glsl */ `
uniform int uMaskCount;
uniform float uExtraRisk;
uniform vec4 uMasks[12], uSizes[12];
float shapeRisk(vec2 world, float pad, vec4 m, vec4 s) {
  vec2 v = world - m.xy;
  vec2 q = vec2(dot(v, vec2(m.w,-m.z)), dot(v,m.zw));
  float dist = length(q);
  bool hit;
  if (s.x < .5) hit = dist <= s.y + pad;
  else if (s.x < 1.5) hit = dist <= s.z + pad && dist >= s.y - pad;
  else if (s.x < 2.5) hit = dist <= s.y + pad && (dist <= pad ||
    abs(atan(q.x,q.y)) <= s.z + asin(min(1.,pad/max(.001,dist))));
  else hit = q.y >= -pad && q.y <= s.y + pad && abs(q.x) <= s.z*.5 + pad;
  return hit ? s.w : 2.;
}
float riskAt(vec2 world, float pad) {
  float risk = uExtraRisk;
  ${maskChecks}
  return risk;
}
`;
