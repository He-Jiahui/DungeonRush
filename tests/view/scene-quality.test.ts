import assert from 'node:assert/strict';
import test from 'node:test';
import {BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshStandardMaterial} from 'three';
import {buildLayout} from '../../src/run';
import {cragsWay,CRAGS_LAKE_Y} from '../../src/view/scenes/crags-way';
import {groundOf} from '../../src/view/ground';
import {masonryInlays,wearMasonry} from '../../src/view/scenes/masonry-floor';
import {wardTrailDistance,wardTuft} from '../../src/view/scenes/ward-turf';
import {Disposer} from '../../src/view/util';

test('the Crags path follows the switchbacks, clears the paved bridge, and wets only the pool apron or shoreline',()=>{
  for(const seed of [7,32]){
    const layout=buildLayout('dg.crags',seed), mask=cragsWay(layout), floor=groundOf(layout);
    for(const [x,z] of [[50,36],[108,52],[109,61],[61,81],[27,104]])assert.ok(mask.trail(x,z)>.97);
    assert.equal(mask.trail(61,68),0,'do not paint a shortcut up the retaining lip');
    assert.ok([82,83,84,85].some(z=>mask.trail(61,z)>.05 && mask.trail(61,z)<.95));
    assert.equal(mask.paving(184,125),1);assert.equal(mask.paving(61,81),0);
    const pool=layout.props.find(p=>p.kind==='fountain')!;
    const {x,z}=pool.pos,y=floor(x,z);
    assert.ok(mask.moisture(x,y,z)>.99);assert.equal(mask.moisture(x,y+12,z),0);
    assert.equal(mask.moisture(60,CRAGS_LAKE_Y+.1,14),1);assert.equal(mask.moisture(60,y,81),0);
  }
});

test('inlaid hall details follow walkable masonry and stay below friendly and hostile warning planes',()=>{
  for(const id of ['dg.emberfall','dg.reliquary']){
    const layout=buildLayout(id,7),root=new Group(),owner=new Disposer();masonryInlays(layout,root,owner);
    assert.equal(root.children.length,1);const mesh=root.children[0] as Mesh;
    const p=mesh.geometry.getAttribute('position'),s=layout.cell;
    for(let i=0;i<p.count;i++){
      const x=Math.floor((p.getX(i)-layout.origin.x)/s), z=Math.floor((p.getZ(i)-layout.origin.z)/s);
      assert.equal(layout.tiles[z*layout.cols+x],1);assert.ok(p.getY(i)>0 && p.getY(i)<.025);
    }
    assert.equal(mesh.castShadow,false);owner.dispose();
  }
});

test('floor patina is continuous at shared corners and leaves the haul lane lighter than its sheltered edge',()=>{
  const layout=buildLayout('dg.emberfall',7),g=new BufferGeometry(),mat=new MeshStandardMaterial();
  g.setAttribute('position',new Float32BufferAttribute([24,0,34,28,0,34,24,0,34],3));g.setAttribute('color',new Float32BufferAttribute(new Float32Array(9),3));
  wearMasonry(layout,g,mat);const rgb=g.getAttribute('color');assert.equal(mat.vertexColors,true);
  for(const get of ['getX','getY','getZ'] as const)assert.equal(rgb[get](0),rgb[get](2));
  assert.ok(rgb.getY(1)-rgb.getY(0)>.12);g.dispose();mat.dispose();
});

test('Wardring footways pass through the gates and splayed turf keeps the existing triangle budget',()=>{
  for(const [x,z] of [[105,74],[44,136],[128,38]])assert.ok(wardTrailDistance(x,z)<1.3);
  assert.ok(wardTrailDistance(115,85)>8);const g=wardTuft();assert.equal(g.index!.count/3,10);g.dispose();
});
