import {UnsignedByteType, Vector2} from 'three';
import {FXAAShader} from 'three/addons/shaders/FXAAShader.js';
import {FullscreenPass, makeTarget} from '../../references/unsung-vale/src/engine/fullscreen.js';
import {PRESETS, applySettings} from '../../references/unsung-vale/src/game/settings.js';

export function installValeGraphics(settings, pipe, cover, gloss) {
  const game={rig:{},input:{}};
  let active, filter, display;
  function setGraphics(options) {
    if (!options) {
      applySettings(settings,{pipe,game,cover,gloss});
      return;
    }
    if (active && Object.keys(options).every(key=>options[key]===active[key])) return;
    const preset=PRESETS[options.quality];
    Object.assign(settings.values,preset,{
      preset:options.quality, shadows:options.shadows,
      volumetrics:options.postEffects && preset.volumetrics,
      reflections:options.postEffects && preset.reflections,
    });
    applySettings(settings,{pipe,game,cover,gloss});
    // A disabled atlas has never been bound as a render target on a cold low-tier entry.
    // Three supplies a valid comparison depth texture for null sampler2DShadow uniforms.
    const shadows=pipe.shadows;
    shadows.uniforms.uShadowCsm.value=shadows.enabled?shadows.csm.depthTexture:null;
    shadows.uniforms.uShadowStatic.value=shadows.enabled?shadows.static.depthTexture:null;
    pipe.cinematic=options.postEffects;
    pipe.ao.enabled=options.postEffects;
    pipe.taa.enabled=options.postEffects && options.edgeAA==='auto';
    pipe.taa.reset=true;
    if (options.edgeAA!=='fxaa' && display) {
      display.dispose();
      display=undefined;
    }
    active=options;
  }
  pipe.present=()=>{
    const renderer=pipe.renderer;
    if (active?.edgeAA!=='fxaa') {
      pipe.tonemap.render(renderer,null);
      return;
    }
    filter??=new FullscreenPass({
      fragment:FXAAShader.fragmentShader.replace('varying vec2 vUv;','').replace('gl_FragColor','outColor'),
      uniforms:{tDiffuse:{value:null},resolution:{value:new Vector2()}},
    });
    display??=makeTarget(pipe.displayW,pipe.displayH,{type:UnsignedByteType});
    display.setSize(pipe.displayW,pipe.displayH);
    pipe.tonemap.render(renderer,display);
    filter.uniforms.tDiffuse.value=display.texture;
    filter.uniforms.resolution.value.set(1/display.width,1/display.height);
    filter.render(renderer,null);
  };
  return {setGraphics,dispose(){filter?.dispose();display?.dispose();}};
}
