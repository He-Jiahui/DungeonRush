import { renderOutput } from 'three/tsl';
import { fxaa } from 'three/addons/tsl/display/FXAANode.js';

// Keep the scene pass in both graphs: its update also submits combat into the HDR target.
// Only build an intermediate display texture when the user requests screen-space AA.
export function sceneOutput(pipeline, sceneColor, graphics) {
  const authored = pipeline.outputNode;
  const authoredTransform = pipeline.outputColorTransform;
  let previous, filter, ownedInput;
  function releaseFilter() {
    if (!filter) return;
    ownedInput?.renderTarget.dispose();
    ownedInput?.dispose();
    ownedInput = undefined;
    filter.dispose();
    filter = undefined;
  }
  return {
    update() {
      const basic = graphics.postEffects === false;
      const smooth = graphics.edgeAA === 'fxaa';
      const mode = Number(basic) + 2 * Number(smooth);
      if (mode === previous) return;
      previous = mode;
      releaseFilter();
      const color = basic ? sceneColor : authored;
      const transform = basic || authoredTransform;
      if (smooth) {
        const renderer = pipeline.renderer;
        // Three's FXAA compares luminance in display space.
        const display = transform ? renderOutput(color, renderer.toneMapping, renderer.outputColorSpace) : color;
        filter = fxaa(display);
        if (filter.textureNode !== display && filter.textureNode.isRTTNode) ownedInput = filter.textureNode;
      }
      pipeline.outputNode = filter ?? color;
      pipeline.outputColorTransform = transform && !smooth;
      pipeline.needsUpdate = true;
    },
    dispose: releaseFilter,
  };
}
