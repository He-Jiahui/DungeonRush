import { MeshStandardNodeMaterial, PhysicalLightingModel } from 'three/webgpu';
import { abs, bitangentView, diffuseColor, dot, float, materialColor, materialEmissive, max, mix, normalMap,
  normalView, normalViewGeometry, normalWorldGeometry, output, positionGeometry, positionLocal, positionViewDirection, reference,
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
    const {strands,weave}=builder.material;
    if(strands){
      const half=positionViewDirection.add(light.lightDirection).normalize();
      const along=dot(bitangentView,half).clamp(-1,1);
      const lobe=along.mul(along).oneMinus().pow(16).mul(strands).mul(.23);
      // Cloth fibres return the dye, not an extra white lamp on every fold.
      const sheen=dot(half,normalView).abs().oneMinus().pow(2).mul(weave).mul(.12);
      const visible=nl.add(.14).clamp();
      light.reflectedLight.directSpecular.addAssign(light.lightColor.mul(visible).mul(diffuseColor.rgb.mul(sheen).add(lobe)));
      const scatter=dot(light.lightDirection,positionViewDirection).negate().clamp().pow(3);
      light.reflectedLight.directDiffuse.addAssign(light.lightColor.mul(vec3(.18,.041,.017)).mul(skinWrap).mul(scatter));
    }
  }

  indirect(builder) {
    super.indirect(builder);
    const { directDiffuse, directSpecular, indirectDiffuse } = builder.context.reflectedLight;
    const sky = smoothstep(-.75, .8, normalWorldGeometry.y);
    const bounce = mix(builder.material.groundTint, vec3(.31, .34, .39), sky);
    indirectDiffuse.addAssign(diffuseColor.rgb.mul(bounce));
    directDiffuse.mulAssign(.91);
    directSpecular.addAssign(directDiffuse.mul(smoothstep(.04, .64, facing).oneMinus()).mul(builder.material.fuzz));
    if(builder.material.glaze){
      const rim=facing.clamp().oneMinus();
      const { glaze, weave, strands, skinWrap }=builder.material;
      const reflectance=diffuseColor.rgb.mul(weave).mul(.045).add(glaze.mul(.31)).add(strands.mul(.15));
      const canopy=mix(vec3(.48,.25,.12),vec3(.59,.83,1),sky);
      const side=smoothstep(.12,.92,normalView.x.mul(.38).add(normalView.y).add(.43));
      const stripe=side.mul(.58).add(.18).mul(rim.pow(1.35).add(.18));
      directSpecular.addAssign(canopy.mul(stripe).mul(reflectance));
      indirectDiffuse.addAssign(diffuseColor.rgb.mul(vec3(.33,.135,.074)).mul(skinWrap).mul(rim.add(.4)));
    }
  }
}

class ActorMaterial extends MeshStandardNodeMaterial {
  isPaintedActor=true;
  setupLightingModel() { return new ActorLighting(); }

  setupDiffuseColor(builder) {
    super.setupDiffuseColor(builder);
    // A full covering must replace vertex dyes as well as the underlying metallic response.
    const ice = this.surface.y.equal(OVERLAY.frozen);
    const coating = ice.select(vec3(.54, .76, .90), vec3(.31, .31, .31));
    diffuseColor.rgb.assign(mix(diffuseColor.rgb, coating, this.cover));
    if(this.weave){
      // Light returning through dyed yarn crosses the pigment twice. Keep
      // bright thread and covered (ice/stone) pixels out of the absorption.
      const dye=diffuseColor.rgb.clamp();
      diffuseColor.rgb.mulAssign(mix(vec3(1),dye.pow(.16),this.weave));
    }
  }
}

export function actorMaterial(source,detailed=false) {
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
  const metal = plate.select(detailed ? .82 : .65, chain.select(detailed ? .68 : .50, source.metalness));
  m.metalnessNode = surface.x.equal(SKIN.stone).select(0, metal.mul(cover.oneMinus()));
  m.fuzz = fabric.select(.29, hair.select(.16, 0)).mul(cover.oneMinus());
  if(detailed){
    if(actor.hair){
      const lag=uniform(actor.hair);
      const loose=smoothstep(lag.w.sub(.045),lag.w.add(.11),positionGeometry.y).oneMinus();
      m.positionNode=positionLocal.add(lag.xyz.mul(hair.select(loose,0)));
    }
    m.glaze=plate.or(chain).select(1,0).mul(cover.oneMinus());
    m.strands=hair.select(1,0).mul(cover.oneMinus());
    m.weave=fabric.select(1,0).mul(cover.oneMinus());
    m.skinWrap=skin.select(1,0).mul(cover.oneMinus());
  }
  let rough = plate.or(chain).select(chain.select(.61, .49).sub(polished),
    tile.equal(10).select(.64, tile.equal(14).select(.85, fabric.select(.86, hair.select(.46, skin.select(.54, .78))))));
  if (source.normalMap) {
    const grain = texture(source.normalMap, uv());
    const relief = surface.y.greaterThanEqual(OVERLAY.calcify).select(surface.z.mul(.85).oneMinus(), 1);
    const pigment=detailed?grain.a.mul(1.1).add(.45):grain.a.mul(.6).add(.70);
    m.colorNode = materialColor.mul(vec4(vec3(pigment), 1));
    m.normalNode = normalMap(vec3(grain.rg, 1), vec2(detailed?relief.mul(1.5):relief));
    m.skinWrap = skin.select(detailed?relief.mul(1.6):relief, 0);
    rough = rough.add(grain.b).sub(.5).clamp(.28, .98);
  }
  if(detailed)rough=plate.or(chain).select(rough.mul(.78).max(.22),rough);
  m.roughnessNode = mix(rough, surface.y.equal(OVERLAY.frozen).select(.17, .97), cover);
  m.emissiveNode = materialEmissive.add(uniform(actor.rim).mul(facing.clamp().oneMinus().pow(3)));
  const strength = uniform(.55).onRenderUpdate(() => source.userData.contour.value);
  const edge = smoothstep(.035, .28, facing).oneMinus().mul(strength).mul(.82);
  const lit = mix(output.rgb, diffuseColor.rgb.mul(.16), edge);
  const ceiling = uniform(100).onRenderUpdate(() => actor.bodyCeiling.value);
  m.outputNode = vec4(lit.mul(ceiling.div(max(.001, dot(lit, luma))).min(1)), output.a);
  return m;
}
