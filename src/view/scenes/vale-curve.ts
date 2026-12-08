// adapted from Leonxlnx/unsung-vale/src/engine/pipeline.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
export const valeCurve = `
const float uSaturation=1.42;
const float uContrast=1.14;
vec3 valeContrast(vec3 x) {
  vec3 x2 = x * x, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
vec3 valeCurve(vec3 c) {
  const mat3 inMat = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const mat3 outMat = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  const float minEv = -12.47393, maxEv = 4.026069;
  c = inMat * c;
  c = clamp(log2(max(c, 1e-10)), minEv, maxEv);
  c = (c - minEv) / (maxEv - minEv);
  c = valeContrast(c);
  float l = dot(c,vec3(.2126,.7152,.0722));
  c = pow(max(c, 0.0), vec3(uContrast));
  c = l + uSaturation * (c - l);
  c = pow(max(outMat * c, 0.0), vec3(2.2));
  // Split tone: shadows lean cool, highlights lean warm, as in evening light.
  float lt = dot(c,vec3(.2126,.7152,.0722));
  return c * mix(vec3(0.9, 0.97, 1.09), vec3(1.04, 1.0, 0.95), smoothstep(0.04, 0.55, lt));
}`;
