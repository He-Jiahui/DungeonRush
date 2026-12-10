type RasterState = { scissorBox:Int32Array; clear:Float32Array; bounds:Int32Array; scissor:boolean;
  source:WebGLFramebuffer|null; previousRead:WebGLFramebuffer|null };

function readRaster(gl:WebGL2RenderingContext):RasterState {
  return {scissorBox:gl.getParameter(gl.SCISSOR_BOX),clear:gl.getParameter(gl.COLOR_CLEAR_VALUE),
    bounds:gl.getParameter(gl.VIEWPORT),scissor:gl.isEnabled(gl.SCISSOR_TEST),
    source:gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),previousRead:gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)};
}

const tracked = new WeakMap<WebGL2RenderingContext,()=>RasterState>();

/** The game owns this context. Observe both renderers' writes before sharing it with donor code. */
export function trackHostRaster(gl:WebGL2RenderingContext,canvas:HTMLCanvasElement) {
  const {clearColor,scissor,viewport,enable,disable,bindFramebuffer,deleteFramebuffer}=gl;
  let state:RasterState|undefined;
  let width=-1,height=-1;
  const invalidate=()=>{state=undefined;};
  const read=()=>{
    if(!state || width!==gl.drawingBufferWidth || height!==gl.drawingBufferHeight){
      state=readRaster(gl);
      width=gl.drawingBufferWidth;height=gl.drawingBufferHeight;
    }
    // resetState and the source pass write both registers during this draw.
    return state;
  };
  const setScissor:typeof scissor=(x,y,w,h)=>{
    scissor.call(gl,x,y,w,h);
    if(state && (w|0)>=0 && (h|0)>=0){
      const box=state.scissorBox;
      box[0]=x;box[1]=y;box[2]=w;box[3]=h;
    }
  };
  const setClear:typeof clearColor=(r,g,b,a)=>{
    clearColor.call(gl,r,g,b,a);
    if(state){
      const color=state.clear;
      color[0]=r;color[1]=g;color[2]=b;color[3]=a;
    }
  };
  gl.scissor=setScissor;
  gl.clearColor=setClear;
  const setViewport:typeof viewport=(x,y,w,h)=>{
    viewport.call(gl,x,y,w,h);
    if(state && w>=0 && h>=0)state.bounds.set([x,y,w,h]);
  };
  const setEnable:typeof enable=cap=>{enable.call(gl,cap);if(state && cap===gl.SCISSOR_TEST)state.scissor=true;};
  const setDisable:typeof disable=cap=>{disable.call(gl,cap);if(state && cap===gl.SCISSOR_TEST)state.scissor=false;};
  const bind:typeof bindFramebuffer=(target,fb)=>{
    bindFramebuffer.call(gl,target,fb);
    if(!state)return;
    if(target===gl.FRAMEBUFFER || target===gl.DRAW_FRAMEBUFFER)state.source=fb;
    if(target===gl.FRAMEBUFFER || target===gl.READ_FRAMEBUFFER)state.previousRead=fb;
  };
  const drop:typeof deleteFramebuffer=fb=>{
    deleteFramebuffer.call(gl,fb);
    if(state?.source===fb)state.source=null;
    if(state?.previousRead===fb)state.previousRead=null;
  };
  gl.viewport=setViewport;gl.enable=setEnable;gl.disable=setDisable;
  gl.bindFramebuffer=bind;gl.deleteFramebuffer=drop;
  tracked.set(gl,read);
  canvas.addEventListener('webglcontextrestored',invalidate);
  return ()=>{
    canvas.removeEventListener('webglcontextrestored',invalidate);
    tracked.delete(gl);
    if(gl.scissor===setScissor)gl.scissor=scissor;
    if(gl.clearColor===setClear)gl.clearColor=clearColor;
    if(gl.viewport===setViewport)gl.viewport=viewport;
    if(gl.enable===setEnable)gl.enable=enable;
    if(gl.disable===setDisable)gl.disable=disable;
    if(gl.bindFramebuffer===bind)gl.bindFramebuffer=bindFramebuffer;
    if(gl.deleteFramebuffer===drop)gl.deleteFramebuffer=deleteFramebuffer;
  };
}

export function hostRasterSnapshot(gl:WebGL2RenderingContext) {
  const state=tracked.get(gl)?.();
  return state ? {...state,bounds:state.bounds.slice(),scissorBox:state.scissorBox.slice(),clear:state.clear.slice()} : readRaster(gl);
}

export function rasterParameter(gl:WebGL2RenderingContext, parameter:number) {
  const state=tracked.get(gl)?.();
  if(state && parameter===gl.VIEWPORT)return state.bounds.slice();
  if(state && parameter===gl.SCISSOR_BOX)return state.scissorBox.slice();
  return gl.getParameter(parameter);
}
