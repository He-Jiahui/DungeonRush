import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

export function installArenaOutput(app) {
  const post = app.post;
  const authoredRender = post.render;
  let cinematic = true;
  let edgePass;

  post.render = function (...args) {
    if (cinematic) return authoredRender.apply(post, args);
    if (!edgePass?.enabled) {
      post.gl.setRenderTarget(null);
      post.gl.render(app.scene, app.camera);
      return;
    }
    // OutputPass converts HDR to display space before FXAA measures edge contrast.
    const skipped = post.composer.passes.filter(pass =>
      pass.enabled && pass !== post.renderPass && pass !== post.outputPass && pass !== edgePass);
    for (const pass of skipped) pass.enabled = false;
    try { post.composer.render(); }
    finally {
      for (const pass of skipped) pass.enabled = true;
      post.gl.setRenderTarget(null);
    }
  };
  return {
    setGraphics({postEffects,edgeAA}) {
      cinematic = postEffects;
      if (edgeAA === 'fxaa' && !edgePass) {
        edgePass = new ShaderPass(FXAAShader);
        edgePass.setSize = (w,h) => edgePass.uniforms.resolution.value.set(1/w,1/h);
        post.composer.addPass(edgePass);
      }
      if (edgePass) edgePass.enabled = edgeAA === 'fxaa';
    },
    dispose() {
      post.render = authoredRender;
      if (edgePass) {
        post.composer.removePass(edgePass);
        edgePass.dispose();
      }
    },
  };
}
