import * as THREE from 'three';

/**
 * Full-screen overlay drawn last: vignette (only where the post grade does not own it; see PostStack.overlayVignette),
 * hurt edge and flashes. With reduceFlash the flash never fills the
 * screen; it becomes an edge tint capped at 0.15.
 */
export class ScreenOverlay {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private flashAmt = 0;
  private readonly flashCol = new THREE.Color();
  private hurtAmt = 0;
  reduceFlash = false;
  low = false;
  private count = 0;
  beginDirections() {
    this.count = 0;
    for (const d of this.mesh.material.uniforms.uDirs.value) d.set(0, 0, 0);
  }
  direction(x: number, y: number, severity: number) {
    if (this.count >= 3) return;
    const l = Math.hypot(x, y) || 1;
    this.mesh.material.uniforms.uDirs.value[this.count++].set(x / l, y / l, severity);
  }
  constructor() {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uDirs: { value: Array.from({ length: 3 }, () => new THREE.Vector3()) },
        uFlash: { value: new THREE.Vector4(0, 0, 0, 0) },
        uHurt: { value: 0 },
        uVig: { value: 0.32 },
        uEdgeOnly: { value: 0 },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform vec3 uDirs[3];uniform vec4 uFlash; uniform float uHurt; uniform float uVig; uniform float uEdgeOnly;
        varying vec2 vUv;
        void main() {
          vec2 q = vUv - 0.5;
          float r = length(q * vec2(1.3, 1.0));
          float edge = smoothstep(0.32, 0.78, r);
          vec3 col = vec3(0.0);
          float a = edge * uVig;
          vec3 hurt = vec3(0.75, 0.02, 0.02);
          float h = smoothstep(.38,.5,max(abs(q.x),abs(q.y))) * uHurt;
          col = mix(col, hurt, h / max(a + h, 1e-4));
          a = a + h - a * h;
          float fl = uFlash.w * mix(1.0, edge, uEdgeOnly);
          col = mix(col, uFlash.rgb, fl / max(a + fl, 1e-4));
          a = a + fl - a * fl;
          for(int i=0;i<3;i++){vec3 d=uDirs[i];if(d.z<.5)continue;vec2 ctr=d.xy*.44/max(abs(d.x),abs(d.y));vec2 v=q-ctr;float u=dot(v,d.xy),w=dot(v,vec2(d.y,-d.x));float k=abs(u+.8*abs(w));if(d.z>2.5)k=min(k,abs(u+.8*abs(w)+.014));if(abs(w)<.024&&k<.004){col=vec3(1.,.97,.79);a=1.;}}
          gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
        }`,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1000;
  }
  /** amount 0..1; a weaker flash never replaces a stronger one */
  flash(hex: number, amount: number): void {
    const a = this.reduceFlash ? Math.min(0.15, amount) : Math.min(0.3, amount);
    if (a > this.flashAmt) {
      this.flashAmt = a;
      this.flashCol.setHex(hex);
    }
  }
  hurt(amount: number): void {
    this.hurtAmt = Math.min(0.7, Math.max(this.hurtAmt, amount));
  }
  update(realDt: number): void {
    this.flashAmt *= Math.exp(-7 * realDt);
    this.hurtAmt *= Math.exp(-2.2 * realDt);
    const u = this.mesh.material.uniforms;
    (u.uFlash.value as THREE.Vector4).set(
      this.flashCol.r,
      this.flashCol.g,
      this.flashCol.b,
      this.flashAmt < 0.002 ? 0 : this.flashAmt,
    );
    u.uHurt.value = Math.max(this.low ? 0.35 : 0, this.hurtAmt < 0.002 ? 0 : this.hurtAmt);
    u.uEdgeOnly.value = this.reduceFlash ? 1 : 0;
  }
  /** edge darkening 0..1; the theme drives it through the post stack (0 when the grade draws the vignette) */
  setVignette(amount: number): void {
    this.mesh.material.uniforms.uVig.value = Number.isFinite(amount) ? Math.max(0, Math.min(1, amount)) : 0.32;
  }
  clear(): void {
    this.flashAmt = 0;
    this.hurtAmt = 0;
  }
  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
