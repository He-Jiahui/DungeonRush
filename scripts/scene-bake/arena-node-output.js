import { sceneOutput } from '../../src/view/webgpu/scene-output';

export function installArenaOutput(app) {
  const post = app.post;
  const authoredRender = post.render;
  const graphics = {};
  const output = sceneOutput(post.pipeline, post.scenePass.getTextureNode('output'), graphics);
  post.render = function (...args) {
    output.update();
    if (graphics.postEffects !== false) return authoredRender.apply(post,args);
    post.pipeline.render();
    post.gl.setRenderTarget(null);
  };
  return {
    setGraphics(options) { Object.assign(graphics,options); },
    dispose() { post.render=authoredRender;output.dispose(); },
  };
}
