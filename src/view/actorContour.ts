import * as THREE from 'three';
import type { EnemyTier, Settings, Team } from '../core/types';

export type ContourMode = NonNullable<Settings['actorContour']>;
export const contourBudget = (quality: Settings['quality'], scale: number, mode: ContourMode) =>
  mode === 'off' || quality === 'low' || scale <= .8 ? 0 : quality === 'high' && scale >= .99 ? 10 : 4;

// Warm ivory picks out the controlled body. Enemy pigments deepen from rust to garnet.
export function contourPigment(self: boolean, team: Team, tier: EnemyTier | null) {
  if (self) return 0xe4c997;
  if (team === 'party') return 0x78afad;
  if (tier === 'boss') return 0xad6479;
  if (tier === 'miniboss') return 0xbe8c79;
  return tier === 'elite' ? 0xd79a62 : 0x985f4c;
}

const MAX_VERTICES = 24000;
const MAX_HULLS = 3; // a rigid hierarchy takes one draw; separately skinned GLB parts share the allowance
const scale = new THREE.Vector3();
const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
type Mesh = THREE.Mesh<THREE.BufferGeometry>;
interface Piece { mesh: Mesh; size: number; vertices: number }
interface Link { node: Mesh; bone: THREE.Bone }
interface Hull { mesh: Mesh; skeleton?: THREE.Skeleton; links?: Link[] }

function opaque(material: THREE.Material | undefined) {
  return material?.visible && !material.transparent && !material.alphaTest && !('alphaMap' in material && material.alphaMap);
}
function solid(node: THREE.Object3D): node is Mesh {
  const mesh = node as Mesh;
  if (!mesh.isMesh || mesh.geometry.userData.surfaceInlay || 'isInstancedMesh' in mesh || !mesh.geometry.attributes.normal || mesh.geometry.morphAttributes.position?.length) return false;
  const mat = mesh.material;
  return Array.isArray(mat) ? mesh.geometry.groups.some(g => opaque(mat[g.materialIndex ?? 0])) : !!opaque(mat);
}

// Offset the bind-pose surface along welded normals. Separate paint cells and faceted
// triangles frequently repeat the same vertex; extruding each face would split the ink.
function append(piece: Piece, width: number, position: number[], tone: number[], indices: number[]) {
  const g = piece.mesh.geometry, p = g.getAttribute('position'), n = g.getAttribute('normal');
  const begin = position.length / 3, weld = new Map<string, THREE.Vector3>(), at: THREE.Vector3[] = [];
  scale.setFromMatrixScale(piece.mesh.matrixWorld);
  const wx = width / Math.max(.0001, scale.x), wy = width / Math.max(.0001, scale.y), wz = width / Math.max(.0001, scale.z);
  for (let i = 0; i < piece.vertices; i++) {
    const key = `${Math.round(p.getX(i)*1e5)},${Math.round(p.getY(i)*1e5)},${Math.round(p.getZ(i)*1e5)}`;
    let sum = weld.get(key);
    if (!sum) weld.set(key, sum = new THREE.Vector3());
    sum.x += n.getX(i); sum.y += n.getY(i); sum.z += n.getZ(i); at.push(sum);
  }
  for (const v of weld.values()) v.normalize();
  for (let i = 0; i < piece.vertices; i++) {
    const v = at[i];
    position.push(p.getX(i)+wx*v.x, p.getY(i)+wy*v.y, p.getZ(i)+wz*v.z);
    const light = Math.round(255*(.36 + .64*THREE.MathUtils.smoothstep(v.y, -.75, .55)));
    tone.push(light, light, light);
  }
  const idx = g.index, mat = piece.mesh.material;
  const ranges = Array.isArray(mat) ? g.groups.filter(group=>opaque(mat[group.materialIndex ?? 0])) : [g.drawRange];
  for (const r of ranges) {
    const start = Math.max(g.drawRange.start,r.start);
    const end = Math.min(g.userData.contourRange?.indices ?? idx?.count ?? p.count,g.drawRange.start+g.drawRange.count,r.start+r.count);
    for (let i = start; i < end; i++) indices.push(begin + (idx ? idx.getX(i) : i));
  }
}

/** Only the outline owns these buffers. Painted bodies, GLB skin buffers and donor
 * equipment remain in their owners' disposal trees. No fullscreen pass or readback. */
export class ActorContour {
  private hulls: Hull[] = [];
  private readonly bodies: { mesh: Mesh; order: number }[] = [];
  private material?: THREE.MeshBasicMaterial;
  private built?: ContourMode;
  constructor(private source: THREE.Object3D, private readonly parent: THREE.Object3D) {}

  setSource(source: THREE.Object3D) {
    if (source !== this.source) { this.dispose(); this.source = source; }
  }
  private build(mode: ContourMode, height: number) {
    const parts: Piece[] = [];
    this.source.updateWorldMatrix(true, true);
    this.source.traverse(node => {
      if (!solid(node)) return;
      const g = node.geometry, vertices = g.userData.contourRange?.vertices ?? g.getAttribute('position').count;
      if (!vertices || vertices > MAX_VERTICES) return;
      if (!g.boundingSphere) g.computeBoundingSphere();
      parts.push({mesh: node, vertices, size: g.boundingSphere!.radius * node.matrixWorld.getMaxScaleOnAxis()});
    });
    parts.sort((a,b) => b.size - a.size);
    const material = this.material = new THREE.MeshBasicMaterial({side: THREE.BackSide, depthWrite: false, vertexColors: true});
    const width = Math.min(.06, .014 + height*.009) * (mode === 'strong' ? 1.85 : 1);
    const selected: Piece[] = []; let vertices = 0;
    for (const part of parts) if (vertices + part.vertices <= MAX_VERTICES) { selected.push(part); vertices += part.vertices; }
    const rigid = selected.filter(p => !('isSkinnedMesh' in p.mesh));
    const groups = [...(rigid.length ? [rigid] : []), ...selected.filter(p => 'isSkinnedMesh' in p.mesh).map(p => [p])];
    groups.sort((a,b) => b[0].size - a[0].size);
    for (const group of groups.slice(0,MAX_HULLS)) {
      const geometry = new THREE.BufferGeometry(), pos: number[] = [], tone: number[] = [], idx: number[] = [];
      for (const p of group) {
        append(p,width,pos,tone,idx);
        this.bodies.push({mesh:p.mesh, order:p.mesh.renderOrder});
      }
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      geometry.setAttribute('color', new THREE.Uint8BufferAttribute(tone,3,true)); geometry.setIndex(idx);
      const first = group[0].mesh, mesh = new THREE.SkinnedMesh(geometry,material), hull: Hull = {mesh};
      if ('isSkinnedMesh' in first) {
        const original = first as THREE.SkinnedMesh;
        for (const key of ['skinIndex','skinWeight']) {
          const attr=original.geometry.getAttribute(key), count=group[0].vertices;
          if (count===attr.count) geometry.setAttribute(key,attr.clone());
          else {
            const data=key==='skinIndex'?new Uint16Array(count*4):new Float32Array(count*4);
            for(let i=0;i<count;i++)for(let j=0;j<4;j++)data[i*4+j]=attr.getComponent(i,j);
            geometry.setAttribute(key,new THREE.BufferAttribute(data,4));
          }
        }
        original.add(mesh); mesh.bindMode = original.bindMode; mesh.bind(original.skeleton, original.bindMatrix);
      } else {
        // Every rigid piece moves with its original joint, even on a 40-piece guard.
        // Express each vertex in that piece's local coordinates and use its world
        // matrix as the sole skin influence. This draws the entire model in one call.
        const boneIndex = new Uint16Array(pos.length/3*4), weight = new Float32Array(boneIndex.length);
        let vi = 0;
        const links = group.map(({mesh: node, vertices}, bone) => {
          for (let j = 0; j < vertices; j++, vi++) { boneIndex[vi*4] = bone; weight[vi*4] = 1; }
          return {node, bone: new THREE.Bone()};
        });
        geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(boneIndex,4));
        geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weight,4));
        hull.links = links;
        hull.skeleton = new THREE.Skeleton(links.map(l=>l.bone), links.map(()=>new THREE.Matrix4()));
        this.parent.add(mesh); mesh.bind(hull.skeleton, new THREE.Matrix4());
      }
      mesh.name = 'actor-silhouette'; mesh.frustumCulled = false; // admitted using the actor bounds
      mesh.renderOrder = .25; mesh.visible = false; this.hulls.push(hull);
    }
    this.built = mode;
  }
  show(mode: ContourMode, color: number, height: number, budget: number) {
    if (this.built !== mode) { this.dispose(); this.build(mode,height); }
    this.material!.color.setHex(color);
    // The world has written depth. Ink goes down next, then the original skin
    // paints over it, including open capes and armor with inward-facing panels.
    for (const {mesh,order} of this.bodies) mesh.renderOrder = Math.max(.5,order);
    let used = 0;
    for (const {mesh,links} of this.hulls) {
      mesh.visible = used < budget;
      if (!mesh.visible) continue;
      if (links) for (const {bone,node} of links) {
        let parent: THREE.Object3D | null = node;
        while (parent && parent.visible && parent !== this.source) parent = parent.parent;
        // Borrow the live matrix: donor poses (and offset source maps) finish
        // updating it immediately before the scene draw. Hidden gear collapses.
        bone.matrixWorld = parent === this.source && this.source.visible ? node.matrixWorld : hidden;
      }
      used++;
    }
    return used;
  }
  hide() {
    for (const h of this.hulls) h.mesh.visible = false;
    for (const {mesh,order} of this.bodies) mesh.renderOrder = order;
  }
  dispose() {
    this.hide();
    this.bodies.length = 0;
    for (const h of this.hulls) { h.mesh.removeFromParent(); h.mesh.geometry.dispose(); h.skeleton?.dispose(); }
    this.material?.dispose();
    this.material = undefined;
    this.built = undefined;
    this.hulls.length = 0;
  }
}
