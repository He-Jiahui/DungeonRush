// Render the same rest meshes and equipment used in combat for the Sortie class card.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const atlas=(await readFile('public/actors/character-paint.webp')).toString('base64');
const audit=process.argv.includes('--roster');
const result = await build({ stdin: { resolveDir: process.cwd(), contents: `
  import * as T from 'three';
  import { installContent } from './src/content';
  import { allClasses, allEnemies } from './src/core/registry';
  import { RigLibrary } from './src/view/rig';
  import { applyPaintedSurface } from './src/art/paintedSurface';
  installContent();
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true});
  renderer.setSize(240,300);
  const scene = new T.Scene(), rigs = new RigLibrary();
  const material = new T.MeshStandardMaterial({vertexColors:true, roughness:.78, metalness:.025});
  material.onBeforeCompile=applyPaintedSurface;
  scene.add(new T.HemisphereLight(0xfff1d4,0x899ab2,1.9));
  const key = new T.DirectionalLight(0xffe7ce,2.2);
  key.position.set(-2,4,3);
  scene.add(key);
  window.previews = (async()=>{
    const paint=await new T.TextureLoader().loadAsync('data:image/webp;base64,${atlas}');
    paint.colorSpace=T.SRGBColorSpace;material.map=paint;
    const camera = new T.OrthographicCamera(-1,1,1.25,-1.25,.01,100);
    camera.position.set(1.1,.3,3.2).normalize().multiplyScalar(18);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    const heroFrame = new T.Box3();
    const point = new T.Vector3();
    const portraits = [...allClasses(),...(${audit}?allEnemies():[])].map(cls=>{
      const rig = rigs.get(cls.visual, cls.id??'', cls.key);
      const mesh = new T.Mesh(rig.body,material);
      mesh.scale.setScalar(cls.visual.scale ?? 1);
      const bounds = new T.Box3();
      const vertices = rig.body.getAttribute('position');
      for(let i=0;i<vertices.count;i++) {
        point.fromBufferAttribute(vertices,i).multiplyScalar(mesh.scale.x).applyMatrix4(camera.matrixWorldInverse);
        bounds.expandByPoint(point);
      }
      if(cls.key) heroFrame.union(bounds);
      return {cls,mesh,bounds};
    });
    const previews=portraits.map(({cls,mesh,bounds})=>{
      // The shared hero frame preserves relative stature and the ground line while including weapons.
      const box = cls.key ? heroFrame : bounds;
      const x = cls.key ? 0 : (box.min.x+box.max.x)/2;
      const y = (box.min.y+box.max.y)/2;
      const width = Math.max(box.max.x-x,x-box.min.x,(box.max.y-box.min.y)*.4)/.93;
      camera.left=x-width; camera.right=x+width;
      camera.top=y+1.25*width; camera.bottom=y-1.25*width;
      camera.updateProjectionMatrix();
      scene.add(mesh); renderer.render(scene,camera); mesh.removeFromParent();
      return [cls.key??cls.id,renderer.domElement.toDataURL('image/webp',.94).split(',')[1]];
    });
  rigs.dispose();paint.dispose();material.dispose();renderer.dispose();return previews;})();
` }, bundle:true, write:false, format:'iife' });
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await chromium.launch({ executablePath:process.env.DR_BROWSER || (existsSync(edge)?edge:undefined),
  headless:true, args:['--enable-unsafe-swiftshader'] });
try {
  const page=await browser.newPage();
  page.on('pageerror',e=>console.error(e));
  await page.addScriptTag({content:result.outputFiles[0].text});
  const previews = await page.evaluate(()=>window.previews);
  await mkdir('public/classes',{recursive:true});
  if(audit)await mkdir('.cache/actor-sources/portraits',{recursive:true});
  for(const [id,data] of previews){
    if(!id.includes('.'))await writeFile(`public/classes/${id}.webp`,Buffer.from(data,'base64'));
    if(audit)await writeFile(`.cache/actor-sources/portraits/${id}.webp`,Buffer.from(data,'base64'));
  }
  console.log(`${previews.length} class models rendered`);
} finally { await browser.close(); }
