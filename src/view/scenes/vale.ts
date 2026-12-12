import { dawnTerrace } from './dawn.js';
import { valeMeadow } from './vale-meadow';
import { lakeMaterial } from './vale-water';
import { payload, routeDetail } from './route-detail';
import { Lattice } from './lattice.js';
// adapted from Leonxlnx/unsung-vale/src/world/{terrain,waterfalls,arch/archMaterial,arch/sites}.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import type { Disposer } from '../util';
import { terrainApron } from './apron';
import { addTerrainTiles } from './terrain-tiles';
import { cragsWay, CRAGS_LAKE_Y } from './crags-way';
import { cragsGround } from './crags-ground';
import { terraceContact } from './terrace-contact';
import { valueNoise } from '../util';
import { generateTree, buildWood, buildLeaves } from './vale-trees.js';
import { picture, batch, pose, prewarmOnEntry } from './assets';
import { groundOf } from '../ground';
import {src_view_scenes_vale_heights as heights} from '../../objects/gameplayResources';
import {src_view_scenes_vale_region as region} from '../../objects/gameplayResources';
import { M, MeshBuilder } from './vale-builder.js';
import { citadel, tuningSpire, pavilion, arcade, viaduct, tower, cliffTiers } from './vale-kit.js';

/** World-space triplanar stone, paving on horizontal ashlar, brass inlays, slate and stained glass.
 * The offline atlas carries the actual TextureForge pigment and relief of all eight architecture layers. */
export function valeSurface(d: Disposer, layer: number | 'architecture', wet = false, outdoor = false) {
  const m = d.add(new T.MeshStandardMaterial({ roughness: 0.86, side: T.DoubleSide }));
  const pigment = picture(d, 'vale-materials'),
    relief = picture(d, 'vale-relief', true);
  m.userData.valeInterior = { pigment, relief, layer, wet, outdoor };
  const light = outdoor ? picture(d, 'vale-terrain-light', true) : null;
  if (light) light.flipY = false;
  const vars = 'varying vec3 vSite; varying vec3 vSiteNormal; varying float vSiteLayer;';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      siteAtlas: { value: pigment },
      siteRelief: { value: relief },
      siteLight: { value: light },
    });
    s.vertexShader =
      (layer === 'architecture' ? 'attribute float aMat;' : '') +
      vars +
      '\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      vec4 sitePos=vec4(position,1.);
      #ifdef USE_INSTANCING
      sitePos=instanceMatrix*sitePos;
      #endif
      vSite=(modelMatrix*sitePos).xyz;vSiteNormal=normalize(mat3(modelMatrix)*objectNormal);vSiteLayer=${layer === 'architecture' ? 'aMat' : layer.toFixed(1)};`,
      );
    s.fragmentShader =
      vars +
      `uniform sampler2D siteAtlas,siteRelief,siteLight;
      vec3 siteSample(sampler2D tex,float layer,vec2 uv){vec2 cells=vec2(4.,3.);vec2 cell=vec2(mod(layer,4.),2.-floor(layer/4.));return textureGrad(tex,(cell+clamp(fract(uv),.003,.997))/cells,dFdx(uv)/cells,dFdy(uv)/cells).rgb;}
      ` +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `float siteId=floor(vSiteLayer+.5);vec3 n=normalize(vSiteNormal);vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec3 p=vSite/${layer === 'architecture' ? '3.8' : '4.0'};
      float top=siteId==0.?4.:siteId;
      vec3 a=siteSample(siteAtlas,siteId,p.zy)*w.x+siteSample(siteAtlas,siteId,p.xy)*w.z+siteSample(siteAtlas,top,p.xz)*w.y;
      vec3 bx=siteSample(siteRelief,siteId,p.zy),bz=siteSample(siteRelief,siteId,p.xy),by=siteSample(siteRelief,top,p.xz);
      vec3 slopes=(vec3(0.,bx.g,bx.r)-vec3(0.,.5,.5))*w.x+(vec3(bz.r,bz.g,0.)-vec3(.5,.5,0.))*w.z+(vec3(by.r,0.,by.g)-vec3(.5,0.,.5))*w.y;
      float microR=bx.b*w.x+bz.b*w.z+by.b*w.y;
      ${wet ? `float waterline=.76+.11*sin(vSite.x*.64+vSite.z*.31)+.046*sin(vSite.z*1.3-vSite.x*.44);
      float level=vSite.y-waterline-(microR-.5)*.16;
      float damp=(1.-smoothstep(-.10,.18,level))*(.55+.45*smoothstep(.28,.76,microR));
      float stone=(siteId==2.||siteId==6.||siteId==7.)?0.:1.;
      float salt=(1.-smoothstep(.025,.125,abs(level-.105)))*(1.-w.y)*stone;
      a=a*mix(vec3(1.),vec3(.53,.67,.68),damp*stone)+salt*vec3(.090,.095,.071);` : ''}
      diffuseColor.rgb*=a;`,
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
          ${
            outdoor
              ? `vec2 original=vec2((18.-vSite.z)/.3-512.,(vSite.x-50.)/.3-70.);vec3 mask=texture2D(siteLight,original/2048.+.5).rgb;
          float coverage=1.-smoothstep(920.,1008.,max(abs(original.x),abs(original.y)));float pen=max(.35,32.*mask.b);float y=vSite.y/.3+210.4;
          float vis=mix(1.,smoothstep(-pen,pen,y-(mask.g*320.-24.)+1.),coverage);reflectedLight.directDiffuse*=vis;reflectedLight.directSpecular*=vis;reflectedLight.indirectDiffuse*=mix(1.,.25+.75*mask.r,coverage);`
              : ''
          }`,
        )
        .replace('#include <normal_fragment_maps>', `normal=normalize(normal+mat3(viewMatrix)*slopes*1.7);`)
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>\nroughnessFactor=clamp(microR*${wet ? 'mix(.96,.47,damp)' : '1.'},.16,1.);${outdoor?'if(siteId==2.)roughnessFactor=.34+.47*roughnessFactor;':''}`,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\nmetalnessFactor=siteId==2.?1.:(siteId==7.?.6:0.);',
        )
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\nif(siteId==6.)totalEmissiveRadiance+=a*vec3(.7,.49,.28);',
        );
  };
  m.customProgramCacheKey = () => `vale-${layer}-${wet}-${outdoor}`;
  return m;
}
export function valeLandscape(l: DungeonLayout, root: T.Group, d: Disposer, time: T.IUniform, high = false, native = false, compact = false) {
  const floor = groundOf(l);
  const pos: number[] = [],
    idx: number[] = [];
  // Preserve the camera's altitude above the original valley. The Dawn Terrace is at (-512,210.4,-70).
  const sx = (z: number) => 50 + (z + 70) * 0.3,
    sz = (x: number) => 18 - (x + 512) * 0.3,
    sy = (y: number) => (y - 210.4) * 0.3;
  function source(x: number, z: number) {
    const ox = (18 - z) / 0.3 - 512,
      oz = (x - 50) / 0.3 - 70;
    const sample = (map: number[], size: number) => {
      const u = T.MathUtils.clamp((ox / size + 0.5) * 192, 0, 191.99),
        v = T.MathUtils.clamp((oz / size + 0.5) * 192, 0, 191.99),
        j = Math.floor(v) * 193 + Math.floor(u),
        a = u % 1,
        b = v % 1;
      return (1 - b) * (map[j] * (1 - a) + map[j + 1] * a) + b * (map[j + 193] * (1 - a) + map[j + 194] * a);
    };
    return sy(
      T.MathUtils.lerp(
        sample(heights, 2048),
        sample(region, 16384),
        T.MathUtils.smoothstep(Math.max(Math.abs(ox), Math.abs(oz)), 921.6, 1008.64),
      ),
    );
  }
  const h = terrainApron(l, source, 13);
  // Use full cell resolution where the player walks and the original coarser samples outside it.
  const axis = (extent: number, offset: number) => {
    const a = [];
    for (let i = offset - 830; i < 0; i += i < offset - 256 ? 12 : 3) a.push(i);
    for (let i = 0; i <= extent; i++) a.push(i);
    for (let i = extent + 3; i <= offset + 830; i += i > offset + 256 ? 12 : 3) a.push(i);
    return a;
  };
  const xs = axis(l.cols, 104),
    zs = axis(l.rows, 115);
  for (let v = 0; v < xs.length; v++)
    for (let u = 0; u < zs.length; u++) {
      const x = xs[v],
        z = zs[u];
      pos.push(x, h(x, z) - 0.025, z);
      const i = v * zs.length + u;
      if (u < zs.length - 1 && v < xs.length - 1)
        idx.push(i, i + 1, i + zs.length, i + 1, i + zs.length + 1, i + zs.length);
    }
  const way=cragsWay(l),wear=new Uint8Array((pos.length/3)*4),shade=new Float32Array(pos.length/3);
  for(let i=0,j=0;i<pos.length;i+=3,j+=4){
    const x=pos[i],z=pos[i+2],drift=.62*valueNoise(x*.054,z*.054)+.38*valueNoise(x*.17+3,z*.17);
    wear[j]=Math.round(255*way.trail(x,z));wear[j+1]=Math.round(255*way.paving(x,z));wear[j+2]=Math.round(255*drift);
    wear[j+3]=Math.round(255*way.moisture(x,pos[i+1],z));
    const k=i/3, xi=Math.floor(k/zs.length), zi=k%zs.length;
    const block=(other:number,span:number)=>Math.min(1,Math.max(0,(pos[3*other+1]-pos[i+1])/span));
    let blocked=0;
    if(xi>=3)blocked+=block(k-3*zs.length,x-xs[xi-3]);
    if(xi+3<xs.length)blocked+=block(k+3*zs.length,xs[xi+3]-x);
    if(zi>=3)blocked+=block(k-3,z-zs[zi-3]);
    if(zi+3<zs.length)blocked+=block(k+3,zs[zi+3]-z);
    shade[k]=Math.min(1,.50*blocked);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.setAttribute('cragWear',new T.BufferAttribute(wear,4,true));
  geo.setAttribute('cragShade',new T.BufferAttribute(shade,1));
  addTerrainTiles(root,d,geo,zs.length,cragsGround(d,l.cols,l.rows,compact),'Vale terrain',true);
  const waterSurface = lakeMaterial(d, time);
  const water = new T.Mesh(d.add(new T.PlaneGeometry(1850, 1850)), waterSurface);
  water.rotation.x = -Math.PI / 2;
  water.position.set(80, CRAGS_LAKE_Y, 150);
  root.add(water);
  const pool = l.props.find(prop=>prop.kind==='fountain')!;
  const poolY = floor(pool.pos.x,pool.pos.z)+.08;
  const lipY=poolY+40, lipZ=pool.pos.z+5.8;
  const basin = new T.Mesh(d.add(new T.CircleGeometry(pool.scale-.22,48)),waterSurface);
  basin.rotation.x=-Math.PI/2;
  basin.position.set(pool.pos.x,poolY,pool.pos.z);
  root.add(basin);
  valeMeadow(l, root, d, h, time, native);
  const mat = valeSurface(d, 'architecture', false, true);
  const put = (b: MeshBuilder, x: number, y: number, z: number, s: number, yaw = 0) => {
    const m = new T.Mesh(d.add(b.build()), mat);
    m.position.set(x, y, z);
    m.scale.setScalar(s);
    m.rotation.y = yaw;
    m.castShadow = m.receiveShadow = true;
    root.add(m);
    return m;
  };
  for (const [ox, oz, seed, scale] of [
    [185, 466, 11, 1.35],
    [-980, -52, 12, 1.2],
    [-450, 340, 13, 0.85],
    [660, 368, 14, 0.95],
    [90, -475, 15, 1],
  ]) {
    const x = sx(oz),
      z = sz(ox),
      b = new MeshBuilder();
    citadel(b, { seed, scale, detail: 0 });
    put(b, x, h(x, z) - 0.7, z, 0.25, (Math.sign(oz) * Math.PI) / 2);
  }
  // The Roadfoot Shrine has the proportions of the Dawn Terrace. Its original two arcades flank the route;
  // the open bay in the lookout railing keeps the north exit clear.
  const dawn = new MeshBuilder();
  dawnTerrace(dawn);
  const terrace=put(dawn, 50, 0.022, 18, 0.83, Math.PI);
  terrace.material=valeSurface(d,'architecture',false,true);
  terrace.material.aoMap=terraceContact(terrace.geometry,d);terrace.material.vertexColors=true;
  for (const [x, z, y, yaw] of [
    [20, 60, 13, Math.PI / 2],
    [213, 99, 22, -Math.PI / 2],
  ]) {
    const b = new MeshBuilder();
    cliffTiers(b, { w: 64, tiers: 3, step: 13, out: 6, detail: 1, seed: 17 });
    put(b, x, y, z, 0.43, yaw);
  }
  // The shelf and the Guest-Hall share this narrow cliff. Keep all three
  // source terraces behind the cascade and out of the walking lanes on either side.
  const shelfFace=new MeshBuilder();
  cliffTiers(shelfFace,{w:42,tiers:3,step:12,out:3,detail:1,seed:17});
  put(shelfFace,pool.pos.x,lipY,lipZ+1.6,1,Math.PI).scale.set(.6,1,.17);
  // The six named quarters from arch/sites.js step down the valley-facing rim.
  for (const [ox, oz, yaw, w, tiers, seed] of [
    [150, 296, Math.PI, 96, 4, 1],
    [-330, 222, Math.PI, 70, 3, 2],
    [640, 238, Math.PI, 72, 3, 3],
    [260, -322, 0, 80, 3, 4],
    [600, -248, 0, 64, 3, 5],
    [-826, 30, Math.PI / 2, 80, 3, 6],
  ]) {
    const x = sx(oz),
      z = sz(ox),
      dx = Math.cos(yaw),
      dz = -Math.sin(yaw),
      y = h(x, z);
    let step = 0;
    while (step < 24 && h(x + dx * (step + 1.8), z + dz * (step + 1.8)) > y - 2.4) step += 0.6;
    const px = x + dx * step,
      pz = z + dz * step;
    if (px >= 0 && pz >= 0 && px < l.cols && pz < l.rows && l.tiles[Math.floor(px) + Math.floor(pz) * l.cols] === 1)
      continue;
    const b = new MeshBuilder();
    cliffTiers(b, { w, tiers, step: 24, out: 10, detail: 0, seed });
    put(b, px, y + 0.12, pz, 0.3, yaw + Math.PI / 2);
  }
  const lattice = new Lattice(mat);
  lattice.group.scale.setScalar(0.13);
  lattice.group.rotation.y = Math.PI / 2;
  lattice.group.position.set(50 + 70 * 0.13, -210.4 * 0.13, 18 - 512 * 0.13);
  for (const r of lattice.rings) d.add(r.mesh.geometry);
  root.add(lattice.group);
  const bridge = new MeshBuilder();
  const ax = sx(-262),
    az = sz(592),
    bx = sx(252),
    bz = sz(628);
  viaduct(bridge, h, ax, az, bx, bz, Math.min(h(ax, az), h(bx, bz)) - 0.4, { width: 2.8, span: 11.5, detail: 0 });
  put(bridge, 0, 0, 0, 1);
  for (const [ox, oz, r] of [
    [-180, 60, 26],
    [380, 95, 32],
    [-330, -60, 22],
    [720, 30, 36],
  ]) {
    const x = sx(oz),
      z = sz(ox);
    if (l.tiles[Math.floor(z) * l.cols + Math.floor(x)] === 1) continue;
    const b = new MeshBuilder();
    tower(b, { r: r * 0.22 + 1.5, h: 22 + r * 0.6, sides: 8, stages: 2, top: 'spire', detail: 0, foot: 12 });
    put(b, x, h(x, z), z, 0.25);
  }
  for (const p of l.props) {
    const b = new MeshBuilder();
    if (p.kind === 'pillar' || p.kind === 'colossus' || p.kind === 'statue') tuningSpire(b, 15);
    else if (p.kind === 'altar') pavilion(b, { r: 4, colH: 5, n: 8 });
    else if (p.kind === 'column') arcade(b, 5, { bay: 5, colH: 5 });
    else if (p.kind === 'fountain'){
      const r=p.scale;
      b.mat_(M.ASHLAR).lathe([[r-.02,-.08],[r,.18],[r-.08,.28],[r-.30,.25],[r-.32,-.04]],32);
      put(b,p.pos.x,floor(p.pos.x,p.pos.z),p.pos.z,1,p.yaw);
      continue;
    }
    else continue;
    put(b, p.pos.x, floor(p.pos.x, p.pos.z), p.pos.z, p.kind === 'statue' ? 0.44 : 0.85, p.yaw);
  }
  // The metre-grid vertices and their attributes are shared by all terrain tiles. Bake crown contact
  // into the indirect-light channel before the first upload; direct sunlight still casts moving shadows.
  const offset=xs.indexOf(0)*zs.length+zs.indexOf(0);
  function rootShade(x:number,z:number,r:number) {
    for(let ix=Math.max(0,Math.ceil(x-r));ix<=Math.min(l.cols,x+r);ix++)
      for(let iz=Math.max(0,Math.ceil(z-r));iz<=Math.min(l.rows,z+r);iz++){
        const k=offset+ix*zs.length+iz,t=Math.max(0,1-((ix-x)**2+(iz-z)**2)/(r*r));
        shade[k]=Math.max(shade[k],.87*t*t);
      }
  }
  // The original forest keeps lowland greens and groups its red maple and blossom crowns at the rim.
  for (const [j, species] of ['ember', 'blossom', 'great'].entries()) {
    const tree = generateTree(species, species === 'great' ? 4 : 73 + j * 17),
      matrices: T.Matrix4[] = [];
    if (species === 'great') {
      // The skyline and gameplay valley use different horizontal scales. Seat the giant tree on
      // an actual dry vertex near its sightline instead of leaving its trunk suspended over the lake.
      const tx=50+(1480+70)*.13,tz=18-(2750+512)*.13;
      let best=Infinity,rootAt=-1;
      for(let k=0;k<pos.length;k+=3){
        if(pos[k+1]<CRAGS_LAKE_Y+1)continue;
        const dx=pos[k]-tx,dz=pos[k+2]-tz,dist=dx*dx+dz*dz;
        if(dist<best){best=dist;rootAt=k;}
      }
      if(rootAt>=0)matrices.push(pose(pos[rootAt],pos[rootAt+1]-.24,pos[rootAt+2],.6+Math.PI/2,.13));
    } else
      for (const [cx, cz] of [
        [27, 26],
        [72, 38],
        [79, 88],
        [105, 94],
        [157, 135],
        [31, 185],
        [119, 223],
        [197, 55],
        [25, 103],
        [148, 61],
      ])
        for (let i = 0; i < 4; i++) {
          const a = i * 2.4 + j * 1.15,
            x = cx + Math.cos(a) * (4 + i * 1.5),
            z = cz + Math.sin(a) * (4 + i * 1.5),
            ix = Math.floor(z) * l.cols + Math.floor(x);
          if (l.tiles[ix] === 1 || h(x, z) < sy(0) + 1) continue;
          rootShade(x,z,Math.max(2,tree.crownRadius*(.63+i*.065)*.76));
          matrices.push(pose(x, h(x, z) - 0.1, z, a, 0.63 + i * 0.065));
        }
    const bark = d.add(new T.MeshStandardMaterial({ color: 0x655957, roughness: 0.95 }));
    const canopy = d.add(
      new T.MeshStandardMaterial({
        map: picture(d, 'vale-' + (species === 'great' ? 'blossom' : species)),
        alphaTest: 0.28,
        side: T.DoubleSide,
        roughness: 0.56,
      }),
    );
    for (const [k, data] of [
      buildWood(tree, 1, [7, 4, 3, 3]),
      buildLeaves(tree, species === 'great' ? 0.36 : 0.19, species === 'great' ? 1 : 1.5),
    ].entries()) {
      const g = d.add(new T.BufferGeometry());
      for (const [key, size] of [
        ['position', 3],
        ['normal', 3],
        ['uv', 2],
      ] as const)
        g.setAttribute(key, new T.BufferAttribute(data[key], size));
      if ('leaf' in data && data.leaf instanceof Float32Array) {
        const leaf=data.leaf,colors=new Uint8Array((leaf.length/2)*3);
        for(let v=0;v<leaf.length;v+=2){
          const i=v/2*3, shade=1-.49*leaf[v], sun=leaf[v+1];
          colors[i]=Math.round(255*shade*(.88+.12*sun));
          colors[i+1]=Math.round(255*shade*(.80+.18*sun));
          colors[i+2]=Math.round(255*shade*(.89+.10*(1-sun)));
        }
        g.setAttribute('color',new T.BufferAttribute(colors,3,true));canopy.vertexColors=true;
      }
      g.setIndex(new T.BufferAttribute(data.index, 1));
      const foliage = batch(root, g, k ? canopy : bark, matrices);
      if (k && foliage) foliage.name = 'Vale trees';
    }
  }
  const fallNoise = picture(d, 'vale-fall-noise', true);
  fallNoise.wrapS = fallNoise.wrapT = T.RepeatWrapping;
  const fmat = d.add(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: time, uNoise: { value: fallNoise } },
      vertexShader: `attribute vec3 fallInfo;
        varying vec3 vFall, vWorld;
        void main() {
          vFall = fallInfo;
          vWorld = (modelMatrix * vec4(position, 1.)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.);
        }`,
      // Unsung Vale's sheet uses three noise octaves plus independent alpha strands.
      fragmentShader: `varying vec3 vFall, vWorld;
        uniform float uTime;
        uniform sampler2D uNoise;
        void main() {
          float across=vFall.x, along=vFall.y, breakup=clamp(along/max(vFall.z,1.),0.,1.);
          float fall=sqrt(along*19.6+9.), tt=uTime*.62;
          float n=.5*texture2D(uNoise,vec2(across*.7+3.1,along*.013-tt*.9-fall*.012)).r
            + .32*texture2D(uNoise,vec2(across*1.9-1.3,along*.031-tt*1.5)).g
            + .28*texture2D(uNoise,vec2(across*4.7,along*.075-tt*2.4)).b;
          float strands=texture2D(uNoise,vec2(across*9.+.7,along*.02-tt*1.9-fall*.02)).a;
          float fine=texture2D(uNoise,vec2(across*23.,along*.055-tt*3.2)).r;
          float edge=1.-smoothstep(.55,1.,abs(across)+(n-.5)*.5);
          float body=smoothstep(.3+.22*breakup,.56+.16*breakup,n*.72+strands*.4)*edge;
          float alpha=clamp(body*(.97-.28*breakup)+(1.-smoothstep(0.,5.,along))*edge*.8,0.,1.);
          if(alpha<.01) discard;
          vec3 sight=normalize(cameraPosition-vWorld);
          float back=pow(max(dot(-sight,vec3(.53274,.20791,-.82034)),0.),3.);
          vec3 light=vec3(.32,.39,.45)+vec3(.83,.69,.56)*(.55+1.6*back)*.3183;
          vec3 water=mix(vec3(.5,.64,.7),vec3(1.),smoothstep(.42,.8,n*.55+strands*.35+fine*.3));
          gl_FragColor=vec4(water*light,alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  const falls: T.Mesh[] = [];
  for (const [x, z] of [
    [pool.pos.x, lipZ],
    [sx(-330), sz(-300)],
    [sx(392), sz(610)],
  ]) {
    const atPool=falls.length===0;
    const top = atPool ? lipY : Math.max(13, h(x, z) + 1);
    const bottom = atPool ? poolY : sy(0);
    const drop = top-bottom;
    const run = atPool ? lipZ-pool.pos.z : 0;
    const len = Math.hypot(drop,run);
    const plane = d.add(new T.PlaneGeometry(4.7, len, 1, 16));
    const coords = plane.getAttribute('uv'), info=[];
    for (let i=0;i<coords.count;i++)
      info.push(coords.getX(i)*2-1, (1-coords.getY(i))*len, len);
    plane.setAttribute('fallInfo',new T.Float32BufferAttribute(info,3));
    const f = new T.Mesh(plane, fmat);
    if (atPool) prewarmOnEntry(f);
    f.rotation.x=Math.atan2(run,drop);
    f.position.set(x, top-drop/2, z-run/2);
    falls.push(f);
    root.add(f);
  }
  routeDetail('crags', d, high, (pack) => {
    const src = payload<{pos:number[];idx:number[];info:number[];mist:number[][]}>(pack,'petal-falls.json');
    const geo = d.add(new T.BufferGeometry());
    geo.setAttribute('position', new T.Float32BufferAttribute(src.pos,3));
    geo.setIndex(src.idx);
    geo.setAttribute('fallInfo',new T.Float32BufferAttribute(src.info,3));
    const sheet = new T.Mesh(geo, fmat);
    sheet.name = 'Veilwater Petal Pool';
    prewarmOnEntry(sheet);
    // Match the lip and landing of the central source ribbon to the shelf's solid plunge pool.
    // Each station in the bake contains the left and right bank and the authored travel distance.
    let last=0;
    while(last+6<src.info.length && src.info[last+7]>0) last+=6;
    const centre=(i:number)=>new T.Vector3((src.pos[i]+src.pos[i+3])/2,
      (src.pos[i+1]+src.pos[i+4])/2,(src.pos[i+2]+src.pos[i+5])/2);
    const from=centre(0), to=centre(last), span=to.clone().sub(from);
    const width=Math.max(...src.pos.filter((_,i)=>i%3===0))-Math.min(...src.pos.filter((_,i)=>i%3===0));
    sheet.matrixAutoUpdate=false;
    sheet.matrix.makeTranslation(pool.pos.x,lipY,lipZ)
      .multiply(new T.Matrix4().makeRotationY(Math.PI))
      .multiply(new T.Matrix4().makeScale(1.38*pool.scale/width,(lipY-poolY)/-span.y,
        (lipZ-pool.pos.z)/Math.hypot(span.x,span.z)))
      .multiply(new T.Matrix4().makeRotationY(-Math.atan2(span.x,span.z)))
      .multiply(new T.Matrix4().makeTranslation(-from.x,-from.y,-from.z));
    root.add(sheet);
    falls[0].visible = false;
    const mist = d.add(new T.ShaderMaterial({
      transparent: true, depthWrite:false, uniforms:{uTime:time},
      vertexShader:`attribute vec4 motion; uniform float uTime; varying float opacity;
      void main(){float life=fract(motion.y+uTime/motion.w);vec3 p=position+vec3(1.2*life,life*motion.z*motion.w,.4*life);
      vec4 eye=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*eye;
      gl_PointSize=clamp(motion.x*(.45+1.5*life)*230./max(1.,-eye.z),1.,82.);opacity=sin(life*3.14159)*.20;}`,
      fragmentShader:`varying float opacity;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.74,.82,.83,opacity*(1.-smoothstep(0.,1.,r)));}`,
    }));
    const spray = d.add(new T.BufferGeometry());
    spray.setAttribute('position',new T.Float32BufferAttribute(src.mist.flatMap(p=>p.slice(0,3)),3));
    spray.setAttribute('motion',new T.Float32BufferAttribute(src.mist.flatMap(p=>[p[3],p[4],p[5],p[7]]),4));
    sheet.add(new T.Points(spray,mist));
  });
  return (dt: number) => lattice.update(dt);
}
