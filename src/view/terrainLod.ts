import * as THREE from 'three';
import { requestTexture } from './warmupWorkers';

export type Surface = 'golden-ashlar' | 'golden-brick' | 'lantern-cobble';
type Sky = 'golden-sky' | 'vale-sky' | 'lantern-sky';
type Asset = Surface | Sky;
type Patch = {
  mesh: THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>;
  surface?: Surface;
  detailOnly: boolean;
  near: boolean;
};

// The two thresholds stop short camera movements from thrashing requests.
export function nearSurface(distance:number, wasNear:boolean) {
  return distance <= (wasNear ? 26 : 20);
}

/** Static world coordinates let all visible patches share the same materials.
 * No texture, network operation or worker is needed for the first draw. */
export class TerrainLod extends THREE.Group {
  private readonly patches:Patch[] = [];
  private readonly plain = new THREE.MeshBasicMaterial({
    vertexColors:true,side:THREE.DoubleSide,toneMapped:false,
  });
  private readonly blades = this.plain.clone();
  private readonly loaded = new Map<Asset,THREE.MeshBasicMaterial>();
  private readonly pending = new Map<Asset,{controller:AbortController;lastSeen:number}>();
  private readonly missing = new Set<Asset>();
  private readonly frustum = new THREE.Frustum();
  private readonly viewProjection = new THREE.Matrix4();
  private readonly wanted = new Set<Asset>();
  private readonly sky?:Sky;
  private dome?:THREE.Mesh<THREE.SphereGeometry,THREE.MeshBasicMaterial>;
  private nextCheck = 0;
  private enabled = false;

  constructor(sky?:Sky, private readonly load = requestTexture) {
    super();
    this.blades.depthWrite=false;
    this.sky = sky;
  }

  patch(geometry:THREE.BufferGeometry,surface?:Surface,detailOnly=false,grass=false) {
    geometry.computeBoundingBox();
    const mesh = new THREE.Mesh(geometry,grass ? this.blades : this.plain);
    if (grass) mesh.renderOrder=1000;
    this.add(mesh);
    mesh.visible = !detailOnly;
    this.patches.push({mesh,surface,detailOnly,near:false});
  }

  start() {
    this.enabled = true;
  }

  private async request(name:Asset,now:number) {
    const controller = new AbortController();
    this.pending.set(name,{controller,lastSeen:now});
    try {
      const image = await this.load(name,controller.signal);
      if (controller.signal.aborted) { image.close(); return; }
      const map = new THREE.Texture(image);
      map.flipY = false; // The worker already flipped the ImageBitmap for Three.
      map.colorSpace = THREE.SRGBColorSpace;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.needsUpdate = true;
      const material = this.plain.clone();
      material.map = map;
      if (name === this.sky) {
        material.vertexColors = false;
        material.side = THREE.BackSide;
        material.fog = material.depthWrite = false;
        this.dome = new THREE.Mesh(new THREE.SphereGeometry(165,32,16),material);
        map.offset.y = .085;
        map.wrapT = THREE.ClampToEdgeWrapping;
        this.dome.renderOrder = -100;
        this.add(this.dome);
      } else {
        material.color.setScalar(2.4);
      }
      this.loaded.set(name,material);
    } catch {
      if (!controller.signal.aborted) this.missing.add(name);
    } finally {
      if (this.pending.get(name)?.controller === controller) this.pending.delete(name);
      this.nextCheck = 0;
    }
  }

  update(camera:THREE.Camera, now=performance.now()) {
    this.dome?.position.copy(camera.position);
    if (!this.enabled || now < this.nextCheck) return;
    this.nextCheck = now+100;
    this.frustum.setFromProjectionMatrix(this.viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem);
    const wanted = this.wanted;
    wanted.clear();
    if (this.sky) wanted.add(this.sky);
    for (const patch of this.patches) {
      const {mesh,surface} = patch;
      const bounds = mesh.geometry.boundingBox!;
      const distance = bounds.distanceToPoint(camera.position);
      // Leave frustum culling to the renderer each frame, including fast turns.
      patch.near = nearSurface(distance,patch.near);
      mesh.visible = patch.detailOnly ? patch.near : distance < 74;
      if (!surface) continue;
      if (patch.near && this.frustum.intersectsBox(bounds)) wanted.add(surface);
      // Once resident, let the GPU sample lower mip levels for the rest of
      // the visible floor. Switching to a solid color per patch leaves seams.
      mesh.material = this.loaded.get(surface) ?? this.plain;
    }
    for (const [name,job] of this.pending) {
      if (wanted.has(name)) job.lastSeen = now;
      else if (now-job.lastSeen>500) {
        job.controller.abort();
        this.pending.delete(name);
      }
    }
    for (const name of wanted) {
      if (this.pending.size >= 2) break;
      if (this.loaded.has(name) || this.pending.has(name) || this.missing.has(name)) continue;
      void this.request(name,now);
    }
  }

  dispose() {
    this.enabled = false;
    for (const {controller} of this.pending.values()) controller.abort();
    this.pending.clear();
    for (const {mesh} of this.patches) mesh.geometry.dispose();
    this.dome?.geometry.dispose();
    this.plain.dispose();
    this.blades.dispose();
    for (const material of this.loaded.values()) {
      material.map?.dispose();
      material.map?.image.close();
      material.dispose();
    }
    this.loaded.clear();
    this.clear();
  }
}
