import { MeshStandardNodeMaterial } from 'three/webgpu';
import {
  attribute, cameraViewMatrix, float, materialColor, normalView, normalWorldGeometry,
  positionWorld, texture, vec2, vec3, vec4,
} from 'three/tsl';

// The packed TextureForge atlases use four columns and three rows. Keep gradients
// in unwrapped world UVs so filtering at a tile boundary stays on its mip level.
function siteSample(map, tile, uv) {
  const cells = vec2(4, 3);
  const cell = vec2(tile.mod(4), float(2).sub(tile.div(4).floor()));
  const point = cell.add(uv.fract().clamp(.003, .997)).div(cells);
  return texture(map, point).grad(uv.dFdx().div(cells), uv.dFdy().div(cells)).rgb;
}

export function valeInteriorMaterial(source) {
  const { pigment, relief, layer, wet, axisAligned } = source.userData.valeInterior;
  const decorated = layer === 'architecture';
  const tile = decorated ? attribute('aMat', 'float').add(.5).floor() : float(layer);
  const top = tile.equal(0).select(4, tile);
  const p = positionWorld.div(decorated ? 3.8 : 4);
  let albedo, slope, roughness;
  if (axisAligned) {
    const normal = normalWorldGeometry.abs();
    const topFace = normal.y.greaterThan(.5), xFace = normal.x.greaterThan(.5);
    const uv = topFace.select(p.xz, xFace.select(p.zy, p.xy));
    const faceTile = topFace.select(top, tile);
    albedo = siteSample(pigment, faceTile, uv);
    const packed = siteSample(relief, faceTile, uv);
    const dx = packed.r.sub(.5), dy = packed.g.sub(.5);
    slope = topFace.select(vec3(dx, 0, dy), xFace.select(vec3(0, dy, dx), vec3(dx, dy, 0)));
    roughness = packed.b;
  } else {
    const weights = normalWorldGeometry.abs().pow(5);
    const w = weights.div(weights.dot(vec3(1)));
    const sample = map => [
      siteSample(map, tile, p.zy), siteSample(map, top, p.xz), siteSample(map, tile, p.xy),
    ];
    const [x, y, z] = sample(pigment);
    albedo = x.mul(w.x).add(y.mul(w.y)).add(z.mul(w.z));
    const [rx, ry, rz] = sample(relief);
    slope = vec3(0, rx.g.sub(.5), rx.r.sub(.5)).mul(w.x)
      .add(vec3(ry.r.sub(.5), 0, ry.g.sub(.5)).mul(w.y))
      .add(vec3(rz.r.sub(.5), rz.g.sub(.5), 0).mul(w.z));
    roughness = rx.b.mul(w.x).add(ry.b.mul(w.y)).add(rz.b.mul(w.z));
  }

  const material = new MeshStandardNodeMaterial({side:source.side});
  material.name = 'Vale indoor '+layer;
  material.color = source.color;
  material.colorNode = materialColor.mul(albedo);
  material.normalNode = normalView.add(cameraViewMatrix.mul(vec4(slope, 0)).xyz.mul(1.7)).normalize();
  material.roughnessNode = roughness.mul(wet ? .5 : 1).clamp(.14, 1);
  if (decorated) {
    material.metalnessNode = tile.equal(2).select(1, tile.equal(7).select(.6, 0));
    material.emissiveNode = tile.equal(6).select(albedo.mul(vec3(.7,.49,.28)), vec3(0));
  }
  return material;
}
