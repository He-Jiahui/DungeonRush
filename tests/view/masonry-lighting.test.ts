import assert from 'node:assert/strict';
import test from 'node:test';
import {Mesh,MeshStandardMaterial,Raycaster,Vector3} from 'three';
import {buildLayout} from '../../src/run';
import {clearMasonryPath,wallBounce} from '../../src/view/scenes/masonry-bounce';
import {naveRoof,vaultInSight} from '../../src/view/scenes/nave-vault';
import {terraceContact} from '../../src/view/scenes/terrace-contact';
import {bakeTerraceVisibility} from '../../scripts/scene-bake/terrace-sky.mjs';
import {dawnTerrace,terraceSkyBounds} from '../../src/view/scenes/dawn.js';
import {MeshBuilder} from '../../src/view/scenes/vale-builder.js';
import {Disposer} from '../../src/view/util';

test('a warm lamp colours the floor beside the wall it hits, without bleeding through a partition',()=>{
  const cols=15,rows=9,tiles=new Uint8Array(cols*rows).fill(2);
  for(let z=1;z<rows-1;z++)for(let x=1;x<cols-1;x++)if(x!==7)tiles[z*cols+x]=1;
  const l={...buildLayout('dg.reliquary',7),cols,rows,tiles,origin:{x:0,z:0},cell:1,
    lights:[{pos:{x:5.8,z:4.4},height:3.4,radius:8,intensity:1.5,color:0xffffff}]};
  const f=wallBounce(l),rgb=(x:number,z:number)=>f.slice((z*cols+x)*3,(z*cols+x)*3+3);
  const [r,g,b]=rgb(6,4);assert.ok(r>g && g>b && r>.14);assert.ok(rgb(3,4)[0]<r);
  for(let z=1;z<rows-1;z++)for(let x=8;x<cols-1;x++)assert.deepEqual([...rgb(x,z)],[0,0,0]);
  assert.equal(clearMasonryPath(l,6.1,4.3,8.8,4.42),false);
  tiles[4*cols+7]=1;assert.equal(clearMasonryPath(l,6.1,4.3,8.8,4.42),true);
});

test('the nave admits light through a real collapse, with a solid neighbouring bay and headroom for the party',()=>{
  const g=naveRoof(),m=new MeshStandardMaterial(),roof=new Mesh(g,m),ray=new Raycaster();
  const hits=(x:number,z:number,y:number,dy:number)=>{ray.set(new Vector3(x,y,z),new Vector3(0,dy,0));return ray.intersectObject(roof,false);};
  assert.equal(hits(42.3,15.2,1,1).length,0);assert.ok(hits(36.43,16.23,1,1).length>0);
  assert.equal(hits(36.43,16.23,12,-1).length,0,'top-down cameras see through the back of the shell');
  const party={x:37,z:16};
  assert.equal(vaultInSight({x:32,y:3.6,z:16},party),false);
  assert.equal(vaultInSight({x:32,y:9.3,z:16},party),true);
  assert.equal(vaultInSight({x:80,y:10.7,z:16},{x:82,z:16}),false);
  g.computeBoundingBox();assert.ok(g.boundingBox!.min.y>4.8);assert.ok(g.index!.count/3<10000);
  g.dispose();m.dispose();
});

test('the terrace sky mask darkens an actual colonnade footing and leaves open paving and upper faces lit',()=>{
  const b=new MeshBuilder();dawnTerrace(b);const g=b.build(),d=new Disposer(),pixels=bakeTerraceVisibility(g),map=terraceContact(g,d);
  const {minX,minZ,step,width}=terraceSkyBounds;
  const at=(x:number,z:number)=>pixels[Math.floor((z-minZ)/step)*width+Math.floor((x-minX)/step)];
  assert.ok(at(-17.5,-11)+45<at(0,-7));assert.equal(pixels[0],255);assert.equal(map.channel,1);assert.equal(map.flipY,false);
  const uv=g.getAttribute('uv1'),p=g.getAttribute('position');for(let i=0;i<p.count;i++)if(p.getY(i)>2){
    assert.ok(uv.getX(i)<.01 && uv.getY(i)<.01);}
  d.dispose();g.dispose();
});
