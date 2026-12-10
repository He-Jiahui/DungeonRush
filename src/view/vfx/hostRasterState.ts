type RasterState = { scissorBox:Int32Array; clear:Float32Array };

function readRaster(gl:WebGL2RenderingContext):RasterState {
  return {scissorBox:gl.getParameter(gl.SCISSOR_BOX),clear:gl.getParameter(gl.COLOR_CLEAR_VALUE)};
}

const tracked = new WeakMap<WebGL2RenderingContext,()=>RasterState>();

/** The game owns this context. Observe both renderers' writes before sharing it with donor code. */
export function trackHostRaster(gl:WebGL2RenderingContext,canvas:HTMLCanvasElement) {
  const clearColor=gl.clearColor, scissor=gl.scissor;
  let state:RasterState|undefined;
  let width=-1,height=-1;
  const invalidate=()=>{state=undefined;};
  const read=()=>{
    if(!state || width!==gl.drawingBufferWidth || height!==gl.drawingBufferHeight){
      state=readRaster(gl);
      width=gl.drawingBufferWidth;height=gl.drawingBufferHeight;
    }
    // resetState and the source pass write both registers during this draw.
    return {scissorBox:state.scissorBox.slice(),clear:state.clear.slice()};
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
  tracked.set(gl,read);
  canvas.addEventListener('webglcontextrestored',invalidate);
  return ()=>{
    canvas.removeEventListener('webglcontextrestored',invalidate);
    tracked.delete(gl);
    if(gl.scissor===setScissor)gl.scissor=scissor;
    if(gl.clearColor===setClear)gl.clearColor=clearColor;
  };
}

export function hostRasterSnapshot(gl:WebGL2RenderingContext) {
  return tracked.get(gl)?.() ?? readRaster(gl);
}
