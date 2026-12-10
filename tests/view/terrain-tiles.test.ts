import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Vector3} from 'three';
import {Disposer} from '../../src/view/util';
import {addTerrainTiles} from '../../src/view/scenes/terrain-tiles';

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
