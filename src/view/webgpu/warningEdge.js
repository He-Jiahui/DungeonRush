import { DoubleSide, Mesh, NodeMaterial } from 'three/webgpu';
import { uniform, varyingProperty, wgslFn } from 'three/tsl';

// Outside the actual hit shape, ease the paving into shadow. The colored edge
// stays in the original shader. Draw all shadows under all warnings so one
// warning cannot erase a neighbor's boundary or its mechanic markings.
const backing=wgslFn(`fn warningShadow(p:vec2f, shape:vec4f, kind:i32, opacity:f32)->vec4f {
  let d=length(p);
  var outside=d-shape.x;
  if(kind==1){
    outside=max(shape.x-d,d-shape.y);
  }else if(kind==2 && shape.y<3.1415){
    let turn=abs(atan2(p.x,p.y))-shape.y;
    outside=max(outside,d*sin(clamp(turn,-1.570796,1.570796)));
  }else if(kind==3){
    let corner=vec2f(abs(p.x)-shape.y*.5,max(-p.y,p.y-shape.x));
    outside=length(max(corner,vec2f(0.)))+min(max(corner.x,corner.y),0.);
  }
  let shade=smoothstep(-.08,.04,outside)*(1.-smoothstep(.32,.67,outside));
  return vec4f(.004,.003,.006,opacity*.94*shade);
}`);

const shadows=new WeakMap();
export function warningEdge(mesh,source,ink,warm=false){
  const u=source.uniforms;
  if(!u?.uHostile || !u.uVerb || !ink.vertexNode)return;
  // The safe sector, partial arc and advancing wave intentionally omit a rim.
  if(!warm && (!u.uHostile.value || u.uStyle.value!==0 || [6,9,11].includes(u.uVerb.value)))return;
  let edge=shadows.get(ink);
  if(!edge){
    const m=new NodeMaterial();
    m.name='Warning backing';
    m.transparent=true;m.depthWrite=false;m.side=DoubleSide;m.forceSinglePass=true;
    // The decal vertex program supplies floor conformity and local coordinates
    // on both the flat quad and a world-space patch (see combat-materials.js).
    m.vertexNode=ink.vertexNode;
    m.fragmentNode=backing({p:varyingProperty('vec2','drV_vLocal'),shape:uniform(u.uShape.value),
      kind:uniform(0,'int').onRenderUpdate(()=>u.uKind.value),opacity:uniform(1).onRenderUpdate(()=>u.uAlpha.value)});
    edge=new Mesh(mesh.geometry,m);
    edge.frustumCulled=false;
    shadows.set(ink,edge);
    ink.addEventListener('dispose',()=>{shadows.delete(ink);m.dispose();});
  }
  edge.geometry=mesh.geometry;
  edge.layers.mask=mesh.layers.mask;
  edge.matrixWorld.copy(mesh.matrixWorld);
  edge.renderOrder=mesh.renderOrder-3;
  return edge;
}
