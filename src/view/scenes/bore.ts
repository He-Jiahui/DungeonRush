// adapted from StarKnightt/golden-line/src/structures/materials.js at 279ad16b35cb5518c3bb581a433df336e0761625
import * as T from 'three';
import type { Disposer } from '../util';
import { picture } from './assets';

/** The upstream lining is unlit: its portal bounce, wet reflections and oil-lamp pools come from the section coordinates. */
export function boreLining(d: Disposer) {
  const brick = picture(d, 'golden-brick'),
    normal = picture(d, 'golden-brick-normal', true);
  for (const t of [brick, normal]) t.wrapS = t.wrapT = T.RepeatWrapping;
  return d.add(
    new T.ShaderMaterial({
      uniforms: { brick: { value: brick }, relief: { value: normal } },
      side: T.DoubleSide,
      vertexShader: `attribute vec4 aLine;varying vec2 v;varying vec3 nw,wp;varying vec4 line;void main(){v=uv;line=aLine;nw=normalize(mat3(modelMatrix)*normal);wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
      fragmentShader: `uniform sampler2D brick,relief;varying vec2 v;varying vec3 nw,wp;varying vec4 line;
    vec2 mouth(float dz,float face,float strength,vec3 N,vec3 R,float wet){float dd=max(0.,dz);vec3 aim=normalize(vec3(-line.z*.8,(3.6-line.w)*.8,face*(dd+2.5)));float near=40./(dd*dd*1.6+40.);float bounce=exp(-dd*.03)*.036;return strength*vec2((near*.5+2.2*bounce)*clamp(dot(N,aim)*.85+.22,0.,1.)+exp(-dd*.14)*.04,pow(max(dot(R,aim),0.),18.)*(wet*.9+.1)*(near*.17+exp(-dd*.022)*.1));}
    void main(){vec3 a=texture2D(brick,v*.5).rgb;vec2 slope=(texture2D(relief,v*.5).xy-.5)*2.6;float big=texture2D(relief,v/vec2(16.,8.)).g,seep=texture2D(relief,v/vec2(6.2,46.)+vec2(.21,.4)).g,rill=texture2D(relief,v/vec2(2.6,34.)+vec2(.62,.11)).g;
    float soot=clamp(smoothstep(2.6,7.4,line.w)*.58+smoothstep(.42,.72,big)*.5,0.,.9),wet=smoothstep(.54,.72,seep*.72+rill*.28);vec3 c=mix(a,vec3(.019,.017,.015),soot)*(1.-wet*.55);
    vec3 N=normalize(nw),t=normalize(abs(N.y)>.93?vec3(1.,0.,0.):vec3(N.z+1e-5,0.,-N.x));vec3 lean=t*slope.x+cross(N,t)*slope.y;vec3 R=reflect(normalize(wp-cameraPosition),normalize(N+.35*lean));N=normalize(N+lean);
    vec2 light=mouth(line.y,1.,1.,N,R,wet)+mouth(line.x,-1.,.45,N,R,wet);vec3 sky=vec3(2.6,2.25,1.8);vec3 lit=c*(sky*light.x+vec3(.0088,.0092,.011))+sky*light.y*.16;
    float dz=(fract(line.x/36.)-.5)*36.,side=fract(floor(line.x/36.)*.5)*4.-1.;vec3 dl=vec3(line.z-side*4.72,line.w-2.55,dz);float r2=dot(dl,dl);lit+=(c+.012)*vec3(1.,.5,.17)*(.3/(r2*r2*.35+r2*.5+.32));gl_FragColor=vec4(lit,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
    }),
  );
}
