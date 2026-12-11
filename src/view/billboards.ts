import {VERB_PATH} from '../data/verbGlyphs';
import {VERBS} from './cues';
import {atlasSigns,glyphPath} from '../ui/glyphs/mech';
import * as THREE from 'three';
import { SOURCE_SPELL_ORDER } from './clarity';

const BILLBOARD_VERT_HEAD = /* glsl */ `
vec3 camRight() { return vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); }
vec3 camUp() { return vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); }
`;

/** shared plumbing for instanced, camera-facing quads filled immediately each frame */
export abstract class BillboardLayer {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  protected count = 0;
  protected readonly cap: number;
  protected readonly attrs: THREE.InstancedBufferAttribute[] = [];
  constructor(cap: number, layout: [string, number][], material: THREE.ShaderMaterial) {
    this.cap = cap;
    const quad = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.setIndex(quad.getIndex());
    geo.setAttribute('position', quad.getAttribute('position'));
    for (const [name, size] of layout) {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * size), size);
      a.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(name, a);
      this.attrs.push(a);
    }
    quad.dispose();
    geo.instanceCount = 0;
    this.mesh = new THREE.Mesh(geo, material);
    this.mesh.frustumCulled = false;
  }
  begin(): void {
    this.count = 0;
  }
  end(): void {
    this.mesh.geometry.instanceCount = this.count;
    if (this.count === 0) return;
    for (const a of this.attrs) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.count * a.itemSize);
      a.needsUpdate = true;
    }
  }
  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

/** hostile health bars with damage trail, shield overlay and an optional cast bar underneath */
export class HealthBars extends BillboardLayer {
  constructor(cap = 64) {
    super(cap, [['iPos', 3], ['iData', 4], ['iMisc', 4], ['iFlags',3]], new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        attribute vec3 iPos; attribute vec4 iData; attribute vec4 iMisc; attribute vec3 iFlags; varying vec3 flags;
        varying vec2 vXY; varying vec4 vData; varying vec4 vMisc;
        ${BILLBOARD_VERT_HEAD}
        void main() {
          float w = iMisc.x;
          float y0 = iData.w > 0.0 ? -0.13 : 0.0;
          float height=.1+.025*iMisc.z; float ly = mix(y0,height+.22,position.y+.5); flags=iFlags;
          float distanceScale=clamp(-(viewMatrix*vec4(iPos,1.)).z/12.,1.,2.4);
          vec3 p = iPos + (camRight() * position.x * w + camUp() * ly)*distanceScale;
          vXY = vec2(position.x+.5,ly>=0.?ly/height*.1:ly);
          vData = iData; vMisc = iMisc;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 flags; varying vec2 vXY; varying vec4 vData; varying vec4 vMisc;
        void main() {
          float u = vXY.x; float y = vXY.y;
          float bx = 0.018 / vMisc.x;
          vec3 col;
          if(y>.1){
            float h=(y-.1)*9.; float x=(u-.5)*8.;
            if(flags.y>.5 && abs(x)<.7 && abs(h-abs(x)-.18)<.22 && (flags.y<1.5||abs(x)>.23))col=vec3(1.,.35,.13);
            else if(vMisc.z>3.5 && abs(x)<1.25 && h<.55+.55*abs(cos(x*2.6)))col=vec3(1.,.84,.32);
            else if(vMisc.z>2.5 && abs(x)+abs(h-.65)<.65)col=vec3(1.,.60,.24);
            else if(vMisc.z>1.5 && abs(abs(x)-.48)+abs(h-.46)<.43)col=vec3(.96,.57,1.);
            else discard;
          }else if (y >= 0.0) {
            float border = step(u, bx) + step(1.0 - bx, u) + step(y, 0.018) + step(0.082, y);
            float hp = vData.x; float shield = vData.y; float lag = vData.z;
            vec3 fill = mix(vec3(0.72, 0.06, 0.04), vec3(1.0, 0.24, 0.12), smoothstep(0.02, 0.09, y));
            if (vMisc.z > 3.5) fill=vec3(.95,.62,.12);
            else if(vMisc.z>2.5) fill=vec3(.95,.32,.065);
            else if(vMisc.z>1.5) fill=vec3(.73,.23,.92);
            col = vec3(0.05, 0.03, 0.04);
            if (u < lag) col = vec3(0.95, 0.85, 0.7);
            if (flags.x > .5) fill *= .48+.52*step(.5,fract(14.*u+y*10.));
            if (u < hp) col = fill;
            if (u >= hp && u < min(1.0, hp + shield)) col = vec3(0.75, 0.88, 1.0);
            if(vMisc.z>2.5 && fract(u*3.)<.025)col=vec3(.15,.09,.09);
            if(flags.z>.5 && abs(fract(u*3.+y*4.)-.3)<.025)col=vec3(1.,.89,.62);
            if(vMisc.z>.5)col = mix(col, vec3(0.0), clamp(border, 0.0, 1.0));
          } else if (y <= -0.03) {
            float cy = y + 0.13;
            float border = step(u, bx) + step(1.0 - bx, u) + step(cy, 0.014) + step(0.086, cy);
            vec3 fill = vMisc.y > 0.5 ? vec3(0.55, 1.0, 1.1) : vec3(0.9, 0.55, 0.22);
            col = u < vData.w ? fill : vec3(0.06, 0.05, 0.07);
            col = mix(col, vec3(0.0), clamp(border, 0.0, 1.0));
          } else {
            discard;
          }
          gl_FragColor = vec4(col, vMisc.w);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
    }));
    this.mesh.renderOrder = SOURCE_SPELL_ORDER + 4;
    this.mesh.userData.afterSourceSpells = true;
  }
  /** hp/shield/lag/cast as fractions 0..1; cast 0 hides the cast bar */
  add(x: number, y: number, z: number, width: number, hp: number, shield: number, lag: number, cast: number, interruptible: boolean, tier: number, alpha: number, phased=false,cue=0,vulnerable=false): void {
    if (this.count >= this.cap || !Number.isFinite(x + y + z)) return;
    const i = this.count++;
    const P = this.attrs[0].array as Float32Array;
    const D = this.attrs[1].array as Float32Array;
    const M = this.attrs[2].array as Float32Array;
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
    D[i * 4] = hp; D[i * 4 + 1] = shield; D[i * 4 + 2] = lag; D[i * 4 + 3] = cast;
    M[i * 4] = width; M[i * 4 + 1] = interruptible ? 1 : 0; M[i * 4 + 2] = tier; M[i * 4 + 3] = alpha;this.attrs[3].setXYZ(i,Number(phased),cue,Number(vulnerable));
  }
}

const TILES = 9;
function drawGlyphAtlas(): HTMLCanvasElement {
  const S = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S * TILES;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.strokeStyle = ctx.fillStyle = '#ffffff';
  ctx.lineCap = ctx.lineJoin = 'round';
  const tile = (i: number, draw: () => void): void => {
    ctx.save();
    ctx.translate((i % TILES) * S + S / 2, Math.floor(i / TILES) * S + S / 2);
    ctx.shadowColor = 'rgba(255,255,255,0.9)';
    ctx.shadowBlur = 10;
    draw();
    ctx.restore();
  };
  const poly = (pts: number[][], fill: boolean): void => {
    ctx.beginPath();
    pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (fill) ctx.fill(); else ctx.stroke();
  };
  // 0 sunder: split shield
  tile(0, () => {
    ctx.lineWidth = 9;
    poly([[-34, -40], [34, -40], [34, 0], [0, 44], [-34, 0]], false);
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(4, -40); ctx.lineTo(-8, -12); ctx.lineTo(8, 6); ctx.lineTo(-4, 40); ctx.stroke();
  });
  // 1 ignite: flame
  tile(1, () => {
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.bezierCurveTo(30, -14, 38, 10, 28, 30);
    ctx.bezierCurveTo(18, 48, -18, 48, -28, 30);
    ctx.bezierCurveTo(-38, 10, -20, -6, -10, -18);
    ctx.bezierCurveTo(-6, -4, 6, -4, 0, -48);
    ctx.fill();
  });
  // 2 chill: six-armed flake
  tile(2, () => {
    ctx.lineWidth = 7;
    for (let k = 0; k < 6; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46);
      ctx.moveTo(0, -26); ctx.lineTo(-12, -38); ctx.moveTo(0, -26); ctx.lineTo(12, -38);
      ctx.stroke();
      ctx.restore();
    }
  });
  // 3 mark: reticle
  tile(3, () => {
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -48); ctx.lineTo(0, -20); ctx.moveTo(0, 48); ctx.lineTo(0, 20);
    ctx.moveTo(-48, 0); ctx.lineTo(-20, 0); ctx.moveTo(48, 0); ctx.lineTo(20, 0);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  });
  // 4 shock: bolt
  tile(4, () => poly([[10, -50], [-24, 6], [-2, 6], [-12, 50], [24, -8], [2, -8]], true));
  // 5 star
  tile(5, () => {
    const pts: number[][] = [];
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 18 : 44;
      const a = (k * Math.PI) / 5 - Math.PI / 2;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(pts, true);
  });
  // 6 alert
  tile(6, () => {
    poly([[-11, -48], [11, -48], [6, 18], [-6, 18]], true);
    ctx.beginPath(); ctx.arc(0, 36, 10, 0, Math.PI * 2); ctx.fill();
  });
  // 7 diamond
  tile(7, () => poly([[0, -46], [32, 0], [0, 46], [-32, 0]], true));
  // 8 cross
  tile(8, () => poly([[-12, -44], [12, -44], [12, -12], [44, -12], [44, 12], [12, 12], [12, 44], [-12, 44], [-12, 12], [-44, 12], [-44, -12], [-12, -12]], true));
  // 9 rune: a written sigil (ring, inner triangle, three ticks) for casting hands
  tile(9, () => {
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5;
    poly([[0, -34], [29, 17], [-29, 17]], false);
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI * 2) / 3 + Math.PI / 3 - Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); ctx.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); ctx.stroke();
    }
  });
  // 10 ring: a thin halo
  tile(10, () => {
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
  });
  // 11 pip: a solid dot (stack counters)
  tile(11, () => {
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
  });
  // 12 sun: disc with eight rays (holy flares)
  tile(12, () => {
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 7;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const r1 = k % 2 ? 36 : 52;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
    }
  });
  // 13 drop: a falling drip (venom)
  tile(13, () => {
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.bezierCurveTo(14, -18, 30, 4, 30, 18);
    ctx.arc(0, 18, 30, 0, Math.PI);
    ctx.bezierCurveTo(-30, 4, -14, -18, 0, -46);
    ctx.fill();
  });
  const stroke = (...pts: number[][]) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  };
  const ring = (r: number, a = 0, b = 2 * Math.PI) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, a, b);
    ctx.stroke();
  };
  const verb = (n: number, fn: () => void) =>
    tile(16 + n, () => {
      ctx.shadowBlur = 0;
      ctx.lineWidth = 7;
      fn();
    });
  VERBS.forEach((v, i) => verb(i, () => ctx.stroke(new Path2D(VERB_PATH[v]))));
  tile(29, () => {
    ctx.lineWidth = 7;
    stroke([-34, 0], [-34, -34], [-5, -34]);
    stroke([34, 0], [34, 34], [5, 34]);
    poly(
      [
        [0, -10],
        [10, 0],
        [0, 10],
        [-10, 0],
      ],
      true,
    );
  });
  tile(30, () => {
    ctx.lineWidth = 8;
    ring(32);
    stroke([-36, 0], [36, 0]);
  });
  tile(31, () => {
    ctx.lineWidth = 6;
    stroke([-42, 22], [-42, -16], [-22, 0], [-14, -30], [0, 0], [14, -30], [22, 0], [42, -16], [42, 22], [-42, 22]);
  });
  tile(32, () => {
    ctx.lineWidth = 7;
    for (let x = -30; x <= 30; x += 22) stroke([x - 6, -21], [x + 9, 0], [x - 6, 21]);
  });
  tile(33, () => {
    ctx.lineWidth = 7;
    stroke([-34, 22], [-18, -25], [-6, 12]);
    stroke([6, 12], [18, -25], [34, 22]);
  });
  tile(34, () => {
    ctx.lineWidth = 6;
    stroke([-41, -18], [-41, -38], [-7, -38], [0, -29], [8, -38], [40, -38], [40, -18]);
    stroke([-41, 0], [-41, 39], [41, 39], [41, 0]);
  });
  tile(35, () => {
    ctx.lineWidth = 8;
    stroke([-32, -9], [0, 17], [32, -9]);
  });
  for(let n=36;n<=40;n++)tile(n,()=>{ctx.lineWidth=6;stroke([-37,-10],[-37,-36],[-12,-36]);stroke([37,10],[37,36],[12,36]);
    if(n===36){stroke([0,22],[0,-22]);stroke([-15,-7],[0,-22],[15,-7]);}else if(n===37||n===40)ring(20,0,n===37?2*Math.PI:1.46*Math.PI);else if(n===38)stroke([-12,-18],[12,0],[-12,18]);else{poly([[0,-21],[21,0],[0,21],[-21,0]],false);stroke([3,-19],[-5,0],[5,2],[-3,19]);}});
  tile(41,()=>{ctx.lineWidth=5;for(let i=0;i<4;i++){stroke([-38,-15],[-38,-38],[-15,-38]);ctx.rotate(Math.PI/2);}poly([[0,-19],[17,0],[0,19],[-17,0]],true);});
  atlasSigns.forEach((id,i)=>tile(42+i,()=>{ctx.translate(-64,-64);ctx.scale(2,2);ctx.shadowBlur=0;ctx.lineWidth=4;ctx.lineJoin='miter';ctx.stroke(new Path2D(glyphPath(id)));}));
  return canvas;
}

/** tinted icon billboards: primer markers above heads, stun stars, alert marks */
export class GlyphLayer extends BillboardLayer {
  private readonly tex: THREE.CanvasTexture;
  constructor(cap = 160, tex = new THREE.CanvasTexture(drawGlyphAtlas())) {
    tex.colorSpace = THREE.SRGBColorSpace;
    super(cap, [['iPos', 3], ['iCol', 4], ['iMisc', 4]], new THREE.ShaderMaterial({
      uniforms: { uAtlas: { value: tex } },
      vertexShader: /* glsl */ `
        attribute vec3 iPos; attribute vec4 iCol; attribute vec4 iMisc;
        varying vec2 vUv; varying vec4 vCol;
        ${BILLBOARD_VERT_HEAD}
        void main() {
          float c = cos(iMisc.z); float s = sin(iMisc.z);
          vec2 q = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * iMisc.x;
          vec3 p = iPos + camRight() * q.x + camUp() * q.y;
          vec2 cell = vec2(mod(iMisc.y, 9.0), floor(iMisc.y / 9.0));
          vUv = (cell + vec2(position.x + 0.5, 0.5 - position.y)) / 9.0;
          vUv.y = 1.0 - vUv.y;
          vCol = iCol;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uAtlas;
        varying vec2 vUv; varying vec4 vCol;
        void main() {
          float a = texture2D(uAtlas, vUv).a * vCol.a;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vCol.rgb, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }));
    this.tex = tex;
    this.mesh.renderOrder = 45;
  }
  add(x: number, y: number, z: number, size: number, tile: number, col: THREE.Color, alpha: number, rot = 0): void {
    if (this.count >= this.cap || !Number.isFinite(x + y + z)) return;
    const i = this.count++;
    const P = this.attrs[0].array as Float32Array;
    const C = this.attrs[1].array as Float32Array;
    const M = this.attrs[2].array as Float32Array;
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
    C[i * 4] = col.r; C[i * 4 + 1] = col.g; C[i * 4 + 2] = col.b; C[i * 4 + 3] = alpha;
    M[i * 4] = size; M[i * 4 + 1] = tile; M[i * 4 + 2] = rot; M[i * 4 + 3] = 0;
  }
  dispose(): void {
    super.dispose();
    this.tex.dispose();
  }
}
