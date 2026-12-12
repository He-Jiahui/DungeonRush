import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry, Float32BufferAttribute, Frustum, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, Vector3, type Material, type WebGLRenderer} from 'three';
import {Disposer} from '../../src/view/util';
import {addTerrainTiles} from '../../src/view/scenes/terrain-tiles';
import {valeMeadow} from '../../src/view/scenes/vale-meadow';
import {valeSurface} from '../../src/view/scenes/vale';
import {MeshStandardNodeMaterial} from 'three/webgpu';
import {sealedSurface} from '../../src/view/scenes/sealed';
import {combatMaterial} from '../../src/view/webgpu/combat-materials.js';
import {buildLayout} from '../../src/run';

test('Reliquary walls, paving and fittings bind their authored material layers on WebGPU', () => {
  const owner = new Disposer(), layout = buildLayout('dg.reliquary', 242);
  const wall = sealedSurface(layout, owner, true)!;
  const floor = sealedSurface(layout, owner, false)!;
  const fittings = valeSurface(owner, 'architecture', true);
  const wallPaint = wall.userData.valeInterior;
  assert.equal(wallPaint.layer, 0);
  assert.equal(floor.userData.valeInterior.layer, 4);
  assert.equal(fittings.userData.valeInterior.layer, 'architecture');
  for (const mat of [wall, floor, fittings]) {
    const paint = mat.userData.valeInterior;
    assert.equal(paint.pigment, wallPaint.pigment);
    assert.equal(paint.relief, wallPaint.relief);
    assert.equal(paint.wet, true);
    assert.equal(!!paint.axisAligned, mat !== fittings);
    const native = combatMaterial(mat, new Mesh());
    assert.ok(native instanceof MeshStandardNodeMaterial);
    assert.ok(native.colorNode && native.normalNode && native.roughnessNode);
    assert.equal(!!native.emissiveNode, mat === fittings);
    native.dispose();
  }
  owner.dispose();
});

test('Crags grass and both flower species keep the visible tile instances after camera turns', () => {
  const original = new Group(), native = new Group(), owner = new Disposer();
  const layout = buildLayout('dg.crags', 242);
  const height = (x:number,z:number) => .2*x-.05*z;
  for (const root of [original, native]) {
    valeMeadow(layout, root, owner, height, {value:0}, root === native);
    root.position.set(-4, 1, 2);
    root.updateMatrixWorld(true);
  }
  const camera = new PerspectiveCamera(52, 1.6, .1, 90), frustum = new Frustum();
  const batches = native.children as InstancedMesh<BufferGeometry,Material>[];
  assert.equal(batches.length, 3);
  const draws = new Set<string>();
  for (const [x,z,dx,dz] of [[28,30,1,1],[28,30,-1,1],[95,70,-1,-1]]) {
    camera.position.set(x,height(x,z)+3,z);
    camera.lookAt(x+dx,camera.position.y-.08,z+dz);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for (const mesh of batches) {
      mesh.onBeforeRender({} as WebGLRenderer,new Scene(),camera,mesh.geometry,mesh.material,native);
      let count=0;
      for (const tile of original.children as InstancedMesh[]) {
        if (tile.name!==mesh.name || !frustum.intersectsObject(tile)) continue;
        assert.deepEqual(mesh.instanceMatrix.array.subarray(count*16,(count+tile.count)*16),tile.instanceMatrix.array);
        count+=tile.count;
      }
      assert.equal(mesh.count,count);
      if (count>0) draws.add(mesh.name);
    }
  }
  assert.equal(draws.size,3);
  owner.dispose();
});

test('uneven terrain tiles cover every source triangle once and bound their shared edge vertices',()=>{
  const columns=52,rows=57,positions=[],indices=[];
  for(let x=0;x<columns;x++)for(let z=0;z<rows;z++){
    positions.push(x,z%7===0?12:Math.sin(x*.2),z);
    const i=x*rows+z;
    if(x<columns-1 && z<rows-1)indices.push(i,i+1,i+rows,i+1,i+rows+1,i+rows);
  }
  const grid=new BufferGeometry(),root=new Group(),resources=new Disposer();
  grid.setAttribute('position',new Float32BufferAttribute(positions,3));grid.setIndex(indices);grid.computeVertexNormals();
  const material=resources.add(new MeshStandardMaterial());
  addTerrainTiles(root,resources,grid,rows,material,'ground',true);
  assert.equal(root.children.length,4);
  const triangles:string[]=[],point=new Vector3();
  for(const child of root.children){
    const mesh=child as Mesh;
    assert.equal(mesh.material,material);
    assert.ok(mesh.castShadow && mesh.receiveShadow);
    const geom=mesh.geometry,index=geom.getIndex()!;
    const eye=geom.boundingBox!.getCenter(new Vector3());
    const near=mesh.userData.earthTile(eye) as BufferGeometry;
    assert.equal(near.index!.count,index.count*3);
    assert.equal(mesh.userData.earthTile(eye),near);
    assert.equal(mesh.userData.earthTile(eye.clone().addScalar(200)),geom);
    for(let i=0;i<index.count;i+=3){
      for(let j=0;j<3;j++){
        const corner=near.index!.getX(i*3+3*j);
        assert.equal(near.attributes.earthRelief.getX(corner),0);
        assert.equal(near.attributes.position.getY(corner),geom.attributes.position.getY(index.getX(i+j)));
      }
      assert.equal(near.attributes.earthRelief.getX(near.index!.getX(i*3+2)),1);
    }
    assert.equal(geom.attributes.position,grid.attributes.position);
    assert.equal(geom.attributes.normal,grid.attributes.normal);
    for(let i=0;i<index.count;i+=3){
      const face=[index.getX(i),index.getX(i+1),index.getX(i+2)];
      triangles.push(face.join(','));
      for(const v of face){
        point.fromBufferAttribute(geom.attributes.position,v);
        assert.ok(geom.boundingBox!.containsPoint(point));
        assert.ok(geom.boundingSphere!.distanceToPoint(point)<1e-5);
      }
    }
  }
  const expected=[];
  for(let i=0;i<indices.length;i+=3)expected.push(indices.slice(i,i+3).join(','));
  assert.deepEqual(triangles.sort(),expected.sort());
  resources.dispose();
});
