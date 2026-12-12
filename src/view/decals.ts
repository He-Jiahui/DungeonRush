import { RISK_GLSL } from './vfx/hazardMask';
import { SOURCE_SPELL_ORDER } from './clarity';
import { LINEAR_INDICATORS } from './vfx/vendor/linearIndicators';
import { GROUND_FX_GLSL, RIBBON_GLSL } from './vfx/vendor/castingSurfaces';
import {VERBS,type Verb} from './cues';
import * as THREE from 'three';
import type { DungeonLayout, ResolvedShape } from '../core/types';
import { DEG } from '../core/math';
import { type GroundFn, STAIR_MIN_FLIGHT, STAIR_RISER, groundUnder, groundY, isFlatGround } from './ground';
import { GLSL_NOISE, finiteOr } from './util';
import { ProjectionPatches, TerrainReceiver } from './terrainReceiver';

/** decal shape kinds (shader uKind) */
export const DK = { circle: 0, ring: 1, cone: 2, line: 3 } as const;
/** decal looks (shader uStyle) */
export const DS = {
  teleHostile: 0,
  teleFriendly: 1,
  zone: 2,
  shock: 3,
  sigil: 4,
  target: 5,
  disc: 6,
  rune: 7,
  mark: 8,
  owner: 9,
  hostileBase: 10,
  spent: 11,
  lock: 12,
  arenaWear: 13,
  placement: 14,
} as const;
/** DS.mark patterns: what an impact leaves on the floor for a moment */
export const MARK = { scorch: 0, rime: 1, rune: 2 } as const;

// Two paths. Flat (uConform 0): the pooled unit plane is stretched over the shape's local rect and placed by the mesh
// transform. Conformed (uConform 1, raised floors whose height varies under the decal): the geometry is a world-space
// patch whose vertices already sit on the floor; the local shape coordinate is recovered from world XZ, so the
// footprint stays exactly the planar sim shape while the surface follows terraces and stairs.
const VERT = /* glsl */ `
uniform vec2 uMin;
uniform vec2 uMax;
uniform float uConform;
uniform vec2 uCenter;
uniform float uYaw;
uniform float uLift;
varying vec2 vLocal;varying vec2 vGroundXZ;
void main() {
  vec2 l;
  vec4 wp;
  if (uConform > 0.5) {
    vec2 d = position.xz - uCenter;
    float c = cos(uYaw);
    float s = sin(uYaw);
    l = vec2(d.x * c - d.y * s, d.x * s + d.y * c);
    wp = vec4(position.x, position.y + uLift, position.z, 1.0);
  } else {
    l = mix(uMin, uMax, uv);
    wp = modelMatrix * vec4(l.x, 0.0, l.y, 1.0);
  }
  vGroundXZ=wp.xz;vLocal = l;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

// Local space: x = right of the shape yaw, y = forward (local +Z). The signed distance sd is > 0 inside and equals the
// distance to the nearest edge, so the rim band lies inward of the true hit edge (outer lip == hit boundary).
const FRAG = /* glsl */ `
uniform vec2 uMin;
uniform vec2 uMax;
uniform int uKind;
uniform vec4 uShape;
uniform int uStyle;
uniform vec3 uColor;
uniform vec3 uRim;
uniform float uProgress;
uniform float uAlpha;
uniform float uTime;
uniform float uPattern;
uniform float uSeed;
uniform float uHostile,uSeverity,uPips,uFlash,uFill,uMotion,uRankRims;
uniform vec3 uProfile;
uniform float uInkGain;
uniform int uVerb,uSecondary;uniform float uUrgent,uGapEnd;
${RISK_GLSL}

uniform float uLow;
varying vec2 vLocal;varying vec2 vGroundXZ;
${GLSL_NOISE}
${GROUND_FX_GLSL}
${RIBBON_GLSL}
${LINEAR_INDICATORS}
float sq(float x) { return x * x; }
/** anti-aliased band of half-width w (in the units of x) centred on c */
float bandAt(float x, float c, float w, float aa) { return 1.0 - smoothstep(w - aa, w + aa, abs(x - c)); }
/** distance-like value to the edges of a regular n-gon of circumradius r (zero on the edge), for drawn star lines */
float polyEdge(float fc, float ang, float n, float r) {
  float k = 6.2831853 / n;
  float sa = mod(ang, k) - k * 0.5;
  return fc * cos(sa) - r * cos(k * 0.5);
}
void shapeSd(vec2 p, out float sd, out float fc, out float d) {
  d = length(p);
  if (uKind == 0) {
    sd = uShape.x - d; fc = d / max(uShape.x, 1e-3);
  } else if (uKind == 1) {
    sd = min(d - uShape.x, uShape.y - d); fc = (d - uShape.x) / max(uShape.y - uShape.x, 1e-3);
  } else if (uKind == 2) {
    float halfArc = uShape.y;
    float delta = halfArc - abs(atan(p.x, p.y));
    float side = halfArc >= 3.1415 ? 1e3 : (delta >= 0.0 ? d * sin(min(delta, 1.5708)) : -d * sin(min(-delta, 1.5708)));
    sd = min(uShape.x - d, side); fc = d / max(uShape.x, 1e-3);
  } else {
    sd = min(min(p.y, uShape.x - p.y), uShape.y * 0.5 - abs(p.x)); fc = p.y / max(uShape.x, 1e-3);
  }
}
void main() {
  vec2 p = vLocal;
  float sd; float fc; float d;
  shapeSd(p, sd, fc, d);
  float aa = max(fwidth(sd) * 0.7, 1e-4);
  float inside = smoothstep(-aa, aa, sd);
  vec3 col = uColor;
  float a = 0.0;
  if (uStyle <= 1 || uStyle == 14) {
    // Fixed perimeter and one advancing fill. fc runs from centre to rim,
    // inner to outer radius, or start to end of a lane, using the hit geometry.
    bool enemy = uStyle == 0;
    bool personal = uStyle == 14;
    float progress = clamp(uProgress, 0., 1.);
    float width = max(enemy || personal ? .14 : .065, (personal ? 3. : 1.8) * aa);
    float reach = max(.05, uKind == 1 ? uShape.y - uShape.x : uShape.x);
    vec3 zone = linearZoneBand(reach - sd, reach, width);
    float outline = inside * max(zone.x, zone.y * .38);
    vec2 sweep = linearCastProgress(vec2(0., fc * reach), reach, progress);
    float filled = sweep.x * step(.0001, progress);
    float front = sweep.y * step(.005, progress);
    float risk = enemy ? 2. : riskAt(vGroundXZ, 1.);
    float fillGain = risk < .5 ? 0. : risk < 1.5 ? .48 : 1.;
    float inkGain = enemy ? 1. : risk < .5 ? .27 : risk < 1.5 ? .55 : 1.;
    float paint = inside * (zone.z * filled * (enemy ? .36 : personal ? .24 : .14) + front * .30) * fillGain;
    // Enemy fill suppression is applied once below, together with its mechanic.
    if (!enemy) paint *= uFill;
    col = mix(uColor, uRim, max(outline * .78, front * uFill * .45));
    a = max(paint, outline * inkGain * (personal || enemy ? .95 : .60));
    if(personal){
      float backing=inside*bandAt(sd,width*1.55,max(.045,aa*1.2),aa);
      col=mix(col,vec3(.008,.028,.030),backing*(1.-outline));
      a=max(a,backing*.85*inkGain);
    }
  } else if (uStyle == 2 && uHostile < .5) {
    float rim = inside * (1.0 - smoothstep(0.12 - aa, 0.12 + aa, sd));
    vec2 q = p + uSeed * 17.0;
    int pt = int(uPattern + 0.5);
    float pat = 0.0;
    if (pt == 0) {
      float n = fbm(q * 0.8 + vec2(0.0, -uTime * 0.7));
      float n2 = fbm(q * 2.1 - vec2(uTime * 0.45, uTime * 0.2));
      pat = clamp(pow(max(n * 0.75 + n2 * 0.45, 0.0), 2.4) * 1.7, 0.0, 1.5);
      col = mix(uColor * 0.55, uRim * 1.5, clamp(pat, 0.0, 1.0));
      a = 0.26 + 0.32 * clamp(pat, 0.0, 1.0);
    } else if (pt == 1) {
      float facet = floor(vnoise(q * 1.5) * 5.0) / 5.0;
      float glint = pow(max(vnoise(q * 7.0 + uTime * 0.6), 0.0), 10.0) * 4.0;
      col = mix(uColor * 0.6, uRim * 1.4, facet) + uRim * glint;
      a = 0.26 + 0.16 * facet + glint * 0.3;
    } else if (pt == 2 || pt == 5 || pt == 7 || pt == 11 || pt == 13) {
      // Radiance, seals, stars, snares and storm wards inhabit the surface. Their rim is
      // still on the resolved edge; the colored material is a whorl, a fuse or a star bed.
      float turn=atan(p.x,p.y)/6.283185;
      float clock=uTime*uMotion;
      float count=pt==7?5.:pt==11?8.:pt==13?3.:pt==2?6.:4.;
      float phase=fract(turn*count+clock*(pt==11?.025:.065));
      vec2 bed=cinderBed(q,clock);
      float lobe=pow(max(0.,sin(phase*3.14159)),2.);
      float crest=exp(-sq((fc-(.51+.26*lobe))/.16));
      float grain=vnoise(q*2.+vec2(clock*.16,0.));
      float body=crest*(.24+.61*grain)+bed.x*(pt==11?.43:.15);
      if(pt==13) body+=bed.y*.8;
      if(pt==7) body+=.36*pow(1.-clamp(fc,0.,1.),2.)*lobe;
      col=mix(uColor*.51,uRim,clamp(body,0.,1.));
      a=.05+.52*body;
    } else if (pt == 3) {
      float r = uTime * 0.55 + d * 0.45;
      mat2 rot = mat2(cos(r), -sin(r), sin(r), cos(r));
      float n = fbm(rot * q * 0.75);
      pat = smoothstep(0.38, 0.72, n);
      col = mix(uColor * 0.4, uRim * 1.6, pat);
      a = 0.34 + 0.36 * pat;
    } else if (pt == 4) {
      float flick = step(0.35, h21(vec2(floor(uTime * 15.0), uSeed)));
      float rr = ridged(q * 1.1 + floor(uTime * 9.0) * 3.7);
      float bolt = smoothstep(0.92, 0.985, rr) * flick;
      col = mix(uColor * 0.55, uRim * 3.0, bolt);
      a = 0.2 + 0.1 * vnoise(q * 3.0 + uTime) + bolt * 0.75;
    } else if (pt == 8) {
      // smoke: thin drifting soot, low alpha so anything drawn under it still reads
      float n = fbm(q * 0.45 + vec2(uTime * 0.12, -uTime * 0.08));
      float n2 = fbm(q * 1.3 - vec2(uTime * 0.2, uTime * 0.05));
      float s = clamp(n * 0.7 + n2 * 0.4, 0.0, 1.0);
      col = mix(uColor * 0.55, uRim, s);
      a = 0.08 + 0.16 * s;
    } else if (pt == 9) {
      // hallowed: slow gold rays from the centre, a bright inner ring, a warm wash
      float ang = atan(p.x, p.y);
      float rays = pow(abs(cos(ang * 8.0 + uTime * 0.25)), 18.0) * smoothstep(0.12, 0.9, fc);
      float ringIn = exp(-sq((fc - 0.72) * 38.0));
      float breath = 0.5 + 0.5 * sin(uTime * 2.0 - fc * 6.0);
      col = mix(uColor * 0.8, uRim * 1.7, clamp(rays * 0.6 + ringIn, 0.0, 1.0));
      a = 0.1 + 0.2 * rays + 0.38 * ringIn + 0.06 * breath;
    } else if (pt == 10) {
      // rift: brimstone cracks glowing through a wine-dark floor, a hot seam ring that beats inward
      float rr = ridged(q * 0.85 + vec2(0.0, -uTime * 0.25));
      float crack = smoothstep(0.86, 0.96, rr) * (1.0 - smoothstep(0.6, 0.98, fc));
      float seam = exp(-sq((fc - 0.32) * 12.0));
      float beat = 0.7 + 0.3 * sin(uTime * 5.0 - fc * 8.0);
      col = mix(uColor * 0.45, uRim * 2.0 * beat, clamp(crack + seam * 0.7, 0.0, 1.0));
      a = 0.16 + 0.12 * (1.0 - fc) + (crack * 0.6 + seam * 0.4) * beat;
    } else if (pt == 12) {
      // volley: short scattered arrow-strike marks re-dealt a few times a second, faint rings running in
      vec2 cell = floor(q * 1.6);
      vec2 f = fract(q * 1.6) - 0.5;
      float h = h21(cell + floor(uTime * 4.0) * 0.37);
      float ang2 = h * 6.2831853;
      vec2 dir = vec2(cos(ang2), sin(ang2));
      float along = dot(f, dir);
      float across = dot(f, vec2(-dir.y, dir.x));
      float mark = step(abs(along), 0.22) * (1.0 - smoothstep(0.015, 0.04, abs(across))) * step(0.45, h);
      float rings = pow(max(0.5 + 0.5 * cos(fc * 18.0 + uTime * 6.0), 0.0), 14.0);
      col = mix(uColor * 0.6, uRim * 1.6, clamp(mark + rings * 0.5, 0.0, 1.0));
      a = 0.1 + mark * 0.5 + rings * 0.18;
    } else {
      float rr = ridged(q * 0.65);
      float crack = smoothstep(0.88, 0.97, rr);
      float beat = 0.75 + 0.25 * sin(uTime * 6.0);
      col = mix(uColor * 0.35, uRim * 2.2 * beat, crack);
      a = 0.24 + crack * 0.7;
    }
    a = inside * a * 0.85 + rim * 0.9;
    col = mix(col * 0.8, uRim * mix(1.1, 1.6, uHostile), rim);
  } else if (uStyle == 3) {
    float w = max(uShape.y, 1e-3);
    float band = exp(-sq((d - uShape.x) / w));
    float flash = pow(1.0 - clamp(uProgress, 0.0, 1.0), 5.0) * (1.0 - smoothstep(0.0, max(uShape.x * 0.7, 0.2), d));
    float wake=0.;
    if(uProgress<.999) {
      float wakeDist=(uShape.x-d)/max(w*4.,.22);
      wake=smoothstep(-.1,.25,wakeDist)*(1.-smoothstep(.25,1.,wakeDist))*(.17+.34*vnoise(p*2.));
    }
    a = band * 0.85 + flash * 0.3 + wake;
    col = uColor * (1.0 + 0.8 * band) + uRim * flash * 0.4;
  } else if (uStyle == 4) {
    float ang = atan(p.x, p.y);
    float pr=clamp(uProgress,0.,1.);
    float reveal=1.-smoothstep(pr-.03,pr+.02,fc);
    float wave=pressureWake(fc,pr);
    vec2 bed=cinderBed(p+uSeed,uTime*uMotion);
    float whorl=.5+.5*cos(ang*5.+fc*9.-uTime*uMotion*.65);
    float cut=smoothstep(.38,.86,whorl*.5+bed.x*.5);
    col=mix(uColor*.45,uRim,clamp(cut*.69+wave*.52,0.,1.));
    a=inside*reveal*(cut*.43+min(wave,1.)*.57);
  } else if (uStyle == 5) {
    float r0 = uShape.x;
    float angle = atan(p.x,p.y);
    // The head advances in the original decreasing-angle direction; the fan trails it visibly
    // even in a still. Reduced motion holds its bearing with the same directional silhouette.
    float tail = fract((angle + uTime * uMotion * 1.2 - .7854) / 1.570796);
    float w = clamp(r0*.25,.17,.43);
    float across = (d-r0+.20*w*sin(tail*3.14159))/w;
    float sheath = exp(-across*across*(2.1+tail*3.)) * (1.-smoothstep(.12,.92,tail));
    float nose = (fract(tail+.5)-.5)/.095;
    float gem = 1.-smoothstep(.80,1.,abs(nose)+abs(across));
    float bevel=smoothstep(-.08,.08,across-nose*.36);
    float halo=exp(-2.*nose*nose-2.5*across*across);
    float light=vnoise(vec2(tail*5.,across*1.7));
    float pin=exp(-sq((d-r0)/.035));
    a=sheath*(.43+.27*light)+halo*.26+gem*.76+pin*.13;
    col=mix(uColor*.29,uRim,sheath*.50+gem*.46);
    col=mix(col,mix(uRim,vec3(.91,.85,.64),.51),gem*bevel);
  } else if (uStyle == 7) {
    // A cast ribbon unspools on the sim's angular timer. Its turbulent core and curling
    // hem turn in the seeded direction of the original rune; the reveal starts at the same seam.
    float ang=atan(p.x,p.y), turn=fract(ang/6.283185+.5), pr=clamp(uProgress,0.,1.);
    float dir=fract(uSeed*.37)>.5?1.:-1.;
    float phase=fract(turn*3.+uTime*uMotion*.11*dir);
    float at=.66+.15*sin(phase*6.283185);
    float side=(fc-at)/.20;
    vec3 ribbon=ribbonProfile(phase,clamp(side,-1.,1.),uSeed,uTime*uMotion);
    float body=ribbon.z*(1.-smoothstep(.70,1.,abs(side)));
    float reveal=pr>=.999?1.:1.-smoothstep(pr-.01,pr+.01,turn);
    float front=(1.-smoothstep(.0,.04,abs(turn-pr)))*step(pr,.995)*smoothstep(.56,.83,fc);
    float rim=exp(-sq((fc-.95)*36.));
    col=mix(uColor*.55,uRim*1.25,clamp(body*.70+front+rim*.30,0.,1.));
    a=inside*(reveal*(body*.9+rim*.36)+front*.7);
  } else if (uStyle == 8) {
    // impact marks left for a moment: uProgress is the mark's age 0..1
    int pt = int(uPattern + 0.5);
    float age = clamp(uProgress, 0.0, 1.0);
    vec2 q = p + uSeed * 11.0;
    float edge = 1.0 - smoothstep(0.55, 1.0, fc);
    if (pt == 0) {
      // scorch: a dark burn with ember cracks that cool first
      float n = fbm(q * 1.1);
      float crack = smoothstep(0.86, 0.97, ridged(q * 0.9)) * pow(1.0 - age, 2.0);
      col = mix(vec3(0.03, 0.025, 0.02), uRim * 2.2, crack);
      a = edge * (0.5 + 0.25 * n) + crack * 0.8 * edge;
    } else if (pt == 1) {
      // rime: pale frost with crystal spokes
      float ang = atan(p.x, p.y);
      float spokes = pow(abs(cos(ang * 7.0 + uSeed)), 30.0) * smoothstep(0.1, 0.8, fc);
      float frost = smoothstep(0.35, 0.8, fbm(q * 2.2));
      col = mix(uColor, uRim * 1.4, clamp(frost * 0.6 + spokes, 0.0, 1.0));
      a = edge * (0.18 + 0.3 * frost) + spokes * 0.55 * edge;
    } else {
      // rune: a gold seal that fades from the outside in
      float ang = atan(p.x, p.y);
      float afc = max(fwidth(fc), 1e-4);
      float w = max(0.04 / max(uShape.x, 1.0), 0.01);
      float lines = bandAt(fc, 0.9, w, afc) + bandAt(polyEdge(fc, ang, 4.0, 0.88), 0.0, w, afc) * step(fc, 0.88)
        + bandAt(polyEdge(fc, ang + 0.7854, 4.0, 0.88), 0.0, w, afc) * step(fc, 0.88);
      col = uRim * 1.6;
      a = clamp(lines, 0.0, 1.0) * smoothstep(age * 1.1, age * 1.1 + 0.1, 1.0 - fc + 0.05);
    }
    a *= inside;
  } else if (uStyle == 13) {
    // The arena is scenery. Quiet mineral patches can darken the ground but never make
    // a danger-coloured timer, even in Steppe where the theme light itself is orange.
    vec2 bed=cinderBed(p,0.);
    float worn=smoothstep(.15,.62,fc)*(1.-smoothstep(.65,.99,fc));
    float risk=riskAt(vGroundXZ,1.);
    col=mix(uColor*.42,uRim,.30*bed.x);
    a=inside*worn*(.12+.42*bed.x)*(risk<.5?0.:risk<1.5?.4:1.);
  } else if(uStyle==12){a=max(bandAt(sd,.075,.05,aa),bandAt(p.y,0.,.05,aa)*inside);col=uRim;
  } else if(uStyle==11){a=inside*step(.7,fract((p.x+p.y)*1.5))*.55;col=uColor;
  } else if(uStyle==10){
    // A single open arc faces the enemy's current target. Being targeted adds one tip.
    float angle = abs(atan(p.x, p.y + .000001));
    float width = max(.045, aa * 1.6);
    float radius = max(.15, uShape.x);
    vec3 zone = linearZoneBand(d, radius, width * 2.);
    float arc = zone.x * (1. - smoothstep(1.02, 1.13, angle));
    vec2 arrow = linearAimArrow(p - vec2(0.,radius*.46),radius*.50,
                                radius*.055,radius*.24,radius*.18,width*.45);
    float tip = max(arrow.x*.85,arrow.y);
    a = inside * max(arc * .83, tip * uPattern);
    col = uRim;
  } else if(uStyle==9){
    // A segmented socket: the remaining segments and the ownership pip still carry their original facts.
    float ang=atan(p.x,p.y), phase=fract((ang/6.283185+.5)*max(2.,uSeed));
    float on=smoothstep(.18,.29,phase)*(1.-smoothstep(.91,1.,phase));
    float width=clamp(uShape.x*.20,.025,.20);
    float relief=1.-smoothstep(.01,width,abs(sd-width));
    float pip=uPattern*(1.-smoothstep(.045,.085,length(p-vec2(0.,uShape.x-.21))));
    col=mix(uColor*.39,uRim,.32+.68*relief);
    a=max(on*inside*relief*(.51+.36*phase),pip);
  } else {
    float f = 1.0 - clamp(fc, 0.0, 1.0);
    a = f * f;
    col = uColor * 1.4;
  }
  a = clamp(a, 0.0, 1.0);
  if (uHostile > 0.5) {
    // The distance field keeps the hit boundary fixed. All instructions are geometric, in a second ink.
    float ang=atan(p.x,p.y), radius=max(.2,uKind==1?uShape.y:uShape.x);
    float strokeW = max(.22 + .060*uUrgent + .018*uRankRims, aa*3.6);
    vec3 zone = linearZoneBand(radius-sd, radius, strokeW);
    float rim = inside * max(zone.x, .38*zone.y);
    float mark=0.;float rimOnly=0.;
    if (uStyle==2) { a=inside*.24; col=uColor; }
    if(uVerb==1){float side=abs(abs(ang)-uShape.y);mark=step(side,.06)*bandAt(d,radius*.60,.15,aa);}
    if(uVerb==2){rimOnly=1.;mark=bandAt(d,radius*(1.6-.6*uProgress),.05,aa);vec2 q=p/max(.3,radius*.27);float sh=max(abs(q.x)-.68,max(q.y-.8,-q.y+abs(q.x)*.7-.75));mark=max(mark,bandAt(sh,0.,.10,aa));mark=max(mark,bandAt(q.x,.13*sin(q.y*6.),.07,aa)*step(abs(q.y),.63));}
    if(uVerb==3||uVerb==4||uVerb==5){bool outwards=uVerb==3;rimOnly=outwards?1.-step(.8,uProgress):1.;vec2 q=abs(p);q=vec2(min(q.x,q.y),max(q.x,q.y));float at=outwards?radius+.49:radius*.75;float tip=at+(outwards?-1.:1.)*q.x;mark=bandAt(q.y,tip,.065,aa)*step(q.x,min(.38,radius*.22));
      if(!outwards){float n=uVerb==5?1.:5.;float id=floor((ang+3.14159)/6.28318*n);float phase=fract((ang+3.14159)/6.28318*n)-.5;float pd=length(vec2(phase*6.28318*radius/n,d-radius+.27));mark=max(mark,id<uPips?1.-smoothstep(.10,.15,pd):bandAt(pd,.12,.035,aa));}}
    if(uVerb==6){rimOnly=1.;rim=0.;mark=bandAt(sd,.09,.07,aa)*step(.524,abs(ang))*step((ang+3.14159)/6.28318,1.-.82*uProgress);}
    if(uVerb==8&&uKind==3&&uGapEnd!=0.){float endY=uGapEnd>0.?uShape.x+.18:-.18;float cap=bandAt(p.y,endY,.065,aa)*step(abs(p.x),uShape.y*.43);float hook=bandAt(abs(p.x),uShape.y*.43,.065,aa)*step(abs(p.y-endY-uGapEnd*.13),.13);mark=max(cap,hook);}
    else if(uVerb==8){mark=uKind==1?bandAt(d,max(.1,uShape.x-.19),.065,aa)*step(.3,fract(ang*1.27)):bandAt(abs(p.x),uShape.y*.5+.18,.065,aa)*step(.6,fract(p.y*.22));}
    if(uVerb==9){rimOnly=1.;rim=0.;mark=bandAt(sd,.12,.06,aa)*step(.45,fc);}
    if(uVerb==10||uSecondary==10){rimOnly=1.-step(0.,uSeed);float order=abs(uSeed);vec2 q=uKind==3?vec2(p.y-uShape.x*.52,p.x-uShape.y*.5+.26):vec2(p.x,p.y-radius+.28);float dots=1.-smoothstep(.10,.16,length(q));if(order>1.)dots=max(dots,1.-smoothstep(.10,.16,length(q-vec2(.38,0.))));if(order>2.)dots=max(dots,1.-smoothstep(.10,.16,length(q-vec2(-.38,0.))));mark=max(mark,dots);}

    if(uVerb==11){rimOnly=1.;rim=0.;mark=bandAt(d,radius*uProgress,.08,aa)*.5;}
    a*=uFill;if(uUrgent<.5&&riskAt(vGroundXZ,0.)<.5)a*=.7;if(rimOnly>.5){a=0.;}
    // Retain the action cue for jumpable shapes as a single centred chevron.
    if(uLow>.5 || uVerb==7 || uSecondary==7) {
      vec2 q = p - vec2(0., uKind==3 ? .5*uShape.x : 0.);
      mark=max(mark,inside * bandAt(q.y,.18-abs(q.x),.06,aa) * (1.-smoothstep(.27,.37,abs(q.x))));
    }
    // Put the dark backing inside the hit boundary. A bright flame or wet
    // floor can match the rim hue, but cannot match both adjacent strokes.
    if(uVerb!=6 && uVerb!=9 && uVerb!=11){
      float keyline=inside*bandAt(sd,strokeW+max(.065,aa),max(.075,aa*1.35),aa);
      col=mix(col,vec3(.018,.006,.008),keyline);
      a=max(a,keyline*.97);
    }
    float ink=max(rim,mark);
    col=mix(col,uVerb==6 ? vec3(.35,.92,1.) : uRim,ink);
    col=mix(col,vec3(1.,.68,.36),rim*uUrgent*.36);
    col*=mix(1.,uInkGain,ink);
    a=max(a,ink*.96);
    // A sub-edge dark keyline preserves contrast on bright floors.
    float lip=(1.-inside)*(1.-smoothstep(aa,aa*2.5+.035,-sd));
    if(uVerb==6) lip*=step(.524,abs(ang))*step((ang+3.14159)/6.28318,1.-.82*uProgress);
    if(uVerb==11) lip=0.;
    float shade=lip*uProfile.y;
    float outA=a+shade*(1.-a);
    col=(col*a + vec3(.012,.008,.008)*shade*(1.-a))/max(outA,1e-4);
    a=outA;
  }
  // the conformed patch is larger than the shape's rect: keep the rect as the outer clip (always 1 on the flat quad)
  vec2 e = vec2(1e-3);
  vec2 inR = step(uMin - e, vLocal) * step(vLocal, uMax + e);
  a *= inR.x * inR.y;
  gl_FragColor = vec4(col, a * uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ───────────── terrain-conforming patches (raised floors) ─────────────

/** the shape's local rect and shader parameters, shared by the flat quad and the conformed patch */
export interface ShapeRect { sx: number; sy: number; minX: number; minY: number; maxX: number; maxY: number }
export function shapeRect(kind: number, a: number, b: number, style: number, out: ShapeRect): ShapeRect {
  a = Math.max(0.01, finiteOr(a, 0.01));
  b = Math.max(0, finiteOr(b, 0));
  const pad = style === DS.target ? a * 0.4 + 0.1 : style === DS.shock ? b * 2.5 + 0.1 : style===DS.teleHostile ? Math.max(.72,a*.65) : 0.12;
  switch (kind) {
    case DK.circle:
      out.sx = a; out.sy = b;
      out.minX = out.minY = -a - pad;
      out.maxX = out.maxY = a + pad;
      break;
    case DK.ring: {
      const outer = Math.max(a, b);
      out.sx = Math.min(a, b); out.sy = outer;
      out.minX = out.minY = -outer - pad;
      out.maxX = out.maxY = outer + pad;
      break;
    }
    case DK.cone: {
      const half = Math.min(Math.PI, Math.max(0.01, (b * DEG) / 2));
      out.sx = a; out.sy = half;
      const sx = half >= Math.PI / 2 ? a : a * Math.sin(half);
      const zMin = half >= Math.PI / 2 ? -a * Math.min(1, -Math.cos(half)) : 0;
      out.minX = -sx - pad; out.minY = zMin - pad;
      out.maxX = sx + pad; out.maxY = a + pad;
      break;
    }
    default:
      out.sx = a; out.sy = b;
      out.minX = -b / 2 - pad; out.minY = -pad;
      out.maxX = b / 2 + pad; out.maxY = a + pad;
  }
  return out;
}

/** world-space AABB of a local rect placed at (x, z) with yaw (three.js rotation.y convention) */
export interface Box { x0: number; z0: number; x1: number; z1: number }
export function rectBox(r: ShapeRect, x: number, z: number, yaw: number, out: Box): Box {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  out.x0 = out.z0 = Infinity;
  out.x1 = out.z1 = -Infinity;
  for (let k = 0; k < 4; k++) {
    const lx = k & 1 ? r.maxX : r.minX;
    const lz = k & 2 ? r.maxY : r.minY;
    const wx = x + lx * c + lz * s;
    const wz = z - lx * s + lz * c;
    if (wx < out.x0) out.x0 = wx;
    if (wx > out.x1) out.x1 = wx;
    if (wz < out.z0) out.z0 = wz;
    if (wz > out.z1) out.z1 = wz;
  }
  return out;
}

const LEVEL_GAP = 0.75;
/** below this height spread the floor under a decal counts as flat */
const FLAT_EPS = 0.02;
/** the view's stair treads: the riser height they are cut to and the shortest run drawn as a flight (as citadel.ts) */
const RISER = STAIR_RISER;
const MIN_FLIGHT = STAIR_MIN_FLIGHT;

/**
 * Where the citadel view actually draws the floor of each cell: flat at the cell's elevation, except stair flights,
 * which are cut into treads from lo to hi along an axis. This mirrors the tread rule in citadel.ts (a cell whose
 * same-level neighbours rise across it, in a run of at least MIN_FLIGHT such cells) so decals can ride the tread tops
 * rather than the smooth ground height, which runs below the front half of every tread.
 */
export interface FloorModel { axis: Int8Array; dir: Int8Array; lo: Float32Array; hi: Float32Array; n: Uint8Array }
const models = new WeakMap<DungeonLayout, FloorModel>();
export function floorModel(L: DungeonLayout): FloorModel {
  const hit = models.get(L);
  if (hit) return hit;
  const { cols, rows } = L;
  const N = cols * rows;
  const m: FloorModel = { axis: new Int8Array(N).fill(-1), dir: new Int8Array(N), lo: new Float32Array(N), hi: new Float32Array(N), n: new Uint8Array(N) };
  models.set(L, m);
  if (!L.elevation) return m;
  const el = (c: number, r: number): number => {
    if (c < 0 || r < 0 || c >= cols || r >= rows) return 0;
    const v = (L.elevation as Float32Array)[r * cols + c];
    return Number.isFinite(v) ? v : 0;
  };
  const floorLvl = (c: number, r: number, ref: number): number => {
    const v = cellFloor(L, c, r);
    return Math.abs(v - ref) <= LEVEL_GAP ? v : NaN;
  };
  const ramps = new Map<number, { axis: 0 | 1; dir: 1 | -1 }>();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (L.tiles[r * cols + c] !== 1) continue;
    const h = el(c, r);
    const f = (cc: number, rr: number): number => {
      const v = floorLvl(cc, rr, h);
      return Number.isNaN(v) ? h : v;
    };
    const gx = f(c + 1, r) - f(c - 1, r);
    const gz = f(c, r + 1) - f(c, r - 1);
    if (Math.max(Math.abs(gx), Math.abs(gz)) < 0.05) continue;
    const axis: 0 | 1 = Math.abs(gx) >= Math.abs(gz) ? 0 : 1;
    const g = axis === 0 ? gx : gz;
    ramps.set(r * cols + c, { axis, dir: g > 0 ? 1 : -1 });
  }
  const runOf = (i0: number, rp: { axis: 0 | 1; dir: 1 | -1 }): number => {
    let n = 1;
    for (const k of [1, -1]) {
      let c = i0 % cols;
      let r = (i0 - c) / cols;
      for (;;) {
        c += rp.axis === 0 ? k : 0;
        r += rp.axis === 1 ? k : 0;
        const o = c >= 0 && r >= 0 && c < cols && r < rows ? ramps.get(r * cols + c) : undefined;
        if (!o || o.axis !== rp.axis || o.dir !== rp.dir) break;
        n++;
      }
    }
    return n;
  };
  for (const i of [...ramps.keys()].filter((i) => runOf(i, ramps.get(i) as { axis: 0 | 1; dir: 1 | -1 }) < MIN_FLIGHT)) ramps.delete(i);
  for (const [i, rp] of ramps) {
    const c = i % cols;
    const r = (i - c) / cols;
    const h = el(c, r);
    const step = (k: 1 | -1): number => {
      const cc = c + (rp.axis === 0 ? k : 0);
      const rr = r + (rp.axis === 1 ? k : 0);
      const v = floorLvl(cc, rr, h);
      if (Number.isNaN(v)) return NaN;
      return ramps.has(rr * cols + cc) ? (h + v) / 2 : v;
    };
    let lo = step(-rp.dir as 1 | -1);
    let hi = step(rp.dir);
    const half = Math.abs((Number.isNaN(hi) ? h : hi) - (Number.isNaN(lo) ? h : lo)) / 2 || 0.25;
    if (Number.isNaN(lo)) lo = h - half;
    if (Number.isNaN(hi)) hi = h + half;
    if (hi < lo) [lo, hi] = [hi, lo];
    if (hi - lo < 0.03) {
      ramps.delete(i);
      continue;
    }
    m.axis[i] = rp.axis;
    m.dir[i] = rp.dir;
    m.lo[i] = lo;
    m.hi[i] = hi;
    m.n[i] = Math.max(1, Math.round((hi - lo) / RISER));
  }
  return m;
}

/** highest drawn floor of walkable cell i over the part of it with along-axis position u in [ua, ub] (cell units) */
function drawnMax(L: DungeonLayout, m: FloorModel, c: number, r: number, fx0: number, fx1: number, fz0: number, fz1: number): number {
  const i = r * L.cols + c;
  const ax = m.axis[i];
  if (ax < 0) return cellFloor(L, c, r);
  let a = ax === 0 ? fx0 : fz0;
  let b = ax === 0 ? fx1 : fz1;
  if (m.dir[i] < 0) [a, b] = [1 - b, 1 - a];
  const n = m.n[i];
  const k = Math.min(n - 1, Math.max(0, Math.ceil(b * n - 1e-6) - 1));
  return m.lo[i] + ((k + 1) * (m.hi[i] - m.lo[i])) / n;
}

/** the floor surface the view draws at (x, z) (treads on stair flights, the cell height elsewhere; NaN off the floor) */
export function drawnFloorAt(L: DungeonLayout, x: number, z: number): number {
  const cs = L.cell;
  const c = Math.floor((x - L.origin.x) / cs);
  const r = Math.floor((z - L.origin.z) / cs);
  const v = cellFloor(L, c, r);
  if (Number.isNaN(v)) return NaN;
  const fx = (x - L.origin.x) / cs - c;
  const fz = (z - L.origin.z) / cs - r;
  return drawnMax(L, floorModel(L), c, r, fx, fx, fz, fz);
}

/** true when the walkable floor under the box is not one height (so a single flat quad would be buried or float) */
export function floorVariesUnder(L: DungeonLayout, box: Box): boolean {
  const E = L.elevation;
  if (!E) return false;
  const cs = L.cell;
  const c0 = Math.max(0, Math.floor((box.x0 - L.origin.x) / cs));
  const c1 = Math.min(L.cols - 1, Math.floor((box.x1 - L.origin.x) / cs));
  const r0 = Math.max(0, Math.floor((box.z0 - L.origin.z) / cs));
  const r1 = Math.min(L.rows - 1, Math.floor((box.z1 - L.origin.z) / cs));
  let lo = Infinity;
  let hi = -Infinity;
  const m = floorModel(L);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const i = r * L.cols + c;
      if (L.tiles[i] !== 1) continue;
      // a stair tread is never at the cell's own height across the whole cell
      if (m.axis[i] >= 0) return true;
      const v = E[i];
      if (!Number.isFinite(v)) continue;
      if (v < lo) lo = v;
      if (v > hi) hi = v;
      if (hi - lo > FLAT_EPS) return true;
    }
  }
  return false;
}

/** An uninterrupted flat floor is already an exact planar receiver. */
function needsProjection(L: DungeonLayout, box: Box) {
  const { origin, cell, cols, rows, tiles, solid } = L;
  const c0 = Math.floor((box.x0-origin.x)/cell), c1 = Math.ceil((box.x1-origin.x)/cell);
  const r0 = Math.floor((box.z0-origin.z)/cell), r1 = Math.ceil((box.z1-origin.z)/cell);
  if (c0<0 || r0<0 || c1>cols || r1>rows) return true;
  for (let r=r0; r<r1; r++) for (let c=c0; c<c1; c++) {
    const i = r*cols+c;
    if (tiles[i]!==1 || solid[i]) return true;
  }
  return floorVariesUnder(L, box);
}

/** Model the actual top faces separately, without joining stair risers, voids
 * or walls into a ramp. Shape clipping remains in the world-XZ decal shader. */
function floorTriangles(L: DungeonLayout, box: Box) {
  const { origin, cell, cols, rows, tiles, solid } = L;
  const c0 = Math.max(0, Math.floor((box.x0-origin.x)/cell)), c1 = Math.min(cols, Math.ceil((box.x1-origin.x)/cell));
  const r0 = Math.max(0, Math.floor((box.z0-origin.z)/cell)), r1 = Math.min(rows, Math.ceil((box.z1-origin.z)/cell));
  const stairs = L.theme.style==='citadel' ? floorModel(L) : null;
  const out:number[] = [];
  for (let r=r0; r<r1; r++) for (let c=c0; c<c1; c++) {
    const i = r*cols+c;
    if (tiles[i]!==1 || solid[i]) continue;
    const x=origin.x+c*cell, z=origin.z+r*cell;
    const axis = stairs?.axis[i] ?? -1, count = stairs?.n[i] || 1;
    for (let j=0; j<count; j++) {
      const x0=x+(axis===0 ? cell*j/count : 0), x1=x+(axis===0 ? cell*(j+1)/count : cell);
      const z0=z+(axis===1 ? cell*j/count : 0), z1=z+(axis===1 ? cell*(j+1)/count : cell);
      const y=stairs ? drawnFloorAt(L,(x0+x1)/2,(z0+z1)/2) : undefined;
      // Sample inside this cell so a cliff edge uses its own level on each side.
      const inset=cell*1e-6;
      const a=y??groundY(L,x0+inset,z0+inset), b=y??groundY(L,x0+inset,z1-inset);
      const d=y??groundY(L,x1-inset,z0+inset), e=y??groundY(L,x1-inset,z1-inset);
      out.push(x0,a,z0, x0,b,z1, x1,e,z1, x0,a,z0, x1,e,z1, x1,d,z0);
    }
  }
  return out;
}

/**
 * A world-aligned lattice over part of a layout. stride 1: vertices every half cell (cell centres, edge midpoints and
 * corners); stride n >= 2: cell centres every (n - 1) cells, for the rare decals too big for the fine lattice.
 * Vertex (i, j) is at (x0 + i * step, z0 + j * step).
 */
export interface ConformGrid {
  stride: number;
  step: number;
  x0: number;
  z0: number;
  nx: number;
  nz: number;
  /** lattice index of vertex 0 (identifies the patch for reuse) */
  i0: number;
  j0: number;
  pos: Float32Array;
  /** triangle indices (only quads that can show the shape); count in use */
  index: Uint32Array;
  count: number;
}

/** floor height of a walkable cell (NaN for anything else) */
function cellFloor(L: DungeonLayout, c: number, r: number): number {
  if (c < 0 || r < 0 || c >= L.cols || r >= L.rows) return NaN;
  const i = r * L.cols + c;
  if (L.tiles[i] !== 1) return NaN;
  const v = (L.elevation as Float32Array)[i];
  return Number.isFinite(v) ? v : NaN;
}

/**
 * Surface height (before the layer lift) of a lattice vertex at (x, z) touching columns ca..cb and rows ra..rb (one
 * cell at a cell centre, two at an edge, four at a corner): the highest floor the view draws within reach (half the
 * lattice step) of the vertex in any touching walkable cell. Between two vertices the surface is linear, and both ends
 * are at least the highest tread between them, so no tread, riser top or terrace edge can rise through it; it ramps
 * up over the lower side of a step instead. A vertex with no walkable cell uses the shared ground height.
 */
export function conformVertexHeight(L: DungeonLayout, x: number, z: number, ca: number, cb: number, ra: number, rb: number, reach = 0.5): number {
  const m = floorModel(L);
  const cs = L.cell;
  let h = -Infinity;
  for (let r = ra; r <= rb; r++) for (let c = ca; c <= cb; c++) {
    if (Number.isNaN(cellFloor(L, c, r))) continue;
    const fx = (x - L.origin.x) / cs - c;
    const fz = (z - L.origin.z) / cs - r;
    const v = drawnMax(L, m, c, r, Math.max(0, fx - reach), Math.min(1, fx + reach), Math.max(0, fz - reach), Math.min(1, fz + reach));
    if (v > h) h = v;
  }
  if (h === -Infinity) {
    const g = groundY(L, x, z);
    return Number.isFinite(g) ? g : 0;
  }
  return h;
}

/** most lattice vertices along one axis of a patch (a 128 m ring on 1 m cells still fits the fine lattice) */
export const CONFORM_MAX_SIDE = 257;

/** lattice placement for a box (clipped to the layout), the fine lattice when it fits */
export function conformLattice(L: DungeonLayout, box: Box, margin: number, maxSide = CONFORM_MAX_SIDE, minStride = 1): { stride: number; step: number; ox: number; oz: number; i0: number; j0: number; nx: number; nz: number } {
  const cs = L.cell;
  const W = L.cols * cs;
  const H = L.rows * cs;
  const x0 = Math.max(0, box.x0 - margin - L.origin.x);
  const x1 = Math.min(W, box.x1 + margin - L.origin.x);
  const z0 = Math.max(0, box.z0 - margin - L.origin.z);
  const z1 = Math.min(H, box.z1 + margin - L.origin.z);
  for (let stride = Math.max(1, minStride); ; stride++) {
    // stride 1: half-cell lattice from the layout corner; stride n: centres every n - 1 cells from the first centre
    const step = stride === 1 ? cs / 2 : cs * (stride - 1);
    const ox = L.origin.x + (stride === 1 ? 0 : cs / 2);
    const oz = L.origin.z + (stride === 1 ? 0 : cs / 2);
    const i0 = Math.max(0, Math.floor((L.origin.x + x0 - ox) / step));
    const j0 = Math.max(0, Math.floor((L.origin.z + z0 - oz) / step));
    const i1 = Math.ceil((L.origin.x + x1 - ox) / step);
    const j1 = Math.ceil((L.origin.z + z1 - oz) / step);
    const nx = Math.max(2, i1 - i0 + 1);
    const nz = Math.max(2, j1 - j0 + 1);
    if ((nx <= maxSide && nz <= maxSide) || stride > 64) return { stride, step, ox, oz, i0, j0, nx, nz };
  }
}

/** fill a grid's vertex positions (reusing its buffer when large enough); returns the grid */
export function buildConformGrid(L: DungeonLayout, box: Box, margin: number, grid?: ConformGrid, maxSide = CONFORM_MAX_SIDE): ConformGrid {
  const lat = conformLattice(L, box, margin, maxSide);
  const nv = lat.nx * lat.nz;
  const nq = (lat.nx - 1) * (lat.nz - 1);
  const pos = grid && grid.pos.length >= nv * 3 ? grid.pos : new Float32Array(nv * 3);
  const index = grid && grid.index.length >= nq * 6 ? grid.index : new Uint32Array(nq * 6);
  const g: ConformGrid = grid ?? ({} as ConformGrid);
  g.stride = lat.stride; g.step = lat.step; g.i0 = lat.i0; g.j0 = lat.j0; g.nx = lat.nx; g.nz = lat.nz;
  g.x0 = lat.ox + lat.i0 * lat.step;
  g.z0 = lat.oz + lat.j0 * lat.step;
  g.pos = pos;
  g.index = index;
  g.count = 0;
  const cs = L.cell;
  for (let j = 0; j < lat.nz; j++) {
    const z = g.z0 + j * lat.step;
    let ra: number;
    let rb: number;
    if (lat.stride === 1) {
      const jj = lat.j0 + j;
      if (jj & 1) ra = rb = (jj - 1) >> 1;
      else { rb = jj >> 1; ra = rb - 1; }
    } else ra = rb = Math.floor((z - L.origin.z) / cs);
    for (let i = 0; i < lat.nx; i++) {
      const x = g.x0 + i * lat.step;
      let ca: number;
      let cb: number;
      if (lat.stride === 1) {
        const ii = lat.i0 + i;
        if (ii & 1) ca = cb = (ii - 1) >> 1;
        else { cb = ii >> 1; ca = cb - 1; }
      } else ca = cb = Math.floor((x - L.origin.x) / cs);
      const k = (j * lat.nx + i) * 3;
      pos[k] = x;
      pos[k + 1] = conformVertexHeight(L, x, z, ca, cb, ra, rb, lat.stride === 1 ? 0.5 : 1);
      pos[k + 2] = z;
    }
  }
  return g;
}

/**
 * Write the triangles of the quads that can show the shape (inside its local rect; outside a ring's hole) and return
 * how many indices were written. Quads are split along the same diagonal everywhere.
 */
export function cullConformIndices(g: ConformGrid, kind: number, x: number, z: number, yaw: number, rect: ShapeRect): number {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const m = g.step * 0.75;
  const ring = kind === DK.ring;
  const holeR = ring ? Math.max(0, rect.sx - m - 0.05) : 0;
  const idx = g.index;
  let n = 0;
  for (let j = 0; j < g.nz - 1; j++) {
    const qz = g.z0 + (j + 0.5) * g.step - z;
    for (let i = 0; i < g.nx - 1; i++) {
      const qx = g.x0 + (i + 0.5) * g.step - x;
      const lx = qx * c - qz * s;
      const lz = qx * s + qz * c;
      if (lx < rect.minX - m || lx > rect.maxX + m || lz < rect.minY - m || lz > rect.maxY + m) continue;
      if (ring && lx * lx + lz * lz < holeR * holeR) continue;
      const a = j * g.nx + i;
      const b = a + 1;
      const d = a + g.nx;
      const e = d + 1;
      idx[n++] = a; idx[n++] = d; idx[n++] = b;
      idx[n++] = b; idx[n++] = d; idx[n++] = e;
    }
  }
  g.count = n;
  return n;
}

/** height of the conformed surface at (x, z) (before the layer lift), or NaN where no drawn triangle covers it */
export function conformHeightAt(g: ConformGrid, x: number, z: number): number {
  const fx = (x - g.x0) / g.step;
  const fz = (z - g.z0) / g.step;
  const i = Math.min(g.nx - 2, Math.max(0, Math.floor(fx)));
  const j = Math.min(g.nz - 2, Math.max(0, Math.floor(fz)));
  if (fx < -1e-6 || fz < -1e-6 || fx > g.nx - 1 + 1e-6 || fz > g.nz - 1 + 1e-6) return NaN;
  const a = j * g.nx + i;
  let drawn = false;
  for (let k = 0; k < g.count; k += 6) if (g.index[k] === a) { drawn = true; break; }
  if (!drawn) return NaN;
  const tx = fx - i;
  const tz = fz - j;
  const P = g.pos;
  const ha = P[a * 3 + 1];
  const hb = P[(a + 1) * 3 + 1];
  const hd = P[(a + g.nx) * 3 + 1];
  const he = P[(a + g.nx + 1) * 3 + 1];
  // triangles (a, d, b) and (b, d, e): the split runs from b (i+1, j) to d (i, j+1)
  return tx + tz <= 1 ? ha + (hb - ha) * tx + (hd - ha) * tz : he + (hd - he) * (1 - tx) + (hb - he) * (1 - tz);
}

/** a reusable conformed patch: a grid plus the GPU geometry built from it */
class ConformEntry {
  grid: ConformGrid | undefined;
  readonly geo = new THREE.BufferGeometry();
  private posAttr: THREE.BufferAttribute | null = null;
  private idxAttr: THREE.BufferAttribute | null = null;
  usedFrame = -1;
  lastUse = -1;
  /** layout and lattice the heights were built for */
  layout: DungeonLayout | null = null;
  private sig = new Float64Array(8).fill(NaN);
  /**
   * How well this patch fits the box: its vertex count when it covers the box with the same lattice and is not far
   * larger than the box needs, else Infinity. (A small ring handed the 128 m patch of a boss ring would re-cut and
   * re-upload that whole patch every frame it moved, and the big ring would have to build a second one.)
   */
  fit(L: DungeonLayout, box: Box): number {
    const g = this.grid;
    if (!g || this.layout !== L) return Infinity;
    const lat = conformLattice(L, box, 0, Infinity, g.stride);
    if (!(lat.i0 >= g.i0 && lat.j0 >= g.j0 && lat.i0 + lat.nx <= g.i0 + g.nx && lat.j0 + lat.nz <= g.j0 + g.nz)) return Infinity;
    const size = g.nx * g.nz;
    return size <= Math.max(CONFORM_SMALL, CONFORM_OVERSIZE * lat.nx * lat.nz) ? size : Infinity;
  }
  build(L: DungeonLayout, box: Box): void {
    const prevPos = this.grid?.pos;
    const prevIdx = this.grid?.index;
    this.grid = buildConformGrid(L, box, CONFORM_MARGIN, this.grid);
    this.layout = L;
    this.sig.fill(NaN);
    const g = this.grid;
    if (g.pos !== prevPos || g.index !== prevIdx || !this.posAttr || !this.idxAttr) {
      // a bigger patch than this entry has held: new buffers (the old GPU copies are released first)
      if (this.posAttr) this.geo.dispose();
      this.posAttr = new THREE.BufferAttribute(g.pos, 3);
      this.idxAttr = new THREE.BufferAttribute(g.index, 1);
      this.geo.setAttribute('position', this.posAttr);
      // Conformed footprints derive UVs from world position. The shared WebGPU
      // pipeline still binds the flat quad's UV input.
      this.geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.posAttr.count * 2), 2));
      this.geo.setIndex(this.idxAttr);
    } else this.posAttr.needsUpdate = true;
    this.geo.computeBoundingSphere();
  }
  /** (re)write the triangle list for this shape unless it is the one already written */
  shape(kind: number, x: number, z: number, yaw: number, rect: ShapeRect): void {
    const g = this.grid as ConformGrid;
    const S = this.sig;
    if (S[0] === kind && Math.abs(S[1] - x) < 0.02 && Math.abs(S[2] - z) < 0.02 && Math.abs(S[3] - yaw) < 0.002 &&
      Math.abs(S[4] - rect.sx) < 0.02 && Math.abs(S[5] - rect.maxX) < 0.02 && Math.abs(S[6] - rect.maxY) < 0.02 && Math.abs(S[7] - rect.minY) < 0.02) return;
    S[0] = kind; S[1] = x; S[2] = z; S[3] = yaw; S[4] = rect.sx; S[5] = rect.maxX; S[6] = rect.maxY; S[7] = rect.minY;
    // a little slack beyond the rect so small moves between rewrites never clip the drawn shape
    const n = cullConformIndices(g, kind, x, z, yaw, rect);
    (this.idxAttr as THREE.BufferAttribute).needsUpdate = true;
    this.geo.setDrawRange(0, n);
  }
  dispose(): void {
    this.geo.dispose();
  }
}
/** extra metres a patch covers beyond the box that asked for it (zones that follow an entity keep their patch) */
const CONFORM_MARGIN = 2;
/** patches kept for reuse; a frame that needs more falls back to the flat quad for the rest */
const CONFORM_ENTRIES = 16;
/** a patch of up to this many vertices may serve any box it covers (cheap to re-cut) ... */
const CONFORM_SMALL = 4096;
/** ... a larger one only a box that needs at least 1/CONFORM_OVERSIZE of it */
const CONFORM_OVERSIZE = 8;

/** one pooled decal; set shape then look every frame it is used */
export class DecalSlot {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly masked: THREE.ShaderMaterial;
  private clear?: THREE.ShaderMaterial;
  private readonly bounds = new THREE.Sphere();
  private readonly u: Record<string, THREE.IUniform>;
  private style = 0;
  /** layer lift above the floor (set by look) */
  private lift = 0.025;
  private conformed = false;
  private readonly rect: ShapeRect = { sx: 0, sy: 0, minX: 0, minY: 0, maxX: 0, maxY: 0 };
  private readonly box: Box = { x0: 0, z0: 0, x1: 0, z1: 0 };
  constructor(
    private readonly flatGeo: THREE.PlaneGeometry,
    base: THREE.ShaderMaterial,
    time: THREE.IUniform,
    private readonly pool: DecalPool,
  ) {
    const mat = this.masked = base.clone();
    mat.uniforms.uTime = time;
    Object.assign(mat.uniforms, pool.maskUniforms);
    this.u = mat.uniforms;
    // Three checks object bounds first. The flat quad's shared geometry
    // describes its UVs; the vertex shader places it over this slot's rect.
    this.mesh = Object.assign(new THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>(flatGeo, mat), {
      boundingSphere: this.bounds,
    });
    this.mesh.visible = false;
    this.mesh.matrixAutoUpdate = true;
  }

  get unmasked() {
    if (!this.clear) {
      this.clear = this.masked.clone();
      this.clear.fragmentShader = UNMASKED_FRAGMENT;
      this.clear.uniforms = this.u;
    }
    return this.clear;
  }

  useMask(active: boolean) {
    const material = active ? this.masked : this.unmasked;
    material.blending = this.mesh.material.blending;
    this.mesh.material = material;
  }

  dispose() {
    this.clear?.dispose();
    this.masked.dispose();
  }

  /** true while this decal draws on a conformed patch (tests and the dev harness read it) */
  get isConformed(): boolean {
    return this.conformed;
  }

  /**
   * Shape parameters by kind: circle (radius), ring (inner, outer), cone (range, arcDeg), line (length, width).
   * Style must be chosen first via look() when it changes the quad margin (target ring needs extra room).
   */
  shape(kind: number, x: number, z: number, yaw: number, a: number, b = 0): this {
    const sh = this.u.uShape.value as THREE.Vector4;
    const mn = this.u.uMin.value as THREE.Vector2;
    const mx = this.u.uMax.value as THREE.Vector2;
    const r = shapeRect(kind, a, b, this.style, this.rect);
    this.u.uKind.value = kind;
    sh.set(r.sx, r.sy, 0, 0);
    mn.set(r.minX, r.minY);
    mx.set(r.maxX, r.maxY);
    x = finiteOr(x, 0);
    z = finiteOr(z, 0);
    yaw = finiteOr(yaw, 0);
    const g = this.pool.ground;
    const L = this.pool.layout;
    const project = this.mesh.userData.afterSourceSpells || this.style === DS.zone;
    const receiver = L && this.pool.conform ? TerrainReceiver.for(L) : undefined;
    const box = rectBox(r, x, z, yaw, this.box);
    const entry = !this.pool.conform || !L ? null
      : receiver || project ? this.pool.projectFor(L, box, receiver)
      : !isFlatGround(g) && L.elevation ? this.pool.conformFor(L, kind, x, z, yaw, r, box) : null;
    if (entry) {
      if (!this.conformed) {
        this.mesh.position.set(0, 0, 0);
        this.mesh.rotation.set(0, 0, 0);
      }
      this.conformed = true;
      this.mesh.geometry = entry.geo;
      this.bounds.copy(entry.geo.boundingSphere!);
      // Exact receiver triangles only need a small separation from their own depth.
      const lift = receiver ? this.lift * .15 : this.lift;
      this.bounds.center.y += lift;
      this.u.uConform.value = 1;
      (this.u.uCenter.value as THREE.Vector2).set(x, z);
      this.u.uYaw.value = yaw;
      this.u.uLift.value = lift;
      return this;
    }
    if (this.conformed) {
      this.conformed = false;
      this.mesh.geometry = this.flatGeo;
      this.u.uConform.value = 0;
    }
    this.mesh.position.x = x;
    this.mesh.position.z = z;
    this.mesh.rotation.y = yaw;
    this.bounds.center.set((r.minX + r.maxX) / 2, 0, (r.minY + r.maxY) / 2);
    this.bounds.radius = Math.hypot(r.maxX - r.minX, r.maxY - r.minY) / 2;
    // flat floor under the shape: the decal sits at the highest tread it covers near its centre
    const a0 = Math.max(0.01, finiteOr(a, 0.01));
    this.mesh.position.y =
      (isFlatGround(g) ? 0 : groundUnder(g, x, z, kind === DK.line ? 0.5 : Math.min(a0, 2))) + this.lift;
    return this;
  }

  /** resolved sim shape, verbatim (telegraph honesty) */
  resolved(s: ResolvedShape): this {
    this.u.uLow.value = s.low ? 1 : 0;
    switch (s.kind) {
      case 'circle':
        return this.shape(DK.circle, s.pos.x, s.pos.z, s.yaw, s.radius ?? 0);
      case 'ring':
        return this.shape(DK.ring, s.pos.x, s.pos.z, s.yaw, s.inner ?? 0, s.outer ?? 0);
      case 'cone':
        return this.shape(DK.cone, s.pos.x, s.pos.z, s.yaw, s.range ?? 0, s.arcDeg ?? 90);
      default:
        return this.shape(DK.line, s.pos.x, s.pos.z, s.yaw, s.length ?? 0, s.width ?? 0);
    }
  }

  look(
    style: number,
    color: THREE.Color,
    rim: THREE.Color,
    progress: number,
    alpha: number,
    opts?: {
      pattern?: number;
      seed?: number;
      additive?: boolean;
      layer?: number;
      hostile?: boolean;
      verb?: Verb;
      severity?: number;
      pips?: number;
      fill?: number;
      urgent?: boolean;
      secondary?: Verb;
      gapEnd?: number;
      rankRims?: number;
    },
  ): this {
    this.style = style;
    this.u.uStyle.value = style;
    (this.u.uColor.value as THREE.Color).copy(color);
    (this.u.uRim.value as THREE.Color).copy(rim);
    this.u.uProgress.value = finiteOr(progress, 0);
    this.u.uAlpha.value = Math.max(0, Math.min(1, finiteOr(alpha, 0)));
    this.u.uPattern.value = opts?.pattern ?? 0;
    this.u.uSeed.value = opts?.seed ?? 0;
    this.u.uGapEnd.value = opts?.gapEnd ?? 0;
    this.u.uUrgent.value = opts?.urgent ? 1 : 0;
    this.u.uLow.value = 0;
    this.u.uSecondary.value = opts?.secondary ? VERBS.indexOf(opts.secondary) : -1;
    this.u.uVerb.value = VERBS.indexOf(opts?.verb ?? 'avoid');
    this.u.uSeverity.value = opts?.severity ?? 1;
    this.u.uPips.value = opts?.pips ?? 0;
    this.u.uMotion.value = this.pool.reduceMotion ? 0 : 1;
    this.u.uRankRims.value = opts?.rankRims ?? 0;
    this.u.uFlash.value = this.pool.reduceFlash ? 0 : 1;
    this.u.uFill.value = opts?.fill ?? 1;
    const profile = PROFILES[this.pool.layout?.theme.id ?? ''] ?? PROFILES['theme.moonwake'];
    this.u.uProfile.value.set(...profile);
    // Only the warning ink compensates for the scene exposure. Keep the source grade on the scenery.
    const theme = this.pool.layout?.theme.id;
    this.u.uInkGain.value = theme === 'theme.crags' ? 3.5 : theme === 'theme.reliquary' ? 2.1 : 1;
    // hostile telegraphs always get the contrast underlay; zones opt in (additive looks cannot darken, so never)
    this.u.uHostile.value =
      !opts?.additive && (style === DS.teleHostile || (style === DS.zone && opts?.hostile === true)) ? 1 : 0;
    const layer = opts?.layer ?? 0;
    const mat = this.mesh.material;
    const blending = opts?.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (mat.blending !== blending) mat.blending = blending;
    this.lift = this.u.uHostile.value ? 0.05 : 0.025 + layer * 0.006;
    this.u.uLift.value = this.lift;
    if (!this.conformed) this.mesh.position.y = this.lift;
    // Draw cues after spell FX, still testing the depth of actors in front.
    const priority = this.u.uHostile.value ? (opts?.urgent ? 4 : 3)
      : style === DS.placement ? 2 : style === DS.teleFriendly ? 1 : 0;
    this.mesh.renderOrder = priority ? SOURCE_SPELL_ORDER + 4 + priority : 4 + Math.min(2, layer);
    this.mesh.userData.afterSourceSpells = priority > 0;
    this.mesh.visible = true;
    return this;
  }
}

/** immediate-mode decal pool: begin() each frame, next() per decal, end() hides the rest */
// With no hazards riskAt is exactly 2 everywhere. Leaving the twelve uniform
// mask entries out of this program also avoids copying them into each fragment.
const UNMASKED_FRAGMENT = FRAG.replace(RISK_GLSL, 'float riskAt(vec2 world,float pad){return 2.;}');
const PROFILES: Record<string, [number, number, number]> = {
  'theme.emberfall': [0.5, 0.85, 1],
  'theme.reliquary': [0.34, 0.98, 1],
  'theme.moonwake': [0.34, 0.90, 1],
  'theme.steppe': [0.45, 0.98, 1],
  'theme.tallowgate': [0.4, 0.94, 1],
  'theme.crags': [0.55, 0.99, 1],
};
export class DecalPool {
  reduceFlash = false;
  reduceMotion = false;
  readonly maskUniforms = {
    uMaskCount: { value: 0 },
    uExtraRisk: { value: 2 },
    uMasks: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) },
    uSizes: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) },
  };
  setMasks(hazards: readonly { shape: ResolvedShape; priority: number }[]) {
    const u = this.maskUniforms;
    const wasMasked = u.uMaskCount.value > 0;
    u.uMaskCount.value = Math.min(12, hazards.length);
    if (wasMasked !== (hazards.length > 0))
      for (let i = 0; i < this.used; i++) this.slots[i].useMask(hazards.length > 0);
    u.uExtraRisk.value = 2;
    for (let i = 0; i < hazards.length; i++) {
      const { shape: s, priority } = hazards[i];
      if (i >= 12) {
        u.uExtraRisk.value = Math.min(u.uExtraRisk.value, priority);
        continue;
      }
      u.uMasks.value[i].set(s.pos.x, s.pos.z, Math.sin(s.yaw), Math.cos(s.yaw));
      u.uSizes.value[i].set(
        DK[s.kind],
        s.radius ?? s.inner ?? s.range ?? s.length ?? 0,
        s.outer ?? s.width ?? ((s.arcDeg ?? 90) * Math.PI) / 360,
        priority,
      );
    }
  }

  private readonly slots: DecalSlot[] = [];
  private used = 0;
  private attached = 0;
  private readonly geo = new THREE.PlaneGeometry(1, 1);
  private readonly base: THREE.ShaderMaterial;
  private warmMeshes?: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[];
  private warmProjection?: THREE.BufferGeometry;
  /** floor height lookup of the bound layout (decals are placed on it) */
  ground: GroundFn = () => 0;
  /** the bound layout: with elevation, decals over uneven floor are drawn on conformed patches */
  layout: DungeonLayout | null = null;
  /** dev switch: false forces the old single flat quad everywhere (before/after shots) */
  conform = true;
  private frame = 0;
  private readonly entries: ConformEntry[] = [];
  private floor?: ProjectionPatches;
  /** the layout the kept patches were built for */
  private entriesFor: DungeonLayout | null = null;
  constructor(private readonly parent: THREE.Object3D, capacity: number, time: THREE.IUniform) {
    this.base = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uGapEnd: { value: 0 },
        uUrgent: { value: 0 },
        uVerb: { value: 0 },
        uSecondary: { value: -1 },
        uSeverity: { value: 1 },
        uPips: { value: 0 },
        uFlash: { value: 1 },
        uMotion: { value: 1 },
        uRankRims: { value: 0 },
        uFill: { value: 1 },
        uInkGain: { value: 1 },
        uProfile: { value: new THREE.Vector3(0.34, 0.72, 0) },
        uMin: { value: new THREE.Vector2(-1, -1) },
        uMax: { value: new THREE.Vector2(1, 1) },
        uKind: { value: 0 },
        uShape: { value: new THREE.Vector4(1, 0, 0, 0) },
        uStyle: { value: 0 },
        uColor: { value: new THREE.Color() },
        uRim: { value: new THREE.Color() },
        uProgress: { value: 0 },
        uAlpha: { value: 1 },
        uTime: time,
        uPattern: { value: 0 },
        uSeed: { value: 0 },
        uHostile: { value: 0 },
        uLow: { value: 0 },
        uConform: { value: 0 },
        uCenter: { value: new THREE.Vector2() },
        uYaw: { value: 0 },
        uLift: { value: 0.025 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < capacity; i++) {
      const s = new DecalSlot(this.geo, this.base, time, this);
      this.slots.push(s);
    }
  }
  begin(): void {
    this.used = 0;
    this.frame++;
    // patches belong to one layout: a new run (or teardown) releases the previous run's buffers and its floor model
    if (this.entriesFor !== this.layout) {
      this.floor?.clear();
      this.floor = undefined;
      for (const e of this.entries) e.dispose();
      this.entries.length = 0;
      this.entriesFor = this.layout;
    }
  }

  projectFor(L: DungeonLayout, box: Box, receiver?: TerrainReceiver) {
    if (receiver) return receiver.patches.patch(box, this.frame);
    if (!needsProjection(L, box)) return null;
    this.floor ??= new ProjectionPatches(bounds => floorTriangles(L, bounds));
    return this.floor.patch(box, this.frame);
  }

  /**
   * A conformed patch for this shape when the floor under it is uneven (null: flat floor, or every patch is already
   * taken this frame, in which case the decal keeps the flat quad). Patches are reused while the box stays inside
   * them, so a static or slowly moving decal costs nothing after its first frame.
   */
  conformFor(
    L: DungeonLayout,
    kind: number,
    x: number,
    z: number,
    yaw: number,
    rect: ShapeRect,
    box: Box,
  ): ConformEntry | null {
    if (!floorVariesUnder(L, box)) return null;
    // the tightest free patch that covers the box
    let pick: ConformEntry | null = null;
    let best = Infinity;
    for (const e of this.entries) {
      if (e.usedFrame === this.frame) continue;
      const f = e.fit(L, box);
      if (f < best) {
        best = f;
        pick = e;
      }
    }
    if (!pick) {
      if (this.entries.length < CONFORM_ENTRIES) {
        pick = new ConformEntry();
        this.entries.push(pick);
      } else {
        for (const e of this.entries) if (e.usedFrame !== this.frame && (!pick || e.lastUse < pick.lastUse)) pick = e;
        if (!pick) return null;
      }
      pick.build(L, box);
    }
    pick.usedFrame = this.frame;
    pick.lastUse = this.frame;
    pick.shape(kind, x, z, yaw, rect);
    return pick;
  }
  next(): DecalSlot | null {
    if (this.used >= this.slots.length) return null;
    const slot = this.slots[this.used++];
    slot.useMask(this.maskUniforms.uMaskCount.value > 0);
    if (this.used > this.attached) {
      this.parent.add(slot.mesh);
      this.attached = this.used;
    }
    return slot;
  }
  end(): void {
    while (this.attached > this.used) {
      const mesh = this.slots[--this.attached].mesh;
      mesh.visible = false;
      mesh.removeFromParent();
    }
  }
  get shaderSample() { return this.slots[0].mesh; }
  shaderSamples(native=false) {
    if (!this.warmMeshes) {
      this.warmMeshes = [];
      // Warm both blend modes with and without hazard masks.
      const slot = this.slots[0];
      for (const blending of [THREE.NormalBlending, THREE.AdditiveBlending]) {
        for (const source of [slot.masked, slot.unmasked]) {
          const material = this.base.clone();
          material.fragmentShader = source.fragmentShader;
          // The native translator emits constants for missing uniforms. Use the
          // live mask bindings so the warmed shaders match the combat shaders.
          material.uniforms = source.uniforms;
          material.blending = blending;
          this.warmMeshes.push(new THREE.Mesh(this.geo, material));
        }
      }
    }
    if (!native) return this.warmMeshes;
    // r185 keys the pipeline by all attributes, even unused normals. Terrain
    // projections are unindexed triangles with positions and UVs only.
    if (!this.warmProjection) {
      this.warmProjection = this.geo.toNonIndexed();
      this.warmProjection.deleteAttribute('normal');
    }
    return [...this.warmMeshes,...this.warmMeshes.map(m=>new THREE.Mesh(this.warmProjection,m.material))];
  }
  /** show every look once so all program variants compile before play */
  warm(): void {
    const c = new THREE.Color(1, 1, 1);
    this.begin();
    for (let s = 0; s <= DS.mark; s++) this.next()?.look(s, c, c, 0.5, 1).shape(DK.circle, 0, 0, 0, 1, 0.2);
  }
  dispose(): void {
    for (const mesh of this.warmMeshes ?? []) mesh.material.dispose();
    this.warmProjection?.dispose();
    this.floor?.clear();
    this.geo.dispose();
    this.base.dispose();
    for (const e of this.entries) e.dispose();
    this.entries.length = 0;
    for (const s of this.slots) {
      s.mesh.removeFromParent();
      s.dispose();
    }
  }
}
