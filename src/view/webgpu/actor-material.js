import { MeshStandardNodeMaterial, PhysicalLightingModel } from 'three/webgpu';
import { abs, diffuseColor, dot, float, materialColor, materialEmissive, max, mix, normalMap,
  normalView, normalViewGeometry, normalWorldGeometry, output, positionViewDirection, reference,
  smoothstep, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import { OVERLAY, SKIN } from '../surfaceCodes';

const luma = vec3(.2126, .7152, .0722);
const facing = abs(dot(normalViewGeometry, positionViewDirection));

// Leave the physical BRDF, shadow tests and environment reflections to Three.
// Match the wrap and bounce in paintedSurface.ts using the lights actually reaching the skin.
class ActorLighting extends PhysicalLightingModel {
  direct(light, builder) {
    super.direct(light, builder);
    const { skinWrap } = builder.material;
    if (!skinWrap) return;
    const nl = dot(normalView, light.lightDirection);
    const wrap = max(0, nl.add(.38).div(1.38)).sub(max(0, nl));
    light.reflectedLight.directDiffuse.addAssign(light.lightColor.mul(diffuseColor.rgb)
      .mul(vec3(.18, .065, .034)).mul(skinWrap).mul(wrap));
  }

  indirect(builder) {
    super.indirect(builder);
    const { directDiffuse, directSpecular, indirectDiffuse } = builder.context.reflectedLight;
    const sky = smoothstep(-.75, .8, normalWorldGeometry.y);
    const bounce = mix(builder.material.groundTint, vec3(.31, .34, .39), sky);
    indirectDiffuse.addAssign(diffuseColor.rgb.mul(bounce));
    directDiffuse.mulAssign(.91);
    directSpecular.addAssign(directDiffuse.mul(smoothstep(.04, .64, facing).oneMinus()).mul(builder.material.fuzz));
  }
}

class ActorMaterial extends MeshStandardNodeMaterial {
  setupLightingModel() { return new ActorLighting(); }

  setupDiffuseColor(builder) {
    super.setupDiffuseColor(builder);
    // A full covering must replace vertex dyes as well as the underlying metallic response.
    const ice = this.surface.y.equal(OVERLAY.frozen);
    const coating = ice.select(vec3(.54, .76, .90), vec3(.31, .31, .31));
    diffuseColor.rgb.assign(mix(diffuseColor.rgb, coating, this.cover));
  }
}

export function actorMaterial(source) {
  const m = new ActorMaterial({vertexColors:source.vertexColors, alphaHash:source.alphaHash, map:source.map});
  m.color = source.color;
  m.emissive = source.emissive;
  m.opacityNode = reference('opacity', 'float', source);
  const actor = source.userData.paintedActor;
  const surface = m.surface = uniform(actor.surface);
  m.groundTint = uniform(actor.ground);
  const cover = m.cover = surface.y.greaterThanEqual(OVERLAY.frozen).select(surface.z, 0);
  const cell = uv().clamp(0, .99999).mul(vec2(4, 8)).floor();
  const tile = cell.x.add(float(7).sub(cell.y).mul(4));
  const plate = tile.equal(9), chain = tile.equal(12);
  const hair = tile.equal(20).or(tile.equal(23));
  const fabric = tile.equal(11).or(tile.equal(17)).or(tile.equal(22)).or(tile.equal(25)).or(tile.equal(26));
  const skin = tile.equal(18).or(tile.equal(24)).or(tile.equal(0).and(diffuseColor.r.greaterThan(.25))
    .and(diffuseColor.g.lessThan(diffuseColor.r.mul(.73))));
  const polished = smoothstep(.07, .61, dot(diffuseColor.rgb, luma)).mul(.15);
  const metal = plate.select(.65, chain.select(.50, source.metalness));
  m.metalnessNode = surface.x.equal(SKIN.stone).select(0, metal.mul(cover.oneMinus()));
  m.fuzz = fabric.select(.29, hair.select(.16, 0)).mul(cover.oneMinus());
  let rough = plate.or(chain).select(chain.select(.61, .49).sub(polished),
    tile.equal(10).select(.64, tile.equal(14).select(.85, fabric.select(.86, hair.select(.46, skin.select(.54, .78))))));
  if (source.normalMap) {
    const grain = texture(source.normalMap, uv());
    const relief = surface.y.greaterThanEqual(OVERLAY.calcify).select(surface.z.mul(.85).oneMinus(), 1);
    m.colorNode = materialColor.mul(vec4(vec3(grain.a.mul(.6).add(.70)), 1));
    m.normalNode = normalMap(vec3(grain.rg, 1), vec2(relief));
    m.skinWrap = skin.select(relief, 0);
    rough = rough.add(grain.b).sub(.5).clamp(.28, .98);
  }
  m.roughnessNode = mix(rough, surface.y.equal(OVERLAY.frozen).select(.17, .97), cover);
  m.emissiveNode = materialEmissive.add(uniform(actor.rim).mul(facing.clamp().oneMinus().pow(3)));
  const strength = uniform(.55).onRenderUpdate(() => source.userData.contour.value);
  const edge = smoothstep(.035, .28, facing).oneMinus().mul(strength).mul(.82);
  const lit = mix(output.rgb, diffuseColor.rgb.mul(.16), edge);
  const ceiling = uniform(100).onRenderUpdate(() => actor.bodyCeiling.value);
  m.outputNode = vec4(lit.mul(ceiling.div(max(.001, dot(lit, luma))).min(1)), output.a);
  return m;
}
