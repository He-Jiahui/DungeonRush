// Bundle each original entry with its own Three revision and keep its asset directory beside it.
// The iframe uses srcdoc on both LAN and static hosting. Original file URLs resolve from the
// bundled entry module, so the host never needs a permissive base-uri or frame-ancestors policy.
import { build } from 'esbuild';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { flatGeometryPlugin } from '../reference-fx/flat-geometry.mjs';

const projects={
  'night-watch':'SoldierThirdPersonThreeJS','bending-yard':'AvatarCastingAbilitiesThreeJS',
  'rune-court':'HandCastAbilityThreeJS','ritual-circle':'VFXPlayground2Gen2ThreeJS',
};
const tools=resolve(process.argv[2]||'.cache/stage-r185/node_modules'),three=`${tools}/three`;
if(JSON.parse(await readFile(`${three}/package.json`)).version!=='0.185.1')throw Error('Expected three@0.185.1');
const paths=[],sources={};
const packed=new Map();
const guiFile=`${tools}/lil-gui/dist/lil-gui.esm.js`;
const gui=await readFile(guiFile,'utf8');
const font=gui.match(/data:application\/font-woff2[^,]*,([A-Za-z0-9+/=]+)/);
if(!font)throw Error('lil-gui font not found');
const fontBytes=Buffer.from(font[1],'base64'),fontName=createHash('sha256').update(fontBytes).digest('hex').slice(0,20)+'.woff2';
await mkdir('public/scenes/combat-apps/data',{recursive:true});
await writeFile('public/scenes/combat-apps/data/'+fontName,fontBytes);
paths.push('scenes/combat-apps/data/'+fontName);
for(const [id,project] of Object.entries(projects)) {
  const root=resolve('references',project),dir=`scenes/combat-apps/${id}`,out=`public/${dir}`;
  await mkdir(out,{recursive:true});
  const src=await readFile(`${root}/src/main.js`,'utf8'), html=await readFile(`${root}/index.html`,'utf8');
  const urls={},evidence={};
  async function scan(subdir=''){
    for(const entry of await readdir(`${root}/public/${subdir}`,{withFileTypes:true})){
      const name=subdir+entry.name;
      if(entry.isDirectory()){if(name!=='mediapipe')await scan(`${name}/`);continue;}
      if(!/\.(?:fbx|glb|hdr|jpg|jpeg|webp|png|mp3|ogg|wav)$/i.test(name))continue;
      let bytes=await readFile(`${root}/public/${name}`);
      if(bytes.length>=256000 && /\.(png|jpe?g)$/i.test(name))
        bytes=execFileSync(process.env.PYTHON||'python3',['scripts/scene-bake/combat-textures.py',name],{input:bytes});
      const hash=createHash('sha256').update(bytes).digest('hex');
      const ext=name.split('.').at(-1).toLowerCase(),target=`scenes/combat-apps/data/${hash.slice(0,20)}.${ext}`;
      if(!packed.has(target)){
        await mkdir(dirname('public/'+target),{recursive:true});await writeFile('public/'+target,bytes);
        packed.set(target,hash);paths.push(target);
      }
      urls[name]=`../data/${target.split('/').at(-1)}`;evidence[name]=hash;
    }
  }
  await scan();
  const normalized=(str)=>str.replaceAll('\r\n','\n');
  let template=normalized(html).replace(/<link\b[^>]*>/gis,'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gis,'');
  let css='';
  try{css=await readFile(`${root}/src/ui/styles.css`,'utf8');}catch{}
  template=template.replace('</head>',`<style>${css}</style><link rel="icon" href="data:,"></head>`);
  await writeFile(`${out}/stage.html`,template);
  // Resolve external actor clips, glTF dependencies and textures through the original loaders.
  const prelude=`const assetPaths=${JSON.stringify(urls)};
function localSourceAsset(value) {
  if(typeof value!=='string'||/^(data:|blob:)/.test(value))return value;
  let path;try{path=decodeURIComponent(new URL(value,document.baseURI).pathname);}catch{return value;}
  const directory=path.match(/(?:^|\\/)(models|animations|textures|hdri|contact)\\/(.*)$/);
  const name=directory?directory[1]+'/'+directory[2]:path.split('/').at(-1);
  return assetPaths[name]?new URL(assetPaths[name],import.meta.url).href:value;
}
const realFetch=window.fetch.bind(window);
window.fetch=(resource,init)=>{
  const old=resource instanceof Request?resource.url:String(resource),next=localSourceAsset(old);
  return realFetch(old===next?resource:resource instanceof Request?new Request(next,resource):next,init);
};
`;
  const before=src.indexOf('const canvas =');
  if(before<0||!src.includes('window.app = app;'))throw Error(`Unexpected main.js in ${project}`);
  const contents=`import {installArenaOutput} from 'dungeon-arena-output';\n`+src.slice(0,before)+src.slice(before)
    .replace('const app = new App(canvas);','const app = new App(canvas); app.start=()=>app.time.reset();')
    .replace('window.app = app;',`app.dungeonOutput=installArenaOutput(app); window.app = app; app.stop(); window.__stageReady = true;`)
    .replace(/console\.error\('\[boot\] failed to start', error\);/,`window.__stageError=String(error?.stack||error); console.error('[boot] failed to start',error);`);
  await build({stdin:{contents,resolveDir:`${root}/src`},bundle:true,format:'esm',target:'es2022',minify:true,
    alias:{three,'three/addons':`${three}/examples/jsm`,'three/webgpu':`${three}/build/three.webgpu.js`,'three/tsl':`${three}/build/three.tsl.js`,'lil-gui':`${tools}/lil-gui`,
      'dungeon-arena-output':resolve('scripts/scene-bake',id==='ritual-circle'?'arena-node-output.js':'arena-composer-output.js')},
    external:['@mediapipe/tasks-vision'],outfile:`${out}/entry.mjs`,
    plugins:[flatGeometryPlugin,{name:'resolve-source-dependencies',setup(b){
      if (id === 'ritual-circle') b.onLoad({filter:/[/\\]core[/\\]Renderer\.js$/},async({path})=>{
        const original=await readFile(path,'utf8'), selection="params.get('backend')";
        if (!original.includes(selection)) throw Error('Ritual renderer backend selection changed');
        return {loader:'js',contents:original.replace(selection,`document.documentElement.dataset.backend || ${selection}`)};
      });
      b.onLoad({filter:/lil-gui\.esm\.js$/},()=>({
        loader:'js',contents:gui.replace(font[0],`\${new URL('../data/${fontName}',import.meta.url).href}`),
      }));
      b.onLoad({filter:/[/\\]GLTFLoader\.js$/},async({path})=>({
        loader:'js',contents:(await readFile(path,'utf8')).replace("typeof createImageBitmap === 'undefined'","document.querySelector('meta[name=\"dungeonrush-lan\"]') || window.parent.document.querySelector('meta[name=\"dungeonrush-lan\"]') || typeof createImageBitmap === 'undefined'"),
      }));
      b.onLoad({filter:/[/\\]ui[/\\]contact\.js$/},async({path})=>({
        loader:'js',contents:(await readFile(path,'utf8')).replace(/src="\.\/contact\/([^"]+)"/g,(_,name)=>`src="\${window.localSourceAsset('./contact/${name}')}"`),
      }));
      b.onLoad({filter:/three\.core\.js$/},async({path})=>{
        const original=await readFile(path,'utf8');
        const pattern=/this\.resolveURL = function \( url \) \{/;
        if(!pattern.test(original))throw Error('Source loading manager changed');
        return {contents:original.replace(pattern,`this.resolveURL = function ( url ) { url=window.localSourceAsset?window.localSourceAsset(url):url;`),loader:'js'};
      });
    }}],banner:{js:'// Source revision pinned by assets/combat-stages/apps.json.'}});
  // The resolver used inside three is initialized before original boot reaches any file.
  // Esbuild minifies symbol names, so expose the mapping through a tiny independent loader.
  await writeFile(`${out}/resolve.mjs`,prelude.replace('const realFetch=window.fetch.bind(window);','window.localSourceAsset=localSourceAsset;\nconst realFetch=window.fetch.bind(window);')+'\nawait import("./entry.mjs");\n');
  paths.push(`${dir}/entry.mjs`,`${dir}/resolve.mjs`,`${dir}/stage.html`);
  sources[id]={project,main:createHash('sha256').update(src).digest('hex'),assets:evidence};
}
await writeFile('assets/combat-stages/app-files.json',JSON.stringify(paths.sort(),null,2)+'\n');
await writeFile('assets/combat-stages/apps.json',JSON.stringify(sources,null,2)+'\n');
