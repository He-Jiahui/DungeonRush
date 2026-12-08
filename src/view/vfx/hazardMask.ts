// Local-space hit tests shared by the conformed decals and the raised spell surfaces.
export const RISK_GLSL = /* glsl */ `
uniform int uMaskCount;
uniform float uExtraRisk;
uniform vec4 uMasks[12], uSizes[12];
float riskAt(vec2 world,float pad){float risk=uExtraRisk;
 for(int i=0;i<12;i++){if(i>=uMaskCount)break;vec4 m=uMasks[i],s=uSizes[i];vec2 v=world-m.xy;vec2 q=vec2(dot(v,vec2(m.w,-m.z)),dot(v,m.zw));float dist=length(q);bool hit=false;
 if(s.x<.5)hit=dist<=s.y+pad;else if(s.x<1.5)hit=dist<=s.z+pad&&dist>=s.y-pad;else if(s.x<2.5)hit=dist<=s.y+pad&&(dist<=pad||abs(atan(q.x,q.y))<=s.z+asin(min(1.,pad/max(.001,dist))));else hit=q.y>=-pad&&q.y<=s.y+pad&&abs(q.x)<=s.z*.5+pad;
 if(hit)risk=min(risk,s.w);}return risk;}
`;
