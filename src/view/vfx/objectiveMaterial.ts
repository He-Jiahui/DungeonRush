import { Color, DoubleSide, ShaderMaterial } from 'three';
import { FRIENDLY_GOLD } from '../palette';
import { GLSL_NOISE } from '../util';
import { RIBBON_GLSL } from './vendor/castingSurfaces';

/** Low gold light under an encounter station. Four fixed cut-glass facets echo the overhead brackets.
 * Progress grows inside the same draw; hazard overlap removes the interior first. */
export function objectiveMaterial() {
  return new ShaderMaterial({
    name: 'Encounter station light',
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    forceSinglePass: true,
    uniforms: {
      uGold: { value: new Color(FRIENDLY_GOLD) },
      uAlpha: { value: 1 },
      uFill: { value: 1 },
      uProgress: { value: 0 },
      uLit: { value: 0 },
      uArea: { value: 0 },
    },
    vertexShader: `varying vec2 vP; void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: /* glsl */ `
      varying vec2 vP; uniform vec3 uGold; uniform float uAlpha,uFill,uProgress,uLit,uArea;
      ${GLSL_NOISE}
      ${RIBBON_GLSL}
      void main(){
        float r=length(vP), a=atan(vP.y,vP.x), sector=fract(a/6.283185*4.+.5);
        float grain=vnoise(vP*6.);
        float arc=ribbonProfile(sector,(r-.85)/.15,.27,0.).z;
        arc*=smoothstep(.68,.86,r)*(1.-smoothstep(.93,1.,r));
        // The corner stones have opposing bright and shaded faces; their points stay fixed while charging.
        vec2 facet=vec2((sector-.5)*5.2,(r-.82)*3.6);
        float diamond=1.-smoothstep(.48,.54,abs(facet.x)+abs(facet.y));
        float face=step(abs(facet.x)*.42,facet.y);
        float light=smoothstep(.28,.78,grain)*smoothstep(.13,.72,r)*(1.-smoothstep(.7,.98,r));
        float progress=uProgress>0. ? 1.-smoothstep(uProgress-.07,uProgress, r) : 0.;
        vec3 c=mix(uGold*.20,uGold,.27+arc*.44+face*diamond*.39);
        c=mix(c,vec3(.92,.77,.39),diamond*face*.40);
        float alpha=.76*arc+diamond*(.52+.34*face)+uFill*(light*(.24+.11*uLit)+progress*.31+uArea*.19*(1.-smoothstep(.62,.96,r)));
        gl_FragColor=vec4(c,clamp(alpha,0.,1.)*uAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
