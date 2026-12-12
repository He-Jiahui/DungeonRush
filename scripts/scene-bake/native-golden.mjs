import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import ts from 'typescript';

// The train factory makes the engine, cab, tender, coaches and interior in one
// synchronous turn. Yield only between top-level initializers, never inside
// the geometry loops or the per-frame update methods returned by the factory.
export function splitTrainBuild(source){
  const file=ts.createSourceFile('train.js',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
  const create=file.statements.find(s=>ts.isFunctionDeclaration(s) && s.name?.text==='create');
  if(!create?.body || !create.modifiers?.some(m=>m.kind===ts.SyntaxKind.AsyncKeyword))
    throw Error('Unexpected Golden Line train factory');
  const steps=create.body.statements.filter(s=>ts.isVariableStatement(s) &&
    s.declarationList.declarations.some(d=>d.initializer && ts.isCallExpression(d.initializer)));
  for(const step of steps.reverse()){
    const i=step.getStart(file);
    source=source.slice(0,i)+'await new Promise(resolve=>setTimeout(resolve,16));\n  '+source.slice(i);
  }
  return source;
}

// Keep the train, weather, streaming and camera simulation from the published source.
// DungeonRush supplies the renderer, frame clock and UI.
export const nativeGoldenPlugin={
  name:'native-golden-line',
  setup(api){
    const root=resolve('references/golden-line/src');
    api.onResolve({filter:/^golden-ride$/},()=>({path:root+'/main.js',namespace:'golden-ride'}));
    api.onResolve({filter:/^@mod\//},({path})=>({path:resolve(root,path.slice(5),'index.js')}));
    api.onResolve({filter:/chunk-worker\.js\?worker&inline$/},()=>({path:'terrain',namespace:'golden-worker'}));
    api.onLoad({filter:/.*/,namespace:'golden-worker'},()=>({contents:`export default class extends Worker {
      constructor(){super(new URL('hd/golden-line/terrain-worker.js',document.baseURI));}
    }`}));
    api.onLoad({filter:/.*/,namespace:'golden-ride'},async({path})=>{
      const main=(await readFile(path,'utf8')).replaceAll('\r\n','\n');
      function section(start,end){
        const i=main.indexOf(start),j=main.indexOf(end,i+start.length);
        if(i<0||j<0)throw Error('Unknown Golden Line source section '+start);
        return main.slice(i,j);
      }
      return {resolveDir:root,contents:
        section("import * as THREE",'const loader =').replace("import { create as createAudio } from '@mod/audio';",'')+
        `export async function createRide(renderer,signal,own,overlay){
        const loader={stage:async()=>{
          await new Promise(resolve=>setTimeout(resolve,16));
          signal.throwIfAborted();
        }};
        const canvas=renderer.domElement, started=performance.now();
        `+section('  const scene = new THREE.Scene();','  function resize()')+
        `own({scene});\n`+
        section('  const textures = createNoiseTextures();','  // ---------------------------------------------------------------- main loop')
          .replace("['effects', createEffects], ['audio', createAudio]","['effects', createEffects]")
          .replace("addEventListener('resize', () => { resize(); lighting.cameraChanged(); });",`
            own({textures,atmosphere,lighting,post});
            const pass=post.scenePass, draw=pass.updateBefore.bind(pass);
            let playing=false;
            pass.updateBefore=frame=>{draw(frame);if(playing)overlay(pass.renderTarget,camera);};
          `)
          .replace('streamer.onChunk(terrain);','streamer.onChunk(terrain);own({streamer});')
          .replace('while (!streamer.isReady(z, behind, ahead)) {','while (!streamer.isReady(z, behind, ahead)) { signal.throwIfAborted();')
          // The live game already owns the canvas. Link the pass without
          // drawing the two cinematic frames or forcing hidden scenery on.
          .replace('await warmUp();','await post.scenePass.compileAsync(renderer);signal.throwIfAborted();')
          .replace(section('    return new Promise((resolve, reject) => renderer.setAnimationLoop','  /** Compile and draw'),
            '    return nextFrame().then(()=>{signal.throwIfAborted();render();});\n  }\n')
        +`signal.throwIfAborted();
        playing=true;
        return {renderer,scene,camera,world,cameraman,streamer,lighting,tod,
          dungeon:{state,step,resetShot:()=>cameraman.compose(camContext(),'drone',OPENING),
            render(){const f=renderer._nodes.nodeFrame,clock=f.time,delta=f.deltaTime;
              try{f.time=state.time;f.deltaTime=frame.dt;render();}
              finally{f.time=clock;f.deltaTime=delta;}
            }
          }
        };
      }`};
    });
    api.onLoad({filter:/golden-line[/\\]src[/\\]train[/\\]index\.js$/},async({path})=>({
      contents:splitTrainBuild(await readFile(path,'utf8')),loader:'js',
    }));
    api.onLoad({filter:/golden-line[/\\]src[/\\]water[/\\]index\.js$/},async({path})=>{
      // The standalone r187 player inherits Object3D.dispose. Our r185 water meshes
      // only own their geometry, which the segment already disposes separately.
      const source=await readFile(path,'utf8');
      const call='.mesh.dispose()';
      if(source.split(call).length!==2)throw Error('Unexpected Golden Line water segment cleanup');
      return {contents:source.replace(call,'.mesh.dispose?.()'),loader:'js'};
    });
    api.onLoad({filter:/golden-line[/\\]src[/\\]render[/\\]atmosphere\.js$/},async({path})=>({
      contents:(await readFile(path,'utf8')).replace('    refreshEnvironment,','    refreshEnvironment, dispose(){envTarget?.dispose();pmrem.dispose();},'),loader:'js',
    }));
    api.onLoad({filter:/golden-line[/\\]src[/\\]structures[/\\]materials\.js$/},async({path})=>{
      // r185 infers the type of a cached SelectNode from its branches. The WGSL array layer must be integral.
      const source=await readFile(path,'utf8');
      return {contents:source.replace(
        'int(select(deck.or(pitched).or(rubble), float(SURF.BALLAST), select(dressed.or(coping), float(SURF.PAVING), float(SURF.ASHLAR))))',
        'select(deck.or(pitched).or(rubble), int(SURF.BALLAST), select(dressed.or(coping), int(SURF.PAVING), int(SURF.ASHLAR)))'),loader:'js'};
    });
    api.onLoad({filter:/[/\\]addons[/\\]csm[/\\]CSMShadowNode\.js$|[/\\]jsm[/\\]csm[/\\]CSMShadowNode\.js$/},async({path})=>{
      const source=await readFile(path,'utf8');
      // Use the source ride's r187 update order: position each sun and target
      // before rendering its shadow map for this camera.
      return {contents:source.replace('renderGroup, positionView, shadow','renderGroup, normalView, positionView, shadow')
        // r185 otherwise initializes the view normal only in the nearest cascade's If.
        // The other cascades and the subsequent blade lighting read the same variable.
        .replaceAll('this.setupShadowPosition( builder );','normalView.toVar().toStack();\n\t\t\tthis.setupShadowPosition( builder );')
        .replace('\tsetup( builder ) {',
        '\tbuild( builder ) { builder.addSequentialNode( this ); return super.build( builder ); }\n\n\tsetup( builder ) {')
        .replace('lwLight.target.position.add( _lightDirection );',
          'lwLight.target.position.add( _lightDirection );\n\t\t\tlwLight.updateMatrixWorld();\n\t\t\tlwLight.target.updateMatrixWorld();'),loader:'js'};
    });
  }
};
