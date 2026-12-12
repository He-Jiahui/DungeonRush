import { SunShafts } from '../lighting-t840u/sunShafts';
import { shaftBudget } from '../lighting-t840u/shaftBudget';
import { sceneOutput } from './scene-output';

// Each choice keeps its own display-space AA target. An incoming warning can switch
// back to the ordinary bloom graph without running the march or reallocating FXAA.
export function dungeonOutput(pipeline, beauty, depth, glow, graphics) {
  const renderer=pipeline.renderer, transform=pipeline.outputColorTransform;
  function choice(authored) {
    const state={renderer,outputNode:authored,outputColorTransform:transform};
    const selector=sceneOutput(state,beauty,graphics);
    return {apply(){
      selector.update();
      if(pipeline.outputNode===state.outputNode && pipeline.outputColorTransform===state.outputColorTransform)return;
      pipeline.outputNode=state.outputNode;
      pipeline.outputColorTransform=state.outputColorTransform;
      pipeline.needsUpdate=true;
    },dispose:selector.dispose};
  }
  const ordinary=choice(pipeline.outputNode);
  let shafts, colour, lit;
  function release(){lit?.dispose();lit=colour=undefined;shafts?.dispose();shafts=undefined;}
  return {
    update(sun,camera,frame){
      if(shafts && (sun!==shafts.sun || camera!==shafts.camera))release();
      if(sun && shaftBudget(frame)){
        shafts??=new SunShafts(beauty,depth,camera,sun);
        const next=shafts.select(renderer,frame);
        if(next!==beauty){
          if(next!==colour){lit?.dispose();colour=next;lit=choice(next.add(glow));}
          lit.apply();return;
        }
      }
      ordinary.apply();
    },
    dispose(){release();ordinary.dispose();},
  };
}
