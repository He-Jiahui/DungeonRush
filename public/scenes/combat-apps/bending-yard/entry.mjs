// Source revision pinned by assets/combat-stages/apps.json.
var bn={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Sn={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Yf=0,Ou=1,$f=2;var Qa=1,zl=2,kr=3,Gn=0,xi=1,At=2,Yi=0,_i=1,Kt=2,ku=3,Bu=4,Vl=5;var gn=100,Zf=101,Kf=102,Jf=103,jf=104,Qf=200,eo=201,ep=202,tp=203,dl=204,zs=205,ip=206,np=207,sp=208,rp=209,ap=210,op=211,lp=212,cp=213,hp=214,fl=0,pl=1,ml=2,Vs=3,gl=4,vl=5,yl=6,_l=7,to=0,up=1,dp=2,sn=0,io=1,no=2,so=3,Qs=4,ro=5,ao=6,oo=7,Su="attached",fp="detached",zu=300,xs=301,er=302,bs=303,Gl=304,lo=306,vn=1e3,yi=1001,xl=1002,Zt=1003,pp=1004;var co=1005;var Ut=1006,Hl=1007;var rn=1008;var Ci=1009,Vu=1010,Gu=1011,Br=1012,Wl=1013,an=1014,mi=1015,zt=1016,Xl=1017,ql=1018,zr=1020,Hu=35902,Wu=35899,Xu=1021,qu=1022,ki=1023,yn=1026,Ss=1027,Yl=1028,$l=1029,ws=1030,Zl=1031;var Kl=1033,ho=33776,uo=33777,fo=33778,po=33779,Jl=35840,jl=35841,Ql=35842,ec=35843,tc=36196,ic=37492,nc=37496,sc=37488,rc=37489,mo=37490,ac=37491,oc=37808,lc=37809,cc=37810,hc=37811,uc=37812,dc=37813,fc=37814,pc=37815,mc=37816,gc=37817,vc=37818,yc=37819,_c=37820,xc=37821,bc=36492,Sc=36494,wc=36495,Mc=36283,Tc=36284,go=36285,Ac=36286,mp=2200,Ec=2201,gp=2202,_a=2300,bl=2301,ul=2302,wu=2303,Os=2400,ks=2401,xa=2402,Cc=2500,vp=2501;var yp=3200,Yu=3201;var Vr=0,_p=1,$n="",pt="srgb",Gs="srgb-linear",ba="linear",ht="srgb";var Ns=7680;var Mu=519,xp=512,bp=513,Sp=514,Rc=515,wp=516,Mp=517,Pc=518,Tp=519,Tu=35044,wn=35048;var $u="300 es",tn=2e3,Sr=2001;function w0(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function M0(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function wr(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function Ap(){let r=wr("canvas");return r.style.display="block",r}var af={},Mr=null;function Zu(...r){let e="THREE."+r.shift();Mr?Mr("log",e,...r):console.log(e,...r)}function Ep(r){let e=r[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=r[1];t&&t.isStackTrace?r[0]+=" "+t.getLocation():r[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return r}function Re(...r){r=Ep(r);let e="THREE."+r.shift();if(Mr)Mr("warn",e,...r);else{let t=r[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...r)}}function Ne(...r){r=Ep(r);let e="THREE."+r.shift();if(Mr)Mr("error",e,...r);else{let t=r[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...r)}}function Bs(...r){let e=r.join(" ");e in af||(af[e]=!0,Re(...r))}function Cp(r,e,t){return new Promise(function(i,n){function s(){switch(r.clientWaitSync(e,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:n();break;case r.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}var Rp={[fl]:pl,[ml]:yl,[gl]:_l,[Vs]:vl,[pl]:fl,[yl]:ml,[_l]:gl,[vl]:Vs},Wi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let n=i[e];if(n!==void 0){let s=n.indexOf(t);s!==-1&&n.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let n=i.slice(0);for(let s=0,a=n.length;s<a;s++)n[s].call(this,e);e.target=null}}},di=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],of=1234567,va=Math.PI/180,Hs=180/Math.PI;function Ms(){let r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(di[r&255]+di[r>>8&255]+di[r>>16&255]+di[r>>24&255]+"-"+di[e&255]+di[e>>8&255]+"-"+di[e>>16&15|64]+di[e>>24&255]+"-"+di[t&63|128]+di[t>>8&255]+"-"+di[t>>16&255]+di[t>>24&255]+di[i&255]+di[i>>8&255]+di[i>>16&255]+di[i>>24&255]).toLowerCase()}function Je(r,e,t){return Math.max(e,Math.min(t,r))}function Ku(r,e){return(r%e+e)%e}function T0(r,e,t,i,n){return i+(r-e)*(n-i)/(t-e)}function A0(r,e,t){return r!==e?(t-r)/(e-r):0}function ya(r,e,t){return(1-t)*r+t*e}function E0(r,e,t,i){return ya(r,e,1-Math.exp(-t*i))}function C0(r,e=1){return e-Math.abs(Ku(r,e*2)-e)}function R0(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*(3-2*r))}function P0(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*r*(r*(r*6-15)+10))}function I0(r,e){return r+Math.floor(Math.random()*(e-r+1))}function D0(r,e){return r+Math.random()*(e-r)}function L0(r){return r*(.5-Math.random())}function F0(r){r!==void 0&&(of=r);let e=of+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function U0(r){return r*va}function N0(r){return r*Hs}function O0(r){return(r&r-1)===0&&r!==0}function k0(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))}function B0(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function z0(r,e,t,i,n){let s=Math.cos,a=Math.sin,o=s(t/2),l=a(t/2),c=s((e+i)/2),h=a((e+i)/2),u=s((e-i)/2),d=a((e-i)/2),f=s((i-e)/2),p=a((i-e)/2);switch(n){case"XYX":r.set(o*h,l*u,l*d,o*c);break;case"YZY":r.set(l*d,o*h,l*u,o*c);break;case"ZXZ":r.set(l*u,l*d,o*h,o*c);break;case"XZX":r.set(o*h,l*p,l*f,o*c);break;case"YXY":r.set(l*f,o*h,l*p,o*c);break;case"ZYZ":r.set(l*p,l*f,o*h,o*c);break;default:Re("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function _r(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function vi(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var je={DEG2RAD:va,RAD2DEG:Hs,generateUUID:Ms,clamp:Je,euclideanModulo:Ku,mapLinear:T0,inverseLerp:A0,lerp:ya,damp:E0,pingpong:C0,smoothstep:R0,smootherstep:P0,randInt:I0,randFloat:D0,randFloatSpread:L0,seededRandom:F0,degToRad:U0,radToDeg:N0,isPowerOfTwo:O0,ceilPowerOfTwo:k0,floorPowerOfTwo:B0,setQuaternionFromProperEuler:z0,normalize:vi,denormalize:_r},ve=class r{static{r.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,n=e.elements;return this.x=n[0]*t+n[3]*i+n[6],this.y=n[1]*t+n[4]*i+n[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),n=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*i-a*n+e.x,this.y=s*n+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},st=class{constructor(e=0,t=0,i=0,n=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=n}static slerpFlat(e,t,i,n,s,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],d=s[a+0],f=s[a+1],p=s[a+2],y=s[a+3];if(u!==y||l!==d||c!==f||h!==p){let g=l*d+c*f+h*p+u*y;g<0&&(d=-d,f=-f,p=-p,y=-y,g=-g);let m=1-o;if(g<.9995){let b=Math.acos(g),S=Math.sin(b);m=Math.sin(m*b)/S,o=Math.sin(o*b)/S,l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+y*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+y*o;let b=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=b,c*=b,h*=b,u*=b}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,n,s,a){let o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=s[a],d=s[a+1],f=s[a+2],p=s[a+3];return e[t]=o*p+h*u+l*f-c*d,e[t+1]=l*p+h*d+c*u-o*f,e[t+2]=c*p+h*f+o*d-l*u,e[t+3]=h*p-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,n){return this._x=e,this._y=t,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,n=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(s/2),d=l(i/2),f=l(n/2),p=l(s/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Re("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,n=Math.sin(i);return this._x=e.x*n,this._y=e.y*n,this._z=e.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],n=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=i+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(s-c)*f,this._z=(a-n)*f}else if(i>o&&i>u){let f=2*Math.sqrt(1+i-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(n+a)/f,this._z=(s+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-i-u);this._w=(s-c)/f,this._x=(n+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-o);this._w=(a-n)/f,this._x=(s+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Je(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let n=Math.min(1,t/i);return this.slerp(e,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,n=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+n*c-s*l,this._y=n*h+a*l+s*o-i*c,this._z=s*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-s*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,n=e._y,s=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,n=-n,s=-s,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+n*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+n*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(n*Math.sin(e),n*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},T=class r{static{r.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(lf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(lf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,n=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*n,this.y=s[1]*t+s[4]*i+s[7]*n,this.z=s[2]*t+s[5]*i+s[8]*n,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,n=this.z,s=e.elements,a=1/(s[3]*t+s[7]*i+s[11]*n+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*n+s[12])*a,this.y=(s[1]*t+s[5]*i+s[9]*n+s[13])*a,this.z=(s[2]*t+s[6]*i+s[10]*n+s[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,n=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*n-o*i),h=2*(o*t-s*n),u=2*(s*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-s*u,this.z=n+l*u+s*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,n=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*n,this.y=s[1]*t+s[5]*i+s[9]*n,this.z=s[2]*t+s[6]*i+s[10]*n,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,n=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=n*l-s*o,this.y=s*a-i*l,this.z=i*o-n*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return $h.copy(this).projectOnVector(e),this.sub($h)}reflect(e){return this.sub($h.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,n=this.z-e.z;return t*t+i*i+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let n=Math.sin(t)*e;return this.x=n*Math.sin(i),this.y=Math.cos(t)*e,this.z=n*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),n=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=n,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},$h=new T,lf=new st,Ge=class r{static{r.prototype.isMatrix3=!0}constructor(e,t,i,n,s,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,n,s,a,o,l,c)}set(e,t,i,n,s,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=n,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,n=t.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],p=i[8],y=n[0],g=n[3],m=n[6],b=n[1],S=n[4],x=n[7],E=n[2],M=n[5],C=n[8];return s[0]=a*y+o*b+l*E,s[3]=a*g+o*S+l*M,s[6]=a*m+o*x+l*C,s[1]=c*y+h*b+u*E,s[4]=c*g+h*S+u*M,s[7]=c*m+h*x+u*C,s[2]=d*y+f*b+p*E,s[5]=d*g+f*S+p*M,s[8]=d*m+f*x+p*C,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],n=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*s*h+i*o*l+n*s*c-n*a*l}invert(){let e=this.elements,t=e[0],i=e[1],n=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*s,f=c*s-a*l,p=t*u+i*d+n*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return e[0]=u*y,e[1]=(n*c-h*i)*y,e[2]=(o*i-n*a)*y,e[3]=d*y,e[4]=(h*t-n*l)*y,e[5]=(n*s-o*t)*y,e[6]=f*y,e[7]=(i*l-c*t)*y,e[8]=(a*t-i*s)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,n,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-n*c,n*l,-n*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Bs("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Zh.makeScale(e,t)),this}rotate(e){return Bs("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Zh.makeRotation(-e)),this}translate(e,t){return Bs("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Zh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let n=0;n<9;n++)if(t[n]!==i[n])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Zh=new Ge,cf=new Ge().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),hf=new Ge().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function V0(){let r={enabled:!0,workingColorSpace:Gs,spaces:{},convert:function(n,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===ht&&(n.r=Vn(n.r),n.g=Vn(n.g),n.b=Vn(n.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[s].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ht&&(n.r=xr(n.r),n.g=xr(n.g),n.b=xr(n.b))),n},workingToColorSpace:function(n,s){return this.convert(n,this.workingColorSpace,s)},colorSpaceToWorking:function(n,s){return this.convert(n,s,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===$n?ba:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,s=this.workingColorSpace){return n.fromArray(this.spaces[s].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,s,a){return n.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(n,s){return Bs("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),r.workingToColorSpace(n,s)},toWorkingColorSpace:function(n,s){return Bs("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),r.colorSpaceToWorking(n,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return r.define({[Gs]:{primaries:e,whitePoint:i,transfer:ba,toXYZ:cf,fromXYZ:hf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:pt},outputColorSpaceConfig:{drawingBufferColorSpace:pt}},[pt]:{primaries:e,whitePoint:i,transfer:ht,toXYZ:cf,fromXYZ:hf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:pt}}}),r}var Ve=V0();function Vn(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function xr(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var rr,Sl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{rr===void 0&&(rr=wr("canvas")),rr.width=e.width,rr.height=e.height;let n=rr.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),i=rr}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=wr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let n=i.getImageData(0,0,e.width,e.height),s=n.data;for(let a=0;a<s.length;a++)s[a]=Vn(s[a]/255)*255;return i.putImageData(n,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Vn(t[i]/255)*255):t[i]=Vn(t[i]);return{data:t,width:e.width,height:e.height}}else return Re("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},G0=0,Tr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:G0++}),this.uuid=Ms(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let s;if(Array.isArray(n)){s=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?s.push(Kh(n[a].image)):s.push(Kh(n[a]))}else s=Kh(n);i.url=s}return t||(e.images[this.uuid]=i),i}};function Kh(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?Sl.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(Re("Texture: Unable to serialize Texture."),{})}var H0=0,Jh=new T,li=class r extends Wi{constructor(e=r.DEFAULT_IMAGE,t=r.DEFAULT_MAPPING,i=yi,n=yi,s=Ut,a=rn,o=ki,l=Ci,c=r.DEFAULT_ANISOTROPY,h=$n){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:H0++}),this.uuid=Ms(),this.name="",this.source=new Tr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ve(0,0),this.repeat=new ve(1,1),this.center=new ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ge,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Jh).x}get height(){return this.source.getSize(Jh).y}get depth(){return this.source.getSize(Jh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Re(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let n=this[t];if(n===void 0){Re(`Texture.setValues(): property '${t}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==zu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case vn:e.x=e.x-Math.floor(e.x);break;case yi:e.x=e.x<0?0:1;break;case xl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case vn:e.y=e.y-Math.floor(e.y);break;case yi:e.y=e.y<0?0:1;break;case xl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};li.DEFAULT_IMAGE=null;li.DEFAULT_MAPPING=zu;li.DEFAULT_ANISOTROPY=1;var rt=class r{static{r.prototype.isVector4=!0}constructor(e=0,t=0,i=0,n=1){this.x=e,this.y=t,this.z=i,this.w=n}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,n){return this.x=e,this.y=t,this.z=i,this.w=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,n=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*n+a[12]*s,this.y=a[1]*t+a[5]*i+a[9]*n+a[13]*s,this.z=a[2]*t+a[6]*i+a[10]*n+a[14]*s,this.w=a[3]*t+a[7]*i+a[11]*n+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,n,s,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],y=l[2],g=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(c+1)/2,x=(f+1)/2,E=(m+1)/2,M=(h+d)/4,C=(u+y)/4,v=(p+g)/4;return S>x&&S>E?S<.01?(i=0,n=.707106781,s=.707106781):(i=Math.sqrt(S),n=M/i,s=C/i):x>E?x<.01?(i=.707106781,n=0,s=.707106781):(n=Math.sqrt(x),i=M/n,s=v/n):E<.01?(i=.707106781,n=.707106781,s=0):(s=Math.sqrt(E),i=C/s,n=v/s),this.set(i,n,s,t),this}let b=Math.sqrt((g-p)*(g-p)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(g-p)/b,this.y=(u-y)/b,this.z=(d-h)/b,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this.w=Je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this.w=Je(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},wl=class extends Wi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ut,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new rt(0,0,e,t),this.scissorTest=!1,this.viewport=new rt(0,0,e,t),this.textures=[];let n={width:e,height:t,depth:i.depth},s=new li(n),a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Ut,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let n=0,s=this.textures.length;n<s;n++)this.textures[n].image.width=e,this.textures[n].image.height=t,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Tr(n)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Pt=class extends wl{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Sa=class extends li{constructor(e=null,t=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:n},this.magFilter=Zt,this.minFilter=Zt,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ml=class extends li{constructor(e=null,t=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:n},this.magFilter=Zt,this.minFilter=Zt,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ae=class r{static{r.prototype.isMatrix4=!0}constructor(e,t,i,n,s,a,o,l,c,h,u,d,f,p,y,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,n,s,a,o,l,c,h,u,d,f,p,y,g)}set(e,t,i,n,s,a,o,l,c,h,u,d,f,p,y,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=n,m[1]=s,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=p,m[11]=y,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,n=1/ar.setFromMatrixColumn(e,0).length(),s=1/ar.setFromMatrixColumn(e,1).length(),a=1/ar.setFromMatrixColumn(e,2).length();return t[0]=i[0]*n,t[1]=i[1]*n,t[2]=i[2]*n,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,n=e.y,s=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let d=a*h,f=a*u,p=o*h,y=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+p*c,t[5]=d-y*c,t[9]=-o*l,t[2]=y-d*c,t[6]=p+f*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,p=c*h,y=c*u;t[0]=d+y*o,t[4]=p*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-p,t[6]=y+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,p=c*h,y=c*u;t[0]=d-y*o,t[4]=-a*u,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*h,t[9]=y-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*h,f=a*u,p=o*h,y=o*u;t[0]=l*h,t[4]=p*c-f,t[8]=d*c+y,t[1]=l*u,t[5]=y*c+d,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,f=a*c,p=o*l,y=o*c;t[0]=l*h,t[4]=y-d*u,t[8]=p*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+p,t[10]=d-y*u}else if(e.order==="XZY"){let d=a*l,f=a*c,p=o*l,y=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+y,t[5]=a*h,t[9]=f*u-p,t[2]=p*u-f,t[6]=o*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(W0,e,X0)}lookAt(e,t,i){let n=this.elements;return Ui.subVectors(e,t),Ui.lengthSq()===0&&(Ui.z=1),Ui.normalize(),ns.crossVectors(i,Ui),ns.lengthSq()===0&&(Math.abs(i.z)===1?Ui.x+=1e-4:Ui.z+=1e-4,Ui.normalize(),ns.crossVectors(i,Ui)),ns.normalize(),Oo.crossVectors(Ui,ns),n[0]=ns.x,n[4]=Oo.x,n[8]=Ui.x,n[1]=ns.y,n[5]=Oo.y,n[9]=Ui.y,n[2]=ns.z,n[6]=Oo.z,n[10]=Ui.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,n=t.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],p=i[2],y=i[6],g=i[10],m=i[14],b=i[3],S=i[7],x=i[11],E=i[15],M=n[0],C=n[4],v=n[8],A=n[12],I=n[1],P=n[5],L=n[9],B=n[13],k=n[2],U=n[6],V=n[10],X=n[14],Q=n[3],ie=n[7],le=n[11],ye=n[15];return s[0]=a*M+o*I+l*k+c*Q,s[4]=a*C+o*P+l*U+c*ie,s[8]=a*v+o*L+l*V+c*le,s[12]=a*A+o*B+l*X+c*ye,s[1]=h*M+u*I+d*k+f*Q,s[5]=h*C+u*P+d*U+f*ie,s[9]=h*v+u*L+d*V+f*le,s[13]=h*A+u*B+d*X+f*ye,s[2]=p*M+y*I+g*k+m*Q,s[6]=p*C+y*P+g*U+m*ie,s[10]=p*v+y*L+g*V+m*le,s[14]=p*A+y*B+g*X+m*ye,s[3]=b*M+S*I+x*k+E*Q,s[7]=b*C+S*P+x*U+E*ie,s[11]=b*v+S*L+x*V+E*le,s[15]=b*A+S*B+x*X+E*ye,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],n=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],p=e[3],y=e[7],g=e[11],m=e[15],b=l*f-c*d,S=o*f-c*u,x=o*d-l*u,E=a*f-c*h,M=a*d-l*h,C=a*u-o*h;return t*(y*b-g*S+m*x)-i*(p*b-g*E+m*M)+n*(p*S-y*E+m*C)-s*(p*x-y*M+g*C)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],n=e[8],s=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-i*(s*h-o*l)+n*(s*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let n=this.elements;return e.isVector3?(n[12]=e.x,n[13]=e.y,n[14]=e.z):(n[12]=e,n[13]=t,n[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],n=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],p=e[12],y=e[13],g=e[14],m=e[15],b=t*o-i*a,S=t*l-n*a,x=t*c-s*a,E=i*l-n*o,M=i*c-s*o,C=n*c-s*l,v=h*y-u*p,A=h*g-d*p,I=h*m-f*p,P=u*g-d*y,L=u*m-f*y,B=d*m-f*g,k=b*B-S*L+x*P+E*I-M*A+C*v;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let U=1/k;return e[0]=(o*B-l*L+c*P)*U,e[1]=(n*L-i*B-s*P)*U,e[2]=(y*C-g*M+m*E)*U,e[3]=(d*M-u*C-f*E)*U,e[4]=(l*I-a*B-c*A)*U,e[5]=(t*B-n*I+s*A)*U,e[6]=(g*x-p*C-m*S)*U,e[7]=(h*C-d*x+f*S)*U,e[8]=(a*L-o*I+c*v)*U,e[9]=(i*I-t*L-s*v)*U,e[10]=(p*M-y*x+m*b)*U,e[11]=(u*x-h*M-f*b)*U,e[12]=(o*A-a*P-l*v)*U,e[13]=(t*P-i*A+n*v)*U,e[14]=(y*S-p*E-g*b)*U,e[15]=(h*E-u*S+d*b)*U,this}scale(e){let t=this.elements,i=e.x,n=e.y,s=e.z;return t[0]*=i,t[4]*=n,t[8]*=s,t[1]*=i,t[5]*=n,t[9]*=s,t[2]*=i,t[6]*=n,t[10]*=s,t[3]*=i,t[7]*=n,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],n=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,n))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),n=Math.sin(t),s=1-i,a=e.x,o=e.y,l=e.z,c=s*a,h=s*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,n,s,a){return this.set(1,i,s,0,e,1,a,0,t,n,1,0,0,0,0,1),this}compose(e,t,i){let n=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,h=a+a,u=o+o,d=s*c,f=s*h,p=s*u,y=a*h,g=a*u,m=o*u,b=l*c,S=l*h,x=l*u,E=i.x,M=i.y,C=i.z;return n[0]=(1-(y+m))*E,n[1]=(f+x)*E,n[2]=(p-S)*E,n[3]=0,n[4]=(f-x)*M,n[5]=(1-(d+m))*M,n[6]=(g+b)*M,n[7]=0,n[8]=(p+S)*C,n[9]=(g-b)*C,n[10]=(1-(d+y))*C,n[11]=0,n[12]=e.x,n[13]=e.y,n[14]=e.z,n[15]=1,this}decompose(e,t,i){let n=this.elements;e.x=n[12],e.y=n[13],e.z=n[14];let s=this.determinantAffine();if(s===0)return i.set(1,1,1),t.identity(),this;let a=ar.set(n[0],n[1],n[2]).length(),o=ar.set(n[4],n[5],n[6]).length(),l=ar.set(n[8],n[9],n[10]).length();s<0&&(a=-a),ji.copy(this);let c=1/a,h=1/o,u=1/l;return ji.elements[0]*=c,ji.elements[1]*=c,ji.elements[2]*=c,ji.elements[4]*=h,ji.elements[5]*=h,ji.elements[6]*=h,ji.elements[8]*=u,ji.elements[9]*=u,ji.elements[10]*=u,t.setFromRotationMatrix(ji),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,n,s,a,o=tn,l=!1){let c=this.elements,h=2*s/(t-e),u=2*s/(i-n),d=(t+e)/(t-e),f=(i+n)/(i-n),p,y;if(l)p=s/(a-s),y=a*s/(a-s);else if(o===tn)p=-(a+s)/(a-s),y=-2*a*s/(a-s);else if(o===Sr)p=-a/(a-s),y=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,n,s,a,o=tn,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-n),d=-(t+e)/(t-e),f=-(i+n)/(i-n),p,y;if(l)p=1/(a-s),y=a/(a-s);else if(o===tn)p=-2/(a-s),y=-(a+s)/(a-s);else if(o===Sr)p=-1/(a-s),y=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let n=0;n<16;n++)if(t[n]!==i[n])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ar=new T,ji=new Ae,W0=new T(0,0,0),X0=new T(1,1,1),ns=new T,Oo=new T,Ui=new T,uf=new Ae,df=new st,Ht=class r{constructor(e=0,t=0,i=0,n=r.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=n}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,n=this._order){return this._x=e,this._y=t,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let n=e.elements,s=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],d=n[6],f=n[10];switch(t){case"XYZ":this._y=Math.asin(Je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Je(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Je(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Re("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return uf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(uf,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return df.setFromEuler(this),this.setFromQuaternion(df,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ht.DEFAULT_ORDER="XYZ";var Ar=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},q0=0,ff=new T,or=new st,Fn=new Ae,ko=new T,la=new T,Y0=new T,$0=new st,pf=new T(1,0,0),mf=new T(0,1,0),gf=new T(0,0,1),vf={type:"added"},Z0={type:"removed"},lr={type:"childadded",child:null},jh={type:"childremoved",child:null},mt=class r extends Wi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:q0++}),this.uuid=Ms(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let e=new T,t=new Ht,i=new st,n=new T(1,1,1);function s(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Ae},normalMatrix:{value:new Ge}}),this.matrix=new Ae,this.matrixWorld=new Ae,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ar,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return or.setFromAxisAngle(e,t),this.quaternion.multiply(or),this}rotateOnWorldAxis(e,t){return or.setFromAxisAngle(e,t),this.quaternion.premultiply(or),this}rotateX(e){return this.rotateOnAxis(pf,e)}rotateY(e){return this.rotateOnAxis(mf,e)}rotateZ(e){return this.rotateOnAxis(gf,e)}translateOnAxis(e,t){return ff.copy(e).applyQuaternion(this.quaternion),this.position.add(ff.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(pf,e)}translateY(e){return this.translateOnAxis(mf,e)}translateZ(e){return this.translateOnAxis(gf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Fn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?ko.copy(e):ko.set(e,t,i);let n=this.parent;this.updateWorldMatrix(!0,!1),la.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fn.lookAt(la,ko,this.up):Fn.lookAt(ko,la,this.up),this.quaternion.setFromRotationMatrix(Fn),n&&(Fn.extractRotation(n.matrixWorld),or.setFromRotationMatrix(Fn),this.quaternion.premultiply(or.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ne("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(vf),lr.child=e,this.dispatchEvent(lr),lr.child=null):Ne("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Z0),jh.child=e,this.dispatchEvent(jh),jh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Fn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Fn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Fn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(vf),lr.child=e,this.dispatchEvent(lr),lr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,n=this.children.length;i<n;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let n=this.children;for(let s=0,a=n.length;s<a;s++)n[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(la,e,Y0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(la,$0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,n=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*i-s[8]*n,s[13]+=i-s[1]*t-s[5]*i-s[9]*n,s[14]+=n-s[2]*t-s[6]*i-s[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.castShadow===!0&&(n.castShadow=!0),this.receiveShadow===!0&&(n.receiveShadow=!0),this.visible===!1&&(n.visible=!1),this.frustumCulled===!1&&(n.frustumCulled=!1),this.renderOrder!==0&&(n.renderOrder=this.renderOrder),this.static!==!1&&(n.static=this.static),Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(n.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(e),n.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(e.shapes,u)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));n.material=o}else n.material=s(e.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(s(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=n,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let n=e.children[i];this.add(n.clone())}return this}};mt.DEFAULT_UP=new T(0,1,0);mt.DEFAULT_MATRIX_AUTO_UPDATE=!0;mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Rt=class extends mt{constructor(){super(),this.isGroup=!0,this.type="Group"}},K0={type:"move"},Er=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Rt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Rt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new T,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new T),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Rt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new T,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new T,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let n=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let y of e.hand.values()){let g=t.getJointPose(y,i),m=this._getHandJoint(c,y);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(n=t.getPose(e.targetRaySpace,i),n===null&&s!==null&&(n=s),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(K0)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Rt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Pp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ss={h:0,s:0,l:0},Bo={h:0,s:0,l:0};function Qh(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}var Y=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let n=e;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=pt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ve.colorSpaceToWorking(this,t),this}setRGB(e,t,i,n=Ve.workingColorSpace){return this.r=e,this.g=t,this.b=i,Ve.colorSpaceToWorking(this,n),this}setHSL(e,t,i,n=Ve.workingColorSpace){if(e=Ku(e,1),t=Je(t,0,1),i=Je(i,0,1),t===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+t):i+t-i*t,a=2*i-s;this.r=Qh(a,s,e+1/3),this.g=Qh(a,s,e),this.b=Qh(a,s,e-1/3)}return Ve.colorSpaceToWorking(this,n),this}setStyle(e,t=pt){function i(s){s!==void 0&&parseFloat(s)<1&&Re("Color: Alpha component of "+e+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:Re("Color: Unknown color model "+e)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=n[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);Re("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=pt){let i=Pp[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Re("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Vn(e.r),this.g=Vn(e.g),this.b=Vn(e.b),this}copyLinearToSRGB(e){return this.r=xr(e.r),this.g=xr(e.g),this.b=xr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=pt){return Ve.workingToColorSpace(fi.copy(this),e),Math.round(Je(fi.r*255,0,255))*65536+Math.round(Je(fi.g*255,0,255))*256+Math.round(Je(fi.b*255,0,255))}getHexString(e=pt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ve.workingColorSpace){Ve.workingToColorSpace(fi.copy(this),t);let i=fi.r,n=fi.g,s=fi.b,a=Math.max(i,n,s),o=Math.min(i,n,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-s)/u+(n<s?6:0);break;case n:l=(s-i)/u+2;break;case s:l=(i-n)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ve.workingColorSpace){return Ve.workingToColorSpace(fi.copy(this),t),e.r=fi.r,e.g=fi.g,e.b=fi.b,e}getStyle(e=pt){Ve.workingToColorSpace(fi.copy(this),e);let t=fi.r,i=fi.g,n=fi.b;return e!==pt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(e,t,i){return this.getHSL(ss),this.setHSL(ss.h+e,ss.s+t,ss.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(ss),e.getHSL(Bo);let i=ya(ss.h,Bo.h,t),n=ya(ss.s,Bo.s,t),s=ya(ss.l,Bo.l,t);return this.setHSL(i,n,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,n=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*n,this.g=s[1]*t+s[4]*i+s[7]*n,this.b=s[2]*t+s[5]*i+s[8]*n,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},fi=new Y;Y.NAMES=Pp;var wa=class r{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Y(e),this.near=t,this.far=i}clone(){return new r(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ma=class extends mt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ht,this.environmentIntensity=1,this.environmentRotation=new Ht,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Qi=new T,Un=new T,eu=new T,Nn=new T,cr=new T,hr=new T,yf=new T,tu=new T,iu=new T,nu=new T,su=new rt,ru=new rt,au=new rt,cs=class r{constructor(e=new T,t=new T,i=new T){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,n){n.subVectors(i,t),Qi.subVectors(e,t),n.cross(Qi);let s=n.lengthSq();return s>0?n.multiplyScalar(1/Math.sqrt(s)):n.set(0,0,0)}static getBarycoord(e,t,i,n,s){Qi.subVectors(n,t),Un.subVectors(i,t),eu.subVectors(e,t);let a=Qi.dot(Qi),o=Qi.dot(Un),l=Qi.dot(eu),c=Un.dot(Un),h=Un.dot(eu),u=a*c-o*o;if(u===0)return s.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return s.set(1-f-p,p,f)}static containsPoint(e,t,i,n){return this.getBarycoord(e,t,i,n,Nn)===null?!1:Nn.x>=0&&Nn.y>=0&&Nn.x+Nn.y<=1}static getInterpolation(e,t,i,n,s,a,o,l){return this.getBarycoord(e,t,i,n,Nn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Nn.x),l.addScaledVector(a,Nn.y),l.addScaledVector(o,Nn.z),l)}static getInterpolatedAttribute(e,t,i,n,s,a){return su.setScalar(0),ru.setScalar(0),au.setScalar(0),su.fromBufferAttribute(e,t),ru.fromBufferAttribute(e,i),au.fromBufferAttribute(e,n),a.setScalar(0),a.addScaledVector(su,s.x),a.addScaledVector(ru,s.y),a.addScaledVector(au,s.z),a}static isFrontFacing(e,t,i,n){return Qi.subVectors(i,t),Un.subVectors(e,t),Qi.cross(Un).dot(n)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,n){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[n]),this}setFromAttributeAndIndices(e,t,i,n){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Qi.subVectors(this.c,this.b),Un.subVectors(this.a,this.b),Qi.cross(Un).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return r.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return r.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,n,s){return r.getInterpolation(e,this.a,this.b,this.c,t,i,n,s)}containsPoint(e){return r.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return r.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,n=this.b,s=this.c,a,o;cr.subVectors(n,i),hr.subVectors(s,i),tu.subVectors(e,i);let l=cr.dot(tu),c=hr.dot(tu);if(l<=0&&c<=0)return t.copy(i);iu.subVectors(e,n);let h=cr.dot(iu),u=hr.dot(iu);if(h>=0&&u<=h)return t.copy(n);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(i).addScaledVector(cr,a);nu.subVectors(e,s);let f=cr.dot(nu),p=hr.dot(nu);if(p>=0&&f<=p)return t.copy(s);let y=f*c-l*p;if(y<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(i).addScaledVector(hr,o);let g=h*p-f*u;if(g<=0&&u-h>=0&&f-p>=0)return yf.subVectors(s,n),o=(u-h)/(u-h+(f-p)),t.copy(n).addScaledVector(yf,o);let m=1/(g+y+d);return a=y*m,o=d*m,t.copy(i).addScaledVector(cr,a).addScaledVector(hr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Oi=class{constructor(e=new T(1/0,1/0,1/0),t=new T(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(en.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(en.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=en.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,en):en.fromBufferAttribute(s,a),en.applyMatrix4(e.matrixWorld),this.expandByPoint(en);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),zo.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),zo.copy(i.boundingBox)),zo.applyMatrix4(e.matrixWorld),this.union(zo)}let n=e.children;for(let s=0,a=n.length;s<a;s++)this.expandByObject(n[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,en),en.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ca),Vo.subVectors(this.max,ca),ur.subVectors(e.a,ca),dr.subVectors(e.b,ca),fr.subVectors(e.c,ca),rs.subVectors(dr,ur),as.subVectors(fr,dr),Ds.subVectors(ur,fr);let t=[0,-rs.z,rs.y,0,-as.z,as.y,0,-Ds.z,Ds.y,rs.z,0,-rs.x,as.z,0,-as.x,Ds.z,0,-Ds.x,-rs.y,rs.x,0,-as.y,as.x,0,-Ds.y,Ds.x,0];return!ou(t,ur,dr,fr,Vo)||(t=[1,0,0,0,1,0,0,0,1],!ou(t,ur,dr,fr,Vo))?!1:(Go.crossVectors(rs,as),t=[Go.x,Go.y,Go.z],ou(t,ur,dr,fr,Vo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,en).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(en).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(On[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),On[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),On[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),On[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),On[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),On[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),On[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),On[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(On),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},On=[new T,new T,new T,new T,new T,new T,new T,new T],en=new T,zo=new Oi,ur=new T,dr=new T,fr=new T,rs=new T,as=new T,Ds=new T,ca=new T,Vo=new T,Go=new T,Ls=new T;function ou(r,e,t,i,n){for(let s=0,a=r.length-3;s<=a;s+=3){Ls.fromArray(r,s);let o=n.x*Math.abs(Ls.x)+n.y*Math.abs(Ls.y)+n.z*Math.abs(Ls.z),l=e.dot(Ls),c=t.dot(Ls),h=i.dot(Ls);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var zn=J0();function J0(){let r=new ArrayBuffer(4),e=new Float32Array(r),t=new Uint32Array(r),i=new Uint32Array(512),n=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(i[l]=0,i[l|256]=32768,n[l]=24,n[l|256]=24):c<-14?(i[l]=1024>>-c-14,i[l|256]=1024>>-c-14|32768,n[l]=-c-1,n[l|256]=-c-1):c<=15?(i[l]=c+15<<10,i[l|256]=c+15<<10|32768,n[l]=13,n[l|256]=13):c<128?(i[l]=31744,i[l|256]=64512,n[l]=24,n[l|256]=24):(i[l]=31744,i[l|256]=64512,n[l]=13,n[l|256]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,s[l]=c|h}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:i,shiftTable:n,mantissaTable:s,exponentTable:a,offsetTable:o}}function j0(r){Math.abs(r)>65504&&Re("DataUtils.toHalfFloat(): Value out of range."),r=Je(r,-65504,65504),zn.floatView[0]=r;let e=zn.uint32View[0],t=e>>23&511;return zn.baseTable[t]+((e&8388607)>>zn.shiftTable[t])}function Q0(r){let e=r>>10;return zn.uint32View[0]=zn.mantissaTable[zn.offsetTable[e]+(r&1023)]+zn.exponentTable[e],zn.floatView[0]}var hs=class{static toHalfFloat(e){return j0(e)}static fromHalfFloat(e){return Q0(e)}},Yt=new T,Ho=new ve,eg=0,ct=class extends Wi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:eg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Tu,this.updateRanges=[],this.gpuType=mi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let n=0,s=this.itemSize;n<s;n++)this.array[e+n]=t.array[i+n];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Ho.fromBufferAttribute(this,t),Ho.applyMatrix3(e),this.setXY(t,Ho.x,Ho.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix3(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix4(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Yt.fromBufferAttribute(this,t),Yt.applyNormalMatrix(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Yt.fromBufferAttribute(this,t),Yt.transformDirection(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=_r(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=vi(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=_r(t,this.array)),t}setX(e,t){return this.normalized&&(t=vi(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=_r(t,this.array)),t}setY(e,t){return this.normalized&&(t=vi(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=_r(t,this.array)),t}setZ(e,t){return this.normalized&&(t=vi(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=_r(t,this.array)),t}setW(e,t){return this.normalized&&(t=vi(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=vi(t,this.array),i=vi(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,n){return e*=this.itemSize,this.normalized&&(t=vi(t,this.array),i=vi(i,this.array),n=vi(n,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=n,this}setXYZW(e,t,i,n,s){return e*=this.itemSize,this.normalized&&(t=vi(t,this.array),i=vi(i,this.array),n=vi(n,this.array),s=vi(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=n,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Tu&&(e.usage=this.usage),e}dispose(){this.dispatchEvent({type:"dispose"})}};var Ws=class extends ct{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Ta=class extends ct{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var at=class extends ct{constructor(e,t,i){super(new Float32Array(e),t,i)}},tg=new Oi,ha=new T,lu=new T,pi=class{constructor(e=new T,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):tg.setFromPoints(e).getCenter(i);let n=0;for(let s=0,a=e.length;s<a;s++)n=Math.max(n,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(n),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ha.subVectors(e,this.center);let t=ha.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),n=(i-this.radius)*.5;this.center.addScaledVector(ha,n/i),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(lu.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ha.copy(e.center).add(lu)),this.expandByPoint(ha.copy(e.center).sub(lu))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ig=0,Hi=new Ae,cu=new mt,pr=new T,Ni=new Oi,ua=new Oi,si=new T,yt=class r extends Wi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ig++}),this.uuid=Ms(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(w0(e)?Ta:Ws)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new Ge().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Hi.makeRotationFromQuaternion(e),this.applyMatrix4(Hi),this}rotateX(e){return Hi.makeRotationX(e),this.applyMatrix4(Hi),this}rotateY(e){return Hi.makeRotationY(e),this.applyMatrix4(Hi),this}rotateZ(e){return Hi.makeRotationZ(e),this.applyMatrix4(Hi),this}translate(e,t,i){return Hi.makeTranslation(e,t,i),this.applyMatrix4(Hi),this}scale(e,t,i){return Hi.makeScale(e,t,i),this.applyMatrix4(Hi),this}lookAt(e){return cu.lookAt(e),cu.updateMatrix(),this.applyMatrix4(cu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(pr).negate(),this.translate(pr.x,pr.y,pr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let n=0,s=e.length;n<s;n++){let a=e[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new at(i,3))}else{let i=Math.min(e.length,t.count);for(let n=0;n<i;n++){let s=e[n];t.setXYZ(n,s.x,s.y,s.z||0)}e.length>t.count&&Re("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Oi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ne("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new T(-1/0,-1/0,-1/0),new T(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,n=t.length;i<n;i++){let s=t[i];Ni.setFromBufferAttribute(s),this.morphTargetsRelative?(si.addVectors(this.boundingBox.min,Ni.min),this.boundingBox.expandByPoint(si),si.addVectors(this.boundingBox.max,Ni.max),this.boundingBox.expandByPoint(si)):(this.boundingBox.expandByPoint(Ni.min),this.boundingBox.expandByPoint(Ni.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ne('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new pi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ne("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new T,1/0);return}if(e){let i=this.boundingSphere.center;if(Ni.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){let o=t[s];ua.setFromBufferAttribute(o),this.morphTargetsRelative?(si.addVectors(Ni.min,ua.min),Ni.expandByPoint(si),si.addVectors(Ni.max,ua.max),Ni.expandByPoint(si)):(Ni.expandByPoint(ua.min),Ni.expandByPoint(ua.max))}Ni.getCenter(i);let n=0;for(let s=0,a=e.count;s<a;s++)si.fromBufferAttribute(e,s),n=Math.max(n,i.distanceToSquared(si));if(t)for(let s=0,a=t.length;s<a;s++){let o=t[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)si.fromBufferAttribute(o,c),l&&(pr.fromBufferAttribute(e,c),si.add(pr)),n=Math.max(n,i.distanceToSquared(si))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Ne('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ne("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,n=t.normal,s=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new ct(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[];for(let v=0;v<i.count;v++)o[v]=new T,l[v]=new T;let c=new T,h=new T,u=new T,d=new ve,f=new ve,p=new ve,y=new T,g=new T;function m(v,A,I){c.fromBufferAttribute(i,v),h.fromBufferAttribute(i,A),u.fromBufferAttribute(i,I),d.fromBufferAttribute(s,v),f.fromBufferAttribute(s,A),p.fromBufferAttribute(s,I),h.sub(c),u.sub(c),f.sub(d),p.sub(d);let P=1/(f.x*p.y-p.x*f.y);isFinite(P)&&(y.copy(h).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(P),g.copy(u).multiplyScalar(f.x).addScaledVector(h,-p.x).multiplyScalar(P),o[v].add(y),o[A].add(y),o[I].add(y),l[v].add(g),l[A].add(g),l[I].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let v=0,A=b.length;v<A;++v){let I=b[v],P=I.start,L=I.count;for(let B=P,k=P+L;B<k;B+=3)m(e.getX(B+0),e.getX(B+1),e.getX(B+2))}let S=new T,x=new T,E=new T,M=new T;function C(v){E.fromBufferAttribute(n,v),M.copy(E);let A=o[v];S.copy(A),S.sub(E.multiplyScalar(E.dot(A))).normalize(),x.crossVectors(M,A);let P=x.dot(l[v])<0?-1:1;a.setXYZW(v,S.x,S.y,S.z,P)}for(let v=0,A=b.length;v<A;++v){let I=b[v],P=I.start,L=I.count;for(let B=P,k=P+L;B<k;B+=3)C(e.getX(B+0)),C(e.getX(B+1)),C(e.getX(B+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new ct(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let n=new T,s=new T,a=new T,o=new T,l=new T,c=new T,h=new T,u=new T;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),y=e.getX(d+1),g=e.getX(d+2);n.fromBufferAttribute(t,p),s.fromBufferAttribute(t,y),a.fromBufferAttribute(t,g),h.subVectors(a,s),u.subVectors(n,s),h.cross(u),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,y),c.fromBufferAttribute(i,g),o.add(h),l.add(h),c.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(y,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)n.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,s),u.subVectors(n,s),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)si.fromBufferAttribute(e,t),si.normalize(),e.setXYZ(t,si.x,si.y,si.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let y=0,g=l.length;y<g;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let m=0;m<h;m++)d[p++]=c[f++]}return new ct(d,h,u)}if(this.index===null)return Re("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new r,i=this.index.array,n=this.attributes;for(let o in n){let l=n[o],c=e(l,i);t.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,i);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let n={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(n[l]=h,s=!0)}s&&(e.data.morphAttributes=n,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let n=e.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(t))}let s=e.morphAttributes;for(let c in s){let h=[],u=s[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var ng=0,Xi=class extends Wi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ng++}),this.uuid=Ms(),this.name="",this.type="Material",this.blending=_i,this.side=Gn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=dl,this.blendDst=zs,this.blendEquation=gn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Y(0,0,0),this.blendAlpha=0,this.depthFunc=Vs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Mu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ns,this.stencilZFail=Ns,this.stencilZPass=Ns,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Re(`Material: parameter '${t}' has value of undefined.`);continue}let n=this[t];if(n===void 0){Re(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==_i&&(i.blending=this.blending),this.side!==Gn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==dl&&(i.blendSrc=this.blendSrc),this.blendDst!==zs&&(i.blendDst=this.blendDst),this.blendEquation!==gn&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Vs&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Mu&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ns&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Ns&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Ns&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(t){let s=n(e.textures),a=n(e.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Y().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new ve().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ve().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let n=t.length;i=new Array(n);for(let s=0;s!==n;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var kn=new T,hu=new T,Wo=new T,os=new T,uu=new T,Xo=new T,du=new T,_n=class{constructor(e=new T,t=new T(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,kn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=kn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(kn.copy(this.origin).addScaledVector(this.direction,t),kn.distanceToSquared(e))}distanceSqToSegment(e,t,i,n){hu.copy(e).add(t).multiplyScalar(.5),Wo.copy(t).sub(e).normalize(),os.copy(this.origin).sub(hu);let s=e.distanceTo(t)*.5,a=-this.direction.dot(Wo),o=os.dot(this.direction),l=-os.dot(Wo),c=os.lengthSq(),h=Math.abs(1-a*a),u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=s*h,u>=0)if(d>=-p)if(d<=p){let y=1/h;u*=y,d*=y,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*s+o)),d=u>0?-s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(u=Math.max(0,-(a*s+o)),d=u>0?s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c);else d=a>0?-s:s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(hu).addScaledVector(Wo,d),f}intersectSphere(e,t){kn.subVectors(e.center,this.origin);let i=kn.dot(this.direction),n=kn.dot(kn)-i*i,s=e.radius*e.radius;if(n>s)return null;let a=Math.sqrt(s-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,n,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,n=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,n=(e.min.x-d.x)*c),h>=0?(s=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),i>a||s>n||((s>i||isNaN(i))&&(i=s),(a<n||isNaN(n))&&(n=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,t)}intersectsBox(e){return this.intersectBox(e,kn)!==null}intersectTriangle(e,t,i,n,s){uu.subVectors(t,e),Xo.subVectors(i,e),du.crossVectors(uu,Xo);let a=this.direction.dot(du),o;if(a>0){if(n)return null;o=1}else if(a<0)o=-1,a=-a;else return null;os.subVectors(this.origin,e);let l=o*this.direction.dot(Xo.crossVectors(os,Xo));if(l<0)return null;let c=o*this.direction.dot(uu.cross(os));if(c<0||l+c>a)return null;let h=-o*os.dot(du);return h<0?null:this.at(h/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Hn=class extends Xi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Y(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ht,this.combine=to,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},_f=new Ae,Fs=new _n,qo=new pi,xf=new T,Yo=new T,$o=new T,Zo=new T,fu=new T,Ko=new T,bf=new T,Jo=new T,He=class extends mt{constructor(e=new yt,t=new Hn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let n=t[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=n.length;s<a;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){let i=this.geometry,n=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(n,e);let o=this.morphTargetInfluences;if(s&&o){Ko.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=o[l],u=s[l];h!==0&&(fu.fromBufferAttribute(u,e),a?Ko.addScaledVector(fu,h):Ko.addScaledVector(fu.sub(t),h))}t.add(Ko)}return t}raycast(e,t){let i=this.geometry,n=this.material,s=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),qo.copy(i.boundingSphere),qo.applyMatrix4(s),Fs.copy(e.ray).recast(e.near),!(qo.containsPoint(Fs.origin)===!1&&(Fs.intersectSphere(qo,xf)===null||Fs.origin.distanceToSquared(xf)>(e.far-e.near)**2))&&(_f.copy(s).invert(),Fs.copy(e.ray).applyMatrix4(_f),!(i.boundingBox!==null&&Fs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Fs)))}_computeIntersections(e,t,i){let n,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,y=d.length;p<y;p++){let g=d[p],m=a[g.materialIndex],b=Math.max(g.start,f.start),S=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let x=b,E=S;x<E;x+=3){let M=o.getX(x),C=o.getX(x+1),v=o.getX(x+2);n=jo(this,m,e,i,c,h,u,M,C,v),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=g.materialIndex,t.push(n))}}else{let p=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let g=p,m=y;g<m;g+=3){let b=o.getX(g),S=o.getX(g+1),x=o.getX(g+2);n=jo(this,a,e,i,c,h,u,b,S,x),n&&(n.faceIndex=Math.floor(g/3),t.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,y=d.length;p<y;p++){let g=d[p],m=a[g.materialIndex],b=Math.max(g.start,f.start),S=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let x=b,E=S;x<E;x+=3){let M=x,C=x+1,v=x+2;n=jo(this,m,e,i,c,h,u,M,C,v),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=g.materialIndex,t.push(n))}}else{let p=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let g=p,m=y;g<m;g+=3){let b=g,S=g+1,x=g+2;n=jo(this,a,e,i,c,h,u,b,S,x),n&&(n.faceIndex=Math.floor(g/3),t.push(n))}}}};function sg(r,e,t,i,n,s,a,o){let l;if(e.side===xi?l=i.intersectTriangle(a,s,n,!0,o):l=i.intersectTriangle(n,s,a,e.side===Gn,o),l===null)return null;Jo.copy(o),Jo.applyMatrix4(r.matrixWorld);let c=t.ray.origin.distanceTo(Jo);return c<t.near||c>t.far?null:{distance:c,point:Jo.clone(),object:r}}function jo(r,e,t,i,n,s,a,o,l,c){r.getVertexPosition(o,Yo),r.getVertexPosition(l,$o),r.getVertexPosition(c,Zo);let h=sg(r,e,t,i,Yo,$o,Zo,bf);if(h){let u=new T;cs.getBarycoord(bf,Yo,$o,Zo,u),n&&(h.uv=cs.getInterpolatedAttribute(n,o,l,c,u,new ve)),s&&(h.uv1=cs.getInterpolatedAttribute(s,o,l,c,u,new ve)),a&&(h.normal=cs.getInterpolatedAttribute(a,o,l,c,u,new T),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new T,materialIndex:0};cs.getNormal(Yo,$o,Zo,d.normal),h.face=d,h.barycoord=u}return h}var da=new rt,Sf=new rt,wf=new rt,rg=new rt,Mf=new Ae,Qo=new T,pu=new pi,Tf=new Ae,mu=new _n,Aa=class extends He{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Su,this.bindMatrix=new Ae,this.bindMatrixInverse=new Ae,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Oi),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Qo),this.boundingBox.expandByPoint(Qo)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new pi),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Qo),this.boundingSphere.expandByPoint(Qo)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),pu.copy(this.boundingSphere),pu.applyMatrix4(n),e.ray.intersectsSphere(pu)!==!1&&(Tf.copy(n).invert(),mu.copy(e.ray).applyMatrix4(Tf),!(this.boundingBox!==null&&mu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,mu)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new rt,t=this.geometry.attributes.skinWeight;for(let i=0,n=t.count;i<n;i++){e.fromBufferAttribute(t,i);let s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Su?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===fp?this.bindMatrixInverse.copy(this.bindMatrix).invert():Re("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,n=this.geometry;Sf.fromBufferAttribute(n.attributes.skinIndex,e),wf.fromBufferAttribute(n.attributes.skinWeight,e),t.isVector4?(da.copy(t),t.set(0,0,0,0)):(da.set(...t,1),t.set(0,0,0)),da.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){let a=wf.getComponent(s);if(a!==0){let o=Sf.getComponent(s);Mf.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),t.addScaledVector(rg.copy(da).applyMatrix4(Mf),a)}}return t.isVector4&&(t.w=da.w),t.applyMatrix4(this.bindMatrixInverse)}},Xs=class extends mt{constructor(){super(),this.isBone=!0,this.type="Bone"}},us=class extends li{constructor(e=null,t=1,i=1,n,s,a,o,l,c=Zt,h=Zt,u,d){super(null,a,o,l,c,h,n,s,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Af=new Ae,ag=new Ae,Ea=class r{constructor(e=[],t=[]){this.uuid=Ms(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Re("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new Ae)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new Ae;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let s=0,a=e.length;s<a;s++){let o=e[s]?e[s].matrixWorld:ag;Af.multiplyMatrices(o,t[s]),Af.toArray(i,s*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new r(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new us(t,e,e,ki,mi);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,n=e.bones.length;i<n;i++){let s=e.bones[i],a=t[s];a===void 0&&(Re("Skeleton: No bone found with UUID:",s),a=new Xs),this.bones.push(a),this.boneInverses.push(new Ae().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let n=0,s=t.length;n<s;n++){let a=t[n];e.bones.push(a.uuid);let o=i[n];e.boneInverses.push(o.toArray())}return e}},qs=class extends ct{constructor(e,t,i,n=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},mr=new Ae,Ef=new Ae,el=[],Cf=new Oi,og=new Ae,fa=new He,pa=new pi,Cr=class extends He{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new qs(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,og)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Oi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,mr),Cf.copy(e.boundingBox).applyMatrix4(mr),this.boundingBox.union(Cf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new pi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,mr),pa.copy(e.boundingSphere).applyMatrix4(mr),this.boundingSphere.union(pa)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,n=this.morphTexture.source.data.data,s=i.length+1,a=e*s+1;for(let o=0;o<i.length;o++)i[o]=n[a+o]}raycast(e,t){let i=this.matrixWorld,n=this.count;if(fa.geometry=this.geometry,fa.material=this.material,fa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),pa.copy(this.boundingSphere),pa.applyMatrix4(i),e.ray.intersectsSphere(pa)!==!1))for(let s=0;s<n;s++){this.getMatrixAt(s,mr),Ef.multiplyMatrices(i,mr),fa.matrixWorld=Ef,fa.raycast(e,el);for(let a=0,o=el.length;a<o;a++){let l=el[a];l.instanceId=s,l.object=this,t.push(l)}el.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new qs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new us(new Float32Array(n*this.count),n,this.count,Yl,mi));let s=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=n*e;return s[l]=o,s.set(i,l+1),this}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},gu=new T,lg=new T,cg=new Ge,Ai=class{constructor(e=new T(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,n){return this.normal.set(e,t,i),this.constant=n,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let n=gu.subVectors(i,t).cross(lg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(n,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let n=e.delta(gu),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/s;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(n,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||cg.getNormalMatrix(e),n=this.coplanarPoint(gu).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Us=new pi,hg=new ve(.5,.5),tl=new T,Rr=class{constructor(e=new Ai,t=new Ai,i=new Ai,n=new Ai,s=new Ai,a=new Ai){this.planes=[e,t,i,n,s,a]}set(e,t,i,n,s,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(n),o[4].copy(s),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=tn,i=!1){let n=this.planes,s=e.elements,a=s[0],o=s[1],l=s[2],c=s[3],h=s[4],u=s[5],d=s[6],f=s[7],p=s[8],y=s[9],g=s[10],m=s[11],b=s[12],S=s[13],x=s[14],E=s[15];if(n[0].setComponents(c-a,f-h,m-p,E-b).normalize(),n[1].setComponents(c+a,f+h,m+p,E+b).normalize(),n[2].setComponents(c+o,f+u,m+y,E+S).normalize(),n[3].setComponents(c-o,f-u,m-y,E-S).normalize(),i)n[4].setComponents(l,d,g,x).normalize(),n[5].setComponents(c-l,f-d,m-g,E-x).normalize();else if(n[4].setComponents(c-l,f-d,m-g,E-x).normalize(),t===tn)n[5].setComponents(c+l,f+d,m+g,E+x).normalize();else if(t===Sr)n[5].setComponents(l,d,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Us.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Us.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Us)}intersectsSprite(e){Us.center.set(0,0,0);let t=hg.distanceTo(e.center);return Us.radius=.7071067811865476+t,Us.applyMatrix4(e.matrixWorld),this.intersectsSphere(Us)}intersectsSphere(e){let t=this.planes,i=e.center,n=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<n)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let n=t[i];if(tl.x=n.normal.x>0?e.max.x:e.min.x,tl.y=n.normal.y>0?e.max.y:e.min.y,tl.z=n.normal.z>0?e.max.z:e.min.z,n.distanceToPoint(tl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Pr=class extends Xi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Y(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Tl=new T,Al=new T,Rf=new Ae,ma=new _n,il=new pi,vu=new T,Pf=new T,Ca=class extends mt{constructor(e=new yt,t=new Pr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let n=1,s=t.count;n<s;n++)Tl.fromBufferAttribute(t,n-1),Al.fromBufferAttribute(t,n),i[n]=i[n-1],i[n]+=Tl.distanceTo(Al);e.setAttribute("lineDistance",new at(i,1))}else Re("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,n=this.matrixWorld,s=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),il.copy(i.boundingSphere),il.applyMatrix4(n),il.radius+=s,e.ray.intersectsSphere(il)===!1)return;Rf.copy(n).invert(),ma.copy(e.ray).applyMatrix4(Rf);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let y=f,g=p-1;y<g;y+=c){let m=h.getX(y),b=h.getX(y+1),S=nl(this,e,ma,l,m,b,y);S&&t.push(S)}if(this.isLineLoop){let y=h.getX(p-1),g=h.getX(f),m=nl(this,e,ma,l,y,g,p-1);m&&t.push(m)}}else{let f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let y=f,g=p-1;y<g;y+=c){let m=nl(this,e,ma,l,y,y+1,y);m&&t.push(m)}if(this.isLineLoop){let y=nl(this,e,ma,l,p-1,f,p-1);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let n=t[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=n.length;s<a;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function nl(r,e,t,i,n,s,a){let o=r.geometry.attributes.position;if(Tl.fromBufferAttribute(o,n),Al.fromBufferAttribute(o,s),t.distanceSqToSegment(Tl,Al,vu,Pf)>i)return;vu.applyMatrix4(r.matrixWorld);let c=e.ray.origin.distanceTo(vu);if(!(c<e.near||c>e.far))return{distance:c,point:Pf.clone().applyMatrix4(r.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:r}}var El=class extends Xi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Y(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},If=new Ae,Au=new _n,sl=new pi,rl=new T,Ra=class extends mt{constructor(e=new yt,t=new El){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,n=this.matrixWorld,s=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),sl.copy(i.boundingSphere),sl.applyMatrix4(n),sl.radius+=s,e.ray.intersectsSphere(sl)===!1)return;If.copy(n).invert(),Au.copy(e.ray).applyMatrix4(If);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,y=f;p<y;p++){let g=c.getX(p);rl.fromBufferAttribute(u,g),Df(rl,g,l,n,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let p=d,y=f;p<y;p++)rl.fromBufferAttribute(u,p),Df(rl,p,l,n,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let n=t[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=n.length;s<a;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Df(r,e,t,i,n,s,a){let o=Au.distanceSqToPoint(r);if(o<t){let l=new T;Au.closestPointToPoint(r,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Pa=class extends li{constructor(e=[],t=xs,i,n,s,a,o,l,c,h){super(e,t,i,n,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var Wn=class extends li{constructor(e,t,i=an,n,s,a,o=Zt,l=Zt,c,h=yn,u=1){if(h!==yn&&h!==Ss)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,n,s,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Tr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Cl=class extends Wn{constructor(e,t=an,i=xs,n,s,a=Zt,o=Zt,l,c=yn){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,n,s,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ia=class extends li{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ir=class r extends yt{constructor(e=1,t=1,i=1,n=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:n,heightSegments:s,depthSegments:a};let o=this;n=Math.floor(n),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,i,t,e,a,s,0),p("z","y","x",1,-1,i,t,-e,a,s,1),p("x","z","y",1,1,e,i,t,n,a,2),p("x","z","y",1,-1,e,i,-t,n,a,3),p("x","y","z",1,-1,e,t,i,n,s,4),p("x","y","z",-1,-1,e,t,-i,n,s,5),this.setIndex(l),this.setAttribute("position",new at(c,3)),this.setAttribute("normal",new at(h,3)),this.setAttribute("uv",new at(u,2));function p(y,g,m,b,S,x,E,M,C,v,A){let I=x/C,P=E/v,L=x/2,B=E/2,k=M/2,U=C+1,V=v+1,X=0,Q=0,ie=new T;for(let le=0;le<V;le++){let ye=le*P-B;for(let fe=0;fe<U;fe++){let ze=fe*I-L;ie[y]=ze*b,ie[g]=ye*S,ie[m]=k,c.push(ie.x,ie.y,ie.z),ie[y]=0,ie[g]=0,ie[m]=M>0?1:-1,h.push(ie.x,ie.y,ie.z),u.push(fe/C),u.push(1-le/v),X+=1}}for(let le=0;le<v;le++)for(let ye=0;ye<C;ye++){let fe=d+ye+U*le,ze=d+ye+U*(le+1),xt=d+(ye+1)+U*(le+1),nt=d+(ye+1)+U*le;l.push(fe,ze,nt),l.push(ze,xt,nt),Q+=6}o.addGroup(f,Q,A),f+=Q,d+=X}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Da=class r extends yt{constructor(e=1,t=1,i=1,n=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:n,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let c=this;n=Math.floor(n),s=Math.floor(s);let h=[],u=[],d=[],f=[],p=0,y=[],g=i/2,m=0;b(),a===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new at(u,3)),this.setAttribute("normal",new at(d,3)),this.setAttribute("uv",new at(f,2));function b(){let x=new T,E=new T,M=0,C=(t-e)/i;for(let v=0;v<=s;v++){let A=[],I=v/s,P=I*(t-e)+e;for(let L=0;L<=n;L++){let B=L/n,k=B*l+o,U=Math.sin(k),V=Math.cos(k);E.x=P*U,E.y=-I*i+g,E.z=P*V,u.push(E.x,E.y,E.z),x.set(U,C,V).normalize(),d.push(x.x,x.y,x.z),f.push(B,1-I),A.push(p++)}y.push(A)}for(let v=0;v<n;v++)for(let A=0;A<s;A++){let I=y[A][v],P=y[A+1][v],L=y[A+1][v+1],B=y[A][v+1];(e>0||A!==0)&&(h.push(I,P,B),M+=3),(t>0||A!==s-1)&&(h.push(P,L,B),M+=3)}c.addGroup(m,M,0),m+=M}function S(x){let E=p,M=new ve,C=new T,v=0,A=x===!0?e:t,I=x===!0?1:-1;for(let L=1;L<=n;L++)u.push(0,g*I,0),d.push(0,I,0),f.push(.5,.5),p++;let P=p;for(let L=0;L<=n;L++){let k=L/n*l+o,U=Math.cos(k),V=Math.sin(k);C.x=A*V,C.y=g*I,C.z=A*U,u.push(C.x,C.y,C.z),d.push(0,I,0),M.x=U*.5+.5,M.y=V*.5*I+.5,f.push(M.x,M.y),p++}for(let L=0;L<n;L++){let B=E+L,k=P+L;x===!0?h.push(k,k+1,B):h.push(k+1,k,B),v+=3}c.addGroup(m,v,x===!0?1:2),m+=v}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Rl=class r extends yt{constructor(e=[],t=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:n};let s=[],a=[];o(n),c(i),h(),this.setAttribute("position",new at(s,3)),this.setAttribute("normal",new at(s.slice(),3)),this.setAttribute("uv",new at(a,2)),n===0?this.computeVertexNormals():this.normalizeNormals();function o(b){let S=new T,x=new T,E=new T;for(let M=0;M<t.length;M+=3)f(t[M+0],S),f(t[M+1],x),f(t[M+2],E),l(S,x,E,b)}function l(b,S,x,E){let M=E+1,C=[];for(let v=0;v<=M;v++){C[v]=[];let A=b.clone().lerp(x,v/M),I=S.clone().lerp(x,v/M),P=M-v;for(let L=0;L<=P;L++)L===0&&v===M?C[v][L]=A:C[v][L]=A.clone().lerp(I,L/P)}for(let v=0;v<M;v++)for(let A=0;A<2*(M-v)-1;A++){let I=Math.floor(A/2);A%2===0?(d(C[v][I+1]),d(C[v+1][I]),d(C[v][I])):(d(C[v][I+1]),d(C[v+1][I+1]),d(C[v+1][I]))}}function c(b){let S=new T;for(let x=0;x<s.length;x+=3)S.x=s[x+0],S.y=s[x+1],S.z=s[x+2],S.normalize().multiplyScalar(b),s[x+0]=S.x,s[x+1]=S.y,s[x+2]=S.z}function h(){let b=new T;for(let S=0;S<s.length;S+=3){b.x=s[S+0],b.y=s[S+1],b.z=s[S+2];let x=g(b)/2/Math.PI+.5,E=m(b)/Math.PI+.5;a.push(x,1-E)}p(),u()}function u(){for(let b=0;b<a.length;b+=6){let S=a[b+0],x=a[b+2],E=a[b+4],M=Math.max(S,x,E),C=Math.min(S,x,E);M>.9&&C<.1&&(S<.2&&(a[b+0]+=1),x<.2&&(a[b+2]+=1),E<.2&&(a[b+4]+=1))}}function d(b){s.push(b.x,b.y,b.z)}function f(b,S){let x=b*3;S.x=e[x+0],S.y=e[x+1],S.z=e[x+2]}function p(){let b=new T,S=new T,x=new T,E=new T,M=new ve,C=new ve,v=new ve;for(let A=0,I=0;A<s.length;A+=9,I+=6){b.set(s[A+0],s[A+1],s[A+2]),S.set(s[A+3],s[A+4],s[A+5]),x.set(s[A+6],s[A+7],s[A+8]),M.set(a[I+0],a[I+1]),C.set(a[I+2],a[I+3]),v.set(a[I+4],a[I+5]),E.copy(b).add(S).add(x).divideScalar(3);let P=g(E);y(M,I+0,b,P),y(C,I+2,S,P),y(v,I+4,x,P)}}function y(b,S,x,E){E<0&&b.x===1&&(a[S]=b.x-1),x.x===0&&x.z===0&&(a[S]=E/2/Math.PI+.5)}function g(b){return Math.atan2(b.z,-b.x)}function m(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.vertices,e.indices,e.radius,e.detail)}};var Dr=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Re("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,n=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),s+=i.distanceTo(n),t.push(s),n=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),n=0,s=i.length,a;t?a=t:a=e*i[s-1];let o=0,l=s-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(s-1);let h=i[n],d=i[n+1]-h,f=(a-h)/d;return(n+f)/(s-1)}getTangent(e,t){let n=e-1e-4,s=e+1e-4;n<0&&(n=0),s>1&&(s=1);let a=this.getPoint(n),o=this.getPoint(s),l=t||(a.isVector2?new ve:new T);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new T,n=[],s=[],a=[],o=new T,l=new Ae;for(let f=0;f<=e;f++){let p=f/e;n[f]=this.getTangentAt(p,new T)}s[0]=new T,a[0]=new T;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),u=Math.abs(n[0].y),d=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),s[0].crossVectors(n[0],o),a[0].crossVectors(n[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(n[f-1],n[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(Je(n[f-1].dot(n[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(n[f],s[f])}if(t===!0){let f=Math.acos(Je(s[0].dot(s[e]),-1,1));f/=e,n[0].dot(o.crossVectors(s[0],s[e]))>0&&(f=-f);for(let p=1;p<=e;p++)s[p].applyMatrix4(l.makeRotationAxis(n[p],f*p)),a[p].crossVectors(n[p],s[p])}return{tangents:n,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}};function Ju(){let r=0,e=0,t=0,i=0;function n(s,a,o,l){r=s,e=o,t=-3*s+3*a-2*o-l,i=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){n(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,u){let d=(a-s)/c-(o-s)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,n(a,o,d,f)},calc:function(s){let a=s*s,o=a*s;return r+e*s+t*a+i*o}}}var Lf=new T,Ff=new T,yu=new Ju,_u=new Ju,xu=new Ju,La=class extends Dr{constructor(e=[],t=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=n}getPoint(e,t=new T){let i=t,n=this.points,s=n.length,a=(s-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%s]:(Ff.subVectors(n[0],n[1]).add(n[0]),c=Ff);let u=n[o%s],d=n[(o+1)%s];if(this.closed||o+2<s?h=n[(o+2)%s]:(Lf.subVectors(n[s-1],n[s-2]).add(n[s-1]),h=Lf),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),p<1e-4&&(p=y),g<1e-4&&(g=y),yu.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,y,g),_u.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,y,g),xu.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,y,g)}else this.curveType==="catmullrom"&&(yu.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),_u.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),xu.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(yu.calc(l),_u.calc(l),xu.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(new T().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function ug(r,e,t=2){let i=e&&e.length,n=i?e[0]*t:r.length,s=Ip(r,0,n,t,!0),a=[];if(!s||s.next===s.prev)return a;let o,l,c;if(i&&(s=gg(r,e,s,t)),r.length>80*t){o=r[0],l=r[1];let h=o,u=l;for(let d=t;d<n;d+=t){let f=r[d],p=r[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Fa(s,a,t,o,l,c,0),a}function Ip(r,e,t,i,n){let s;if(n===Eg(r,e,t,i)>0)for(let a=e;a<t;a+=i)s=Uf(a/i|0,r[a],r[a+1],s);else for(let a=t-i;a>=e;a-=i)s=Uf(a/i|0,r[a],r[a+1],s);return s&&Lr(s,s.next)&&(Na(s),s=s.next),s}function Ys(r,e){if(!r)return r;e||(e=r);let t=r,i;do if(i=!1,!t.steiner&&(Lr(t,t.next)||Ft(t.prev,t,t.next)===0)){if(Na(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Fa(r,e,t,i,n,s,a){if(!r)return;!a&&s&&bg(r,i,n,s);let o=r;for(;r.prev!==r.next;){let l=r.prev,c=r.next;if(s?fg(r,i,n,s):dg(r)){e.push(l.i,r.i,c.i),Na(r),r=c.next,o=c.next;continue}if(r=c,r===o){a?a===1?(r=pg(Ys(r),e),Fa(r,e,t,i,n,s,2)):a===2&&mg(r,e,t,i,n,s):Fa(Ys(r),e,t,i,n,s,1);break}}}function dg(r){let e=r.prev,t=r,i=r.next;if(Ft(e,t,i)>=0)return!1;let n=e.x,s=t.x,a=i.x,o=e.y,l=t.y,c=i.y,h=Math.min(n,s,a),u=Math.min(o,l,c),d=Math.max(n,s,a),f=Math.max(o,l,c),p=i.next;for(;p!==e;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&ga(n,o,s,l,a,c,p.x,p.y)&&Ft(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function fg(r,e,t,i){let n=r.prev,s=r,a=r.next;if(Ft(n,s,a)>=0)return!1;let o=n.x,l=s.x,c=a.x,h=n.y,u=s.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),y=Math.max(o,l,c),g=Math.max(h,u,d),m=Eu(f,p,e,t,i),b=Eu(y,g,e,t,i),S=r.prevZ,x=r.nextZ;for(;S&&S.z>=m&&x&&x.z<=b;){if(S.x>=f&&S.x<=y&&S.y>=p&&S.y<=g&&S!==n&&S!==a&&ga(o,h,l,u,c,d,S.x,S.y)&&Ft(S.prev,S,S.next)>=0||(S=S.prevZ,x.x>=f&&x.x<=y&&x.y>=p&&x.y<=g&&x!==n&&x!==a&&ga(o,h,l,u,c,d,x.x,x.y)&&Ft(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;S&&S.z>=m;){if(S.x>=f&&S.x<=y&&S.y>=p&&S.y<=g&&S!==n&&S!==a&&ga(o,h,l,u,c,d,S.x,S.y)&&Ft(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;x&&x.z<=b;){if(x.x>=f&&x.x<=y&&x.y>=p&&x.y<=g&&x!==n&&x!==a&&ga(o,h,l,u,c,d,x.x,x.y)&&Ft(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function pg(r,e){let t=r;do{let i=t.prev,n=t.next.next;!Lr(i,n)&&Lp(i,t,t.next,n)&&Ua(i,n)&&Ua(n,i)&&(e.push(i.i,t.i,n.i),Na(t),Na(t.next),t=r=n),t=t.next}while(t!==r);return Ys(t)}function mg(r,e,t,i,n,s){let a=r;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Mg(a,o)){let l=Fp(a,o);a=Ys(a,a.next),l=Ys(l,l.next),Fa(a,e,t,i,n,s,0),Fa(l,e,t,i,n,s,0);return}o=o.next}a=a.next}while(a!==r)}function gg(r,e,t,i){let n=[];for(let s=0,a=e.length;s<a;s++){let o=e[s]*i,l=s<a-1?e[s+1]*i:r.length,c=Ip(r,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(wg(c))}n.sort(vg);for(let s=0;s<n.length;s++)t=yg(n[s],t);return t}function vg(r,e){let t=r.x-e.x;if(t===0&&(t=r.y-e.y,t===0)){let i=(r.next.y-r.y)/(r.next.x-r.x),n=(e.next.y-e.y)/(e.next.x-e.x);t=i-n}return t}function yg(r,e){let t=_g(r,e);if(!t)return e;let i=Fp(t,r);return Ys(i,i.next),Ys(t,t.next)}function _g(r,e){let t=e,i=r.x,n=r.y,s=-1/0,a;if(Lr(r,t))return t;do{if(Lr(r,t.next))return t.next;if(n<=t.y&&n>=t.next.y&&t.next.y!==t.y){let u=t.x+(n-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=i&&u>s&&(s=u,a=t.x<t.next.x?t:t.next,u===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Dp(n<c?i:s,n,l,c,n<c?s:i,n,t.x,t.y)){let u=Math.abs(n-t.y)/(i-t.x);Ua(t,r)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&xg(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function xg(r,e){return Ft(r.prev,r,e.prev)<0&&Ft(e.next,r,r.next)<0}function bg(r,e,t,i){let n=r;do n.z===0&&(n.z=Eu(n.x,n.y,e,t,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==r);n.prevZ.nextZ=null,n.prevZ=null,Sg(n)}function Sg(r){let e,t=1;do{let i=r,n;r=null;let s=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),s?s.nextZ=n:r=n,n.prevZ=s,s=n;i=a}s.nextZ=null,t*=2}while(e>1);return r}function Eu(r,e,t,i,n){return r=(r-t)*n|0,e=(e-i)*n|0,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,r=(r|r<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,r|e<<1}function wg(r){let e=r,t=r;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==r);return t}function Dp(r,e,t,i,n,s,a,o){return(n-a)*(e-o)>=(r-a)*(s-o)&&(r-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(s-o)>=(n-a)*(i-o)}function ga(r,e,t,i,n,s,a,o){return!(r===a&&e===o)&&Dp(r,e,t,i,n,s,a,o)}function Mg(r,e){return r.next.i!==e.i&&r.prev.i!==e.i&&!Tg(r,e)&&(Ua(r,e)&&Ua(e,r)&&Ag(r,e)&&(Ft(r.prev,r,e.prev)||Ft(r,e.prev,e))||Lr(r,e)&&Ft(r.prev,r,r.next)>0&&Ft(e.prev,e,e.next)>0)}function Ft(r,e,t){return(e.y-r.y)*(t.x-e.x)-(e.x-r.x)*(t.y-e.y)}function Lr(r,e){return r.x===e.x&&r.y===e.y}function Lp(r,e,t,i){let n=ol(Ft(r,e,t)),s=ol(Ft(r,e,i)),a=ol(Ft(t,i,r)),o=ol(Ft(t,i,e));return!!(n!==s&&a!==o||n===0&&al(r,t,e)||s===0&&al(r,i,e)||a===0&&al(t,r,i)||o===0&&al(t,e,i))}function al(r,e,t){return e.x<=Math.max(r.x,t.x)&&e.x>=Math.min(r.x,t.x)&&e.y<=Math.max(r.y,t.y)&&e.y>=Math.min(r.y,t.y)}function ol(r){return r>0?1:r<0?-1:0}function Tg(r,e){let t=r;do{if(t.i!==r.i&&t.next.i!==r.i&&t.i!==e.i&&t.next.i!==e.i&&Lp(t,t.next,r,e))return!0;t=t.next}while(t!==r);return!1}function Ua(r,e){return Ft(r.prev,r,r.next)<0?Ft(r,e,r.next)>=0&&Ft(r,r.prev,e)>=0:Ft(r,e,r.prev)<0||Ft(r,r.next,e)<0}function Ag(r,e){let t=r,i=!1,n=(r.x+e.x)/2,s=(r.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&n<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==r);return i}function Fp(r,e){let t=Cu(r.i,r.x,r.y),i=Cu(e.i,e.x,e.y),n=r.next,s=e.prev;return r.next=e,e.prev=r,t.next=n,n.prev=t,i.next=t,t.prev=i,s.next=i,i.prev=s,i}function Uf(r,e,t,i){let n=Cu(r,e,t);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Na(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function Cu(r,e,t){return{i:r,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Eg(r,e,t,i){let n=0;for(let s=e,a=t-i;s<t;s+=i)n+=(r[a]-r[s])*(r[s+1]+r[a+1]),a=s;return n}var Ru=class{static triangulate(e,t,i=2){return ug(e,t,i)}},Oa=class r{static area(e){let t=e.length,i=0;for(let n=t-1,s=0;s<t;n=s++)i+=e[n].x*e[s].y-e[s].x*e[n].y;return i*.5}static isClockWise(e){return r.area(e)<0}static triangulateShape(e,t){let i=[],n=[],s=[];Nf(e),Of(i,e);let a=e.length;t.forEach(Nf);for(let l=0;l<t.length;l++)n.push(a),a+=t[l].length,Of(i,t[l]);let o=Ru.triangulate(i,n);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function Nf(r){let e=r.length;e>2&&r[e-1].equals(r[0])&&r.pop()}function Of(r,e){for(let t=0;t<e.length;t++)r.push(e[t].x),r.push(e[t].y)}var $s=class r extends Rl{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,n=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(n,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}};var nn=class r extends yt{constructor(e=1,t=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:n};let s=e/2,a=t/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=e/o,d=t/l,f=[],p=[],y=[],g=[];for(let m=0;m<h;m++){let b=m*d-a;for(let S=0;S<c;S++){let x=S*u-s;p.push(x,-b,0),y.push(0,0,1),g.push(S/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let b=0;b<o;b++){let S=b+c*m,x=b+c*(m+1),E=b+1+c*(m+1),M=b+1+c*m;f.push(S,x,M),f.push(x,E,M)}this.setIndex(f),this.setAttribute("position",new at(p,3)),this.setAttribute("normal",new at(y,3)),this.setAttribute("uv",new at(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.widthSegments,e.heightSegments)}};var ka=class r extends yt{constructor(e=1,t=32,i=16,n=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:n,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new T,d=new T,f=[],p=[],y=[],g=[];for(let m=0;m<=i;m++){let b=[],S=m/i,x=a+S*o,E=e*Math.cos(x),M=Math.sqrt(e*e-E*E),C=0;m===0&&a===0?C=.5/t:m===i&&l===Math.PI&&(C=-.5/t);for(let v=0;v<=t;v++){let A=v/t,I=n+A*s;u.x=-M*Math.cos(I),u.y=E,u.z=M*Math.sin(I),p.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),g.push(A+C,1-S),b.push(c++)}h.push(b)}for(let m=0;m<i;m++)for(let b=0;b<t;b++){let S=h[m][b+1],x=h[m][b],E=h[m+1][b],M=h[m+1][b+1];(m!==0||a>0)&&f.push(S,x,M),(m!==i-1||l<Math.PI)&&f.push(x,E,M)}this.setIndex(f),this.setAttribute("position",new at(p,3)),this.setAttribute("normal",new at(y,3)),this.setAttribute("uv",new at(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function tr(r){let e={};for(let t in r){e[t]={};for(let i in r[t]){let n=r[t][i];if(kf(n))n.isRenderTargetTexture?(Re("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=n.clone();else if(Array.isArray(n))if(kf(n[0])){let s=[];for(let a=0,o=n.length;a<o;a++)s[a]=n[a].clone();e[t][i]=s}else e[t][i]=n.slice();else e[t][i]=n}}return e}function gi(r){let e={};for(let t=0;t<r.length;t++){let i=tr(r[t]);for(let n in i)e[n]=i[n]}return e}function kf(r){return r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)}function Cg(r){let e=[];for(let t=0;t<r.length;t++)e.push(r[t].clone());return e}function ju(r){let e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ve.workingColorSpace}var Zn={clone:tr,merge:gi},Rg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Pg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,We=class extends Xi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Rg,this.fragmentShader=Pg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=tr(e.uniforms),this.uniformsGroups=Cg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let a=this.uniforms[n].value;a&&a.isTexture?t.uniforms[n]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[n]={type:"m4",value:a.toArray()}:t.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let n=e.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=t[n.value]||null;break;case"c":this.uniforms[i].value=new Y().setHex(n.value);break;case"v2":this.uniforms[i].value=new ve().fromArray(n.value);break;case"v3":this.uniforms[i].value=new T().fromArray(n.value);break;case"v4":this.uniforms[i].value=new rt().fromArray(n.value);break;case"m3":this.uniforms[i].value=new Ge().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Ae().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Fr=class extends We{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Xn=class extends Xi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Y(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Y(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Vr,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ht,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var ds=class extends Xi{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Y(16777215),this.specular=new Y(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Y(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Vr,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ht,this.combine=to,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Ba=class extends Xi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Y(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Y(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Vr,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ht,this.combine=to,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},fs=class extends Xi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=yp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Pl=class extends Xi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ll(r,e){return!r||r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function Ig(r){function e(n,s){return r[n]-r[s]}let t=r.length,i=new Array(t);for(let n=0;n!==t;++n)i[n]=n;return i.sort(e),i}function Bf(r,e,t){let i=r.length,n=new r.constructor(i);for(let s=0,a=0;a!==i;++s){let o=t[s]*e;for(let l=0;l!==e;++l)n[a++]=r[o+l]}return n}function Dg(r,e,t,i){let n=1,s=r[0];for(;s!==void 0&&s[i]===void 0;)s=r[n++];if(s===void 0)return;let a=s[i];if(a!==void 0)if(Array.isArray(a))do a=s[i],a!==void 0&&(e.push(s.time),t.push(...a)),s=r[n++];while(s!==void 0);else if(a.toArray!==void 0)do a=s[i],a!==void 0&&(e.push(s.time),a.toArray(t,t.length)),s=r[n++];while(s!==void 0);else do a=s[i],a!==void 0&&(e.push(s.time),t.push(a)),s=r[n++];while(s!==void 0)}var ps=class{constructor(e,t,i,n){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,n=t[i],s=t[i-1];e:{t:{let a;i:{n:if(!(e<n)){for(let o=i+2;;){if(n===void 0){if(e<s)break n;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(s=n,n=t[++i],e<n)break t}a=t.length;break i}if(!(e>=s)){let o=t[1];e<o&&(i=2,s=o);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=s,s=t[--i-1],e>=s)break t}a=i,i=0;break i}break e}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(n=t[i],s=t[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,n)}return this.interpolate_(i,s,e,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,n=this.valueSize,s=e*n;for(let a=0;a!==n;++a)t[a]=i[s+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Il=class extends ps{constructor(e,t,i,n){super(e,t,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Os,endingEnd:Os}}intervalChanged_(e,t,i){let n=this.parameterPositions,s=e-2,a=e+1,o=n[s],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case ks:s=e,o=2*t-i;break;case xa:s=n.length-2,o=t+n[s]-n[s+1];break;default:s=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case ks:a=e,l=2*i-t;break;case xa:a=1,l=i+n[1]-n[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(e,t,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(i-t)/(n-t),y=p*p,g=y*p,m=-d*g+2*d*y-d*p,b=(1+d)*g+(-1.5-2*d)*y+(-.5+d)*p+1,S=(-1-f)*g+(1.5+f)*y+.5*p,x=f*g-f*y;for(let E=0;E!==o;++E)s[E]=m*a[h+E]+b*a[c+E]+S*a[l+E]+x*a[u+E];return s}},za=class extends ps{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e,t,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(n-t),u=1-h;for(let d=0;d!==o;++d)s[d]=a[c+d]*u+a[l+d]*h;return s}},Dl=class extends ps{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e){return this.copySampleValue_(e-1)}},Ll=class extends ps{interpolate_(e,t,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-t)/(n-t),y=1-p;for(let g=0;g!==o;++g)s[g]=a[c+g]*y+a[l+g]*p;return s}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let y=a[c+p],g=a[l+p],m=f*d+p*2,b=u[m],S=u[m+1],x=e*d+p*2,E=h[x],M=h[x+1],C=(i-t)/(n-t),v,A,I,P,L;for(let B=0;B<8;B++){v=C*C,A=v*C,I=1-C,P=I*I,L=P*I;let U=L*t+3*P*C*b+3*I*v*E+A*n-i;if(Math.abs(U)<1e-10)break;let V=3*P*(b-t)+6*I*C*(E-b)+3*v*(n-E);if(Math.abs(V)<1e-10)break;C=C-U/V,C=Math.max(0,Math.min(1,C))}s[p]=L*y+3*P*C*S+3*I*v*M+A*g}return s}},Ei=class{constructor(e,t,i,n){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ll(t,this.TimeBufferType),this.values=ll(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:ll(e.times,Array),values:ll(e.values,Array)};let n=e.getInterpolation();n!==e.DefaultInterpolation&&(i.interpolation=n)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Dl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new za(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Il(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ll(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case _a:t=this.InterpolantFactoryMethodDiscrete;break;case bl:t=this.InterpolantFactoryMethodLinear;break;case ul:t=this.InterpolantFactoryMethodSmooth;break;case wu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Re("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return _a;case this.InterpolantFactoryMethodLinear:return bl;case this.InterpolantFactoryMethodSmooth:return ul;case this.InterpolantFactoryMethodBezier:return wu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,n=t.length;i!==n;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,n=t.length;i!==n;++i)t[i]*=e}return this}trim(e,t){let i=this.times,n=i.length,s=0,a=n-1;for(;s!==n&&i[s]<e;)++s;for(;a!==-1&&i[a]>t;)--a;if(++a,s!==0||a!==n){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=i.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ne("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,n=this.values,s=i.length;s===0&&(Ne("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Ne("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){Ne("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(n!==void 0&&M0(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){Ne("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===ul,s=e.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(n)l=!0;else{let u=o*i,d=u-i,f=u+i;for(let p=0;p!==i;++p){let y=t[u+p];if(y!==t[d+p]||y!==t[f+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,d=a*i;for(let f=0;f!==i;++f)t[d+f]=t[u+f]}++a}}if(s>0){e[a]=e[s];for(let o=s*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,n=new i(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};Ei.prototype.ValueTypeName="";Ei.prototype.TimeBufferType=Float32Array;Ei.prototype.ValueBufferType=Float32Array;Ei.prototype.DefaultInterpolation=bl;var qn=class extends Ei{constructor(e,t,i){super(e,t,i)}};qn.prototype.ValueTypeName="bool";qn.prototype.ValueBufferType=Array;qn.prototype.DefaultInterpolation=_a;qn.prototype.InterpolantFactoryMethodLinear=void 0;qn.prototype.InterpolantFactoryMethodSmooth=void 0;var Va=class extends Ei{constructor(e,t,i,n){super(e,t,i,n)}};Va.prototype.ValueTypeName="color";var ms=class extends Ei{constructor(e,t,i,n){super(e,t,i,n)}};ms.prototype.ValueTypeName="number";var Fl=class extends ps{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e,t,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(n-t),c=e*o;for(let h=c+o;c!==h;c+=4)st.slerpFlat(s,0,a,c-o,a,c,l);return s}},gs=class extends Ei{constructor(e,t,i,n){super(e,t,i,n)}InterpolantFactoryMethodLinear(e){return new Fl(this.times,this.values,this.getValueSize(),e)}};gs.prototype.ValueTypeName="quaternion";gs.prototype.InterpolantFactoryMethodSmooth=void 0;var Yn=class extends Ei{constructor(e,t,i){super(e,t,i)}};Yn.prototype.ValueTypeName="string";Yn.prototype.ValueBufferType=Array;Yn.prototype.DefaultInterpolation=_a;Yn.prototype.InterpolantFactoryMethodLinear=void 0;Yn.prototype.InterpolantFactoryMethodSmooth=void 0;var Zs=class extends Ei{constructor(e,t,i,n){super(e,t,i,n)}};Zs.prototype.ValueTypeName="vector";var Ks=class{constructor(e="",t=-1,i=[],n=Cc){this.name=e,this.tracks=i,this.duration=t,this.blendMode=n,this.uuid=Ms(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],i=e.tracks,n=1/(e.fps||1);for(let a=0,o=i.length;a!==o;++a)t.push(Fg(i[a]).scale(n));let s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s.userData=JSON.parse(e.userData||"{}"),s}static toJSON(e){let t=[],i=e.tracks,n={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let s=0,a=i.length;s!==a;++s)t.push(Ei.toJSON(i[s]));return n}static CreateFromMorphTargetSequence(e,t,i,n){let s=t.length,a=[];for(let o=0;o<s;o++){let l=[],c=[];l.push((o+s-1)%s,o,(o+1)%s),c.push(0,1,0);let h=Ig(l);l=Bf(l,1,h),c=Bf(c,1,h),!n&&l[0]===0&&(l.push(s),c.push(c[0])),a.push(new ms(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/i))}return new this(e,-1,a)}static findByName(e,t){let i=e;if(!Array.isArray(e)){let n=e;i=n.geometry&&n.geometry.animations||n.animations}for(let n=0;n<i.length;n++)if(i[n].name===t)return i[n];return null}static CreateClipsFromMorphTargetSequences(e,t,i){let n={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(s);if(h&&h.length>1){let u=h[1],d=n[u];d||(n[u]=d=[]),d.push(c)}}let a=[];for(let o in n)a.push(this.CreateFromMorphTargetSequence(o,n[o],t,i));return a}resetDuration(){let e=this.tracks,t=0;for(let i=0,n=e.length;i!==n;++i){let s=this.tracks[i];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let i=0;i<this.tracks.length;i++)e.push(this.tracks[i].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Lg(r){switch(r.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return ms;case"vector":case"vector2":case"vector3":case"vector4":return Zs;case"color":return Va;case"quaternion":return gs;case"bool":case"boolean":return qn;case"string":return Yn}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+r)}function Fg(r){if(r.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Lg(r.type);if(r.times===void 0){let t=[],i=[];Dg(r.keys,t,i,"value"),r.times=t,r.values=i}return e.parse!==void 0?e.parse(r):new e(r.name,r.times,r.values,r.interpolation)}var br={enabled:!1,files:{},add:function(r,e){this.enabled!==!1&&(zf(r)||(this.files[r]=e))},get:function(r){if(this.enabled!==!1&&!zf(r))return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}};function zf(r){try{let e=r.slice(r.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Ur=class{constructor(e,t,i){let n=this,s=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,s===!1&&n.onStart!==void 0&&n.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,n.onProgress!==void 0&&n.onProgress(h,a,o),a===o&&(s=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=window.localSourceAsset?window.localSourceAsset(h):h,h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Up=new Ur,qi=class{constructor(e){this.manager=e!==void 0?e:Up,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(n,s){i.load(e,n,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};qi.DEFAULT_MATERIAL_NAME="__DEFAULT";var Bn={},Pu=class extends Error{constructor(e,t){super(e),this.response=t}},Nr=class extends qi{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,i,n){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=br.get(`file:${e}`);if(s!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0);return}if(Bn[e]!==void 0){Bn[e].push({onLoad:t,onProgress:i,onError:n});return}Bn[e]=[],Bn[e].push({onLoad:t,onProgress:i,onError:n});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Re("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Bn[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,p=f!==0,y=0,g=new ReadableStream({start(m){b();function b(){u.read().then(({done:S,value:x})=>{if(S)m.close();else{y+=x.byteLength;let E=new ProgressEvent("progress",{lengthComputable:p,loaded:y,total:f});for(let M=0,C=h.length;M<C;M++){let v=h[M];v.onProgress&&v.onProgress(E)}m.enqueue(x),b()}},S=>{m.error(S)})}}});return new Response(g)}else throw new Pu(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{br.add(`file:${e}`,c);let h=Bn[e];delete Bn[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Bn[e];if(h===void 0)throw this.manager.itemError(e),c;delete Bn[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var gr=new WeakMap,Ul=class extends qi{constructor(e){super(e)}load(e,t,i,n){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,a=br.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)s.manager.itemStart(e),setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0);else{let u=gr.get(a);u===void 0&&(u=[],gr.set(a,u)),u.push({onLoad:t,onError:n})}return a}let o=wr("img");function l(){h(),t&&t(this);let u=gr.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}gr.delete(this),s.manager.itemEnd(e)}function c(u){h(),n&&n(u),br.remove(`image:${e}`);let d=gr.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(u)}gr.delete(this),s.manager.itemError(e),s.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),br.add(`image:${e}`,o),s.manager.itemStart(e),o.src=e,o}};var Ga=class extends qi{constructor(e){super(e)}load(e,t,i,n){let s=this,a=new us,o=new Nr(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(s.withCredentials),o.load(e,function(l){let c;try{c=s.parse(l)}catch(h){n!==void 0?n(h):Ne(h);return}s._applyTexData(a,c),t&&t(a,c)},i,n),a}createDataTexture(e){let t=new us;return this._applyTexData(t,this.parse(e)),t}_applyTexData(e,t){t.image!==void 0?e.image=t.image:t.data!==void 0&&(e.image.width=t.width,e.image.height=t.height,e.image.data=t.data),e.wrapS=t.wrapS!==void 0?t.wrapS:yi,e.wrapT=t.wrapT!==void 0?t.wrapT:yi,e.magFilter=t.magFilter!==void 0?t.magFilter:Ut,e.minFilter=t.minFilter!==void 0?t.minFilter:Ut,e.anisotropy=t.anisotropy!==void 0?t.anisotropy:1,t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.mipmaps!==void 0&&(e.mipmaps=t.mipmaps,e.minFilter=rn),t.mipmapCount===1&&(e.minFilter=Ut),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),e.needsUpdate=!0}},Js=class extends qi{constructor(e){super(e)}load(e,t,i,n){let s=new li,a=new Ul(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){s.image=o,s.needsUpdate=!0,t!==void 0&&t(s)},i,n),s}},vs=class extends mt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Y(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Ha=class extends vs{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(mt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Y(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},bu=new Ae,Vf=new T,Gf=new T,Wa=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ve(512,512),this.mapType=Ci,this.map=null,this.mapPass=null,this.matrix=new Ae,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Rr,this._frameExtents=new ve(1,1),this._viewportCount=1,this._viewports=[new rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;Vf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Vf),Gf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Gf),t.updateMatrixWorld(),bu.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(bu,t.coordinateSystem,t.reversedDepth),t.coordinateSystem===Sr||t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(bu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},cl=new T,hl=new st,mn=new T,Xa=class extends mt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ae,this.projectionMatrix=new Ae,this.projectionMatrixInverse=new Ae,this.coordinateSystem=tn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(cl,hl,mn),mn.x===1&&mn.y===1&&mn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cl,hl,mn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(cl,hl,mn),mn.x===1&&mn.y===1&&mn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cl,hl,mn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},ls=new T,Hf=new ve,Wf=new ve,$t=class extends Xa{constructor(e=50,t=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Hs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(va*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Hs*2*Math.atan(Math.tan(va*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){ls.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ls.x,ls.y).multiplyScalar(-e/ls.z),ls.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ls.x,ls.y).multiplyScalar(-e/ls.z)}getViewSize(e,t){return this.getViewBounds(e,Hf,Wf),t.subVectors(Wf,Hf)}setViewOffset(e,t,i,n,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(va*.5*this.fov)/this.zoom,i=2*t,n=this.aspect*i,s=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*n/l,t-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+n,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Iu=class extends Wa{constructor(){super(new $t(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=Hs*2*e.angle*this.focus,n=this.mapSize.width/this.mapSize.height*this.aspect,s=e.distance||t.far;(i!==t.fov||n!==t.aspect||s!==t.far)&&(t.fov=i,t.aspect=n,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},qa=class extends vs{constructor(e,t,i=0,n=Math.PI/3,s=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(mt.DEFAULT_UP),this.updateMatrix(),this.target=new mt,this.distance=i,this.angle=n,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new Iu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Du=class extends Wa{constructor(){super(new $t(90,1,.5,500)),this.isPointLightShadow=!0}},ys=class extends vs{constructor(e,t,i=0,n=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new Du}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},xn=class extends Xa{constructor(e=-1,t=1,i=1,n=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=n,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,n,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,s=i-e,a=i+e,o=n+t,l=n-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Lu=class extends Wa{constructor(){super(new xn(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},_s=class extends vs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(mt.DEFAULT_UP),this.updateMatrix(),this.target=new mt,this.shadow=new Lu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},js=class extends vs{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var Ya=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},$a=class extends yt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var vr=-90,yr=1,Nl=class extends mt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new $t(vr,yr,e,t);n.layers=this.layers,this.add(n);let s=new $t(vr,yr,e,t);s.layers=this.layers,this.add(s);let a=new $t(vr,yr,e,t);a.layers=this.layers,this.add(a);let o=new $t(vr,yr,e,t);o.layers=this.layers,this.add(o);let l=new $t(vr,yr,e,t);l.layers=this.layers,this.add(l);let c=new $t(vr,yr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,n,s,a,o,l]=t;for(let c of t)this.remove(c);if(e===tn)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Sr)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let y=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(i,0,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(i,1,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.generateMipmaps=y,e.setRenderTarget(i,5,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Ol=class extends $t{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},Za=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=Ug.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Ug(){this._document.hidden===!1&&this.reset()}var kl=class{constructor(e,t,i){this.binding=e,this.valueSize=i;let n,s,a;switch(t){case"quaternion":n=this._slerp,s=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(i*6),this._workIndex=5;break;case"string":case"bool":n=this._select,s=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(i*5);break;default:n=this._lerp,s=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(i*5)}this._mixBufferRegion=n,this._mixBufferRegionAdditive=s,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let i=this.buffer,n=this.valueSize,s=e*n+n,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==n;++o)i[s+o]=i[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(i,s,0,o,n)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,i=this.valueSize,n=i*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,n,0,e,i),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,i=this.buffer,n=e*t+t,s=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let l=t*this._origIndex;this._mixBufferRegion(i,n,l,1-s,t)}a>0&&this._mixBufferRegionAdditive(i,n,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(i[l]!==i[l+t]){o.setValue(i,n);break}}saveOriginalState(){let e=this.binding,t=this.buffer,i=this.valueSize,n=i*this._origIndex;e.getValue(t,n);for(let s=i,a=n;s!==a;++s)t[s]=t[n+s%i];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let i=e;i<t;i++)this.buffer[i]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let i=0;i<this.valueSize;i++)this.buffer[t+i]=this.buffer[e+i]}_select(e,t,i,n,s){if(n>=.5)for(let a=0;a!==s;++a)e[t+a]=e[i+a]}_slerp(e,t,i,n){st.slerpFlat(e,t,e,t,e,i,n)}_slerpAdditive(e,t,i,n,s){let a=this._workIndex*s;st.multiplyQuaternionsFlat(e,a,e,t,e,i),st.slerpFlat(e,t,e,t,e,a,n)}_lerp(e,t,i,n,s){let a=1-n;for(let o=0;o!==s;++o){let l=t+o;e[l]=e[l]*a+e[i+o]*n}}_lerpAdditive(e,t,i,n,s){for(let a=0;a!==s;++a){let o=t+a;e[o]=e[o]+e[i+a]*n}}},Qu="\\[\\]\\.:\\/",Ng=new RegExp("["+Qu+"]","g"),ed="[^"+Qu+"]",Og="[^"+Qu.replace("\\.","")+"]",kg=/((?:WC+[\/:])*)/.source.replace("WC",ed),Bg=/(WCOD+)?/.source.replace("WCOD",Og),zg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ed),Vg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ed),Gg=new RegExp("^"+kg+Bg+zg+Vg+"$"),Hg=["material","materials","bones","map"],Fu=class{constructor(e,t,i){let n=i||ft.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,n)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,s=i.length;n!==s;++n)i[n].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},ft=class r{constructor(e,t,i){this.path=t,this.parsedPath=i||r.parseTrackName(t),this.node=r.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new r.Composite(e,t,i):new r(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ng,"")}static parseTrackName(e){let t=Gg.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let s=i.nodeName.substring(n+1);Hg.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},n=i(e.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)e[t++]=i[n]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,n=t.propertyName,s=t.propertyIndex;if(e||(e=r.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Re("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Ne("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ne("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ne("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ne("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ne("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Ne("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Ne("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[n];if(a===void 0){let c=t.nodeName;Ne("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(n==="morphTargetInfluences"){if(!e.geometry){Ne("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ne("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ft.Composite=Fu;ft.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ft.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ft.prototype.GetterByBindingType=[ft.prototype._getValue_direct,ft.prototype._getValue_array,ft.prototype._getValue_arrayElement,ft.prototype._getValue_toArray];ft.prototype.SetterByBindingTypeAndVersioning=[[ft.prototype._setValue_direct,ft.prototype._setValue_direct_setNeedsUpdate,ft.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_array,ft.prototype._setValue_array_setNeedsUpdate,ft.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_arrayElement,ft.prototype._setValue_arrayElement_setNeedsUpdate,ft.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_fromArray,ft.prototype._setValue_fromArray_setNeedsUpdate,ft.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Bl=class{constructor(e,t,i=null,n=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=i,this.blendMode=n;let s=t.tracks,a=s.length,o=new Array(a),l={endingStart:Os,endingEnd:Os};for(let c=0;c!==a;++c){let h=s[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=Ec,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,i=!1){if(e.fadeOut(t),this.fadeIn(t),i===!0){let n=this._clip.duration,s=e._clip.duration,a=s/n,o=n/s;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,i=!1){return e.crossFadeFrom(this,t,i)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,i){let n=this._mixer,s=n.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=n._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=s,l[1]=s+i,c[0]=e/a,c[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,i,n){if(!this.enabled){this._updateWeight(e);return}let s=this._startTime;if(s!==null){let l=(e-s)*i;l<0||i===0?t=0:(this._startTime=null,t=i*l)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case vp:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case Cc:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(n,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let i=this._weightInterpolant;if(i!==null){let n=i.evaluate(e)[0];t*=n,e>i.parameterPositions[1]&&(this.stopFading(),n===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let i=this._timeScaleInterpolant;if(i!==null){let n=i.evaluate(e)[0];t*=n,e>i.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,i=this.loop,n=this.time+e,s=this._loopCount,a=i===gp;if(e===0)return s===-1?n:a&&(s&1)===1?t-n:n;if(i===mp){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(n>=t)n=t;else if(n<0)n=0;else{this.time=n;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=n,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(s===-1&&(e>=0?(s=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),n>=t||n<0){let o=Math.floor(n/t);n-=t*o,s+=Math.abs(o);let l=this.repetitions-s;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,n=e>0?t:0,this.time=n,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=s,this.time=n,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=s,this.time=n;if(a&&(s&1)===1)return t-n}return n}_setEndings(e,t,i){let n=this._interpolantSettings;i?(n.endingStart=ks,n.endingEnd=ks):(e?n.endingStart=this.zeroSlopeAtStart?ks:Os:n.endingStart=xa,t?n.endingEnd=this.zeroSlopeAtEnd?ks:Os:n.endingEnd=xa)}_scheduleFading(e,t,i){let n=this._mixer,s=n.time,a=this._weightInterpolant;a===null&&(a=n._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=s,l[0]=t,o[1]=s+e,l[1]=i,this}},Wg=new Float32Array(1),Ka=class extends Wi{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let i=e._localRoot||this._root,n=e._clip.tracks,s=n.length,a=e._propertyBindings,o=e._interpolants,l=i.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==s;++u){let d=n[u],f=d.name,p=h[f];if(p!==void 0)++p.referenceCount,a[u]=p;else{if(p=a[u],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,f));continue}let y=t&&t._propertyBindings[u].binding.parsedPath;p=new kl(ft.create(i,f,y),d.ValueTypeName,d.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,f),a[u]=p}o[u].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let i=(e._localRoot||this._root).uuid,n=e._clip.uuid,s=this._actionsByClip[n];this._bindAction(e,s&&s.knownActions[0]),this._addInactiveAction(e,n,i)}let t=e._propertyBindings;for(let i=0,n=t.length;i!==n;++i){let s=t[i];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let i=0,n=t.length;i!==n;++i){let s=t[i];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,i){let n=this._actions,s=this._actionsByClip,a=s[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,s[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=n.length,n.push(e),a.actionByRoot[i]=e}_removeInactiveAction(e){let t=this._actions,i=t[t.length-1],n=e._cacheIndex;i._cacheIndex=n,t[n]=i,t.pop(),e._cacheIndex=null;let s=e._clip.uuid,a=this._actionsByClip,o=a[s],l=o.knownActions,c=l[l.length-1],h=e._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),e._byClipCacheIndex=null;let u=o.actionByRoot,d=(e._localRoot||this._root).uuid;delete u[d],l.length===0&&delete a[s],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let i=0,n=t.length;i!==n;++i){let s=t[i];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(e){let t=this._actions,i=e._cacheIndex,n=this._nActiveActions++,s=t[n];e._cacheIndex=n,t[n]=e,s._cacheIndex=i,t[i]=s}_takeBackAction(e){let t=this._actions,i=e._cacheIndex,n=--this._nActiveActions,s=t[n];e._cacheIndex=n,t[n]=e,s._cacheIndex=i,t[i]=s}_addInactiveBinding(e,t,i){let n=this._bindingsByRootAndName,s=this._bindings,a=n[t];a===void 0&&(a={},n[t]=a),a[i]=e,e._cacheIndex=s.length,s.push(e)}_removeInactiveBinding(e){let t=this._bindings,i=e.binding,n=i.rootNode.uuid,s=i.path,a=this._bindingsByRootAndName,o=a[n],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete o[s],Object.keys(o).length===0&&delete a[n]}_lendBinding(e){let t=this._bindings,i=e._cacheIndex,n=this._nActiveBindings++,s=t[n];e._cacheIndex=n,t[n]=e,s._cacheIndex=i,t[i]=s}_takeBackBinding(e){let t=this._bindings,i=e._cacheIndex,n=--this._nActiveBindings,s=t[n];e._cacheIndex=n,t[n]=e,s._cacheIndex=i,t[i]=s}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,i=e[t];return i===void 0&&(i=new za(new Float32Array(2),new Float32Array(2),1,Wg),i.__cacheIndex=t,e[t]=i),i}_takeBackControlInterpolant(e){let t=this._controlInterpolants,i=e.__cacheIndex,n=--this._nActiveControlInterpolants,s=t[n];e.__cacheIndex=n,t[n]=e,s.__cacheIndex=i,t[i]=s}clipAction(e,t,i){let n=t||this._root,s=n.uuid,a=typeof e=="string"?Ks.findByName(n,e):e,o=a!==null?a.uuid:e,l=this._actionsByClip[o],c=null;if(i===void 0&&(a!==null?i=a.blendMode:i=Cc),l!==void 0){let u=l.actionByRoot[s];if(u!==void 0&&u.blendMode===i)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new Bl(this,a,t,i);return this._bindAction(h,c),this._addInactiveAction(h,o,s),h}existingAction(e,t){let i=t||this._root,n=i.uuid,s=typeof e=="string"?Ks.findByName(i,e):e,a=s?s.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[n]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let i=t-1;i>=0;--i)e[i].stop();return this}update(e){e*=this.timeScale;let t=this._actions,i=this._nActiveActions,n=this.time+=e,s=Math.sign(e),a=this._accuIndex^=1;for(let c=0;c!==i;++c)t[c]._update(n,e,s,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,i=e.uuid,n=this._actionsByClip,s=n[i];if(s!==void 0){let a=s.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,t[h]=u,t.pop(),this._removeInactiveBindingsForAction(c)}delete n[i]}}uncacheRoot(e){let t=e.uuid,i=this._actionsByClip;for(let a in i){let o=i[a].actionByRoot,l=o[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let n=this._bindingsByRootAndName,s=n[t];if(s!==void 0)for(let a in s){let o=s[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let i=this.existingAction(e,t);i!==null&&(this._deactivateAction(i),this._removeInactiveAction(i))}};var Xf=new Ae,Ja=class{constructor(e,t,i=0,n=1/0){this.ray=new _n(e,t),this.near=i,this.far=n,this.camera=null,this.layers=new Ar,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ne("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Xf.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Xf),this}intersectObject(e,t=!0,i=[]){return Uu(e,this,i,t),i.sort(qf),i}intersectObjects(e,t=!0,i=[]){for(let n=0,s=e.length;n<s;n++)Uu(e[n],this,i,t);return i.sort(qf),i}};function qf(r,e){return r.distance-e.distance}function Uu(r,e,t,i){let n=!0;if(r.layers.test(e.layers)&&r.raycast(e,t)===!1&&(n=!1),n===!0&&i===!0){let s=r.children;for(let a=0,o=s.length;a<o;a++)Uu(s[a],e,t,!0)}}var Or=class{constructor(e=1,t=0,i=0){this.radius=e,this.phi=t,this.theta=i}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Je(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos(Je(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Nu=class r{static{r.prototype.isMatrix2=!0}constructor(e,t,i,n){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,n){let s=this.elements;return s[0]=e,s[2]=t,s[1]=i,s[3]=n,this}};var ja=class extends Wi{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(e===void 0){Re("Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function td(r,e,t,i){let n=Xg(i);switch(t){case Xu:return r*e;case Yl:return r*e/n.components*n.byteLength;case $l:return r*e/n.components*n.byteLength;case ws:return r*e*2/n.components*n.byteLength;case Zl:return r*e*2/n.components*n.byteLength;case qu:return r*e*3/n.components*n.byteLength;case ki:return r*e*4/n.components*n.byteLength;case Kl:return r*e*4/n.components*n.byteLength;case ho:case uo:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case fo:case po:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case jl:case ec:return Math.max(r,16)*Math.max(e,8)/4;case Jl:case Ql:return Math.max(r,8)*Math.max(e,8)/2;case tc:case ic:case sc:case rc:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case nc:case mo:case ac:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case oc:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case lc:return Math.floor((r+4)/5)*Math.floor((e+3)/4)*16;case cc:return Math.floor((r+4)/5)*Math.floor((e+4)/5)*16;case hc:return Math.floor((r+5)/6)*Math.floor((e+4)/5)*16;case uc:return Math.floor((r+5)/6)*Math.floor((e+5)/6)*16;case dc:return Math.floor((r+7)/8)*Math.floor((e+4)/5)*16;case fc:return Math.floor((r+7)/8)*Math.floor((e+5)/6)*16;case pc:return Math.floor((r+7)/8)*Math.floor((e+7)/8)*16;case mc:return Math.floor((r+9)/10)*Math.floor((e+4)/5)*16;case gc:return Math.floor((r+9)/10)*Math.floor((e+5)/6)*16;case vc:return Math.floor((r+9)/10)*Math.floor((e+7)/8)*16;case yc:return Math.floor((r+9)/10)*Math.floor((e+9)/10)*16;case _c:return Math.floor((r+11)/12)*Math.floor((e+9)/10)*16;case xc:return Math.floor((r+11)/12)*Math.floor((e+11)/12)*16;case bc:case Sc:case wc:return Math.ceil(r/4)*Math.ceil(e/4)*16;case Mc:case Tc:return Math.ceil(r/4)*Math.ceil(e/4)*8;case go:case Ac:return Math.ceil(r/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Xg(r){switch(r){case Ci:case Vu:return{byteLength:1,components:1};case Br:case Gu:case zt:return{byteLength:2,components:1};case Xl:case ql:return{byteLength:2,components:4};case an:case Wl:case mi:return{byteLength:4,components:1};case Hu:case Wu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${r}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"185"}}));typeof window<"u"&&(window.__THREE__?Re("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="185");function sm(){let r=null,e=!1,t=null,i=null;function n(s,a){t(s,a),i=r.requestAnimationFrame(n)}return{start:function(){e!==!0&&t!==null&&r!==null&&(i=r.requestAnimationFrame(n),e=!0)},stop:function(){r!==null&&r.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function Yg(r){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=r.createBuffer();r.bindBuffer(l,d),r.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=r.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=r.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=r.HALF_FLOAT:f=r.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=r.SHORT;else if(c instanceof Uint32Array)f=r.UNSIGNED_INT;else if(c instanceof Int32Array)f=r.INT;else if(c instanceof Int8Array)f=r.BYTE;else if(c instanceof Uint8Array)f=r.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){let h=l.array,u=l.updateRanges;if(r.bindBuffer(c,o),u.length===0)r.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){let p=u[d],y=u[f];y.start<=p.start+p.count+1?p.count=Math.max(p.count,y.start+y.count-p.start):(++d,u[d]=y)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){let y=u[f];r.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(r.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:n,remove:s,update:a}}var $g=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Kg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Jg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,jg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Qg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ev=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,tv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,iv=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,nv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,sv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,rv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,av=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,ov=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,lv=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,cv=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,hv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,uv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,dv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,fv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,pv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,mv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,gv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,vv=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,yv=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,_v=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,xv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,bv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Sv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,wv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Mv="gl_FragColor = linearToOutputTexel( gl_FragColor );",Tv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Av=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Ev=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Cv=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Rv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Pv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Iv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Dv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Lv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Fv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Uv=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Nv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ov=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,kv=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Bv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,zv=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Vv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Gv=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Hv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Wv=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Xv=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,qv=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Yv=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,$v=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Zv=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Kv=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Jv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,jv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Qv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ey=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ty=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,iy=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ny=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,sy=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ry=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ay=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,oy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ly=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,cy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hy=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,uy=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,dy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,fy=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,py=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,my=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,vy=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,yy=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_y=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,xy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,by=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Sy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,wy=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,My=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ty=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ay=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ey=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Cy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ry=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Py=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Iy=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Dy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ly=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Fy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Uy=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ny=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Oy=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,ky=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,By=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,zy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Vy=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Gy=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Hy=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Wy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Xy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,qy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Yy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,$y=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Zy=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ky=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jy=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,e_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,t_=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,i_=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,n_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,s_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,r_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,a_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,o_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,l_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,c_=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,h_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,u_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,d_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,f_=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,p_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,m_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,g_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,v_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,y_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,__=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,x_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,b_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,S_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,w_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,M_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,T_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,A_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,E_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qe={alphahash_fragment:$g,alphahash_pars_fragment:Zg,alphamap_fragment:Kg,alphamap_pars_fragment:Jg,alphatest_fragment:jg,alphatest_pars_fragment:Qg,aomap_fragment:ev,aomap_pars_fragment:tv,batching_pars_vertex:iv,batching_vertex:nv,begin_vertex:sv,beginnormal_vertex:rv,bsdfs:av,iridescence_fragment:ov,bumpmap_pars_fragment:lv,clipping_planes_fragment:cv,clipping_planes_pars_fragment:hv,clipping_planes_pars_vertex:uv,clipping_planes_vertex:dv,color_fragment:fv,color_pars_fragment:pv,color_pars_vertex:mv,color_vertex:gv,common:vv,cube_uv_reflection_fragment:yv,defaultnormal_vertex:_v,displacementmap_pars_vertex:xv,displacementmap_vertex:bv,emissivemap_fragment:Sv,emissivemap_pars_fragment:wv,colorspace_fragment:Mv,colorspace_pars_fragment:Tv,envmap_fragment:Av,envmap_common_pars_fragment:Ev,envmap_pars_fragment:Cv,envmap_pars_vertex:Rv,envmap_physical_pars_fragment:zv,envmap_vertex:Pv,fog_vertex:Iv,fog_pars_vertex:Dv,fog_fragment:Lv,fog_pars_fragment:Fv,gradientmap_pars_fragment:Uv,lightmap_pars_fragment:Nv,lights_lambert_fragment:Ov,lights_lambert_pars_fragment:kv,lights_pars_begin:Bv,lights_toon_fragment:Vv,lights_toon_pars_fragment:Gv,lights_phong_fragment:Hv,lights_phong_pars_fragment:Wv,lights_physical_fragment:Xv,lights_physical_pars_fragment:qv,lights_fragment_begin:Yv,lights_fragment_maps:$v,lights_fragment_end:Zv,lightprobes_pars_fragment:Kv,logdepthbuf_fragment:Jv,logdepthbuf_pars_fragment:jv,logdepthbuf_pars_vertex:Qv,logdepthbuf_vertex:ey,map_fragment:ty,map_pars_fragment:iy,map_particle_fragment:ny,map_particle_pars_fragment:sy,metalnessmap_fragment:ry,metalnessmap_pars_fragment:ay,morphinstance_vertex:oy,morphcolor_vertex:ly,morphnormal_vertex:cy,morphtarget_pars_vertex:hy,morphtarget_vertex:uy,normal_fragment_begin:dy,normal_fragment_maps:fy,normal_pars_fragment:py,normal_pars_vertex:my,normal_vertex:gy,normalmap_pars_fragment:vy,clearcoat_normal_fragment_begin:yy,clearcoat_normal_fragment_maps:_y,clearcoat_pars_fragment:xy,iridescence_pars_fragment:by,opaque_fragment:Sy,packing:wy,premultiplied_alpha_fragment:My,project_vertex:Ty,dithering_fragment:Ay,dithering_pars_fragment:Ey,roughnessmap_fragment:Cy,roughnessmap_pars_fragment:Ry,shadowmap_pars_fragment:Py,shadowmap_pars_vertex:Iy,shadowmap_vertex:Dy,shadowmask_pars_fragment:Ly,skinbase_vertex:Fy,skinning_pars_vertex:Uy,skinning_vertex:Ny,skinnormal_vertex:Oy,specularmap_fragment:ky,specularmap_pars_fragment:By,tonemapping_fragment:zy,tonemapping_pars_fragment:Vy,transmission_fragment:Gy,transmission_pars_fragment:Hy,uv_pars_fragment:Wy,uv_pars_vertex:Xy,uv_vertex:qy,worldpos_vertex:Yy,background_vert:$y,background_frag:Zy,backgroundCube_vert:Ky,backgroundCube_frag:Jy,cube_vert:jy,cube_frag:Qy,depth_vert:e_,depth_frag:t_,distance_vert:i_,distance_frag:n_,equirect_vert:s_,equirect_frag:r_,linedashed_vert:a_,linedashed_frag:o_,meshbasic_vert:l_,meshbasic_frag:c_,meshlambert_vert:h_,meshlambert_frag:u_,meshmatcap_vert:d_,meshmatcap_frag:f_,meshnormal_vert:p_,meshnormal_frag:m_,meshphong_vert:g_,meshphong_frag:v_,meshphysical_vert:y_,meshphysical_frag:__,meshtoon_vert:x_,meshtoon_frag:b_,points_vert:S_,points_frag:w_,shadow_vert:M_,shadow_frag:T_,sprite_vert:A_,sprite_frag:E_},xe={common:{diffuse:{value:new Y(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ge}},envmap:{envMap:{value:null},envMapRotation:{value:new Ge},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ge}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ge}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ge},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ge},normalScale:{value:new ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ge},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ge}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ge}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ge}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Y(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new T},probesMax:{value:new T},probesResolution:{value:new T}},points:{diffuse:{value:new Y(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0},uvTransform:{value:new Ge}},sprite:{diffuse:{value:new Y(16777215)},opacity:{value:1},center:{value:new ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}}},Tn={basic:{uniforms:gi([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:gi([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Y(0)},envMapIntensity:{value:1}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:gi([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Y(0)},specular:{value:new Y(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:gi([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new Y(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:gi([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new Y(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:gi([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:gi([xe.points,xe.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:gi([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:gi([xe.common,xe.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:gi([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:gi([xe.sprite,xe.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ge},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ge}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distance:{uniforms:gi([xe.common,xe.displacementmap,{referencePosition:{value:new T},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distance_vert,fragmentShader:Qe.distance_frag},shadow:{uniforms:gi([xe.lights,xe.fog,{color:{value:new Y(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};Tn.physical={uniforms:gi([Tn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ge},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ge},clearcoatNormalScale:{value:new ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ge},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ge},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ge},sheen:{value:0},sheenColor:{value:new Y(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ge},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ge},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ge},transmissionSamplerSize:{value:new ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ge},attenuationDistance:{value:0},attenuationColor:{value:new Y(0)},specularColor:{value:new Y(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ge},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ge},anisotropyVector:{value:new ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ge}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};var Ic={r:0,b:0,g:0},C_=new Ae,rm=new Ge;rm.set(-1,0,0,0,1,0,0,0,1);function R_(r,e,t,i,n,s){let a=new Y(0),o=n===!0?0:1,l,c,h=null,u=0,d=null;function f(b){let S=b.isScene===!0?b.background:null;if(S&&S.isTexture){let x=b.backgroundBlurriness>0;S=e.get(S,x)}return S}function p(b){let S=!1,x=f(b);x===null?g(a,o):x&&x.isColor&&(g(x,1),S=!0);let E=r.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,s):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(r.autoClear||S)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function y(b,S){let x=f(S);x&&(x.isCubeTexture||x.mapping===lo)?(c===void 0&&(c=new He(new Ir(1,1,1),new We({name:"BackgroundCubeMaterial",uniforms:tr(Tn.backgroundCube.uniforms),vertexShader:Tn.backgroundCube.vertexShader,fragmentShader:Tn.backgroundCube.fragmentShader,side:xi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,M,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(C_.makeRotationFromEuler(S.backgroundRotation)).transpose(),x.isCubeTexture&&x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(rm),c.material.toneMapped=Ve.getTransfer(x.colorSpace)!==ht,(h!==x||u!==x.version||d!==r.toneMapping)&&(c.material.needsUpdate=!0,h=x,u=x.version,d=r.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new He(new nn(2,2),new We({name:"BackgroundMaterial",uniforms:tr(Tn.background.uniforms),vertexShader:Tn.background.vertexShader,fragmentShader:Tn.background.fragmentShader,side:Gn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=Ve.getTransfer(x.colorSpace)!==ht,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||d!==r.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,d=r.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function g(b,S){b.getRGB(Ic,ju(r)),t.buffers.color.setClear(Ic.r,Ic.g,Ic.b,S,s)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(b,S=1){a.set(b),o=S,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(b){o=b,g(a,o)},render:p,addToRenderList:y,dispose:m}}function P_(r,e){let t=r.getParameter(r.MAX_VERTEX_ATTRIBS),i={},n=d(null),s=n,a=!1;function o(P,L,B,k,U){let V=!1,X=u(P,k,B,L);s!==X&&(s=X,c(s.object)),V=f(P,k,B,U),V&&p(P,k,B,U),U!==null&&e.update(U,r.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,x(P,L,B,k),U!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function l(){return r.createVertexArray()}function c(P){return r.bindVertexArray(P)}function h(P){return r.deleteVertexArray(P)}function u(P,L,B,k){let U=k.wireframe===!0,V=i[L.id];V===void 0&&(V={},i[L.id]=V);let X=P.isInstancedMesh===!0?P.id:0,Q=V[X];Q===void 0&&(Q={},V[X]=Q);let ie=Q[B.id];ie===void 0&&(ie={},Q[B.id]=ie);let le=ie[U];return le===void 0&&(le=d(l()),ie[U]=le),le}function d(P){let L=[],B=[],k=[];for(let U=0;U<t;U++)L[U]=0,B[U]=0,k[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:B,attributeDivisors:k,object:P,attributes:{},index:null}}function f(P,L,B,k){let U=s.attributes,V=L.attributes,X=0,Q=B.getAttributes();for(let ie in Q)if(Q[ie].location>=0){let ye=U[ie],fe=V[ie];if(fe===void 0&&(ie==="instanceMatrix"&&P.instanceMatrix&&(fe=P.instanceMatrix),ie==="instanceColor"&&P.instanceColor&&(fe=P.instanceColor)),ye===void 0||ye.attribute!==fe||fe&&ye.data!==fe.data)return!0;X++}return s.attributesNum!==X||s.index!==k}function p(P,L,B,k){let U={},V=L.attributes,X=0,Q=B.getAttributes();for(let ie in Q)if(Q[ie].location>=0){let ye=V[ie];ye===void 0&&(ie==="instanceMatrix"&&P.instanceMatrix&&(ye=P.instanceMatrix),ie==="instanceColor"&&P.instanceColor&&(ye=P.instanceColor));let fe={};fe.attribute=ye,ye&&ye.data&&(fe.data=ye.data),U[ie]=fe,X++}s.attributes=U,s.attributesNum=X,s.index=k}function y(){let P=s.newAttributes;for(let L=0,B=P.length;L<B;L++)P[L]=0}function g(P){m(P,0)}function m(P,L){let B=s.newAttributes,k=s.enabledAttributes,U=s.attributeDivisors;B[P]=1,k[P]===0&&(r.enableVertexAttribArray(P),k[P]=1),U[P]!==L&&(r.vertexAttribDivisor(P,L),U[P]=L)}function b(){let P=s.newAttributes,L=s.enabledAttributes;for(let B=0,k=L.length;B<k;B++)L[B]!==P[B]&&(r.disableVertexAttribArray(B),L[B]=0)}function S(P,L,B,k,U,V,X){X===!0?r.vertexAttribIPointer(P,L,B,U,V):r.vertexAttribPointer(P,L,B,k,U,V)}function x(P,L,B,k){y();let U=k.attributes,V=B.getAttributes(),X=L.defaultAttributeValues;for(let Q in V){let ie=V[Q];if(ie.location>=0){let le=U[Q];if(le===void 0&&(Q==="instanceMatrix"&&P.instanceMatrix&&(le=P.instanceMatrix),Q==="instanceColor"&&P.instanceColor&&(le=P.instanceColor)),le!==void 0){let ye=le.normalized,fe=le.itemSize,ze=e.get(le);if(ze===void 0)continue;let xt=ze.buffer,nt=ze.type,K=ze.bytesPerElement,he=nt===r.INT||nt===r.UNSIGNED_INT||le.gpuType===Wl;if(le.isInterleavedBufferAttribute){let re=le.data,Be=re.stride,qe=le.offset;if(re.isInstancedInterleavedBuffer){for(let Ue=0;Ue<ie.locationSize;Ue++)m(ie.location+Ue,re.meshPerAttribute);P.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let Ue=0;Ue<ie.locationSize;Ue++)g(ie.location+Ue);r.bindBuffer(r.ARRAY_BUFFER,xt);for(let Ue=0;Ue<ie.locationSize;Ue++)S(ie.location+Ue,fe/ie.locationSize,nt,ye,Be*K,(qe+fe/ie.locationSize*Ue)*K,he)}else{if(le.isInstancedBufferAttribute){for(let re=0;re<ie.locationSize;re++)m(ie.location+re,le.meshPerAttribute);P.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=le.meshPerAttribute*le.count)}else for(let re=0;re<ie.locationSize;re++)g(ie.location+re);r.bindBuffer(r.ARRAY_BUFFER,xt);for(let re=0;re<ie.locationSize;re++)S(ie.location+re,fe/ie.locationSize,nt,ye,fe*K,fe/ie.locationSize*re*K,he)}}else if(X!==void 0){let ye=X[Q];if(ye!==void 0)switch(ye.length){case 2:r.vertexAttrib2fv(ie.location,ye);break;case 3:r.vertexAttrib3fv(ie.location,ye);break;case 4:r.vertexAttrib4fv(ie.location,ye);break;default:r.vertexAttrib1fv(ie.location,ye)}}}}b()}function E(){A();for(let P in i){let L=i[P];for(let B in L){let k=L[B];for(let U in k){let V=k[U];for(let X in V)h(V[X].object),delete V[X];delete k[U]}}delete i[P]}}function M(P){if(i[P.id]===void 0)return;let L=i[P.id];for(let B in L){let k=L[B];for(let U in k){let V=k[U];for(let X in V)h(V[X].object),delete V[X];delete k[U]}}delete i[P.id]}function C(P){for(let L in i){let B=i[L];for(let k in B){let U=B[k];if(U[P.id]===void 0)continue;let V=U[P.id];for(let X in V)h(V[X].object),delete V[X];delete U[P.id]}}}function v(P){for(let L in i){let B=i[L],k=P.isInstancedMesh===!0?P.id:0,U=B[k];if(U!==void 0){for(let V in U){let X=U[V];for(let Q in X)h(X[Q].object),delete X[Q];delete U[V]}delete B[k],Object.keys(B).length===0&&delete i[L]}}}function A(){I(),a=!0,s!==n&&(s=n,c(s.object))}function I(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:A,resetDefaultState:I,dispose:E,releaseStatesOfGeometry:M,releaseStatesOfObject:v,releaseStatesOfProgram:C,initAttributes:y,enableAttribute:g,disableUnusedAttributes:b}}function I_(r,e,t){let i;function n(l){i=l}function s(l,c){r.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(r.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,i,1)}this.setMode=n,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function D_(r,e,t,i){let n;function s(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let C=e.get("EXT_texture_filter_anisotropic");n=r.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(C){return!(C!==ki&&i.convert(C)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){let v=C===zt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==Ci&&i.convert(C)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==mi&&!v)}function l(C){if(C==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Re("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&d===!1&&Re("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let f=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),p=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=r.getParameter(r.MAX_TEXTURE_SIZE),g=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),m=r.getParameter(r.MAX_VERTEX_ATTRIBS),b=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),S=r.getParameter(r.MAX_VARYING_VECTORS),x=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),E=r.getParameter(r.MAX_SAMPLES),M=r.getParameter(r.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:y,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:S,maxFragmentUniforms:x,maxSamples:E,samples:M}}function L_(r){let e=this,t=null,i=0,n=!1,s=!1,a=new Ai,o=new Ge,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||n;return n=d,i=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,y=u.clipIntersection,g=u.clipShadows,m=r.get(u);if(!n||p===null||p.length===0||s&&!g)s?h(null):c();else{let b=s?0:i,S=b*4,x=m.clippingState||null;l.value=x,x=h(p,d,S,f);for(let E=0;E!==S;++E)x[E]=t[E];m.clippingState=x,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,f,p){let y=u!==null?u.length:0,g=null;if(y!==0){if(g=l.value,p!==!0||g===null){let m=f+y*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let S=0,x=f;S!==y;++S,x+=4)a.copy(u[S]).applyMatrix4(b,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,g}}var Ts=4,Np=[.125,.215,.35,.446,.526,.582],ir=20,F_=256,vo=new xn,Op=new Y,id=null,nd=0,sd=0,rd=!1,U_=new T,Wr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,n=100,s={}){let{size:a=256,position:o=U_}=s;id=this._renderer.getRenderTarget(),nd=this._renderer.getActiveCubeFace(),sd=this._renderer.getActiveMipmapLevel(),rd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,n,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=zp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Bp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(id,nd,sd),this._renderer.xr.enabled=rd,e.scissorTest=!1,Gr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===xs||e.mapping===er?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),id=this._renderer.getRenderTarget(),nd=this._renderer.getActiveCubeFace(),sd=this._renderer.getActiveMipmapLevel(),rd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Ut,minFilter:Ut,generateMipmaps:!1,type:zt,format:ki,colorSpace:Gs,depthBuffer:!1},n=kp(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=kp(e,t,i);let{_lodMax:s}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=N_(s)),this._blurMaterial=k_(s,e,t),this._ggxMaterial=O_(s,e,t)}return n}_compileMaterial(e){let t=new He(new yt,e);this._renderer.compile(t,vo)}_sceneToCubeUV(e,t,i,n,s){let l=new $t(90,1,t,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(Op),u.toneMapping=sn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(n),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new He(new Ir,new Hn({name:"PMREM.Background",side:xi,depthWrite:!1,depthTest:!1})));let y=this._backgroundBox,g=y.material,m=!1,b=e.background;b?b.isColor&&(g.color.copy(b),e.background=null,m=!0):(g.color.copy(Op),m=!0);for(let S=0;S<6;S++){let x=S%3;x===0?(l.up.set(0,c[S],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+h[S],s.y,s.z)):x===1?(l.up.set(0,0,c[S]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+h[S],s.z)):(l.up.set(0,c[S],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+h[S]));let E=this._cubeSize;Gr(n,x*E,S>2?E:0,E,E),u.setRenderTarget(n),m&&u.render(y,l),u.render(e,l)}u.toneMapping=f,u.autoClear=d,e.background=b}_textureToCubeUV(e,t){let i=this._renderer,n=e.mapping===xs||e.mapping===er;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=zp()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Bp());let s=n?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=s;let o=s.uniforms;o.envMap.value=e;let l=this._cubeSize;Gr(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,vo)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let n=this._lodMeshes.length;for(let s=1;s<n;s++)this._applyGGXFilter(e,s-1,s);t.autoClear=i}_applyGGXFilter(e,t,i){let n=this._renderer,s=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-h*h),d=0+c*1.25,f=u*d,{_lodMax:p}=this,y=this._sizeLods[i],g=3*y*(i>p-Ts?i-p+Ts:0),m=4*(this._cubeSize-y);l.envMap.value=e.texture,l.roughness.value=f,l.mipInt.value=p-t,Gr(s,g,m,3*y,2*y),n.setRenderTarget(s),n.render(o,vo),l.envMap.value=s.texture,l.roughness.value=0,l.mipInt.value=p-i,Gr(e,g,m,3*y,2*y),n.setRenderTarget(e),n.render(o,vo)}_blur(e,t,i,n,s){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,n,"latitudinal",s),this._halfBlur(a,e,i,i,n,"longitudinal",s)}_halfBlur(e,t,i,n,s,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&Ne("blur direction must be either latitudinal or longitudinal!");let h=3,u=this._lodMeshes[n];u.material=c;let d=c.uniforms,f=this._sizeLods[i]-1,p=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*ir-1),y=s/p,g=isFinite(s)?1+Math.floor(h*y):ir;g>ir&&Re(`sigmaRadians, ${s}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${ir}`);let m=[],b=0;for(let C=0;C<ir;++C){let v=C/y,A=Math.exp(-v*v/2);m.push(A),C===0?b+=A:C<g&&(b+=2*A)}for(let C=0;C<m.length;C++)m[C]=m[C]/b;d.envMap.value=e.texture,d.samples.value=g,d.weights.value=m,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:S}=this;d.dTheta.value=p,d.mipInt.value=S-i;let x=this._sizeLods[n],E=3*x*(n>S-Ts?n-S+Ts:0),M=4*(this._cubeSize-x);Gr(t,E,M,3*x,2*x),l.setRenderTarget(t),l.render(u,vo)}};function N_(r){let e=[],t=[],i=[],n=r,s=r-Ts+1+Np.length;for(let a=0;a<s;a++){let o=Math.pow(2,n);e.push(o);let l=1/o;a>r-Ts?l=Np[a-r+Ts-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,p=6,y=3,g=2,m=1,b=new Float32Array(y*p*f),S=new Float32Array(g*p*f),x=new Float32Array(m*p*f);for(let M=0;M<f;M++){let C=M%3*2/3-1,v=M>2?0:-1,A=[C,v,0,C+2/3,v,0,C+2/3,v+1,0,C,v,0,C+2/3,v+1,0,C,v+1,0];b.set(A,y*p*M),S.set(d,g*p*M);let I=[M,M,M,M,M,M];x.set(I,m*p*M)}let E=new yt;E.setAttribute("position",new ct(b,y)),E.setAttribute("uv",new ct(S,g)),E.setAttribute("faceIndex",new ct(x,m)),i.push(new He(E,null)),n>Ts&&n--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function kp(r,e,t){let i=new Pt(r,e,t);return i.texture.mapping=lo,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Gr(r,e,t,i,n){r.viewport.set(e,t,i,n),r.scissor.set(e,t,i,n)}function O_(r,e,t){return new We({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:F_,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Uc(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function k_(r,e,t){let i=new Float32Array(ir),n=new T(0,1,0);return new We({name:"SphericalGaussianBlur",defines:{n:ir,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:n}},vertexShader:Uc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Bp(){return new We({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Uc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function zp(){return new We({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Uc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Uc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}var Lc=class extends Pt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},n=[i,i,i,i,i,i];this.texture=new Pa(n),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new Ir(5,5,5),s=new We({name:"CubemapFromEquirect",uniforms:tr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:xi,blending:Yi});s.uniforms.tEquirect.value=t;let a=new He(n,s),o=t.minFilter;return t.minFilter===rn&&(t.minFilter=Ut),new Nl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,n=!0){let s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,n);e.setRenderTarget(s)}};function B_(r){let e=new WeakMap,t=new WeakMap,i=null;function n(d,f=!1){return d==null?null:f?a(d):s(d)}function s(d){if(d&&d.isTexture){let f=d.mapping;if(f===bs||f===Gl)if(e.has(d)){let p=e.get(d).texture;return o(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let y=new Lc(p.height);return y.fromEquirectangularTexture(r,d),e.set(d,y),d.addEventListener("dispose",c),o(y.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture){let f=d.mapping,p=f===bs||f===Gl,y=f===xs||f===er;if(p||y){let g=t.get(d),m=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return i===null&&(i=new Wr(r)),g=p?i.fromEquirectangular(d,g):i.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),g.texture;if(g!==void 0)return g.texture;{let b=d.image;return p&&b&&b.height>0||y&&b&&l(b)?(i===null&&(i=new Wr(r)),g=p?i.fromEquirectangular(d):i.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,f){return f===bs?d.mapping=xs:f===Gl&&(d.mapping=er),d}function l(d){let f=0,p=6;for(let y=0;y<p;y++)d[y]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function z_(r){let e={};function t(i){if(e[i]!==void 0)return e[i];let n=r.getExtension(i);return e[i]=n,n}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let n=t(i);return n===null&&Bs("WebGLRenderer: "+i+" extension not supported."),n}}}function V_(r,e,t,i){let n={},s=new WeakMap;function a(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let p in d.attributes)e.remove(d.attributes[p]);d.removeEventListener("dispose",a),delete n[d.id];let f=s.get(d);f&&(e.remove(f),s.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return n[d.id]===!0||(d.addEventListener("dispose",a),n[d.id]=!0,t.memory.geometries++),d}function l(u){let d=u.attributes;for(let f in d)e.update(d[f],r.ARRAY_BUFFER)}function c(u){let d=[],f=u.index,p=u.attributes.position,y=0;if(p===void 0)return;if(f!==null){let b=f.array;y=f.version;for(let S=0,x=b.length;S<x;S+=3){let E=b[S+0],M=b[S+1],C=b[S+2];d.push(E,M,M,C,C,E)}}else{let b=p.array;y=p.version;for(let S=0,x=b.length/3-1;S<x;S+=3){let E=S+0,M=S+1,C=S+2;d.push(E,M,M,C,C,E)}}let g=new(p.count>=65535?Ta:Ws)(d,1);g.version=y;let m=s.get(u);m&&e.remove(m),s.set(u,g)}function h(u){let d=s.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return s.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function G_(r,e,t){let i;function n(u){i=u}let s,a;function o(u){s=u.type,a=u.bytesPerElement}function l(u,d){r.drawElements(i,d,s,u*a),t.update(d,i,1)}function c(u,d,f){f!==0&&(r.drawElementsInstanced(i,d,s,u*a,f),t.update(d,i,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,s,u,0,f);let y=0;for(let g=0;g<f;g++)y+=d[g];t.update(y,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function H_(r){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(t.calls++,a){case r.TRIANGLES:t.triangles+=o*(s/3);break;case r.LINES:t.lines+=o*(s/2);break;case r.LINE_STRIP:t.lines+=o*(s-1);break;case r.LINE_LOOP:t.lines+=o*s;break;case r.POINTS:t.points+=o*s;break;default:Ne("WebGLInfo: Unknown draw mode:",a);break}}function n(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:n,update:i}}function W_(r,e,t){let i=new WeakMap,n=new rt;function s(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let A=function(){C.dispose(),i.delete(o),o.removeEventListener("dispose",A)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],S=0;f===!0&&(S=1),p===!0&&(S=2),y===!0&&(S=3);let x=o.attributes.position.count*S,E=1;x>e.maxTextureSize&&(E=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let M=new Float32Array(x*E*4*u),C=new Sa(M,x,E,u);C.type=mi,C.needsUpdate=!0;let v=S*4;for(let I=0;I<u;I++){let P=g[I],L=m[I],B=b[I],k=x*E*4*I;for(let U=0;U<P.count;U++){let V=U*v;f===!0&&(n.fromBufferAttribute(P,U),M[k+V+0]=n.x,M[k+V+1]=n.y,M[k+V+2]=n.z,M[k+V+3]=0),p===!0&&(n.fromBufferAttribute(L,U),M[k+V+4]=n.x,M[k+V+5]=n.y,M[k+V+6]=n.z,M[k+V+7]=0),y===!0&&(n.fromBufferAttribute(B,U),M[k+V+8]=n.x,M[k+V+9]=n.y,M[k+V+10]=n.z,M[k+V+11]=B.itemSize===4?n.w:1)}}d={count:u,texture:C,size:new ve(x,E)},i.set(o,d),o.addEventListener("dispose",A)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(r,"morphTexture",a.morphTexture,t);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(r,"morphTargetBaseInfluence",p),l.getUniforms().setValue(r,"morphTargetInfluences",c)}l.getUniforms().setValue(r,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(r,"morphTargetsTextureSize",d.size)}return{update:s}}function X_(r,e,t,i,n){let s=new WeakMap;function a(c){let h=n.render.frame,u=c.geometry,d=e.get(c,u);if(s.get(d)!==h&&(e.update(d),s.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(t.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,r.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==h&&(f.update(),s.set(f,h))}return d}function o(){s=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var q_={[io]:"LINEAR_TONE_MAPPING",[no]:"REINHARD_TONE_MAPPING",[so]:"CINEON_TONE_MAPPING",[Qs]:"ACES_FILMIC_TONE_MAPPING",[ao]:"AGX_TONE_MAPPING",[oo]:"NEUTRAL_TONE_MAPPING",[ro]:"CUSTOM_TONE_MAPPING"};function Y_(r,e,t,i,n,s){let a=new Pt(e,t,{type:r,depthBuffer:n,stencilBuffer:s,samples:i?4:0,depthTexture:n?new Wn(e,t):void 0}),o=new Pt(e,t,{type:zt,depthBuffer:!1,stencilBuffer:!1}),l=new yt;l.setAttribute("position",new at([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new at([0,2,0,0,2,0],2));let c=new Fr({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new He(l,c),u=new xn(-1,1,1,-1,0,1),d=null,f=null,p=!1,y,g=null,m=[],b=!1;this.setSize=function(S,x){a.setSize(S,x),o.setSize(S,x);for(let E=0;E<m.length;E++){let M=m[E];M.setSize&&M.setSize(S,x)}},this.setEffects=function(S){m=S,b=m.length>0&&m[0].isRenderPass===!0;let x=a.width,E=a.height;for(let M=0;M<m.length;M++){let C=m[M];C.setSize&&C.setSize(x,E)}},this.begin=function(S,x){if(p||S.toneMapping===sn&&m.length===0)return!1;if(g=x,x!==null){let E=x.width,M=x.height;(a.width!==E||a.height!==M)&&this.setSize(E,M)}return b===!1&&S.setRenderTarget(a),y=S.toneMapping,S.toneMapping=sn,!0},this.hasRenderPass=function(){return b},this.end=function(S,x){S.toneMapping=y,p=!0;let E=a,M=o;for(let C=0;C<m.length;C++){let v=m[C];if(v.enabled!==!1&&(v.render(S,M,E,x),v.needsSwap!==!1)){let A=E;E=M,M=A}}if(d!==S.outputColorSpace||f!==S.toneMapping){d=S.outputColorSpace,f=S.toneMapping,c.defines={},Ve.getTransfer(d)===ht&&(c.defines.SRGB_TRANSFER="");let C=q_[f];C&&(c.defines[C]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=E.texture,S.setRenderTarget(g),S.render(h,u),g=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.depthTexture&&a.depthTexture.dispose(),a.dispose(),o.dispose(),l.dispose(),c.dispose()}}var am=new li,ld=new Wn(1,1),om=new Sa,lm=new Ml,cm=new Pa,Vp=[],Gp=[],Hp=new Float32Array(16),Wp=new Float32Array(9),Xp=new Float32Array(4);function Xr(r,e,t){let i=r[0];if(i<=0||i>0)return r;let n=e*t,s=Vp[n];if(s===void 0&&(s=new Float32Array(n),Vp[n]=s),e!==0){i.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,r[a].toArray(s,o)}return s}function jt(r,e){if(r.length!==e.length)return!1;for(let t=0,i=r.length;t<i;t++)if(r[t]!==e[t])return!1;return!0}function Qt(r,e){for(let t=0,i=e.length;t<i;t++)r[t]=e[t]}function Nc(r,e){let t=Gp[e];t===void 0&&(t=new Int32Array(e),Gp[e]=t);for(let i=0;i!==e;++i)t[i]=r.allocateTextureUnit();return t}function $_(r,e){let t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function Z_(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(jt(t,e))return;r.uniform2fv(this.addr,e),Qt(t,e)}}function K_(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(jt(t,e))return;r.uniform3fv(this.addr,e),Qt(t,e)}}function J_(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(jt(t,e))return;r.uniform4fv(this.addr,e),Qt(t,e)}}function j_(r,e){let t=this.cache,i=e.elements;if(i===void 0){if(jt(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),Qt(t,e)}else{if(jt(t,i))return;Xp.set(i),r.uniformMatrix2fv(this.addr,!1,Xp),Qt(t,i)}}function Q_(r,e){let t=this.cache,i=e.elements;if(i===void 0){if(jt(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),Qt(t,e)}else{if(jt(t,i))return;Wp.set(i),r.uniformMatrix3fv(this.addr,!1,Wp),Qt(t,i)}}function ex(r,e){let t=this.cache,i=e.elements;if(i===void 0){if(jt(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),Qt(t,e)}else{if(jt(t,i))return;Hp.set(i),r.uniformMatrix4fv(this.addr,!1,Hp),Qt(t,i)}}function tx(r,e){let t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function ix(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(jt(t,e))return;r.uniform2iv(this.addr,e),Qt(t,e)}}function nx(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(jt(t,e))return;r.uniform3iv(this.addr,e),Qt(t,e)}}function sx(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(jt(t,e))return;r.uniform4iv(this.addr,e),Qt(t,e)}}function rx(r,e){let t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function ax(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(jt(t,e))return;r.uniform2uiv(this.addr,e),Qt(t,e)}}function ox(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(jt(t,e))return;r.uniform3uiv(this.addr,e),Qt(t,e)}}function lx(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(jt(t,e))return;r.uniform4uiv(this.addr,e),Qt(t,e)}}function cx(r,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n);let s;this.type===r.SAMPLER_2D_SHADOW?(ld.compareFunction=t.isReversedDepthBuffer()?Pc:Rc,s=ld):s=am,t.setTexture2D(e||s,n)}function hx(r,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),t.setTexture3D(e||lm,n)}function ux(r,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),t.setTextureCube(e||cm,n)}function dx(r,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),t.setTexture2DArray(e||om,n)}function fx(r){switch(r){case 5126:return $_;case 35664:return Z_;case 35665:return K_;case 35666:return J_;case 35674:return j_;case 35675:return Q_;case 35676:return ex;case 5124:case 35670:return tx;case 35667:case 35671:return ix;case 35668:case 35672:return nx;case 35669:case 35673:return sx;case 5125:return rx;case 36294:return ax;case 36295:return ox;case 36296:return lx;case 35678:case 36198:case 36298:case 36306:case 35682:return cx;case 35679:case 36299:case 36307:return hx;case 35680:case 36300:case 36308:case 36293:return ux;case 36289:case 36303:case 36311:case 36292:return dx}}function px(r,e){r.uniform1fv(this.addr,e)}function mx(r,e){let t=Xr(e,this.size,2);r.uniform2fv(this.addr,t)}function gx(r,e){let t=Xr(e,this.size,3);r.uniform3fv(this.addr,t)}function vx(r,e){let t=Xr(e,this.size,4);r.uniform4fv(this.addr,t)}function yx(r,e){let t=Xr(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function _x(r,e){let t=Xr(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function xx(r,e){let t=Xr(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function bx(r,e){r.uniform1iv(this.addr,e)}function Sx(r,e){r.uniform2iv(this.addr,e)}function wx(r,e){r.uniform3iv(this.addr,e)}function Mx(r,e){r.uniform4iv(this.addr,e)}function Tx(r,e){r.uniform1uiv(this.addr,e)}function Ax(r,e){r.uniform2uiv(this.addr,e)}function Ex(r,e){r.uniform3uiv(this.addr,e)}function Cx(r,e){r.uniform4uiv(this.addr,e)}function Rx(r,e,t){let i=this.cache,n=e.length,s=Nc(t,n);jt(i,s)||(r.uniform1iv(this.addr,s),Qt(i,s));let a;this.type===r.SAMPLER_2D_SHADOW?a=ld:a=am;for(let o=0;o!==n;++o)t.setTexture2D(e[o]||a,s[o])}function Px(r,e,t){let i=this.cache,n=e.length,s=Nc(t,n);jt(i,s)||(r.uniform1iv(this.addr,s),Qt(i,s));for(let a=0;a!==n;++a)t.setTexture3D(e[a]||lm,s[a])}function Ix(r,e,t){let i=this.cache,n=e.length,s=Nc(t,n);jt(i,s)||(r.uniform1iv(this.addr,s),Qt(i,s));for(let a=0;a!==n;++a)t.setTextureCube(e[a]||cm,s[a])}function Dx(r,e,t){let i=this.cache,n=e.length,s=Nc(t,n);jt(i,s)||(r.uniform1iv(this.addr,s),Qt(i,s));for(let a=0;a!==n;++a)t.setTexture2DArray(e[a]||om,s[a])}function Lx(r){switch(r){case 5126:return px;case 35664:return mx;case 35665:return gx;case 35666:return vx;case 35674:return yx;case 35675:return _x;case 35676:return xx;case 5124:case 35670:return bx;case 35667:case 35671:return Sx;case 35668:case 35672:return wx;case 35669:case 35673:return Mx;case 5125:return Tx;case 36294:return Ax;case 36295:return Ex;case 36296:return Cx;case 35678:case 36198:case 36298:case 36306:case 35682:return Rx;case 35679:case 36299:case 36307:return Px;case 35680:case 36300:case 36308:case 36293:return Ix;case 36289:case 36303:case 36311:case 36292:return Dx}}var cd=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=fx(t.type)}},hd=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Lx(t.type)}},ud=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let n=this.seq;for(let s=0,a=n.length;s!==a;++s){let o=n[s];o.setValue(e,t[o.id],i)}}},ad=/(\w+)(\])?(\[|\.)?/g;function qp(r,e){r.seq.push(e),r.map[e.id]=e}function Fx(r,e,t){let i=r.name,n=i.length;for(ad.lastIndex=0;;){let s=ad.exec(i),a=ad.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){qp(t,c===void 0?new cd(o,r,e):new hd(o,r,e));break}else{let u=t.map[o];u===void 0&&(u=new ud(o),qp(t,u)),t=u}}}var Hr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Fx(o,l,this)}let n=[],s=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?n.push(a):s.push(a);n.length>0&&(this.seq=n.concat(s))}setValue(e,t,i,n){let s=this.map[t];s!==void 0&&s.setValue(e,i,n)}setOptional(e,t,i){let n=t[i];n!==void 0&&this.setValue(e,i,n)}static upload(e,t,i,n){for(let s=0,a=t.length;s!==a;++s){let o=t[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,n)}}static seqWithValue(e,t){let i=[];for(let n=0,s=e.length;n!==s;++n){let a=e[n];a.id in t&&i.push(a)}return i}};function Yp(r,e,t){let i=r.createShader(e);return r.shaderSource(i,t),r.compileShader(i),i}var Ux=37297,Nx=0;function Ox(r,e){let t=r.split(`
`),i=[],n=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=n;a<s;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var $p=new Ge;function kx(r){Ve._getMatrix($p,Ve.workingColorSpace,r);let e=`mat3( ${$p.elements.map(t=>t.toFixed(4))} )`;switch(Ve.getTransfer(r)){case ba:return[e,"LinearTransferOETF"];case ht:return[e,"sRGBTransferOETF"];default:return Re("WebGLProgram: Unsupported color space: ",r),[e,"LinearTransferOETF"]}}function Zp(r,e,t){let i=r.getShaderParameter(e,r.COMPILE_STATUS),s=(r.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";let a=/ERROR: 0:(\d+)/.exec(s);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+Ox(r.getShaderSource(e),o)}else return s}function Bx(r,e){let t=kx(e);return[`vec4 ${r}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var zx={[io]:"Linear",[no]:"Reinhard",[so]:"Cineon",[Qs]:"ACESFilmic",[ao]:"AgX",[oo]:"Neutral",[ro]:"Custom"};function Vx(r,e){let t=zx[e];return t===void 0?(Re("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+r+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Dc=new T;function Gx(){Ve.getLuminanceCoefficients(Dc);let r=Dc.x.toFixed(4),e=Dc.y.toFixed(4),t=Dc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Hx(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(_o).join(`
`)}function Wx(r){let e=[];for(let t in r){let i=r[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Xx(r,e){let t={},i=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let s=r.getActiveAttrib(e,n),a=s.name,o=1;s.type===r.FLOAT_MAT2&&(o=2),s.type===r.FLOAT_MAT3&&(o=3),s.type===r.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:r.getAttribLocation(e,a),locationSize:o}}return t}function _o(r){return r!==""}function Kp(r,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Jp(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var qx=/^[ \t]*#include +<([\w\d./]+)>/gm;function dd(r){return r.replace(qx,$x)}var Yx=new Map;function $x(r,e){let t=Qe[e];if(t===void 0){let i=Yx.get(e);if(i!==void 0)t=Qe[i],Re('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return dd(t)}var Zx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function jp(r){return r.replace(Zx,Kx)}function Kx(r,e,t,i){let n="";for(let s=parseInt(e);s<parseInt(t);s++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return n}function Qp(r){let e=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Jx={[Qa]:"SHADOWMAP_TYPE_PCF",[kr]:"SHADOWMAP_TYPE_VSM"};function jx(r){return Jx[r.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Qx={[xs]:"ENVMAP_TYPE_CUBE",[er]:"ENVMAP_TYPE_CUBE",[lo]:"ENVMAP_TYPE_CUBE_UV"};function eb(r){return r.envMap===!1?"ENVMAP_TYPE_CUBE":Qx[r.envMapMode]||"ENVMAP_TYPE_CUBE"}var tb={[er]:"ENVMAP_MODE_REFRACTION"};function ib(r){return r.envMap===!1?"ENVMAP_MODE_REFLECTION":tb[r.envMapMode]||"ENVMAP_MODE_REFLECTION"}var nb={[to]:"ENVMAP_BLENDING_MULTIPLY",[up]:"ENVMAP_BLENDING_MIX",[dp]:"ENVMAP_BLENDING_ADD"};function sb(r){return r.envMap===!1?"ENVMAP_BLENDING_NONE":nb[r.combine]||"ENVMAP_BLENDING_NONE"}function rb(r){let e=r.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function ab(r,e,t,i){let n=r.getContext(),s=t.defines,a=t.vertexShader,o=t.fragmentShader,l=jx(t),c=eb(t),h=ib(t),u=sb(t),d=rb(t),f=Hx(t),p=Wx(s),y=n.createProgram(),g,m,b=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(_o).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(_o).join(`
`),m.length>0&&(m+=`
`)):(g=[Qp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(_o).join(`
`),m=[Qp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==sn?"#define TONE_MAPPING":"",t.toneMapping!==sn?Qe.tonemapping_pars_fragment:"",t.toneMapping!==sn?Vx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,Bx("linearToOutputTexel",t.outputColorSpace),Gx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(_o).join(`
`)),a=dd(a),a=Kp(a,t),a=Jp(a,t),o=dd(o),o=Kp(o,t),o=Jp(o,t),a=jp(a),o=jp(o),t.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",t.glslVersion===$u?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===$u?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let S=b+g+a,x=b+m+o,E=Yp(n,n.VERTEX_SHADER,S),M=Yp(n,n.FRAGMENT_SHADER,x);n.attachShader(y,E),n.attachShader(y,M),t.index0AttributeName!==void 0?n.bindAttribLocation(y,0,t.index0AttributeName):t.hasPositionAttribute===!0&&n.bindAttribLocation(y,0,"position"),n.linkProgram(y);function C(P){if(r.debug.checkShaderErrors){let L=n.getProgramInfoLog(y)||"",B=n.getShaderInfoLog(E)||"",k=n.getShaderInfoLog(M)||"",U=L.trim(),V=B.trim(),X=k.trim(),Q=!0,ie=!0;if(n.getProgramParameter(y,n.LINK_STATUS)===!1)if(Q=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(n,y,E,M);else{let le=Zp(n,E,"vertex"),ye=Zp(n,M,"fragment");Ne("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(y,n.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+U+`
`+le+`
`+ye)}else U!==""?Re("WebGLProgram: Program Info Log:",U):(V===""||X==="")&&(ie=!1);ie&&(P.diagnostics={runnable:Q,programLog:U,vertexShader:{log:V,prefix:g},fragmentShader:{log:X,prefix:m}})}n.deleteShader(E),n.deleteShader(M),v=new Hr(n,y),A=Xx(n,y)}let v;this.getUniforms=function(){return v===void 0&&C(this),v};let A;this.getAttributes=function(){return A===void 0&&C(this),A};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=n.getProgramParameter(y,Ux)),I},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(y),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Nx++,this.cacheKey=e,this.usedTimes=1,this.program=y,this.vertexShader=E,this.fragmentShader=M,this}var ob=0,fd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let n=this._getShaderCacheForMaterial(e);return n.has(t)===!1&&(n.add(t),t.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new pd(e),t.set(e,i)),i}},pd=class{constructor(e){this.id=ob++,this.code=e,this.usedTimes=0}};function lb(r){return r===ws||r===mo||r===go}function cb(r,e,t,i,n,s){let a=new Ar,o=new fd,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d=i.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(v){return l.add(v),v===0?"uv":`uv${v}`}function y(v,A,I,P,L,B){let k=P.fog,U=L.geometry,V=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?P.environment:null,X=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,Q=e.get(v.envMap||V,X),ie=Q&&Q.mapping===lo?Q.image.height:null,le=f[v.type];v.precision!==null&&(d=i.getMaxPrecision(v.precision),d!==v.precision&&Re("WebGLProgram.getParameters:",v.precision,"not supported, using",d,"instead."));let ye=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,fe=ye!==void 0?ye.length:0,ze=0;U.morphAttributes.position!==void 0&&(ze=1),U.morphAttributes.normal!==void 0&&(ze=2),U.morphAttributes.color!==void 0&&(ze=3);let xt,nt,K,he;if(le){let Ee=Tn[le];xt=Ee.vertexShader,nt=Ee.fragmentShader}else{xt=v.vertexShader,nt=v.fragmentShader;let Ee=o.getVertexShaderStage(v),kt=o.getFragmentShaderStage(v);o.update(v,Ee,kt),K=Ee.id,he=kt.id}let re=r.getRenderTarget(),Be=r.state.buffers.depth.getReversed(),qe=L.isInstancedMesh===!0,Ue=L.isBatchedMesh===!0,Dt=!!v.map,tt=!!v.matcap,wt=!!Q,dt=!!v.aoMap,ot=!!v.lightMap,Xt=!!v.bumpMap&&v.wireframe===!1,Jt=!!v.normalMap,ni=!!v.displacementMap,oi=!!v.emissiveMap,Ot=!!v.metalnessMap,qt=!!v.roughnessMap,N=v.anisotropy>0,Ti=v.clearcoat>0,vt=v.dispersion>0,R=v.iridescence>0,_=v.sheen>0,z=v.transmission>0,W=N&&!!v.anisotropyMap,$=Ti&&!!v.clearcoatMap,ce=Ti&&!!v.clearcoatNormalMap,de=Ti&&!!v.clearcoatRoughnessMap,Z=R&&!!v.iridescenceMap,j=R&&!!v.iridescenceThicknessMap,pe=_&&!!v.sheenColorMap,Ie=_&&!!v.sheenRoughnessMap,_e=!!v.specularMap,me=!!v.specularColorMap,Fe=!!v.specularIntensityMap,Oe=z&&!!v.transmissionMap,$e=z&&!!v.thicknessMap,F=!!v.gradientMap,ue=!!v.alphaMap,J=v.alphaTest>0,ge=!!v.alphaHash,we=!!v.extensions,ne=sn;v.toneMapped&&(re===null||re.isXRRenderTarget===!0)&&(ne=r.toneMapping);let Pe={shaderID:le,shaderType:v.type,shaderName:v.name,vertexShader:xt,fragmentShader:nt,defines:v.defines,customVertexShaderID:K,customFragmentShaderID:he,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:d,batching:Ue,batchingColor:Ue&&L._colorsTexture!==null,instancing:qe,instancingColor:qe&&L.instanceColor!==null,instancingMorph:qe&&L.morphTexture!==null,outputColorSpace:re===null?r.outputColorSpace:re.isXRRenderTarget===!0?re.texture.colorSpace:Ve.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Dt,matcap:tt,envMap:wt,envMapMode:wt&&Q.mapping,envMapCubeUVHeight:ie,aoMap:dt,lightMap:ot,bumpMap:Xt,normalMap:Jt,displacementMap:ni,emissiveMap:oi,normalMapObjectSpace:Jt&&v.normalMapType===_p,normalMapTangentSpace:Jt&&v.normalMapType===Vr,packedNormalMap:Jt&&v.normalMapType===Vr&&lb(v.normalMap.format),metalnessMap:Ot,roughnessMap:qt,anisotropy:N,anisotropyMap:W,clearcoat:Ti,clearcoatMap:$,clearcoatNormalMap:ce,clearcoatRoughnessMap:de,dispersion:vt,iridescence:R,iridescenceMap:Z,iridescenceThicknessMap:j,sheen:_,sheenColorMap:pe,sheenRoughnessMap:Ie,specularMap:_e,specularColorMap:me,specularIntensityMap:Fe,transmission:z,transmissionMap:Oe,thicknessMap:$e,gradientMap:F,opaque:v.transparent===!1&&v.blending===_i&&v.alphaToCoverage===!1,alphaMap:ue,alphaTest:J,alphaHash:ge,combine:v.combine,mapUv:Dt&&p(v.map.channel),aoMapUv:dt&&p(v.aoMap.channel),lightMapUv:ot&&p(v.lightMap.channel),bumpMapUv:Xt&&p(v.bumpMap.channel),normalMapUv:Jt&&p(v.normalMap.channel),displacementMapUv:ni&&p(v.displacementMap.channel),emissiveMapUv:oi&&p(v.emissiveMap.channel),metalnessMapUv:Ot&&p(v.metalnessMap.channel),roughnessMapUv:qt&&p(v.roughnessMap.channel),anisotropyMapUv:W&&p(v.anisotropyMap.channel),clearcoatMapUv:$&&p(v.clearcoatMap.channel),clearcoatNormalMapUv:ce&&p(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:de&&p(v.clearcoatRoughnessMap.channel),iridescenceMapUv:Z&&p(v.iridescenceMap.channel),iridescenceThicknessMapUv:j&&p(v.iridescenceThicknessMap.channel),sheenColorMapUv:pe&&p(v.sheenColorMap.channel),sheenRoughnessMapUv:Ie&&p(v.sheenRoughnessMap.channel),specularMapUv:_e&&p(v.specularMap.channel),specularColorMapUv:me&&p(v.specularColorMap.channel),specularIntensityMapUv:Fe&&p(v.specularIntensityMap.channel),transmissionMapUv:Oe&&p(v.transmissionMap.channel),thicknessMapUv:$e&&p(v.thicknessMap.channel),alphaMapUv:ue&&p(v.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(Jt||N),vertexNormals:!!U.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!U.attributes.uv&&(Dt||ue),fog:!!k,useFog:v.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||U.attributes.normal===void 0&&Jt===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Be,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:ze,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numLightProbeGrids:B.length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:v.dithering,shadowMapEnabled:r.shadowMap.enabled&&I.length>0,shadowMapType:r.shadowMap.type,toneMapping:ne,decodeVideoTexture:Dt&&v.map.isVideoTexture===!0&&Ve.getTransfer(v.map.colorSpace)===ht,decodeVideoTextureEmissive:oi&&v.emissiveMap.isVideoTexture===!0&&Ve.getTransfer(v.emissiveMap.colorSpace)===ht,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===At,flipSided:v.side===xi,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:we&&v.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(we&&v.extensions.multiDraw===!0||Ue)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Pe.vertexUv1s=l.has(1),Pe.vertexUv2s=l.has(2),Pe.vertexUv3s=l.has(3),l.clear(),Pe}function g(v){let A=[];if(v.shaderID?A.push(v.shaderID):(A.push(v.customVertexShaderID),A.push(v.customFragmentShaderID)),v.defines!==void 0)for(let I in v.defines)A.push(I),A.push(v.defines[I]);return v.isRawShaderMaterial===!1&&(m(A,v),b(A,v),A.push(r.outputColorSpace)),A.push(v.customProgramCacheKey),A.join()}function m(v,A){v.push(A.precision),v.push(A.outputColorSpace),v.push(A.envMapMode),v.push(A.envMapCubeUVHeight),v.push(A.mapUv),v.push(A.alphaMapUv),v.push(A.lightMapUv),v.push(A.aoMapUv),v.push(A.bumpMapUv),v.push(A.normalMapUv),v.push(A.displacementMapUv),v.push(A.emissiveMapUv),v.push(A.metalnessMapUv),v.push(A.roughnessMapUv),v.push(A.anisotropyMapUv),v.push(A.clearcoatMapUv),v.push(A.clearcoatNormalMapUv),v.push(A.clearcoatRoughnessMapUv),v.push(A.iridescenceMapUv),v.push(A.iridescenceThicknessMapUv),v.push(A.sheenColorMapUv),v.push(A.sheenRoughnessMapUv),v.push(A.specularMapUv),v.push(A.specularColorMapUv),v.push(A.specularIntensityMapUv),v.push(A.transmissionMapUv),v.push(A.thicknessMapUv),v.push(A.combine),v.push(A.fogExp2),v.push(A.sizeAttenuation),v.push(A.morphTargetsCount),v.push(A.morphAttributeCount),v.push(A.numDirLights),v.push(A.numPointLights),v.push(A.numSpotLights),v.push(A.numSpotLightMaps),v.push(A.numHemiLights),v.push(A.numRectAreaLights),v.push(A.numDirLightShadows),v.push(A.numPointLightShadows),v.push(A.numSpotLightShadows),v.push(A.numSpotLightShadowsWithMaps),v.push(A.numLightProbes),v.push(A.shadowMapType),v.push(A.toneMapping),v.push(A.numClippingPlanes),v.push(A.numClipIntersection),v.push(A.depthPacking)}function b(v,A){a.disableAll(),A.instancing&&a.enable(0),A.instancingColor&&a.enable(1),A.instancingMorph&&a.enable(2),A.matcap&&a.enable(3),A.envMap&&a.enable(4),A.normalMapObjectSpace&&a.enable(5),A.normalMapTangentSpace&&a.enable(6),A.clearcoat&&a.enable(7),A.iridescence&&a.enable(8),A.alphaTest&&a.enable(9),A.vertexColors&&a.enable(10),A.vertexAlphas&&a.enable(11),A.vertexUv1s&&a.enable(12),A.vertexUv2s&&a.enable(13),A.vertexUv3s&&a.enable(14),A.vertexTangents&&a.enable(15),A.anisotropy&&a.enable(16),A.alphaHash&&a.enable(17),A.batching&&a.enable(18),A.dispersion&&a.enable(19),A.batchingColor&&a.enable(20),A.gradientMap&&a.enable(21),A.packedNormalMap&&a.enable(22),A.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),A.fog&&a.enable(0),A.useFog&&a.enable(1),A.flatShading&&a.enable(2),A.logarithmicDepthBuffer&&a.enable(3),A.reversedDepthBuffer&&a.enable(4),A.skinning&&a.enable(5),A.morphTargets&&a.enable(6),A.morphNormals&&a.enable(7),A.morphColors&&a.enable(8),A.premultipliedAlpha&&a.enable(9),A.shadowMapEnabled&&a.enable(10),A.doubleSided&&a.enable(11),A.flipSided&&a.enable(12),A.useDepthPacking&&a.enable(13),A.dithering&&a.enable(14),A.transmission&&a.enable(15),A.sheen&&a.enable(16),A.opaque&&a.enable(17),A.pointsUvs&&a.enable(18),A.decodeVideoTexture&&a.enable(19),A.decodeVideoTextureEmissive&&a.enable(20),A.alphaToCoverage&&a.enable(21),A.numLightProbeGrids>0&&a.enable(22),A.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function S(v){let A=f[v.type],I;if(A){let P=Tn[A];I=Zn.clone(P.uniforms)}else I=v.uniforms;return I}function x(v,A){let I=h.get(A);return I!==void 0?++I.usedTimes:(I=new ab(r,A,v,n),c.push(I),h.set(A,I)),I}function E(v){if(--v.usedTimes===0){let A=c.indexOf(v);c[A]=c[c.length-1],c.pop(),h.delete(v.cacheKey),v.destroy()}}function M(v){o.remove(v)}function C(){o.dispose()}return{getParameters:y,getProgramCacheKey:g,getUniforms:S,acquireProgram:x,releaseProgram:E,releaseShaderCache:M,programs:c,dispose:C}}function hb(){let r=new WeakMap;function e(a){return r.has(a)}function t(a){let o=r.get(a);return o===void 0&&(o={},r.set(a,o)),o}function i(a){r.delete(a)}function n(a,o,l){r.get(a)[o]=l}function s(){r=new WeakMap}return{has:e,get:t,remove:i,update:n,dispose:s}}function ub(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.materialVariant!==e.materialVariant?r.materialVariant-e.materialVariant:r.z!==e.z?r.z-e.z:r.id-e.id}function em(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function tm(){let r=[],e=0,t=[],i=[],n=[];function s(){e=0,t.length=0,i.length=0,n.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,y,g,m){let b=r[e];return b===void 0?(b={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:y,renderOrder:d.renderOrder,z:g,group:m},r[e]=b):(b.id=d.id,b.object=d,b.geometry=f,b.material=p,b.materialVariant=a(d),b.groupOrder=y,b.renderOrder=d.renderOrder,b.z=g,b.group=m),e++,b}function l(d,f,p,y,g,m){let b=o(d,f,p,y,g,m);p.transmission>0?i.push(b):p.transparent===!0?n.push(b):t.push(b)}function c(d,f,p,y,g,m){let b=o(d,f,p,y,g,m);p.transmission>0?i.unshift(b):p.transparent===!0?n.unshift(b):t.unshift(b)}function h(d,f,p){t.length>1&&t.sort(d||ub),i.length>1&&i.sort(f||em),n.length>1&&n.sort(f||em),p&&(t.reverse(),i.reverse(),n.reverse())}function u(){for(let d=e,f=r.length;d<f;d++){let p=r[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:n,init:s,push:l,unshift:c,finish:u,sort:h}}function db(){let r=new WeakMap;function e(i,n){let s=r.get(i),a;return s===void 0?(a=new tm,r.set(i,[a])):n>=s.length?(a=new tm,s.push(a)):a=s[n],a}function t(){r=new WeakMap}return{get:e,dispose:t}}function fb(){let r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new T,color:new Y};break;case"SpotLight":t={position:new T,direction:new T,color:new Y,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new T,color:new Y,distance:0,decay:0};break;case"HemisphereLight":t={direction:new T,skyColor:new Y,groundColor:new Y};break;case"RectAreaLight":t={color:new Y,position:new T,halfWidth:new T,halfHeight:new T};break}return r[e.id]=t,t}}}function pb(){let r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=t,t}}}var mb=0;function gb(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function vb(r){let e=new fb,t=pb(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new T);let n=new T,s=new Ae,a=new Ae;function o(c){let h=0,u=0,d=0;for(let A=0;A<9;A++)i.probe[A].set(0,0,0);let f=0,p=0,y=0,g=0,m=0,b=0,S=0,x=0,E=0,M=0,C=0;c.sort(gb);for(let A=0,I=c.length;A<I;A++){let P=c[A],L=P.color,B=P.intensity,k=P.distance,U=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ws?U=P.shadow.map.texture:U=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=L.r*B,u+=L.g*B,d+=L.b*B;else if(P.isLightProbe){for(let V=0;V<9;V++)i.probe[V].addScaledVector(P.sh.coefficients[V],B);C++}else if(P.isDirectionalLight){let V=e.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let X=P.shadow,Q=t.get(P);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize=X.mapSize,i.directionalShadow[f]=Q,i.directionalShadowMap[f]=U,i.directionalShadowMatrix[f]=P.shadow.matrix,b++}i.directional[f]=V,f++}else if(P.isSpotLight){let V=e.get(P);V.position.setFromMatrixPosition(P.matrixWorld),V.color.copy(L).multiplyScalar(B),V.distance=k,V.coneCos=Math.cos(P.angle),V.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),V.decay=P.decay,i.spot[y]=V;let X=P.shadow;if(P.map&&(i.spotLightMap[E]=P.map,E++,X.updateMatrices(P),P.castShadow&&M++),i.spotLightMatrix[y]=X.matrix,P.castShadow){let Q=t.get(P);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize=X.mapSize,i.spotShadow[y]=Q,i.spotShadowMap[y]=U,x++}y++}else if(P.isRectAreaLight){let V=e.get(P);V.color.copy(L).multiplyScalar(B),V.halfWidth.set(P.width*.5,0,0),V.halfHeight.set(0,P.height*.5,0),i.rectArea[g]=V,g++}else if(P.isPointLight){let V=e.get(P);if(V.color.copy(P.color).multiplyScalar(P.intensity),V.distance=P.distance,V.decay=P.decay,P.castShadow){let X=P.shadow,Q=t.get(P);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize=X.mapSize,Q.shadowCameraNear=X.camera.near,Q.shadowCameraFar=X.camera.far,i.pointShadow[p]=Q,i.pointShadowMap[p]=U,i.pointShadowMatrix[p]=P.shadow.matrix,S++}i.point[p]=V,p++}else if(P.isHemisphereLight){let V=e.get(P);V.skyColor.copy(P.color).multiplyScalar(B),V.groundColor.copy(P.groundColor).multiplyScalar(B),i.hemi[m]=V,m++}}g>0&&(r.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=xe.LTC_FLOAT_1,i.rectAreaLTC2=xe.LTC_FLOAT_2):(i.rectAreaLTC1=xe.LTC_HALF_1,i.rectAreaLTC2=xe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let v=i.hash;(v.directionalLength!==f||v.pointLength!==p||v.spotLength!==y||v.rectAreaLength!==g||v.hemiLength!==m||v.numDirectionalShadows!==b||v.numPointShadows!==S||v.numSpotShadows!==x||v.numSpotMaps!==E||v.numLightProbes!==C)&&(i.directional.length=f,i.spot.length=y,i.rectArea.length=g,i.point.length=p,i.hemi.length=m,i.directionalShadow.length=b,i.directionalShadowMap.length=b,i.pointShadow.length=S,i.pointShadowMap.length=S,i.spotShadow.length=x,i.spotShadowMap.length=x,i.directionalShadowMatrix.length=b,i.pointShadowMatrix.length=S,i.spotLightMatrix.length=x+E-M,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=M,i.numLightProbes=C,v.directionalLength=f,v.pointLength=p,v.spotLength=y,v.rectAreaLength=g,v.hemiLength=m,v.numDirectionalShadows=b,v.numPointShadows=S,v.numSpotShadows=x,v.numSpotMaps=E,v.numLightProbes=C,i.version=mb++)}function l(c,h){let u=0,d=0,f=0,p=0,y=0,g=h.matrixWorldInverse;for(let m=0,b=c.length;m<b;m++){let S=c[m];if(S.isDirectionalLight){let x=i.directional[u];x.direction.setFromMatrixPosition(S.matrixWorld),n.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(n),x.direction.transformDirection(g),u++}else if(S.isSpotLight){let x=i.spot[f];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(S.matrixWorld),n.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(n),x.direction.transformDirection(g),f++}else if(S.isRectAreaLight){let x=i.rectArea[p];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),a.identity(),s.copy(S.matrixWorld),s.premultiply(g),a.extractRotation(s),x.halfWidth.set(S.width*.5,0,0),x.halfHeight.set(0,S.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),p++}else if(S.isPointLight){let x=i.point[d];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),d++}else if(S.isHemisphereLight){let x=i.hemi[y];x.direction.setFromMatrixPosition(S.matrixWorld),x.direction.transformDirection(g),y++}}}return{setup:o,setupView:l,state:i}}function im(r){let e=new vb(r),t=[],i=[],n=[];function s(d){u.camera=d,t.length=0,i.length=0,n.length=0}function a(d){t.push(d)}function o(d){i.push(d)}function l(d){n.push(d)}function c(){e.setup(t)}function h(d){e.setupView(t,d)}let u={lightsArray:t,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:u,setupLights:c,setupLightsView:h,pushLight:a,pushShadow:o,pushLightProbeGrid:l}}function yb(r){let e=new WeakMap;function t(n,s=0){let a=e.get(n),o;return a===void 0?(o=new im(r),e.set(n,[o])):s>=a.length?(o=new im(r),a.push(o)):o=a[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var _b=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,xb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,bb=[new T(1,0,0),new T(-1,0,0),new T(0,1,0),new T(0,-1,0),new T(0,0,1),new T(0,0,-1)],Sb=[new T(0,-1,0),new T(0,-1,0),new T(0,0,1),new T(0,0,-1),new T(0,-1,0),new T(0,-1,0)],nm=new Ae,yo=new T,od=new T;function wb(r,e,t){let i=new Rr,n=new ve,s=new ve,a=new rt,o=new fs,l=new Pl,c={},h=t.maxTextureSize,u={[Gn]:xi,[xi]:Gn,[At]:At},d=new We({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ve},radius:{value:4}},vertexShader:_b,fragmentShader:xb}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new yt;p.setAttribute("position",new ct(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new He(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qa;let m=this.type;this.render=function(M,C,v){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;this.type===zl&&(Re("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=Qa);let A=r.getRenderTarget(),I=r.getActiveCubeFace(),P=r.getActiveMipmapLevel(),L=r.state;L.setBlending(Yi),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let B=m!==this.type;B&&C.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(U=>U.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,U=M.length;k<U;k++){let V=M[k],X=V.shadow;if(X===void 0){Re("WebGLShadowMap:",V,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;n.copy(X.mapSize);let Q=X.getFrameExtents();n.multiply(Q),s.copy(X.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(s.x=Math.floor(h/Q.x),n.x=s.x*Q.x,X.mapSize.x=s.x),n.y>h&&(s.y=Math.floor(h/Q.y),n.y=s.y*Q.y,X.mapSize.y=s.y));let ie=r.state.buffers.depth.getReversed();if(X.camera._reversedDepth=ie,X.map===null||B===!0){if(X.map!==null&&(X.map.depthTexture!==null&&(X.map.depthTexture.dispose(),X.map.depthTexture=null),X.map.dispose()),this.type===kr){if(V.isPointLight){Re("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}X.map=new Pt(n.x,n.y,{format:ws,type:zt,minFilter:Ut,magFilter:Ut,generateMipmaps:!1}),X.map.texture.name=V.name+".shadowMap",X.map.depthTexture=new Wn(n.x,n.y,mi),X.map.depthTexture.name=V.name+".shadowMapDepth",X.map.depthTexture.format=yn,X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Zt,X.map.depthTexture.magFilter=Zt}else V.isPointLight?(X.map=new Lc(n.x),X.map.depthTexture=new Cl(n.x,an)):(X.map=new Pt(n.x,n.y),X.map.depthTexture=new Wn(n.x,n.y,an)),X.map.depthTexture.name=V.name+".shadowMap",X.map.depthTexture.format=yn,this.type===Qa?(X.map.depthTexture.compareFunction=ie?Pc:Rc,X.map.depthTexture.minFilter=Ut,X.map.depthTexture.magFilter=Ut):(X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Zt,X.map.depthTexture.magFilter=Zt);X.camera.updateProjectionMatrix()}let le=X.map.isWebGLCubeRenderTarget?6:1;for(let ye=0;ye<le;ye++){if(X.map.isWebGLCubeRenderTarget)r.setRenderTarget(X.map,ye),r.clear();else{ye===0&&(r.setRenderTarget(X.map),r.clear());let fe=X.getViewport(ye);a.set(s.x*fe.x,s.y*fe.y,s.x*fe.z,s.y*fe.w),L.viewport(a)}if(V.isPointLight){let fe=X.camera,ze=X.matrix,xt=V.distance||fe.far;xt!==fe.far&&(fe.far=xt,fe.updateProjectionMatrix()),yo.setFromMatrixPosition(V.matrixWorld),fe.position.copy(yo),od.copy(fe.position),od.add(bb[ye]),fe.up.copy(Sb[ye]),fe.lookAt(od),fe.updateMatrixWorld(),ze.makeTranslation(-yo.x,-yo.y,-yo.z),nm.multiplyMatrices(fe.projectionMatrix,fe.matrixWorldInverse),X._frustum.setFromProjectionMatrix(nm,fe.coordinateSystem,fe.reversedDepth)}else X.updateMatrices(V);i=X.getFrustum(),x(C,v,X.camera,V,this.type)}X.isPointLightShadow!==!0&&this.type===kr&&b(X,v),X.needsUpdate=!1}m=this.type,g.needsUpdate=!1,r.setRenderTarget(A,I,P)};function b(M,C){let v=e.update(y);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new Pt(n.x,n.y,{format:ws,type:zt})),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value=M.mapSize,d.uniforms.radius.value=M.radius,r.setRenderTarget(M.mapPass),r.clear(),r.renderBufferDirect(C,null,v,d,y,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,r.setRenderTarget(M.map),r.clear(),r.renderBufferDirect(C,null,v,f,y,null)}function S(M,C,v,A){let I=null,P=v.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)I=P;else if(I=v.isPointLight===!0?l:o,r.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let L=I.uuid,B=C.uuid,k=c[L];k===void 0&&(k={},c[L]=k);let U=k[B];U===void 0&&(U=I.clone(),k[B]=U,C.addEventListener("dispose",E)),I=U}if(I.visible=C.visible,I.wireframe=C.wireframe,A===kr?I.side=C.shadowSide!==null?C.shadowSide:C.side:I.side=C.shadowSide!==null?C.shadowSide:u[C.side],I.alphaMap=C.alphaMap,I.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,I.map=C.map,I.clipShadows=C.clipShadows,I.clippingPlanes=C.clippingPlanes,I.clipIntersection=C.clipIntersection,I.displacementMap=C.displacementMap,I.displacementScale=C.displacementScale,I.displacementBias=C.displacementBias,I.wireframeLinewidth=C.wireframeLinewidth,I.linewidth=C.linewidth,v.isPointLight===!0&&I.isMeshDistanceMaterial===!0){let L=r.properties.get(I);L.light=v}return I}function x(M,C,v,A,I){if(M.visible===!1)return;if(M.layers.test(C.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&I===kr)&&(!M.frustumCulled||i.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,M.matrixWorld);let B=e.update(M),k=M.material;if(Array.isArray(k)){let U=B.groups;for(let V=0,X=U.length;V<X;V++){let Q=U[V],ie=k[Q.materialIndex];if(ie&&ie.visible){let le=S(M,ie,A,I);M.onBeforeShadow(r,M,C,v,B,le,Q),r.renderBufferDirect(v,null,B,le,M,Q),M.onAfterShadow(r,M,C,v,B,le,Q)}}}else if(k.visible){let U=S(M,k,A,I);M.onBeforeShadow(r,M,C,v,B,U,null),r.renderBufferDirect(v,null,B,U,M,null),M.onAfterShadow(r,M,C,v,B,U,null)}}let L=M.children;for(let B=0,k=L.length;B<k;B++)x(L[B],C,v,A,I)}function E(M){M.target.removeEventListener("dispose",E);for(let v in c){let A=c[v],I=M.target.uuid;I in A&&(A[I].dispose(),delete A[I])}}}function Mb(r,e){function t(){let F=!1,ue=new rt,J=null,ge=new rt(0,0,0,0);return{setMask:function(we){J!==we&&!F&&(r.colorMask(we,we,we,we),J=we)},setLocked:function(we){F=we},setClear:function(we,ne,Pe,Ee,kt){kt===!0&&(we*=Ee,ne*=Ee,Pe*=Ee),ue.set(we,ne,Pe,Ee),ge.equals(ue)===!1&&(r.clearColor(we,ne,Pe,Ee),ge.copy(ue))},reset:function(){F=!1,J=null,ge.set(-1,0,0,0)}}}function i(){let F=!1,ue=!1,J=null,ge=null,we=null;return{setReversed:function(ne){if(ue!==ne){let Pe=e.get("EXT_clip_control");ne?Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.ZERO_TO_ONE_EXT):Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.NEGATIVE_ONE_TO_ONE_EXT),ue=ne;let Ee=we;we=null,this.setClear(Ee)}},getReversed:function(){return ue},setTest:function(ne){ne?re(r.DEPTH_TEST):Be(r.DEPTH_TEST)},setMask:function(ne){J!==ne&&!F&&(r.depthMask(ne),J=ne)},setFunc:function(ne){if(ue&&(ne=Rp[ne]),ge!==ne){switch(ne){case fl:r.depthFunc(r.NEVER);break;case pl:r.depthFunc(r.ALWAYS);break;case ml:r.depthFunc(r.LESS);break;case Vs:r.depthFunc(r.LEQUAL);break;case gl:r.depthFunc(r.EQUAL);break;case vl:r.depthFunc(r.GEQUAL);break;case yl:r.depthFunc(r.GREATER);break;case _l:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}ge=ne}},setLocked:function(ne){F=ne},setClear:function(ne){we!==ne&&(we=ne,ue&&(ne=1-ne),r.clearDepth(ne))},reset:function(){F=!1,J=null,ge=null,we=null,ue=!1}}}function n(){let F=!1,ue=null,J=null,ge=null,we=null,ne=null,Pe=null,Ee=null,kt=null;return{setTest:function(Et){F||(Et?re(r.STENCIL_TEST):Be(r.STENCIL_TEST))},setMask:function(Et){ue!==Et&&!F&&(r.stencilMask(Et),ue=Et)},setFunc:function(Et,dn,fn){(J!==Et||ge!==dn||we!==fn)&&(r.stencilFunc(Et,dn,fn),J=Et,ge=dn,we=fn)},setOp:function(Et,dn,fn){(ne!==Et||Pe!==dn||Ee!==fn)&&(r.stencilOp(Et,dn,fn),ne=Et,Pe=dn,Ee=fn)},setLocked:function(Et){F=Et},setClear:function(Et){kt!==Et&&(r.clearStencil(Et),kt=Et)},reset:function(){F=!1,ue=null,J=null,ge=null,we=null,ne=null,Pe=null,Ee=null,kt=null}}}let s=new t,a=new i,o=new n,l=new WeakMap,c=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],y=null,g=!1,m=null,b=null,S=null,x=null,E=null,M=null,C=null,v=new Y(0,0,0),A=0,I=!1,P=null,L=null,B=null,k=null,U=null,V=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),X=!1,Q=0,ie=r.getParameter(r.VERSION);ie.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(ie)[1]),X=Q>=1):ie.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(ie)[1]),X=Q>=2);let le=null,ye={},fe=r.getParameter(r.SCISSOR_BOX),ze=r.getParameter(r.VIEWPORT),xt=new rt().fromArray(fe),nt=new rt().fromArray(ze);function K(F,ue,J,ge){let we=new Uint8Array(4),ne=r.createTexture();r.bindTexture(F,ne),r.texParameteri(F,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(F,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let Pe=0;Pe<J;Pe++)F===r.TEXTURE_3D||F===r.TEXTURE_2D_ARRAY?r.texImage3D(ue,0,r.RGBA,1,1,ge,0,r.RGBA,r.UNSIGNED_BYTE,we):r.texImage2D(ue+Pe,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,we);return ne}let he={};he[r.TEXTURE_2D]=K(r.TEXTURE_2D,r.TEXTURE_2D,1),he[r.TEXTURE_CUBE_MAP]=K(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),he[r.TEXTURE_2D_ARRAY]=K(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),he[r.TEXTURE_3D]=K(r.TEXTURE_3D,r.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),re(r.DEPTH_TEST),a.setFunc(Vs),Xt(!1),Jt(Ou),re(r.CULL_FACE),dt(Yi);function re(F){h[F]!==!0&&(r.enable(F),h[F]=!0)}function Be(F){h[F]!==!1&&(r.disable(F),h[F]=!1)}function qe(F,ue){return d[F]!==ue?(r.bindFramebuffer(F,ue),d[F]=ue,F===r.DRAW_FRAMEBUFFER&&(d[r.FRAMEBUFFER]=ue),F===r.FRAMEBUFFER&&(d[r.DRAW_FRAMEBUFFER]=ue),!0):!1}function Ue(F,ue){let J=p,ge=!1;if(F){J=f.get(ue),J===void 0&&(J=[],f.set(ue,J));let we=F.textures;if(J.length!==we.length||J[0]!==r.COLOR_ATTACHMENT0){for(let ne=0,Pe=we.length;ne<Pe;ne++)J[ne]=r.COLOR_ATTACHMENT0+ne;J.length=we.length,ge=!0}}else J[0]!==r.BACK&&(J[0]=r.BACK,ge=!0);ge&&r.drawBuffers(J)}function Dt(F){return y!==F?(r.useProgram(F),y=F,!0):!1}let tt={[gn]:r.FUNC_ADD,[Zf]:r.FUNC_SUBTRACT,[Kf]:r.FUNC_REVERSE_SUBTRACT};tt[Jf]=r.MIN,tt[jf]=r.MAX;let wt={[Qf]:r.ZERO,[eo]:r.ONE,[ep]:r.SRC_COLOR,[dl]:r.SRC_ALPHA,[ap]:r.SRC_ALPHA_SATURATE,[sp]:r.DST_COLOR,[ip]:r.DST_ALPHA,[tp]:r.ONE_MINUS_SRC_COLOR,[zs]:r.ONE_MINUS_SRC_ALPHA,[rp]:r.ONE_MINUS_DST_COLOR,[np]:r.ONE_MINUS_DST_ALPHA,[op]:r.CONSTANT_COLOR,[lp]:r.ONE_MINUS_CONSTANT_COLOR,[cp]:r.CONSTANT_ALPHA,[hp]:r.ONE_MINUS_CONSTANT_ALPHA};function dt(F,ue,J,ge,we,ne,Pe,Ee,kt,Et){if(F===Yi){g===!0&&(Be(r.BLEND),g=!1);return}if(g===!1&&(re(r.BLEND),g=!0),F!==Vl){if(F!==m||Et!==I){if((b!==gn||E!==gn)&&(r.blendEquation(r.FUNC_ADD),b=gn,E=gn),Et)switch(F){case _i:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Kt:r.blendFunc(r.ONE,r.ONE);break;case ku:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Bu:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:Ne("WebGLState: Invalid blending: ",F);break}else switch(F){case _i:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Kt:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case ku:Ne("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Bu:Ne("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ne("WebGLState: Invalid blending: ",F);break}S=null,x=null,M=null,C=null,v.set(0,0,0),A=0,m=F,I=Et}return}we=we||ue,ne=ne||J,Pe=Pe||ge,(ue!==b||we!==E)&&(r.blendEquationSeparate(tt[ue],tt[we]),b=ue,E=we),(J!==S||ge!==x||ne!==M||Pe!==C)&&(r.blendFuncSeparate(wt[J],wt[ge],wt[ne],wt[Pe]),S=J,x=ge,M=ne,C=Pe),(Ee.equals(v)===!1||kt!==A)&&(r.blendColor(Ee.r,Ee.g,Ee.b,kt),v.copy(Ee),A=kt),m=F,I=!1}function ot(F,ue){F.side===At?Be(r.CULL_FACE):re(r.CULL_FACE);let J=F.side===xi;ue&&(J=!J),Xt(J),F.blending===_i&&F.transparent===!1?dt(Yi):dt(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),s.setMask(F.colorWrite);let ge=F.stencilWrite;o.setTest(ge),ge&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),oi(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?re(r.SAMPLE_ALPHA_TO_COVERAGE):Be(r.SAMPLE_ALPHA_TO_COVERAGE)}function Xt(F){P!==F&&(F?r.frontFace(r.CW):r.frontFace(r.CCW),P=F)}function Jt(F){F!==Yf?(re(r.CULL_FACE),F!==L&&(F===Ou?r.cullFace(r.BACK):F===$f?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Be(r.CULL_FACE),L=F}function ni(F){F!==B&&(X&&r.lineWidth(F),B=F)}function oi(F,ue,J){F?(re(r.POLYGON_OFFSET_FILL),(k!==ue||U!==J)&&(k=ue,U=J,a.getReversed()&&(ue=-ue),r.polygonOffset(ue,J))):Be(r.POLYGON_OFFSET_FILL)}function Ot(F){F?re(r.SCISSOR_TEST):Be(r.SCISSOR_TEST)}function qt(F){F===void 0&&(F=r.TEXTURE0+V-1),le!==F&&(r.activeTexture(F),le=F)}function N(F,ue,J){J===void 0&&(le===null?J=r.TEXTURE0+V-1:J=le);let ge=ye[J];ge===void 0&&(ge={type:void 0,texture:void 0},ye[J]=ge),(ge.type!==F||ge.texture!==ue)&&(le!==J&&(r.activeTexture(J),le=J),r.bindTexture(F,ue||he[F]),ge.type=F,ge.texture=ue)}function Ti(){let F=ye[le];F!==void 0&&F.type!==void 0&&(r.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function vt(){try{r.compressedTexImage2D(...arguments)}catch(F){Ne("WebGLState:",F)}}function R(){try{r.compressedTexImage3D(...arguments)}catch(F){Ne("WebGLState:",F)}}function _(){try{r.texSubImage2D(...arguments)}catch(F){Ne("WebGLState:",F)}}function z(){try{r.texSubImage3D(...arguments)}catch(F){Ne("WebGLState:",F)}}function W(){try{r.compressedTexSubImage2D(...arguments)}catch(F){Ne("WebGLState:",F)}}function $(){try{r.compressedTexSubImage3D(...arguments)}catch(F){Ne("WebGLState:",F)}}function ce(){try{r.texStorage2D(...arguments)}catch(F){Ne("WebGLState:",F)}}function de(){try{r.texStorage3D(...arguments)}catch(F){Ne("WebGLState:",F)}}function Z(){try{r.texImage2D(...arguments)}catch(F){Ne("WebGLState:",F)}}function j(){try{r.texImage3D(...arguments)}catch(F){Ne("WebGLState:",F)}}function pe(F){return u[F]!==void 0?u[F]:r.getParameter(F)}function Ie(F,ue){u[F]!==ue&&(r.pixelStorei(F,ue),u[F]=ue)}function _e(F){xt.equals(F)===!1&&(r.scissor(F.x,F.y,F.z,F.w),xt.copy(F))}function me(F){nt.equals(F)===!1&&(r.viewport(F.x,F.y,F.z,F.w),nt.copy(F))}function Fe(F,ue){let J=c.get(ue);J===void 0&&(J=new WeakMap,c.set(ue,J));let ge=J.get(F);ge===void 0&&(ge=r.getUniformBlockIndex(ue,F.name),J.set(F,ge))}function Oe(F,ue){let ge=c.get(ue).get(F);l.get(ue)!==ge&&(r.uniformBlockBinding(ue,ge,F.__bindingPointIndex),l.set(ue,ge))}function $e(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),a.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),r.pixelStorei(r.PACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.pixelStorei(r.PACK_ROW_LENGTH,0),r.pixelStorei(r.PACK_SKIP_PIXELS,0),r.pixelStorei(r.PACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_ROW_LENGTH,0),r.pixelStorei(r.UNPACK_IMAGE_HEIGHT,0),r.pixelStorei(r.UNPACK_SKIP_PIXELS,0),r.pixelStorei(r.UNPACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_SKIP_IMAGES,0),h={},u={},le=null,ye={},d={},f=new WeakMap,p=[],y=null,g=!1,m=null,b=null,S=null,x=null,E=null,M=null,C=null,v=new Y(0,0,0),A=0,I=!1,P=null,L=null,B=null,k=null,U=null,xt.set(0,0,r.canvas.width,r.canvas.height),nt.set(0,0,r.canvas.width,r.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:re,disable:Be,bindFramebuffer:qe,drawBuffers:Ue,useProgram:Dt,setBlending:dt,setMaterial:ot,setFlipSided:Xt,setCullFace:Jt,setLineWidth:ni,setPolygonOffset:oi,setScissorTest:Ot,activeTexture:qt,bindTexture:N,unbindTexture:Ti,compressedTexImage2D:vt,compressedTexImage3D:R,texImage2D:Z,texImage3D:j,pixelStorei:Ie,getParameter:pe,updateUBOMapping:Fe,uniformBlockBinding:Oe,texStorage2D:ce,texStorage3D:de,texSubImage2D:_,texSubImage3D:z,compressedTexSubImage2D:W,compressedTexSubImage3D:$,scissor:_e,viewport:me,reset:$e}}function Tb(r,e,t,i,n,s,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ve,h=new WeakMap,u=new Set,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(R,_){return p?new OffscreenCanvas(R,_):wr("canvas")}function g(R,_,z){let W=1,$=vt(R);if(($.width>z||$.height>z)&&(W=z/Math.max($.width,$.height)),W<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let ce=Math.floor(W*$.width),de=Math.floor(W*$.height);d===void 0&&(d=y(ce,de));let Z=_?y(ce,de):d;return Z.width=ce,Z.height=de,Z.getContext("2d").drawImage(R,0,0,ce,de),Re("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+ce+"x"+de+")."),Z}else return"data"in R&&Re("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),R;return R}function m(R){return R.generateMipmaps}function b(R){r.generateMipmap(R)}function S(R){return R.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?r.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function x(R,_,z,W,$,ce=!1){if(R!==null){if(r[R]!==void 0)return r[R];Re("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let de;W&&(de=e.get("EXT_texture_norm16"),de||Re("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=_;if(_===r.RED&&(z===r.FLOAT&&(Z=r.R32F),z===r.HALF_FLOAT&&(Z=r.R16F),z===r.UNSIGNED_BYTE&&(Z=r.R8),z===r.UNSIGNED_SHORT&&de&&(Z=de.R16_EXT),z===r.SHORT&&de&&(Z=de.R16_SNORM_EXT)),_===r.RED_INTEGER&&(z===r.UNSIGNED_BYTE&&(Z=r.R8UI),z===r.UNSIGNED_SHORT&&(Z=r.R16UI),z===r.UNSIGNED_INT&&(Z=r.R32UI),z===r.BYTE&&(Z=r.R8I),z===r.SHORT&&(Z=r.R16I),z===r.INT&&(Z=r.R32I)),_===r.RG&&(z===r.FLOAT&&(Z=r.RG32F),z===r.HALF_FLOAT&&(Z=r.RG16F),z===r.UNSIGNED_BYTE&&(Z=r.RG8),z===r.UNSIGNED_SHORT&&de&&(Z=de.RG16_EXT),z===r.SHORT&&de&&(Z=de.RG16_SNORM_EXT)),_===r.RG_INTEGER&&(z===r.UNSIGNED_BYTE&&(Z=r.RG8UI),z===r.UNSIGNED_SHORT&&(Z=r.RG16UI),z===r.UNSIGNED_INT&&(Z=r.RG32UI),z===r.BYTE&&(Z=r.RG8I),z===r.SHORT&&(Z=r.RG16I),z===r.INT&&(Z=r.RG32I)),_===r.RGB_INTEGER&&(z===r.UNSIGNED_BYTE&&(Z=r.RGB8UI),z===r.UNSIGNED_SHORT&&(Z=r.RGB16UI),z===r.UNSIGNED_INT&&(Z=r.RGB32UI),z===r.BYTE&&(Z=r.RGB8I),z===r.SHORT&&(Z=r.RGB16I),z===r.INT&&(Z=r.RGB32I)),_===r.RGBA_INTEGER&&(z===r.UNSIGNED_BYTE&&(Z=r.RGBA8UI),z===r.UNSIGNED_SHORT&&(Z=r.RGBA16UI),z===r.UNSIGNED_INT&&(Z=r.RGBA32UI),z===r.BYTE&&(Z=r.RGBA8I),z===r.SHORT&&(Z=r.RGBA16I),z===r.INT&&(Z=r.RGBA32I)),_===r.RGB&&(z===r.UNSIGNED_SHORT&&de&&(Z=de.RGB16_EXT),z===r.SHORT&&de&&(Z=de.RGB16_SNORM_EXT),z===r.UNSIGNED_INT_5_9_9_9_REV&&(Z=r.RGB9_E5),z===r.UNSIGNED_INT_10F_11F_11F_REV&&(Z=r.R11F_G11F_B10F)),_===r.RGBA){let j=ce?ba:Ve.getTransfer($);z===r.FLOAT&&(Z=r.RGBA32F),z===r.HALF_FLOAT&&(Z=r.RGBA16F),z===r.UNSIGNED_BYTE&&(Z=j===ht?r.SRGB8_ALPHA8:r.RGBA8),z===r.UNSIGNED_SHORT&&de&&(Z=de.RGBA16_EXT),z===r.SHORT&&de&&(Z=de.RGBA16_SNORM_EXT),z===r.UNSIGNED_SHORT_4_4_4_4&&(Z=r.RGBA4),z===r.UNSIGNED_SHORT_5_5_5_1&&(Z=r.RGB5_A1)}return(Z===r.R16F||Z===r.R32F||Z===r.RG16F||Z===r.RG32F||Z===r.RGBA16F||Z===r.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function E(R,_){let z;return R?_===null||_===an||_===zr?z=r.DEPTH24_STENCIL8:_===mi?z=r.DEPTH32F_STENCIL8:_===Br&&(z=r.DEPTH24_STENCIL8,Re("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===an||_===zr?z=r.DEPTH_COMPONENT24:_===mi?z=r.DEPTH_COMPONENT32F:_===Br&&(z=r.DEPTH_COMPONENT16),z}function M(R,_){return m(R)===!0||R.isFramebufferTexture&&R.minFilter!==Zt&&R.minFilter!==Ut?Math.log2(Math.max(_.width,_.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?_.mipmaps.length:1}function C(R){let _=R.target;_.removeEventListener("dispose",C),A(_),_.isVideoTexture&&h.delete(_),_.isHTMLTexture&&u.delete(_)}function v(R){let _=R.target;_.removeEventListener("dispose",v),P(_)}function A(R){let _=i.get(R);if(_.__webglInit===void 0)return;let z=R.source,W=f.get(z);if(W){let $=W[_.__cacheKey];$.usedTimes--,$.usedTimes===0&&I(R),Object.keys(W).length===0&&f.delete(z)}i.remove(R)}function I(R){let _=i.get(R);r.deleteTexture(_.__webglTexture);let z=R.source,W=f.get(z);delete W[_.__cacheKey],a.memory.textures--}function P(R){let _=i.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),i.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let W=0;W<6;W++){if(Array.isArray(_.__webglFramebuffer[W]))for(let $=0;$<_.__webglFramebuffer[W].length;$++)r.deleteFramebuffer(_.__webglFramebuffer[W][$]);else r.deleteFramebuffer(_.__webglFramebuffer[W]);_.__webglDepthbuffer&&r.deleteRenderbuffer(_.__webglDepthbuffer[W])}else{if(Array.isArray(_.__webglFramebuffer))for(let W=0;W<_.__webglFramebuffer.length;W++)r.deleteFramebuffer(_.__webglFramebuffer[W]);else r.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&r.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&r.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let W=0;W<_.__webglColorRenderbuffer.length;W++)_.__webglColorRenderbuffer[W]&&r.deleteRenderbuffer(_.__webglColorRenderbuffer[W]);_.__webglDepthRenderbuffer&&r.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let z=R.textures;for(let W=0,$=z.length;W<$;W++){let ce=i.get(z[W]);ce.__webglTexture&&(r.deleteTexture(ce.__webglTexture),a.memory.textures--),i.remove(z[W])}i.remove(R)}let L=0;function B(){L=0}function k(){return L}function U(R){L=R}function V(){let R=L;return R>=n.maxTextures&&Re("WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+n.maxTextures),L+=1,R}function X(R){let _=[];return _.push(R.wrapS),_.push(R.wrapT),_.push(R.wrapR||0),_.push(R.magFilter),_.push(R.minFilter),_.push(R.anisotropy),_.push(R.internalFormat),_.push(R.format),_.push(R.type),_.push(R.generateMipmaps),_.push(R.premultiplyAlpha),_.push(R.flipY),_.push(R.unpackAlignment),_.push(R.colorSpace),_.join()}function Q(R,_){let z=i.get(R);if(R.isVideoTexture&&N(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&z.__version!==R.version){let W=R.image;if(W===null)Re("WebGLRenderer: Texture marked for update but no image data found.");else if(W.complete===!1)Re("WebGLRenderer: Texture marked for update but image is incomplete");else{Be(z,R,_);return}}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(r.TEXTURE_2D,z.__webglTexture,r.TEXTURE0+_)}function ie(R,_){let z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){Be(z,R,_);return}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(r.TEXTURE_2D_ARRAY,z.__webglTexture,r.TEXTURE0+_)}function le(R,_){let z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){Be(z,R,_);return}t.bindTexture(r.TEXTURE_3D,z.__webglTexture,r.TEXTURE0+_)}function ye(R,_){let z=i.get(R);if(R.isCubeDepthTexture!==!0&&R.version>0&&z.__version!==R.version){qe(z,R,_);return}t.bindTexture(r.TEXTURE_CUBE_MAP,z.__webglTexture,r.TEXTURE0+_)}let fe={[vn]:r.REPEAT,[yi]:r.CLAMP_TO_EDGE,[xl]:r.MIRRORED_REPEAT},ze={[Zt]:r.NEAREST,[pp]:r.NEAREST_MIPMAP_NEAREST,[co]:r.NEAREST_MIPMAP_LINEAR,[Ut]:r.LINEAR,[Hl]:r.LINEAR_MIPMAP_NEAREST,[rn]:r.LINEAR_MIPMAP_LINEAR},xt={[xp]:r.NEVER,[Tp]:r.ALWAYS,[bp]:r.LESS,[Rc]:r.LEQUAL,[Sp]:r.EQUAL,[Pc]:r.GEQUAL,[wp]:r.GREATER,[Mp]:r.NOTEQUAL};function nt(R,_){if(_.type===mi&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===Ut||_.magFilter===Hl||_.magFilter===co||_.magFilter===rn||_.minFilter===Ut||_.minFilter===Hl||_.minFilter===co||_.minFilter===rn)&&Re("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(R,r.TEXTURE_WRAP_S,fe[_.wrapS]),r.texParameteri(R,r.TEXTURE_WRAP_T,fe[_.wrapT]),(R===r.TEXTURE_3D||R===r.TEXTURE_2D_ARRAY)&&r.texParameteri(R,r.TEXTURE_WRAP_R,fe[_.wrapR]),r.texParameteri(R,r.TEXTURE_MAG_FILTER,ze[_.magFilter]),r.texParameteri(R,r.TEXTURE_MIN_FILTER,ze[_.minFilter]),_.compareFunction&&(r.texParameteri(R,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(R,r.TEXTURE_COMPARE_FUNC,xt[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===Zt||_.minFilter!==co&&_.minFilter!==rn||_.type===mi&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");r.texParameterf(R,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,n.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function K(R,_){let z=!1;R.__webglInit===void 0&&(R.__webglInit=!0,_.addEventListener("dispose",C));let W=_.source,$=f.get(W);$===void 0&&($={},f.set(W,$));let ce=X(_);if(ce!==R.__cacheKey){$[ce]===void 0&&($[ce]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,z=!0),$[ce].usedTimes++;let de=$[R.__cacheKey];de!==void 0&&($[R.__cacheKey].usedTimes--,de.usedTimes===0&&I(_)),R.__cacheKey=ce,R.__webglTexture=$[ce].texture}return z}function he(R,_,z){return Math.floor(Math.floor(R/z)/_)}function re(R,_,z,W){let ce=R.updateRanges;if(ce.length===0)t.texSubImage2D(r.TEXTURE_2D,0,0,0,_.width,_.height,z,W,_.data);else{ce.sort((Ie,_e)=>Ie.start-_e.start);let de=0;for(let Ie=1;Ie<ce.length;Ie++){let _e=ce[de],me=ce[Ie],Fe=_e.start+_e.count,Oe=he(me.start,_.width,4),$e=he(_e.start,_.width,4);me.start<=Fe+1&&Oe===$e&&he(me.start+me.count-1,_.width,4)===Oe?_e.count=Math.max(_e.count,me.start+me.count-_e.start):(++de,ce[de]=me)}ce.length=de+1;let Z=t.getParameter(r.UNPACK_ROW_LENGTH),j=t.getParameter(r.UNPACK_SKIP_PIXELS),pe=t.getParameter(r.UNPACK_SKIP_ROWS);t.pixelStorei(r.UNPACK_ROW_LENGTH,_.width);for(let Ie=0,_e=ce.length;Ie<_e;Ie++){let me=ce[Ie],Fe=Math.floor(me.start/4),Oe=Math.ceil(me.count/4),$e=Fe%_.width,F=Math.floor(Fe/_.width),ue=Oe,J=1;t.pixelStorei(r.UNPACK_SKIP_PIXELS,$e),t.pixelStorei(r.UNPACK_SKIP_ROWS,F),t.texSubImage2D(r.TEXTURE_2D,0,$e,F,ue,J,z,W,_.data)}R.clearUpdateRanges(),t.pixelStorei(r.UNPACK_ROW_LENGTH,Z),t.pixelStorei(r.UNPACK_SKIP_PIXELS,j),t.pixelStorei(r.UNPACK_SKIP_ROWS,pe)}}function Be(R,_,z){let W=r.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(W=r.TEXTURE_2D_ARRAY),_.isData3DTexture&&(W=r.TEXTURE_3D);let $=K(R,_),ce=_.source;t.bindTexture(W,R.__webglTexture,r.TEXTURE0+z);let de=i.get(ce);if(ce.version!==de.__version||$===!0){if(t.activeTexture(r.TEXTURE0+z),(typeof ImageBitmap<"u"&&_.image instanceof ImageBitmap)===!1){let J=Ve.getPrimaries(Ve.workingColorSpace),ge=_.colorSpace===$n?null:Ve.getPrimaries(_.colorSpace),we=_.colorSpace===$n||J===ge?r.NONE:r.BROWSER_DEFAULT_WEBGL;t.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,we)}t.pixelStorei(r.UNPACK_ALIGNMENT,_.unpackAlignment);let j=g(_.image,!1,n.maxTextureSize);j=Ti(_,j);let pe=s.convert(_.format,_.colorSpace),Ie=s.convert(_.type),_e=x(_.internalFormat,pe,Ie,_.normalized,_.colorSpace,_.isVideoTexture);nt(W,_);let me,Fe=_.mipmaps,Oe=_.isVideoTexture!==!0,$e=de.__version===void 0||$===!0,F=ce.dataReady,ue=M(_,j);if(_.isDepthTexture)_e=E(_.format===Ss,_.type),$e&&(Oe?t.texStorage2D(r.TEXTURE_2D,1,_e,j.width,j.height):t.texImage2D(r.TEXTURE_2D,0,_e,j.width,j.height,0,pe,Ie,null));else if(_.isDataTexture)if(Fe.length>0){Oe&&$e&&t.texStorage2D(r.TEXTURE_2D,ue,_e,Fe[0].width,Fe[0].height);for(let J=0,ge=Fe.length;J<ge;J++)me=Fe[J],Oe?F&&t.texSubImage2D(r.TEXTURE_2D,J,0,0,me.width,me.height,pe,Ie,me.data):t.texImage2D(r.TEXTURE_2D,J,_e,me.width,me.height,0,pe,Ie,me.data);_.generateMipmaps=!1}else Oe?($e&&t.texStorage2D(r.TEXTURE_2D,ue,_e,j.width,j.height),F&&re(_,j,pe,Ie)):t.texImage2D(r.TEXTURE_2D,0,_e,j.width,j.height,0,pe,Ie,j.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){Oe&&$e&&t.texStorage3D(r.TEXTURE_2D_ARRAY,ue,_e,Fe[0].width,Fe[0].height,j.depth);for(let J=0,ge=Fe.length;J<ge;J++)if(me=Fe[J],_.format!==ki)if(pe!==null)if(Oe){if(F)if(_.layerUpdates.size>0){let we=td(me.width,me.height,_.format,_.type);for(let ne of _.layerUpdates){let Pe=me.data.subarray(ne*we/me.data.BYTES_PER_ELEMENT,(ne+1)*we/me.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,J,0,0,ne,me.width,me.height,1,pe,Pe)}_.clearLayerUpdates()}else t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,J,0,0,0,me.width,me.height,j.depth,pe,me.data)}else t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,J,_e,me.width,me.height,j.depth,0,me.data,0,0);else Re("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Oe?F&&t.texSubImage3D(r.TEXTURE_2D_ARRAY,J,0,0,0,me.width,me.height,j.depth,pe,Ie,me.data):t.texImage3D(r.TEXTURE_2D_ARRAY,J,_e,me.width,me.height,j.depth,0,pe,Ie,me.data)}else{Oe&&$e&&t.texStorage2D(r.TEXTURE_2D,ue,_e,Fe[0].width,Fe[0].height);for(let J=0,ge=Fe.length;J<ge;J++)me=Fe[J],_.format!==ki?pe!==null?Oe?F&&t.compressedTexSubImage2D(r.TEXTURE_2D,J,0,0,me.width,me.height,pe,me.data):t.compressedTexImage2D(r.TEXTURE_2D,J,_e,me.width,me.height,0,me.data):Re("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Oe?F&&t.texSubImage2D(r.TEXTURE_2D,J,0,0,me.width,me.height,pe,Ie,me.data):t.texImage2D(r.TEXTURE_2D,J,_e,me.width,me.height,0,pe,Ie,me.data)}else if(_.isDataArrayTexture)if(Oe){if($e&&t.texStorage3D(r.TEXTURE_2D_ARRAY,ue,_e,j.width,j.height,j.depth),F)if(_.layerUpdates.size>0){let J=td(j.width,j.height,_.format,_.type);for(let ge of _.layerUpdates){let we=j.data.subarray(ge*J/j.data.BYTES_PER_ELEMENT,(ge+1)*J/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,ge,j.width,j.height,1,pe,Ie,we)}_.clearLayerUpdates()}else t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,pe,Ie,j.data)}else t.texImage3D(r.TEXTURE_2D_ARRAY,0,_e,j.width,j.height,j.depth,0,pe,Ie,j.data);else if(_.isData3DTexture)Oe?($e&&t.texStorage3D(r.TEXTURE_3D,ue,_e,j.width,j.height,j.depth),F&&t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,pe,Ie,j.data)):t.texImage3D(r.TEXTURE_3D,0,_e,j.width,j.height,j.depth,0,pe,Ie,j.data);else if(_.isFramebufferTexture){if($e)if(Oe)t.texStorage2D(r.TEXTURE_2D,ue,_e,j.width,j.height);else{let J=j.width,ge=j.height;for(let we=0;we<ue;we++)t.texImage2D(r.TEXTURE_2D,we,_e,J,ge,0,pe,Ie,null),J>>=1,ge>>=1}}else if(_.isHTMLTexture){if("texElementImage2D"in r){let J=r.canvas;if(J.hasAttribute("layoutsubtree")||J.setAttribute("layoutsubtree","true"),j.parentNode!==J){J.appendChild(j),u.add(_),J.onpaint=ge=>{let we=ge.changedElements;for(let ne of u)we.includes(ne.image)&&(ne.needsUpdate=!0)},J.requestPaint();return}if(r.texElementImage2D.length===3)r.texElementImage2D(r.TEXTURE_2D,r.RGBA8,j);else{let we=r.RGBA,ne=r.RGBA,Pe=r.UNSIGNED_BYTE;r.texElementImage2D(r.TEXTURE_2D,0,we,ne,Pe,j)}r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)}}else if(Fe.length>0){if(Oe&&$e){let J=vt(Fe[0]);t.texStorage2D(r.TEXTURE_2D,ue,_e,J.width,J.height)}for(let J=0,ge=Fe.length;J<ge;J++)me=Fe[J],Oe?F&&t.texSubImage2D(r.TEXTURE_2D,J,0,0,pe,Ie,me):t.texImage2D(r.TEXTURE_2D,J,_e,pe,Ie,me);_.generateMipmaps=!1}else if(Oe){if($e){let J=vt(j);t.texStorage2D(r.TEXTURE_2D,ue,_e,J.width,J.height)}F&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,pe,Ie,j)}else t.texImage2D(r.TEXTURE_2D,0,_e,pe,Ie,j);m(_)&&b(W),de.__version=ce.version,_.onUpdate&&_.onUpdate(_)}R.__version=_.version}function qe(R,_,z){if(_.image.length!==6)return;let W=K(R,_),$=_.source;t.bindTexture(r.TEXTURE_CUBE_MAP,R.__webglTexture,r.TEXTURE0+z);let ce=i.get($);if($.version!==ce.__version||W===!0){t.activeTexture(r.TEXTURE0+z);let de=Ve.getPrimaries(Ve.workingColorSpace),Z=_.colorSpace===$n?null:Ve.getPrimaries(_.colorSpace),j=_.colorSpace===$n||de===Z?r.NONE:r.BROWSER_DEFAULT_WEBGL;t.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(r.UNPACK_ALIGNMENT,_.unpackAlignment),t.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let pe=_.isCompressedTexture||_.image[0].isCompressedTexture,Ie=_.image[0]&&_.image[0].isDataTexture,_e=[];for(let ne=0;ne<6;ne++)!pe&&!Ie?_e[ne]=g(_.image[ne],!0,n.maxCubemapSize):_e[ne]=Ie?_.image[ne].image:_.image[ne],_e[ne]=Ti(_,_e[ne]);let me=_e[0],Fe=s.convert(_.format,_.colorSpace),Oe=s.convert(_.type),$e=x(_.internalFormat,Fe,Oe,_.normalized,_.colorSpace),F=_.isVideoTexture!==!0,ue=ce.__version===void 0||W===!0,J=$.dataReady,ge=M(_,me);nt(r.TEXTURE_CUBE_MAP,_);let we;if(pe){F&&ue&&t.texStorage2D(r.TEXTURE_CUBE_MAP,ge,$e,me.width,me.height);for(let ne=0;ne<6;ne++){we=_e[ne].mipmaps;for(let Pe=0;Pe<we.length;Pe++){let Ee=we[Pe];_.format!==ki?Fe!==null?F?J&&t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Pe,0,0,Ee.width,Ee.height,Fe,Ee.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Pe,$e,Ee.width,Ee.height,0,Ee.data):Re("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?J&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Pe,0,0,Ee.width,Ee.height,Fe,Oe,Ee.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Pe,$e,Ee.width,Ee.height,0,Fe,Oe,Ee.data)}}}else{if(we=_.mipmaps,F&&ue){we.length>0&&ge++;let ne=vt(_e[0]);t.texStorage2D(r.TEXTURE_CUBE_MAP,ge,$e,ne.width,ne.height)}for(let ne=0;ne<6;ne++)if(Ie){F?J&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,_e[ne].width,_e[ne].height,Fe,Oe,_e[ne].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,$e,_e[ne].width,_e[ne].height,0,Fe,Oe,_e[ne].data);for(let Pe=0;Pe<we.length;Pe++){let kt=we[Pe].image[ne].image;F?J&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Pe+1,0,0,kt.width,kt.height,Fe,Oe,kt.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Pe+1,$e,kt.width,kt.height,0,Fe,Oe,kt.data)}}else{F?J&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Fe,Oe,_e[ne]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,$e,Fe,Oe,_e[ne]);for(let Pe=0;Pe<we.length;Pe++){let Ee=we[Pe];F?J&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Pe+1,0,0,Fe,Oe,Ee.image[ne]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Pe+1,$e,Fe,Oe,Ee.image[ne])}}}m(_)&&b(r.TEXTURE_CUBE_MAP),ce.__version=$.version,_.onUpdate&&_.onUpdate(_)}R.__version=_.version}function Ue(R,_,z,W,$,ce){let de=s.convert(z.format,z.colorSpace),Z=s.convert(z.type),j=x(z.internalFormat,de,Z,z.normalized,z.colorSpace),pe=i.get(_),Ie=i.get(z);if(Ie.__renderTarget=_,!pe.__hasExternalTextures){let _e=Math.max(1,_.width>>ce),me=Math.max(1,_.height>>ce);$===r.TEXTURE_3D||$===r.TEXTURE_2D_ARRAY?t.texImage3D($,ce,j,_e,me,_.depth,0,de,Z,null):t.texImage2D($,ce,j,_e,me,0,de,Z,null)}t.bindFramebuffer(r.FRAMEBUFFER,R),qt(_)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,W,$,Ie.__webglTexture,0,Ot(_)):($===r.TEXTURE_2D||$>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,W,$,Ie.__webglTexture,ce),t.bindFramebuffer(r.FRAMEBUFFER,null)}function Dt(R,_,z){if(r.bindRenderbuffer(r.RENDERBUFFER,R),_.depthBuffer){let W=_.depthTexture,$=W&&W.isDepthTexture?W.type:null,ce=E(_.stencilBuffer,$),de=_.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;qt(_)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Ot(_),ce,_.width,_.height):z?r.renderbufferStorageMultisample(r.RENDERBUFFER,Ot(_),ce,_.width,_.height):r.renderbufferStorage(r.RENDERBUFFER,ce,_.width,_.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,de,r.RENDERBUFFER,R)}else{let W=_.textures;for(let $=0;$<W.length;$++){let ce=W[$],de=s.convert(ce.format,ce.colorSpace),Z=s.convert(ce.type),j=x(ce.internalFormat,de,Z,ce.normalized,ce.colorSpace);qt(_)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Ot(_),j,_.width,_.height):z?r.renderbufferStorageMultisample(r.RENDERBUFFER,Ot(_),j,_.width,_.height):r.renderbufferStorage(r.RENDERBUFFER,j,_.width,_.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function tt(R,_,z){let W=_.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(r.FRAMEBUFFER,R),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let $=i.get(_.depthTexture);if($.__renderTarget=_,(!$.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),W){if($.__webglInit===void 0&&($.__webglInit=!0,_.depthTexture.addEventListener("dispose",C)),$.__webglTexture===void 0){$.__webglTexture=r.createTexture(),t.bindTexture(r.TEXTURE_CUBE_MAP,$.__webglTexture),nt(r.TEXTURE_CUBE_MAP,_.depthTexture);let pe=s.convert(_.depthTexture.format),Ie=s.convert(_.depthTexture.type),_e;_.depthTexture.format===yn?_e=r.DEPTH_COMPONENT24:_.depthTexture.format===Ss&&(_e=r.DEPTH24_STENCIL8);for(let me=0;me<6;me++)r.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+me,0,_e,_.width,_.height,0,pe,Ie,null)}}else Q(_.depthTexture,0);let ce=$.__webglTexture,de=Ot(_),Z=W?r.TEXTURE_CUBE_MAP_POSITIVE_X+z:r.TEXTURE_2D,j=_.depthTexture.format===Ss?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;if(_.depthTexture.format===yn)qt(_)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,j,Z,ce,0,de):r.framebufferTexture2D(r.FRAMEBUFFER,j,Z,ce,0);else if(_.depthTexture.format===Ss)qt(_)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,j,Z,ce,0,de):r.framebufferTexture2D(r.FRAMEBUFFER,j,Z,ce,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function wt(R){let _=i.get(R),z=R.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==R.depthTexture){let W=R.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),W){let $=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,W.removeEventListener("dispose",$)};W.addEventListener("dispose",$),_.__depthDisposeCallback=$}_.__boundDepthTexture=W}if(R.depthTexture&&!_.__autoAllocateDepthBuffer)if(z)for(let W=0;W<6;W++)tt(_.__webglFramebuffer[W],R,W);else{let W=R.texture.mipmaps;W&&W.length>0?tt(_.__webglFramebuffer[0],R,0):tt(_.__webglFramebuffer,R,0)}else if(z){_.__webglDepthbuffer=[];for(let W=0;W<6;W++)if(t.bindFramebuffer(r.FRAMEBUFFER,_.__webglFramebuffer[W]),_.__webglDepthbuffer[W]===void 0)_.__webglDepthbuffer[W]=r.createRenderbuffer(),Dt(_.__webglDepthbuffer[W],R,!1);else{let $=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ce=_.__webglDepthbuffer[W];r.bindRenderbuffer(r.RENDERBUFFER,ce),r.framebufferRenderbuffer(r.FRAMEBUFFER,$,r.RENDERBUFFER,ce)}}else{let W=R.texture.mipmaps;if(W&&W.length>0?t.bindFramebuffer(r.FRAMEBUFFER,_.__webglFramebuffer[0]):t.bindFramebuffer(r.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=r.createRenderbuffer(),Dt(_.__webglDepthbuffer,R,!1);else{let $=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ce=_.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,ce),r.framebufferRenderbuffer(r.FRAMEBUFFER,$,r.RENDERBUFFER,ce)}}t.bindFramebuffer(r.FRAMEBUFFER,null)}function dt(R,_,z){let W=i.get(R);_!==void 0&&Ue(W.__webglFramebuffer,R,R.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),z!==void 0&&wt(R)}function ot(R){let _=R.texture,z=i.get(R),W=i.get(_);R.addEventListener("dispose",v);let $=R.textures,ce=R.isWebGLCubeRenderTarget===!0,de=$.length>1;if(de||(W.__webglTexture===void 0&&(W.__webglTexture=r.createTexture()),W.__version=_.version,a.memory.textures++),ce){z.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(_.mipmaps&&_.mipmaps.length>0){z.__webglFramebuffer[Z]=[];for(let j=0;j<_.mipmaps.length;j++)z.__webglFramebuffer[Z][j]=r.createFramebuffer()}else z.__webglFramebuffer[Z]=r.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){z.__webglFramebuffer=[];for(let Z=0;Z<_.mipmaps.length;Z++)z.__webglFramebuffer[Z]=r.createFramebuffer()}else z.__webglFramebuffer=r.createFramebuffer();if(de)for(let Z=0,j=$.length;Z<j;Z++){let pe=i.get($[Z]);pe.__webglTexture===void 0&&(pe.__webglTexture=r.createTexture(),a.memory.textures++)}if(R.samples>0&&qt(R)===!1){z.__webglMultisampledFramebuffer=r.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let Z=0;Z<$.length;Z++){let j=$[Z];z.__webglColorRenderbuffer[Z]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,z.__webglColorRenderbuffer[Z]);let pe=s.convert(j.format,j.colorSpace),Ie=s.convert(j.type),_e=x(j.internalFormat,pe,Ie,j.normalized,j.colorSpace,R.isXRRenderTarget===!0),me=Ot(R);r.renderbufferStorageMultisample(r.RENDERBUFFER,me,_e,R.width,R.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+Z,r.RENDERBUFFER,z.__webglColorRenderbuffer[Z])}r.bindRenderbuffer(r.RENDERBUFFER,null),R.depthBuffer&&(z.__webglDepthRenderbuffer=r.createRenderbuffer(),Dt(z.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(ce){t.bindTexture(r.TEXTURE_CUBE_MAP,W.__webglTexture),nt(r.TEXTURE_CUBE_MAP,_);for(let Z=0;Z<6;Z++)if(_.mipmaps&&_.mipmaps.length>0)for(let j=0;j<_.mipmaps.length;j++)Ue(z.__webglFramebuffer[Z][j],R,_,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+Z,j);else Ue(z.__webglFramebuffer[Z],R,_,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);m(_)&&b(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(de){for(let Z=0,j=$.length;Z<j;Z++){let pe=$[Z],Ie=i.get(pe),_e=r.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(_e=R.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(_e,Ie.__webglTexture),nt(_e,pe),Ue(z.__webglFramebuffer,R,pe,r.COLOR_ATTACHMENT0+Z,_e,0),m(pe)&&b(_e)}t.unbindTexture()}else{let Z=r.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Z=R.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(Z,W.__webglTexture),nt(Z,_),_.mipmaps&&_.mipmaps.length>0)for(let j=0;j<_.mipmaps.length;j++)Ue(z.__webglFramebuffer[j],R,_,r.COLOR_ATTACHMENT0,Z,j);else Ue(z.__webglFramebuffer,R,_,r.COLOR_ATTACHMENT0,Z,0);m(_)&&b(Z),t.unbindTexture()}R.depthBuffer&&wt(R)}function Xt(R){let _=R.textures;for(let z=0,W=_.length;z<W;z++){let $=_[z];if(m($)){let ce=S(R),de=i.get($).__webglTexture;t.bindTexture(ce,de),b(ce),t.unbindTexture()}}}let Jt=[],ni=[];function oi(R){if(R.samples>0){if(qt(R)===!1){let _=R.textures,z=R.width,W=R.height,$=r.COLOR_BUFFER_BIT,ce=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,de=i.get(R),Z=_.length>1;if(Z)for(let pe=0;pe<_.length;pe++)t.bindFramebuffer(r.FRAMEBUFFER,de.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+pe,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,de.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+pe,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,de.__webglMultisampledFramebuffer);let j=R.texture.mipmaps;j&&j.length>0?t.bindFramebuffer(r.DRAW_FRAMEBUFFER,de.__webglFramebuffer[0]):t.bindFramebuffer(r.DRAW_FRAMEBUFFER,de.__webglFramebuffer);for(let pe=0;pe<_.length;pe++){if(R.resolveDepthBuffer&&(R.depthBuffer&&($|=r.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&($|=r.STENCIL_BUFFER_BIT)),Z){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,de.__webglColorRenderbuffer[pe]);let Ie=i.get(_[pe]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Ie,0)}r.blitFramebuffer(0,0,z,W,0,0,z,W,$,r.NEAREST),l===!0&&(Jt.length=0,ni.length=0,Jt.push(r.COLOR_ATTACHMENT0+pe),R.depthBuffer&&R.resolveDepthBuffer===!1&&(Jt.push(ce),ni.push(ce),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,ni)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,Jt))}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),Z)for(let pe=0;pe<_.length;pe++){t.bindFramebuffer(r.FRAMEBUFFER,de.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+pe,r.RENDERBUFFER,de.__webglColorRenderbuffer[pe]);let Ie=i.get(_[pe]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,de.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+pe,r.TEXTURE_2D,Ie,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,de.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){let _=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[_])}}}function Ot(R){return Math.min(n.maxSamples,R.samples)}function qt(R){let _=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function N(R){let _=a.render.frame;h.get(R)!==_&&(h.set(R,_),R.update())}function Ti(R,_){let z=R.colorSpace,W=R.format,$=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||z!==Gs&&z!==$n&&(Ve.getTransfer(z)===ht?(W!==ki||$!==Ci)&&Re("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ne("WebGLTextures: Unsupported texture color space:",z)),_}function vt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=V,this.resetTextureUnits=B,this.getTextureUnits=k,this.setTextureUnits=U,this.setTexture2D=Q,this.setTexture2DArray=ie,this.setTexture3D=le,this.setTextureCube=ye,this.rebindTextures=dt,this.setupRenderTarget=ot,this.updateRenderTargetMipmap=Xt,this.updateMultisampleRenderTarget=oi,this.setupDepthRenderbuffer=wt,this.setupFrameBufferTexture=Ue,this.useMultisampledRTT=qt,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function Ab(r,e){function t(i,n=$n){let s,a=Ve.getTransfer(n);if(i===Ci)return r.UNSIGNED_BYTE;if(i===Xl)return r.UNSIGNED_SHORT_4_4_4_4;if(i===ql)return r.UNSIGNED_SHORT_5_5_5_1;if(i===Hu)return r.UNSIGNED_INT_5_9_9_9_REV;if(i===Wu)return r.UNSIGNED_INT_10F_11F_11F_REV;if(i===Vu)return r.BYTE;if(i===Gu)return r.SHORT;if(i===Br)return r.UNSIGNED_SHORT;if(i===Wl)return r.INT;if(i===an)return r.UNSIGNED_INT;if(i===mi)return r.FLOAT;if(i===zt)return r.HALF_FLOAT;if(i===Xu)return r.ALPHA;if(i===qu)return r.RGB;if(i===ki)return r.RGBA;if(i===yn)return r.DEPTH_COMPONENT;if(i===Ss)return r.DEPTH_STENCIL;if(i===Yl)return r.RED;if(i===$l)return r.RED_INTEGER;if(i===ws)return r.RG;if(i===Zl)return r.RG_INTEGER;if(i===Kl)return r.RGBA_INTEGER;if(i===ho||i===uo||i===fo||i===po)if(a===ht)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===ho)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===uo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===fo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===po)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===ho)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===uo)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===fo)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===po)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Jl||i===jl||i===Ql||i===ec)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Jl)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===jl)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ql)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ec)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===tc||i===ic||i===nc||i===sc||i===rc||i===mo||i===ac)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===tc||i===ic)return a===ht?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===nc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===sc)return s.COMPRESSED_R11_EAC;if(i===rc)return s.COMPRESSED_SIGNED_R11_EAC;if(i===mo)return s.COMPRESSED_RG11_EAC;if(i===ac)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===oc||i===lc||i===cc||i===hc||i===uc||i===dc||i===fc||i===pc||i===mc||i===gc||i===vc||i===yc||i===_c||i===xc)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===oc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===lc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===cc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===hc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===uc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===dc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===fc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===pc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===mc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===gc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===vc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===yc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===_c)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===xc)return a===ht?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===bc||i===Sc||i===wc)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===bc)return a===ht?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Sc)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===wc)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Mc||i===Tc||i===go||i===Ac)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===Mc)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Tc)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===go)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ac)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===zr?r.UNSIGNED_INT_24_8:r[i]!==void 0?r[i]:null}return{convert:t}}var Eb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Cb=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,md=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Ia(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new We({vertexShader:Eb,fragmentShader:Cb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new He(new nn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},gd=class extends Wi{constructor(e,t){super();let i=this,n=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null,y=typeof XRWebGLBinding<"u",g=new md,m={},b=t.getContextAttributes(),S=null,x=null,E=[],M=[],C=new ve,v=null,A=new $t;A.viewport=new rt;let I=new $t;I.viewport=new rt;let P=[A,I],L=new Ol,B=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let he=E[K];return he===void 0&&(he=new Er,E[K]=he),he.getTargetRaySpace()},this.getControllerGrip=function(K){let he=E[K];return he===void 0&&(he=new Er,E[K]=he),he.getGripSpace()},this.getHand=function(K){let he=E[K];return he===void 0&&(he=new Er,E[K]=he),he.getHandSpace()};function U(K){let he=M.indexOf(K.inputSource);if(he===-1)return;let re=E[he];re!==void 0&&(re.update(K.inputSource,K.frame,c||a),re.dispatchEvent({type:K.type,data:K.inputSource}))}function V(){n.removeEventListener("select",U),n.removeEventListener("selectstart",U),n.removeEventListener("selectend",U),n.removeEventListener("squeeze",U),n.removeEventListener("squeezestart",U),n.removeEventListener("squeezeend",U),n.removeEventListener("end",V),n.removeEventListener("inputsourceschange",X);for(let K=0;K<E.length;K++){let he=M[K];he!==null&&(M[K]=null,E[K].disconnect(he))}B=null,k=null,g.reset();for(let K in m)delete m[K];e.setRenderTarget(S),f=null,d=null,u=null,n=null,x=null,nt.stop(),i.isPresenting=!1,e.setPixelRatio(v),e.setSize(C.width,C.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){s=K,i.isPresenting===!0&&Re("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&Re("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(n,t)),u},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function(K){if(n=K,n!==null){if(S=e.getRenderTarget(),n.addEventListener("select",U),n.addEventListener("selectstart",U),n.addEventListener("selectend",U),n.addEventListener("squeeze",U),n.addEventListener("squeezestart",U),n.addEventListener("squeezeend",U),n.addEventListener("end",V),n.addEventListener("inputsourceschange",X),b.xrCompatible!==!0&&await t.makeXRCompatible(),v=e.getPixelRatio(),e.getSize(C),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let re=null,Be=null,qe=null;b.depth&&(qe=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,re=b.stencil?Ss:yn,Be=b.stencil?zr:an);let Ue={colorFormat:t.RGBA8,depthFormat:qe,scaleFactor:s};u=this.getBinding(),d=u.createProjectionLayer(Ue),n.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new Pt(d.textureWidth,d.textureHeight,{format:ki,type:Ci,depthTexture:new Wn(d.textureWidth,d.textureHeight,Be,void 0,void 0,void 0,void 0,void 0,void 0,re),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let re={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(n,t,re),n.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new Pt(f.framebufferWidth,f.framebufferHeight,{format:ki,type:Ci,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),nt.setContext(n),nt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function X(K){for(let he=0;he<K.removed.length;he++){let re=K.removed[he],Be=M.indexOf(re);Be>=0&&(M[Be]=null,E[Be].disconnect(re))}for(let he=0;he<K.added.length;he++){let re=K.added[he],Be=M.indexOf(re);if(Be===-1){for(let Ue=0;Ue<E.length;Ue++)if(Ue>=M.length){M.push(re),Be=Ue;break}else if(M[Ue]===null){M[Ue]=re,Be=Ue;break}if(Be===-1)break}let qe=E[Be];qe&&qe.connect(re)}}let Q=new T,ie=new T;function le(K,he,re){Q.setFromMatrixPosition(he.matrixWorld),ie.setFromMatrixPosition(re.matrixWorld);let Be=Q.distanceTo(ie),qe=he.projectionMatrix.elements,Ue=re.projectionMatrix.elements,Dt=qe[14]/(qe[10]-1),tt=qe[14]/(qe[10]+1),wt=(qe[9]+1)/qe[5],dt=(qe[9]-1)/qe[5],ot=(qe[8]-1)/qe[0],Xt=(Ue[8]+1)/Ue[0],Jt=Dt*ot,ni=Dt*Xt,oi=Be/(-ot+Xt),Ot=oi*-ot;if(he.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Ot),K.translateZ(oi),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),qe[10]===-1)K.projectionMatrix.copy(he.projectionMatrix),K.projectionMatrixInverse.copy(he.projectionMatrixInverse);else{let qt=Dt+oi,N=tt+oi,Ti=Jt-Ot,vt=ni+(Be-Ot),R=wt*tt/N*qt,_=dt*tt/N*qt;K.projectionMatrix.makePerspective(Ti,vt,R,_,qt,N),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function ye(K,he){he===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(he.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(n===null)return;let he=K.near,re=K.far;g.texture!==null&&(g.depthNear>0&&(he=g.depthNear),g.depthFar>0&&(re=g.depthFar)),L.near=I.near=A.near=he,L.far=I.far=A.far=re,(B!==L.near||k!==L.far)&&(n.updateRenderState({depthNear:L.near,depthFar:L.far}),B=L.near,k=L.far),L.layers.mask=K.layers.mask|6,A.layers.mask=L.layers.mask&-5,I.layers.mask=L.layers.mask&-3;let Be=K.parent,qe=L.cameras;ye(L,Be);for(let Ue=0;Ue<qe.length;Ue++)ye(qe[Ue],Be);qe.length===2?le(L,A,I):L.projectionMatrix.copy(A.projectionMatrix),fe(K,L,Be)};function fe(K,he,re){re===null?K.matrix.copy(he.matrixWorld):(K.matrix.copy(re.matrixWorld),K.matrix.invert(),K.matrix.multiply(he.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(he.projectionMatrix),K.projectionMatrixInverse.copy(he.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Hs*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(L)},this.getCameraTexture=function(K){return m[K]};let ze=null;function xt(K,he){if(h=he.getViewerPose(c||a),p=he,h!==null){let re=h.views;f!==null&&(e.setRenderTargetFramebuffer(x,f.framebuffer),e.setRenderTarget(x));let Be=!1;re.length!==L.cameras.length&&(L.cameras.length=0,Be=!0);for(let tt=0;tt<re.length;tt++){let wt=re[tt],dt=null;if(f!==null)dt=f.getViewport(wt);else{let Xt=u.getViewSubImage(d,wt);dt=Xt.viewport,tt===0&&(e.setRenderTargetTextures(x,Xt.colorTexture,Xt.depthStencilTexture),e.setRenderTarget(x))}let ot=P[tt];ot===void 0&&(ot=new $t,ot.layers.enable(tt),ot.viewport=new rt,P[tt]=ot),ot.matrix.fromArray(wt.transform.matrix),ot.matrix.decompose(ot.position,ot.quaternion,ot.scale),ot.projectionMatrix.fromArray(wt.projectionMatrix),ot.projectionMatrixInverse.copy(ot.projectionMatrix).invert(),ot.viewport.set(dt.x,dt.y,dt.width,dt.height),tt===0&&(L.matrix.copy(ot.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Be===!0&&L.cameras.push(ot)}let qe=n.enabledFeatures;if(qe&&qe.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&y){u=i.getBinding();let tt=u.getDepthInformation(re[0]);tt&&tt.isValid&&tt.texture&&g.init(tt,n.renderState)}if(qe&&qe.includes("camera-access")&&y){e.state.unbindTexture(),u=i.getBinding();for(let tt=0;tt<re.length;tt++){let wt=re[tt].camera;if(wt){let dt=m[wt];dt||(dt=new Ia,m[wt]=dt);let ot=u.getCameraImage(wt);dt.sourceTexture=ot}}}}for(let re=0;re<E.length;re++){let Be=M[re],qe=E[re];Be!==null&&qe!==void 0&&qe.update(Be,he,c||a)}ze&&ze(K,he),he.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:he}),p=null}let nt=new sm;nt.setAnimationLoop(xt),this.setAnimationLoop=function(K){ze=K},this.dispose=function(){}}},Rb=new Ae,hm=new Ge;hm.set(-1,0,0,0,1,0,0,0,1);function Pb(r,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,ju(r)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function n(g,m,b,S,x){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?s(g,m):m.isMeshLambertMaterial?(s(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(s(g,m),u(g,m)):m.isMeshPhongMaterial?(s(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(s(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,x)):m.isMeshMatcapMaterial?(s(g,m),p(g,m)):m.isMeshDepthMaterial?s(g,m):m.isMeshDistanceMaterial?(s(g,m),y(g,m)):m.isMeshNormalMaterial?s(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,b,S):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function s(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===xi&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===xi&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let b=e.get(m),S=b.envMap,x=b.envMapRotation;S&&(g.envMap.value=S,g.envMapRotation.value.setFromMatrix4(Rb.makeRotationFromEuler(x)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(hm),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,b,S){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=S*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,b){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===xi&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function y(g,m){let b=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function Ib(r,e,t,i){let n={},s={},a=[],o=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,E){let M=E.program;i.uniformBlockBinding(x,M)}function c(x,E){let M=n[x.id];M===void 0&&(g(x),M=h(x),n[x.id]=M,x.addEventListener("dispose",b));let C=E.program;i.updateUBOMapping(x,C);let v=e.render.frame;s[x.id]!==v&&(d(x),s[x.id]=v)}function h(x){let E=u();x.__bindingPointIndex=E;let M=r.createBuffer(),C=x.__size,v=x.usage;return r.bindBuffer(r.UNIFORM_BUFFER,M),r.bufferData(r.UNIFORM_BUFFER,C,v),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,E,M),M}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return Ne("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){let E=n[x.id],M=x.uniforms,C=x.__cache;r.bindBuffer(r.UNIFORM_BUFFER,E);for(let v=0,A=M.length;v<A;v++){let I=M[v];if(Array.isArray(I))for(let P=0,L=I.length;P<L;P++)f(I[P],v,P,C);else f(I,v,0,C)}r.bindBuffer(r.UNIFORM_BUFFER,null)}function f(x,E,M,C){if(y(x,E,M,C)===!0){let v=x.__offset,A=x.value;if(Array.isArray(A)){let I=0;for(let P=0;P<A.length;P++){let L=A[P],B=m(L);p(L,x.__data,I),typeof L!="number"&&typeof L!="boolean"&&!L.isMatrix3&&!ArrayBuffer.isView(L)&&(I+=B.storage/Float32Array.BYTES_PER_ELEMENT)}}else p(A,x.__data,0);r.bufferSubData(r.UNIFORM_BUFFER,v,x.__data)}}function p(x,E,M){typeof x=="number"||typeof x=="boolean"?E[0]=x:x.isMatrix3?(E[0]=x.elements[0],E[1]=x.elements[1],E[2]=x.elements[2],E[3]=0,E[4]=x.elements[3],E[5]=x.elements[4],E[6]=x.elements[5],E[7]=0,E[8]=x.elements[6],E[9]=x.elements[7],E[10]=x.elements[8],E[11]=0):ArrayBuffer.isView(x)?E.set(new x.constructor(x.buffer,x.byteOffset,E.length)):x.toArray(E,M)}function y(x,E,M,C){let v=x.value,A=E+"_"+M;if(C[A]===void 0)return typeof v=="number"||typeof v=="boolean"?C[A]=v:ArrayBuffer.isView(v)?C[A]=v.slice():C[A]=v.clone(),!0;{let I=C[A];if(typeof v=="number"||typeof v=="boolean"){if(I!==v)return C[A]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(I.equals(v)===!1)return I.copy(v),!0}}return!1}function g(x){let E=x.uniforms,M=0,C=16;for(let A=0,I=E.length;A<I;A++){let P=Array.isArray(E[A])?E[A]:[E[A]];for(let L=0,B=P.length;L<B;L++){let k=P[L],U=Array.isArray(k.value)?k.value:[k.value];for(let V=0,X=U.length;V<X;V++){let Q=U[V],ie=m(Q),le=M%C,ye=le%ie.boundary,fe=le+ye;M+=ye,fe!==0&&C-fe<ie.storage&&(M+=C-fe),k.__data=new Float32Array(ie.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=M,M+=ie.storage}}}let v=M%C;return v>0&&(M+=C-v),x.__size=M,x.__cache={},this}function m(x){let E={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(E.boundary=4,E.storage=4):x.isVector2?(E.boundary=8,E.storage=8):x.isVector3||x.isColor?(E.boundary=16,E.storage=12):x.isVector4?(E.boundary=16,E.storage=16):x.isMatrix3?(E.boundary=48,E.storage=48):x.isMatrix4?(E.boundary=64,E.storage=64):x.isTexture?Re("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(E.boundary=16,E.storage=x.byteLength):Re("WebGLRenderer: Unsupported uniform value type.",x),E}function b(x){let E=x.target;E.removeEventListener("dispose",b);let M=a.indexOf(E.__bindingPointIndex);a.splice(M,1),r.deleteBuffer(n[E.id]),delete n[E.id],delete s[E.id]}function S(){for(let x in n)r.deleteBuffer(n[x]);a=[],n={},s={}}return{bind:l,update:c,dispose:S}}var Db=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Mn=null;function Lb(){return Mn===null&&(Mn=new us(Db,16,16,ws,zt),Mn.name="DFG_LUT",Mn.minFilter=Ut,Mn.magFilter=Ut,Mn.wrapS=yi,Mn.wrapT=yi,Mn.generateMipmaps=!1,Mn.needsUpdate=!0),Mn}var Fc=class{constructor(e={}){let{canvas:t=Ap(),context:i=null,depth:n=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Ci}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let y=f,g=new Set([Kl,Zl,$l]),m=new Set([Ci,an,Br,zr,Xl,ql]),b=new Uint32Array(4),S=new Int32Array(4),x=new T,E=null,M=null,C=[],v=[],A=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=sn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,P=!1,L=null,B=null,k=null,U=null;this._outputColorSpace=pt;let V=0,X=0,Q=null,ie=-1,le=null,ye=new rt,fe=new rt,ze=null,xt=new Y(0),nt=0,K=t.width,he=t.height,re=1,Be=null,qe=null,Ue=new rt(0,0,K,he),Dt=new rt(0,0,K,he),tt=!1,wt=new Rr,dt=!1,ot=!1,Xt=new Ae,Jt=new T,ni=new rt,oi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ot=!1;function qt(){return Q===null?re:1}let N=i;function Ti(w,O){return t.getContext(w,O)}try{let w={alpha:!0,depth:n,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"185"}`),t.addEventListener("webglcontextlost",kt,!1),t.addEventListener("webglcontextrestored",Et,!1),t.addEventListener("webglcontextcreationerror",dn,!1),N===null){let O="webgl2";if(N=Ti(O,w),N===null)throw Ti(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}}catch(w){throw Ne("WebGLRenderer: "+w.message),w}let vt,R,_,z,W,$,ce,de,Z,j,pe,Ie,_e,me,Fe,Oe,$e,F,ue,J,ge,we,ne;function Pe(){vt=new z_(N),vt.init(),ge=new Ab(N,vt),R=new D_(N,vt,e,ge),_=new Mb(N,vt),R.reversedDepthBuffer&&d&&_.buffers.depth.setReversed(!0),B=N.createFramebuffer(),k=N.createFramebuffer(),U=N.createFramebuffer(),z=new H_(N),W=new hb,$=new Tb(N,vt,_,W,R,ge,z),ce=new B_(I),de=new Yg(N),we=new P_(N,de),Z=new V_(N,de,z,we),j=new X_(N,Z,de,we,z),F=new W_(N,R,$),Fe=new L_(W),pe=new cb(I,ce,vt,R,we,Fe),Ie=new Pb(I,W),_e=new db,me=new yb(vt),$e=new R_(I,ce,_,j,p,l),Oe=new wb(I,j,R),ne=new Ib(N,z,R,_),ue=new I_(N,vt,z),J=new G_(N,vt,z),z.programs=pe.programs,I.capabilities=R,I.extensions=vt,I.properties=W,I.renderLists=_e,I.shadowMap=Oe,I.state=_,I.info=z}Pe(),y!==Ci&&(A=new Y_(y,t.width,t.height,o,n,s));let Ee=new gd(I,N);this.xr=Ee,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let w=vt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=vt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(w){w!==void 0&&(re=w,this.setSize(K,he,!1))},this.getSize=function(w){return w.set(K,he)},this.setSize=function(w,O,q=!0){if(Ee.isPresenting){Re("WebGLRenderer: Can't change size while VR device is presenting.");return}K=w,he=O,t.width=Math.floor(w*re),t.height=Math.floor(O*re),q===!0&&(t.style.width=w+"px",t.style.height=O+"px"),A!==null&&A.setSize(t.width,t.height),this.setViewport(0,0,w,O)},this.getDrawingBufferSize=function(w){return w.set(K*re,he*re).floor()},this.setDrawingBufferSize=function(w,O,q){K=w,he=O,re=q,t.width=Math.floor(w*q),t.height=Math.floor(O*q),this.setViewport(0,0,w,O)},this.setEffects=function(w){if(y===Ci){Ne("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let O=0;O<w.length;O++)if(w[O].isOutputPass===!0){Re("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(ye)},this.getViewport=function(w){return w.copy(Ue)},this.setViewport=function(w,O,q,G){w.isVector4?Ue.set(w.x,w.y,w.z,w.w):Ue.set(w,O,q,G),_.viewport(ye.copy(Ue).multiplyScalar(re).round())},this.getScissor=function(w){return w.copy(Dt)},this.setScissor=function(w,O,q,G){w.isVector4?Dt.set(w.x,w.y,w.z,w.w):Dt.set(w,O,q,G),_.scissor(fe.copy(Dt).multiplyScalar(re).round())},this.getScissorTest=function(){return tt},this.setScissorTest=function(w){_.setScissorTest(tt=w)},this.setOpaqueSort=function(w){Be=w},this.setTransparentSort=function(w){qe=w},this.getClearColor=function(w){return w.copy($e.getClearColor())},this.setClearColor=function(){$e.setClearColor(...arguments)},this.getClearAlpha=function(){return $e.getClearAlpha()},this.setClearAlpha=function(){$e.setClearAlpha(...arguments)},this.clear=function(w=!0,O=!0,q=!0){let G=0;if(w){let H=!1;if(Q!==null){let Se=Q.texture.format;H=g.has(Se)}if(H){let Se=Q.texture.type,Te=m.has(Se),be=$e.getClearColor(),Ce=$e.getClearAlpha(),De=be.r,Ze=be.g,it=be.b;Te?(b[0]=De,b[1]=Ze,b[2]=it,b[3]=Ce,N.clearBufferuiv(N.COLOR,0,b)):(S[0]=De,S[1]=Ze,S[2]=it,S[3]=Ce,N.clearBufferiv(N.COLOR,0,S))}else G|=N.COLOR_BUFFER_BIT}O&&(G|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(G|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&N.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),L=w},this.dispose=function(){t.removeEventListener("webglcontextlost",kt,!1),t.removeEventListener("webglcontextrestored",Et,!1),t.removeEventListener("webglcontextcreationerror",dn,!1),$e.dispose(),_e.dispose(),me.dispose(),W.dispose(),ce.dispose(),j.dispose(),we.dispose(),ne.dispose(),pe.dispose(),Ee.dispose(),Ee.removeEventListener("sessionstart",Jd),Ee.removeEventListener("sessionend",jd),Is.stop()};function kt(w){w.preventDefault(),Zu("WebGLRenderer: Context Lost."),P=!0}function Et(){Zu("WebGLRenderer: Context Restored."),P=!1;let w=z.autoReset,O=Oe.enabled,q=Oe.autoUpdate,G=Oe.needsUpdate,H=Oe.type;Pe(),z.autoReset=w,Oe.enabled=O,Oe.autoUpdate=q,Oe.needsUpdate=G,Oe.type=H}function dn(w){Ne("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function fn(w){let O=w.target;O.removeEventListener("dispose",fn),g0(O)}function g0(w){v0(w),W.remove(w)}function v0(w){let O=W.get(w).programs;O!==void 0&&(O.forEach(function(q){pe.releaseProgram(q)}),w.isShaderMaterial&&pe.releaseShaderCache(w))}this.renderBufferDirect=function(w,O,q,G,H,Se){O===null&&(O=oi);let Te=H.isMesh&&H.matrixWorld.determinantAffine()<0,be=x0(w,O,q,G,H);_.setMaterial(G,Te);let Ce=q.index,De=1;if(G.wireframe===!0){if(Ce=Z.getWireframeAttribute(q),Ce===void 0)return;De=2}let Ze=q.drawRange,it=q.attributes.position,Le=Ze.start*De,bt=(Ze.start+Ze.count)*De;Se!==null&&(Le=Math.max(Le,Se.start*De),bt=Math.min(bt,(Se.start+Se.count)*De)),Ce!==null?(Le=Math.max(Le,0),bt=Math.min(bt,Ce.count)):it!=null&&(Le=Math.max(Le,0),bt=Math.min(bt,it.count));let Vt=bt-Le;if(Vt<0||Vt===1/0)return;we.setup(H,G,be,q,Ce);let Bt,Mt=ue;if(Ce!==null&&(Bt=de.get(Ce),Mt=J,Mt.setIndex(Bt)),H.isMesh)G.wireframe===!0?(_.setLineWidth(G.wireframeLinewidth*qt()),Mt.setMode(N.LINES)):Mt.setMode(N.TRIANGLES);else if(H.isLine){let ui=G.linewidth;ui===void 0&&(ui=1),_.setLineWidth(ui*qt()),H.isLineSegments?Mt.setMode(N.LINES):H.isLineLoop?Mt.setMode(N.LINE_LOOP):Mt.setMode(N.LINE_STRIP)}else H.isPoints?Mt.setMode(N.POINTS):H.isSprite&&Mt.setMode(N.TRIANGLES);if(H.isBatchedMesh)if(vt.get("WEBGL_multi_draw"))Mt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let ui=H._multiDrawStarts,Me=H._multiDrawCounts,Fi=H._multiDrawCount,lt=Ce?de.get(Ce).bytesPerElement:1,Gi=W.get(G).currentProgram.getUniforms();for(let pn=0;pn<Fi;pn++)Gi.setValue(N,"_gl_DrawID",pn),Mt.render(ui[pn]/lt,Me[pn])}else if(H.isInstancedMesh)Mt.renderInstances(Le,Vt,H.count);else if(q.isInstancedBufferGeometry){let ui=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Me=Math.min(q.instanceCount,ui);Mt.renderInstances(Le,Vt,Me)}else Mt.render(Le,Vt)};function Kd(w,O,q){w.transparent===!0&&w.side===At&&w.forceSinglePass===!1?(w.side=xi,w.needsUpdate=!0,No(w,O,q),w.side=Gn,w.needsUpdate=!0,No(w,O,q),w.side=At):No(w,O,q)}this.compile=function(w,O,q=null){q===null&&(q=w),M=me.get(q),M.init(O),v.push(M),q.traverseVisible(function(H){H.isLight&&H.layers.test(O.layers)&&(M.pushLight(H),H.castShadow&&M.pushShadow(H))}),w!==q&&w.traverseVisible(function(H){H.isLight&&H.layers.test(O.layers)&&(M.pushLight(H),H.castShadow&&M.pushShadow(H))}),M.setupLights();let G=new Set;return w.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let Se=H.material;if(Se)if(Array.isArray(Se))for(let Te=0;Te<Se.length;Te++){let be=Se[Te];Kd(be,q,H),G.add(be)}else Kd(Se,q,H),G.add(Se)}),M=v.pop(),G},this.compileAsync=function(w,O,q=null){let G=this.compile(w,O,q);return new Promise(H=>{function Se(){if(G.forEach(function(Te){W.get(Te).currentProgram.isReady()&&G.delete(Te)}),G.size===0){H(w);return}setTimeout(Se,10)}vt.get("KHR_parallel_shader_compile")!==null?Se():setTimeout(Se,10)})};let qh=null;function y0(w){qh&&qh(w)}function Jd(){Is.stop()}function jd(){Is.start()}let Is=new sm;Is.setAnimationLoop(y0),typeof self<"u"&&Is.setContext(self),this.setAnimationLoop=function(w){qh=w,Ee.setAnimationLoop(w),w===null?Is.stop():Is.start()},Ee.addEventListener("sessionstart",Jd),Ee.addEventListener("sessionend",jd),this.render=function(w,O){if(O!==void 0&&O.isCamera!==!0){Ne("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;L!==null&&L.renderStart(w,O);let q=Ee.enabled===!0&&Ee.isPresenting===!0,G=A!==null&&(Q===null||q)&&A.begin(I,Q);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),Ee.enabled===!0&&Ee.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(Ee.cameraAutoUpdate===!0&&Ee.updateCamera(O),O=Ee.getCamera()),w.isScene===!0&&w.onBeforeRender(I,w,O,Q),M=me.get(w,v.length),M.init(O),M.state.textureUnits=$.getTextureUnits(),v.push(M),Xt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),wt.setFromProjectionMatrix(Xt,tn,O.reversedDepth),ot=this.localClippingEnabled,dt=Fe.init(this.clippingPlanes,ot),E=_e.get(w,C.length),E.init(),C.push(E),Ee.enabled===!0&&Ee.isPresenting===!0){let Te=I.xr.getDepthSensingMesh();Te!==null&&Yh(Te,O,-1/0,I.sortObjects)}Yh(w,O,0,I.sortObjects),E.finish(),I.sortObjects===!0&&E.sort(Be,qe,O.reversedDepth),Ot=Ee.enabled===!1||Ee.isPresenting===!1||Ee.hasDepthSensing()===!1,Ot&&$e.addToRenderList(E,w),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),dt===!0&&Fe.beginShadows();let H=M.state.shadowsArray;if(Oe.render(H,w,O),dt===!0&&Fe.endShadows(),(G&&A.hasRenderPass())===!1){let Te=E.opaque,be=E.transmissive;if(M.setupLights(),O.isArrayCamera){let Ce=O.cameras;if(be.length>0)for(let De=0,Ze=Ce.length;De<Ze;De++){let it=Ce[De];ef(Te,be,w,it)}Ot&&$e.render(w);for(let De=0,Ze=Ce.length;De<Ze;De++){let it=Ce[De];Qd(E,w,it,it.viewport)}}else be.length>0&&ef(Te,be,w,O),Ot&&$e.render(w),Qd(E,w,O)}Q!==null&&X===0&&($.updateMultisampleRenderTarget(Q),$.updateRenderTargetMipmap(Q)),G&&A.end(I),w.isScene===!0&&w.onAfterRender(I,w,O),we.resetDefaultState(),ie=-1,le=null,v.pop(),v.length>0?(M=v[v.length-1],$.setTextureUnits(M.state.textureUnits),dt===!0&&Fe.setGlobalState(I.clippingPlanes,M.state.camera)):M=null,C.pop(),C.length>0?E=C[C.length-1]:E=null,L!==null&&L.renderEnd()};function Yh(w,O,q,G){if(w.visible===!1)return;if(w.layers.test(O.layers)){if(w.isGroup)q=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(O);else if(w.isLightProbeGrid)M.pushLightProbeGrid(w);else if(w.isLight)M.pushLight(w),w.castShadow&&M.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||wt.intersectsSprite(w)){G&&ni.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Xt);let Te=j.update(w),be=w.material;be.visible&&E.push(w,Te,be,q,ni.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||wt.intersectsObject(w))){let Te=j.update(w),be=w.material;if(G&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),ni.copy(w.boundingSphere.center)):(Te.boundingSphere===null&&Te.computeBoundingSphere(),ni.copy(Te.boundingSphere.center)),ni.applyMatrix4(w.matrixWorld).applyMatrix4(Xt)),Array.isArray(be)){let Ce=Te.groups;for(let De=0,Ze=Ce.length;De<Ze;De++){let it=Ce[De],Le=be[it.materialIndex];Le&&Le.visible&&E.push(w,Te,Le,q,ni.z,it)}}else be.visible&&E.push(w,Te,be,q,ni.z,null)}}let Se=w.children;for(let Te=0,be=Se.length;Te<be;Te++)Yh(Se[Te],O,q,G)}function Qd(w,O,q,G){let{opaque:H,transmissive:Se,transparent:Te}=w;M.setupLightsView(q),dt===!0&&Fe.setGlobalState(I.clippingPlanes,q),G&&_.viewport(ye.copy(G)),H.length>0&&Uo(H,O,q),Se.length>0&&Uo(Se,O,q),Te.length>0&&Uo(Te,O,q),_.buffers.depth.setTest(!0),_.buffers.depth.setMask(!0),_.buffers.color.setMask(!0),_.setPolygonOffset(!1)}function ef(w,O,q,G){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[G.id]===void 0){let Le=vt.has("EXT_color_buffer_half_float")||vt.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[G.id]=new Pt(1,1,{generateMipmaps:!0,type:Le?zt:Ci,minFilter:rn,samples:Math.max(4,R.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ve.workingColorSpace})}let Se=M.state.transmissionRenderTarget[G.id],Te=G.viewport||ye;Se.setSize(Te.z*I.transmissionResolutionScale,Te.w*I.transmissionResolutionScale);let be=I.getRenderTarget(),Ce=I.getActiveCubeFace(),De=I.getActiveMipmapLevel();I.setRenderTarget(Se),I.getClearColor(xt),nt=I.getClearAlpha(),nt<1&&I.setClearColor(16777215,.5),I.clear(),Ot&&$e.render(q);let Ze=I.toneMapping;I.toneMapping=sn;let it=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),M.setupLightsView(G),dt===!0&&Fe.setGlobalState(I.clippingPlanes,G),Uo(w,q,G),$.updateMultisampleRenderTarget(Se),$.updateRenderTargetMipmap(Se),vt.has("WEBGL_multisampled_render_to_texture")===!1){let Le=!1;for(let bt=0,Vt=O.length;bt<Vt;bt++){let Bt=O[bt],{object:Mt,geometry:ui,material:Me,group:Fi}=Bt;if(Me.side===At&&Mt.layers.test(G.layers)){let lt=Me.side;Me.side=xi,Me.needsUpdate=!0,tf(Mt,q,G,ui,Me,Fi),Me.side=lt,Me.needsUpdate=!0,Le=!0}}Le===!0&&($.updateMultisampleRenderTarget(Se),$.updateRenderTargetMipmap(Se))}I.setRenderTarget(be,Ce,De),I.setClearColor(xt,nt),it!==void 0&&(G.viewport=it),I.toneMapping=Ze}function Uo(w,O,q){let G=O.isScene===!0?O.overrideMaterial:null;for(let H=0,Se=w.length;H<Se;H++){let Te=w[H],{object:be,geometry:Ce,group:De}=Te,Ze=Te.material;Ze.allowOverride===!0&&G!==null&&(Ze=G),be.layers.test(q.layers)&&tf(be,O,q,Ce,Ze,De)}}function tf(w,O,q,G,H,Se){w.onBeforeRender(I,O,q,G,H,Se),w.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),H.onBeforeRender(I,O,q,G,w,Se),H.transparent===!0&&H.side===At&&H.forceSinglePass===!1?(H.side=xi,H.needsUpdate=!0,I.renderBufferDirect(q,O,G,H,w,Se),H.side=Gn,H.needsUpdate=!0,I.renderBufferDirect(q,O,G,H,w,Se),H.side=At):I.renderBufferDirect(q,O,G,H,w,Se),w.onAfterRender(I,O,q,G,H,Se)}function No(w,O,q){O.isScene!==!0&&(O=oi);let G=W.get(w),H=M.state.lights,Se=M.state.shadowsArray,Te=H.state.version,be=pe.getParameters(w,H.state,Se,O,q,M.state.lightProbeGridArray),Ce=pe.getProgramCacheKey(be),De=G.programs;G.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?O.environment:null,G.fog=O.fog;let Ze=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;G.envMap=ce.get(w.envMap||G.environment,Ze),G.envMapRotation=G.environment!==null&&w.envMap===null?O.environmentRotation:w.envMapRotation,De===void 0&&(w.addEventListener("dispose",fn),De=new Map,G.programs=De);let it=De.get(Ce);if(it!==void 0){if(G.currentProgram===it&&G.lightsStateVersion===Te)return sf(w,be),it}else be.uniforms=pe.getUniforms(w),L!==null&&w.isNodeMaterial&&L.build(w,q,be),w.onBeforeCompile(be,I),it=pe.acquireProgram(be,Ce),De.set(Ce,it),G.uniforms=be.uniforms;let Le=G.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Le.clippingPlanes=Fe.uniform),sf(w,be),G.needsLights=S0(w),G.lightsStateVersion=Te,G.needsLights&&(Le.ambientLightColor.value=H.state.ambient,Le.lightProbe.value=H.state.probe,Le.directionalLights.value=H.state.directional,Le.directionalLightShadows.value=H.state.directionalShadow,Le.spotLights.value=H.state.spot,Le.spotLightShadows.value=H.state.spotShadow,Le.rectAreaLights.value=H.state.rectArea,Le.ltc_1.value=H.state.rectAreaLTC1,Le.ltc_2.value=H.state.rectAreaLTC2,Le.pointLights.value=H.state.point,Le.pointLightShadows.value=H.state.pointShadow,Le.hemisphereLights.value=H.state.hemi,Le.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Le.spotLightMatrix.value=H.state.spotLightMatrix,Le.spotLightMap.value=H.state.spotLightMap,Le.pointShadowMatrix.value=H.state.pointShadowMatrix),G.lightProbeGrid=M.state.lightProbeGridArray.length>0,G.currentProgram=it,G.uniformsList=null,it}function nf(w){if(w.uniformsList===null){let O=w.currentProgram.getUniforms();w.uniformsList=Hr.seqWithValue(O.seq,w.uniforms)}return w.uniformsList}function sf(w,O){let q=W.get(w);q.outputColorSpace=O.outputColorSpace,q.batching=O.batching,q.batchingColor=O.batchingColor,q.instancing=O.instancing,q.instancingColor=O.instancingColor,q.instancingMorph=O.instancingMorph,q.skinning=O.skinning,q.morphTargets=O.morphTargets,q.morphNormals=O.morphNormals,q.morphColors=O.morphColors,q.morphTargetsCount=O.morphTargetsCount,q.numClippingPlanes=O.numClippingPlanes,q.numIntersection=O.numClipIntersection,q.vertexAlphas=O.vertexAlphas,q.vertexTangents=O.vertexTangents,q.toneMapping=O.toneMapping}function _0(w,O){if(w.length===0)return null;if(w.length===1)return w[0].texture!==null?w[0]:null;x.setFromMatrixPosition(O.matrixWorld);for(let q=0,G=w.length;q<G;q++){let H=w[q];if(H.texture!==null&&H.boundingBox.containsPoint(x))return H}return null}function x0(w,O,q,G,H){O.isScene!==!0&&(O=oi),$.resetTextureUnits();let Se=O.fog,Te=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?O.environment:null,be=Q===null?I.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:Ve.workingColorSpace,Ce=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,De=ce.get(G.envMap||Te,Ce),Ze=G.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,it=!!q.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Le=!!q.morphAttributes.position,bt=!!q.morphAttributes.normal,Vt=!!q.morphAttributes.color,Bt=sn;G.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(Bt=I.toneMapping);let Mt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,ui=Mt!==void 0?Mt.length:0,Me=W.get(G),Fi=M.state.lights;if(dt===!0&&(ot===!0||w!==le)){let Ct=w===le&&G.id===ie;Fe.setState(G,w,Ct)}let lt=!1;G.version===Me.__version?(Me.needsLights&&Me.lightsStateVersion!==Fi.state.version||Me.outputColorSpace!==be||H.isBatchedMesh&&Me.batching===!1||!H.isBatchedMesh&&Me.batching===!0||H.isBatchedMesh&&Me.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Me.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Me.instancing===!1||!H.isInstancedMesh&&Me.instancing===!0||H.isSkinnedMesh&&Me.skinning===!1||!H.isSkinnedMesh&&Me.skinning===!0||H.isInstancedMesh&&Me.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Me.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Me.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Me.instancingMorph===!1&&H.morphTexture!==null||Me.envMap!==De||G.fog===!0&&Me.fog!==Se||Me.numClippingPlanes!==void 0&&(Me.numClippingPlanes!==Fe.numPlanes||Me.numIntersection!==Fe.numIntersection)||Me.vertexAlphas!==Ze||Me.vertexTangents!==it||Me.morphTargets!==Le||Me.morphNormals!==bt||Me.morphColors!==Vt||Me.toneMapping!==Bt||Me.morphTargetsCount!==ui||!!Me.lightProbeGrid!=M.state.lightProbeGridArray.length>0)&&(lt=!0):(lt=!0,Me.__version=G.version);let Gi=Me.currentProgram;lt===!0&&(Gi=No(G,O,H),L&&G.isNodeMaterial&&L.onUpdateProgram(G,Gi,Me));let pn=!1,es=!1,nr=!1,Tt=Gi.getUniforms(),Gt=Me.uniforms;if(_.useProgram(Gi.program)&&(pn=!0,es=!0,nr=!0),G.id!==ie&&(ie=G.id,es=!0),Me.needsLights){let Ct=_0(M.state.lightProbeGridArray,H);Me.lightProbeGrid!==Ct&&(Me.lightProbeGrid=Ct,es=!0)}if(pn||le!==w){_.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),Tt.setValue(N,"projectionMatrix",w.projectionMatrix),Tt.setValue(N,"viewMatrix",w.matrixWorldInverse);let is=Tt.map.cameraPosition;is!==void 0&&is.setValue(N,Jt.setFromMatrixPosition(w.matrixWorld)),R.logarithmicDepthBuffer&&Tt.setValue(N,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&Tt.setValue(N,"isOrthographic",w.isOrthographicCamera===!0),le!==w&&(le=w,es=!0,nr=!0)}if(Me.needsLights&&(Fi.state.directionalShadowMap.length>0&&Tt.setValue(N,"directionalShadowMap",Fi.state.directionalShadowMap,$),Fi.state.spotShadowMap.length>0&&Tt.setValue(N,"spotShadowMap",Fi.state.spotShadowMap,$),Fi.state.pointShadowMap.length>0&&Tt.setValue(N,"pointShadowMap",Fi.state.pointShadowMap,$)),H.isSkinnedMesh){Tt.setOptional(N,H,"bindMatrix"),Tt.setOptional(N,H,"bindMatrixInverse");let Ct=H.skeleton;Ct&&(Ct.boneTexture===null&&Ct.computeBoneTexture(),Tt.setValue(N,"boneTexture",Ct.boneTexture,$))}H.isBatchedMesh&&(Tt.setOptional(N,H,"batchingTexture"),Tt.setValue(N,"batchingTexture",H._matricesTexture,$),Tt.setOptional(N,H,"batchingIdTexture"),Tt.setValue(N,"batchingIdTexture",H._indirectTexture,$),Tt.setOptional(N,H,"batchingColorTexture"),H._colorsTexture!==null&&Tt.setValue(N,"batchingColorTexture",H._colorsTexture,$));let ts=q.morphAttributes;if((ts.position!==void 0||ts.normal!==void 0||ts.color!==void 0)&&F.update(H,q,Gi),(es||Me.receiveShadow!==H.receiveShadow)&&(Me.receiveShadow=H.receiveShadow,Tt.setValue(N,"receiveShadow",H.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&O.environment!==null&&(Gt.envMapIntensity.value=O.environmentIntensity),Gt.dfgLUT!==void 0&&(Gt.dfgLUT.value=Lb()),es){if(Tt.setValue(N,"toneMappingExposure",I.toneMappingExposure),Me.needsLights&&b0(Gt,nr),Se&&G.fog===!0&&Ie.refreshFogUniforms(Gt,Se),Ie.refreshMaterialUniforms(Gt,G,re,he,M.state.transmissionRenderTarget[w.id]),Me.needsLights&&Me.lightProbeGrid){let Ct=Me.lightProbeGrid;Gt.probesSH.value=Ct.texture,Gt.probesMin.value.copy(Ct.boundingBox.min),Gt.probesMax.value.copy(Ct.boundingBox.max),Gt.probesResolution.value.copy(Ct.resolution)}Hr.upload(N,nf(Me),Gt,$)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Hr.upload(N,nf(Me),Gt,$),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&Tt.setValue(N,"center",H.center),Tt.setValue(N,"modelViewMatrix",H.modelViewMatrix),Tt.setValue(N,"normalMatrix",H.normalMatrix),Tt.setValue(N,"modelMatrix",H.matrixWorld),G.uniformsGroups!==void 0){let Ct=G.uniformsGroups;for(let is=0,sr=Ct.length;is<sr;is++){let rf=Ct[is];ne.update(rf,Gi),ne.bind(rf,Gi)}}return Gi}function b0(w,O){w.ambientLightColor.needsUpdate=O,w.lightProbe.needsUpdate=O,w.directionalLights.needsUpdate=O,w.directionalLightShadows.needsUpdate=O,w.pointLights.needsUpdate=O,w.pointLightShadows.needsUpdate=O,w.spotLights.needsUpdate=O,w.spotLightShadows.needsUpdate=O,w.rectAreaLights.needsUpdate=O,w.hemisphereLights.needsUpdate=O}function S0(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return V},this.getActiveMipmapLevel=function(){return X},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(w,O,q){let G=W.get(w);G.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),W.get(w.texture).__webglTexture=O,W.get(w.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:q,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,O){let q=W.get(w);q.__webglFramebuffer=O,q.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(w,O=0,q=0){Q=w,V=O,X=q;let G=null,H=!1,Se=!1;if(w){let be=W.get(w);if(be.__useDefaultFramebuffer!==void 0){_.bindFramebuffer(N.FRAMEBUFFER,be.__webglFramebuffer),ye.copy(w.viewport),fe.copy(w.scissor),ze=w.scissorTest,_.viewport(ye),_.scissor(fe),_.setScissorTest(ze),ie=-1;return}else if(be.__webglFramebuffer===void 0)$.setupRenderTarget(w);else if(be.__hasExternalTextures)$.rebindTextures(w,W.get(w.texture).__webglTexture,W.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Ze=w.depthTexture;if(be.__boundDepthTexture!==Ze){if(Ze!==null&&W.has(Ze)&&(w.width!==Ze.image.width||w.height!==Ze.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");$.setupDepthRenderbuffer(w)}}let Ce=w.texture;(Ce.isData3DTexture||Ce.isDataArrayTexture||Ce.isCompressedArrayTexture)&&(Se=!0);let De=W.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(De[O])?G=De[O][q]:G=De[O],H=!0):w.samples>0&&$.useMultisampledRTT(w)===!1?G=W.get(w).__webglMultisampledFramebuffer:Array.isArray(De)?G=De[q]:G=De,ye.copy(w.viewport),fe.copy(w.scissor),ze=w.scissorTest}else ye.copy(Ue).multiplyScalar(re).floor(),fe.copy(Dt).multiplyScalar(re).floor(),ze=tt;if(q!==0&&(G=B),_.bindFramebuffer(N.FRAMEBUFFER,G)&&_.drawBuffers(w,G),_.viewport(ye),_.scissor(fe),_.setScissorTest(ze),H){let be=W.get(w.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+O,be.__webglTexture,q)}else if(Se){let be=O;for(let Ce=0;Ce<w.textures.length;Ce++){let De=W.get(w.textures[Ce]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+Ce,De.__webglTexture,q,be)}}else if(w!==null&&q!==0){let be=W.get(w.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,be.__webglTexture,q)}ie=-1},this.readRenderTargetPixels=function(w,O,q,G,H,Se,Te,be=0){if(!(w&&w.isWebGLRenderTarget)){Ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=W.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Te!==void 0&&(Ce=Ce[Te]),Ce){_.bindFramebuffer(N.FRAMEBUFFER,Ce);try{let De=w.textures[be],Ze=De.format,it=De.type;if(w.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+be),!R.textureFormatReadable(Ze)){Ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!R.textureTypeReadable(it)){Ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=w.width-G&&q>=0&&q<=w.height-H&&N.readPixels(O,q,G,H,ge.convert(Ze),ge.convert(it),Se)}finally{let De=Q!==null?W.get(Q).__webglFramebuffer:null;_.bindFramebuffer(N.FRAMEBUFFER,De)}}},this.readRenderTargetPixelsAsync=async function(w,O,q,G,H,Se,Te,be=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=W.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Te!==void 0&&(Ce=Ce[Te]),Ce)if(O>=0&&O<=w.width-G&&q>=0&&q<=w.height-H){_.bindFramebuffer(N.FRAMEBUFFER,Ce);let De=w.textures[be],Ze=De.format,it=De.type;if(w.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+be),!R.textureFormatReadable(Ze))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!R.textureTypeReadable(it))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Le=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,Le),N.bufferData(N.PIXEL_PACK_BUFFER,Se.byteLength,N.STREAM_READ),N.readPixels(O,q,G,H,ge.convert(Ze),ge.convert(it),0);let bt=Q!==null?W.get(Q).__webglFramebuffer:null;_.bindFramebuffer(N.FRAMEBUFFER,bt);let Vt=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await Cp(N,Vt,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,Le),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,Se),N.deleteBuffer(Le),N.deleteSync(Vt),Se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,O=null,q=0){let G=Math.pow(2,-q),H=Math.floor(w.image.width*G),Se=Math.floor(w.image.height*G),Te=O!==null?O.x:0,be=O!==null?O.y:0;$.setTexture2D(w,0),N.copyTexSubImage2D(N.TEXTURE_2D,q,0,0,Te,be,H,Se),_.unbindTexture()},this.copyTextureToTexture=function(w,O,q=null,G=null,H=0,Se=0){let Te,be,Ce,De,Ze,it,Le,bt,Vt,Bt=w.isCompressedTexture?w.mipmaps[Se]:w.image;if(q!==null)Te=q.max.x-q.min.x,be=q.max.y-q.min.y,Ce=q.isBox3?q.max.z-q.min.z:1,De=q.min.x,Ze=q.min.y,it=q.isBox3?q.min.z:0;else{let Gt=Math.pow(2,-H);Te=Math.floor(Bt.width*Gt),be=Math.floor(Bt.height*Gt),w.isDataArrayTexture?Ce=Bt.depth:w.isData3DTexture?Ce=Math.floor(Bt.depth*Gt):Ce=1,De=0,Ze=0,it=0}G!==null?(Le=G.x,bt=G.y,Vt=G.z):(Le=0,bt=0,Vt=0);let Mt=ge.convert(O.format),ui=ge.convert(O.type),Me;O.isData3DTexture?($.setTexture3D(O,0),Me=N.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?($.setTexture2DArray(O,0),Me=N.TEXTURE_2D_ARRAY):($.setTexture2D(O,0),Me=N.TEXTURE_2D),_.activeTexture(N.TEXTURE0),_.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,O.flipY),_.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),_.pixelStorei(N.UNPACK_ALIGNMENT,O.unpackAlignment);let Fi=_.getParameter(N.UNPACK_ROW_LENGTH),lt=_.getParameter(N.UNPACK_IMAGE_HEIGHT),Gi=_.getParameter(N.UNPACK_SKIP_PIXELS),pn=_.getParameter(N.UNPACK_SKIP_ROWS),es=_.getParameter(N.UNPACK_SKIP_IMAGES);_.pixelStorei(N.UNPACK_ROW_LENGTH,Bt.width),_.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Bt.height),_.pixelStorei(N.UNPACK_SKIP_PIXELS,De),_.pixelStorei(N.UNPACK_SKIP_ROWS,Ze),_.pixelStorei(N.UNPACK_SKIP_IMAGES,it);let nr=w.isDataArrayTexture||w.isData3DTexture,Tt=O.isDataArrayTexture||O.isData3DTexture;if(w.isDepthTexture){let Gt=W.get(w),ts=W.get(O),Ct=W.get(Gt.__renderTarget),is=W.get(ts.__renderTarget);_.bindFramebuffer(N.READ_FRAMEBUFFER,Ct.__webglFramebuffer),_.bindFramebuffer(N.DRAW_FRAMEBUFFER,is.__webglFramebuffer);for(let sr=0;sr<Ce;sr++)nr&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,W.get(w).__webglTexture,H,it+sr),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,W.get(O).__webglTexture,Se,Vt+sr)),N.blitFramebuffer(De,Ze,Te,be,Le,bt,Te,be,N.DEPTH_BUFFER_BIT,N.NEAREST);_.bindFramebuffer(N.READ_FRAMEBUFFER,null),_.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(H!==0||w.isRenderTargetTexture||W.has(w)){let Gt=W.get(w),ts=W.get(O);_.bindFramebuffer(N.READ_FRAMEBUFFER,k),_.bindFramebuffer(N.DRAW_FRAMEBUFFER,U);for(let Ct=0;Ct<Ce;Ct++)nr?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Gt.__webglTexture,H,it+Ct):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Gt.__webglTexture,H),Tt?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,ts.__webglTexture,Se,Vt+Ct):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,ts.__webglTexture,Se),H!==0?N.blitFramebuffer(De,Ze,Te,be,Le,bt,Te,be,N.COLOR_BUFFER_BIT,N.NEAREST):Tt?N.copyTexSubImage3D(Me,Se,Le,bt,Vt+Ct,De,Ze,Te,be):N.copyTexSubImage2D(Me,Se,Le,bt,De,Ze,Te,be);_.bindFramebuffer(N.READ_FRAMEBUFFER,null),_.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else Tt?w.isDataTexture||w.isData3DTexture?N.texSubImage3D(Me,Se,Le,bt,Vt,Te,be,Ce,Mt,ui,Bt.data):O.isCompressedArrayTexture?N.compressedTexSubImage3D(Me,Se,Le,bt,Vt,Te,be,Ce,Mt,Bt.data):N.texSubImage3D(Me,Se,Le,bt,Vt,Te,be,Ce,Mt,ui,Bt):w.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,Se,Le,bt,Te,be,Mt,ui,Bt.data):w.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,Se,Le,bt,Bt.width,Bt.height,Mt,Bt.data):N.texSubImage2D(N.TEXTURE_2D,Se,Le,bt,Te,be,Mt,ui,Bt);_.pixelStorei(N.UNPACK_ROW_LENGTH,Fi),_.pixelStorei(N.UNPACK_IMAGE_HEIGHT,lt),_.pixelStorei(N.UNPACK_SKIP_PIXELS,Gi),_.pixelStorei(N.UNPACK_SKIP_ROWS,pn),_.pixelStorei(N.UNPACK_SKIP_IMAGES,es),Se===0&&O.generateMipmaps&&N.generateMipmap(Me),_.unbindTexture()},this.initRenderTarget=function(w){W.get(w).__webglFramebuffer===void 0&&$.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?$.setTextureCube(w,0):w.isData3DTexture?$.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?$.setTexture2DArray(w,0):$.setTexture2D(w,0),_.unbindTexture()},this.resetState=function(){V=0,X=0,Q=null,_.reset(),we.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return tn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ve._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ve._getUnpackColorSpace()}};var Bi=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Fb=new xn(-1,1,1,-1,0,1),vd=class extends yt{constructor(){super(),this.setAttribute("position",new at([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new at([0,2,0,0,2,0],2))}},Ub=new vd,As=class{constructor(e){this._mesh=new He(Ub,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Fb)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Kn=class extends Bi{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof We?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Zn.clone(e.uniforms),this.material=new We({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new As(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var um={name:"FXAAShader",uniforms:{tDiffuse:{value:null},resolution:{value:new ve(1/1024,1/512)}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec2 resolution;
		varying vec2 vUv;

		#define EDGE_STEP_COUNT 6
		#define EDGE_GUESS 8.0
		#define EDGE_STEPS 1.0, 1.5, 2.0, 2.0, 2.0, 4.0
		const float edgeSteps[EDGE_STEP_COUNT] = float[EDGE_STEP_COUNT]( EDGE_STEPS );

		float _ContrastThreshold = 0.0312;
		float _RelativeThreshold = 0.063;
		float _SubpixelBlending = 1.0;

		vec4 Sample( sampler2D  tex2D, vec2 uv ) {

			return texture( tex2D, uv );

		}

		float SampleLuminance( sampler2D tex2D, vec2 uv ) {

			return dot( Sample( tex2D, uv ).rgb, vec3( 0.3, 0.59, 0.11 ) );

		}

		float SampleLuminance( sampler2D tex2D, vec2 texSize, vec2 uv, float uOffset, float vOffset ) {

			uv += texSize * vec2(uOffset, vOffset);
			return SampleLuminance(tex2D, uv);

		}

		struct LuminanceData {

			float m, n, e, s, w;
			float ne, nw, se, sw;
			float highest, lowest, contrast;

		};

		LuminanceData SampleLuminanceNeighborhood( sampler2D tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData l;
			l.m = SampleLuminance( tex2D, uv );
			l.n = SampleLuminance( tex2D, texSize, uv,  0.0,  1.0 );
			l.e = SampleLuminance( tex2D, texSize, uv,  1.0,  0.0 );
			l.s = SampleLuminance( tex2D, texSize, uv,  0.0, -1.0 );
			l.w = SampleLuminance( tex2D, texSize, uv, -1.0,  0.0 );

			l.ne = SampleLuminance( tex2D, texSize, uv,  1.0,  1.0 );
			l.nw = SampleLuminance( tex2D, texSize, uv, -1.0,  1.0 );
			l.se = SampleLuminance( tex2D, texSize, uv,  1.0, -1.0 );
			l.sw = SampleLuminance( tex2D, texSize, uv, -1.0, -1.0 );

			l.highest = max( max( max( max( l.n, l.e ), l.s ), l.w ), l.m );
			l.lowest = min( min( min( min( l.n, l.e ), l.s ), l.w ), l.m );
			l.contrast = l.highest - l.lowest;
			return l;

		}

		bool ShouldSkipPixel( LuminanceData l ) {

			float threshold = max( _ContrastThreshold, _RelativeThreshold * l.highest );
			return l.contrast < threshold;

		}

		float DeterminePixelBlendFactor( LuminanceData l ) {

			float f = 2.0 * ( l.n + l.e + l.s + l.w );
			f += l.ne + l.nw + l.se + l.sw;
			f *= 1.0 / 12.0;
			f = abs( f - l.m );
			f = clamp( f / l.contrast, 0.0, 1.0 );

			float blendFactor = smoothstep( 0.0, 1.0, f );
			return blendFactor * blendFactor * _SubpixelBlending;

		}

		struct EdgeData {

			bool isHorizontal;
			float pixelStep;
			float oppositeLuminance, gradient;

		};

		EdgeData DetermineEdge( vec2 texSize, LuminanceData l ) {

			EdgeData e;
			float horizontal =
				abs( l.n + l.s - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.se - 2.0 * l.e ) +
				abs( l.nw + l.sw - 2.0 * l.w );
			float vertical =
				abs( l.e + l.w - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.nw - 2.0 * l.n ) +
				abs( l.se + l.sw - 2.0 * l.s );
			e.isHorizontal = horizontal >= vertical;

			float pLuminance = e.isHorizontal ? l.n : l.e;
			float nLuminance = e.isHorizontal ? l.s : l.w;
			float pGradient = abs( pLuminance - l.m );
			float nGradient = abs( nLuminance - l.m );

			e.pixelStep = e.isHorizontal ? texSize.y : texSize.x;

			if (pGradient < nGradient) {

				e.pixelStep = -e.pixelStep;
				e.oppositeLuminance = nLuminance;
				e.gradient = nGradient;

			} else {

				e.oppositeLuminance = pLuminance;
				e.gradient = pGradient;

			}

			return e;

		}

		float DetermineEdgeBlendFactor( sampler2D  tex2D, vec2 texSize, LuminanceData l, EdgeData e, vec2 uv ) {

			vec2 uvEdge = uv;
			vec2 edgeStep;
			if (e.isHorizontal) {

				uvEdge.y += e.pixelStep * 0.5;
				edgeStep = vec2( texSize.x, 0.0 );

			} else {

				uvEdge.x += e.pixelStep * 0.5;
				edgeStep = vec2( 0.0, texSize.y );

			}

			float edgeLuminance = ( l.m + e.oppositeLuminance ) * 0.5;
			float gradientThreshold = e.gradient * 0.25;

			vec2 puv = uvEdge + edgeStep * edgeSteps[0];
			float pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
			bool pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !pAtEnd; i++ ) {

				puv += edgeStep * edgeSteps[i];
				pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
				pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			}

			if ( !pAtEnd ) {

				puv += edgeStep * EDGE_GUESS;

			}

			vec2 nuv = uvEdge - edgeStep * edgeSteps[0];
			float nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
			bool nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !nAtEnd; i++ ) {

				nuv -= edgeStep * edgeSteps[i];
				nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
				nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			}

			if ( !nAtEnd ) {

				nuv -= edgeStep * EDGE_GUESS;

			}

			float pDistance, nDistance;
			if ( e.isHorizontal ) {

				pDistance = puv.x - uv.x;
				nDistance = uv.x - nuv.x;

			} else {

				pDistance = puv.y - uv.y;
				nDistance = uv.y - nuv.y;

			}

			float shortestDistance;
			bool deltaSign;
			if ( pDistance <= nDistance ) {

				shortestDistance = pDistance;
				deltaSign = pLuminanceDelta >= 0.0;

			} else {

				shortestDistance = nDistance;
				deltaSign = nLuminanceDelta >= 0.0;

			}

			if ( deltaSign == ( l.m - edgeLuminance >= 0.0 ) ) {

				return 0.0;

			}

			return 0.5 - shortestDistance / ( pDistance + nDistance );

		}

		vec4 ApplyFXAA( sampler2D  tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData luminance = SampleLuminanceNeighborhood( tex2D, texSize, uv );
			if ( ShouldSkipPixel( luminance ) ) {

				return Sample( tex2D, uv );

			}

			float pixelBlend = DeterminePixelBlendFactor( luminance );
			EdgeData edge = DetermineEdge( texSize, luminance );
			float edgeBlend = DetermineEdgeBlendFactor( tex2D, texSize, luminance, edge, uv );
			float finalBlend = max( pixelBlend, edgeBlend );

			if (edge.isHorizontal) {

				uv.y += edge.pixelStep * finalBlend;

			} else {

				uv.x += edge.pixelStep * finalBlend;

			}

			return Sample( tex2D, uv );

		}

		void main() {

			gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );

		}`};function dm(r){let e=r.post,t=e.render,i=!0,n;return e.render=function(...s){if(i)return t.apply(e,s);if(!n?.enabled){e.gl.setRenderTarget(null),e.gl.render(r.scene,r.camera);return}let a=e.composer.passes.filter(o=>o.enabled&&o!==e.renderPass&&o!==e.outputPass&&o!==n);for(let o of a)o.enabled=!1;try{e.composer.render()}finally{for(let o of a)o.enabled=!0;e.gl.setRenderTarget(null)}},{setGraphics({postEffects:s,edgeAA:a}){i=s,a==="fxaa"&&!n&&(n=new Kn(um),n.setSize=(o,l)=>n.uniforms.resolution.value.set(1/o,1/l),e.composer.addPass(n)),n&&(n.enabled=a==="fxaa")},dispose(){e.render=t,n&&(e.composer.removePass(n),n.dispose())}}}var D={mode:"casting",global:{timeScale:1,speed:1,lifetime:1,glow:1,shaderIntensity:1,noiseStrength:1,noiseFrequency:1,noiseSpeed:1,turbulence:1,randomness:1,particleCount:1,particleLifetime:1,particleSpeed:1,particleSize:1,emissionRate:1,lightIntensity:1,lightRadius:1,distortion:1,fresnel:1,opacity:1,animationSpeed:1,cameraShake:1,explosionIntensity:1},trail:{width:.55,length:1,opacity:.85,glow:1.4,colorInner:"#eafcff",colorOuter:"#4fb9ff",flowSpeed:1.6,noiseStrength:.55,noiseFrequency:2.6,dissolveSpeed:1.5,taper:.65,softness:.65,height:.07,sparkle:.6},input:{minPointDistance:.22,minPathLength:1.6,maxPoints:220,smoothing:.35,curveTension:.5,samplesPerUnit:3},character:{pose:"idle",blendTime:.9,breathing:1,breathRate:.2,legSpread:1,torsoLean:0,seatClearance:.004,handsOnKnees:!0,handHeight:.095},walk:{jumpSpeed:7,jumpHeight:1.75,jumpMin:.45,jumpMax:1.15,tuck:.62,poseBlend:.45,speed:5,accel:.45,brake:.6,dismountTime:.55,returnHome:!1,hover:.06,seatSink:.34,bob:.035,bobRate:2.3,lean:26,leanRate:2,leanDamping:.004,turnDamping:1e-4,radius:.46,squash:.11,spin:1.6,bands:7,twist:2.4,filamentSharp:.62,turbulence:.5,haze:.5,wobble:.08,fresnel:1.5,opacity:1,glow:1.35,colorInner:"#f2fdff",colorOuter:"#5cc8ee",dustRate:240,dustSize:.18,dustLifetime:.85,lightIntensity:6,lightRadius:7,lightColor:"#bfe8ff",landShake:.35},camera:{distance:11.5,minDistance:3.5,maxDistance:30,zoomSpeed:1,zoomDamping:.002,minPolar:.35,maxPolar:1.32,fov:46,targetHeight:1.35,damping:.06,autoFrame:.35},environment:{sunIntensity:3,sunColor:"#fff2dd",sunAzimuth:2.95,sunElevation:.6,ambientIntensity:.12,ambientColor:"#8ea8d8",hemiIntensity:.34,hemiSkyColor:"#bdd7ff",hemiGroundColor:"#3a4552",rimIntensity:.9,rimColor:"#9ec2ff",rimAzimuth:5.45,rimElevation:.35,envIntensity:.3,backgroundColor:"#14181d",fogColor:"#14181d",fogNear:10,fogFar:38,shadowBias:-8e-4,shadowRadius:2.2,floorColor:"#1a1f26",floorTint:"#242a33",floorRoughness:.88,floorSheen:.3,floorPool:.8,dustAmount:.85,contactShadow:.55},post:{enabled:!0,exposure:1.05,bloomStrength:.7,bloomRadius:.72,bloomThreshold:.72,vignette:.52,chromaticAberration:.4,contrast:1.12,saturation:1.08,temperature:.02,lift:-.008,gain:1,grain:.045,flashStrength:1},fire:{speed:11.5,lifetime:2.6,flightHeight:1,flightArc:.29,flameWidth:.22,headSize:1.89,flameHeight:1.84,wakeSpread:.19,bulge:.18,bulgeScale:.34,vortex:.16,ringFrequency:0,ringSpeed:4.7,flameCurl:.45,flameTurbulence:3.2,flameWarp:.2,tongueStretch:1.38,streamStretch:1.31,lick:3.1,wisps:.81,shred:1.57,detailOctaves:5,flameSpeed:4.06,buoyancy:3.09,detachment:.9,wakeRise:0,volumeDensity:2.09,soot:1.42,coreClarity:.54,volumeSteps:35,streamLength:10,flicker:.96,glow:3.06,opacity:.96,fresnel:1.1,noiseStrength:1.55,noiseFrequency:4.16,noiseSpeed:1.5,softness:.42,tempCore:1980,tempEdge:1590,emissionCurve:4.5,heatFocus:.57,heatFalloff:1.86,heatFollow:.23,tailHeat:.28,paletteBlend:0,scatter:1.61,scatterFalloff:3.4,colorCore:"#fff6d8",colorMid:"#ffb02e",colorEdge:"#ff3d10",colorSmoke:"#181616",emberCount:1.24,emberRate:210,emberSize:.075,emberSpeed:4.55,emberLifetime:2.75,smokeDensity:1.05,smokeSpeed:1.28,smokeSize:.76,smokeLifetime:4.75,sparkRate:200,sparkSpeed:7,heatDistortion:0,distortionRadius:1.6,lightIntensity:13,lightRadius:12,lightColor:"#ff7a26",explosionSize:3,explosionBrightness:2.2,explosionShake:1,explosionFlash:.55},water:{speed:7.5,lifetime:3,height:1,surge:.2,surgeLength:1.82,surgeSpeed:4.17,wakeSag:.35,radius:.1,headSize:1.9,crest:1.5,streamLength:12,waveAmplitude:.26,waveFrequency:1.8,chop:.6,flowSpeed:1.9,noiseFrequency:3.2,swirl:.9,detail:.35,streamStretch:3.4,crestSharpness:.1,volumeSteps:32,transparency:.68,depthDensity:.2,fresnel:2.65,envIntensity:1,skyReflection:3,specular:1.6,translucency:2.5,foam:2.5,foamSharpness:2.5,shred:.8,shredDepth:.02,refraction:.1,glow:.8,opacity:1,colorDeep:"#052a45",colorShallow:"#2ec4d6",colorFoam:"#eaf9ff",dropletRate:320,dropletSize:.075,dropletSpeed:3.1,dropletLifetime:1.5,sprayRate:190,spraySpeed:5.4,foamRate:75,foamSize:.16,foamLifetime:1.3,mistDensity:.2,mistSize:.9,mistLifetime:1.8,wakeRate:2,lightIntensity:14,lightRadius:10,lightColor:"#3aa8ff",splashSize:2.2,splashIntensity:.6,crownJets:18,rippleSize:6,rippleSpeed:1,foamSpread:5,foamLingering:3.4,explosionShake:.6,explosionFlash:.12},earth:{speed:6,lifetime:3.2,crustWidth:.5,crustDensity:1.12,plateSize:1.38,plateThickness:.49,paintTime:.03,crackDelay:.84,crackSharpness:.61,plateTilt:.97,plateLift:.44,plateSpread:.19,rockCount:1.15,rockSpacing:1.74,rockSize:.45,rockRandomness:.74,riseHeight:1.68,riseSpeed:4.95,sinkDelay:.48,tumble:1,colorRock:"#6b5744",colorRockDark:"#3a2e24",colorMoss:"#4f6b33",crackWidth:.78,crackDepth:.85,groundDisplacement:.31,dustAmount:.49,dustLifetime:1.3,dustSize:1.58,debrisRate:111,debrisVelocity:9,debrisSize:.03,debrisLifetime:1.6,pebbleRate:40,lightIntensity:8,lightRadius:7,lightColor:"#ffa855",glow:1.38,towerHeight:6.2,towerWidth:.73,towerRiseTime:1.21,towerHold:2.4,towerRocks:16,towerRockRadius:2,shakeIntensity:1.5,shakeDuration:1.38,explosionFlash:.15},wind:{speed:14,lifetime:2.4,ribbonCount:3,ribbonWidth:2.1,ribbonOpacity:.91,ribbonLength:24,spiralRadius:1.05,sheetTwist:1.5,rotationSpeed:5.5,vortexStrength:1.6,swirlSpeed:2.2,filamentCount:28,filamentSharpness:.56,turbulence:.8,haze:.22,noiseStrength:.71,noiseFrequency:.9,distortion:.08,fresnel:1.36,opacity:.6,glow:.95,colorInner:"#f4fcff",colorOuter:"#b6d8ea",leafCount:52,leafSize:.07,leafSpin:4.7,leafLifetime:2.5,dustAmount:2.14,dustSize:.06,dustRate:190,lightIntensity:6,lightRadius:8,lightColor:"#bfe8ff",tornadoHeight:8.3,tornadoRadius:2.2,tornadoDuration:1.6,tornadoNeck:.2,tornadoShells:3,tornadoRoughness:.17,tornadoLean:.55,burstIntensity:1.5,explosionShake:.42,explosionFlash:.2}},bi=["fire","water","earth","wind"],An=["casting","walk"],qr={casting:{label:"Cast",glyph:"\u2726",hint:"Casting mode",blurb:"Draw a path. Release to cast."},walk:{label:"Walk",glyph:"\u25CE",hint:"Walk mode",blurb:"Draw a path. Release to ride it."}},xo={fire:{label:"Fire",accent:"#ff6a1a",glyph:"\u{1F702}",hint:"Firebending"},water:{label:"Water",accent:"#31b6ff",glyph:"\u{1F704}",hint:"Waterbending"},earth:{label:"Earth",accent:"#b98a4d",glyph:"\u{1F703}",hint:"Earthbending"},wind:{label:"Air",accent:"#c9f0ff",glyph:"\u{1F701}",hint:"Airbending"}},fm=structuredClone(D);function bo(r,e=D){for(let t of Object.keys(r)){let i=r[t];i&&typeof i=="object"&&!Array.isArray(i)?e[t]&&typeof e[t]=="object"&&bo(i,e[t]):t in e&&(e[t]=i)}return e}function yd(){return structuredClone(D)}var Oc=class{constructor(e){this.gl=new Fc({canvas:e,antialias:!0,powerPreference:"high-performance",stencil:!1,alpha:!1}),this.gl.setPixelRatio(this.targetPixelRatio()),this.gl.setSize(window.innerWidth,window.innerHeight,!1),this.gl.shadowMap.enabled=!0,this.gl.shadowMap.type=zl,this.gl.shadowMap.autoUpdate=!1,this.gl.toneMapping=Qs,this.gl.toneMappingExposure=D.post.exposure,this.gl.outputColorSpace=pt,this.gl.info.autoReset=!1,this._onResize=null}targetPixelRatio(){return Math.min(window.devicePixelRatio||1,1.75)}get domElement(){return this.gl.domElement}get size(){return this.gl.getSize({width:0,height:0})}onResize(e){this._onResize=e,window.addEventListener("resize",this.handleResize,{passive:!0})}handleResize=()=>{let e=window.innerWidth,t=window.innerHeight;this.gl.setPixelRatio(this.targetPixelRatio()),this.gl.setSize(e,t,!1),this._onResize?.(e,t,this.gl.getPixelRatio())};syncSettings(){this.gl.toneMappingExposure=D.post.exposure}dispose(){window.removeEventListener("resize",this.handleResize),this.gl.dispose()}};var kc=class{constructor(e=1/20){this.maxDelta=e,this.elapsed=0,this.delta=0,this._last=performance.now()/1e3}tick(){let e=performance.now()/1e3;return this.delta=Math.min(e-this._last,this.maxDelta),this._last=e,this.elapsed+=this.delta,this.delta}reset(){this._last=performance.now()/1e3,this.delta=0}};var pm={type:"change"},xd={type:"start"},gm={type:"end"},Bc=new _n,mm=new Ai,Nb=Math.cos(70*je.DEG2RAD),ei=new T,Ri=2*Math.PI,St={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},_d=1e-6,zc=class extends ja{constructor(e,t=null){super(e,t),this.state=St.NONE,this.target=new T,this.cursor=new T,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:bn.ROTATE,MIDDLE:bn.DOLLY,RIGHT:bn.PAN},this.touches={ONE:Sn.ROTATE,TWO:Sn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new T,this._lastQuaternion=new st,this._lastTargetPosition=new T,this._quat=new st().setFromUnitVectors(e.up,new T(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Or,this._sphericalDelta=new Or,this._scale=1,this._panOffset=new T,this._rotateStart=new ve,this._rotateEnd=new ve,this._rotateDelta=new ve,this._panStart=new ve,this._panEnd=new ve,this._panDelta=new ve,this._dollyStart=new ve,this._dollyEnd=new ve,this._dollyDelta=new ve,this._dollyDirection=new T,this._mouse=new ve,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=kb.bind(this),this._onPointerDown=Ob.bind(this),this._onPointerUp=Bb.bind(this),this._onContextMenu=qb.bind(this),this._onMouseWheel=Gb.bind(this),this._onKeyDown=Hb.bind(this),this._onTouchStart=Wb.bind(this),this._onTouchMove=Xb.bind(this),this._onMouseDown=zb.bind(this),this._onMouseMove=Vb.bind(this),this._interceptControlDown=Yb.bind(this),this._interceptControlUp=$b.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction=""}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(pm),this.update(),this.state=St.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;ei.copy(t).sub(this.target),ei.applyQuaternion(this._quat),this._spherical.setFromVector3(ei),this.autoRotate&&this.state===St.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,n=this.maxAzimuthAngle;isFinite(i)&&isFinite(n)&&(i<-Math.PI?i+=Ri:i>Math.PI&&(i-=Ri),n<-Math.PI?n+=Ri:n>Math.PI&&(n-=Ri),i<=n?this._spherical.theta=Math.max(i,Math.min(n,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+n)/2?Math.max(i,this._spherical.theta):Math.min(n,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let s=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),s=a!=this._spherical.radius}if(ei.setFromSpherical(this._spherical),ei.applyQuaternion(this._quatInverse),t.copy(this.target).add(ei),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=ei.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),s=!!l}else if(this.object.isOrthographicCamera){let o=new T(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),s=l!==this.object.zoom;let c=new T(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=ei.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Bc.origin.copy(this.object.position),Bc.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Bc.direction))<Nb?this.object.lookAt(this.target):(mm.setFromNormalAndCoplanarPoint(this.object.up,this.target),Bc.intersectPlane(mm,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),s=!0)}return this._scale=1,this._performCursorZoom=!1,s||this._lastPosition.distanceToSquared(this.object.position)>_d||8*(1-this._lastQuaternion.dot(this.object.quaternion))>_d||this._lastTargetPosition.distanceToSquared(this.target)>_d?(this.dispatchEvent(pm),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Ri/60*this.autoRotateSpeed*e:Ri/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){ei.setFromMatrixColumn(t,0),ei.multiplyScalar(-e),this._panOffset.add(ei)}_panUp(e,t){this.screenSpacePanning===!0?ei.setFromMatrixColumn(t,1):(ei.setFromMatrixColumn(t,0),ei.crossVectors(this.object.up,ei)),ei.multiplyScalar(e),this._panOffset.add(ei)}_pan(e,t){let i=this.domElement;if(this.object.isPerspectiveCamera){let n=this.object.position;ei.copy(n).sub(this.target);let s=ei.length();s*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*s/i.clientHeight,this.object.matrix),this._panUp(2*t*s/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),n=e-i.left,s=t-i.top,a=i.width,o=i.height;this._mouse.x=n/a*2-1,this._mouse.y=-(s/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Ri*this._rotateDelta.x/t.clientHeight),this._rotateUp(Ri*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Ri*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Ri*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Ri*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Ri*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),n=.5*(e.pageY+t.y);this._rotateStart.set(i,n)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),n=.5*(e.pageY+t.y);this._panStart.set(i,n)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,n=e.pageY-t.y,s=Math.sqrt(i*i+n*n);this._dollyStart.set(0,s)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let i=this._getSecondPointerPosition(e),n=.5*(e.pageX+i.x),s=.5*(e.pageY+i.y);this._rotateEnd.set(n,s)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Ri*this._rotateDelta.x/t.clientHeight),this._rotateUp(Ri*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),n=.5*(e.pageY+t.y);this._panEnd.set(i,n)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,n=e.pageY-t.y,s=Math.sqrt(i*i+n*n);this._dollyEnd.set(0,s),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new ve,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,i={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function Ob(r){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(r.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(r)&&(this._addPointer(r),r.pointerType==="touch"?this._onTouchStart(r):this._onMouseDown(r),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function kb(r){this.enabled!==!1&&(r.pointerType==="touch"?this._onTouchMove(r):this._onMouseMove(r))}function Bb(r){switch(this._removePointer(r),this._pointers.length){case 0:this.domElement.releasePointerCapture(r.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(gm),this.state=St.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function zb(r){let e;switch(r.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case bn.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(r),this.state=St.DOLLY;break;case bn.ROTATE:if(r.ctrlKey||r.metaKey||r.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(r),this.state=St.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(r),this.state=St.ROTATE}break;case bn.PAN:if(r.ctrlKey||r.metaKey||r.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(r),this.state=St.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(r),this.state=St.PAN}break;default:this.state=St.NONE}this.state!==St.NONE&&this.dispatchEvent(xd)}function Vb(r){switch(this.state){case St.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(r);break;case St.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(r);break;case St.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(r);break}}function Gb(r){this.enabled===!1||this.enableZoom===!1||this.state!==St.NONE||(r.preventDefault(),this.dispatchEvent(xd),this._handleMouseWheel(this._customWheelEvent(r)),this.dispatchEvent(gm))}function Hb(r){this.enabled!==!1&&this._handleKeyDown(r)}function Wb(r){switch(this._trackPointer(r),this._pointers.length){case 1:switch(this.touches.ONE){case Sn.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(r),this.state=St.TOUCH_ROTATE;break;case Sn.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(r),this.state=St.TOUCH_PAN;break;default:this.state=St.NONE}break;case 2:switch(this.touches.TWO){case Sn.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(r),this.state=St.TOUCH_DOLLY_PAN;break;case Sn.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(r),this.state=St.TOUCH_DOLLY_ROTATE;break;default:this.state=St.NONE}break;default:this.state=St.NONE}this.state!==St.NONE&&this.dispatchEvent(xd)}function Xb(r){switch(this._trackPointer(r),this.state){case St.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(r),this.update();break;case St.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(r),this.update();break;case St.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(r),this.update();break;case St.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(r),this.update();break;default:this.state=St.NONE}}function qb(r){this.enabled!==!1&&r.preventDefault()}function Yb(r){r.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function $b(r){r.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Yr=(r,e,t)=>r<e?e:r>t?t:r,ke=r=>Yr(r,0,1),$i=(r,e,t)=>r+(e-r)*t;var Jn=(r,e,t)=>{let i=ke((t-r)/(e-r||1e-6));return i*i*(3-2*i)},Si=(r,e,t,i)=>$i(e,r,Math.pow(t,i)),et=(r,e)=>r+Math.random()*(e-r),vm=()=>Math.random()<.5?-1:1;function So(r){let e=Math.sin(r*127.1)*43758.5453123;return e-Math.floor(e)}var Lt={linear:r=>r,inQuad:r=>r*r,outQuad:r=>r*(2-r),inOutQuad:r=>r<.5?2*r*r:-1+(4-2*r)*r,inCubic:r=>r*r*r,outCubic:r=>1-Math.pow(1-r,3),inOutCubic:r=>r<.5?4*r*r*r:1-Math.pow(-2*r+2,3)/2,outQuint:r=>1-Math.pow(1-r,5),outExpo:r=>r>=1?1:1-Math.pow(2,-10*r),outBack:r=>1+2.70158*Math.pow(r-1,3)+1.70158*Math.pow(r-1,2),outElastic:r=>{if(r===0||r===1)return r;let e=2*Math.PI/3;return Math.pow(2,-10*r)*Math.sin((r*10-.75)*e)+1},pop:r=>Math.sin(Math.min(1,r)*Math.PI)**.6};var Ye=Object.freeze({WORLD:0,VFX:1,DISTORTION:2,CONTACT:3});var Vc=new T,$r=new T,Gc=class{constructor(e){this.camera=new $t(D.camera.fov,window.innerWidth/window.innerHeight,.1,400),this.camera.position.set(-6.5,6,9.5),this.camera.layers.enable(Ye.VFX),this.controls=new zc(this.camera,e),this.controls.enableDamping=!0,this.controls.dampingFactor=.075,this.controls.enablePan=!1,this.controls.enableZoom=!1,this.controls.minPolarAngle=D.camera.minPolar,this.controls.maxPolarAngle=D.camera.maxPolar,this.controls.rotateSpeed=.65,this.controls.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:bn.ROTATE},this.controls.touches={ONE:null,TWO:Sn.DOLLY_ROTATE},this.anchor=new T(0,0,0),this.focus=new T(0,0,0),this.focusWeight=0,this.shakeOffset=new T,this.shakeRoll=0,this.controls.target.set(0,D.camera.targetHeight,0),this.controls.update(),this.distance=D.camera.distance,this.domElement=e,this._onWheel=this._onWheel.bind(this),e.addEventListener("wheel",this._onWheel,{passive:!1})}_onWheel(e){e.preventDefault();let t=D.camera,i=e.deltaMode===1?16:e.deltaMode===2?100:1,n=e.deltaY*i/100;t.distance=Yr(t.distance*Math.exp(n*.12*t.zoomSpeed),t.minDistance,t.maxDistance)}setAnchor(e,t,i){this.anchor.set(e,t,i)}lookAt(e,t=1){this.focus.copy(e),this.focusWeight=Math.max(this.focusWeight,t)}update(e){let t=D.camera;this.camera.fov!==t.fov&&(this.camera.fov=t.fov,this.camera.updateProjectionMatrix()),this.controls.minPolarAngle=t.minPolar,this.controls.maxPolarAngle=t.maxPolar;let i=je.clamp(this.focusWeight*t.autoFrame,0,.85);$r.copy(this.anchor),$r.y+=t.targetHeight,$r.lerp(this.focus,i),this.controls.target.set(Si(this.controls.target.x,$r.x,t.damping,e),Si(this.controls.target.y,$r.y,t.damping,e),Si(this.controls.target.z,$r.z,t.damping,e)),this.focusWeight=Si(this.focusWeight,0,.08,e),this.controls.update(),this.distance=Si(this.distance,t.distance,t.zoomDamping,e),Vc.copy(this.camera.position).sub(this.controls.target);let n=Vc.length()||1;Vc.multiplyScalar(1/n),this.camera.position.copy(this.controls.target).addScaledVector(Vc,this.distance),this.shakeOffset.lengthSq()>0&&(this.camera.position.add(this.shakeOffset),this.camera.rotateZ(this.shakeRoll))}resize(e,t){this.camera.aspect=e/t,this.camera.updateProjectionMatrix()}dispose(){this.domElement.removeEventListener("wheel",this._onWheel),this.controls.dispose()}};var Xe={uTime:{value:0},uDelta:{value:0},uResolution:{value:new ve(1,1)},uSceneDepth:{value:null},uCameraNear:{value:.1},uCameraFar:{value:400},uEnvMap:{value:null},uShaderIntensity:{value:1},uGlobalGlow:{value:1}};function ti(r={}){return{uTime:Xe.uTime,uResolution:Xe.uResolution,uSceneDepth:Xe.uSceneDepth,uCameraNear:Xe.uCameraNear,uCameraFar:Xe.uCameraFar,uShaderIntensity:Xe.uShaderIntensity,uGlobalGlow:Xe.uGlobalGlow,...r}}var ym=new Map;function se(r){let e=ym.get(r);return e||(e=new Y(r),ym.set(r,e)),e}function _m(r,e){let t=r.onBeforeCompile;return r.onBeforeCompile=function(i,n){t&&t.call(this,i,n),e.call(this,i,n)},r}var xm=new T,Hc=26,Wc=class{constructor(e,t){this.renderer=e,this.camera=t,this.scene=new Ma,this._bgColor=se(D.environment.backgroundColor).clone(),this.scene.background=this._bgColor,this.scene.fog=new wa(se(D.environment.fogColor).clone(),D.environment.fogNear,D.environment.fogFar),this.ambient=new js(se(D.environment.ambientColor).clone(),D.environment.ambientIntensity),this.hemi=new Ha(se(D.environment.hemiSkyColor).clone(),se(D.environment.hemiGroundColor).clone(),D.environment.hemiIntensity),this.sun=new _s(se(D.environment.sunColor).clone(),D.environment.sunIntensity),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(4096,4096),this.sun.shadow.bias=D.environment.shadowBias,this.sun.shadow.normalBias=.035,this.sun.shadow.radius=D.environment.shadowRadius;let i=this.sun.shadow.camera;i.left=-Hc,i.right=Hc,i.top=Hc,i.bottom=-Hc,i.near=.5,i.far=140,i.updateProjectionMatrix(),this.sunTarget=new mt,this.rim=new _s(se(D.environment.rimColor).clone(),D.environment.rimIntensity),this.rimTarget=new mt,this.rim.target=this.rimTarget,this.scene.add(this.ambient,this.hemi,this.sun,this.sunTarget,this.rim,this.rimTarget),this.sun.target=this.sunTarget,this.focus=new T,this._envMap=null,this._pmrem=null,this._rimDir=new T}async loadEnvironment(e){this._pmrem=new Wr(this.renderer.gl),this._pmrem.compileEquirectangularShader(),e.mapping=bs;let t=this._pmrem.fromEquirectangular(e);this._envMap=t.texture,this.scene.environment=this._envMap,this.scene.environmentIntensity=D.environment.envIntensity,this.equirect=e,this._pmrem.dispose(),this._pmrem=null}registerShadowCaster(e){return e}registerShadowCasterWithPatch(e,t){return _m(e,t),e}setFocus(e,t){this.focus.set(e,0,t)}_computeLightDirection(e,t,i){let n=Math.cos(i);return e.set(-Math.cos(t)*n,-Math.sin(i),-Math.sin(t)*n),e.normalize()}update(){let e=D.environment;this._computeLightDirection(xm,e.sunAzimuth,e.sunElevation),this.sunTarget.position.copy(this.focus),this.sun.position.copy(this.focus).addScaledVector(xm,-70),this.sun.intensity=e.sunIntensity,this.sun.color.copy(se(e.sunColor)),this.sun.shadow.radius=e.shadowRadius,this.sun.shadow.bias=e.shadowBias,this._computeLightDirection(this._rimDir,e.rimAzimuth,e.rimElevation),this.rimTarget.position.copy(this.focus),this.rim.position.copy(this.focus).addScaledVector(this._rimDir,-40),this.rim.intensity=e.rimIntensity,this.rim.color.copy(se(e.rimColor)),this.ambient.intensity=e.ambientIntensity,this.ambient.color.copy(se(e.ambientColor)),this.hemi.intensity=e.hemiIntensity,this.hemi.color.copy(se(e.hemiSkyColor)),this.hemi.groundColor.copy(se(e.hemiGroundColor)),this.scene.environmentIntensity=e.envIntensity,this._bgColor.copy(se(e.backgroundColor));let t=this.scene.fog;t.color.copy(se(e.fogColor)),t.near=e.fogNear,t.far=e.fogFar}dispose(){this._envMap?.dispose(),this.equirect?.dispose(),this.sun.shadow.dispose()}};var _t=`
#ifndef NOISE_LIB_INCLUDED
#define NOISE_LIB_INCLUDED

vec3 mod289v3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289v4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute289(vec4 x) { return mod289v4(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

vec2 hash21(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

vec3 hash31(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

/* ---- Ashima / Stefan Gustavson simplex noise ---- */
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289v3(i);
  vec4 p = permute289(permute289(permute289(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

/** snoise remapped to 0..1 */
float snoise01(vec3 p) { return snoise(p) * 0.5 + 0.5; }

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * snoise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

float fbm4(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * snoise(p);
    p = p * 2.03 + vec3(17.3, 5.1, 9.7);
    a *= 0.5;
  }
  return v;
}

/** Ridged multifractal \u2014 sharp filaments, ideal for flames and cracks. */
float ridged(vec3 p, int unusedOctaves) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * (1.0 - abs(snoise(p)));
    p *= 2.06;
    a *= 0.5;
  }
  return v;
}

/** Divergence-free curl noise \u2014 used to swirl particles and flames. */
vec3 curlNoise(vec3 p) {
  const float e = 0.12;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);

  float x0 = snoise(p - dx), x1 = snoise(p + dx);
  float y0 = snoise(p - dy), y1 = snoise(p + dy);
  float z0 = snoise(p - dz), z1 = snoise(p + dz);

  vec3 pb = p + vec3(31.416, 47.853, 12.793);
  float bx0 = snoise(pb - dx), bx1 = snoise(pb + dx);
  float by0 = snoise(pb - dy), by1 = snoise(pb + dy);
  float bz0 = snoise(pb - dz), bz1 = snoise(pb + dz);

  float inv = 1.0 / (2.0 * e);
  vec3 grad1 = vec3(x1 - x0, y1 - y0, z1 - z0) * inv;
  vec3 grad2 = vec3(bx1 - bx0, by1 - by0, bz1 - bz0) * inv;
  return normalize(cross(grad1, grad2) + 1e-5);
}

/** Cheap 2D voronoi. Returns x = distance to closest cell, y = cell id hash. */
vec2 voronoi2(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float minDist = 8.0;
  float id = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash21(dot(n + g, vec2(7.13, 113.17)));
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < minDist) { minDist = d; id = hash11(dot(n + g, vec2(31.7, 57.1))); }
    }
  }
  return vec2(sqrt(minDist), id);
}

mat2 rot2(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

#endif
`;var Xc=class{constructor(e){this.environment=e,this.material=new Xn({color:16777215,roughness:D.environment.floorRoughness,metalness:0,dithering:!0}),this.uniforms={uFloorColor:{value:se(D.environment.floorColor).clone()},uFloorTint:{value:se(D.environment.floorTint).clone()},uSheen:{value:D.environment.floorSheen},uPool:{value:D.environment.floorPool},uTime:{value:0}},e.registerShadowCasterWithPatch(this.material,t=>{t.uniforms.uFloorColor=this.uniforms.uFloorColor,t.uniforms.uFloorTint=this.uniforms.uFloorTint,t.uniforms.uSheen=this.uniforms.uSheen,t.uniforms.uPool=this.uniforms.uPool,t.uniforms.uTime=this.uniforms.uTime,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGroundWorld;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vGroundWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
           varying vec3 vGroundWorld;
           uniform vec3 uFloorColor;
           uniform vec3 uFloorTint;
           uniform float uSheen;
           uniform float uPool;
           uniform float uTime;
           ${_t}`).replace("#include <map_fragment>",`#include <map_fragment>
           {
             vec3 wp = vGroundWorld;

             // Broad, deliberately smooth variation \u2014 dark stone with a warmer
             // wash drifting through it. Anything higher frequency than this
             // reads as gravel and fights the clean stage look.
             float macro = fbm3(wp * 0.018);
             float tintMask = smoothstep(-0.5, 0.6, macro);
             vec3 base = mix(uFloorColor, uFloorTint, tintMask * 0.5);

             // Faint patina. Both terms are multiplicative and low frequency on
             // purpose: an additive or fine-grained term is a small number in
             // absolute terms but a *large* fraction of a floor this dark, and
             // it immediately reads as gravel.
             base *= 1.0 + fbm3(wp * 0.09 + 11.0) * 0.05;
             base *= 1.0 + (snoise01(wp * 0.7) - 0.5) * 0.06;

             // Radial light pool: the stage centre stays readable and the floor
             // sinks toward the backdrop long before the plane's edge.
             float dist = length(wp.xz);
             float pool = mix(1.0, smoothstep(40.0, 5.0, dist), clamp(uPool, 0.0, 1.0));
             base *= mix(0.18, 1.0, pool);

             diffuseColor.rgb *= base;
           }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
           {
             // Break the sheen up: broad patches of smoother stone catch the key
             // light and the elemental glows, the rest stays matte.
             float polish = smoothstep(0.3, 0.85, fbm3(vGroundWorld * 0.06 + 3.0) * 0.5 + 0.5);
             roughnessFactor *= mix(1.0, 0.45, polish * clamp(uSheen, 0.0, 1.0));
           }`)}),this.mesh=new He(new nn(400,400,1,1),this.material),this.mesh.rotation.x=-Math.PI/2,this.mesh.receiveShadow=!0,this.mesh.castShadow=!1,this.mesh.name="Ground",this.mesh.layers.set(Ye.WORLD),this.mesh.matrixAutoUpdate=!1,this.mesh.updateMatrix(),this.group=this.mesh}update(e){let t=D.environment;this.uniforms.uTime.value=e,this.uniforms.uFloorColor.value.copy(se(t.floorColor)),this.uniforms.uFloorTint.value.copy(se(t.floorTint)),this.uniforms.uSheen.value=t.floorSheen,this.uniforms.uPool.value=t.floorPool,this.material.roughness=t.floorRoughness}dispose(){this.mesh.geometry.dispose(),this.material.dispose()}};var bd=2600,qc=new T(46,14,46),Yc=class{constructor(){let e=new yt,t=new Float32Array(bd*3),i=new Float32Array(bd);for(let n=0;n<bd;n++)t[n*3+0]=(Math.random()-.5)*qc.x,t[n*3+1]=Math.random()*qc.y,t[n*3+2]=(Math.random()-.5)*qc.z,i[n]=Math.random();e.setAttribute("position",new ct(t,3)),e.setAttribute("aSeed",new ct(i,1)),e.boundingSphere=null,this.material=new We({transparent:!0,depthWrite:!1,blending:Kt,fog:!1,uniforms:{uTime:{value:0},uAmount:{value:1},uSize:{value:20},uPixelRatio:{value:1},uVolume:{value:qc.clone()}},vertexShader:`
        uniform float uTime;
        uniform float uSize;
        uniform float uPixelRatio;
        uniform vec3 uVolume;
        attribute float aSeed;
        varying float vAlpha;
        varying float vSeed;
        ${_t}

        void main() {
          vSeed = aSeed;
          vec3 p = position;

          // Slow buoyant drift with a curl-noise wobble.
          float t = uTime * (0.05 + aSeed * 0.06);
          p.y += mod(uTime * (0.12 + aSeed * 0.25), uVolume.y);
          p.y = mod(p.y, uVolume.y);
          p += curlNoise(p * 0.06 + vec3(0.0, t, 0.0)) * 1.35;

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float dist = -mv.z;

          // Twinkle + distance falloff.
          float twinkle = 0.55 + 0.45 * sin(uTime * (1.1 + aSeed * 2.6) + aSeed * 40.0);
          vAlpha = twinkle * smoothstep(90.0, 12.0, dist) * smoothstep(0.5, 4.0, dist);

          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uPixelRatio * (0.35 + aSeed * 0.9) / max(dist, 1.0);
        }
      `,fragmentShader:`
        uniform float uAmount;
        varying float vAlpha;
        varying float vSeed;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float mask = smoothstep(0.5, 0.02, d);
          vec3 tint = mix(vec3(1.0, 0.93, 0.78), vec3(0.78, 0.9, 1.0), vSeed);
          float a = mask * vAlpha * uAmount * 0.3;
          if (a < 0.002) discard;
          gl_FragColor = vec4(tint, a);
        }
      `}),this.points=new Ra(e,this.material),this.points.frustumCulled=!1,this.points.layers.set(Ye.VFX),this.points.renderOrder=-1,this.points.name="DustMotes"}setPixelRatio(e){this.material.uniforms.uPixelRatio.value=e}update(e,t){this.material.uniforms.uTime.value=e,this.material.uniforms.uAmount.value=D.environment.dustAmount,t&&this.points.position.set(t.x,0,t.z)}dispose(){this.points.geometry.dispose(),this.material.dispose()}};var bm={name:"HorizontalBlurShader",uniforms:{tDiffuse:{value:null},h:{value:.001953125}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform float h;

		varying vec2 vUv;

		void main() {

			vec4 sum = vec4( 0.0 );

			sum += texture2D( tDiffuse, vec2( vUv.x - 4.0 * h, vUv.y ) ) * 0.051;
			sum += texture2D( tDiffuse, vec2( vUv.x - 3.0 * h, vUv.y ) ) * 0.0918;
			sum += texture2D( tDiffuse, vec2( vUv.x - 2.0 * h, vUv.y ) ) * 0.12245;
			sum += texture2D( tDiffuse, vec2( vUv.x - 1.0 * h, vUv.y ) ) * 0.1531;
			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y ) ) * 0.1633;
			sum += texture2D( tDiffuse, vec2( vUv.x + 1.0 * h, vUv.y ) ) * 0.1531;
			sum += texture2D( tDiffuse, vec2( vUv.x + 2.0 * h, vUv.y ) ) * 0.12245;
			sum += texture2D( tDiffuse, vec2( vUv.x + 3.0 * h, vUv.y ) ) * 0.0918;
			sum += texture2D( tDiffuse, vec2( vUv.x + 4.0 * h, vUv.y ) ) * 0.051;

			gl_FragColor = sum;

		}`};var Sm={name:"VerticalBlurShader",uniforms:{tDiffuse:{value:null},v:{value:.001953125}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform float v;

		varying vec2 vUv;

		void main() {

			vec4 sum = vec4( 0.0 );

			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 4.0 * v ) ) * 0.051;
			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 3.0 * v ) ) * 0.0918;
			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 2.0 * v ) ) * 0.12245;
			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 1.0 * v ) ) * 0.1531;
			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y ) ) * 0.1633;
			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 1.0 * v ) ) * 0.1531;
			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 2.0 * v ) ) * 0.12245;
			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 3.0 * v ) ) * 0.0918;
			sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 4.0 * v ) ) * 0.051;

			gl_FragColor = sum;

		}`};var $c=class{constructor(e,{size:t=5.5,resolution:i=256,height:n=3.2,blur:s=2.4}={}){this.renderer=e,this.size=t,this.blurAmount=s,this.group=new Rt,this.group.position.y=.015,this.renderTarget=new Pt(i,i),this.renderTarget.texture.generateMipmaps=!1,this.renderTargetBlur=new Pt(i,i),this.renderTargetBlur.texture.generateMipmaps=!1;let a=new nn(t,t).rotateX(Math.PI/2);this.plane=new He(a,new Hn({map:this.renderTarget.texture,transparent:!0,opacity:D.environment.contactShadow,depthWrite:!1,toneMapped:!1})),this.plane.scale.y=-1,this.plane.renderOrder=1,this.plane.layers.set(Ye.WORLD),this.group.add(this.plane),this.shadowCamera=new xn(-t/2,t/2,t/2,-t/2,0,n),this.shadowCamera.rotation.x=Math.PI/2,this.shadowCamera.layers.set(Ye.CONTACT),this.group.add(this.shadowCamera),this.blurPlane=new He(a),this.blurPlane.visible=!1,this.blurPlane.position.y=n*.5,this.blurPlane.layers.set(Ye.CONTACT),this.group.add(this.blurPlane),this.depthMaterial=new fs,this.depthMaterial.userData.darkness={value:.8},this.depthMaterial.onBeforeCompile=o=>{o.uniforms.darkness=this.depthMaterial.userData.darkness,o.fragmentShader=o.fragmentShader.replace("void main() {",`uniform float darkness;
void main() {`).replace("gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );","gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * darkness );")},this.depthMaterial.depthTest=!1,this.depthMaterial.depthWrite=!1,this.horizontalBlur=new We(bm),this.verticalBlur=new We(Sm),this.horizontalBlur.depthTest=!1,this.verticalBlur.depthTest=!1,this._clearColor=new Y}setPosition(e,t){this.group.position.x=e,this.group.position.z=t}render(e){let t=this.renderer.gl,i=D.environment.contactShadow;if(this.plane.material.opacity=i,i<=.001)return;let n=e.background,s=e.overrideMaterial,a=t.autoClear;t.getClearColor(this._clearColor);let o=t.getClearAlpha();e.background=null,e.overrideMaterial=this.depthMaterial,this.plane.visible=!1,t.autoClear=!0,t.setRenderTarget(this.renderTarget),t.setClearColor(0,0),t.clear(),t.render(e,this.shadowCamera),e.overrideMaterial=s,this._blur(this.blurAmount),this._blur(this.blurAmount*.35),t.setClearColor(this._clearColor,o),t.setRenderTarget(null),t.autoClear=a,e.background=n,this.plane.visible=!0}_blur(e){let t=this.renderer.gl;this.blurPlane.visible=!0,this.blurPlane.material=this.horizontalBlur,this.horizontalBlur.uniforms.tDiffuse.value=this.renderTarget.texture,this.horizontalBlur.uniforms.h.value=e*1/256,t.setRenderTarget(this.renderTargetBlur),t.render(this.blurPlane,this.shadowCamera),this.blurPlane.material=this.verticalBlur,this.verticalBlur.uniforms.tDiffuse.value=this.renderTargetBlur.texture,this.verticalBlur.uniforms.v.value=e*1/256,t.setRenderTarget(this.renderTarget),t.render(this.blurPlane,this.shadowCamera),this.blurPlane.visible=!1}dispose(){this.renderTarget.dispose(),this.renderTargetBlur.dispose(),this.plane.geometry.dispose(),this.plane.material.dispose(),this.depthMaterial.dispose(),this.horizontalBlur.dispose(),this.verticalBlur.dispose()}};var Zi=Uint8Array,Zr=Uint16Array,Zb=Int32Array,wm=new Zi([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Mm=new Zi([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),Kb=new Zi([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Tm=function(r,e){for(var t=new Zr(31),i=0;i<31;++i)t[i]=e+=1<<r[i-1];for(var n=new Zb(t[30]),i=1;i<30;++i)for(var s=t[i];s<t[i+1];++s)n[s]=s-t[i]<<5|i;return{b:t,r:n}},Am=Tm(wm,2),Em=Am.b,Jb=Am.r;Em[28]=258,Jb[258]=28;var Cm=Tm(Mm,0),jb=Cm.b,hA=Cm.r,Md=new Zr(32768);for(gt=0;gt<32768;++gt)jn=(gt&43690)>>1|(gt&21845)<<1,jn=(jn&52428)>>2|(jn&13107)<<2,jn=(jn&61680)>>4|(jn&3855)<<4,Md[gt]=((jn&65280)>>8|(jn&255)<<8)>>1;var jn,gt,wo=(function(r,e,t){for(var i=r.length,n=0,s=new Zr(e);n<i;++n)r[n]&&++s[r[n]-1];var a=new Zr(e);for(n=1;n<e;++n)a[n]=a[n-1]+s[n-1]<<1;var o;if(t){o=new Zr(1<<e);var l=15-e;for(n=0;n<i;++n)if(r[n])for(var c=n<<4|r[n],h=e-r[n],u=a[r[n]-1]++<<h,d=u|(1<<h)-1;u<=d;++u)o[Md[u]>>l]=c}else for(o=new Zr(i),n=0;n<i;++n)r[n]&&(o[n]=Md[a[r[n]-1]++]>>15-r[n]);return o}),Mo=new Zi(288);for(gt=0;gt<144;++gt)Mo[gt]=8;var gt;for(gt=144;gt<256;++gt)Mo[gt]=9;var gt;for(gt=256;gt<280;++gt)Mo[gt]=7;var gt;for(gt=280;gt<288;++gt)Mo[gt]=8;var gt,Rm=new Zi(32);for(gt=0;gt<32;++gt)Rm[gt]=5;var gt;var Qb=wo(Mo,9,1);var e1=wo(Rm,5,1),Sd=function(r){for(var e=r[0],t=1;t<r.length;++t)r[t]>e&&(e=r[t]);return e},on=function(r,e,t){var i=e/8|0;return(r[i]|r[i+1]<<8)>>(e&7)&t},wd=function(r,e){var t=e/8|0;return(r[t]|r[t+1]<<8|r[t+2]<<16)>>(e&7)},t1=function(r){return(r+7)/8|0},i1=function(r,e,t){return(e==null||e<0)&&(e=0),(t==null||t>r.length)&&(t=r.length),new Zi(r.subarray(e,t))};var n1=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],ln=function(r,e,t){var i=new Error(e||n1[r]);if(i.code=r,Error.captureStackTrace&&Error.captureStackTrace(i,ln),!t)throw i;return i},s1=function(r,e,t,i){var n=r.length,s=i?i.length:0;if(!n||e.f&&!e.l)return t||new Zi(0);var a=!t,o=a||e.i!=2,l=e.i;a&&(t=new Zi(n*3));var c=function(Ue){var Dt=t.length;if(Ue>Dt){var tt=new Zi(Math.max(Dt*2,Ue));tt.set(t),t=tt}},h=e.f||0,u=e.p||0,d=e.b||0,f=e.l,p=e.d,y=e.m,g=e.n,m=n*8;do{if(!f){h=on(r,u,1);var b=on(r,u+1,3);if(u+=3,b)if(b==1)f=Qb,p=e1,y=9,g=5;else if(b==2){var M=on(r,u,31)+257,C=on(r,u+10,15)+4,v=M+on(r,u+5,31)+1;u+=14;for(var A=new Zi(v),I=new Zi(19),P=0;P<C;++P)I[Kb[P]]=on(r,u+P*3,7);u+=C*3;for(var L=Sd(I),B=(1<<L)-1,k=wo(I,L,1),P=0;P<v;){var U=k[on(r,u,B)];u+=U&15;var S=U>>4;if(S<16)A[P++]=S;else{var V=0,X=0;for(S==16?(X=3+on(r,u,3),u+=2,V=A[P-1]):S==17?(X=3+on(r,u,7),u+=3):S==18&&(X=11+on(r,u,127),u+=7);X--;)A[P++]=V}}var Q=A.subarray(0,M),ie=A.subarray(M);y=Sd(Q),g=Sd(ie),f=wo(Q,y,1),p=wo(ie,g,1)}else ln(1);else{var S=t1(u)+4,x=r[S-4]|r[S-3]<<8,E=S+x;if(E>n){l&&ln(0);break}o&&c(d+x),t.set(r.subarray(S,E),d),e.b=d+=x,e.p=u=E*8,e.f=h;continue}if(u>m){l&&ln(0);break}}o&&c(d+131072);for(var le=(1<<y)-1,ye=(1<<g)-1,fe=u;;fe=u){var V=f[wd(r,u)&le],ze=V>>4;if(u+=V&15,u>m){l&&ln(0);break}if(V||ln(2),ze<256)t[d++]=ze;else if(ze==256){fe=u,f=null;break}else{var xt=ze-254;if(ze>264){var P=ze-257,nt=wm[P];xt=on(r,u,(1<<nt)-1)+Em[P],u+=nt}var K=p[wd(r,u)&ye],he=K>>4;K||ln(3),u+=K&15;var ie=jb[he];if(he>3){var nt=Mm[he];ie+=wd(r,u)&(1<<nt)-1,u+=nt}if(u>m){l&&ln(0);break}o&&c(d+131072);var re=d+xt;if(d<ie){var Be=s-ie,qe=Math.min(ie,re);for(Be+d<0&&ln(3);d<qe;++d)t[d]=i[Be+d]}for(;d<re;++d)t[d]=t[d-ie]}}e.l=f,e.p=fe,e.b=d,e.f=h,f&&(h=1,e.m=y,e.d=p,e.n=g)}while(!h);return d!=t.length&&a?i1(t,0,d):t.subarray(0,d)};var r1=new Zi(0);var a1=function(r,e){return((r[0]&15)!=8||r[0]>>4>7||(r[0]<<8|r[1])%31)&&ln(6,"invalid zlib data"),(r[1]>>5&1)==+!e&&ln(6,"invalid zlib data: "+(r[1]&32?"need":"unexpected")+" dictionary"),(r[1]>>3&4)+2};function Pm(r,e){return s1(r.subarray(a1(r,e&&e.dictionary),-4),{i:2},e&&e.out,e&&e.dictionary)}var o1=typeof TextDecoder<"u"&&new TextDecoder,l1=0;try{o1.decode(r1,{stream:!0}),l1=1}catch{}function Im(r,e,t){let i=t.length-r-1;if(e>=t[i])return i-1;if(e<=t[r])return r;let n=r,s=i,a=Math.floor((n+s)/2);for(;e<t[a]||e>=t[a+1];)e<t[a]?s=a:n=a,a=Math.floor((n+s)/2);return a}function c1(r,e,t,i){let n=[],s=[],a=[];n[0]=1;for(let o=1;o<=t;++o){s[o]=e-i[r+1-o],a[o]=i[r+o]-e;let l=0;for(let c=0;c<o;++c){let h=a[c+1],u=s[o-c],d=n[c]/(h+u);n[c]=l+h*d,l=u*d}n[o]=l}return n}function Dm(r,e,t,i){let n=Im(r,i,e),s=c1(n,i,r,e),a=new rt(0,0,0,0);for(let o=0;o<=r;++o){let l=t[n-r+o],c=s[o],h=l.w*c;a.x+=l.x*h,a.y+=l.y*h,a.z+=l.z*h,a.w+=l.w*c}return a}function h1(r,e,t,i,n){let s=[];for(let u=0;u<=t;++u)s[u]=0;let a=[];for(let u=0;u<=i;++u)a[u]=s.slice(0);let o=[];for(let u=0;u<=t;++u)o[u]=s.slice(0);o[0][0]=1;let l=s.slice(0),c=s.slice(0);for(let u=1;u<=t;++u){l[u]=e-n[r+1-u],c[u]=n[r+u]-e;let d=0;for(let f=0;f<u;++f){let p=c[f+1],y=l[u-f];o[u][f]=p+y;let g=o[f][u-1]/o[u][f];o[f][u]=d+p*g,d=y*g}o[u][u]=d}for(let u=0;u<=t;++u)a[0][u]=o[u][t];for(let u=0;u<=t;++u){let d=0,f=1,p=[];for(let y=0;y<=t;++y)p[y]=s.slice(0);p[0][0]=1;for(let y=1;y<=i;++y){let g=0,m=u-y,b=t-y;u>=y&&(p[f][0]=p[d][0]/o[b+1][m],g=p[f][0]*o[m][b]);let S=m>=-1?1:-m,x=u-1<=b?y-1:t-u;for(let M=S;M<=x;++M)p[f][M]=(p[d][M]-p[d][M-1])/o[b+1][m+M],g+=p[f][M]*o[m+M][b];u<=b&&(p[f][y]=-p[d][y-1]/o[b+1][u],g+=p[f][y]*o[u][b]),a[y][u]=g;let E=d;d=f,f=E}}let h=t;for(let u=1;u<=i;++u){for(let d=0;d<=t;++d)a[u][d]*=h;h*=t-u}return a}function u1(r,e,t,i,n){let s=n<r?n:r,a=[],o=Im(r,i,e),l=h1(o,i,r,s,e),c=[];for(let h=0;h<t.length;++h){let u=t[h].clone(),d=u.w;u.x*=d,u.y*=d,u.z*=d,c[h]=u}for(let h=0;h<=s;++h){let u=c[o-r].clone().multiplyScalar(l[h][0]);for(let d=1;d<=r;++d)u.add(c[o-r+d].clone().multiplyScalar(l[h][d]));a[h]=u}for(let h=s+1;h<=n+1;++h)a[h]=new rt(0,0,0);return a}function d1(r,e){let t=1;for(let n=2;n<=r;++n)t*=n;let i=1;for(let n=2;n<=e;++n)i*=n;for(let n=2;n<=r-e;++n)i*=n;return t/i}function f1(r){let e=r.length,t=[],i=[];for(let s=0;s<e;++s){let a=r[s];t[s]=new T(a.x,a.y,a.z),i[s]=a.w}let n=[];for(let s=0;s<e;++s){let a=t[s].clone();for(let o=1;o<=s;++o)a.sub(n[s-o].clone().multiplyScalar(d1(s,o)*i[o]));n[s]=a.divideScalar(i[0])}return n}function Lm(r,e,t,i,n){let s=u1(r,e,t,i,n);return f1(s)}var Zc=class extends Dr{constructor(e,t,i,n,s){super();let a=t?t.length-1:0,o=i?i.length:0;this.degree=e,this.knots=t,this.controlPoints=[],this.startKnot=n||0,this.endKnot=s||a;for(let l=0;l<o;++l){let c=i[l];this.controlPoints[l]=new rt(c.x,c.y,c.z,c.w)}}getPoint(e,t=new T){let i=t,n=this.knots[this.startKnot]+e*(this.knots[this.endKnot]-this.knots[this.startKnot]),s=Dm(this.degree,this.knots,this.controlPoints,n);return s.w!==1&&s.divideScalar(s.w),i.set(s.x,s.y,s.z)}getTangent(e,t=new T){let i=t,n=this.knots[0]+e*(this.knots[this.knots.length-1]-this.knots[0]),s=Lm(this.degree,this.knots,this.controlPoints,n,1);return i.copy(s[1]).normalize(),i}toJSON(){let e=super.toJSON();return e.degree=this.degree,e.knots=[...this.knots],e.controlPoints=this.controlPoints.map(t=>t.toArray()),e.startKnot=this.startKnot,e.endKnot=this.endKnot,e}fromJSON(e){return super.fromJSON(e),this.degree=e.degree,this.knots=[...e.knots],this.controlPoints=e.controlPoints.map(t=>new rt(t[0],t[1],t[2],t[3])),this.startKnot=e.startKnot,this.endKnot=e.endKnot,this}};var Ke,Wt,ci,Jc=class extends qi{constructor(e){super(e)}load(e,t,i,n){let s=this,a=s.path===""?Ya.extractUrlBase(e):s.path,o=new Nr(this.manager);o.setPath(s.path),o.setResponseType("arraybuffer"),o.setRequestHeader(s.requestHeader),o.setWithCredentials(s.withCredentials),o.load(e,function(l){try{t(s.parse(l,a))}catch(c){n?n(c):console.error(c),s.manager.itemError(e)}},i,n)}parse(e,t){if(m1(e))Ke=new Id().parse(e);else{let n=Nm(e);if(!g1(n))throw new Error("THREE.FBXLoader: Unknown format.");if(Fm(n)<7e3)throw new Error("THREE.FBXLoader: FBX version not supported, FileVersion: "+Fm(n));Ke=new Pd().parse(n)}let i=new Js(this.manager).setPath(this.resourcePath||t).setCrossOrigin(this.crossOrigin);return new Ed(i,this.manager).parse(Ke)}},Ed=class{constructor(e,t){this.textureLoader=e,this.manager=t}parse(){Wt=this.parseConnections();let e=this.parseImages(),t=this.parseTextures(e),i=this.parseMaterials(t),n=this.parseDeformers(),s=new Cd().parse(n);return this.parseScene(n,s,i),ci}parseConnections(){let e=new Map;return"Connections"in Ke&&Ke.Connections.connections.forEach(function(i){let n=i[0],s=i[1],a=i[2];e.has(n)||e.set(n,{parents:[],children:[]});let o={ID:s,relationship:a};e.get(n).parents.push(o),e.has(s)||e.set(s,{parents:[],children:[]});let l={ID:n,relationship:a};e.get(s).children.push(l)}),e}parseImages(){let e={},t={};if("Video"in Ke.Objects){let i=Ke.Objects.Video;for(let n in i){let s=i[n],a=parseInt(n);if(e[a]=s.RelativeFilename||s.Filename,"Content"in s){let o=s.Content instanceof ArrayBuffer&&s.Content.byteLength>0,l=typeof s.Content=="string"&&s.Content!=="";if(o||l){let c=this.parseImage(i[n]);t[s.RelativeFilename||s.Filename]=c}}}}for(let i in e){let n=e[i];t[n]!==void 0?e[i]=t[n]:e[i]=e[i].split("\\").pop()}return e}parseImage(e){let t=e.Content,i=e.RelativeFilename||e.Filename,n=i.slice(i.lastIndexOf(".")+1).toLowerCase(),s;switch(n){case"bmp":s="image/bmp";break;case"jpg":case"jpeg":s="image/jpeg";break;case"png":s="image/png";break;case"tif":s="image/tiff";break;case"tga":this.manager.getHandler(".tga")===null&&console.warn("FBXLoader: TGA loader not found, skipping ",i),s="image/tga";break;case"webp":s="image/webp";break;default:console.warn('FBXLoader: Image type "'+n+'" is not supported.');return}if(typeof t=="string")return"data:"+s+";base64,"+t;{let a=new Uint8Array(t);return window.URL.createObjectURL(new Blob([a],{type:s}))}}parseTextures(e){let t=new Map;if("Texture"in Ke.Objects){let i=Ke.Objects.Texture;for(let n in i){let s=this.parseTexture(i[n],e);t.set(parseInt(n),s)}}return t}parseTexture(e,t){let i=this.loadTexture(e,t);i.ID=e.id,i.name=e.attrName;let n=e.WrapModeU,s=e.WrapModeV,a=n!==void 0?n.value:0,o=s!==void 0?s.value:0;if(i.wrapS=a===0?vn:yi,i.wrapT=o===0?vn:yi,"Scaling"in e){let l=e.Scaling.value;i.repeat.x=l[0],i.repeat.y=l[1]}if("Translation"in e){let l=e.Translation.value;i.offset.x=l[0],i.offset.y=l[1]}return i}loadTexture(e,t){let i=e.FileName.split(".").pop().toLowerCase(),n=this.manager.getHandler(`.${i}`);n===null&&(n=this.textureLoader);let s=n.path;s||n.setPath(this.textureLoader.path);let a=Wt.get(e.id).children,o;if(a!==void 0&&a.length>0&&t[a[0].ID]!==void 0&&(o=t[a[0].ID],(o.indexOf("blob:")===0||o.indexOf("data:")===0)&&n.setPath(void 0)),o===void 0)return console.warn("FBXLoader: Undefined filename, creating placeholder texture."),new li;let l=n.load(o);return n.setPath(s),l}parseMaterials(e){let t=new Map;if("Material"in Ke.Objects){let i=Ke.Objects.Material;for(let n in i){let s=this.parseMaterial(i[n],e);s!==null&&t.set(parseInt(n),s)}}return t}parseMaterial(e,t){let i=e.id,n=e.attrName,s=e.ShadingModel;if(typeof s=="object"&&(s=s.value),!Wt.has(i))return null;let a=this.parseParameters(e,t,i),o;switch(s.toLowerCase()){case"phong":o=new ds;break;case"lambert":o=new Ba;break;default:console.warn('THREE.FBXLoader: unknown material type "%s". Defaulting to MeshPhongMaterial.',s),o=new ds;break}return o.setValues(a),o.name=n,o}parseParameters(e,t,i){let n={};e.BumpFactor&&(n.bumpScale=e.BumpFactor.value),e.Diffuse?n.color=Ve.colorSpaceToWorking(new Y().fromArray(e.Diffuse.value),pt):e.DiffuseColor&&(e.DiffuseColor.type==="Color"||e.DiffuseColor.type==="ColorRGB")&&(n.color=Ve.colorSpaceToWorking(new Y().fromArray(e.DiffuseColor.value),pt)),e.DisplacementFactor&&(n.displacementScale=e.DisplacementFactor.value),e.Emissive?n.emissive=Ve.colorSpaceToWorking(new Y().fromArray(e.Emissive.value),pt):e.EmissiveColor&&(e.EmissiveColor.type==="Color"||e.EmissiveColor.type==="ColorRGB")&&(n.emissive=Ve.colorSpaceToWorking(new Y().fromArray(e.EmissiveColor.value),pt)),e.EmissiveFactor&&(n.emissiveIntensity=parseFloat(e.EmissiveFactor.value)),n.opacity=1-(e.TransparencyFactor?parseFloat(e.TransparencyFactor.value):0),(n.opacity===1||n.opacity===0)&&(n.opacity=e.Opacity?parseFloat(e.Opacity.value):null,n.opacity===null&&(n.opacity=1)),n.opacity<1&&(n.transparent=!0),e.ReflectionFactor&&(n.reflectivity=e.ReflectionFactor.value),e.Shininess&&(n.shininess=e.Shininess.value),e.Specular?n.specular=Ve.colorSpaceToWorking(new Y().fromArray(e.Specular.value),pt):e.SpecularColor&&e.SpecularColor.type==="Color"&&(n.specular=Ve.colorSpaceToWorking(new Y().fromArray(e.SpecularColor.value),pt));let s=this;return Wt.get(i).children.forEach(function(a){let o=a.relationship;switch(o){case"Bump":n.bumpMap=s.getTexture(t,a.ID);break;case"Maya|TEX_ao_map":n.aoMap=s.getTexture(t,a.ID);break;case"DiffuseColor":case"Maya|TEX_color_map":n.map=s.getTexture(t,a.ID),n.map!==void 0&&(n.map.colorSpace=pt);break;case"DisplacementColor":n.displacementMap=s.getTexture(t,a.ID);break;case"EmissiveColor":n.emissiveMap=s.getTexture(t,a.ID),n.emissiveMap!==void 0&&(n.emissiveMap.colorSpace=pt);break;case"NormalMap":case"Maya|TEX_normal_map":n.normalMap=s.getTexture(t,a.ID);break;case"ReflectionColor":n.envMap=s.getTexture(t,a.ID),n.envMap!==void 0&&(n.envMap.mapping=bs,n.envMap.colorSpace=pt);break;case"SpecularColor":n.specularMap=s.getTexture(t,a.ID),n.specularMap!==void 0&&(n.specularMap.colorSpace=pt);break;case"TransparentColor":case"TransparencyFactor":n.alphaMap=s.getTexture(t,a.ID),n.transparent=!0;break;default:console.warn("THREE.FBXLoader: %s map is not supported in three.js, skipping texture.",o);break}}),n}getTexture(e,t){return"LayeredTexture"in Ke.Objects&&t in Ke.Objects.LayeredTexture&&(console.warn("THREE.FBXLoader: layered textures are not supported in three.js. Discarding all but first layer."),t=Wt.get(t).children[0].ID),e.get(t)}parseDeformers(){let e={},t={};if("Deformer"in Ke.Objects){let i=Ke.Objects.Deformer;for(let n in i){let s=i[n],a=Wt.get(parseInt(n));if(s.attrType==="Skin"){let o=this.parseSkeleton(a,i);o.ID=n,a.parents.length>1&&console.warn("THREE.FBXLoader: skeleton attached to more than one geometry is not supported."),o.geometryID=a.parents[0].ID,e[n]=o}else if(s.attrType==="BlendShape"){let o={id:n};o.rawTargets=this.parseMorphTargets(a,i),o.id=n,a.parents.length>1&&console.warn("THREE.FBXLoader: morph target attached to more than one geometry is not supported."),t[n]=o}}}return{skeletons:e,morphTargets:t}}parseSkeleton(e,t){let i=[];return e.children.forEach(function(n){let s=t[n.ID];if(s.attrType!=="Cluster")return;let a={ID:n.ID,indices:[],weights:[],transformLink:new Ae().fromArray(s.TransformLink.a)};"Indexes"in s&&(a.indices=s.Indexes.a,a.weights=s.Weights.a),i.push(a)}),{rawBones:i,bones:[]}}parseMorphTargets(e,t){let i=[];for(let n=0;n<e.children.length;n++){let s=e.children[n],a=t[s.ID],o={name:a.attrName,initialWeight:a.DeformPercent,id:a.id,fullWeights:a.FullWeights.a};if(a.attrType!=="BlendShapeChannel")return;o.geoID=Wt.get(parseInt(s.ID)).children.filter(function(l){return l.relationship===void 0})[0].ID,i.push(o)}return i}parseScene(e,t,i){ci=new Rt;let n=this.parseModels(e.skeletons,t,i),s=Ke.Objects.Model,a=this;n.forEach(function(u){let d=s[u.ID];a.setLookAtProperties(u,d),Wt.get(u.ID).parents.forEach(function(p){let y=n.get(p.ID);y!==void 0&&y.add(u)}),u.parent===null&&ci.add(u)}),this.addGlobalSceneSettings(),ci.traverse(function(u){if(u.userData.transformData){u.parent&&(u.userData.transformData.parentMatrix=u.parent.matrix,u.userData.transformData.parentMatrixWorld=u.parent.matrixWorld);let d=Um(u.userData.transformData);u.applyMatrix4(d),u.updateWorldMatrix()}});let o=this.parsePoseNodes(),l=new Set;for(let u in e.skeletons)e.skeletons[u].rawBones.forEach(function(d,f){let p=e.skeletons[u].bones[f];p&&l.add(p.ID)});let c=new Ae;ci.traverse(function(u){if(u.isBone&&u.ID!==void 0&&!l.has(u.ID)){let d=o[u.ID];d!==void 0&&(u.parent?(c.copy(u.parent.matrixWorld).invert(),c.multiply(d)):c.copy(d),c.decompose(u.position,u.quaternion,u.scale),u.updateMatrix(),u.matrixWorld.copy(d))}}),this.bindSkeleton(e.skeletons,t,n);let h=new Rd().parse();ci.children.length===1&&ci.children[0].isGroup&&(ci.children[0].animations=h,ci=ci.children[0]),ci.animations=h,"GlobalSettings"in Ke&&"UpAxis"in Ke.GlobalSettings&&Ke.GlobalSettings.UpAxis.value===2&&(console.warn("THREE.FBXLoader: You are loading an asset with a Z-UP coordinate system. The loader just rotates the asset to transform it into Y-UP. The vertex data are not converted."),ci.rotation.set(-Math.PI/2,0,0))}parseModels(e,t,i){let n=new Map,s=Ke.Objects.Model;for(let a in s){let o=parseInt(a),l=s[a],c=Wt.get(o),h=this.buildSkeleton(c,e,o,l.attrName);if(!h){switch(l.attrType){case"Camera":h=this.createCamera(c);break;case"Light":h=this.createLight(c);break;case"Mesh":h=this.createMesh(c,t,i);break;case"NurbsCurve":h=this.createCurve(c,t);break;case"LimbNode":case"Root":h=new Xs;break;default:h=new Rt;break}h.name=l.attrName?ft.sanitizeNodeName(l.attrName):"",h.userData.originalName=l.attrName,h.ID=o}this.getTransformData(h,l),n.set(o,h)}return n}buildSkeleton(e,t,i,n){let s=null;return e.parents.forEach(function(a){for(let o in t){let l=t[o];l.rawBones.forEach(function(c,h){if(c.ID===a.ID){let u=s;s=new Xs,s.matrixWorld.copy(c.transformLink),s.name=n?ft.sanitizeNodeName(n):"",s.userData.originalName=n,s.ID=i,l.bones[h]=s,u!==null&&s.add(u)}})}}),s}createCamera(e){let t,i;if(e.children.forEach(function(n){let s=Ke.Objects.NodeAttribute[n.ID];s!==void 0&&(i=s)}),i===void 0)t=new mt;else{let n=0;i.CameraProjectionType!==void 0&&i.CameraProjectionType.value===1&&(n=1);let s=1;i.NearPlane!==void 0&&(s=i.NearPlane.value/1e3);let a=1e3;i.FarPlane!==void 0&&(a=i.FarPlane.value/1e3);let o=window.innerWidth,l=window.innerHeight;i.AspectWidth!==void 0&&i.AspectHeight!==void 0&&(o=i.AspectWidth.value,l=i.AspectHeight.value);let c=o/l,h=45;i.FieldOfView!==void 0&&(h=i.FieldOfView.value);let u=i.FocalLength?i.FocalLength.value:null;switch(n){case 0:t=new $t(h,c,s,a),u!==null&&t.setFocalLength(u);break;case 1:console.warn("THREE.FBXLoader: Orthographic cameras not supported yet."),t=new mt;break;default:console.warn("THREE.FBXLoader: Unknown camera type "+n+"."),t=new mt;break}}return t}createLight(e){let t,i;if(e.children.forEach(function(n){let s=Ke.Objects.NodeAttribute[n.ID];s!==void 0&&(i=s)}),i===void 0)t=new mt;else{let n;i.LightType===void 0?n=0:n=i.LightType.value;let s=16777215;i.Color!==void 0&&(s=Ve.colorSpaceToWorking(new Y().fromArray(i.Color.value),pt));let a=i.Intensity===void 0?1:i.Intensity.value/100;i.CastLightOnObject!==void 0&&i.CastLightOnObject.value===0&&(a=0);let o=0;i.FarAttenuationEnd!==void 0&&(i.EnableFarAttenuation!==void 0&&i.EnableFarAttenuation.value===0?o=0:o=i.FarAttenuationEnd.value);let l=1;switch(n){case 0:t=new ys(s,a,o,l);break;case 1:t=new _s(s,a);break;case 2:let c=Math.PI/3,h=0;i.OuterAngle!==void 0?(c=je.degToRad(i.OuterAngle.value),i.InnerAngle!==void 0&&(h=1-i.InnerAngle.value/i.OuterAngle.value,h=Math.max(0,h))):i.InnerAngle!==void 0&&(c=je.degToRad(i.InnerAngle.value)),t=new qa(s,a,o,c,h,l);break;default:console.warn("THREE.FBXLoader: Unknown light type "+i.LightType.value+", defaulting to a PointLight."),t=new ys(s,a);break}i.CastShadows!==void 0&&i.CastShadows.value===1&&(t.castShadow=!0)}return t}createMesh(e,t,i){let n,s=null,a=null,o=[];if(e.children.forEach(function(l){t.has(l.ID)&&(s=t.get(l.ID)),i.has(l.ID)&&o.push(i.get(l.ID))}),o.length>1?a=o:o.length>0?a=o[0]:(a=new ds({name:qi.DEFAULT_MATERIAL_NAME,color:13421772}),o.push(a)),"color"in s.attributes&&o.forEach(function(l){l.vertexColors=!0}),s.groups.length>0){let l=!1;for(let c=0,h=s.groups.length;c<h;c++){let u=s.groups[c];(u.materialIndex<0||u.materialIndex>=o.length)&&(u.materialIndex=o.length,l=!0)}if(l){let c=new ds;o.push(c)}}return s.FBX_Deformer?(n=new Aa(s,a),n.normalizeSkinWeights()):n=new He(s,a),n}createCurve(e,t){let i=e.children.reduce(function(s,a){return t.has(a.ID)&&(s=t.get(a.ID)),s},null),n=new Pr({name:qi.DEFAULT_MATERIAL_NAME,color:3342591,linewidth:1});return new Ca(i,n)}getTransformData(e,t){let i={};"InheritType"in t&&(i.inheritType=parseInt(t.InheritType.value)),"RotationOrder"in t?i.eulerOrder=To(t.RotationOrder.value):i.eulerOrder=To(0),"Lcl_Translation"in t&&(i.translation=t.Lcl_Translation.value),"PreRotation"in t&&(i.preRotation=t.PreRotation.value),"Lcl_Rotation"in t&&(i.rotation=t.Lcl_Rotation.value),"PostRotation"in t&&(i.postRotation=t.PostRotation.value),"Lcl_Scaling"in t&&(i.scale=t.Lcl_Scaling.value),"ScalingOffset"in t&&(i.scalingOffset=t.ScalingOffset.value),"ScalingPivot"in t&&(i.scalingPivot=t.ScalingPivot.value),"RotationOffset"in t&&(i.rotationOffset=t.RotationOffset.value),"RotationPivot"in t&&(i.rotationPivot=t.RotationPivot.value),e.userData.transformData=i}setLookAtProperties(e,t){"LookAtProperty"in t&&Wt.get(e.ID).children.forEach(function(n){if(n.relationship==="LookAtProperty"){let s=Ke.Objects.Model[n.ID];if("Lcl_Translation"in s){let a=s.Lcl_Translation.value;e.target!==void 0?(e.target.position.fromArray(a),ci.add(e.target)):e.lookAt(new T().fromArray(a))}}})}bindSkeleton(e,t,i){for(let n in e){let s=e[n],a=[];for(let l=0,c=s.bones.length;l<c;l++){let h=new Ae;s.bones[l]&&s.rawBones[l]&&h.copy(s.rawBones[l].transformLink).invert(),a.push(h)}Wt.get(parseInt(s.ID)).parents.forEach(function(l){if(t.has(l.ID)){let c=l.ID;Wt.get(c).parents.forEach(function(u){if(i.has(u.ID)){let d=i.get(u.ID);d.updateMatrixWorld(!0),d.bind(new Ea(s.bones,a),d.matrixWorld)}})}})}}parsePoseNodes(){let e={};if("Pose"in Ke.Objects){let t=Ke.Objects.Pose;for(let i in t)if(t[i].attrType==="BindPose"&&t[i].NbPoseNodes>0){let n=t[i].PoseNode;Array.isArray(n)?n.forEach(function(s){e[s.Node]=new Ae().fromArray(s.Matrix.a)}):e[n.Node]=new Ae().fromArray(n.Matrix.a)}}return e}addGlobalSceneSettings(){if("GlobalSettings"in Ke){if("AmbientColor"in Ke.GlobalSettings){let e=Ke.GlobalSettings.AmbientColor.value,t=e[0],i=e[1],n=e[2];if(t!==0||i!==0||n!==0){let s=new Y().setRGB(t,i,n,pt);ci.add(new js(s,1))}}"UnitScaleFactor"in Ke.GlobalSettings&&(ci.userData.unitScaleFactor=Ke.GlobalSettings.UnitScaleFactor.value)}}},Cd=class{constructor(){this.negativeMaterialIndices=!1}parse(e){let t=new Map;if("Geometry"in Ke.Objects){let i=Ke.Objects.Geometry;for(let n in i){let s=Wt.get(parseInt(n)),a=this.parseGeometry(s,i[n],e);t.set(parseInt(n),a)}}return this.negativeMaterialIndices===!0&&console.warn("THREE.FBXLoader: The FBX file contains invalid (negative) material indices. The asset might not render as expected."),t}parseGeometry(e,t,i){switch(t.attrType){case"Mesh":return this.parseMeshGeometry(e,t,i);case"NurbsCurve":return this.parseNurbsGeometry(t)}}parseMeshGeometry(e,t,i){let n=i.skeletons,s=[],a=e.parents.map(function(u){return Ke.Objects.Model[u.ID]});if(a.length===0)return;let o=e.children.reduce(function(u,d){return n[d.ID]!==void 0&&(u=n[d.ID]),u},null);e.children.forEach(function(u){i.morphTargets[u.ID]!==void 0&&s.push(i.morphTargets[u.ID])});let l=a[0],c={};"RotationOrder"in l&&(c.eulerOrder=To(l.RotationOrder.value)),"InheritType"in l&&(c.inheritType=parseInt(l.InheritType.value)),"GeometricTranslation"in l&&(c.translation=l.GeometricTranslation.value),"GeometricRotation"in l&&(c.rotation=l.GeometricRotation.value),"GeometricScaling"in l&&(c.scale=l.GeometricScaling.value);let h=Um(c);return this.genGeometry(t,o,s,h)}genGeometry(e,t,i,n){let s=new yt;e.attrName&&(s.name=e.attrName);let a=this.parseGeoNode(e,t),o=this.genBuffers(a),l=new at(o.vertex,3);if(l.applyMatrix4(n),s.setAttribute("position",l),o.colors.length>0&&s.setAttribute("color",new at(o.colors,3)),t&&(s.setAttribute("skinIndex",new Ws(o.weightsIndices,4)),s.setAttribute("skinWeight",new at(o.vertexWeights,4)),s.FBX_Deformer=t),o.normal.length>0){let c=new Ge().getNormalMatrix(n),h=new at(o.normal,3);h.applyNormalMatrix(c),s.setAttribute("normal",h)}if(o.uvs.forEach(function(c,h){let u=h===0?"uv":`uv${h}`;s.setAttribute(u,new at(o.uvs[h],2))}),a.material&&a.material.mappingType!=="AllSame"){let c=o.materialIndex[0],h=0;if(o.materialIndex.forEach(function(u,d){u!==c&&(s.addGroup(h,d-h,c),c=u,h=d)}),s.groups.length>0){let u=s.groups[s.groups.length-1],d=u.start+u.count;d!==o.materialIndex.length&&s.addGroup(d,o.materialIndex.length-d,c)}s.groups.length===0&&s.addGroup(0,o.materialIndex.length,o.materialIndex[0])}return this.addMorphTargets(s,e,i,n),s}parseGeoNode(e,t){let i={};if(i.vertexPositions=e.Vertices!==void 0?e.Vertices.a:[],i.vertexIndices=e.PolygonVertexIndex!==void 0?e.PolygonVertexIndex.a:[],e.LayerElementColor&&e.LayerElementColor[0].Colors&&(i.color=this.parseVertexColors(e.LayerElementColor[0])),e.LayerElementMaterial&&(i.material=this.parseMaterialIndices(e.LayerElementMaterial[0])),e.LayerElementNormal&&(i.normal=this.parseNormals(e.LayerElementNormal[0])),e.LayerElementUV){i.uv=[];let n=0;for(;e.LayerElementUV[n];)e.LayerElementUV[n].UV&&i.uv.push(this.parseUVs(e.LayerElementUV[n])),n++}return i.weightTable={},t!==null&&(i.skeleton=t,t.rawBones.forEach(function(n,s){n.indices.forEach(function(a,o){i.weightTable[a]===void 0&&(i.weightTable[a]=[]),i.weightTable[a].push({id:s,weight:n.weights[o]})})})),i}genBuffers(e){let t={vertex:[],normal:[],colors:[],uvs:[],materialIndex:[],vertexWeights:[],weightsIndices:[]},i=0,n=0,s=!1,a=[],o=[],l=[],c=[],h=[],u=[],d=this;return e.vertexIndices.forEach(function(f,p){let y,g=!1;f<0&&(f=f^-1,g=!0);let m=[],b=[];if(a.push(f*3,f*3+1,f*3+2),e.color){let S=Kc(p,i,f,e.color);l.push(S[0],S[1],S[2])}if(e.skeleton){if(e.weightTable[f]!==void 0&&e.weightTable[f].forEach(function(S){b.push(S.weight),m.push(S.id)}),b.length>4){s||(console.warn("THREE.FBXLoader: Vertex has more than 4 skinning weights assigned to vertex. Deleting additional weights."),s=!0);let S=[0,0,0,0],x=[0,0,0,0];b.forEach(function(E,M){let C=E,v=m[M];x.forEach(function(A,I,P){if(C>A){P[I]=C,C=A;let L=S[I];S[I]=v,v=L}})}),m=S,b=x}for(;b.length<4;)b.push(0),m.push(0);for(let S=0;S<4;++S)h.push(b[S]),u.push(m[S])}if(e.normal){let S=Kc(p,i,f,e.normal);o.push(S[0],S[1],S[2])}e.material&&e.material.mappingType!=="AllSame"&&(y=Kc(p,i,f,e.material)[0],y<0&&(d.negativeMaterialIndices=!0,y=0)),e.uv&&e.uv.forEach(function(S,x){let E=Kc(p,i,f,S);c[x]===void 0&&(c[x]=[]),c[x].push(E[0]),c[x].push(E[1])}),n++,g&&(d.genFace(t,e,a,y,o,l,c,h,u,n),i++,n=0,a=[],o=[],l=[],c=[],h=[],u=[])}),t}getNormalNewell(e){let t=new T(0,0,0);for(let i=0;i<e.length;i++){let n=e[i],s=e[(i+1)%e.length];t.x+=(n.y-s.y)*(n.z+s.z),t.y+=(n.z-s.z)*(n.x+s.x),t.z+=(n.x-s.x)*(n.y+s.y)}return t.normalize(),t}getNormalTangentAndBitangent(e){let t=this.getNormalNewell(e),n=(Math.abs(t.z)>.5?new T(0,1,0):new T(0,0,1)).cross(t).normalize(),s=t.clone().cross(n).normalize();return{normal:t,tangent:n,bitangent:s}}flattenVertex(e,t,i){return new ve(e.dot(t),e.dot(i))}genFace(e,t,i,n,s,a,o,l,c,h){let u;if(h>3){let d=[],f=t.baseVertexPositions||t.vertexPositions;for(let m=0;m<i.length;m+=3)d.push(new T(f[i[m]],f[i[m+1]],f[i[m+2]]));let{tangent:p,bitangent:y}=this.getNormalTangentAndBitangent(d),g=[];for(let m of d)g.push(this.flattenVertex(m,p,y));u=Oa.triangulateShape(g,[])}else u=[[0,1,2]];for(let[d,f,p]of u)e.vertex.push(t.vertexPositions[i[d*3]]),e.vertex.push(t.vertexPositions[i[d*3+1]]),e.vertex.push(t.vertexPositions[i[d*3+2]]),e.vertex.push(t.vertexPositions[i[f*3]]),e.vertex.push(t.vertexPositions[i[f*3+1]]),e.vertex.push(t.vertexPositions[i[f*3+2]]),e.vertex.push(t.vertexPositions[i[p*3]]),e.vertex.push(t.vertexPositions[i[p*3+1]]),e.vertex.push(t.vertexPositions[i[p*3+2]]),t.skeleton&&(e.vertexWeights.push(l[d*4]),e.vertexWeights.push(l[d*4+1]),e.vertexWeights.push(l[d*4+2]),e.vertexWeights.push(l[d*4+3]),e.vertexWeights.push(l[f*4]),e.vertexWeights.push(l[f*4+1]),e.vertexWeights.push(l[f*4+2]),e.vertexWeights.push(l[f*4+3]),e.vertexWeights.push(l[p*4]),e.vertexWeights.push(l[p*4+1]),e.vertexWeights.push(l[p*4+2]),e.vertexWeights.push(l[p*4+3]),e.weightsIndices.push(c[d*4]),e.weightsIndices.push(c[d*4+1]),e.weightsIndices.push(c[d*4+2]),e.weightsIndices.push(c[d*4+3]),e.weightsIndices.push(c[f*4]),e.weightsIndices.push(c[f*4+1]),e.weightsIndices.push(c[f*4+2]),e.weightsIndices.push(c[f*4+3]),e.weightsIndices.push(c[p*4]),e.weightsIndices.push(c[p*4+1]),e.weightsIndices.push(c[p*4+2]),e.weightsIndices.push(c[p*4+3])),t.color&&(e.colors.push(a[d*3]),e.colors.push(a[d*3+1]),e.colors.push(a[d*3+2]),e.colors.push(a[f*3]),e.colors.push(a[f*3+1]),e.colors.push(a[f*3+2]),e.colors.push(a[p*3]),e.colors.push(a[p*3+1]),e.colors.push(a[p*3+2])),t.material&&t.material.mappingType!=="AllSame"&&(e.materialIndex.push(n),e.materialIndex.push(n),e.materialIndex.push(n)),t.normal&&(e.normal.push(s[d*3]),e.normal.push(s[d*3+1]),e.normal.push(s[d*3+2]),e.normal.push(s[f*3]),e.normal.push(s[f*3+1]),e.normal.push(s[f*3+2]),e.normal.push(s[p*3]),e.normal.push(s[p*3+1]),e.normal.push(s[p*3+2])),t.uv&&t.uv.forEach(function(y,g){e.uvs[g]===void 0&&(e.uvs[g]=[]),e.uvs[g].push(o[g][d*2]),e.uvs[g].push(o[g][d*2+1]),e.uvs[g].push(o[g][f*2]),e.uvs[g].push(o[g][f*2+1]),e.uvs[g].push(o[g][p*2]),e.uvs[g].push(o[g][p*2+1])})}addMorphTargets(e,t,i,n){if(i.length===0)return;e.morphTargetsRelative=!0,e.morphAttributes.position=[];let s=n.clone().setPosition(0,0,0),a=this;i.forEach(function(o){o.rawTargets.forEach(function(l){let c=Ke.Objects.Geometry[l.geoID];c!==void 0&&a.genMorphGeometry(e,t,c,s,l.name)})})}genMorphGeometry(e,t,i,n,s){let a=t.Vertices!==void 0?t.Vertices.a:[],o=t.PolygonVertexIndex!==void 0?t.PolygonVertexIndex.a:[],l=i.Vertices!==void 0?i.Vertices.a:[],c=i.Indexes!==void 0?i.Indexes.a:[],h=e.attributes.position.count*3,u=new Float32Array(h);for(let y=0;y<c.length;y++){let g=c[y]*3;u[g]=l[y*3],u[g+1]=l[y*3+1],u[g+2]=l[y*3+2]}let d={vertexIndices:o,vertexPositions:u,baseVertexPositions:a},f=this.genBuffers(d),p=new at(f.vertex,3);p.name=s||i.attrName,p.applyMatrix4(n),e.morphAttributes.position.push(p)}parseNormals(e){let t=e.MappingInformationType,i=e.ReferenceInformationType,n=e.Normals.a,s=[];return i==="IndexToDirect"&&("NormalIndex"in e?s=e.NormalIndex.a:"NormalsIndex"in e&&(s=e.NormalsIndex.a)),{dataSize:3,buffer:n,indices:s,mappingType:t,referenceType:i}}parseUVs(e){let t=e.MappingInformationType,i=e.ReferenceInformationType,n=e.UV.a,s=[];return i==="IndexToDirect"&&(s=e.UVIndex.a),{dataSize:2,buffer:n,indices:s,mappingType:t,referenceType:i}}parseVertexColors(e){let t=e.MappingInformationType,i=e.ReferenceInformationType,n=e.Colors.a,s=[];i==="IndexToDirect"&&(s=e.ColorIndex.a);for(let a=0,o=new Y;a<n.length;a+=4)o.fromArray(n,a),Ve.colorSpaceToWorking(o,pt),o.toArray(n,a);return{dataSize:4,buffer:n,indices:s,mappingType:t,referenceType:i}}parseMaterialIndices(e){let t=e.MappingInformationType,i=e.ReferenceInformationType;if(t==="NoMappingInformation")return{dataSize:1,buffer:[0],indices:[0],mappingType:"AllSame",referenceType:i};let n=e.Materials.a,s=[];for(let a=0;a<n.length;++a)s.push(a);return{dataSize:1,buffer:n,indices:s,mappingType:t,referenceType:i}}parseNurbsGeometry(e){let t=parseInt(e.Order);if(isNaN(t))return console.error("THREE.FBXLoader: Invalid Order %s given for geometry ID: %s",e.Order,e.id),new yt;let i=t-1,n=e.KnotVector.a,s=[],a=e.Points.a;for(let u=0,d=a.length;u<d;u+=4)s.push(new rt().fromArray(a,u));let o,l;if(e.Form==="Closed")s.push(s[0]);else if(e.Form==="Periodic"){o=i,l=n.length-1-o;for(let u=0;u<i;++u)s.push(s[u])}let h=new Zc(i,n,s,o,l).getPoints(s.length*12);return new yt().setFromPoints(h)}},Rd=class{parse(){let e=[],t=this.parseClips();if(t!==void 0)for(let i in t){let n=t[i],s=this.addClip(n);e.push(s)}return e}parseClips(){if(Ke.Objects.AnimationCurve===void 0)return;let e=this.parseAnimationCurveNodes();this.parseAnimationCurves(e);let t=this.parseAnimationLayers(e);return this.parseAnimStacks(t)}parseAnimationCurveNodes(){let e=Ke.Objects.AnimationCurveNode,t=new Map;for(let i in e){let n=e[i];if(n.attrName.match(/S|R|T|DeformPercent/)!==null){let s={id:n.id,attr:n.attrName,curves:{}};t.set(s.id,s)}}return t}parseAnimationCurves(e){let t=Ke.Objects.AnimationCurve;for(let i in t){let n={id:t[i].id,times:t[i].KeyTime.a.map(v1),values:t[i].KeyValueFloat.a},s=Wt.get(n.id);if(s!==void 0){let a=s.parents[0].ID,o=s.parents[0].relationship;o.match(/X/)?e.get(a).curves.x=n:o.match(/Y/)?e.get(a).curves.y=n:o.match(/Z/)?e.get(a).curves.z=n:o.match(/DeformPercent/)&&e.has(a)&&(e.get(a).curves.morph=n)}}}parseAnimationLayers(e){let t=Ke.Objects.AnimationLayer,i=new Map;for(let n in t){let s=[],a=Wt.get(parseInt(n));a!==void 0&&(a.children.forEach(function(l,c){if(e.has(l.ID)){let h=e.get(l.ID);if(h.curves.x!==void 0||h.curves.y!==void 0||h.curves.z!==void 0){if(s[c]===void 0){let u=Wt.get(l.ID).parents.filter(function(f){return f.relationship!==void 0});if(u.length===0)return;let d=u[0].ID;if(d!==void 0){let f=Ke.Objects.Model[d.toString()];if(f===void 0){console.warn("THREE.FBXLoader: Encountered a unused curve.",l);return}let p={modelName:f.attrName?ft.sanitizeNodeName(f.attrName):"",ID:f.id,initialPosition:[0,0,0],initialRotation:[0,0,0],initialScale:[1,1,1]};ci.traverse(function(y){y.ID===f.id&&(p.transform=y.matrix,y.userData.transformData&&(p.eulerOrder=y.userData.transformData.eulerOrder,y.userData.transformData.rotation&&(p.initialRotation=y.userData.transformData.rotation)))}),p.transform||(p.transform=new Ae),"PreRotation"in f&&(p.preRotation=f.PreRotation.value),"PostRotation"in f&&(p.postRotation=f.PostRotation.value),s[c]=p}}s[c]&&(s[c][h.attr]=h)}else if(h.curves.morph!==void 0){if(s[c]===void 0){let u=Wt.get(l.ID).parents.filter(function(b){return b.relationship!==void 0});if(u.length===0)return;let d=u[0].ID,f=Wt.get(d).parents[0].ID,p=Wt.get(f).parents[0].ID,y=Wt.get(p).parents[0].ID,g=Ke.Objects.Model[y],m={modelName:g.attrName?ft.sanitizeNodeName(g.attrName):"",morphName:Ke.Objects.Deformer[d].attrName};s[c]=m}s[c][h.attr]=h}}}),i.set(parseInt(n),s))}return i}parseAnimStacks(e){let t=Ke.Objects.AnimationStack,i={};for(let n in t){let s=Wt.get(parseInt(n)).children;s.length>1&&console.warn("THREE.FBXLoader: Encountered an animation stack with multiple layers, this is currently not supported. Ignoring subsequent layers.");let a=e.get(s[0].ID);i[n]={name:t[n].attrName,layer:a}}return i}addClip(e){let t=[],i=this;return e.layer.forEach(function(n){t=t.concat(i.generateTracks(n))}),new Ks(e.name,-1,t)}generateTracks(e){let t=[],i=new T,n=new T;if(e.transform&&e.transform.decompose(i,new st,n),i=i.toArray(),n=n.toArray(),e.T!==void 0&&Object.keys(e.T.curves).length>0){let s=this.generateVectorTrack(e.modelName,e.T.curves,i,"position");s!==void 0&&t.push(s)}if(e.R!==void 0&&Object.keys(e.R.curves).length>0){let s=this.generateRotationTrack(e.modelName,e.R.curves,e.preRotation,e.postRotation,e.eulerOrder,e.initialRotation);s!==void 0&&t.push(s)}if(e.S!==void 0&&Object.keys(e.S.curves).length>0){let s=this.generateVectorTrack(e.modelName,e.S.curves,n,"scale");s!==void 0&&t.push(s)}if(e.DeformPercent!==void 0){let s=this.generateMorphTrack(e);s!==void 0&&t.push(s)}return t}generateVectorTrack(e,t,i,n){let s=this.getTimesForAllAxes(t),a=this.getKeyframeTrackValues(s,t,i);return new Zs(e+"."+n,s,a)}generateRotationTrack(e,t,i,n,s,a){let o,l;if(t.x!==void 0||t.y!==void 0||t.z!==void 0){let f=this.getTimesForAllAxes(t);if(f.length>0){let p=a||[0,0,0],y=this.synchronizeCurve(t.x,f,p[0]),g=this.synchronizeCurve(t.y,f,p[1]),m=this.synchronizeCurve(t.z,f,p[2]),b=this.interpolateRotations(y,g,m,s);o=b[0],l=b[1]}}let c=To(0);i!==void 0&&(i=i.map(je.degToRad),i.push(c),i=new Ht().fromArray(i),i=new st().setFromEuler(i)),n!==void 0&&(n=n.map(je.degToRad),n.push(c),n=new Ht().fromArray(n),n=new st().setFromEuler(n).invert());let h=new st,u=new Ht,d=[];if(!(!l||!o)){for(let f=0;f<l.length;f+=3)u.set(l[f],l[f+1],l[f+2],s),h.setFromEuler(u),i!==void 0&&h.premultiply(i),n!==void 0&&h.multiply(n),f>2&&new st().fromArray(d,(f-3)/3*4).dot(h)<0&&h.set(-h.x,-h.y,-h.z,-h.w),h.toArray(d,f/3*4);return new gs(e+".quaternion",o,d)}}generateMorphTrack(e){let t=e.DeformPercent.curves.morph,i=t.values.map(function(s){return s/100}),n=ci.getObjectByName(e.modelName).morphTargetDictionary[e.morphName];return new ms(e.modelName+".morphTargetInfluences["+n+"]",t.times,i)}getTimesForAllAxes(e){let t=[];if(e.x!==void 0&&(t=t.concat(e.x.times)),e.y!==void 0&&(t=t.concat(e.y.times)),e.z!==void 0&&(t=t.concat(e.z.times)),t=t.sort(function(i,n){return i-n}),t.length>1){let i=1,n=t[0];for(let s=1;s<t.length;s++){let a=t[s];a!==n&&(t[i]=a,n=a,i++)}t=t.slice(0,i)}return t}getKeyframeTrackValues(e,t,i){let n=i,s=[],a=-1,o=-1,l=-1;return e.forEach(function(c){if(t.x&&(a=t.x.times.indexOf(c)),t.y&&(o=t.y.times.indexOf(c)),t.z&&(l=t.z.times.indexOf(c)),a!==-1){let h=t.x.values[a];s.push(h),n[0]=h}else s.push(n[0]);if(o!==-1){let h=t.y.values[o];s.push(h),n[1]=h}else s.push(n[1]);if(l!==-1){let h=t.z.values[l];s.push(h),n[2]=h}else s.push(n[2])}),s}synchronizeCurve(e,t,i){if(e===void 0)return{times:t,values:t.map(()=>i)};if(e.times.length===t.length)return e;let n=[];for(let s=0;s<t.length;s++)n.push(this.sampleCurveValue(e,t[s],i));return{times:t,values:n}}sampleCurveValue(e,t,i){let n=e.times,s=e.values;if(t<=n[0])return s[0];if(t>=n[n.length-1])return s[s.length-1];for(let a=0;a<n.length-1;a++)if(t>=n[a]&&t<=n[a+1]){if(n[a]===t)return s[a];let o=(t-n[a])/(n[a+1]-n[a]);return s[a]*(1-o)+s[a+1]*o}return i}interpolateRotations(e,t,i,n){let s=[],a=[];s.push(e.times[0]),a.push(je.degToRad(e.values[0])),a.push(je.degToRad(t.values[0])),a.push(je.degToRad(i.values[0]));for(let o=1;o<e.values.length;o++){let l=[e.values[o-1],t.values[o-1],i.values[o-1]];if(isNaN(l[0])||isNaN(l[1])||isNaN(l[2]))continue;let c=l.map(je.degToRad),h=[e.values[o],t.values[o],i.values[o]];if(isNaN(h[0])||isNaN(h[1])||isNaN(h[2]))continue;let u=h.map(je.degToRad),d=[h[0]-l[0],h[1]-l[1],h[2]-l[2]],f=[Math.abs(d[0]),Math.abs(d[1]),Math.abs(d[2])];if(f[0]>=180||f[1]>=180||f[2]>=180){let y=Math.max(...f)/180,g=new Ht(...c,n),m=new Ht(...u,n),b=new st().setFromEuler(g),S=new st().setFromEuler(m);b.dot(S)<0&&S.set(-S.x,-S.y,-S.z,-S.w);let x=e.times[o-1],E=e.times[o]-x,M=new st,C=new Ht;for(let v=0;v<1;v+=1/y)M.copy(b.clone().slerp(S.clone(),v)),s.push(x+v*E),C.setFromQuaternion(M,n),a.push(C.x),a.push(C.y),a.push(C.z)}else s.push(e.times[o]),a.push(je.degToRad(e.values[o])),a.push(je.degToRad(t.values[o])),a.push(je.degToRad(i.values[o]))}return[s,a]}},Pd=class{getPrevNode(){return this.nodeStack[this.currentIndent-2]}getCurrentNode(){return this.nodeStack[this.currentIndent-1]}getCurrentProp(){return this.currentProp}pushStack(e){this.nodeStack.push(e),this.currentIndent+=1}popStack(){this.nodeStack.pop(),this.currentIndent-=1}setCurrentProp(e,t){this.currentProp=e,this.currentPropName=t}parse(e){this.currentIndent=0,this.allNodes=new Qc,this.nodeStack=[],this.currentProp=[],this.currentPropName="";let t=this,i=e.split(/[\r\n]+/);return i.forEach(function(n,s){let a=n.match(/^[\s\t]*;/),o=n.match(/^[\s\t]*$/);if(a||o)return;let l=n.match("^\\t{"+t.currentIndent+"}(\\w+):(.*){",""),c=n.match("^\\t{"+t.currentIndent+"}(\\w+):[\\s\\t\\r\\n](.*)"),h=n.match("^\\t{"+(t.currentIndent-1)+"}}");l?t.parseNodeBegin(n,l):c?t.parseNodeProperty(n,c,i[++s]):h?t.popStack():n.match(/^[^\s\t}]/)&&t.parseNodePropertyContinued(n)}),this.allNodes}parseNodeBegin(e,t){let i=t[1].trim().replace(/^"/,"").replace(/"$/,""),n=t[2].split(",").map(function(l){return l.trim().replace(/^"/,"").replace(/"$/,"")}),s={name:i},a=this.parseNodeAttr(n),o=this.getCurrentNode();this.currentIndent===0?this.allNodes.add(i,s):i in o?(i==="PoseNode"?o.PoseNode.push(s):o[i].id!==void 0&&(o[i]={},o[i][o[i].id]=o[i]),a.id!==""&&(o[i][a.id]=s)):typeof a.id=="number"?(o[i]={},o[i][a.id]=s):i!=="Properties70"&&(i==="PoseNode"?o[i]=[s]:o[i]=s),typeof a.id=="number"&&(s.id=a.id),a.name!==""&&(s.attrName=a.name),a.type!==""&&(s.attrType=a.type),this.pushStack(s)}parseNodeAttr(e){let t=e[0];e[0]!==""&&(t=parseInt(e[0]),isNaN(t)&&(t=e[0]));let i="",n="";return e.length>1&&(i=e[1].replace(/^(\w+)::/,""),n=e[2]),{id:t,name:i,type:n}}parseNodeProperty(e,t,i){let n=t[1].replace(/^"/,"").replace(/"$/,"").trim(),s=t[2].replace(/^"/,"").replace(/"$/,"").trim();n==="Content"&&s===","&&(s=i.replace(/"/g,"").replace(/,$/,"").trim());let a=this.getCurrentNode();if(a.name==="Properties70"){this.parseNodeSpecialProperty(e,n,s);return}if(n==="C"){let l=s.split(",").slice(1),c=parseInt(l[0]),h=parseInt(l[1]),u=s.split(",").slice(3);u=u.map(function(d){return d.trim().replace(/^"/,"")}),n="connections",s=[c,h],_1(s,u),a[n]===void 0&&(a[n]=[])}n==="Node"&&(a.id=s),n in a&&Array.isArray(a[n])?a[n].push(s):n!=="a"?a[n]=s:a.a=s,this.setCurrentProp(a,n),n==="a"&&s.slice(-1)!==","&&(a.a=Ad(s))}parseNodePropertyContinued(e){let t=this.getCurrentNode();t.a+=e,e.slice(-1)!==","&&(t.a=Ad(t.a))}parseNodeSpecialProperty(e,t,i){let n=i.split('",').map(function(h){return h.trim().replace(/^\"/,"").replace(/\s/,"_")}),s=n[0],a=n[1],o=n[2],l=n[3],c=n[4];switch(a){case"int":case"enum":case"bool":case"ULongLong":case"double":case"Number":case"FieldOfView":c=parseFloat(c);break;case"Color":case"ColorRGB":case"Vector3D":case"Lcl_Translation":case"Lcl_Rotation":case"Lcl_Scaling":c=Ad(c);break}this.getPrevNode()[s]={type:a,type2:o,flag:l,value:c},this.setCurrentProp(this.getPrevNode(),s)}},Id=class{parse(e){let t=new jc(e);t.skip(23);let i=t.getUint32();if(i<6400)throw new Error("THREE.FBXLoader: FBX version not supported, FileVersion: "+i);let n=new Qc;for(;!this.endOfContent(t);){let s=this.parseNode(t,i);s!==null&&n.add(s.name,s)}return n}endOfContent(e){return e.size()%16===0?(e.getOffset()+160+16&-16)>=e.size():e.getOffset()+160+16>=e.size()}parseNode(e,t){let i={},n=t>=7500?e.getUint64():e.getUint32(),s=t>=7500?e.getUint64():e.getUint32();t>=7500?e.getUint64():e.getUint32();let a=e.getUint8(),o=e.getString(a);if(n===0)return null;let l=[];for(let d=0;d<s;d++)l.push(this.parseProperty(e));let c=l.length>0?l[0]:"",h=l.length>1?l[1]:"",u=l.length>2?l[2]:"";for(i.singleProperty=s===1&&e.getOffset()===n;n>e.getOffset();){let d=this.parseNode(e,t);d!==null&&this.parseSubNode(o,i,d)}return i.propertyList=l,typeof c=="number"&&(i.id=c),h!==""&&(i.attrName=h),u!==""&&(i.attrType=u),o!==""&&(i.name=o),i}parseSubNode(e,t,i){if(i.singleProperty===!0){let n=i.propertyList[0];Array.isArray(n)?(t[i.name]=i,i.a=n):t[i.name]=n}else if(e==="Connections"&&i.name==="C"){let n=[];i.propertyList.forEach(function(s,a){a!==0&&n.push(s)}),t.connections===void 0&&(t.connections=[]),t.connections.push(n)}else if(i.name==="Properties70")Object.keys(i).forEach(function(s){t[s]=i[s]});else if(e==="Properties70"&&i.name==="P"){let n=i.propertyList[0],s=i.propertyList[1],a=i.propertyList[2],o=i.propertyList[3],l;n.indexOf("Lcl ")===0&&(n=n.replace("Lcl ","Lcl_")),s.indexOf("Lcl ")===0&&(s=s.replace("Lcl ","Lcl_")),s==="Color"||s==="ColorRGB"||s==="Vector"||s==="Vector3D"||s.indexOf("Lcl_")===0?l=[i.propertyList[4],i.propertyList[5],i.propertyList[6]]:l=i.propertyList[4],t[n]={type:s,type2:a,flag:o,value:l}}else t[i.name]===void 0?typeof i.id=="number"?(t[i.name]={},t[i.name][i.id]=i):t[i.name]=i:i.name==="PoseNode"?(Array.isArray(t[i.name])||(t[i.name]=[t[i.name]]),t[i.name].push(i)):t[i.name][i.id]===void 0&&(t[i.name][i.id]=i)}parseProperty(e){let t=e.getString(1),i;switch(t){case"C":return e.getBoolean();case"D":return e.getFloat64();case"F":return e.getFloat32();case"I":return e.getInt32();case"L":return e.getInt64();case"R":return i=e.getUint32(),e.getArrayBuffer(i);case"S":return i=e.getUint32(),e.getString(i);case"Y":return e.getInt16();case"b":case"c":case"d":case"f":case"i":case"l":let n=e.getUint32(),s=e.getUint32(),a=e.getUint32();if(s===0)switch(t){case"b":case"c":return e.getBooleanArray(n);case"d":return e.getFloat64Array(n);case"f":return e.getFloat32Array(n);case"i":return e.getInt32Array(n);case"l":return e.getInt64Array(n)}let o=Pm(new Uint8Array(e.getArrayBuffer(a))),l=new jc(o.buffer);switch(t){case"b":case"c":return l.getBooleanArray(n);case"d":return l.getFloat64Array(n);case"f":return l.getFloat32Array(n);case"i":return l.getInt32Array(n);case"l":return l.getInt64Array(n)}break;default:throw new Error("THREE.FBXLoader: Unknown property type "+t)}}},jc=class{constructor(e,t){this.dv=new DataView(e),this.offset=0,this.littleEndian=t!==void 0?t:!0,this._textDecoder=new TextDecoder}getOffset(){return this.offset}size(){return this.dv.buffer.byteLength}skip(e){this.offset+=e}getBoolean(){return(this.getUint8()&1)===1}getBooleanArray(e){let t=[];for(let i=0;i<e;i++)t.push(this.getBoolean());return t}getUint8(){let e=this.dv.getUint8(this.offset);return this.offset+=1,e}getInt16(){let e=this.dv.getInt16(this.offset,this.littleEndian);return this.offset+=2,e}getInt32(){let e=this.dv.getInt32(this.offset,this.littleEndian);return this.offset+=4,e}getInt32Array(e){let t=[];for(let i=0;i<e;i++)t.push(this.getInt32());return t}getUint32(){let e=this.dv.getUint32(this.offset,this.littleEndian);return this.offset+=4,e}getInt64(){let e,t;return this.littleEndian?(e=this.getUint32(),t=this.getUint32()):(t=this.getUint32(),e=this.getUint32()),t&2147483648?(t=~t&4294967295,e=~e&4294967295,e===4294967295&&(t=t+1&4294967295),e=e+1&4294967295,-(t*4294967296+e)):t*4294967296+e}getInt64Array(e){let t=[];for(let i=0;i<e;i++)t.push(this.getInt64());return t}getUint64(){let e,t;return this.littleEndian?(e=this.getUint32(),t=this.getUint32()):(t=this.getUint32(),e=this.getUint32()),t*4294967296+e}getFloat32(){let e=this.dv.getFloat32(this.offset,this.littleEndian);return this.offset+=4,e}getFloat32Array(e){let t=[];for(let i=0;i<e;i++)t.push(this.getFloat32());return t}getFloat64(){let e=this.dv.getFloat64(this.offset,this.littleEndian);return this.offset+=8,e}getFloat64Array(e){let t=[];for(let i=0;i<e;i++)t.push(this.getFloat64());return t}getArrayBuffer(e){let t=this.dv.buffer.slice(this.offset,this.offset+e);return this.offset+=e,t}getString(e){let t=this.offset,i=new Uint8Array(this.dv.buffer,t,e);this.skip(e);let n=i.indexOf(0);return n>=0&&(i=new Uint8Array(this.dv.buffer,t,n)),this._textDecoder.decode(i)}},Qc=class{add(e,t){this[e]=t}};function m1(r){let e="Kaydara FBX Binary  \0";return r.byteLength>=e.length&&e===Nm(r,0,e.length)}function g1(r){let e=["K","a","y","d","a","r","a","\\","F","B","X","\\","B","i","n","a","r","y","\\","\\"],t=0;function i(n){let s=r[n-1];return r=r.slice(t+n),t++,s}for(let n=0;n<e.length;++n)if(i(1)===e[n])return!1;return!0}function Fm(r){let e=/FBXVersion: (\d+)/,t=r.match(e);if(t)return parseInt(t[1]);throw new Error("THREE.FBXLoader: Cannot find the version number for the file given.")}function v1(r){return r/46186158e3}var y1=[];function Kc(r,e,t,i){let n;switch(i.mappingType){case"ByPolygonVertex":n=r;break;case"ByPolygon":n=e;break;case"ByVertice":n=t;break;case"AllSame":n=i.indices[0];break;default:console.warn("THREE.FBXLoader: unknown attribute mapping type "+i.mappingType)}i.referenceType==="IndexToDirect"&&(n=i.indices[n]);let s=n*i.dataSize,a=s+i.dataSize;return x1(y1,i.buffer,s,a)}var Td=new Ht,Kr=new T;function Um(r){let e=new Ae,t=new Ae,i=new Ae,n=new Ae,s=new Ae,a=new Ae,o=new Ae,l=new Ae,c=new Ae,h=new Ae,u=new Ae,d=new Ae,f=r.inheritType?r.inheritType:0;r.translation&&e.setPosition(Kr.fromArray(r.translation));let p=To(0);if(r.preRotation){let P=r.preRotation.map(je.degToRad);P.push(p),t.makeRotationFromEuler(Td.fromArray(P))}if(r.rotation){let P=r.rotation.map(je.degToRad);P.push(r.eulerOrder||p),i.makeRotationFromEuler(Td.fromArray(P))}if(r.postRotation){let P=r.postRotation.map(je.degToRad);P.push(p),n.makeRotationFromEuler(Td.fromArray(P)),n.invert()}r.scale&&s.scale(Kr.fromArray(r.scale)),r.scalingOffset&&o.setPosition(Kr.fromArray(r.scalingOffset)),r.scalingPivot&&a.setPosition(Kr.fromArray(r.scalingPivot)),r.rotationOffset&&l.setPosition(Kr.fromArray(r.rotationOffset)),r.rotationPivot&&c.setPosition(Kr.fromArray(r.rotationPivot)),r.parentMatrixWorld&&(u.copy(r.parentMatrix),h.copy(r.parentMatrixWorld));let y=t.clone().multiply(i).multiply(n),g=new Ae;g.extractRotation(h);let m=new Ae;m.copyPosition(h);let b=m.clone().invert().multiply(h),S=g.clone().invert().multiply(b),x=s,E=new Ae;if(f===0)E.copy(g).multiply(y).multiply(S).multiply(x);else if(f===1)E.copy(g).multiply(S).multiply(y).multiply(x);else{let L=new Ae().scale(new T().setFromMatrixScale(u)).clone().invert(),B=S.clone().multiply(L);E.copy(g).multiply(y).multiply(B).multiply(x)}let M=c.clone().invert(),C=a.clone().invert(),v=e.clone().multiply(l).multiply(c).multiply(t).multiply(i).multiply(n).multiply(M).multiply(o).multiply(a).multiply(s).multiply(C),A=new Ae().copyPosition(v),I=h.clone().multiply(A);return d.copyPosition(I),v=d.clone().multiply(E),v.premultiply(h.invert()),v}function To(r){r=r||0;let e=["ZYX","YZX","XZY","ZXY","YXZ","XYZ"];return r===6?(console.warn("THREE.FBXLoader: unsupported Euler Order: Spherical XYZ. Animations and rotations may be incorrect."),e[0]):e[r]}function Ad(r){return r.split(",").map(function(t){return parseFloat(t)})}function Nm(r,e,t){return e===void 0&&(e=0),t===void 0&&(t=r.byteLength),new TextDecoder().decode(new Uint8Array(r,e,t))}function _1(r,e){for(let t=0,i=r.length,n=e.length;t<n;t++,i++)r[i]=e[t]}function x1(r,e,t,i){for(let n=t,s=0;n<i;n++,s++)r[s]=e[n];return r}var eh=class extends Ga{constructor(e){super(e),this.type=zt}parse(e){let a=function(v,A){switch(v){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(A||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(A||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(A||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(A||""))}},u=function(v,A,I){A=A||1024;let L=v.pos,B=-1,k=0,U="",V=String.fromCharCode.apply(null,new Uint16Array(v.subarray(L,L+128)));for(;0>(B=V.indexOf(`
`))&&k<A&&L<v.byteLength;)U+=V,k+=V.length,L+=128,V=String.fromCharCode.apply(null,new Uint16Array(v.subarray(L,L+128)));return-1<B?(I!==!1&&(v.pos+=k+B+1),U+V.slice(0,B)):!1},d=function(v){let A=/^#\?(\S+)/,I=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,P=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,L=/^\s*FORMAT=(\S+)\s*$/,B=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,k={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},U,V;for((v.pos>=v.byteLength||!(U=u(v)))&&a(1,"no header found"),(V=U.match(A))||a(3,"bad initial token"),k.valid|=1,k.programtype=V[1],k.string+=U+`
`;U=u(v),U!==!1;){if(k.string+=U+`
`,U.charAt(0)==="#"){k.comments+=U+`
`;continue}if((V=U.match(I))&&(k.gamma=parseFloat(V[1])),(V=U.match(P))&&(k.exposure=parseFloat(V[1])),(V=U.match(L))&&(k.valid|=2,k.format=V[1]),(V=U.match(B))&&(k.valid|=4,k.height=parseInt(V[1],10),k.width=parseInt(V[2],10)),k.valid&2&&k.valid&4)break}return k.valid&2||a(3,"missing format specifier"),k.valid&4||a(3,"missing image size specifier"),k},f=function(v,A,I){let P=A;if(P<8||P>32767||v[0]!==2||v[1]!==2||v[2]&128)return new Uint8Array(v);P!==(v[2]<<8|v[3])&&a(3,"wrong scanline width");let L=new Uint8Array(4*A*I);L.length||a(4,"unable to allocate buffer space");let B=0,k=0,U=4*P,V=new Uint8Array(4),X=new Uint8Array(U),Q=I;for(;Q>0&&k<v.byteLength;){k+4>v.byteLength&&a(1),V[0]=v[k++],V[1]=v[k++],V[2]=v[k++],V[3]=v[k++],(V[0]!=2||V[1]!=2||(V[2]<<8|V[3])!=P)&&a(3,"bad rgbe scanline format");let ie=0,le;for(;ie<U&&k<v.byteLength;){le=v[k++];let fe=le>128;if(fe&&(le-=128),(le===0||ie+le>U)&&a(3,"bad scanline data"),fe){let ze=v[k++];for(let xt=0;xt<le;xt++)X[ie++]=ze}else X.set(v.subarray(k,k+le),ie),ie+=le,k+=le}let ye=P;for(let fe=0;fe<ye;fe++){let ze=0;L[B]=X[fe+ze],ze+=P,L[B+1]=X[fe+ze],ze+=P,L[B+2]=X[fe+ze],ze+=P,L[B+3]=X[fe+ze],B+=4}Q--}return L},p=function(v,A,I,P){let L=v[A+3],B=Math.pow(2,L-128)/255;I[P+0]=v[A+0]*B,I[P+1]=v[A+1]*B,I[P+2]=v[A+2]*B,I[P+3]=1},y=function(v,A,I,P){let L=v[A+3],B=Math.pow(2,L-128)/255;I[P+0]=hs.toHalfFloat(Math.min(v[A+0]*B,65504)),I[P+1]=hs.toHalfFloat(Math.min(v[A+1]*B,65504)),I[P+2]=hs.toHalfFloat(Math.min(v[A+2]*B,65504)),I[P+3]=hs.toHalfFloat(1)},g=new Uint8Array(e);g.pos=0;let m=d(g),b=m.width,S=m.height,x=f(g.subarray(g.pos),b,S),E,M,C;switch(this.type){case mi:C=x.length/4;let v=new Float32Array(C*4);for(let I=0;I<C;I++)p(x,I*4,v,I*4);E=v,M=mi;break;case zt:C=x.length/4;let A=new Uint16Array(C*4);for(let I=0;I<C;I++)y(x,I*4,A,I*4);E=A,M=zt;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:b,height:S,data:E,header:m.string,gamma:m.gamma,exposure:m.exposure,type:M,colorSpace:Gs,minFilter:Ut,magFilter:Ut,generateMipmaps:!1,flipY:!0}}setDataType(e){return this.type=e,this}};var b1="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",S1=/(^|\/)[A-Za-z]:[\\/]|^\\\\/,th=class{constructor(){this.manager=new Ur,this.manager.setURLModifier(e=>S1.test(e)?b1:e),this.fbx=new Jc(this.manager),this.hdr=new eh(this.manager),this.texture=new Js(this.manager),this._onProgress=null,this._loaded=0,this._total=0,this._settleWaiters=[],this.manager.onStart=(e,t,i)=>{this._loaded=t,this._total=i},this.manager.onProgress=(e,t,i)=>{this._loaded=t,this._total=i,this._onProgress?.(i?t/i:0,e)},this.manager.onLoad=()=>{this._loaded=this._total,this._settleWaiters.splice(0).forEach(e=>e())},this.manager.onError=e=>console.error(`[AssetLoader] failed: ${e}`)}onProgress(e){this._onProgress=e}settled(){return this._total===0||this._loaded>=this._total?Promise.resolve():new Promise(e=>this._settleWaiters.push(e))}loadFBX(e){return new Promise((t,i)=>{this.fbx.load(encodeURI(e),t,n=>{n.lengthComputable&&this._onProgress?.(n.loaded/n.total,e)},i)})}loadTexture(e){return new Promise((t,i)=>{this.texture.load(encodeURI(e),t,void 0,i)})}loadHDR(e){return new Promise((t,i)=>{this.hdr.load(encodeURI(e),t,void 0,i)})}};function Om(r){if(r){if(Array.isArray(r))return r.forEach(Om);for(let e of Object.keys(r)){let t=r[e];t&&t.isTexture&&t.dispose()}if(r.uniforms)for(let e of Object.keys(r.uniforms)){let t=r.uniforms[e]?.value;t&&t.isTexture&&t.userData?.ownedByMaterial&&t.dispose()}r.dispose()}}function km(r){r&&(r.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&Om(e.material)}),r.parent?.remove(r))}var Dd=je.DEG2RAD,w1=Math.PI*2,Bm={Hips:{rot:[["right",10]]},Spine:{dir:[.07,1,0]},Spine1:{dir:[.02,1,0]},Spine2:{dir:[-.02,1,0],child:"Neck"},Neck:{dir:[.09,1,0]},Head:{dir:[.17,1,0]}},M1={UpLeg:{dir:[.58,-.05,.72],twist:16},Leg:{dir:[-.24,-.08,-.94]},Foot:{dir:[.3,.12,-.94],twist:-90},ToeBase:{dir:[.42,.1,-.9]},Shoulder:{dir:[.05,-.14,.98]},Arm:{dir:[.1,-.88,.46],twist:-10},ForeArm:{dir:[.6,-.52,.6]},Hand:{dir:[.88,-.12,.46],twist:-78,child:"HandMiddle1"},...T1()};function T1(){let r={Index:[14,20,12],Middle:[18,24,14],Ring:[22,28,16],Pinky:[26,32,18]},e={HandThumb1:{rot:[["up",-14],["forward",-8]]},HandThumb2:{rot:[["forward",-12]]},HandThumb3:{rot:[["forward",-8]]}};for(let[t,i]of Object.entries(r))i.forEach((n,s)=>{e[`Hand${t}${s+1}`]={rot:[["forward",-n]]}});return e}var A1={Spine:.5,Spine1:.7,Spine2:.6,Neck:-.35,Head:-.3,LeftShoulder:.4,RightShoulder:.4},Jr=new T,Ao=new T,En=new T,zm=new T,Vm=new T,Cn=new st,Eo=new st,ih=new st,nh=new st,sh=class{constructor(e){this.model=e,this.bones=new Map,this.rest=new Map,this.entries=[],this.hips=null,this.hipsTarget=new T,this.skin=null,this.skinStride=1,this.valid=!1,this._tuning=null,this._collect(),this.valid&&this.build()}_collect(){if(this.model.updateMatrixWorld(!0),this.modelBaseY=this.model.getWorldPosition(new T).y,this.model.traverse(i=>{if(i.isSkinnedMesh&&!this.skin&&(this.skin=i,this.skinStride=Math.max(1,Math.ceil(i.geometry.attributes.position.count/12e3))),!i.isBone)return;let n=i.name.split(":").pop().replace(/^mixamorig/i,"");this.bones.has(n)||this.bones.set(n,i),this.rest.set(i,{quaternion:i.quaternion.clone(),position:i.position.clone(),world:i.getWorldQuaternion(new st)});let s=E1(n);s&&this.entries.push({bone:i,short:n,...s,target:new st})}),this.hips=this.bones.get("Hips")??null,!this.hips||this.entries.length===0){console.warn("[SittingPose] rig does not look like a Mixamo skeleton \u2014 sitting disabled");return}this.up=new T(0,1,0),this.forward=new T(0,0,1);let e=this.bones.get("LeftFoot"),t=this.bones.get("LeftToeBase");e&&t&&(t.getWorldPosition(Jr).sub(e.getWorldPosition(En)).setY(0),Jr.lengthSq()>1e-6&&this.forward.copy(Jr).normalize()),this.left=new T().crossVectors(this.up,this.forward).normalize(),this.axes={forward:this.forward,up:this.up,left:this.left,right:this.left.clone().negate()},this.hipsRest=this.rest.get(this.hips).position.clone(),this.valid=!0}get stale(){let e=D.character,t=this._tuning;return!t||t.legSpread!==e.legSpread||t.torsoLean!==e.torsoLean||t.seatClearance!==e.seatClearance||t.handsOnKnees!==e.handsOnKnees||t.handHeight!==e.handHeight}build(){let e=D.character;this._tuning={legSpread:e.legSpread,torsoLean:e.torsoLean,seatClearance:e.seatClearance,handsOnKnees:e.handsOnKnees,handHeight:e.handHeight},this._restore();for(let t of this.entries)this._applySpec(t);this._ground(),e.handsOnKnees&&this._solveArms();for(let t of this.entries)t.target.copy(t.bone.quaternion);this.hipsTarget.copy(this.hips.position),this._prepareBreathing(),this._restore()}_restore(){for(let[e,t]of this.rest)e.quaternion.copy(t.quaternion),e.position.copy(t.position);this.model.updateMatrixWorld(!0)}_applySpec(e){let{bone:t,spec:i,sign:n}=e;if(i.dir){let s=this._childOf(e);s&&(Jr.set(0,0,0).addScaledVector(this.forward,i.dir[0]).addScaledVector(this.up,i.dir[1]).addScaledVector(this.left,i.dir[2]*n),e.short.endsWith("UpLeg")&&Jr.addScaledVector(this.left,i.dir[2]*n*(D.character.legSpread-1)),this._orient(t,s,Jr.normalize(),(i.twist??0)*n))}i.rot&&this._rotate(t,i.rot,n),e.short==="Hips"&&D.character.torsoLean&&this._rotate(t,[["right",-D.character.torsoLean]],1)}_orient(e,t,i,n){t.getWorldPosition(Ao).sub(e.getWorldPosition(En)),!(Ao.lengthSq()<1e-10)&&(Ao.normalize(),e.getWorldQuaternion(Cn),Eo.setFromUnitVectors(Ao,i),n&&(ih.setFromAxisAngle(i,n*Dd),Eo.premultiply(ih)),Cn.premultiply(Eo),e.parent.getWorldQuaternion(nh).invert(),e.quaternion.copy(nh.multiply(Cn)),e.updateMatrixWorld(!0))}_rotate(e,t,i){let n=this.rest.get(e).world;nh.copy(n).invert(),e.getWorldQuaternion(Cn);for(let[s,a]of t){let o=s==="right"?1:i;zm.copy(this.axes[s]).applyQuaternion(nh),Eo.setFromAxisAngle(zm,a*o*Dd),Cn.multiply(Eo)}e.parent.getWorldQuaternion(ih).invert(),e.quaternion.copy(ih.multiply(Cn)),e.updateMatrixWorld(!0)}_childOf(e){if(e.spec.child){let t=this.bones.get(e.side+e.spec.child)??this.bones.get(e.spec.child);if(t)return t}return e.bone.children.find(t=>t.isBone)??null}_ground(){this.model.updateMatrixWorld(!0);let e=this._lowestPoint();if(!Number.isFinite(e))return;let t=this.model.getWorldPosition(Ao).y-this.modelBaseY;this.hips.parent.matrixWorld.decompose(En,Cn,Vm);let i=Math.max(1e-6,Vm.y);this.hips.position.y=this.hipsRest.y+(D.character.seatClearance-(e-t))/i,this.model.updateMatrixWorld(!0)}_lowestPoint(){if(!this.skin)return 1/0;let e=this.skin.geometry.attributes.position,t=1/0;for(let i=0;i<e.count;i+=this.skinStride)En.fromBufferAttribute(e,i),this.skin.applyBoneTransform(i,En).applyMatrix4(this.skin.matrixWorld),En.y<t&&(t=En.y);return t}_solveArms(){for(let e of["Left","Right"]){let t=this.bones.get(`${e}Arm`),i=this.bones.get(`${e}ForeArm`),n=this.bones.get(`${e}Hand`),s=this.bones.get(`${e}Leg`);if(!t||!i||!n||!s)continue;let a=e==="Left"?1:-1,o=t.getWorldPosition(new T),l=i.getWorldPosition(new T).distanceTo(o),c=n.getWorldPosition(new T).distanceTo(i.getWorldPosition(En)),h=s.getWorldPosition(new T),u=h.clone().sub(s.parent.getWorldPosition(En)).normalize(),d=h.clone().addScaledVector(this.up,D.character.handHeight).addScaledVector(u,-.07),f=new T().subVectors(d,o),p=je.clamp(f.length(),Math.abs(l-c)+.001,l+c-.001);f.normalize();let y=new T().addScaledVector(this.left,.75*a).addScaledVector(this.forward,-.66);y.addScaledVector(f,-y.dot(f)),y.lengthSq()<1e-8&&y.copy(this.up),y.normalize();let g=(l*l-c*c+p*p)/(2*p),m=Math.sqrt(Math.max(0,l*l-g*g)),b=o.clone().addScaledVector(f,g).addScaledVector(y,m);this._orient(t,i,b.clone().sub(o).normalize(),0),this._orient(i,n,d.clone().sub(i.getWorldPosition(En)).normalize(),0);let S=this.entries.find(x=>x.bone===n);S&&this._applySpec(S)}}_prepareBreathing(){this.breath=[];for(let[e,t]of Object.entries(A1)){let i=this.bones.get(e);if(!i)continue;let n=this.axes.right.clone().applyQuaternion(Cn.copy(this.rest.get(i).world).invert());this.breath.push({bone:i,axis:n,amount:t*Dd})}}apply(e,t){if(!this.valid||e<=0)return;for(let a of this.entries)a.bone.quaternion.slerp(a.target,e);this.hips.position.lerp(this.hipsTarget,e);let i=D.character,n=i.breathing*e;if(n<=0)return;let s=Math.sin(t*i.breathRate*w1);for(let{bone:a,axis:o,amount:l}of this.breath)Cn.setFromAxisAngle(o,s*l*n),a.quaternion.multiply(Cn);this.hips.position.y+=s*.004*n}};function E1(r){if(Bm[r])return{spec:Bm[r],sign:1,side:""};for(let e of["Left","Right"]){if(!r.startsWith(e))continue;let t=M1[r.slice(e.length)];if(t)return{spec:t,sign:e==="Left"?1:-1,side:e}}return null}var C1="./models/Standing Idle.fbx",R1="./angtexture.png",Gm=.01,P1=1.78,rh=class{constructor(e){this.environment=e,this.root=new Rt,this.root.name="Character",this.tilt=new Rt,this.tilt.name="CharacterTilt",this.root.add(this.tilt),this.mixer=null,this.actions=new Map,this.current=null,this.height=1.8,this.headPosition=new T(0,1.5,0),this.forwardAxis=new T(0,0,1),this.sitting=null,this._poseWeight=0,this._poseTime=0,this._poseBlend=null}async load(e){let[t,i]=await Promise.all([e.loadFBX(C1),e.loadTexture(R1)]);await e.settled(),i.colorSpace=pt,i.magFilter=Zt,i.minFilter=rn,i.generateMipmaps=!0,i.anisotropy=4,i.wrapS=vn,i.wrapT=vn,i.needsUpdate=!0,this.albedo=i,t.scale.setScalar(Gm),t.updateMatrixWorld(!0);let n=new Oi().setFromObject(t),s=new T,a=new T;n.getSize(s),t.scale.setScalar(Gm*(P1/Math.max(.001,s.y))),t.updateMatrixWorld(!0),n.setFromObject(t),n.getSize(s),n.getCenter(a),this.height=s.y,t.position.x-=a.x,t.position.z-=a.z,t.position.y-=n.min.y,this._prepareMaterials(t),this.tilt.add(t),this.model=t,this.headPosition.set(0,s.y*.86,0),this.sitting=new sh(t),this.sitting.valid&&this.forwardAxis.copy(this.sitting.forward),this.mixer=new Ka(t);let o=t.animations??[];return o.length===0?console.warn("[CharacterController] no animation clips found in the FBX"):(o.forEach((l,c)=>{let h=l.name&&l.name!=="mixamo.com"?l.name:c===0?"idle":`clip_${c}`,u=this.mixer.clipAction(l);u.setLoop(Ec,1/0),u.clampWhenFinished=!1,this.actions.set(h,u)}),this.play([...this.actions.keys()][0],0)),this}_prepareMaterials(e){let t=new Map;e.traverse(i=>{if(!i.isMesh&&!i.isSkinnedMesh)return;i.castShadow=!0,i.receiveShadow=!0,i.frustumCulled=!1,i.layers.set(Ye.WORLD),i.layers.enable(Ye.CONTACT);let s=(Array.isArray(i.material)?i.material:[i.material]).map(a=>{if(!a)return a;if(t.has(a))return t.get(a);let o=new Xn({name:a.name,color:16777215,map:this.albedo,normalMap:a.normalMap??null,roughness:.85,metalness:0,transparent:a.transparent??!1,opacity:a.opacity??1,side:a.side});return this.environment.registerShadowCaster(o),a.dispose(),t.set(a,o),o});i.material=Array.isArray(i.material)?s:s[0]})}play(e,t=.35){let i=this.actions.get(e);!i||i===this.current||(i.reset(),i.enabled=!0,i.setEffectiveTimeScale(1),i.setEffectiveWeight(1),this.current&&t>0&&i.crossFadeFrom(this.current,t,!0),i.play(),this.current=i)}setPose(e,t=null){return this._poseBlend=t,D.character.pose=e==="sitting"?"sitting":"idle",D.character.pose}togglePose(){return this.setPose(D.character.pose==="sitting"?"idle":"sitting")}get isSitting(){return D.character.pose==="sitting"}get poseWeight(){return this._poseWeight}setFacing(e){this.root.rotation.y=e}get facing(){return this.root.rotation.y}setLean(e){this.tilt.quaternion.setFromAxisAngle(this.forwardAxis,e)}resetPlacement(){this.root.position.y=0,this.setLean(0)}update(e){if(!this.mixer||(this.sitting?.valid&&this.sitting.stale&&this.sitting.build(),this.mixer.timeScale=D.global.animationSpeed,this.mixer.update(e),!this.sitting?.valid))return;this._poseTime+=e;let t=this.isSitting?1:0,i=e/Math.max(.001,this._poseBlend??D.character.blendTime);this._poseWeight=je.clamp(this._poseWeight+je.clamp(t-this._poseWeight,-i,i),0,1),this.sitting.apply(je.smoothstep(this._poseWeight,0,1),this._poseTime)}get position(){return this.root.position}dispose(){this.mixer?.stopAllAction(),this.mixer=null,this.actions.clear(),km(this.root)}};var hi=`
#ifndef COMMON_LIB_INCLUDED
#define COMMON_LIB_INCLUDED

#include <packing>

/**
 * Depth-based soft particle fade.
 * sceneDepth is a packed-RGBA depth prepass of the opaque scene.
 * Returns 0 where the fragment intersects geometry, 1 when well in front of it.
 */
float softFade(sampler2D sceneDepth, vec2 screenUV, float fragViewZ, float near, float far, float fadeDist) {
  float packed = unpackRGBAToDepth(texture2D(sceneDepth, screenUV));
  float sceneViewZ = perspectiveDepthToViewZ(packed, near, far);
  return clamp((fragViewZ - sceneViewZ) / max(fadeDist, 1e-4), 0.0, 1.0);
}

/** Standard Schlick-ish rim term. */
float fresnelTerm(vec3 viewDir, vec3 normal, float power, float scale) {
  return clamp(scale * pow(1.0 - abs(dot(normalize(viewDir), normalize(normal))), power), 0.0, 4.0);
}

/** Threshold dissolve with an emissive burn edge. Returns vec2(alphaMask, edge). */
vec2 dissolveMask(float noiseValue, float threshold, float edgeWidth) {
  float mask = step(threshold, noiseValue);
  float edge = smoothstep(threshold, threshold + edgeWidth, noiseValue) - mask;
  return vec2(mask, clamp(edge, 0.0, 1.0));
}

/** 4-stop gradient sampled by t in 0..1 (core \u2192 mid \u2192 edge \u2192 tail). */
vec3 gradient4(vec3 c0, vec3 c1, vec3 c2, vec3 c3, float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 a = mix(c0, c1, smoothstep(0.0, 0.34, t));
  vec3 b = mix(a, c2, smoothstep(0.30, 0.68, t));
  return mix(b, c3, smoothstep(0.64, 1.0, t));
}

/** Screen-space UV of the current fragment (needs the clip position). */
vec2 screenUVFromClip(vec4 clipPos) {
  return (clipPos.xy / clipPos.w) * 0.5 + 0.5;
}

/** Anti-aliased step using screen-space derivatives where available. */
float aastep(float threshold, float value) {
  float afwidth = fwidth(value) * 0.7;
  return smoothstep(threshold - afwidth, threshold + afwidth, value);
}

#endif
`;var ah=class extends We{constructor(){super({transparent:!0,depthWrite:!1,depthTest:!0,blending:Kt,side:At,toneMapped:!1,uniforms:ti({uColorInner:{value:new Y(.95,.99,1)},uColorOuter:{value:new Y(.36,.78,.93)},uOpacity:{value:1},uGlow:{value:1.35},uFresnel:{value:1.5},uSpin:{value:1.6},uBands:{value:7},uTwist:{value:2.4},uSharp:{value:.62},uTurbulence:{value:.5},uHaze:{value:.5},uWobble:{value:.08},uBirth:{value:1},uFade:{value:1}}),vertexShader:`
        uniform float uTime;
        uniform float uWobble;
        uniform float uBirth;

        varying vec3  vPosL;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vViewZ;

        ${_t}

        void main() {
          vPosL = normalize(position);

          // Two out-of-phase fields breathing over the surface. A ball of air
          // should never hold a clean analytic silhouette.
          float n = snoise(vPosL * 2.1 + vec3(0.0, uTime * 0.9, 0.0))
                  + 0.5 * snoise(vPosL * 4.3 - vec3(uTime * 1.5, 0.0, 0.0));
          vec3 pos = position * (1.0 + n * uWobble * 0.35 * uBirth);

          vec4 world = modelMatrix * vec4(pos, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = cameraPosition - world.xyz;

          vec4 mv = viewMatrix * world;
          vViewZ = mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3  uColorInner;
        uniform vec3  uColorOuter;
        uniform float uOpacity;
        uniform float uGlow;
        uniform float uFresnel;
        uniform float uSpin;
        uniform float uBands;
        uniform float uTwist;
        uniform float uSharp;
        uniform float uTurbulence;
        uniform float uHaze;
        uniform float uBirth;
        uniform float uFade;
        uniform float uShaderIntensity;
        uniform float uGlobalGlow;
        uniform vec2  uResolution;
        uniform sampler2D uSceneDepth;
        uniform float uCameraNear;
        uniform float uCameraFar;

        varying vec3  vPosL;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vViewZ;

        ${_t}
        ${hi}

        #define TAU 6.2831853

        void main() {
          vec3 p = normalize(vPosL);
          float lat = clamp(p.y, -1.0, 1.0);        // -1 / +1 at the spin poles
          float lon = atan(p.z, p.x);

          float fres = fresnelTerm(vViewDir, vNormalW, 2.1, 1.0) * uFresnel;

          // Streamline coordinate: constant along a curve that spirals from one
          // pole to the other. Adding time to it rolls the whole pattern.
          float phase = (lon / TAU) * uBands + uTwist * asin(lat) * uBands / TAU + uTime * uSpin * uBands;

          // Warp the lanes so the strands weave and bunch instead of sitting on
          // a regular grid.
          float warp = fbm3(p * 2.4 + vec3(0.0, uTime * 0.7, uTime * 0.25));
          phase += warp * uTurbulence;

          float d = abs(fract(phase) - 0.5) * 2.0;  // 0 on a strand, 1 between
          float w = max(mix(0.7, 0.12, clamp(uSharp, 0.0, 1.0)), fwidth(phase) * 1.6);
          float core = pow(1.0 - smoothstep(0.0, w, d), 1.7);
          float halo = (1.0 - smoothstep(0.0, min(1.0, w * 4.5), d)) * 0.32;

          // Strands dissolve and re-form as the ball turns, and no two carry the
          // same weight \u2014 a uniform set of arcs reads as a wireframe globe.
          float id = floor(phase);
          float life = fbm3(vec3(id * 3.7, lat * 2.2, uTime * 0.5));
          float alive = smoothstep(-0.35, 0.3, life) * mix(0.45, 1.0, hash11(id * 1.93));

          // The lanes converge at the poles, so fade them out there and put a
          // bright eye on the axis instead \u2014 exactly what the reference does.
          float polar = smoothstep(0.02, 0.42, 1.0 - abs(lat));
          float eye = pow(smoothstep(0.72, 1.0, abs(lat)), 1.6);

          // Milky vapour filling the gaps, so the ball reads as a body of air
          // rather than a set of lines floating in space.
          float hz = fbm3(p * 3.1 - vec3(uTime * 0.9, 0.0, 0.0));
          float haze = uHaze * (0.42 + 0.58 * smoothstep(-0.4, 0.6, hz));

          float strand = (core + halo) * alive * polar;
          float body = strand * (0.62 + fres * 0.55) + haze * (0.16 + fres * 0.42) + eye * 0.42;

          // Puff in from a bright shapeless blob, dissipate into haze.
          float alpha = body * uOpacity * mix(0.35, 1.0, uBirth) * uFade;

          vec2 screenUV = gl_FragCoord.xy / uResolution;
          alpha *= softFade(uSceneDepth, screenUV, vViewZ, uCameraNear, uCameraFar, 0.25);
          if (alpha < 0.004) discard;

          vec3 color = mix(uColorOuter, uColorInner, clamp(core * 1.1 + eye * 0.8 + fres * 0.4, 0.0, 1.0));
          color *= uGlow * uGlobalGlow * mix(0.7, 1.0, uShaderIntensity);

          gl_FragColor = vec4(color, alpha);
        }
      `})}sync(){let e=D.walk,t=D.global,i=this.uniforms;i.uColorInner.value.copy(se(e.colorInner)),i.uColorOuter.value.copy(se(e.colorOuter)),i.uOpacity.value=e.opacity*t.opacity,i.uGlow.value=e.glow,i.uFresnel.value=e.fresnel*t.fresnel,i.uSpin.value=e.spin*t.noiseSpeed,i.uBands.value=e.bands,i.uTwist.value=e.twist,i.uSharp.value=e.filamentSharp,i.uTurbulence.value=e.turbulence*t.turbulence,i.uHaze.value=e.haze,i.uWobble.value=e.wobble}};var ri=Object.freeze({SOFT:0,SMOKE:1,STREAK:2,LEAF:3,CHIP:4,RING:5}),Ld={start:3,origin:3,velocity:3,color:3,spawn:1,life:1,size:1,seed:1,spin:1},$A=new Y,Rn=new T,oh=class{constructor({name:e,capacity:t=2e3,shape:i=ri.SOFT,additive:n=!0,curl:s=!1,stretch:a=!1,swirl:o=!1,lit:l=!1,softFade:c=.6}){this.name=e,this.capacity=t,this.cursor=0;let h=new $a;h.setAttribute("position",new ct(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3)),h.setAttribute("uv",new ct(new Float32Array([0,0,1,0,1,1,0,1]),2)),h.setIndex(new ct(new Uint16Array([0,1,2,0,2,3]),1)),this.data={},this.attributes={};for(let[d,f]of Object.entries(Ld)){let p=new Float32Array(t*f),y=new qs(p,f).setUsage(wn);this.data[d]=p,this.attributes[d]=y,h.setAttribute(`a${d[0].toUpperCase()}${d.slice(1)}`,y)}this.data.life.fill(0),h.instanceCount=t,h.boundingSphere=new pi(new T,1e4),this.geometry=h;let u={SHAPE:i};s&&(u.USE_CURL=""),a&&(u.USE_STRETCH=""),o&&(u.USE_SWIRL=""),l&&(u.USE_LIT=""),this.material=new We({defines:u,transparent:!0,depthWrite:!1,depthTest:!0,blending:n?Kt:_i,side:At,toneMapped:!1,uniforms:ti({uGravity:{value:new T(0,-4.5,0)},uDrag:{value:.9},uTurbulence:{value:.6},uTurbFrequency:{value:.45},uTurbSpeed:{value:.35},uSwirl:{value:0},uSwirlExpand:{value:.4},uSpeedScale:{value:1},uSizeScale:{value:1},uLifeScale:{value:1},uEndSize:{value:.4},uSizeIn:{value:.08},uFadeIn:{value:.08},uFadeOut:{value:.55},uOpacity:{value:1},uGlow:{value:1},uStretch:{value:.15},uSoftFade:{value:c},uColor0:{value:new Y(1,1,1)},uColor1:{value:new Y(1,.7,.3)},uColor2:{value:new Y(.6,.15,.05)},uColor3:{value:new Y(.08,.06,.06)},uLightDir:{value:new T(.4,.8,.35).normalize()},uSoftness:{value:1}}),vertexShader:I1,fragmentShader:D1}),this.mesh=new He(h,this.material),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.layers.set(Ye.VFX),this.mesh.renderOrder=n?12:10,this.mesh.name=`Particles:${e}`,this._ranges=[],this._dirty=!1}get object3D(){return this.mesh}get uniforms(){return this.material.uniforms}emit(e,t){if(e<=0)return;e=Math.min(e,this.capacity);let{position:i,radius:n=0,direction:s=null,speed:a=1,speedVariance:o=.35,spread:l=.5,inherit:c=null,anchor:h=null,size:u=.2,sizeVariance:d=.4,life:f=1,lifeVariance:p=.3,spin:y=0,tint:g=null,time:m=0}=t,b=this.data;for(let S=0;S<e;S++){let x=this.cursor;this.cursor=(this.cursor+1)%this.capacity,this._markDirty(x);let E=x*3,M=0,C=0,v=0;if(n>0){let I=Math.random(),P=n*Math.cbrt(I),L=Math.random()*Math.PI*2,B=Math.acos(2*Math.random()-1),k=Math.sin(B);M=P*k*Math.cos(L),C=P*Math.cos(B),v=P*k*Math.sin(L)}b.start[E+0]=i.x+M,b.start[E+1]=i.y+C,b.start[E+2]=i.z+v;let A=h??i;b.origin[E+0]=A.x,b.origin[E+1]=A.y,b.origin[E+2]=A.z,s?Rn.copy(s):Rn.set(0,1,0),l>0&&(Rn.x+=(Math.random()-.5)*2*l,Rn.y+=(Math.random()-.5)*2*l,Rn.z+=(Math.random()-.5)*2*l),Rn.normalize().multiplyScalar(a*(1+(Math.random()-.5)*2*o)),c&&Rn.add(c),b.velocity[E+0]=Rn.x,b.velocity[E+1]=Rn.y,b.velocity[E+2]=Rn.z,b.spawn[x]=m,b.life[x]=Math.max(.05,f*(1+(Math.random()-.5)*2*p)),b.size[x]=Math.max(.001,u*(1+(Math.random()-.5)*2*d)),b.seed[x]=Math.random(),b.spin[x]=(Math.random()-.5)*2*y,g?(b.color[E+0]=g.r,b.color[E+1]=g.g,b.color[E+2]=g.b):(b.color[E+0]=1,b.color[E+1]=1,b.color[E+2]=1)}}countLive(e){let{spawn:t,life:i}=this.data,n=this.uniforms.uLifeScale.value,s=0;for(let a=0;a<this.capacity;a++){let o=e-t[a];o>=0&&o<=i[a]*n&&s++}return s}_markDirty(e){this._dirty=!0;let t=this._ranges,i=t[t.length-1];i&&e===i[0]+i[1]?i[1]++:t.push([e,1])}flush(){if(this._dirty){for(let[e,t]of Object.entries(Ld)){let i=this.attributes[e];i.needsUpdate=!0,i.clearUpdateRanges?.();for(let[n,s]of this._ranges)i.addUpdateRange?.(n*t,s*t)}this._ranges.length=0,this._dirty=!1}}setGradient(e,t,i,n){let s=this.uniforms;s.uColor0.value.copy(e),s.uColor1.value.copy(t),s.uColor2.value.copy(i),s.uColor3.value.copy(n??i)}reset(){this.data.life.fill(0),this.data.spawn.fill(-1e4);for(let e of Object.keys(Ld))this.attributes[e].needsUpdate=!0;this._ranges.length=0,this._dirty=!1,this.cursor=0}dispose(){this.geometry.dispose(),this.material.dispose()}},I1=`
  uniform float uTime;
  uniform vec3  uGravity;
  uniform float uDrag;
  uniform float uTurbulence;
  uniform float uTurbFrequency;
  uniform float uTurbSpeed;
  uniform float uSwirl;
  uniform float uSwirlExpand;
  uniform float uSpeedScale;
  uniform float uSizeScale;
  uniform float uLifeScale;
  uniform float uEndSize;
  uniform float uSizeIn;
  uniform float uStretch;

  attribute vec3  aStart;
  attribute vec3  aOrigin;
  attribute vec3  aVelocity;
  attribute vec3  aColor;
  attribute float aSpawn;
  attribute float aLife;
  attribute float aSize;
  attribute float aSeed;
  attribute float aSpin;

  varying vec2  vUv;
  varying float vT;
  varying float vSeed;
  varying vec3  vTint;
  varying float vViewZ;
  varying vec3  vNormalish;

  ${_t}

  void main() {
    vUv = uv;
    vSeed = aSeed;
    vTint = aColor;

    float life = aLife * uLifeScale;
    float age = uTime - aSpawn;
    float t = age / max(life, 1e-4);
    vT = t;

    // Dead particles are pushed outside the clip volume; the GPU discards the
    // whole triangle before rasterisation.
    if (age < 0.0 || t > 1.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    vec3 vel = aVelocity * uSpeedScale;

    // Analytic exponential drag \u2014 exact, and independent of frame rate.
    float k = max(uDrag, 1e-3);
    float travel = (1.0 - exp(-k * age)) / k;
    vec3 pos = aStart + vel * travel + 0.5 * uGravity * age * age;

    #ifdef USE_SWIRL
      // Orbit a travelling anchor: the anchor drifts with the emitter velocity
      // while the particle's offset rotates and expands around it.
      vec3 anchor = aOrigin + vel * travel;
      vec3 rel = aStart - aOrigin;
      float ang = uSwirl * age + aSeed * 6.2831;
      float c = cos(ang), s = sin(ang);
      vec3 rotated = vec3(rel.x * c - rel.z * s, rel.y, rel.x * s + rel.z * c);
      rotated *= 1.0 + uSwirlExpand * t;
      pos = anchor + rotated + vec3(0.0, 0.5 * uGravity.y * age * age, 0.0);
    #endif

    // Turbulence: a cheap deterministic wobble, optionally upgraded to real
    // curl noise for the heavier smoke/flame systems.
    #ifdef USE_CURL
      pos += curlNoise(aStart * uTurbFrequency + vec3(0.0, uTime * uTurbSpeed, 0.0) + aSeed * 4.0)
             * uTurbulence * age;
    #else
      vec3 wobble = vec3(
        sin(age * 3.1 + aSeed * 41.0),
        cos(age * 2.3 + aSeed * 17.0),
        sin(age * 2.7 + aSeed * 73.0)
      );
      pos += wobble * uTurbulence * age * 0.55;
    #endif

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewZ = mvPosition.z;

    // Size over lifetime.
    float grow = smoothstep(0.0, max(uSizeIn, 1e-3), t);
    float size = aSize * uSizeScale * mix(1.0, uEndSize, t) * grow;

    vec2 corner = position.xy * size;

    #ifdef USE_STRETCH
      vec3 velView = (modelViewMatrix * vec4(vel, 0.0)).xyz;
      vec2 dir = normalize(velView.xy + vec2(1e-5));
      vec2 perp = vec2(-dir.y, dir.x);
      float stretch = 1.0 + uStretch * length(vel);
      corner = dir * (position.y * size * stretch) + perp * (position.x * size);
      vNormalish = vec3(dir, 0.0);
    #else
      float rot = aSpin * age + aSeed * 6.2831;
      corner = rot2(rot) * corner;
      vNormalish = normalize(vec3(position.xy, 0.75));
    #endif

    mvPosition.xy += corner;
    gl_Position = projectionMatrix * mvPosition;
  }
`,D1=`
  uniform float uTime;
  uniform float uOpacity;
  uniform float uGlow;
  uniform float uFadeIn;
  uniform float uFadeOut;
  uniform float uSoftFade;
  uniform float uSoftness;
  uniform vec3  uColor0;
  uniform vec3  uColor1;
  uniform vec3  uColor2;
  uniform vec3  uColor3;
  uniform vec3  uLightDir;
  uniform vec2  uResolution;
  uniform sampler2D uSceneDepth;
  uniform float uCameraNear;
  uniform float uCameraFar;
  uniform float uGlobalGlow;

  varying vec2  vUv;
  varying float vT;
  varying float vSeed;
  varying vec3  vTint;
  varying float vViewZ;
  varying vec3  vNormalish;

  ${_t}
  ${hi}

  float shapeMask(vec2 uv) {
    vec2 c = (uv - 0.5) * 2.0;
    float d = length(c);

    #if SHAPE == 0                       // SOFT
      return smoothstep(1.0, 0.0, d);

    #elif SHAPE == 1                     // SMOKE
      float n = fbm3(vec3(c * 1.6, vSeed * 21.0 + uTime * 0.25));
      return smoothstep(1.0, 0.05, d + n * 0.42) * 0.9;

    #elif SHAPE == 2                     // STREAK
      float core = smoothstep(1.0, 0.0, abs(c.x) * 3.4);
      float len = smoothstep(1.0, 0.0, abs(c.y));
      return core * len;

    #elif SHAPE == 3                     // LEAF
      float w = max(0.0, 1.0 - c.y * c.y);
      float body = smoothstep(w * 0.62, w * 0.30, abs(c.x));
      float vein = smoothstep(0.06, 0.0, abs(c.x)) * 0.35;
      return clamp(body - vein * 0.4, 0.0, 1.0);

    #elif SHAPE == 4                     // CHIP
      float ang = atan(c.y, c.x);
      float r = 0.62 + 0.24 * sin(ang * 5.0 + vSeed * 30.0) + 0.1 * sin(ang * 9.0 - vSeed * 11.0);
      return smoothstep(r, r - 0.14, d);

    #else                                // RING
      return smoothstep(0.14, 0.0, abs(d - 0.82));
    #endif
  }

  void main() {
    if (vT < 0.0 || vT > 1.0) discard;

    float mask = shapeMask(vUv);
    if (mask <= 0.004) discard;

    // Alpha over lifetime.
    float fade = smoothstep(0.0, max(uFadeIn, 1e-3), vT) *
                 (1.0 - smoothstep(clamp(uFadeOut, 0.0, 0.999), 1.0, vT));

    float alpha = mask * fade * uOpacity;

    // Soft particles: fade out where the quad intersects opaque geometry.
    vec2 screenUV = gl_FragCoord.xy / uResolution;
    alpha *= softFade(uSceneDepth, screenUV, vViewZ, uCameraNear, uCameraFar, uSoftFade);
    if (alpha < 0.004) discard;

    vec3 color = gradient4(uColor0, uColor1, uColor2, uColor3, vT) * vTint;

    #ifdef USE_LIT
      // Cheap wrapped diffuse so opaque debris does not read as flat silhouettes.
      float ndl = dot(normalize(vNormalish), uLightDir) * 0.5 + 0.5;
      color *= mix(0.45, 1.25, ndl);
    #endif

    color *= uGlow * uGlobalGlow;

    // Non-premultiplied: three's Additive/Normal blend modes both multiply by
    // the source alpha themselves.
    gl_FragColor = vec4(color, alpha);
  }
`;var lh=class{constructor(e){this.scene=e,this.systems=new Map}get(e,t){let i=this.systems.get(e);return i||(i=new oh({name:e,...t}),this.systems.set(e,i),this.scene.add(i.object3D)),i}flush(){for(let e of this.systems.values())e.flush()}countLive(e){let t=0;for(let i of this.systems.values())t+=i.countLive(e);return t}reset(){for(let e of this.systems.values())e.reset()}dispose(){for(let e of this.systems.values())this.scene.remove(e.object3D),e.dispose();this.systems.clear()}},ii=class{constructor(e=30){this.rate=e,this._accumulator=0}tick(e,t=this.rate){this._accumulator+=t*D.global.emissionRate*e;let i=Math.floor(this._accumulator);return this._accumulator-=i,Math.min(i,240)}reset(){this._accumulator=0}};var Es=class{constructor(e,t=null,i=0){this.factory=e,this.reset=t,this.free=[],this.activeCount=0;for(let n=0;n<i;n++)this.free.push(e())}acquire(){let e=this.free.pop()??this.factory();return this.activeCount++,e}release(e){e&&(this.reset?.(e),this.free.push(e),this.activeCount=Math.max(0,this.activeCount-1))}dispose(e){e&&this.free.forEach(e),this.free.length=0,this.activeCount=0}};var Pi=Object.freeze({FIRE:0,WATER:1,AIR:2,EARTH:3}),L1=`
  uniform float uTime;
  uniform float uAge;
  uniform float uDisplace;
  uniform float uSeed;
  uniform float uTurbulence;

  varying vec3  vNormalW;
  varying vec3  vViewDir;
  varying float vDisp;
  varying vec2  vUv;
  varying float vViewZ;

  ${_t}

  void main() {
    vUv = uv;

    // Billowing surface: several octaves of noise pushed along the normal,
    // scrolling outward as the burst expands.
    vec3 np = normal * (1.6 + uAge * 1.4) + vec3(uSeed * 13.0) - vec3(0.0, uTime * 0.6, 0.0);
    float n = fbm4(np) * 0.6 + ridged(np * 1.3, 4) * 0.4;
    vDisp = n;

    float amount = uDisplace * (0.35 + uAge * 0.9) * uTurbulence;
    vec3 pos = position + normal * n * amount;

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = cameraPosition - world.xyz;

    vec4 mv = viewMatrix * world;
    vViewZ = mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,F1=`
  uniform float uTime;
  uniform float uAge;
  uniform float uSeed;
  uniform float uIntensity;
  uniform float uFresnel;
  uniform float uOpacity;
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uColorC;
  uniform float uGlobalGlow;
  uniform float uShaderIntensity;
  uniform vec2  uResolution;
  uniform sampler2D uSceneDepth;
  uniform float uCameraNear;
  uniform float uCameraFar;

  varying vec3  vNormalW;
  varying vec3  vViewDir;
  varying float vDisp;
  varying vec2  vUv;
  varying float vViewZ;

  ${_t}
  ${hi}

  void main() {
    float fres = fresnelTerm(vViewDir, vNormalW, 2.2, 1.0) * uFresnel;
    float heat = clamp(vDisp * 0.5 + 0.5, 0.0, 1.0);

    // Dissolve the shell away over the burst's life.
    vec2 dis = dissolveMask(heat, uAge * 1.15 - 0.15, 0.3);

    float alpha = uOpacity;
    vec3 color;

    #if BURST_MODE == 0                     /* FIRE */
      color = gradient4(uColorA, uColorB, uColorC, uColorC * 0.15, 1.0 - heat);
      color += dis.y * uColorA * 3.0;
      alpha *= (1.0 - uAge) * (0.55 + fres * 0.8) * dis.x;

    #elif BURST_MODE == 1                   /* WATER */
      // A splash dome is water with foam riding on it: the billowing noise the
      // vertex stage already computed doubles as the foam mask, so the crests of
      // the dome go white and opaque while the troughs stay deep and glassy.
      float crestFoam = smoothstep(0.5, 0.95, heat);
      float bubbles = smoothstep(0.55, 0.05, voronoi2(vNormalW.xy * 11.0 + vNormalW.z * 4.0 + uSeed).x);
      color = mix(uColorA, uColorB, heat * 0.85);
      color = mix(color, uColorC * (0.75 + 0.5 * bubbles), crestFoam);
      color += uColorC * fres * 0.9;
      alpha *= (1.0 - uAge) * (0.2 + fres * 0.85 + crestFoam * 0.8) * dis.x;

    #elif BURST_MODE == 2                   /* AIR */
      color = mix(uColorA, uColorB, fres);
      alpha *= (1.0 - uAge) * fres * 0.85 * dis.x;

    #else                                   /* EARTH */
      color = mix(uColorA, uColorB, heat * 0.8);
      alpha *= (1.0 - uAge) * (0.5 + heat * 0.4) * dis.x;
    #endif

    alpha = clamp(alpha, 0.0, 1.0);
    vec2 screenUV = gl_FragCoord.xy / uResolution;
    alpha *= softFade(uSceneDepth, screenUV, vViewZ, uCameraNear, uCameraFar, 0.6);
    if (alpha < 0.004) discard;

    color *= uIntensity * uGlobalGlow * mix(0.7, 1.0, uShaderIntensity);
    gl_FragColor = vec4(color, alpha);
  }
`,ch=class{constructor(e){this.group=new Rt,this.group.name="Bursts",e.add(this.group),this.geometry=new $s(1,4),this.pools=new Map,this.active=[]}_poolFor(e){let t=this.pools.get(e);return t||(t=new Es(()=>this._create(e),i=>{i.mesh.visible=!1,this.group.remove(i.mesh)}),this.pools.set(e,t)),t}_create(e){let t=new We({defines:{BURST_MODE:e},transparent:!0,depthWrite:!1,depthTest:!0,blending:Kt,side:At,toneMapped:!1,uniforms:ti({uAge:{value:0},uSeed:{value:Math.random()},uDisplace:{value:.45},uTurbulence:{value:1},uIntensity:{value:1},uFresnel:{value:1},uOpacity:{value:1},uColorA:{value:new Y(1,.9,.6)},uColorB:{value:new Y(1,.45,.1)},uColorC:{value:new Y(.4,.08,.03)}}),vertexShader:L1,fragmentShader:F1}),i=new He(this.geometry,t);return i.layers.set(Ye.VFX),i.renderOrder=14,i.frustumCulled=!1,{mesh:i,material:t,mode:e,age:0,life:1,radius:1,endRadius:2}}spawn(e,t,i={}){let{radius:n=.4,endRadius:s=3,life:a=.9,intensity:o=1,opacity:l=1,fresnel:c=1,displace:h=.45,turbulence:u=1,colorA:d=null,colorB:f=null,colorC:p=null,squash:y=1}=i,g=this._poolFor(e).acquire(),m=g.material.uniforms;return g.age=0,g.life=Math.max(.05,a),g.radius=n,g.endRadius=s,g.squash=y,m.uAge.value=0,m.uSeed.value=Math.random()*10,m.uIntensity.value=o,m.uOpacity.value=l,m.uFresnel.value=c,m.uDisplace.value=h,m.uTurbulence.value=u,d&&m.uColorA.value.copy(d),f&&m.uColorB.value.copy(f),p&&m.uColorC.value.copy(p),g.mesh.position.copy(t),g.mesh.scale.setScalar(n),g.mesh.visible=!0,this.group.add(g.mesh),this.active.push(g),g}update(e){for(let t=this.active.length-1;t>=0;t--){let i=this.active[t];i.age+=e;let n=Math.min(1,i.age/i.life);i.material.uniforms.uAge.value=n;let s=i.radius+(i.endRadius-i.radius)*Lt.outQuint(n);i.mesh.scale.set(s,s*i.squash,s),n>=1&&(this.active.splice(t,1),this._poolFor(i.mode).release(i))}}clear(){for(let e of this.active)this._poolFor(e.mode).release(e);this.active.length=0}dispose(){this.clear();for(let e of this.pools.values())e.dispose(t=>t.material.dispose());this.pools.clear(),this.geometry.dispose(),this.group.parent?.remove(this.group)}};var It=Object.freeze({SCORCH:0,RIPPLE:1,CRACK:2,SHOCKWAVE:3,DUSTRING:4,FOAM:5}),U1=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,N1=`
  uniform float uTime;
  uniform float uAge;        // 0..1 normalised lifetime
  uniform float uSeed;
  uniform float uIntensity;
  uniform float uWidth;      // crack / ring thickness
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform float uGlobalGlow;
  varying vec2 vUv;

  ${_t}
  ${hi}

  void main() {
    vec2 c = (vUv - 0.5) * 2.0;
    float d = length(c);
    if (d > 1.0) discard;

    float alpha = 0.0;
    vec3 color = uColorA;
    float fadeOut = 1.0 - smoothstep(0.55, 1.0, uAge);

    #if DECAL == 0                                   /* SCORCH */
      float n = fbm3(vec3(c * 2.4, uSeed * 13.0));
      float burn = smoothstep(1.0, 0.15, d + n * 0.45);
      float embers = pow(max(0.0, snoise(vec3(c * 6.0, uSeed * 9.0 + uTime * 0.35))), 4.0);
      alpha = burn * (0.85 * fadeOut);
      color = mix(uColorA, uColorB, embers * (1.0 - uAge));
      color += embers * uColorB * 2.5 * (1.0 - smoothstep(0.0, 0.6, uAge));

    #elif DECAL == 1                                 /* RIPPLE */
      float radius = mix(0.05, 1.0, sqrt(uAge));
      float ring = smoothstep(uWidth, 0.0, abs(d - radius));
      float inner = smoothstep(radius, radius - 0.35, d) * 0.22;
      float wobble = 0.75 + 0.25 * snoise(vec3(c * 5.0, uSeed * 4.0 + uTime));
      alpha = (ring * wobble + inner) * fadeOut;
      color = mix(uColorA, uColorB, ring);

    #elif DECAL == 2                                 /* CRACK */
      float ang = atan(c.y, c.x);
      float branch = ridged(vec3(cos(ang), sin(ang), uSeed * 5.0) * 2.6, 4);
      float spread = smoothstep(0.0, 0.45, uAge);
      float radial = smoothstep(spread, spread * 0.35, d);
      float crack = smoothstep(0.55 - uWidth * 0.35, 0.85, branch) * radial;
      float glow = crack * (1.0 - smoothstep(0.1, 0.8, uAge));
      alpha = clamp(crack * 0.95 * fadeOut, 0.0, 1.0);
      color = mix(uColorA, uColorB, glow);
      color += uColorB * glow * 1.8;

    #elif DECAL == 3                                 /* SHOCKWAVE */
      float radius = mix(0.0, 1.0, pow(uAge, 0.55));
      float ring = smoothstep(uWidth, 0.0, abs(d - radius));
      alpha = ring * (1.0 - uAge) * 0.9;
      color = mix(uColorA, uColorB, ring);

    #elif DECAL == 4                                 /* DUSTRING */
      float radius = mix(0.1, 1.0, pow(uAge, 0.4));
      float n = fbm3(vec3(c * 3.1, uSeed * 7.0 + uTime * 0.2));
      float puff = smoothstep(radius, radius * 0.35, d) * (0.6 + n * 0.5);
      alpha = puff * (1.0 - uAge) * 0.7;
      color = mix(uColorA, uColorB, n * 0.5 + 0.5);

    #else                                            /* FOAM */
      // A sheet of foam thrown outward by the impact, which then drains from
      // the middle and dries back into a ring, over wet stone that darkens and
      // slowly evaporates.
      float front = mix(0.12, 1.0, pow(uAge, 0.42));
      float n = fbm3(vec3(c * 2.6, uSeed * 17.0 + uTime * 0.12));
      // Water runs outward in fingers, so the front is never a clean circle.
      float ang = atan(c.y, c.x);
      float fingers = 0.68 + 0.32 * snoise(vec3(cos(ang), sin(ang), uSeed * 3.0) * 3.5);
      float edge = d + n * 0.26;
      float reach = front * fingers;

      float sheet = smoothstep(reach, reach - 0.3, edge);
      float drain = smoothstep(reach * uAge * 0.9 - 0.05, reach * uAge + 0.3, edge + n * 0.12);
      float foam = sheet * mix(1.0, drain, smoothstep(0.12, 0.85, uAge));

      // Cell noise turns the sheet into bubbles instead of flat white paint.
      vec2 cell = voronoi2(c * 9.0 + uSeed * 30.0);
      float bubbles = smoothstep(0.55, 0.04, cell.x);
      float rim = smoothstep(0.09, 0.0, abs(edge - reach)) * (1.0 - uAge);

      float wet = sheet * (1.0 - smoothstep(0.3, 1.0, uAge));
      float mask = clamp(foam * (0.5 + 0.65 * bubbles) + rim * 0.9, 0.0, 1.0);
      alpha = clamp(wet * 0.5 + mask, 0.0, 1.0) * fadeOut;
      color = mix(uColorA, uColorB, clamp(mask * 1.3, 0.0, 1.0));
    #endif

    alpha *= uIntensity;
    if (alpha < 0.004) discard;

    color *= uGlobalGlow;
    gl_FragColor = vec4(color, alpha);
  }
`,hh=class{constructor(e){this.group=new Rt,this.group.name="GroundDecals",e.add(this.group),this.geometry=new nn(1,1).rotateX(-Math.PI/2),this.active=[],this.pools=new Map}_poolFor(e){let t=this.pools.get(e);return t||(t=new Es(()=>this._createDecal(e),i=>{i.mesh.visible=!1,this.group.remove(i.mesh)}),this.pools.set(e,t)),t}_createDecal(e){let t=e===It.RIPPLE||e===It.SHOCKWAVE,i=new We({defines:{DECAL:e},transparent:!0,depthWrite:!1,depthTest:!0,blending:t?Kt:_i,toneMapped:!1,uniforms:ti({uAge:{value:0},uSeed:{value:Math.random()},uIntensity:{value:1},uWidth:{value:.12},uColorA:{value:new Y(.1,.06,.05)},uColorB:{value:new Y(1,.5,.15)}}),vertexShader:U1,fragmentShader:N1}),n=new He(this.geometry,i);return n.layers.set(Ye.VFX),n.renderOrder=t?8:6,n.frustumCulled=!1,{mesh:n,material:i,type:e,age:0,life:1,radius:1,growth:0}}spawn(e,t,i={}){let{radius:n=2,life:s=2,colorA:a=null,colorB:o=null,intensity:l=1,width:c=.12,growth:h=0,height:u=.02}=i,d=this._poolFor(e).acquire(),f=d.material.uniforms;return d.age=0,d.life=Math.max(.05,s),d.radius=n,d.growth=h,f.uAge.value=0,f.uSeed.value=Math.random(),f.uIntensity.value=l,f.uWidth.value=c,a&&f.uColorA.value.copy(a),o&&f.uColorB.value.copy(o),d.mesh.position.set(t.x,u,t.z),d.mesh.rotation.y=Math.random()*Math.PI*2,d.mesh.scale.setScalar(n*2),d.mesh.visible=!0,this.group.add(d.mesh),this.active.push(d),d}update(e){for(let t=this.active.length-1;t>=0;t--){let i=this.active[t];i.age+=e;let n=i.age/i.life;i.material.uniforms.uAge.value=n,i.growth!==0&&i.mesh.scale.setScalar(i.radius*2*(1+i.growth*n)),n>=1&&(this.active.splice(t,1),this._poolFor(i.type).release(i))}}clear(){for(let e of this.active)this._poolFor(e.type).release(e);this.active.length=0}dispose(){this.clear();for(let e of this.pools.values())e.dispose(t=>t.material.dispose());this.pools.clear(),this.geometry.dispose(),this.group.parent?.remove(this.group)}};var Hm=new T(0,1,0),ut={},cn=new T,Fd=new T,O1=new Y,k1=.28,B1=.45,uh=class{constructor(e){this.ctx=e,this.group=new Rt,this.group.name="AirScooter",this.group.visible=!1,this.material=new ah,this.mesh=new He(new ka(1,48,32),this.material),this.mesh.layers.set(Ye.VFX),this.mesh.renderOrder=12,this.mesh.frustumCulled=!1,this.group.add(this.mesh),this.dust=e.particles.get("walk.dust",{capacity:900,shape:ri.SOFT,additive:!0,swirl:!0,softFade:.4}),this.dust.uniforms.uGravity.value.set(0,-.35,0),this.dust.uniforms.uDrag.value=.9,this.dust.uniforms.uEndSize.value=.6,this.dust.uniforms.uSwirlExpand.value=1.5,this.dustEmitter=new ii,this.light=null,this._birth=0,this._death=0,this._releasing=!1,this._spin=0}get active(){return this.group.visible}spawn(e){let t=D.walk;this._birth=0,this._death=0,this._releasing=!1,this._spin=0,this.dustEmitter.reset(),this.group.visible=!0,this.mesh.position.copy(e),this.mesh.scale.setScalar(.001),this.light=this.light??this.ctx.lights.acquire();let i=se(t.colorInner),n=se(t.colorOuter);this.ctx.bursts.spawn(Pi.AIR,e,{radius:t.radius*.5,endRadius:t.radius*4.5,life:.45,intensity:.9*D.global.glow,fresnel:t.fresnel,displace:.3,colorA:n,colorB:i,colorC:i}),cn.set(e.x,.02,e.z),this.ctx.decals.spawn(It.DUSTRING,cn,{radius:t.radius*5,life:1,intensity:.7,colorA:i,colorB:n}),this._puff(e,60,4),this.ctx.shake.add(.18*t.landShake*D.global.explosionIntensity,.9,22)}update(e,t,i,n,s){if(!this.group.visible)return;let a=D.walk;if(this.material.sync(),this._releasing){if(this._death=ke(this._death+e/B1),this._death>=1){this._retire();return}}else this._birth=ke(this._birth+e/k1);let o=Lt.outBack(this._birth),l=1-Lt.outQuad(this._death);this.material.uniforms.uBirth.value=this._birth,this.material.uniforms.uFade.value=l,this.mesh.position.copy(t),this._spin=n/Math.max(.05,a.radius),this.mesh.quaternion.setFromAxisAngle(Hm,this._spin);let c=1-a.squash*(1-this._death*.6),h=a.radius*o*(1+this._death*.7);if(this.mesh.scale.set(h,h*c,h),this.light&&(cn.copy(t).setY(t.y+a.radius*.4),this.ctx.lights.set(this.light,cn,se(a.lightColor),a.lightIntensity*o*l,a.lightRadius,e)),!this._releasing){let u=a.dustRate*(.35+.65*ke(s/Math.max(.5,a.speed))),d=Math.round(this.dustEmitter.tick(e,u)*D.global.particleCount);d>0&&(cn.copy(t).setY(Math.max(.04,t.y-a.radius*.75)),ut.position=cn,ut.radius=a.radius*1.15,Fd.copy(i).cross(Hm).normalize().multiplyScalar(-1),ut.direction=Fd,ut.speed=s*.35+.6,ut.speedVariance=.6,ut.spread=.85,ut.inherit=null,ut.anchor=t,ut.size=.12,ut.sizeVariance=.6,ut.life=a.dustLifetime,ut.lifeVariance=.5,ut.spin=0,ut.tint=null,ut.time=Xe.uTime.value,this.dust.emit(d,ut))}this._syncDustLook()}release(){if(!this.group.visible||this._releasing)return;let e=D.walk;this._releasing=!0,this._death=0;let t=se(e.colorInner),i=se(e.colorOuter);this.ctx.bursts.spawn(Pi.AIR,this.mesh.position,{radius:e.radius,endRadius:e.radius*6,life:.6,intensity:1.1*D.global.glow,fresnel:e.fresnel,displace:.35,colorA:i,colorB:t,colorC:t}),cn.set(this.mesh.position.x,.02,this.mesh.position.z),this.ctx.decals.spawn(It.SHOCKWAVE,cn,{radius:e.radius*7,life:.6,width:.05,intensity:.8,colorA:i,colorB:t}),this._puff(this.mesh.position,90,5.5),this.ctx.shake.add(.14*e.landShake*D.global.explosionIntensity,.8,20)}cancel(){this._retire()}_retire(){this.group.visible=!1,this._releasing=!1,this._birth=0,this._death=0,this.light&&(this.ctx.lights.release(this.light),this.light=null)}_puff(e,t,i){let n=D.walk;cn.copy(e),ut.position=cn,ut.radius=n.radius*.9,ut.direction=Fd.set(0,1,0),ut.speed=i,ut.speedVariance=.7,ut.spread=1,ut.inherit=null,ut.anchor=cn,ut.size=.16,ut.sizeVariance=.6,ut.life=n.dustLifetime*1.4,ut.lifeVariance=.5,ut.spin=0,ut.tint=null,ut.time=Xe.uTime.value,this._syncDustLook(),this.dust.emit(Math.round(t*D.global.particleCount),ut)}_syncDustLook(){let e=D.walk,t=D.global,i=se(e.colorInner),n=se(e.colorOuter);this.dust.setGradient(i,n,n,O1.copy(n).multiplyScalar(.4)),this.dust.uniforms.uSizeScale.value=e.dustSize*t.particleSize*3,this.dust.uniforms.uLifeScale.value=t.particleLifetime,this.dust.uniforms.uSpeedScale.value=t.particleSpeed,this.dust.uniforms.uOpacity.value=.35*t.opacity,this.dust.uniforms.uGlow.value=e.glow*.7,this.dust.uniforms.uSwirl.value=e.spin*3}dispose(){this._retire(),this.mesh.geometry.dispose(),this.material.dispose()}};var qm=Math.PI*2,Ii=new T,wi=new T,Wm=new T,Xm=r=>je.euclideanModulo(r+Math.PI,qm)-Math.PI,Ki=Object.freeze({IDLE:"idle",LEAP:"leap",RIDE:"ride",DISMOUNT:"dismount"}),dh=class{constructor(e,t){this.character=e,this.ctx=t,this.scooter=new uh(t),t.scene.add(this.scooter.group),this.phase=Ki.IDLE,this.curve=null,this.length=0,this.distance=0,this.speed=0,this._from=new T,this._target=new T,this._home=new T,this._exit=new T,this._anchor=new T,this._leapTime=0,this._leapDuration=0,this._rideTime=0,this._dismountTime=0,this._yaw=0,this._lean=0,this._landStanding=!1}get active(){return this.phase!==Ki.IDLE}get ballHeight(){return D.walk.radius+D.walk.hover}get seatHeight(){let e=D.walk;return this.ballHeight+e.radius*(1-e.seatSink)}begin(e){let t=e.getLength();return t<.5?!1:(this.scooter.cancel(),this.curve=e,this.length=t,this.distance=0,this.speed=0,this._rideTime=0,this._landStanding=!1,this.active||this._home.copy(this.character.position),this._from.copy(this.character.position),e.getPointAt(0,this._target).setY(this.seatHeight),this._startLeap(),!0)}cancel(){this.active&&(this.scooter.cancel(),this.phase=Ki.IDLE,this.curve=null,this.character.setPose("idle",D.walk.poseBlend),this.character.resetPlacement())}update(e){if(e>0)switch(this.phase){case Ki.LEAP:this._updateLeap(e);break;case Ki.RIDE:this._updateRide(e);break;case Ki.DISMOUNT:this._updateDismount(e);break;default:break}this.scooter.active&&(this.phase===Ki.RIDE&&this._anchor.set(this.character.position.x,this.ballHeight,this.character.position.z),Wm.set(Math.cos(this._yaw),0,-Math.sin(this._yaw)),this.scooter.update(e,this._anchor,Wm,this.distance,this.speed))}_startLeap(){let e=D.walk,t=Ii.copy(this._target).setY(0).distanceTo(wi.copy(this._from).setY(0));this.phase=Ki.LEAP,this._leapTime=0,this._leapDuration=Yr(t/Math.max(.5,e.jumpSpeed),e.jumpMin,e.jumpMax),this._yaw=this.character.facing,Ii.set(this._from.x,.02,this._from.z),this.ctx.decals.spawn(It.DUSTRING,Ii,{radius:1.4,life:.8,intensity:.5,colorA:se(e.colorInner),colorB:se(e.colorOuter)})}_updateLeap(e){let t=D.walk;this._leapTime+=e;let i=ke(this._leapTime/Math.max(.05,this._leapDuration));if(Ii.lerpVectors(this._from,this._target,i),Ii.y+=t.jumpHeight*4*i*(1-i),this.character.root.position.copy(Ii),this._faceLeap(e,i),this._lean=Si(this._lean,0,.01,e),this.character.setLean(this._lean),!this._landStanding&&i>=t.tuck&&!this.character.isSitting&&this.character.setPose("sitting",t.poseBlend),!(i<1)){if(this.character.root.position.copy(this._target),this._landStanding){this.character.resetPlacement(),this.phase=Ki.IDLE,this.curve=null,this._land(.5);return}this._anchor.set(this._target.x,this.ballHeight,this._target.z),this.scooter.spawn(this._anchor),this.phase=Ki.RIDE,this._rideTime=0,this.distance=0,this.speed=0,this._land(1)}}_faceLeap(e,t){wi.copy(this._target).sub(this._from).setY(0);let i=wi.lengthSq()>1e-4?Math.atan2(wi.x,wi.z):this._yaw,n=i;if(this.curve&&!this._landStanding&&(this.curve.getTangentAt(0,wi).setY(0),wi.lengthSq()>1e-6)){let s=Math.atan2(wi.x,wi.z);n=i+Xm(s-i)*(t*t)}this._turnTo(n,e,5e-4)}_land(e){let t=D.walk;Ii.set(this.character.position.x,.02,this.character.position.z),this.ctx.decals.spawn(It.DUSTRING,Ii,{radius:2.2*e,life:1,intensity:.6*e,colorA:se(t.colorInner),colorB:se(t.colorOuter)}),this.ctx.shake.add(.22*t.landShake*D.global.explosionIntensity*e,1,24)}_updateRide(e){let t=D.walk;this._rideTime+=e;let i=Math.max(0,this.length-this.distance),n=Lt.outCubic(ke(this._rideTime/Math.max(.01,t.accel))),s=Math.max(.05,t.speed*t.brake),a=je.lerp(.22,1,Lt.outQuad(ke(i/s)));this.speed=t.speed*n*a,this.distance+=this.speed*e;let o=ke(this.distance/this.length);this.curve.getPointAt(o,Ii),this.curve.getTangentAt(o,wi).setY(0);let l=wi.lengthSq()>1e-6?Math.atan2(wi.x,wi.z):this._yaw,c=this._turnTo(l,e,t.turnDamping),h=Math.sin(this._rideTime*t.bobRate*qm)*t.bob*ke(this.speed/Math.max(.5,t.speed));this.character.root.position.set(Ii.x,this.seatHeight+h,Ii.z);let u=Math.max(.05,t.leanRate),d=-Yr(c/u,-1,1)*t.lean*je.DEG2RAD;this._lean=Si(this._lean,d,t.leanDamping,e),this.character.setLean(this._lean),this.distance>=this.length-1e-4&&this._startDismount()}_startDismount(){this.phase=Ki.DISMOUNT,this._dismountTime=0,this._exit.copy(this.character.position),this.scooter.release(),this.character.setPose("idle",D.walk.poseBlend)}_updateDismount(e){let t=D.walk;this._dismountTime+=e;let i=ke(this._dismountTime/Math.max(.05,t.dismountTime)),n=Lt.outCubic(i);if(wi.set(Math.sin(this._yaw),0,Math.cos(this._yaw)),Ii.copy(this._exit).addScaledVector(wi,n*.45),Ii.y=je.lerp(this._exit.y,0,n),this.character.root.position.copy(Ii),this._lean=Si(this._lean,0,5e-4,e),this.character.setLean(this._lean),!(i<1)){if(this.character.resetPlacement(),this._land(.7),D.walk.returnHome&&this._home.distanceTo(this.character.position)>.5){this._from.copy(this.character.position),this._target.copy(this._home).setY(0),this._landStanding=!0,this._startLeap();return}this.phase=Ki.IDLE,this.curve=null}}_turnTo(e,t,i){let s=Xm(e-this._yaw)*(1-Math.pow(i,t));return this._yaw+=s,this.character.setFacing(this._yaw),s/Math.max(t,1e-4)}dispose(){this.scooter.dispose(),this.ctx.scene.remove(this.scooter.group)}};var jr=class{constructor(){this._listeners=new Map}on(e,t){return this._listeners.has(e)||this._listeners.set(e,new Set),this._listeners.get(e).add(t),()=>this.off(e,t)}off(e,t){this._listeners.get(e)?.delete(t)}emit(e,...t){let i=this._listeners.get(e);if(i)for(let n of i)n(...t)}clear(){this._listeners.clear()}};var fh=class extends jr{constructor(e){super(),this.dom=e,this.pointer=new ve,this.isDrawing=!1,this.keys=new Set,this.enabled=!0,this._bind()}_bind(){this.dom.addEventListener("pointerdown",this._onPointerDown),window.addEventListener("pointermove",this._onPointerMove),window.addEventListener("pointerup",this._onPointerUp),window.addEventListener("pointercancel",this._onPointerUp),window.addEventListener("keydown",this._onKeyDown),window.addEventListener("keyup",this._onKeyUp),this.dom.addEventListener("contextmenu",e=>e.preventDefault())}_updatePointer(e){this.pointer.set(e.clientX/window.innerWidth*2-1,-(e.clientY/window.innerHeight)*2+1)}_onPointerDown=e=>{this.enabled&&e.button===0&&e.target===this.dom&&(this._updatePointer(e),this.isDrawing=!0,this.dom.setPointerCapture?.(e.pointerId),this.emit("draw:start",this.pointer))};_onPointerMove=e=>{this._updatePointer(e),this.isDrawing&&this.emit("draw:move",this.pointer)};_onPointerUp=e=>{this.isDrawing&&(this._updatePointer(e),this.isDrawing=!1,this.dom.releasePointerCapture?.(e.pointerId),this.emit("draw:end",this.pointer))};_onKeyDown=e=>{if(e.repeat)return;let t=e.target;if(!(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable)))switch(this.keys.add(e.code),e.code){case"Digit1":this.emit("element",0);break;case"Digit2":this.emit("element",1);break;case"Digit3":this.emit("element",2);break;case"Digit4":this.emit("element",3);break;case"KeyQ":this.emit("action","prevElement");break;case"KeyE":this.emit("action","nextElement");break;case"KeyH":this.emit("action","toggleHelp");break;case"KeyG":this.emit("action","toggleEditor");break;case"KeyC":this.emit("action","clear");break;case"KeyP":this.emit("action","togglePause");break;case"KeyT":this.emit("action","togglePose");break;case"KeyM":this.emit("action","toggleMode");break;default:break}};_onKeyUp=e=>{this.keys.delete(e.code)};dispose(){this.dom.removeEventListener("pointerdown",this._onPointerDown),window.removeEventListener("pointermove",this._onPointerMove),window.removeEventListener("pointerup",this._onPointerUp),window.removeEventListener("pointercancel",this._onPointerUp),window.removeEventListener("keydown",this._onKeyDown),window.removeEventListener("keyup",this._onKeyUp),this.clear()}};var Di=new T,hn=new T,Ym=new T,Ud=new T(0,1,0),Cs=new T,ph=new T,Ji=Object.freeze({FLAT:"flat",BILLBOARD:"billboard",ORIENTED:"oriented",UPRIGHT:"upright"}),Pn=class{constructor(e=128,{frame:t=!1}={}){this.maxSegments=e,this.hasFrame=t;let i=(e+1)*2;this.geometry=new yt,this.positions=new Float32Array(i*3),this.normals=new Float32Array(i*3),this.uvs=new Float32Array(i*2),this.dists=new Float32Array(i),this.sides=new Float32Array(i),this.randoms=new Float32Array(i),this.centers=t?new Float32Array(i*3):null,this.tangents=t?new Float32Array(i*3):null;for(let s=0;s<i;s++)this.sides[s]=s%2===0?-1:1,this.randoms[s]=Math.random();let n=new Uint16Array(e*6);for(let s=0;s<e;s++){let a=s*2;n.set([a,a+1,a+2,a+2,a+1,a+3],s*6)}this.geometry.setAttribute("position",new ct(this.positions,3).setUsage(wn)),this.geometry.setAttribute("aNormal",new ct(this.normals,3).setUsage(wn)),this.geometry.setAttribute("uv",new ct(this.uvs,2).setUsage(wn)),this.geometry.setAttribute("aDist",new ct(this.dists,1).setUsage(wn)),this.geometry.setAttribute("aSide",new ct(this.sides,1)),this.geometry.setAttribute("aRandom",new ct(this.randoms,1)),t&&(this.geometry.setAttribute("aCenter",new ct(this.centers,3).setUsage(wn)),this.geometry.setAttribute("aTangent",new ct(this.tangents,3).setUsage(wn))),this.geometry.setIndex(new ct(n,1)),this.geometry.setDrawRange(0,0),this.geometry.boundingSphere=new pi(new T,1e3),this.segmentCount=0}build(e,t){let i=Math.min(t.count??e.length,this.maxSegments+1);if(i<2)return this.segmentCount=0,this.geometry.setDrawRange(0,0),this;let{width:n=.5,mode:s=Ji.BILLBOARD,cameraPosition:a=null,normal:o=null,widthProfile:l=null,twist:c=0,twistPhase:h=0}=t,u=0;for(let M=1;M<i;M++)u+=e[M].distanceTo(e[M-1]);let d=u>1e-5?1/u:0,f=0;for(let M=0;M<i;M++){let C=e[M];M>0&&(f+=C.distanceTo(e[M-1]));let v=f*d;M===0?Di.copy(e[1]).sub(e[0]):M===i-1?Di.copy(e[i-1]).sub(e[i-2]):Di.copy(e[M+1]).sub(e[M-1]),Di.lengthSq()<1e-10&&Di.set(0,0,1),Di.normalize();let A=s===Ji.UPRIGHT;A?hn.copy(Ud):s===Ji.FLAT?hn.crossVectors(Di,Ud):s===Ji.ORIENTED&&o?hn.crossVectors(Di,o):(Ym.copy(a??Ud).sub(C),hn.crossVectors(Di,Ym)),hn.lengthSq()<1e-10&&hn.set(1,0,0),hn.normalize(),c!==0&&hn.applyAxisAngle(Di,c*v+h),ph.crossVectors(Di,hn).normalize();let I=n*(l?l(v,M):1),P=A?0:-I*.5,L=A?I:I*.5,B=M*2;Cs.copy(C).addScaledVector(hn,P),this.positions[B*3+0]=Cs.x,this.positions[B*3+1]=Cs.y,this.positions[B*3+2]=Cs.z,Cs.copy(C).addScaledVector(hn,L),this.positions[(B+1)*3+0]=Cs.x,this.positions[(B+1)*3+1]=Cs.y,this.positions[(B+1)*3+2]=Cs.z;for(let k=0;k<2;k++)this.normals[(B+k)*3+0]=ph.x,this.normals[(B+k)*3+1]=ph.y,this.normals[(B+k)*3+2]=ph.z;if(this.hasFrame)for(let k=0;k<2;k++){let U=(B+k)*3;this.centers[U+0]=C.x,this.centers[U+1]=C.y,this.centers[U+2]=C.z,this.tangents[U+0]=Di.x,this.tangents[U+1]=Di.y,this.tangents[U+2]=Di.z}this.uvs[B*2+0]=v,this.uvs[B*2+1]=0,this.uvs[(B+1)*2+0]=v,this.uvs[(B+1)*2+1]=1,this.dists[B]=v,this.dists[B+1]=v}this.segmentCount=i-1;let p=i*2,{position:y,uv:g,aDist:m,aNormal:b,aCenter:S,aTangent:x}=this.geometry.attributes,E=[[y,3],[b,3],[g,2],[m,1]];this.hasFrame&&E.push([S,3],[x,3]);for(let[M,C]of E)M.needsUpdate=!0,M.clearUpdateRanges?.(),M.addUpdateRange?.(0,p*C);return this.geometry.setDrawRange(0,this.segmentCount*6),this}clear(){this.segmentCount=0,this.geometry.setDrawRange(0,0)}dispose(){this.geometry.dispose()}};var mh=class extends We{constructor(){super({transparent:!0,depthWrite:!1,depthTest:!0,blending:Kt,side:At,toneMapped:!1,uniforms:ti({uColorInner:{value:se(D.trail.colorInner).clone()},uColorOuter:{value:se(D.trail.colorOuter).clone()},uOpacity:{value:1},uGlow:{value:3},uFlowSpeed:{value:1.5},uNoiseStrength:{value:.5},uNoiseFrequency:{value:2.5},uSoftness:{value:.6},uSparkle:{value:.6},uDissolve:{value:0},uVisibleLength:{value:1},uHead:{value:1}}),vertexShader:`
        attribute float aDist;
        attribute float aSide;
        attribute float aRandom;

        varying vec2 vUv;
        varying float vDist;
        varying float vSide;
        varying float vRandom;

        void main() {
          vUv = uv;
          vDist = aDist;
          vSide = aSide;
          vRandom = aRandom;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3 uColorInner;
        uniform vec3 uColorOuter;
        uniform float uOpacity;
        uniform float uGlow;
        uniform float uFlowSpeed;
        uniform float uNoiseStrength;
        uniform float uNoiseFrequency;
        uniform float uSoftness;
        uniform float uSparkle;
        uniform float uDissolve;
        uniform float uVisibleLength;
        uniform float uHead;
        uniform float uShaderIntensity;
        uniform float uGlobalGlow;

        varying vec2 vUv;
        varying float vDist;
        varying float vSide;
        varying float vRandom;

        ${_t}
        ${hi}

        void main() {
          float across = vUv.y * 2.0 - 1.0;      // -1 .. 1 across the ribbon
          float radial = abs(across);
          float along = vUv.x;

          // ---- flowing procedural energy -------------------------------
          vec3 np = vec3(along * uNoiseFrequency * 5.0 - uTime * uFlowSpeed * 2.0,
                         across * 1.6,
                         uTime * uFlowSpeed * 0.4);
          float flow = fbm3(np) * 0.5 + 0.5;
          float filaments = ridged(np * 1.7, 4) * 0.5;

          // Core is bright and narrow, the halo is wide and soft.
          float core = smoothstep(0.55 + uNoiseStrength * (flow - 0.5), 0.0, radial);
          float halo = smoothstep(1.0, 0.15, radial);
          halo *= mix(1.0, flow, uNoiseStrength * 0.85);

          // Soft edge control.
          float edge = smoothstep(1.0, 1.0 - clamp(uSoftness, 0.02, 0.98), radial);

          // ---- travelling highlight + sparks ----------------------------
          float pulse = exp(-pow((along - fract(uTime * 0.35)) * 6.0, 2.0));
          float head = exp(-pow((along - uHead) * 9.0, 2.0));
          float sparks = pow(max(0.0, snoise(vec3(along * 60.0, vRandom * 12.0, uTime * 6.0))), 6.0);

          // ---- length / dissolve ---------------------------------------
          float tailCut = smoothstep(uHead - uVisibleLength, uHead - uVisibleLength + 0.12, along);
          float burn = snoise01(vec3(along * 7.0, across * 2.5, uTime * 0.6));
          vec2 dis = dissolveMask(burn, uDissolve, 0.22);

          float alpha = (core * 0.9 + halo * 0.55) * edge * tailCut * uOpacity;
          alpha += sparks * uSparkle * edge * tailCut * 0.5;
          alpha *= dis.x;
          if (alpha < 0.003) discard;

          vec3 color = mix(uColorOuter, uColorInner, clamp(core + pulse * 0.4 + head, 0.0, 1.0));
          color += filaments * uColorOuter * 0.35 * uNoiseStrength;
          color += dis.y * uColorInner * 2.5;                 // burning dissolve edge
          color += sparks * uSparkle * vec3(1.0);
          color *= uGlow * uGlobalGlow * mix(0.6, 1.0, uShaderIntensity);
          color *= 1.0 + head * 2.0;

          gl_FragColor = vec4(color, alpha);
        }
      `}),this._inner=new Y,this._outer=new Y}sync(){let e=D.trail,t=D.global,i=this.uniforms;i.uColorInner.value.copy(se(e.colorInner)),i.uColorOuter.value.copy(se(e.colorOuter)),i.uOpacity.value=e.opacity*t.opacity,i.uGlow.value=e.glow,i.uFlowSpeed.value=e.flowSpeed*t.noiseSpeed,i.uNoiseStrength.value=e.noiseStrength*t.noiseStrength,i.uNoiseFrequency.value=e.noiseFrequency*t.noiseFrequency,i.uSoftness.value=e.softness,i.uSparkle.value=e.sparkle,i.uVisibleLength.value=e.length}};var gh=class{constructor(e=220){this.ribbon=new Pn(e),this.material=new mh,this.mesh=new He(this.ribbon.geometry,this.material),this.mesh.frustumCulled=!1,this.mesh.layers.set(Ye.VFX),this.mesh.renderOrder=20,this.mesh.matrixAutoUpdate=!1,this.mesh.name="PathTrail",this.mesh.visible=!1,this._points=[],this._count=0,this._dissolving=!1,this._dissolve=0,this._head=1}setPoints(e,t=e.length){for(;this._points.length<t;)this._points.push(new T);for(let i=0;i<t;i++)this._points[i].copy(e[i]);this._count=t,this.mesh.visible=t>=2,this._dissolving=!1,this._dissolve=0,this.material.uniforms.uDissolve.value=0}release(){this.mesh.visible&&(this._dissolving=!0)}hide(){this.mesh.visible=!1,this._dissolving=!1,this._dissolve=0,this.ribbon.clear()}update(e){if(this.mesh.visible&&(this.material.sync(),this._dissolving&&(this._dissolve+=e*D.trail.dissolveSpeed,this.material.uniforms.uDissolve.value=ke(this._dissolve),this._dissolve>=1.15&&this.hide()),this._count>=2)){let t=D.trail.taper;this.ribbon.build(this._points,{count:this._count,width:D.trail.width,mode:Ji.FLAT,widthProfile:i=>1-t*(1-Math.pow(Math.sin(Math.PI*ke(i)),.45))})}}dispose(){this.ribbon.dispose(),this.material.dispose()}};var z1=new Ai(new T(0,1,0),0),vh=class extends jr{constructor(e){super(),this.camera=e,this.raycaster=new Ja,this.raycaster.far=500,this.samples=[],this.resampled=[],this.resampledCount=0,this.trail=new gh(240),this.active=!1,this._hit=new T,this._smoothed=new T,this._tmp=new T;for(let t=0;t<320;t++)this.resampled.push(new T)}get object3D(){return this.trail.mesh}_project(e,t){return this.raycaster.setFromCamera(e,this.camera),this.raycaster.ray.intersectPlane(z1,t)!==null}begin(e){this._project(e,this._hit)&&(this.samples.length=0,this._smoothed.copy(this._hit),this.samples.push(this._hit.clone()),this.active=!0,this.trail.hide(),this.emit("start",this._hit))}move(e){if(!this.active||!this._project(e,this._hit))return;let t=D.input;this._smoothed.lerp(this._hit,je.clamp(1-t.smoothing,.05,1));let i=this.samples[this.samples.length-1];i&&this._smoothed.distanceTo(i)<t.minPointDistance||this.samples.length>=t.maxPoints||(this.samples.push(this._smoothed.clone()),this._rebuild())}end(){if(!this.active)return;this.active=!1;let e=this.pathLength();if(this.samples.length<3||e<D.input.minPathLength){this.trail.hide(),this.samples.length=0,this.emit("cancel");return}let t=this._buildCurve();this.trail.release(),this.emit("cast",t,this.resampled,this.resampledCount,e),this.samples.length=0}pathLength(){let e=0;for(let t=1;t<this.samples.length;t++)e+=this.samples[t].distanceTo(this.samples[t-1]);return e}_buildCurve(){let e=new La(this.samples.map(t=>t.clone()),!1,"catmullrom",D.input.curveTension);return e.arcLengthDivisions=Math.max(64,this.samples.length*8),e}_rebuild(){if(this.samples.length<2)return;let e=this._buildCurve(),t=e.getLength(),i=je.clamp(Math.round(t*D.input.samplesPerUnit),2,this.resampled.length);for(let n=0;n<i;n++)e.getPointAt(n/(i-1),this.resampled[n]),this.resampled[n].y=D.trail.height;this.resampledCount=i,this.trail.setPoints(this.resampled,i)}update(e){this.trail.update(e)}dispose(){this.trail.dispose(),this.clear()}};var V1=6,yh=class{constructor(e){this.lights=[];for(let t=0;t<V1;t++){let i=new ys(16777215,0,10,2);i.castShadow=!1,i.intensity=0,i.visible=!0,e.add(i),this.lights.push({light:i,inUse:!1,target:0})}}acquire(){for(let e of this.lights)if(!e.inUse)return e.inUse=!0,e.target=0,e.light.intensity=0,e;return null}set(e,t,i,n,s,a){e&&(e.light.position.copy(t),e.light.color.copy(i),e.target=n*D.global.lightIntensity,e.light.intensity=Si(e.light.intensity,e.target,5e-4,a),e.light.distance=s*D.global.lightRadius)}release(e){e&&(e.inUse=!1,e.target=0)}update(e){for(let t of this.lights)!t.inUse&&t.light.intensity>.001&&(t.light.intensity=Si(t.light.intensity,0,1e-4,e))}reset(){for(let e of this.lights)e.inUse=!1,e.target=0,e.light.intensity=0}dispose(){for(let e of this.lights)e.light.parent?.remove(e.light);this.lights.length=0}};var _h=class{constructor(e){this.rig=e,this.trauma=0,this.decay=1.6,this.frequency=22,this._time=0,this._offset=new T}add(e,t=1.6,i=22){this.trauma=Math.min(1,this.trauma+e*D.global.cameraShake),this.decay=t,this.frequency=i}rumble(e,t){this.trauma=Math.min(1,this.trauma+e*D.global.cameraShake*t*3)}update(e){if(this._time+=e,this.trauma<=1e-4){this.rig.shakeOffset.set(0,0,0),this.rig.shakeRoll=0;return}let t=this.trauma*this.trauma,i=this._time*this.frequency,n=Math.sin(i*1)*.6+Math.sin(i*2.31+1.7)*.4,s=Math.sin(i*1.37+4.2)*.6+Math.sin(i*2.79+.3)*.4,a=Math.sin(i*.83+2.9)*.6+Math.sin(i*3.11+5.1)*.4;this._offset.set(n,s*.7,a).multiplyScalar(t*.55),this.rig.shakeOffset.copy(this._offset),this.rig.shakeRoll=a*t*.035,this.trauma=Math.max(0,this.trauma-this.decay*e)}reset(){this.trauma=0,this.rig.shakeOffset.set(0,0,0),this.rig.shakeRoll=0}};var xh=class{constructor(){this.color=new Y(1,1,1),this.strength=0,this._decay=4e-4}trigger(e,t,i=4e-4){let n=t*D.post.flashStrength;n<=this.strength||(this.color.copy(e),this.strength=Math.min(1,n),this._decay=i)}update(e){if(this.strength<=5e-4){this.strength=0;return}this.strength=Si(this.strength,0,this._decay,e)}reset(){this.strength=0}};var zi=Object.freeze({IDLE:"idle",TRAVEL:"travel",IMPACT:"impact",FADE:"fade",DONE:"done"}),$m=new Ae,G1=new T(0,1,0),H1=new T(0,0,0),Zm=new st,In=class{constructor(e,t){this.element=e,this.ctx=t,this.group=new Rt,this.group.name=`Ability:${e}`,this.group.layers.set(Ye.VFX),this.group.matrixAutoUpdate=!1,this.phase=zi.IDLE,this.curve=null,this.curveLength=0,this.distance=0,this.u=0,this.age=0,this.impactTime=0,this.fadeTime=0,this.position=new T,this.previousPosition=new T,this.tangent=new T(0,0,1),this.velocity=new T,this.orientation=new st,this.trailPoints=[];for(let i=0;i<64;i++)this.trailPoints.push(new T);this.trailCount=0,this.light=null,this.lightColor=new Y,this.lightBoost=0,this.createShaders(),this.createParticles()}get config(){return D[this.element]}get isActive(){return this.phase!==zi.IDLE&&this.phase!==zi.DONE}get isFinished(){return this.phase===zi.DONE}createShaders(){}createParticles(){}onSpawn(){}onTravel(e){}onImpact(){}onFade(e,t){}onDestroy(){}get impactDuration(){return 1.1}get fadeDuration(){return 1.2}spawn(e){this.curve=e,this.curveLength=Math.max(.001,e.getLength()),this.distance=0,this.u=0,this.age=0,this.impactTime=0,this.fadeTime=0,this.trailCount=0,this.phase=zi.TRAVEL,this._samplePath(0,this.position),e.getTangentAt(0,this.tangent),this._tiltTangent(0),this.previousPosition.copy(this.position),this.velocity.set(0,0,0),this._updateOrientation(1),this.light=this.ctx.lights.acquire(),this.group.visible=!0,this.onSpawn()}followPath(e){let t=this.config.speed*D.global.speed,i=Jn(0,.16,this.age),n=1-.35*Jn(.82,1,this.u),s=this.speedProfile(this.u);this.distance+=t*i*n*s*e;let a=this.u;return this.u=ke(this.distance/this.curveLength),this.previousPosition.copy(this.position),this._samplePath(this.u,this.position),this.curve.getTangentAt(this.u,this.tangent),this._tiltTangent(this.u),e>1e-5&&this.velocity.copy(this.position).sub(this.previousPosition).multiplyScalar(1/e),this._updateOrientation(1-Math.pow(.0015,e)),this._updateTrailWindow(),this.u>=1&&a<1}speedProfile(e){return 1}pathHeight(e){return 0}_samplePath(e,t){let i=ke(e);this.curve.getPointAt(i,t);let n=this.pathHeight(i);return n!==0&&(t.y+=n),t}_tiltTangent(e){let i=(this.pathHeight(ke(e+.01))-this.pathHeight(ke(e-.01)))/(.02*this.curveLength);i!==0&&(this.tangent.y+=i,this.tangent.normalize())}_updateOrientation(e){$m.lookAt(this.tangent,H1,G1),Zm.setFromRotationMatrix($m),this.orientation.slerp(Zm,ke(e))}_updateTrailWindow(e){let t=e??this.trailLength,i=Math.min(1,t/this.curveLength),n=Math.max(0,this.u-i),s=this.trailPoints.length;for(let a=0;a<s;a++){let o=n+(this.u-n)*(a/(s-1));this._samplePath(o,this.trailPoints[a])}this.trailCount=this.u>.001?s:0}get trailLength(){return 6}update(e){if(this.isActive)switch(this.age+=e,this.phase){case zi.TRAVEL:{let t=this.followPath(e);this.onTravel(e),this._updateLight(e,1),t&&(this.phase=zi.IMPACT,this.impactTime=0,this.onImpact()),this.age>this.config.lifetime*D.global.lifetime*4&&(this.phase=zi.IMPACT,this.onImpact());break}case zi.IMPACT:{this.impactTime+=e;let t=ke(this.impactTime/this.impactDuration);this.onFade(e,t),this._updateLight(e,1-Lt.inQuad(t)*.35),t>=1&&(this.phase=zi.FADE,this.fadeTime=0);break}case zi.FADE:{this.fadeTime+=e;let t=ke(this.fadeTime/this.fadeDuration);this.onFade(e,1+t),this._updateLight(e,(1-t)*.4),t>=1&&(this.phase=zi.DONE);break}default:break}}_updateLight(e,t){if(!this.light)return;let i=this.config;this.lightColor.copy(se(i.lightColor));let n=.85+.15*Math.sin(this.age*34)*Math.sin(this.age*11.3);this.ctx.lights.set(this.light,this.position,this.lightColor,i.lightIntensity*t*n+this.lightBoost,i.lightRadius*(1+this.lightBoost*.02),e),this.lightBoost=Math.max(0,this.lightBoost-this.lightBoost*4.5*e-.5*e)}destroy(){this.onDestroy(),this.ctx.lights.release(this.light),this.light=null,this.group.visible=!1,this.phase=zi.IDLE,this.curve=null}dispose(){this.group.parent?.remove(this.group)}};var W1=1.55;function Jm(){return W1*(1+D.fire.bulge)*1.3}var Km=`
  uniform float uWakeSpread;
  float flameProfile(float u) {
    return (0.34 + 0.66 * pow(u, 0.55)) * (1.0 + uWakeSpread * pow(1.0 - u, 1.8));
  }
`,bh=class extends We{constructor(){super({transparent:!0,depthWrite:!1,depthTest:!1,blending:Vl,blendEquation:gn,blendSrc:eo,blendDst:zs,blendSrcAlpha:eo,blendDstAlpha:zs,side:At,toneMapped:!1,uniforms:ti({uRadius:{value:.95},uHeadSize:{value:2.1},uPlume:{value:1.8},uWakeSpread:{value:1.1},uStreamLength:{value:6},uArcLength:{value:7},uTailPad:{value:.3},uDetachment:{value:.5},uSoftness:{value:.45},uShred:{value:1.35},uBulge:{value:.28},uBulgeScale:{value:.5},uFlow:{value:2.4},uBuoyancy:{value:2.6},uSwirl:{value:.45},uSwirlSpeed:{value:.9},uVortex:{value:1.15},uRingFreq:{value:.55},uRingSpeed:{value:1.6},uNoiseFrequency:{value:3.2},uNoiseStrength:{value:.9},uWarp:{value:.2},uTongue:{value:.5},uStreamStretch:{value:.3},uWisp:{value:0},uFlicker:{value:.45},uLick:{value:3.2},uOctaves:{value:5},uTempCore:{value:3500},uTempEdge:{value:1550},uEmissionCurve:{value:2.6},uHeatFocus:{value:1},uHeatFalloff:{value:1.15},uHeatFollow:{value:.2},uTailHeat:{value:.5},uPalette:{value:0},uScatter:{value:.9},uScatterFalloff:{value:2.2},uDensity:{value:1.35},uSoot:{value:1.5},uCoreClarity:{value:.62},uEmission:{value:6.5},uOpacity:{value:1},uSteps:{value:44},uSeed:{value:Math.random()*20},uHeadFade:{value:0},uTailFade:{value:.1},uColorCore:{value:new Y(1,.96,.82)},uColorMid:{value:new Y(1,.69,.18)},uColorEdge:{value:new Y(1,.24,.06)},uColorSmoke:{value:new Y(.14,.1,.09)}}),vertexShader:`
        uniform float uArcLength;
        uniform float uTailPad;
        uniform float uStreamLength;
        uniform float uRadius;
        uniform float uHeadSize;

        attribute float aDist;
        attribute float aRandom;
        attribute vec3  aCenter;
        attribute vec3  aTangent;

        varying vec3  vCenter;
        varying vec3  vTangent;
        varying float vS;
        varying float vRadius;
        varying vec3  vWorld;
        varying float vRandom;

        ${Km}

        void main() {
          vCenter = aCenter;
          vTangent = normalize(aTangent);
          // Metres from the tail of the *stream* (the hull is padded at both
          // ends so its end caps are covered).
          vS = aDist * uArcLength - uTailPad;
          vRandom = aRandom;

          // Local tube radius, so the fragment can size its march window to the
          // flame in front of it instead of to the fattest part of the stream \u2014
          // the thin tail gets fine steps rather than mostly empty ones.
          float u = clamp(vS / max(uStreamLength, 0.01), 0.0, 1.0);
          vRadius = uRadius * flameProfile(u)
                  * (1.0 + (uHeadSize - 1.0) * smoothstep(0.62, 1.0, u));

          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uRadius;
        uniform float uHeadSize;
        uniform float uPlume;
        uniform float uStreamLength;
        uniform float uDetachment;
        uniform float uSoftness;
        uniform float uShred;
        uniform float uBulge;
        uniform float uBulgeScale;
        uniform float uFlow;
        uniform float uBuoyancy;
        uniform float uSwirl;
        uniform float uSwirlSpeed;
        uniform float uVortex;
        uniform float uRingFreq;
        uniform float uRingSpeed;
        uniform float uNoiseFrequency;
        uniform float uNoiseStrength;
        uniform float uWarp;
        uniform float uTongue;
        uniform float uStreamStretch;
        uniform float uWisp;
        uniform float uFlicker;
        uniform float uLick;
        uniform float uOctaves;
        uniform float uTempCore;
        uniform float uTempEdge;
        uniform float uEmissionCurve;
        uniform float uHeatFocus;
        uniform float uHeatFalloff;
        uniform float uHeatFollow;
        uniform float uTailHeat;
        uniform float uPalette;
        uniform float uScatter;
        uniform float uScatterFalloff;
        uniform float uDensity;
        uniform float uSoot;
        uniform float uCoreClarity;
        uniform float uEmission;
        uniform float uOpacity;
        uniform float uSteps;
        uniform float uSeed;
        uniform float uHeadFade;
        uniform float uTailFade;
        uniform vec3  uColorCore;
        uniform vec3  uColorMid;
        uniform vec3  uColorEdge;
        uniform vec3  uColorSmoke;
        uniform float uShaderIntensity;
        uniform float uGlobalGlow;
        uniform vec2  uResolution;
        uniform sampler2D uSceneDepth;
        uniform float uCameraNear;
        uniform float uCameraFar;

        varying vec3  vCenter;
        varying vec3  vTangent;
        varying float vS;
        varying float vRadius;
        varying vec3  vWorld;
        varying float vRandom;

        ${_t}
        ${hi}
        ${Km}

        /* Where the fringe shred starts and stops. REACH_HI bounds how far
           outside the nominal tube the noise can push density, and therefore how
           wide the proxy hull has to be \u2014 it is mirrored by FIRE_SHRED_REACH on
           the JS side. */
        const float REACH_LO = 1.15;
        const float REACH_HI = 1.55;

        /* A volume march needs a *cheap* field: this is trilinear value noise on
           a hashed lattice, roughly a third of the cost of the simplex noise the
           surface shaders use, and indistinguishable once five octaves of it are
           being advected, warped and rolled. */
        float vnoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);

          float a = hash13(i);
          float b = hash13(i + vec3(1.0, 0.0, 0.0));
          float c = hash13(i + vec3(0.0, 1.0, 0.0));
          float d = hash13(i + vec3(1.0, 1.0, 0.0));
          float e = hash13(i + vec3(0.0, 0.0, 1.0));
          float g = hash13(i + vec3(1.0, 0.0, 1.0));
          float h = hash13(i + vec3(0.0, 1.0, 1.0));
          float k = hash13(i + vec3(1.0, 1.0, 1.0));

          return mix(
            mix(mix(a, b, f.x), mix(c, d, f.x), f.y),
            mix(mix(e, g, f.x), mix(h, k, f.x), f.y),
            f.z
          );
        }

        /* Unit-determinant rotation applied between octaves. Value noise is
           built on an axis-aligned lattice, so stacking octaves along the same
           axes lines their features up into a visible grid; rotating the domain
           between them scatters that structure. */
        const mat3 OCTAVE_ROT = mat3(
           0.00,  0.80,  0.60,
          -0.80,  0.36, -0.48,
          -0.60, -0.48,  0.64
        );

        /**
         * Turbulent flame field, normalised to 0..1.
         *
         * Three things separate this from a plain fbm, and two of them are free \u2014
         * they reuse octave values that have already been paid for:
         *
         *  - *progressive domain warping*: each octave is displaced by the one
         *    before it, which folds the field over itself. Straight fbm gives
         *    round, cloud-like blobs; warped fbm gives the curling, billowing
         *    sheets fire actually makes.
         *  - *buoyant shear*: every octave also drifts upward faster than the
         *    last, so fine detail outruns the coarse shapes it sits on and the
         *    structures tear into upward-licking tongues.
         *  - *inter-octave rotation*: see OCTAVE_ROT.
         *
         * @param ridge out \u2014 sharp ridged filaments from the two finest octaves,
         *              0..1, used to shred the fringe into strands.
         * @param coarse out \u2014 the field truncated to its two largest scales,
         *              0..1. Temperature is read off *this* rather than off the
         *              full field; see the note where it is used.
         */
        float flameFbm(vec3 p, float rise, out float ridge, out float coarse) {
          float v = 0.0;
          float a = 0.5;
          float norm = 0.0;
          float scale = 1.0;
          ridge = 0.0;
          coarse = 0.5;

          for (int i = 0; i < 5; i++) {
            if (float(i) >= uOctaves) break;

            float n = vnoise(p);
            v += a * n;
            norm += a;
            if (i == 1) coarse = v / norm;
            // Ridges come from the finest octaves alone. Averaging the coarse
            // octaves in as well produces broad, smooth ridges that trace the
            // iso-lines of the field, and those read as contour lines drawn on
            // the flame rather than as strands in it.
            if (i >= 3) ridge = max(ridge, 1.0 - abs(n * 2.0 - 1.0));

            p = OCTAVE_ROT * p * 2.17 + (n - 0.5) * uWarp * vec3(1.7, 0.9, 1.3);
            scale *= 2.17;
            p.y -= rise * scale * (1.0 + 0.6 * float(i));
            a *= 0.55;
          }

          return v / max(norm, 1e-4);
        }

        /**
         * Planckian radiator, converted to the linear working space.
         *
         * Fire is not a palette, it is a temperature. The reason a real flame
         * runs deep red at its fringe, orange through its body and white in its
         * core is that those are the colours a grey body emits between roughly
         * 1200 K and 3300 K \u2014 and the reason the core blows out while the fringe
         * stays dim is that the power emitted scales as T^4. Both fall out of the
         * physics here instead of having to be dialled in by hand, which is why
         * the result holds together at any exposure.
         *
         * Fit: Tanner Helland's piecewise approximation, valid 1000-40000 K.
         */
        vec3 blackbody(float kelvin) {
          float t = clamp(kelvin, 1000.0, 12000.0) * 0.01;
          vec3 c;
          if (t <= 66.0) {
            c.r = 1.0;
            c.g = 0.3900816 * log(t) - 0.6318414;
            c.b = t <= 19.0 ? 0.0 : 0.5432068 * log(t - 10.0) - 1.1962540;
          } else {
            c.r = 1.2929362 * pow(t - 60.0, -0.1332047);
            c.g = 1.1298909 * pow(t - 60.0, -0.0755148);
            c.b = 1.0;
          }
          c = clamp(c, 0.0, 1.0);
          return c * c * (0.6 + 0.4 * c); // cheap, accurate-enough sRGB -> linear
        }

        /**
         * Density of the flame at a world point.
         *
         * @param heat out \u2014 normalised temperature, 0 at the perturbed surface,
         *             1 in the burning core.
         * @param bath out \u2014 how strongly this point is lit by the flame around
         *             it, for the single-scatter term.
         */
        float flameSample(vec3 p, out float heat, out float bath) {
          heat = 0.0;
          bath = 0.0;

          vec3 rel = p - vCenter;
          float ax = dot(rel, vTangent);
          vec3 perp = rel - vTangent * ax;

          float s = vS + ax;                                  // metres from the tail
          float u = clamp(s / max(uStreamLength, 0.01), 0.0, 1.0);
          float age = 1.0 - u;

          // Billowing wake behind a fireball at the nose.
          float radius = uRadius * flameProfile(u)
                       * (1.0 + (uHeadSize - 1.0) * smoothstep(0.62, 1.0, u));

          // A local frame whose "up" is world up (projected off the tangent), so
          // buoyancy, the teardrop stretch and the vertical elongation of the
          // noise all pull in the direction gravity actually cares about.
          vec3 upAxis = vec3(0.0, 1.0, 0.0) - vTangent * vTangent.y;
          float upLen = length(upAxis);
          upAxis = upLen > 1e-3 ? upAxis / upLen : vec3(1.0, 0.0, 0.0);
          vec3 sideAxis = cross(vTangent, upAxis);

          float py = dot(perp, upAxis);
          float px = dot(perp, sideAxis);

          // Buoyant stretch: mostly upward, so the cross-section is a teardrop
          // rather than a symmetric tube. The underside gets a quarter of it \u2014
          // enough that the flame drapes instead of ending on a flat horizontal
          // cut, which is what an unstretched underside reads as.
          float plume = max(uPlume, 0.05);
          float shapedY = py > 0.0 ? py / plume : py / (1.0 + (plume - 1.0) * 0.25);
          float rad = length(vec2(px, shapedY));

          // Fold the axial overshoot past either end into the radius: a capsule,
          // so the stream ends in round caps instead of being sliced flat.
          float over = s - clamp(s, 0.0, uStreamLength);
          rad = sqrt(rad * rad + over * over);

          // Conservative reject *before* paying for any noise: even with the
          // bulge pushed fully outward the field cannot reach past this. Most
          // samples along most rays land here, so this test is what pays for the
          // headroom the hull needs.
          float qNominal = rad / max(radius, 1e-3);
          if (qNominal > REACH_HI * (1.0 + uBulge)) return 0.0;

          float sFlow = s - uTime * uFlow;                    // streams backwards

          // ---- 1. silhouette: metre-scale lobes -------------------------
          // One octave, wavelength of order the flame's own width. A fireball's
          // outline is dominated by lobes this size; turbulence at flame-detail
          // frequency can only nibble the edge of a capsule and the result still
          // reads as a shaded tube.
          float lobe = vnoise(vec3(px, py * 0.8, sFlow * 0.7) * uBulgeScale
                              + vec3(uSeed, uTime * 0.25, 0.0)) * 2.0 - 1.0;
          radius *= 1.0 + uBulge * lobe;

          float q = rad / max(radius, 1e-3);
          float edge = 1.0 - q;
          if (edge < -1.2) return 0.0;

          // ---- 2. vortex roll-up ----------------------------------------
          // Noise domain attached to the stream (a local frame around the axis)
          // so the fire is carried along instead of swimming through the world.
          vec2 rp = rot2(s * uSwirl * 0.3 + uTime * uSwirlSpeed + uSeed) * vec2(px, py);

          // Hot gas sheds ring vortices that travel back down the wake and grow
          // as they age. Rotating the domain in the (streamwise, vertical) plane
          // by that travelling wave folds the field over on itself \u2014 this is what
          // produces curling, mushrooming billows. Plain fbm, at any octave
          // count, makes clouds; it never makes curls. The rotation is strongest
          // on the axis and dies off outside the tube, so the fringe is sheared
          // past the core rather than rotating rigidly with it.
          float phase = s * uRingFreq - uTime * uRingSpeed + uSeed;
          float roll = uVortex * sin(phase * 6.2831853)
                     * smoothstep(0.0, 0.32, age) * exp(-q * q * 0.7);
          vec2 rolled = rot2(roll) * vec2(sFlow * uStreamStretch, rp.y * uTongue);

          // ---- 3. turbulence --------------------------------------------
          // Anisotropic on purpose: a lower frequency vertically and along the
          // flow draws every structure out into a tall, streamwise tongue.
          vec3 np = vec3(rp.x, rolled.y, rolled.x) * uNoiseFrequency;
          np.y -= uTime * uBuoyancy;                          // hot gas climbs

          // Radial shear. Gas at the fringe is unconfined and has been climbing
          // and falling behind for longer than gas on the axis, so the domain is
          // dragged upward and backward in proportion to how far out it sits.
          // This is what turns rounded blobs into the tongues that lick up off a
          // flame's edge: without a shear the structures are the same shape
          // everywhere and only their size changes.
          np.y -= uLick * q * q;
          np.z += uLick * 0.45 * q * q;

          float ridge, coarse;
          float n = flameFbm(np, uTime * uBuoyancy * 0.06, ridge, coarse) * 2.0 - 1.0;
          coarse = coarse * 2.0 - 1.0;

          // Filaments belong to the fringe. In the body they only mottle a core
          // that should read as one continuous sheet of burning gas.
          //
          // Note the sign: the ridge peaks *on* an iso-line of the noise, so
          // adding it thickens the iso-lines and the flame ends up drawn in
          // bright closed loops, like a contour map. Subtracting it instead
          // deepens the gaps between lobes, which is what actually separates the
          // fringe into strands.
          float fringe = smoothstep(0.3, 1.05, q);
          float turbulent = n * 0.75 + (0.5 - ridge) * uWisp * fringe;

          // ---- 4. shred --------------------------------------------------
          // The heart of the flame is barely touched by the noise while the
          // fringe is torn apart by it. That contrast \u2014 solid burning core, an
          // edge dissolving into wisps \u2014 is most of what reads as "fire".
          //
          // The falloff past REACH_LO is not cosmetic: it is what bounds how far
          // outside the nominal tube the noise can push density. Without it the
          // volume reaches well past the proxy hull and the flame is sliced off
          // along a visibly straight edge.
          // The coherent burning core belongs to the head. By the far end of the
          // wake the gas has been churning for the whole flight and there is no
          // quiet axis left, so the erosion floor climbs with age.
          float shred = mix(mix(0.26, 1.0, age), 1.8 * uShred, smoothstep(0.06, 1.05, q))
                      * (1.0 - smoothstep(REACH_LO, REACH_HI, q));
          // Turbulence is *fully developed* in the wake and still growing at the
          // head: the gas at the far end has had the whole flight to break up.
          // Without this the tail is the smoothest part of the volume, and a
          // smooth field marched with a hard density threshold renders its own
          // iso-surfaces as concentric shells \u2014 the flame ends up wearing
          // contour rings exactly where it should look most chaotic.
          float erosion = uNoiseStrength * shred * (1.0 + 1.3 * age);
          float field = edge + turbulent * erosion;
          field -= uDetachment * age * 0.55;                  // the tail tears into puffs

          // Temperature gets its own, deliberately blunter field, and the reason
          // is the single least obvious thing in this shader.
          //
          // Radiated power goes as a high power of temperature, so whatever
          // drives the temperature gets its contrast multiplied several-fold on
          // screen. Drive it from the full density field and that amplification
          // lands on the level sets of turbulent noise \u2014 which are nested closed
          // loops \u2014 and the flame comes out looking like polished agate: dense
          // parallel contour lines wrapping every blob. It is unmistakable once
          // seen and impossible to tune away from the colour end.
          //
          // So the contrast is carried by the capsule falloff, i.e. geometry: hot on the
          // axis, cooling outward, no level sets of its own. The noise only
          // *displaces* that profile \u2014 enough that a tongue stays hot along its
          // spine, not enough to draw itself. And it is the two coarsest octaves
          // that do the displacing, since a reaction zone is thick compared with
          // the smallest turbulent scales.
          // Deliberately not the age-amplified erosion the density uses: letting
          // the wake's extra churn into the temperature brings the agate straight
          // back, and only in the tail, which is the last place it is wanted.
          float heatField = edge + coarse * uHeatFollow * uNoiseStrength * shred
                          - uDetachment * age * 0.55;

          float d = smoothstep(0.0, clamp(uSoftness, 0.05, 1.0), field);
          if (d <= 0.0) return 0.0;

          d *= smoothstep(0.0, max(uTailFade, 0.01), u);
          d *= 1.0 - smoothstep(1.0 - uHeadFade, 1.0, u) * step(0.001, uHeadFade);

          // ---- temperature ------------------------------------------------
          // Follows the *perturbed* shape rather than the distance to the axis, so
          // a tongue the large eddies pushed outward stays hot along its own spine
          // and cools toward its own tip \u2014 the difference between filaments that
          // are burning and filaments that have been painted orange onto a
          // cylinder. Reading it off the density instead would clamp to 1 across
          // the whole core and flatten the flame into a single white blob.
          float interior = clamp(heatField * uHeatFocus, 0.0, 1.0);
          // Spent gas has mixed. It no longer has a hot axis and a cool skin \u2014
          // it is all roughly one temperature, simply dimming. Flattening the
          // radial profile with age is also what keeps the thin tail from
          // rendering as a stack of nested rings: that is where the radial
          // gradient is steepest, so that is where equal steps of temperature
          // are packed closest together and the high radiance exponent turns
          // them into visible bands.
          interior = mix(interior, 0.55, age * age * 0.65);
          // ...and behind the head it has also had time to radiate away.
          float cool = mix(uTailHeat, 1.0, pow(u, 0.55));
          heat = clamp(pow(interior, max(uHeatFalloff, 0.05)) * cool, 0.0, 1.0);

          // Cool gas close to the burning core is bathed in its light.
          bath = exp(-max(q - 0.5, 0.0) * uScatterFalloff) * (1.0 - heat);

          return d * uDensity;
        }

        void main() {
          vec3 ro = cameraPosition;
          vec3 rd = normalize(vWorld - ro);

          // The hull is a camera-facing strip through the axis, so every pixel
          // gets exactly one fragment and that fragment has to march the whole
          // volume along its ray. Bounding it with a sphere is what the obvious
          // implementation does, and it is ruinous here: the flame is stretched
          // two-and-a-half times taller than it is wide, so a sphere big enough
          // to hold it is two-and-a-half times too long in the direction almost
          // every ray actually travels \u2014 the fixed step budget gets spread over
          // a slab that is mostly empty and the volume samples at a fraction of
          // the resolution it should.
          //
          // Bounding with the *ellipsoid* the volume actually occupies instead
          // costs one extra dot product and buys back that factor directly as
          // step density. Solve it as a unit sphere in the squashed frame.
          float reach = REACH_HI * (1.0 + uBulge);
          vec3 up = vec3(0.0, 1.0, 0.0) - vTangent * vTangent.y;
          float upLen = length(up);
          up = upLen > 1e-3 ? up / upLen : vec3(1.0, 0.0, 0.0);
          vec3 side = cross(vTangent, up);

          float rPerp = max(vRadius * reach, uRadius * 0.2);
          float rUp   = rPerp * max(uPlume, 1.0);
          float rDown = rPerp * (1.0 + (max(uPlume, 1.0) - 1.0) * 0.25);
          // The plume only stretches upward, so the bound is an ellipsoid lifted
          // off the axis rather than centred on it.
          float rVert = (rUp + rDown) * 0.5;
          vec3 origin = vCenter + up * (rUp - rDown) * 0.5;
          // Looking down the barrel of the stream, a ray stays inside the volume
          // for its whole length; broadside, it is through in one diameter.
          float axial = abs(dot(rd, vTangent));
          float rLong = mix(rPerp, max(uStreamLength * 0.6, rPerp), axial * axial);

          vec3 o = ro - origin;
          vec3 eo = vec3(dot(o, side) / rPerp, dot(o, up) / rVert, dot(o, vTangent) / rLong);
          vec3 ed = vec3(dot(rd, side) / rPerp, dot(rd, up) / rVert, dot(rd, vTangent) / rLong);
          float ea = dot(ed, ed);
          float eb = dot(eo, ed);
          float ec = dot(eo, eo) - 1.0;
          float disc = eb * eb - ea * ec;
          if (disc <= 0.0) discard;
          float esq = sqrt(disc);
          float maxRadius = rPerp;
          float t0 = max((-eb - esq) / ea, 0.02);
          float t1 = (-eb + esq) / ea;

          // Clip the march on the opaque scene: correct occlusion by the ground
          // and the character, for free.
          float dzdt = (viewMatrix * vec4(rd, 0.0)).z;
          float packed = unpackRGBAToDepth(texture2D(uSceneDepth, gl_FragCoord.xy / uResolution));
          float sceneViewZ = perspectiveDepthToViewZ(packed, uCameraNear, uCameraFar);
          float tScene = dzdt < -1e-5 ? sceneViewZ / dzdt : 1e6;
          t1 = min(t1, tScene);
          if (t1 <= t0) discard;

          float steps = clamp(uSteps, 6.0, 72.0);
          float baseStep = (t1 - t0) / steps;
          // Dither the entry point: a fixed start turns the slices into visible
          // onion rings, a per-pixel offset turns them into grain the bloom eats.
          float t = t0 + baseStep * hash13(vec3(gl_FragCoord.xy, fract(uTime) * 64.0));

          // One flicker value for the whole ray \u2014 the flame brightens and dims
          // as a body, not per sample. Two rates: a slow roll from the bulk of
          // the gas, a fast tremor from the burn itself.
          // Amplitude deliberately modest and clamped. This multiplies the whole
          // ray, so a swing wide enough to look dramatic on paper reads on screen
          // as the fireball guttering out for a frame at a time.
          float flickN = vnoise(vec3(uTime * 5.3, uSeed, 0.0)) * 0.7
                       + vnoise(vec3(uTime * 13.1, uSeed * 2.0, 5.0)) * 0.3;
          float flick = clamp(1.0 + uFlicker * 0.6 * (flickN * 2.0 - 1.0), 0.4, 1.7);

          vec3 acc = vec3(0.0);
          float transmittance = 1.0;
          // The hull has to be wide enough for the noise to push the volume out
          // to its full reach, which leaves most rays crossing a lot of empty
          // space. Coasting through it at a coarser stride \u2014 and dropping back
          // to the fine one the moment anything is hit \u2014 buys back the cost of
          // that headroom without thinning the samples where they matter.
          float stride = 1.0;

          for (int i = 0; i < 72; i++) {
            if (t >= t1 || transmittance < 0.012) break;

            float heat, bath;
            float d = flameSample(ro + rd * t, heat, bath);
            float stepSize = baseStep * stride;

            if (d > 0.002) {
              stride = 1.0;
              stepSize = baseStep;
              // Soften the contact with whatever the march ran into.
              d *= clamp((tScene - t) / max(maxRadius * 0.6, 1e-3), 0.0, 1.0);

              float kelvin = mix(uTempEdge, uTempCore, heat);
              // The palette blend keeps the editor's four colour stops meaningful
              // without letting them fight the physics: at 0 the flame is a pure
              // radiator, at 1 it is the hand-authored ramp.
              vec3 artistic = gradient4(uColorCore, uColorMid, uColorEdge, uColorSmoke,
                                        pow(1.0 - heat, 0.85));
              vec3 tint = mix(blackbody(kelvin), artistic, clamp(uPalette, 0.0, 1.0));

              // Stefan-Boltzmann. This single exponent is what gives the volume
              // its enormous internal dynamic range: a white-hot core forty times
              // brighter than the red gas two centimetres outside it.
              float power = pow(kelvin / max(uTempCore, 1.0), uEmissionCurve);
              vec3 emission = tint * power;

              // Single scatter: the sooty gas wrapped around the burn does not
              // radiate on its own, it reflects. Without this term the fringe
              // and the smoky underside collapse to flat black and the flame
              // loses the halo that sits between it and the smoke.
              emission += mix(uColorEdge, uColorMid, bath) * uScatter * bath * bath * 0.06;

              acc += emission * uEmission * flick * d * transmittance * stepSize;

              // Soot extinction: the cool fringe blocks the background hard, and
              // even the hot gas keeps enough of it to occlude its own far side,
              // which is what leaves visible structure in the fireball instead
              // of one integrated white disc.
              // Squared, so only the genuinely white-hot gas turns clear. Fading
              // the soot away linearly with temperature thins the merely warm
              // gas on the near face too, and that gas is exactly what draws the
              // dark filaments across a real fireball's bright interior.
              transmittance *= exp(-d * uSoot * mix(1.0, uCoreClarity, heat * heat) * stepSize);
            } else {
              stride = min(stride * 1.6, 2.2);
            }

            t += stepSize;
          }

          float alpha = clamp((1.0 - transmittance) * uOpacity, 0.0, 1.0);
          vec3 color = acc * uOpacity * uGlobalGlow * mix(0.65, 1.0, uShaderIntensity);
          if (alpha < 0.002 && max(color.r, max(color.g, color.b)) < 0.002) discard;

          gl_FragColor = vec4(color, alpha);
        }
      `})}sync(){let e=D.fire,t=D.global,i=this.uniforms;i.uRadius.value=e.flameWidth,i.uHeadSize.value=e.headSize,i.uPlume.value=e.flameHeight,i.uWakeSpread.value=e.wakeSpread,i.uDetachment.value=e.detachment,i.uSoftness.value=e.softness,i.uShred.value=e.shred,i.uBulge.value=e.bulge,i.uBulgeScale.value=e.bulgeScale,i.uFlow.value=e.flameSpeed*t.noiseSpeed,i.uBuoyancy.value=e.buoyancy*t.noiseSpeed,i.uSwirl.value=e.flameCurl*t.turbulence,i.uSwirlSpeed.value=e.flameSpeed*.35*t.noiseSpeed,i.uVortex.value=e.vortex*t.turbulence,i.uRingFreq.value=e.ringFrequency,i.uRingSpeed.value=e.ringSpeed*t.noiseSpeed,i.uNoiseFrequency.value=e.noiseFrequency*t.noiseFrequency,i.uNoiseStrength.value=.28*e.flameTurbulence*e.noiseStrength*t.turbulence*t.noiseStrength,i.uWarp.value=e.flameWarp*t.turbulence,i.uTongue.value=e.tongueStretch,i.uStreamStretch.value=e.streamStretch,i.uWisp.value=e.wisps,i.uFlicker.value=e.flicker,i.uLick.value=e.lick,i.uOctaves.value=e.detailOctaves,i.uTempCore.value=e.tempCore,i.uTempEdge.value=e.tempEdge,i.uEmissionCurve.value=e.emissionCurve,i.uHeatFocus.value=e.heatFocus,i.uHeatFalloff.value=e.heatFalloff,i.uHeatFollow.value=e.heatFollow,i.uTailHeat.value=e.tailHeat,i.uPalette.value=e.paletteBlend,i.uScatter.value=e.scatter,i.uScatterFalloff.value=e.scatterFalloff,i.uDensity.value=e.volumeDensity,i.uSoot.value=e.soot,i.uCoreClarity.value=e.coreClarity,i.uEmission.value=e.glow*2.4,i.uOpacity.value=e.opacity*t.opacity,i.uSteps.value=e.volumeSteps,i.uColorCore.value.copy(se(e.colorCore)),i.uColorMid.value.copy(se(e.colorMid)),i.uColorEdge.value.copy(se(e.colorEdge)),i.uColorSmoke.value.copy(se(e.colorSmoke))}};var Rs=class extends We{constructor({upright:e=!1,stream:t=!1,frequency:i=2.2,speed:n=1.4,strength:s=1}={}){super({transparent:!0,depthWrite:!1,depthTest:!1,blending:_i,side:At,toneMapped:!1,uniforms:ti({uStrength:{value:s},uFrequency:{value:i},uSpeed:{value:n},uHeight:{value:1},uFalloff:{value:1},uSeed:{value:Math.random()*10},uRise:{value:1}}),defines:{...e?{UPRIGHT:""}:{},...t?{STREAM:""}:{}},vertexShader:`
        uniform float uHeight;
        varying vec2 vUv;
        varying vec3 vWorld;

        void main() {
          vUv = uv;
          vec3 pos = position;
          #ifdef UPRIGHT
            pos.y += uv.y * (uHeight - 1.0);
          #endif
          vec4 world = modelMatrix * vec4(pos, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uStrength;
        uniform float uFrequency;
        uniform float uSpeed;
        uniform float uFalloff;
        uniform float uSeed;
        uniform float uRise;
        uniform float uShaderIntensity;

        varying vec2 vUv;
        varying vec3 vWorld;

        ${_t}

        void main() {
          vec3 np = vec3(vWorld.xz * uFrequency, vWorld.y * uFrequency * 0.6 - uTime * uSpeed * uRise + uSeed);
          float nx = snoise(np);
          float ny = snoise(np + vec3(19.3, 7.7, 31.1));

          // Fade at the silhouette so the warp never shows a hard border.
          vec2 c = (vUv - 0.5) * 2.0;
          float mask = 1.0 - smoothstep(0.35, 1.0, length(vec2(c.x, c.y * uFalloff)));
          #ifdef UPRIGHT
            mask = (1.0 - smoothstep(0.25, 1.0, vUv.y)) * smoothstep(0.0, 0.12, vUv.x);
          #endif
          #ifdef STREAM
            // Long camera-facing strip: feather across it, fade out at the tail
            // only \u2014 the head keeps its full shimmer.
            mask = (1.0 - smoothstep(0.35, 1.0, abs(c.y))) * smoothstep(0.0, 0.18, vUv.x);
          #endif

          float strength = uStrength * uShaderIntensity * mask;
          if (strength < 0.002) discard;

          gl_FragColor = vec4(vec2(nx, ny) * 0.5 + 0.5, strength, mask);
        }
      `})}};var ae={},Vi=new T,Li=new T,Sh=new T,X1=new Y,q1=new Y,Y1=new Y,$1=new Y;function jm(r,e,t){return(.34+.66*Math.pow(r,.55))*(1+t*Math.pow(1-r,1.8))*(1+(e-1)*Jn(.62,1,r))}var wh=class extends In{constructor(e){super("fire",e)}createShaders(){this.ribbon=new Pn(72,{frame:!0}),this.hullPoints=[];for(let e=0;e<70;e++)this.hullPoints.push(new T);this.fireMaterial=new bh,this.fireMesh=new He(this.ribbon.geometry,this.fireMaterial),this.fireMesh.layers.set(Ye.VFX),this.fireMesh.renderOrder=11,this.distortionMaterial=new Rs({stream:!0,frequency:2.1,speed:1.5}),this.distortionMesh=new He(this.ribbon.geometry,this.distortionMaterial),this.distortionMesh.layers.set(Ye.DISTORTION);for(let e of[this.fireMesh,this.distortionMesh])e.frustumCulled=!1,e.matrixAutoUpdate=!1,this.group.add(e)}createParticles(){let e=this.ctx.particles;this.embers=e.get("fire.embers",{capacity:4e3,shape:ri.SOFT,additive:!0,softFade:.4}),this.embers.uniforms.uGravity.value.set(0,1.4,0),this.embers.uniforms.uDrag.value=1.1,this.embers.uniforms.uEndSize.value=.05,this.embers.uniforms.uFadeOut.value=.25,this.sparks=e.get("fire.sparks",{capacity:2e3,shape:ri.STREAK,additive:!0,stretch:!0,softFade:.3}),this.sparks.uniforms.uGravity.value.set(0,-9.5,0),this.sparks.uniforms.uDrag.value=.55,this.sparks.uniforms.uEndSize.value=.25,this.sparks.uniforms.uStretch.value=.12,this.smoke=e.get("fire.smoke",{capacity:1400,shape:ri.SMOKE,additive:!1,curl:!0,softFade:1.2}),this.smoke.uniforms.uGravity.value.set(0,.75,0),this.smoke.uniforms.uDrag.value=1.6,this.smoke.uniforms.uEndSize.value=3.4,this.smoke.uniforms.uFadeIn.value=.18,this.smoke.uniforms.uFadeOut.value=.35,this.emberEmitter=new ii,this.smokeEmitter=new ii,this.sparkEmitter=new ii}get trailLength(){return D.fire.streamLength}get impactDuration(){return .85}get fadeDuration(){return 1}pathHeight(e){let t=D.fire;return t.flightHeight*(.45+.55*Jn(0,.22,e))+t.flightArc*Math.sin(Math.PI*e)}onSpawn(){this.emberEmitter.reset(),this.smokeEmitter.reset(),this.sparkEmitter.reset(),this.fireMaterial.uniforms.uHeadFade.value=0,this.fireMaterial.uniforms.uSeed.value=Math.random()*20,this.ribbon.clear()}_syncUniforms(){let e=D.fire,t=D.global;this.fireMaterial.sync();let i=this.distortionMaterial.uniforms;i.uStrength.value=e.heatDistortion*t.distortion,i.uFrequency.value=.9+e.noiseFrequency*.5,i.uSpeed.value=e.flameSpeed*.8;let n=se(e.colorCore),s=se(e.colorMid),a=se(e.colorEdge),o=se(e.colorSmoke);this.embers.setGradient(n,s,a,o),this.embers.uniforms.uSizeScale.value=e.emberSize*t.particleSize*8,this.embers.uniforms.uLifeScale.value=t.particleLifetime,this.embers.uniforms.uSpeedScale.value=t.particleSpeed,this.embers.uniforms.uTurbulence.value=.55*t.turbulence,this.embers.uniforms.uGlow.value=e.glow*.55,this.sparks.setGradient(n,n,s,a),this.sparks.uniforms.uSizeScale.value=e.emberSize*t.particleSize*5,this.sparks.uniforms.uLifeScale.value=t.particleLifetime,this.sparks.uniforms.uSpeedScale.value=t.particleSpeed,this.sparks.uniforms.uGlow.value=e.glow*.9,this.smoke.setGradient(X1.copy(a).multiplyScalar(.14),q1.copy(o).multiplyScalar(5.5),Y1.copy(o).multiplyScalar(3),$1.copy(o).multiplyScalar(1.2)),this.smoke.uniforms.uSizeScale.value=e.smokeSize*t.particleSize,this.smoke.uniforms.uLifeScale.value=t.particleLifetime,this.smoke.uniforms.uOpacity.value=e.smokeDensity*t.opacity,this.smoke.uniforms.uGlow.value=1,this.smoke.uniforms.uTurbulence.value=.5*t.turbulence}onTravel(e){this._syncUniforms(),this._buildHull(),this._emitStream(e)}_buildHull(e=1){let t=D.fire,i=this.trailCount,n=this.trailPoints;if(i<2){this.ribbon.clear();return}let s=0;for(let m=1;m<i;m++)s+=n[m].distanceTo(n[m-1]);if(s<.001){this.ribbon.clear();return}let a=t.flameWidth*e,o=t.headSize,l=t.wakeSpread,c=a*o,h=Jm(),u=a*jm(0,1,l)*h,d=c*h,f=this.hullPoints;Li.copy(n[0]).sub(n[1]),Li.lengthSq()<1e-8&&Li.copy(this.tangent).negate(),f[0].copy(n[0]).addScaledVector(Li.normalize(),u);for(let m=0;m<i;m++){let b=1-m/(i-1);f[m+1].copy(n[m]),f[m+1].y+=t.wakeRise*Math.pow(b,1.5)}f[0].y+=t.wakeRise,Li.copy(n[i-1]).sub(n[i-2]),Li.lengthSq()<1e-8&&Li.copy(this.tangent),f[i+1].copy(n[i-1]).addScaledVector(Li.normalize(),d);let p=u+s+d,y=this.fireMaterial.uniforms;y.uRadius.value=a,y.uStreamLength.value=s,y.uArcLength.value=p,y.uTailPad.value=u;let g=1.08*h*Math.max(1,t.flameHeight);this.ribbon.build(f,{count:i+2,width:2*c*g,mode:Ji.BILLBOARD,cameraPosition:this.ctx.camera.position,widthProfile:m=>jm(ke((m*p-u)/s),o,l)/o})}_emitStream(e){let t=D.fire,i=D.global,n=Xe.uTime.value,s=i.particleCount,a=t.flameWidth;Sh.copy(this.velocity).multiplyScalar(.22);let o=Math.round(this.emberEmitter.tick(e,t.emberRate*t.emberCount)*s);if(o>0&&(ae.position=Vi.copy(this.position),ae.radius=a*t.headSize*.6,ae.direction=Li.set(0,1,0),ae.speed=t.emberSpeed,ae.speedVariance=.5,ae.spread=.9,ae.inherit=Sh,ae.anchor=null,ae.size=.12,ae.sizeVariance=.55,ae.life=t.emberLifetime,ae.lifeVariance=.4,ae.spin=0,ae.tint=null,ae.time=n,this.embers.emit(Math.ceil(o*.6),ae),this.trailCount>4)){let h=Math.floor(et(0,this.trailCount-1));ae.position=Vi.copy(this.trailPoints[h]),ae.radius=a*.7,ae.speed=t.emberSpeed*.55,ae.inherit=null,this.embers.emit(Math.floor(o*.4),ae)}let l=Math.round(this.sparkEmitter.tick(e,t.sparkRate)*s);l>0&&(ae.position=Vi.copy(this.position),ae.radius=a*.45,ae.direction=Li.copy(this.tangent).multiplyScalar(.6).setY(.35),ae.speed=t.sparkSpeed,ae.speedVariance=.6,ae.spread=.9,ae.inherit=Sh,ae.size=.16,ae.sizeVariance=.5,ae.life=.75,ae.lifeVariance=.5,ae.tint=null,ae.time=n,this.sparks.emit(l,ae));let c=Math.round(this.smokeEmitter.tick(e,55*t.smokeDensity)*s);if(c>0&&(ae.position=Vi.copy(this.position).addScaledVector(this.tangent,-a*t.headSize*1.1),Vi.y+=a*.5,ae.radius=a*.8,ae.direction=Li.set(0,1,0),ae.speed=t.smokeSpeed,ae.speedVariance=.5,ae.spread=.65,ae.inherit=Sh,ae.size=.9,ae.sizeVariance=.4,ae.life=t.smokeLifetime,ae.lifeVariance=.35,ae.spin=1.2,ae.tint=null,ae.time=n,this.smoke.emit(Math.ceil(c*.55),ae),this.trailCount>4)){let h=Math.floor(et(0,this.trailCount-1));ae.position=Vi.copy(this.trailPoints[h]),Vi.y+=a*.8,ae.radius=a*1.3,ae.speed=t.smokeSpeed*.7,ae.spread=.9,ae.inherit=null,ae.size=1.15,this.smoke.emit(Math.floor(c*.45),ae)}}onImpact(){let e=D.fire,t=D.global,i=Xe.uTime.value,n=e.explosionSize*t.explosionIntensity,s=se(e.colorCore),a=se(e.colorMid),o=se(e.colorEdge);Vi.copy(this.position);let l=ke(1-Math.max(0,this.position.y)/(n*1.2+1.5));this.ctx.bursts.spawn(Pi.FIRE,Vi,{radius:n*.25,endRadius:n,life:.85,intensity:e.explosionBrightness*t.glow,displace:.5,turbulence:e.flameTurbulence*.5,colorA:s,colorB:a,colorC:o}),this.ctx.bursts.spawn(Pi.FIRE,Vi,{radius:n*.1,endRadius:n*.55,life:.35,intensity:e.explosionBrightness*2.2*t.glow,displace:.2,colorA:s,colorB:s,colorC:a}),this.ctx.bursts.spawn(Pi.AIR,Vi,{radius:n*.3,endRadius:n*2.1,life:.45,intensity:1.6*t.glow,fresnel:1.6,opacity:.7,displace:.12,colorA:s,colorB:a,colorC:a}),l>.04&&(this.ctx.decals.spawn(It.SCORCH,this.position,{radius:n*.85,life:7,intensity:.9*l,colorA:se(e.colorSmoke),colorB:a}),this.ctx.decals.spawn(It.SHOCKWAVE,this.position,{radius:n*1.6,life:.65,width:.09,intensity:1.4*l,colorA:a,colorB:s}));let c=t.particleCount;ae.position=Vi,ae.radius=n*.25,ae.direction=Li.set(0,.35,0),ae.speed=7*n*.4,ae.speedVariance=.75,ae.spread=1,ae.inherit=null,ae.anchor=null,ae.size=.2,ae.sizeVariance=.6,ae.life=1.5,ae.lifeVariance=.5,ae.spin=0,ae.tint=null,ae.time=i,this.embers.emit(Math.round(220*c),ae),ae.direction=Li.set(0,0,0),ae.speed=14*n*.4,ae.size=.22,ae.life=1.2,ae.spread=1,this.sparks.emit(Math.round(160*c),ae),ae.position=Vi,ae.direction=Li.set(0,.5,0),ae.speed=3.2,ae.spread=.9,ae.size=1.5,ae.life=e.smokeLifetime*1.6,ae.spin=1,this.smoke.emit(Math.round(70*c),ae),this.ctx.shake.add(.42*e.explosionShake*t.explosionIntensity,1.9,26),this.ctx.flash.trigger(a,e.explosionFlash*t.explosionIntensity*.5),this.lightBoost=e.lightIntensity*2.4*t.explosionIntensity}onFade(e,t){let i=D.fire;this._syncUniforms();let n=ke(t),s=i.streamLength*(1-ke(t*.85));s>.05&&this.curve?(this._updateTrailWindow(s),this._buildHull(1-n*.65)):this.ribbon.clear();let a=this.fireMaterial.uniforms;a.uOpacity.value=$i(i.opacity*D.global.opacity,0,n),a.uHeadFade.value=n*.35,a.uDetachment.value=$i(i.detachment,1.1,n),this.distortionMaterial.uniforms.uStrength.value=i.heatDistortion*D.global.distortion*(1-n)}onDestroy(){this.ribbon.clear()}dispose(){this.ribbon.dispose(),this.fireMaterial.dispose(),this.distortionMaterial.dispose(),super.dispose()}};var Qm=new T,Mh=class extends We{constructor(){super({transparent:!0,depthWrite:!1,depthTest:!1,blending:_i,side:At,toneMapped:!1,uniforms:ti({uEnvMap:Xe.uEnvMap,uRadius:{value:.62},uHeadSize:{value:2},uCrest:{value:1.45},uStreamLength:{value:8},uArcLength:{value:9},uTailPad:{value:.3},uTailFade:{value:.22},uWaveAmplitude:{value:.3},uWaveFrequency:{value:1.5},uChop:{value:.85},uFlow:{value:1.6},uNoiseFrequency:{value:1.9},uSwirl:{value:.8},uColorDeep:{value:new Y(.015,.09,.2)},uColorShallow:{value:new Y(.09,.62,.72)},uColorFoam:{value:new Y(.92,.98,1)},uDepthDensity:{value:.75},uTransparency:{value:.72},uFresnel:{value:1.5},uEnvIntensity:{value:.85},uSpecular:{value:1.4},uTranslucency:{value:1.2},uFoam:{value:1},uFoamSharpness:{value:1.6},uSunDir:{value:new T(-.8,-.55,-.2).normalize()},uSunColor:{value:new Y(1,.95,.86)},uDetail:{value:1},uStreamStretch:{value:3.2},uCrestSharpness:{value:.35},uShred:{value:.8},uShredDepth:{value:.5},uSkyColor:{value:new Y(.28,.42,.62)},uSkyIntensity:{value:.5},uGlow:{value:1},uOpacity:{value:1},uSteps:{value:24},uSeed:{value:Math.random()*20}}),vertexShader:`
        uniform float uArcLength;
        uniform float uTailPad;
        uniform float uStreamLength;
        uniform float uRadius;
        uniform float uHeadSize;

        attribute float aDist;
        attribute float aRandom;
        attribute vec3  aCenter;
        attribute vec3  aTangent;

        varying vec3  vCenter;
        varying vec3  vTangent;
        varying float vS;
        varying float vRadius;
        varying vec3  vWorld;
        varying float vRandom;

        void main() {
          vCenter = aCenter;
          vTangent = normalize(aTangent);
          // Metres from the tail of the *body* \u2014 the hull is padded at both ends
          // so its end caps are covered.
          vS = aDist * uArcLength - uTailPad;
          vRandom = aRandom;

          // Local tube radius, so the fragment sizes its march window to the
          // water actually in front of it instead of to the fattest part of the
          // body: the thin tail gets fine steps rather than mostly empty ones.
          float u = clamp(vS / max(uStreamLength, 0.01), 0.0, 1.0);
          vRadius = uRadius * (0.5 + 0.5 * pow(u, 0.6))
                  * (1.0 + (uHeadSize - 1.0) * smoothstep(0.62, 1.0, u));

          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform sampler2D uEnvMap;
        uniform float uRadius;
        uniform float uHeadSize;
        uniform float uCrest;
        uniform float uStreamLength;
        uniform float uTailFade;
        uniform float uWaveAmplitude;
        uniform float uWaveFrequency;
        uniform float uChop;
        uniform float uFlow;
        uniform float uNoiseFrequency;
        uniform float uSwirl;
        uniform vec3  uColorDeep;
        uniform vec3  uColorShallow;
        uniform vec3  uColorFoam;
        uniform float uDepthDensity;
        uniform float uTransparency;
        uniform float uFresnel;
        uniform float uEnvIntensity;
        uniform float uSpecular;
        uniform float uTranslucency;
        uniform float uFoam;
        uniform float uFoamSharpness;
        uniform vec3  uSunDir;
        uniform vec3  uSunColor;
        uniform float uDetail;
        uniform float uStreamStretch;
        uniform float uCrestSharpness;
        uniform float uShred;
        uniform float uShredDepth;
        uniform vec3  uSkyColor;
        uniform float uSkyIntensity;
        uniform float uGlow;
        uniform float uOpacity;
        uniform float uSteps;
        uniform float uSeed;
        uniform float uShaderIntensity;
        uniform float uGlobalGlow;
        uniform vec2  uResolution;
        uniform sampler2D uSceneDepth;
        uniform float uCameraNear;
        uniform float uCameraFar;

        varying vec3  vCenter;
        varying vec3  vTangent;
        varying float vS;
        varying float vRadius;
        varying vec3  vWorld;
        varying float vRandom;

        ${_t}
        ${hi}

        /* The field is evaluated ~40 times per pixel (march + bisection +
           gradient), so it needs a cheap basis: trilinear value noise on a
           hashed lattice, about a third of the cost of the simplex noise the
           surface shaders use. */
        float vnoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);

          float a = hash13(i);
          float b = hash13(i + vec3(1.0, 0.0, 0.0));
          float c = hash13(i + vec3(0.0, 1.0, 0.0));
          float d = hash13(i + vec3(1.0, 1.0, 0.0));
          float e = hash13(i + vec3(0.0, 0.0, 1.0));
          float g = hash13(i + vec3(1.0, 0.0, 1.0));
          float h = hash13(i + vec3(0.0, 1.0, 1.0));
          float k = hash13(i + vec3(1.0, 1.0, 1.0));

          return mix(
            mix(mix(a, b, f.x), mix(c, d, f.x), f.y),
            mix(mix(e, g, f.x), mix(h, k, f.x), f.y),
            f.z
          );
        }

        /**
         * Rotation applied between octaves.
         *
         * Value noise is built on an axis-aligned lattice, and stacking octaves
         * that all share that alignment lines their features up into the grid:
         * the surface comes out covered in closed, roughly circular contour
         * rings that read as a topographic map. Turning the domain between
         * octaves costs nine multiplies and scatters the lattice directions so
         * the rings never form.
         */
        const mat3 OCTAVE_ROT = mat3(
           0.00,  0.80,  0.60,
          -0.80,  0.36, -0.48,
          -0.60, -0.48,  0.64
        );

        /** 4 octaves of chop, normalised to 0..1. */
        float waterFbm(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          float norm = 0.0;
          for (int i = 0; i < 4; i++) {
            v += a * vnoise(p);
            norm += a;
            p = OCTAVE_ROT * p * 2.11 + vec3(7.7, 13.1, 3.9);
            a *= 0.5;
          }
          return v / norm;
        }

        /**
         * Ridged fbm: |noise| folded and inverted, so the maxima are creases
         * rather than domes.
         *
         * Plain fbm can only make a surface that swells and dips smoothly, which
         * is why the body reads as poured paint however much of it you add. Real
         * moving water is full of *edges* \u2014 the sharp lines where two sheets fold
         * into each other \u2014 and a folded basis is the cheapest way to get them.
         */
        float waterRidge(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          float norm = 0.0;
          for (int i = 0; i < 3; i++) {
            float n = 1.0 - abs(vnoise(p) * 2.0 - 1.0);
            v += a * n * n;
            norm += a;
            p = OCTAVE_ROT * p * 2.17 + vec3(3.1, 9.7, 17.3);
            a *= 0.5;
          }
          return v / norm;
        }

        vec2 equirectUv(vec3 dir) {
          return vec2(atan(dir.z, dir.x) * 0.15915494 + 0.5,
                      asin(clamp(dir.y, -1.0, 1.0)) * 0.31830989 + 0.5);
        }

        /**
         * Floor under the reflected environment.
         *
         * Water is legible almost entirely through what it reflects, so on a
         * night stage \u2014 where most of the probe is genuinely black \u2014 a straight
         * env lookup returns nothing and the surface collapses into flat holes
         * of body colour. A cheap sky gradient underneath the probe keeps every
         * facet reflecting *something*, which is what restores the shape.
         */
        vec3 skyFloor(vec3 dir) {
          float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
          return mix(uSkyColor * 0.25, uSkyColor, pow(h, 0.65)) * uSkyIntensity;
        }

        /** Radius of the water tube at normalised body position u. */
        float tubeRadius(float u) {
          float r = uRadius * (0.5 + 0.5 * pow(u, 0.6));
          r *= 1.0 + (uHeadSize - 1.0) * smoothstep(0.62, 1.0, u);
          // The tail thins to a point instead of ending in a flat cap.
          return r * smoothstep(0.0, max(uTailFade, 0.01), u);
        }

        /**
         * Noise coordinate for a point on the tube's surface, from the angle
         * around the axis and the distance along it.
         *
         * Sampling the noise at the *world* offset instead (the obvious thing)
         * traces a small circle through the lattice as you go round the tube, so
         * the detail barely changes across the surface and what you get is
         * marbling: broad smooth swirls with visible iso-contours. Mapping the
         * angle onto a full circle of radius "scale" gives isotropic detail all
         * the way round, and keeps it seamless at \xB1pi where a flat (angle, s)
         * parameterisation would show a hard line.
         *
         * The lattice is stretched along the axis by uStreamStretch, and this
         * is the single thing that decides whether the surface reads as water or
         * as porridge. Isotropic noise gives isotropic features \u2014 closed blobs
         * and concentric contour rings, evenly in all directions, which is what
         * a brain or a lava lamp looks like. Water that is *moving* has its
         * detail drawn out along the direction of travel: long filaments,
         * streaks and creases that all run the same way. Dividing the axial
         * coordinate is what turns one into the other.
         */
        vec3 tubeCoord(float ang, float s, float scale) {
          return vec3(cos(ang), sin(ang), s / max(uStreamStretch, 0.05)) * scale;
        }

        /**
         * Signed field of the water body: positive inside, zero on the surface.
         * "info" reports where the sample sits \u2014 (u, angle around the axis,
         * metres along it) \u2014 and "wave" the displacement that shaped it.
         *
         * The waves displace the surface radially and do not vary with depth, so
         * the field stays monotonic along any outward ray: one clean crossing,
         * which is what keeps the body a body instead of a cloud of islands.
         */
        float waterField(vec3 p, out vec3 info, out float wave) {
          vec3 rel = p - vCenter;
          float ax = dot(rel, vTangent);
          vec3 perp = rel - vTangent * ax;

          float s = vS + ax;                                 // metres from the tail
          float u = clamp(s / max(uStreamLength, 0.01), 0.0, 1.0);

          float radius = tubeRadius(u);

          // Squash the upper half only: the cross-section is a swell riding high
          // over a rounded belly, not a symmetric pipe.
          float shapedY = perp.y > 0.0 ? perp.y / max(uCrest, 0.05) : perp.y;
          float rad = length(vec3(perp.x, shapedY, perp.z));

          // Fold the axial overshoot past either end into the radius: a capsule,
          // so the body ends in round caps rather than being sliced flat.
          float over = s - clamp(s, 0.0, uStreamLength);
          rad = sqrt(rad * rad + over * over);

          // Angle in a frame attached to the axis, rolling slowly, so the water
          // carries its own surface instead of swimming through the world.
          vec3 nAxis = normalize(cross(vTangent, vec3(0.0, 1.0, 0.0)) + vec3(1e-4));
          vec3 bAxis = cross(nAxis, vTangent);
          float ang = atan(dot(perp, bAxis), dot(perp, nAxis))
                    + s * uSwirl * 0.3 + uTime * uFlow * 0.25 + uSeed;
          info = vec3(u, ang, s);

          // Two swells travelling backwards down the body, wrapped around it by
          // integer harmonics of the angle so they stay continuous at \xB1pi.
          float phase = s * uWaveFrequency - uTime * uFlow * 2.0;
          float swell = sin(phase + ang * 2.0) * 0.6 + sin(phase * 1.9 - ang * 3.0 + 1.7) * 0.28;

          // Chop, in two bands only.
          //
          // Everything finer than this lives in the detail normal at the hit
          // point instead, and that split is not a shortcut \u2014 it is what makes
          // the march survivable. The claim above (radial displacement, one
          // clean crossing) holds for a ray travelling straight out from the
          // axis, but a camera ray sweeps through s and the angle as it goes, so
          // the displacement varies *along* it. Once the displacement has
          // features finer than a march step, the field crosses zero several
          // times between samples, the bisection latches onto whichever crossing
          // it happens to straddle, and the body fills with dropped-out speckle.
          // Fine displacement and a robust surface are simply not compatible at
          // 32 steps; fine *shading* is free.
          float chop = waterFbm(tubeCoord(ang, s - uTime * uFlow * 0.8, uNoiseFrequency)) * 2.0 - 1.0;
          float ripple = waterFbm(tubeCoord(ang, s - uTime * uFlow * 1.5, uNoiseFrequency * 2.4)) * 2.0 - 1.0;

          // Folded crests: the sharp lines where sheets of water meet. Biased to
          // zero mean so it creases the surface rather than inflating it.
          float ridge = waterRidge(tubeCoord(ang, s - uTime * uFlow * 1.1, uNoiseFrequency * 1.9)) - 0.45;

          wave = swell * 0.6
               + (chop * 0.7 + ripple * 0.26) * uChop
               + ridge * uCrestSharpness;

          // Floor the displaced radius well above zero. Summing this many
          // octaves easily drives (1 + wave) negative, and where it goes
          // negative the tube pinches shut and re-opens: the surface closes into
          // rings and tunnels and the body reads as coral rather than water. The
          // clamp costs a little crest depth and buys back the silhouette.
          float scale = max(0.34, 1.0 + wave * uWaveAmplitude);
          return radius * scale - rad;
        }

        void main() {
          vec3 ro = cameraPosition;
          vec3 rd = normalize(vWorld - ro);

          // The hull is a camera-facing strip through the axis, so the body sits
          // in a slab around the ray's closest approach to it. Looking down the
          // barrel of the stream needs a deeper slab.
          float maxRadius = max(vRadius * max(uCrest, 1.0) * (1.0 + uWaveAmplitude), uRadius * 0.25);
          float axial = abs(dot(rd, vTangent));
          float halfWindow = maxRadius * (1.3 + 2.5 * axial * axial);
          float tc = dot(vCenter - ro, rd);
          float t0 = max(tc - halfWindow, 0.02);
          float t1 = tc + halfWindow;

          // Clip on the opaque scene: correct occlusion by the ground and the
          // character, for free.
          float dzdt = (viewMatrix * vec4(rd, 0.0)).z;
          float packed = unpackRGBAToDepth(texture2D(uSceneDepth, gl_FragCoord.xy / uResolution));
          float sceneViewZ = perspectiveDepthToViewZ(packed, uCameraNear, uCameraFar);
          float tScene = dzdt < -1e-5 ? sceneViewZ / dzdt : 1e6;
          t1 = min(t1, tScene);
          if (t1 <= t0) discard;

          float steps = clamp(uSteps, 8.0, 64.0);
          float stepSize = (t1 - t0) / steps;
          // Dither the entry point: a fixed start turns the crossings into
          // visible contour bands, a per-pixel offset turns them into grain.
          float t = t0 + stepSize * hash13(vec3(gl_FragCoord.xy, fract(uTime) * 64.0));

          vec3 info;
          float wave;
          float previous = t;
          float field = waterField(ro + rd * t, info, wave);
          bool hit = field > 0.0;                            // camera inside the water

          for (int i = 0; i < 64; i++) {
            if (hit || float(i) >= steps) break;
            previous = t;
            t += stepSize;
            field = waterField(ro + rd * t, info, wave);
            if (field > 0.0) {
              // Bisect the crossing: four halvings put the surface well inside a
              // pixel, which is what keeps the silhouette from crawling.
              float a = previous;
              float b = t;
              for (int k = 0; k < 4; k++) {
                float m = 0.5 * (a + b);
                if (waterField(ro + rd * m, info, wave) > 0.0) b = m; else a = m;
              }
              t = b;
              hit = true;
            }
          }
          if (!hit) discard;

          vec3 P = ro + rd * t;
          field = waterField(P, info, wave);
          float u = info.x;
          float ang = info.y;
          float s = info.z;

          /* ---- normal: gradient of the same field ------------------------ */
          float radius = tubeRadius(u);
          // Tight enough to resolve the finest displacement octave \u2014 a coarser
          // epsilon averages that detail straight back out of the normal and the
          // extra octaves buy nothing.
          float eps = max(0.006, radius * 0.02);
          vec3 dInfo;
          float dw;
          vec2 k = vec2(1.0, -1.0) * 0.5 * eps;
          vec3 grad =
            k.xyy * waterField(P + k.xyy, dInfo, dw) +
            k.yyx * waterField(P + k.yyx, dInfo, dw) +
            k.yxy * waterField(P + k.yxy, dInfo, dw) +
            k.xxx * waterField(P + k.xxx, dInfo, dw);
          // The field grows inward, so the outward normal is the negated gradient.
          vec3 N = -normalize(grad + 1e-6);

          /* ---- detail normal --------------------------------------------- */
          // The ripples the march is not allowed to carry, added to the normal
          // at the hit point where they cost three noise taps instead of forty
          // and cannot punch holes in anything. This is what turns a smooth
          // isosurface into something that scatters the sun into hundreds of
          // small moving highlights \u2014 the texture the eye actually reads as
          // "water" long before it reads the silhouette.
          if (uDetail > 0.001) {
            float df = uNoiseFrequency * 4.5;
            float dts = uTime * uFlow * 2.2;
            const float de = 0.05;
            float n0 = waterFbm(tubeCoord(ang, s - dts, df));
            float na = waterFbm(tubeCoord(ang + de, s - dts, df));
            float nb = waterFbm(tubeCoord(ang, s + de - dts, df));
            // Surface frame: T runs around the tube, B along it.
            vec3 T = normalize(cross(N, vTangent) + vec3(1e-5));
            vec3 B = cross(N, T);
            N = normalize(N - (T * (na - n0) + B * (nb - n0)) * uDetail * 14.0);
          }

          vec3 V = -rd;

          /* ---- how much water the ray has to cross ----------------------- */
          // Analytic chord through the tube: cheaper and far steadier than
          // marching on to find the exit, and the error is invisible under foam.
          //
          // Deliberately taken against the *undisplaced* radius. Feeding the
          // wave in at full strength makes the thickness \u2014 and therefore the
          // depth tint \u2014 a noise field, and the body comes out mottled like
          // marbled paper instead of shaded like something solid. Thickness has
          // to vary with position across the cross-section (thin at the
          // silhouette, deep through the middle); that gradient is the entire
          // volume cue. The wave is left in at a fraction so crests still read
          // as slightly deeper.
          float R = radius * (1.0 + wave * uWaveAmplitude * 0.25);
          vec3 across = cross(rd, vTangent);
          float sinA = length(across);
          float offAxis = sinA > 1e-4
            ? abs(dot(vCenter - ro, across / sinA))
            : length(cross(vCenter - ro, vTangent));
          float chord = 2.0 * sqrt(max(R * R - offAxis * offAxis, 0.0)) / max(sinA, 0.2);

          /* ---- surface shading ------------------------------------------- */
          float ndv = max(dot(N, V), 0.0);
          float fres = clamp((0.02 + 0.98 * pow(1.0 - ndv, 5.0)) * uFresnel, 0.0, 1.0);

          vec3 refl = reflect(-V, N);
          vec3 env = texture2D(uEnvMap, equirectUv(refl)).rgb * uEnvIntensity;
          env = max(env, skyFloor(refl));

          // Two lobes: a tight one for the mirror glint and a broad one for the
          // sheen off the rougher chop. The tight lobe is clamped because the
          // body is not tone mapped and feeds the bloom pass \u2014 left unbounded it
          // is what turns every crest into a white hole.
          float sunDot = max(dot(refl, -uSunDir), 0.0);
          float glint = min(pow(sunDot, 220.0) * uSpecular, 3.0)
                      + pow(sunDot, 18.0) * uSpecular * 0.12;

          // Beer-Lambert through the chord: turquoise at the thin edges, deep
          // blue through the belly.
          float depth = 1.0 - exp(-chord * uDepthDensity);
          // Wrapped diffuse plus a sky term on the upward faces. Without it the
          // body is a flat two-colour gradient and reads as poured plastic: this
          // is what gives every swell a lit side and a shaded side.
          float ndl = dot(N, -uSunDir);
          float lit = 0.45 + 0.55 * clamp(ndl * 0.5 + 0.5, 0.0, 1.0);
          vec3 body = mix(uColorShallow, uColorDeep, depth) * lit;
          body += uColorShallow * 0.2 * pow(clamp(N.y, 0.0, 1.0), 2.0);

          // Backlit translucency: light coming through the thin part of a crest.
          float through = pow(clamp(dot(V, -normalize(uSunDir + N * 0.5)), 0.0, 1.0), 3.0);
          vec3 sss = uColorShallow * uSunColor * through * exp(-chord * 0.6) * uTranslucency;

          /* ---- foam ------------------------------------------------------- */
          // Foam has to be a *speckle that breaks out* where the water is
          // breaking \u2014 a fine noise whose threshold the crest pushes down.
          //
          // Shading it as any smooth function of the wave instead (the obvious
          // "white where the swell is high") paints the iso-contours of that
          // field straight onto the surface, and the body comes out looking like
          // a topographic map. Only the *density* of the speckle may vary
          // smoothly; the speckle itself has to be high frequency.
          float speckle = waterFbm(tubeCoord(ang, s - uTime * uFlow * 1.6, uNoiseFrequency * 4.5)) * 0.72
                        + waterFbm(tubeCoord(ang, s - uTime * uFlow * 2.4, uNoiseFrequency * 11.0)) * 0.28;

          float crest = smoothstep(0.1, 0.8, wave) * smoothstep(-0.25, 0.55, N.y);
          float lip = smoothstep(0.55, 1.0, u);              // the leading edge churns
          float bias = clamp((crest * 0.9 + lip * 0.4) * uFoam, 0.0, 1.4);

          float threshold = mix(0.96, 0.4, clamp(bias, 0.0, 1.0));
          float foam = smoothstep(threshold, threshold + 0.16, speckle);
          foam = pow(foam, max(uFoamSharpness, 0.2)) * clamp(bias * 1.5, 0.0, 1.0);
          foam = clamp(foam, 0.0, 0.94);

          /* ---- break-up ---------------------------------------------------- */
          // A body of water in the air is not a closed surface: where it gets
          // thin it loses to surface tension and tears into strands, sheets with
          // holes, and beads. That break-up is most of what separates a
          // photograph of thrown water from a rendered blob.
          //
          // It is done on *alpha*, not on the field. Cutting holes in the field
          // would put sign changes inside the body, the march would start hitting
          // interior walls, and the result is the black speckle the flat version
          // of this shader had. Alpha erosion costs nothing and cannot break the
          // march.
          float thin = 1.0 - smoothstep(0.0, max(uShredDepth, 0.02), chord);
          float shred = waterFbm(tubeCoord(ang, s - uTime * uFlow * 1.9, uNoiseFrequency * 8.0));
          float torn = thin * uShred * smoothstep(0.34, 0.62, 1.0 - shred);

          /* ---- composite --------------------------------------------------- */
          vec3 color = mix(body, env + uSunColor * glint, fres);
          color += sss;
          color = mix(color, uColorFoam * mix(0.55, 1.0, lit), foam);
          color *= uGlow * uGlobalGlow * mix(0.7, 1.0, uShaderIntensity);

          float alpha = clamp(depth * uTransparency + fres * 0.45 + foam * 0.9, 0.0, 1.0) * uOpacity;
          alpha *= clamp(1.0 - torn, 0.0, 1.0);
          // Soften the waterline where the body meets the floor or the caster.
          //
          // Scaled off the *local* tube radius and capped, not off the march's
          // slab half-width. The slab is deliberately much larger than the body
          // (it has to contain the crest stretch and the waves, and it grows
          // again when you look down the barrel), so using it here fades the
          // water out up to a metre and a half from anything opaque \u2014 and a
          // stream flying a metre over the floor is within that of the floor
          // along its whole length. The result is big soft holes punched through
          // the body wherever the ground happens to be behind it.
          float contactFade = clamp(min(radius * 0.5, 0.3), 0.02, 0.3);
          alpha *= clamp((tScene - t) / contactFade, 0.0, 1.0);
          if (alpha < 0.004) discard;

          gl_FragColor = vec4(color, alpha);
        }
      `})}sync(){let e=D.water,t=D.global,i=D.environment,n=this.uniforms;n.uRadius.value=e.radius,n.uHeadSize.value=e.headSize,n.uCrest.value=e.crest,n.uWaveAmplitude.value=e.waveAmplitude*t.noiseStrength,n.uWaveFrequency.value=e.waveFrequency*t.noiseFrequency,n.uChop.value=e.chop*t.turbulence,n.uFlow.value=e.flowSpeed*t.noiseSpeed,n.uNoiseFrequency.value=e.noiseFrequency*t.noiseFrequency,n.uSwirl.value=e.swirl*t.turbulence,n.uColorDeep.value.copy(se(e.colorDeep)),n.uColorShallow.value.copy(se(e.colorShallow)),n.uColorFoam.value.copy(se(e.colorFoam)),n.uDepthDensity.value=e.depthDensity,n.uTransparency.value=e.transparency,n.uFresnel.value=e.fresnel*t.fresnel,n.uEnvIntensity.value=e.envIntensity,n.uSpecular.value=e.specular,n.uTranslucency.value=e.translucency,n.uFoam.value=e.foam,n.uFoamSharpness.value=e.foamSharpness,n.uDetail.value=e.detail*t.noiseStrength,n.uStreamStretch.value=e.streamStretch,n.uCrestSharpness.value=e.crestSharpness*t.turbulence,n.uShred.value=e.shred,n.uShredDepth.value=e.shredDepth,n.uSkyColor.value.copy(se(i.hemiSkyColor)),n.uSkyIntensity.value=e.skyReflection*i.hemiIntensity*2;let s=Math.cos(i.sunElevation);Qm.set(-Math.cos(i.sunAzimuth)*s,-Math.sin(i.sunElevation),-Math.sin(i.sunAzimuth)*s).normalize(),n.uSunDir.value.copy(Qm),n.uSunColor.value.copy(se(i.sunColor)).multiplyScalar(Math.min(1.6,i.sunIntensity*.4)),n.uGlow.value=e.glow,n.uOpacity.value=e.opacity*t.opacity,n.uSteps.value=e.volumeSteps}};var te={},un=new T,Z1=new T,Nd=new T,Mi=new T,Co=new T,Th=new Y,K1=new Y,e0=.5;function J1(r,e){return(e0+.5*Math.pow(r,.6))*(1+(e-1)*Jn(.62,1,r))}var Ah=class extends In{constructor(e){super("water",e)}createShaders(){this.ribbon=new Pn(72,{frame:!0}),this.hullPoints=[];for(let e=0;e<70;e++)this.hullPoints.push(new T);this.waterMaterial=new Mh,this.waterMesh=new He(this.ribbon.geometry,this.waterMaterial),this.waterMesh.layers.set(Ye.VFX),this.waterMesh.renderOrder=11,this.distortionMaterial=new Rs({stream:!0,frequency:2.6,speed:1.1}),this.distortionMesh=new He(this.ribbon.geometry,this.distortionMaterial),this.distortionMesh.layers.set(Ye.DISTORTION);for(let e of[this.waterMesh,this.distortionMesh])e.frustumCulled=!1,e.matrixAutoUpdate=!1,this.group.add(e);this._wakeTimer=0}createParticles(){let e=this.ctx.particles;this.droplets=e.get("water.droplets",{capacity:3600,shape:ri.SOFT,additive:!0,softFade:.3}),this.droplets.uniforms.uGravity.value.set(0,-9.5,0),this.droplets.uniforms.uDrag.value=.45,this.droplets.uniforms.uEndSize.value=.3,this.droplets.uniforms.uFadeOut.value=.5,this.spray=e.get("water.spray",{capacity:2400,shape:ri.STREAK,additive:!0,stretch:!0,softFade:.3}),this.spray.uniforms.uGravity.value.set(0,-11,0),this.spray.uniforms.uDrag.value=.5,this.spray.uniforms.uEndSize.value=.2,this.spray.uniforms.uStretch.value=.1,this.foam=e.get("water.foam",{capacity:2200,shape:ri.SMOKE,additive:!1,curl:!0,softFade:.5}),this.foam.uniforms.uGravity.value.set(0,-1.6,0),this.foam.uniforms.uDrag.value=2.4,this.foam.uniforms.uEndSize.value=1.7,this.foam.uniforms.uFadeIn.value=.06,this.foam.uniforms.uFadeOut.value=.4,this.mist=e.get("water.mist",{capacity:1600,shape:ri.SMOKE,additive:!1,curl:!0,softFade:1}),this.mist.uniforms.uGravity.value.set(0,.35,0),this.mist.uniforms.uDrag.value=1.8,this.mist.uniforms.uEndSize.value=2.6,this.mist.uniforms.uFadeIn.value=.2,this.dropletEmitter=new ii,this.sprayEmitter=new ii,this.foamEmitter=new ii,this.mistEmitter=new ii}get trailLength(){return D.water.streamLength}get impactDuration(){return .9}pathHeight(e){let t=D.water,i=e*t.surgeLength*Math.PI*2-Xe.uTime.value*t.surgeSpeed;return t.height*(.4+.6*Jn(0,.25,e))+t.surge*Math.sin(i)}onSpawn(){this.dropletEmitter.reset(),this.sprayEmitter.reset(),this.foamEmitter.reset(),this.mistEmitter.reset(),this.waterMaterial.uniforms.uSeed.value=Math.random()*20,this.ribbon.clear(),this._wakeTimer=0}_syncUniforms(){let e=D.water,t=D.global;this.waterMaterial.sync();let i=this.distortionMaterial.uniforms;i.uStrength.value=e.refraction*t.distortion,i.uFrequency.value=1.2+e.noiseFrequency*.4,i.uSpeed.value=e.flowSpeed;let n=se(e.colorDeep),s=se(e.colorShallow),a=se(e.colorFoam);this.droplets.setGradient(a,s,n,Th.copy(n).multiplyScalar(.4)),this.droplets.uniforms.uSizeScale.value=e.dropletSize*t.particleSize*9,this.droplets.uniforms.uLifeScale.value=t.particleLifetime,this.droplets.uniforms.uSpeedScale.value=t.particleSpeed,this.droplets.uniforms.uGlow.value=e.glow*.8,this.droplets.uniforms.uTurbulence.value=.25*t.turbulence,this.spray.setGradient(a,a,s,Th.copy(s).multiplyScalar(.3)),this.spray.uniforms.uSizeScale.value=e.dropletSize*t.particleSize*6,this.spray.uniforms.uLifeScale.value=t.particleLifetime,this.spray.uniforms.uSpeedScale.value=t.particleSpeed,this.spray.uniforms.uGlow.value=e.glow*1.1,this.foam.setGradient(a,a,K1.copy(s).lerp(a,.45),s),this.foam.uniforms.uSizeScale.value=e.foamSize*t.particleSize,this.foam.uniforms.uLifeScale.value=t.particleLifetime,this.foam.uniforms.uOpacity.value=.5*t.opacity,this.foam.uniforms.uGlow.value=1,this.foam.uniforms.uTurbulence.value=.45*t.turbulence,this.mist.setGradient(a,s,Th.copy(s).multiplyScalar(.5),n),this.mist.uniforms.uSizeScale.value=e.mistSize*t.particleSize,this.mist.uniforms.uLifeScale.value=t.particleLifetime,this.mist.uniforms.uOpacity.value=e.mistDensity*.5*t.opacity,this.mist.uniforms.uGlow.value=.9}onTravel(e){this._syncUniforms(),this._buildHull(),this._emitStream(e),this._shedWake(e)}_buildHull(e=1){let t=D.water,i=this.trailCount,n=this.trailPoints;if(i<2){this.ribbon.clear();return}let s=0;for(let y=1;y<i;y++)s+=n[y].distanceTo(n[y-1]);if(s<.001){this.ribbon.clear();return}let a=t.radius*e,o=t.headSize,l=a*o,c=a*e0*1.25,h=l*1.25,u=this.hullPoints;Mi.copy(n[0]).sub(n[1]),Mi.lengthSq()<1e-8&&Mi.copy(this.tangent).negate(),u[0].copy(n[0]).addScaledVector(Mi.normalize(),c);for(let y=0;y<i;y++){let g=1-y/(i-1);u[y+1].copy(n[y]),u[y+1].y-=t.wakeSag*Math.pow(g,1.5)}u[0].y-=t.wakeSag,Mi.copy(n[i-1]).sub(n[i-2]),Mi.lengthSq()<1e-8&&Mi.copy(this.tangent),u[i+1].copy(n[i-1]).addScaledVector(Mi.normalize(),h);let d=c+s+h,f=this.waterMaterial.uniforms;f.uRadius.value=a,f.uStreamLength.value=s,f.uArcLength.value=d,f.uTailPad.value=c;let p=1.2*Math.max(1,t.crest)*(1+t.waveAmplitude);this.ribbon.build(u,{count:i+2,width:2*l*p,mode:Ji.BILLBOARD,cameraPosition:this.ctx.camera.position,widthProfile:y=>J1(ke((y*d-c)/s),o)/o})}_emitStream(e){let t=D.water,i=D.global,n=Xe.uTime.value,s=i.particleCount,a=t.radius*t.headSize;Co.copy(this.velocity).multiplyScalar(.3);let o=Math.round(this.dropletEmitter.tick(e,t.dropletRate)*s);if(o>0&&(te.position=un.copy(this.position),te.radius=a*.7,te.direction=Mi.copy(this.tangent).multiplyScalar(.3).setY(.95),te.speed=t.dropletSpeed,te.speedVariance=.6,te.spread=.8,te.inherit=Co,te.anchor=null,te.size=.14,te.sizeVariance=.6,te.life=t.dropletLifetime,te.lifeVariance=.4,te.spin=0,te.tint=null,te.time=n,this.droplets.emit(Math.ceil(o*.65),te),this.trailCount>4)){let u=Math.floor(et(0,this.trailCount-1));te.position=un.copy(this.trailPoints[u]),te.radius=t.radius*.8,te.speed=t.dropletSpeed*.5,te.inherit=null,this.droplets.emit(Math.floor(o*.35),te)}let l=Math.round(this.sprayEmitter.tick(e,t.sprayRate)*s);l>0&&(te.position=un.copy(this.position).addScaledVector(this.tangent,a*.4),te.radius=a*.4,te.direction=Mi.copy(this.tangent).multiplyScalar(.7).setY(.5),te.speed=t.spraySpeed,te.speedVariance=.55,te.spread=.7,te.inherit=Co,te.size=.13,te.sizeVariance=.5,te.life=.7,te.lifeVariance=.5,te.time=n,this.spray.emit(l,te));let c=Math.round(this.foamEmitter.tick(e,t.foamRate)*s);c>0&&(te.position=un.copy(this.position).addScaledVector(this.tangent,-a*.3),un.y+=t.radius*.5,te.radius=a*.55,te.direction=Mi.set(0,.7,0),te.speed=1.1,te.speedVariance=.7,te.spread=.9,te.inherit=Co,te.size=.3,te.sizeVariance=.7,te.life=t.foamLifetime,te.lifeVariance=.4,te.spin=1.1,te.time=n,this.foam.emit(c,te));let h=Math.round(this.mistEmitter.tick(e,22*t.mistDensity)*s);h>0&&(te.position=un.copy(this.position),te.radius=a*.9,te.direction=Mi.set(0,.6,0),te.speed=.7,te.speedVariance=.6,te.spread=.9,te.inherit=Co,te.size=.8,te.sizeVariance=.45,te.life=t.mistLifetime,te.lifeVariance=.4,te.spin=.8,te.time=n,this.mist.emit(h,te))}_shedWake(e){let t=D.water;t.wakeRate<=0||(this._wakeTimer+=e*t.wakeRate,!(this._wakeTimer<1)&&(this._wakeTimer=0,this.ctx.decals.spawn(It.RIPPLE,this.position,{radius:t.radius*et(1.4,2.2),life:.9,width:.22,intensity:.18,colorA:se(t.colorShallow),colorB:se(t.colorFoam)})))}onImpact(){let e=D.water,t=D.global,i=Xe.uTime.value,n=e.splashSize*t.explosionIntensity,s=t.particleCount,a=se(e.colorDeep),o=se(e.colorShallow),l=se(e.colorFoam);un.copy(this.position),this.ctx.bursts.spawn(Pi.WATER,un,{radius:n*.18,endRadius:n,life:.85,intensity:e.splashIntensity*t.glow,fresnel:e.fresnel*t.fresnel,displace:.42,squash:.65,colorA:a,colorB:o,colorC:l}),this.ctx.bursts.spawn(Pi.WATER,un,{radius:n*.1,endRadius:n*.5,life:.4,intensity:e.splashIntensity*1.8*t.glow,fresnel:1.2,displace:.25,squash:1.1,colorA:o,colorB:l,colorC:l}),this.ctx.decals.spawn(It.FOAM,this.position,{radius:e.foamSpread*.5*t.explosionIntensity,life:e.foamLingering,intensity:1,height:.015,colorA:Th.copy(a).multiplyScalar(.5),colorB:l}),this.ctx.decals.spawn(It.RIPPLE,this.position,{radius:e.rippleSize*.5*t.explosionIntensity,life:2.4/Math.max(.1,e.rippleSpeed),width:.1,intensity:1.1,colorA:o,colorB:l}),this.ctx.decals.spawn(It.RIPPLE,this.position,{radius:e.rippleSize*.32*t.explosionIntensity,life:1.5/Math.max(.1,e.rippleSpeed),width:.18,intensity:.7,colorA:a,colorB:o}),this.ctx.decals.spawn(It.SHOCKWAVE,this.position,{radius:n*1.3,life:.5,width:.07,intensity:.9,colorA:o,colorB:l}),te.position=un,te.radius=n*.16,te.direction=Mi.set(0,1,0),te.speed=7.5*e.splashIntensity,te.speedVariance=.6,te.spread=.35,te.inherit=null,te.anchor=null,te.size=.17,te.sizeVariance=.7,te.life=1.5,te.lifeVariance=.5,te.spin=0,te.tint=null,te.time=i,this.droplets.emit(Math.round(180*s),te);let c=Math.max(1,Math.round(e.crownJets)),h=Math.max(1,Math.round(9*s));for(let u=0;u<c;u++){let d=u/c*Math.PI*2+et(-.12,.12);Nd.set(Math.cos(d),0,Math.sin(d)),te.position=Z1.copy(this.position).addScaledVector(Nd,n*.3).setY(this.position.y*.35+.12),te.radius=n*.07,te.direction=Mi.copy(Nd).multiplyScalar(.55).setY(1),te.speed=6.5*e.splashIntensity*et(.75,1.25),te.speedVariance=.35,te.spread=.22,te.size=.15,te.life=1.2,this.droplets.emit(h,te),te.speed*=1.5,te.size=.12,te.life=.8,this.spray.emit(Math.max(1,Math.round(h*.6)),te)}te.position=un,te.radius=n*.35,te.direction=Mi.set(0,.25,0),te.speed=4.2,te.speedVariance=.7,te.spread=1,te.size=1.15,te.sizeVariance=.5,te.life=e.foamLifetime*1.6,te.lifeVariance=.4,te.spin=.9,this.foam.emit(Math.round(120*s),te),te.speed=2.4,te.spread=1,te.size=1.2,te.life=e.mistLifetime*1.5,te.spin=.6,this.mist.emit(Math.round(80*s),te),this.ctx.shake.add(.28*e.explosionShake*t.explosionIntensity,2.4,20),this.ctx.flash.trigger(o,e.explosionFlash*t.explosionIntensity*.35),this.lightBoost=e.lightIntensity*1.4*t.explosionIntensity}onFade(e,t){let i=D.water;this._syncUniforms();let n=ke(t),s=i.streamLength*(1-ke(t*.9));s>.05&&this.curve?(this._updateTrailWindow(s),this._buildHull(1-n*.6)):this.ribbon.clear();let a=this.waterMaterial.uniforms;a.uOpacity.value=$i(i.opacity*D.global.opacity,0,n),a.uFoam.value=$i(i.foam,i.foam*2.2,n),a.uChop.value=$i(i.chop,i.chop*1.8,n),this.distortionMaterial.uniforms.uStrength.value=i.refraction*D.global.distortion*(1-n)}onDestroy(){this.ribbon.clear()}dispose(){this.ribbon.dispose(),this.waterMaterial.dispose(),this.distortionMaterial.dispose(),super.dispose()}};function Eh(r,e=1){let t=new Xn({color:16777215,roughness:.92,metalness:.02,flatShading:!0}),i={uColorRock:{value:se(D.earth.colorRock).clone()},uColorDark:{value:se(D.earth.colorRockDark).clone()},uColorMoss:{value:se(D.earth.colorMoss).clone()},uGlowColor:{value:new Y(1,.45,.12)},uGlow:{value:0},uMoss:{value:e}};return r.registerShadowCasterWithPatch(t,n=>{Object.assign(n.uniforms,i),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
         varying vec3 vRockWorld;
         varying vec3 vRockLocal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
         vRockLocal = transformed;
         #ifdef USE_INSTANCING
           vRockWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
         #else
           vRockWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
         #endif`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
         uniform vec3 uColorRock;
         uniform vec3 uColorDark;
         uniform vec3 uColorMoss;
         uniform vec3 uGlowColor;
         uniform float uGlow;
         uniform float uMoss;
         varying vec3 vRockWorld;
         varying vec3 vRockLocal;
         ${_t}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
         {
           // Strata and grain.
           float strata = snoise01(vRockLocal * vec3(2.0, 9.0, 2.0));
           float grain = fbm3(vRockWorld * 5.5) * 0.5 + 0.5;
           vec3 rock = mix(uColorDark, uColorRock, strata * 0.6 + grain * 0.5);

           // Moss clings to upward-facing surfaces.
           vec3 upView = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
           float upness = clamp(dot(normalize(normal), upView), 0.0, 1.0);
           float moss = smoothstep(0.55, 0.95, upness) * smoothstep(0.35, 0.7, grain);
           rock = mix(rock, uColorMoss, moss * 0.65 * uMoss);

           // A thin seam of heat where the rock was torn out of the ground.
           // Keep the threshold tight: a wide band turns the boulders into
           // glowing tiger stripes.
           float crack = smoothstep(0.90, 0.99, 1.0 - abs(strata - 0.5) * 2.0);
           diffuseColor.rgb *= rock;
           totalEmissiveRadiance += uGlowColor * crack * uGlow;
         }`)}),t.userData.uniforms=i,t.userData.sync=(n=0)=>{i.uColorRock.value.copy(se(D.earth.colorRock)),i.uColorDark.value.copy(se(D.earth.colorRockDark)),i.uColorMoss.value.copy(se(D.earth.colorMoss)),i.uGlowColor.value.copy(se(D.earth.lightColor)),i.uGlow.value=n*D.earth.glow*D.global.glow},t}function j1(r,e,t,i){let n=Math.floor(r),s=Math.floor(e),a=Math.floor(t),o=r-n,l=e-s,c=t-a,h=x=>x*x*(3-2*x),u=h(o),d=h(l),f=h(c),p=(x,E,M)=>So((n+x)*157.1+(s+E)*311.7+(a+M)*74.7+i*13.3)*2-1,y=(x,E,M)=>x+(E-x)*M,g=y(p(0,0,0),p(1,0,0),u),m=y(p(0,1,0),p(1,1,0),u),b=y(p(0,0,1),p(1,0,1),u),S=y(p(0,1,1),p(1,1,1),u);return y(y(g,m,d),y(b,S,d),f)}function t0(r,e,t,i,n=3){let s=0,a=.5,o=1;for(let l=0;l<n;l++)s+=a*j1(r*o,e*o,t*o,i+l*7),o*=2.07,a*=.5;return s}function i0(r=1,e=1){let t=new $s(.5,e),i=t.attributes.position,n=new T;for(let s=0;s<i.count;s++){n.fromBufferAttribute(i,s);let a=t0(n.x*3.4,n.y*3.4,n.z*3.4,r,3),o=1-Math.abs(n.y)*.18;n.multiplyScalar((1+a*.42)*o),i.setXYZ(s,n.x,n.y,n.z)}return t.deleteAttribute("normal"),t.deleteAttribute("uv"),t.computeVertexNormals(),t}function n0(r=7,e=7){let t=[];for(let o=0;o<e;o++){let l=o/e*Math.PI*2+(So(r*3.1+o*1.7)-.5)*.75,c=.5*(.72+So(r*7.7+o*2.3)*.5);t.push([Math.cos(l)*c,.06+So(r+o*5.5)*.16,Math.sin(l)*c])}let i=[],n=o=>i.push(o[0],o[1],o[2]),s=[0,.25,0];for(let o=0;o<e;o++){let l=t[o],c=t[(o+1)%e],h=[l[0],-1,l[2]],u=[c[0],-1,c[2]];n(s),n(c),n(l),n(l),n(c),n(h),n(c),n(u),n(h),n([0,-1,0]),n(h),n(u)}let a=new yt;return a.setAttribute("position",new at(i,3)),a.computeVertexNormals(),a}function s0(r=11){let t=(d,f)=>Array.from({length:4},(p,y)=>{let g=y/4*Math.PI*2+Math.PI/4,m=Math.cos(g)*Math.SQRT2,b=Math.sin(g)*Math.SQRT2,S=1+t0(m*2,d*3,b*2,r,2)*.07;return[m*f*S,d,b*f*S]}),i=[],n=d=>i.push(d[0],d[1],d[2]),s=(d,f)=>{for(let p=0;p<4;p++){let y=(p+1)%4;n(f[p]),n(f[y]),n(d[p]),n(f[y]),n(d[y]),n(d[p])}},a=t(0,.6),o=t(.045,.575),l=t(.05,.5),c=t(.87,.32),h=[0,1,0];s(a,o),s(o,l),s(l,c);for(let d=0;d<4;d++){let f=(d+1)%4;n(c[d]),n(h),n(c[f]),n([0,0,0]),n(a[d]),n(a[f])}let u=new yt;return u.setAttribute("position",new at(i,3)),u.computeVertexNormals(),u}var Qr=96,ea=420,r0=64,ta=Math.PI*2,ee={},ai=new T,Dn=new T,Ln=new T,Od=new T,ia=new T,kd=new T(0,1,0),Nt=new mt,Ch=new Ht,Rh=new st,Q1=new Y,eS=new Y,Ph=class extends In{constructor(e){super("earth",e)}createShaders(){let e=this.ctx.environment;this.plateMaterial=Eh(e,.06),this.plateGeometry=n0(Math.random()*100,7),this.plates=new Cr(this.plateGeometry,this.plateMaterial,ea),this.plates.castShadow=!0,this.plates.receiveShadow=!0,this.plates.frustumCulled=!1,this.plates.count=0,this.plates.layers.set(Ye.WORLD),this.group.add(this.plates),this.rockMaterial=Eh(e,.3),this.rockGeometry=i0(Math.random()*100,1),this.rocks=new Cr(this.rockGeometry,this.rockMaterial,Qr),this.rocks.castShadow=!0,this.rocks.receiveShadow=!0,this.rocks.frustumCulled=!1,this.rocks.count=0,this.rocks.layers.set(Ye.WORLD),this.group.add(this.rocks),this.towerMaterial=Eh(e,.1),this.towerGeometry=s0(Math.random()*50),this.tower=new He(this.towerGeometry,this.towerMaterial),this.tower.castShadow=!0,this.tower.receiveShadow=!0,this.tower.frustumCulled=!1,this.tower.visible=!1,this.tower.layers.set(Ye.WORLD),this.group.add(this.tower),this.rockRecords=[];for(let t=0;t<Qr;t++)this.rockRecords.push({active:!1,emitted:!1,ring:!1,base:new T,radial:new T(1,0,0),spread:0,sizeScale:1,sizeVariation:0,scaleJitter:new T(1,1,1),riseJitter:1,spinJitter:0,tiltJitter:0,lifeJitter:0,age:0});this.plateRecords=[];for(let t=0;t<ea;t++)this.plateRecords.push({active:!1,cracked:!1,apron:!1,base:new T,side:new T(1,0,0),lateralNorm:0,yaw:0,sizeJitter:1,thicknessJitter:1,tiltJitter:0,tiltHeading:0,liftUp:!0,liftJitter:1,paintAge:0,crackJitter:1,crackOverride:1/0});this._rockCursor=0,this._plateCursor=0,this._towerAge=-1}createParticles(){let e=this.ctx.particles;this.dust=e.get("earth.dust",{capacity:2600,shape:ri.SMOKE,additive:!1,curl:!0,softFade:1.1}),this.dust.uniforms.uGravity.value.set(0,.25,0),this.dust.uniforms.uDrag.value=2.1,this.dust.uniforms.uEndSize.value=3,this.dust.uniforms.uFadeIn.value=.12,this.dust.uniforms.uFadeOut.value=.3,this.debris=e.get("earth.debris",{capacity:2200,shape:ri.CHIP,additive:!1,lit:!0,softFade:.25}),this.debris.uniforms.uGravity.value.set(0,-13,0),this.debris.uniforms.uDrag.value=.25,this.debris.uniforms.uEndSize.value=.9,this.debris.uniforms.uFadeOut.value=.75,this.dustEmitter=new ii,this.debrisEmitter=new ii}get trailLength(){return 4}get impactDuration(){let e=D.earth;return Math.max(.6,e.towerRiseTime+Math.max(0,e.towerHold))}get fadeDuration(){return 1.9}speedProfile(e){return .82+.35*Math.abs(Math.sin(e*9))}onSpawn(){this.dustEmitter.reset(),this.debrisEmitter.reset();for(let i of this.rockRecords)i.active=!1;for(let i of this.plateRecords)i.active=!1;this.rocks.count=0,this.plates.count=0,this._rockCursor=0,this._plateCursor=0,this._nextRockDistance=0,this._nextPlateDistance=0,this._towerAge=-1,this.tower.visible=!1,this.tower.rotation.set(0,0,0),this._crackDistance=0;let e=D.earth,t=Math.max(.1,e.plateSize*.45/Math.max(.2,e.crustDensity));this._plateAcross=Math.max(2,Math.round(e.crustWidth/t)),this._plateRowSpacing=Math.max(t,this.curveLength*this._plateAcross/(ea-r0))}_syncUniforms(){let e=D.earth,t=D.global;this.plateMaterial.userData.sync(.09),this.rockMaterial.userData.sync(.12),this.towerMaterial.userData.sync(.05);let i=se(e.colorRock),n=se(e.colorRockDark);this.dust.setGradient(Q1.copy(i).multiplyScalar(1.35),i,n,eS.copy(n).multiplyScalar(.6)),this.dust.uniforms.uSizeScale.value=e.dustSize*t.particleSize,this.dust.uniforms.uLifeScale.value=e.dustLifetime*.5*t.particleLifetime,this.dust.uniforms.uOpacity.value=e.dustAmount*.55*t.opacity,this.dust.uniforms.uTurbulence.value=.45*t.turbulence,this.debris.setGradient(i,i,n,n),this.debris.uniforms.uSizeScale.value=e.debrisSize*t.particleSize*7,this.debris.uniforms.uLifeScale.value=t.particleLifetime,this.debris.uniforms.uSpeedScale.value=t.particleSpeed,this.debris.uniforms.uOpacity.value=t.opacity}_spawnPlate(e,t,i,n,s){let a=this.plateRecords[this._plateCursor];this._plateCursor=(this._plateCursor+1)%ea,a.active=!0,a.cracked=!1,a.apron=n,a.base.copy(e).setY(0),a.side.copy(t),a.lateralNorm=i,a.yaw=Math.random()*ta,a.sizeJitter=et(.85,1.35),a.thicknessJitter=et(.7,1.4),a.paintAge=this.age+s,a.crackJitter=et(.85,1.35),a.crackOverride=1/0,a.tiltJitter=et(.2,1),a.tiltHeading=Math.random()*ta,a.liftUp=Math.random()<.55,a.liftJitter=a.liftUp?et(.25,1):et(.3,1.1)}_apronRadius(e){return Math.max(.6,e.towerRockRadius*1.7)}_platePosition(e,t,i){let n=e.apron?this._apronRadius(t):t.crustWidth;return i.copy(e.base).addScaledVector(e.side,e.lateralNorm*n)}_plateSizeScale(e){return e.apron?$i(1,.6,ke(Math.abs(e.lateralNorm))):$i(1,.55,ke(Math.abs(e.lateralNorm)*2))}_plateCrackTime(e,t){let i;if(e.apron){let n=Math.abs(e.lateralNorm)*this._apronRadius(t);i=Math.min(t.crackDelay,.1)+n*.05}else i=t.crackDelay*e.crackJitter;return Math.min(e.crackOverride,e.paintAge+Math.max(.02,i))}_paveRow(e,t){let i=D.earth,n=this._plateAcross,s=this._plateRowSpacing/Math.max(.05,i.crustWidth);for(let a=0;a<n;a++){let o=(a+.5)/n-.5+et(-.3,.3)*s,l=ke(Math.abs(o)*2);Math.random()<l*l*.45||(Od.copy(e).addScaledVector(this.tangent,et(-.45,.45)*this._plateRowSpacing),this._spawnPlate(Od,t,o,!1,et(0,.06)))}}_paveDisc(e,t){let i=this._apronRadius(D.earth);for(let n=0;n<t;n++){let s=Math.random()*ta,a=Math.sqrt(Math.random());Ln.set(Math.cos(s),0,Math.sin(s)),this._spawnPlate(e,Ln,a,!0,a*i*.02)}}_fractureFx(e,t,i){let n=D.earth,s=D.global,a=Xe.uTime.value;ee.position=this._platePosition(e,n,ai).setY(.08),ee.radius=t*.45,ee.direction=Dn.set(Math.cos(e.tiltHeading)*i,1.6,Math.sin(e.tiltHeading)*i).normalize(),ee.speed=n.debrisVelocity*.4,ee.speedVariance=.8,ee.spread=.8,ee.inherit=null,ee.anchor=null,ee.size=.1,ee.sizeVariance=.7,ee.life=n.debrisLifetime*.7,ee.lifeVariance=.5,ee.spin=7,ee.tint=null,ee.time=a,this.debris.emit(Math.round(2*s.particleCount),ee),Math.random()<.35&&(ee.speed=.5,ee.spread=1,ee.size=.4,ee.sizeVariance=.5,ee.life=n.dustLifetime*.6,ee.spin=.6,this.dust.emit(Math.round(2*n.dustAmount*s.particleCount),ee))}_updatePlates(e){let t=D.earth,i=D.global,n=this.age,s=Math.max(.03,t.paintTime),a=Math.max(.05,t.crackSharpness);for(let o=0;o<ea;o++){let l=this.plateRecords[o],c=l.active?ke((n-l.paintAge)/s):0;if(c<=0){Nt.position.set(0,-999,0),Nt.scale.setScalar(1e-4),Nt.quaternion.identity(),Nt.updateMatrix(),this.plates.setMatrixAt(o,Nt.matrix);continue}let h=Math.max(.05,t.plateSize*this._plateSizeScale(l)*l.sizeJitter),u=Math.max(.02,t.plateThickness*l.thicknessJitter),d=t.plateTilt*l.tiltJitter*i.randomness,f=l.liftUp?t.plateLift*l.liftJitter:-t.plateLift*t.crackDepth*l.liftJitter,p=0,y=0,g=this._plateCrackTime(l,t);if(n>=g){l.cracked||(l.cracked=!0,this._fractureFx(l,h,d));let E=n-g,M=Lt.outBack(ke(E/a)),C=Lt.inOutCubic(ke((E-a)/1.1));p=M,y=f*(M-C*.45)}else l.cracked=!1;let m=Lt.outQuint(c),b=e>0?Lt.inCubic(e):0,S=$i(.86,1,m),x=Math.sin(Math.abs(d*p))*h*.5*(l.liftUp?1:.5);Ch.set(Math.cos(l.tiltHeading)*d*p,l.yaw,Math.sin(l.tiltHeading)*d*p,"YXZ"),Rh.setFromEuler(Ch),this._platePosition(l,t,Nt.position),Nt.position.addScaledVector(l.side,(l.lateralNorm>=0?1:-1)*p*t.plateSpread),Nt.position.y=y+x-(1-m)*u*1.6-b*(u*1.8+Math.max(0,y)+.3),Nt.quaternion.copy(Rh),Nt.scale.set(h*S,u,h*S),Nt.updateMatrix(),this.plates.setMatrixAt(o,Nt.matrix),e>=1&&(l.active=!1)}this.plates.count=ea,this.plates.instanceMatrix.needsUpdate=!0}_spawnRock(e,t,i,n,s=1,a=0){let o=this.rockRecords[this._rockCursor];this._rockCursor=(this._rockCursor+1)%Qr,o.active=!0,o.emitted=!1,o.ring=n,o.age=-a,o.base.copy(e).setY(0),o.radial.copy(t),o.spread=i,o.sizeScale=s,o.sizeVariation=et(-.45,.65),o.scaleJitter.set(et(.85,1.25),et(.8,1.3),et(.85,1.25)),o.riseJitter=.6+Math.random()*.8,o.spinJitter=et(-1,1),o.tiltJitter=et(-.5,.5),o.lifeJitter=et(0,.5)}_rockPosition(e,t,i,n){let s=e.ring?e.spread*t.towerRockRadius:e.spread*t.crustWidth*i.randomness;return n.copy(e.base).addScaledVector(e.radial,s)}_rockScale(e,t,i,n){let s=t.rockRandomness*i.randomness,a=Math.max(.01,t.rockSize*e.sizeScale*(1+e.sizeVariation*s));return n.copy(e.scaleJitter).multiplyScalar(a)}_rockLife(e,t,i){return e.ring?Math.max(.05,t.towerRiseTime+Math.max(0,t.towerHold)):t.lifetime*.8+t.sinkDelay+e.lifeJitter*t.rockRandomness*i.randomness}_rockBreachFx(e,t){let i=D.earth;ee.position=ai.copy(e).setY(.1),ee.radius=t*.6,ee.direction=Dn.set(0,1,0),ee.speed=i.debrisVelocity,ee.speedVariance=.6,ee.spread=.7,ee.inherit=null,ee.anchor=null,ee.size=.14,ee.sizeVariance=.7,ee.life=i.debrisLifetime,ee.lifeVariance=.4,ee.spin=6,ee.tint=null,ee.time=Xe.uTime.value,this.debris.emit(Math.round(6*D.global.particleCount),ee),this.ctx.decals.spawn(It.DUSTRING,e,{radius:t*1.6,life:1.1,intensity:i.dustAmount*.7,colorA:se(i.colorRock),colorB:se(i.colorRockDark)})}_updateRocks(e,t){let i=D.earth,n=D.global;for(let s=0;s<Qr;s++){let a=this.rockRecords[s];if(a.active&&(a.age+=e,a.age>=0&&!a.emitted&&(a.emitted=!0,this._rockBreachFx(this._rockPosition(a,i,n,Od),this._rockScale(a,i,n,ia).x))),!a.active||a.age<0){Nt.position.set(0,-999,0),Nt.scale.setScalar(1e-4),Nt.quaternion.identity(),Nt.updateMatrix(),this.rocks.setMatrixAt(s,Nt.matrix);continue}let o=a.age,l=this._rockLife(a,i,n),c=i.riseHeight*a.riseJitter*(.5+i.groundDisplacement);this._rockScale(a,i,n,ia);let h=Math.max(.08,1/Math.max(.5,i.riseSpeed)),u;if(o<h)u=Lt.outBack(o/h)*c;else if(o<l){let f=(o-h)/Math.max(.001,l-h);u=c*(1-Lt.inCubic(f)*.12)}else{let f=ke((o-l)/.8);u=c*(1-Lt.inOutCubic(f))-f*ia.y}if(t>0&&(u-=Lt.inCubic(t)*(c+ia.y*1.5)),o>l+.85||t>=1){a.active=!1;continue}let d=a.tiltJitter*i.rockRandomness*n.randomness;Ch.set(d,a.spinJitter*i.tumble*o,d*.6),Rh.setFromEuler(Ch),this._rockPosition(a,i,n,Nt.position),Nt.position.y=u-ia.y*.25,Nt.quaternion.copy(Rh),Nt.scale.copy(ia),Nt.updateMatrix(),this.rocks.setMatrixAt(s,Nt.matrix)}this.rocks.count=Qr,this.rocks.instanceMatrix.needsUpdate=!0}onTravel(e){this._syncUniforms();let t=D.earth;for(;this.distance>=this._nextPlateDistance&&this.u<1;){let n=ke(this._nextPlateDistance/this.curveLength);this.curve.getPointAt(n,ai),this.curve.getTangentAt(n,Dn),Ln.crossVectors(Dn,kd).normalize(),this._paveRow(ai,Ln),this._nextPlateDistance+=this._plateRowSpacing}let i=Math.max(.25,t.rockSpacing/Math.max(.05,t.rockCount));for(;this.distance>=this._nextRockDistance&&this.u<1;){let n=ke(this._nextRockDistance/this.curveLength);this.curve.getPointAt(n,ai),this.curve.getTangentAt(n,Dn),Ln.crossVectors(Dn,kd).normalize(),this._spawnRock(ai,Ln,et(-1,1)*.35,!1,1,t.crackDelay*.9),this._nextRockDistance+=i}this.distance-this._crackDistance>2.4&&(this._crackDistance=this.distance,Ln.crossVectors(this.tangent,kd).normalize(),ai.copy(this.position).addScaledVector(Ln,et(.6,1.1)*t.crustWidth*vm()),this.ctx.decals.spawn(It.CRACK,ai,{radius:1.1+t.crackWidth,life:6,width:t.crackWidth,intensity:.45,colorA:se(t.colorRockDark),colorB:se(t.colorRockDark)})),this._updatePlates(0),this._updateRocks(e,0),this._emitDust(e),this.ctx.shake.rumble(.05*t.shakeIntensity,e)}_emitDust(e){let t=D.earth,i=D.global,n=Xe.uTime.value,s=Math.round(this.dustEmitter.tick(e,18*t.dustAmount)*i.particleCount);s>0&&(ee.position=ai.copy(this.position).setY(.12),ee.radius=t.crustWidth*.4,ee.direction=Dn.set(0,1,0),ee.speed=1.1,ee.speedVariance=.7,ee.spread=.9,ee.inherit=null,ee.anchor=null,ee.size=.7,ee.sizeVariance=.5,ee.life=t.dustLifetime,ee.lifeVariance=.4,ee.spin=.7,ee.tint=null,ee.time=n,this.dust.emit(s,ee));let a=Math.round(this.debrisEmitter.tick(e,t.pebbleRate)*i.particleCount);a>0&&(ee.position=ai.copy(this.position).setY(.15),ee.radius=.4,ee.direction=Dn.copy(this.tangent).multiplyScalar(.4).setY(1),ee.speed=t.debrisVelocity*.55,ee.speedVariance=.7,ee.spread=.8,ee.size=.08,ee.sizeVariance=.6,ee.life=t.debrisLifetime*.8,ee.spin=8,ee.time=n,this.debris.emit(a,ee))}onImpact(){let e=D.earth,t=D.global,i=Xe.uTime.value;this._towerAge=0,this.tower.visible=!0,this.tower.position.copy(this.position),this.tower.position.y=-e.towerHeight,this.tower.rotation.set(0,Math.random()*ta,0),this.tower.scale.set(e.towerWidth,e.towerHeight,e.towerWidth),this._paveDisc(this.position,r0);for(let s of this.plateRecords){if(!s.active||s.cracked)continue;let a=this._platePosition(s,e,ai).distanceTo(this.position);s.crackOverride=Math.min(s.crackOverride,this.age+.05+a*.035)}let n=Math.min(Qr-8,Math.round(e.towerRocks));for(let s=0;s<n;s++){let a=s/n*ta+et(-.35,.35);Ln.set(Math.cos(a),0,Math.sin(a)),this._spawnRock(this.position,Ln,et(.55,1.6),!0,et(.35,.95),et(0,.3))}ai.copy(this.position).setY(.4),this.ctx.bursts.spawn(Pi.EARTH,ai,{radius:e.towerWidth*.5,endRadius:e.towerWidth*3.2*t.explosionIntensity,life:1.2,intensity:.55,opacity:.75*e.dustAmount,displace:.5,squash:.5,colorA:se(e.colorRock),colorB:se(e.colorRockDark),colorC:se(e.colorRockDark)});for(let s=0;s<5;s++){let a=Math.random()*ta,o=et(2.2,4)*Math.max(e.towerWidth,e.towerRockRadius*.9);ai.set(this.position.x+Math.cos(a)*o,0,this.position.z+Math.sin(a)*o),this.ctx.decals.spawn(It.CRACK,ai,{radius:et(1.2,2.6),life:8,width:e.crackWidth,intensity:.55,colorA:se(e.colorRockDark),colorB:se(e.colorRockDark)})}this.ctx.decals.spawn(It.SHOCKWAVE,this.position,{radius:e.towerWidth*3.5*t.explosionIntensity,life:.8,width:.07,intensity:.8,colorA:se(e.colorRock),colorB:se(e.lightColor)}),ai.copy(this.position).setY(.3),ee.position=ai,ee.radius=e.towerWidth*.7,ee.direction=Dn.set(0,1,0),ee.speed=e.debrisVelocity*2.1,ee.speedVariance=.7,ee.spread=.85,ee.inherit=null,ee.anchor=null,ee.size=.2,ee.sizeVariance=.8,ee.life=e.debrisLifetime*1.4,ee.lifeVariance=.5,ee.spin=9,ee.tint=null,ee.time=i,this.debris.emit(Math.round(190*t.particleCount),ee),ee.speed=3,ee.spread=1,ee.size=1.7,ee.life=e.dustLifetime*1.6,ee.spin=.8,this.dust.emit(Math.round(120*t.particleCount),ee),this.ctx.shake.add(.55*e.shakeIntensity*t.explosionIntensity,1/Math.max(.1,e.shakeDuration),17),this.ctx.flash.trigger(se(e.colorRock),e.explosionFlash*t.explosionIntensity*.3),this.lightBoost=e.lightIntensity*1.5*t.explosionIntensity}_towerBaseFx(e){let t=D.earth,i=D.global,n=Xe.uTime.value,s=Math.round(this.dustEmitter.tick(e,70*t.dustAmount)*i.particleCount);s<=0||(ee.position=ai.copy(this.position).setY(.25),ee.radius=t.towerWidth*.9,ee.direction=Dn.set(0,1,0),ee.speed=1.6,ee.speedVariance=.8,ee.spread=1,ee.inherit=null,ee.anchor=null,ee.size=1.2,ee.sizeVariance=.6,ee.life=t.dustLifetime*1.1,ee.lifeVariance=.4,ee.spin=.6,ee.tint=null,ee.time=n,this.dust.emit(s,ee),ee.speed=t.debrisVelocity*.7,ee.size=.12,ee.life=t.debrisLifetime*.8,ee.spin=8,this.debris.emit(Math.round(s*.4),ee))}onFade(e){let t=D.earth;this._syncUniforms();let i=0;if(this._towerAge>=0){this._towerAge+=e;let n=this._towerAge,s=Math.max(.05,t.towerRiseTime),a=s+Math.max(0,t.towerHold),o=ke(n/s);i=ke((n-a)/1.5);let l=t.towerHeight,c=Lt.outQuint(o);this.tower.scale.set(t.towerWidth,l,t.towerWidth),this.tower.position.y=-l*(1-c)-Lt.inCubic(i)*l*1.2;let h=Math.max(0,n-s);this.tower.rotation.z=o<1?0:Math.sin(h*21)*.022*Math.exp(-h*4.5),this.tower.visible=i<1,o<1?(this._towerBaseFx(e),this.ctx.shake.rumble(.18*t.shakeIntensity,e)):n<t.shakeDuration+s&&this.ctx.shake.rumble(.08*t.shakeIntensity,e)}this._updatePlates(i),this._updateRocks(e,i)}onDestroy(){this.tower.visible=!1,this._towerAge=-1;for(let e of this.rockRecords)e.active=!1;for(let e of this.plateRecords)e.active=!1;this.rocks.count=0,this.plates.count=0}dispose(){this.rockGeometry.dispose(),this.plateGeometry.dispose(),this.towerGeometry.dispose(),this.rockMaterial.dispose(),this.plateMaterial.dispose(),this.towerMaterial.dispose(),this.rocks.dispose(),this.plates.dispose(),super.dispose()}};var Ih=class extends We{constructor(){super({transparent:!0,depthWrite:!1,depthTest:!0,blending:Kt,side:At,toneMapped:!1,uniforms:ti({uColorInner:{value:new Y(.92,.97,1)},uColorOuter:{value:new Y(.56,.84,1)},uOpacity:{value:.45},uGlow:{value:.8},uFresnel:{value:1.4},uNoiseStrength:{value:.7},uNoiseFrequency:{value:2},uSwirlSpeed:{value:2.2},uFilaments:{value:22},uFilamentSharp:{value:.9},uTurbulence:{value:1},uHaze:{value:.45},uTailFade:{value:.16}}),vertexShader:`
        uniform float uTime;
        uniform float uSwirlSpeed;

        attribute vec3  aNormal;
        attribute float aDist;
        attribute float aSide;
        attribute float aRandom;
        /** Constant across one ribbon \u2014 decorrelates the strands of each braid. */
        attribute float aSeed;

        varying vec2  vUv;
        varying float vAlong;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vRandom;
        varying float vSeed;
        varying float vViewZ;

        void main() {
          vUv = uv;
          vAlong = aDist;
          vRandom = aRandom;
          vSeed = aSeed;

          vec4 world = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * aNormal);
          vViewDir = cameraPosition - world.xyz;

          vec4 mv = viewMatrix * world;
          vViewZ = mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3  uColorInner;
        uniform vec3  uColorOuter;
        uniform float uOpacity;
        uniform float uGlow;
        uniform float uFresnel;
        uniform float uNoiseStrength;
        uniform float uNoiseFrequency;
        uniform float uSwirlSpeed;
        uniform float uFilaments;
        uniform float uFilamentSharp;
        uniform float uTurbulence;
        uniform float uHaze;
        uniform float uTailFade;
        uniform float uShaderIntensity;
        uniform float uGlobalGlow;
        uniform vec2  uResolution;
        uniform sampler2D uSceneDepth;
        uniform float uCameraNear;
        uniform float uCameraFar;

        varying vec2  vUv;
        varying float vAlong;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vRandom;
        varying float vSeed;
        varying float vViewZ;

        ${_t}
        ${hi}

        /**
         * One comb of hairlines over the lane coordinate \`u\`.
         *
         * @param u      lane coordinate (already swayed and bunched)
         * @param n      strands per unit of u
         * @param seed   decorrelates this comb from the others
         * @param sharp  0 = broad soft ribbons, 1 = hairlines
         * @param t      position along the ribbon, 0 tail .. 1 head
         * @returns x = strand core, y = the soft body around it
         */
        vec2 comb(float u, float n, float seed, float sharp, float t, float flow) {
          float cell = u * n;
          float id   = floor(cell);
          float r1   = hash11(id * 1.37 + seed);
          float r2   = hash11(id * 4.11 + seed * 3.7);

          // Irregular spacing plus a slow lengthwise wander. Real hair is never
          // evenly combed, and a strand drifts across its whole length rather
          // than jittering from sample to sample.
          float off = (r1 - 0.5) * 0.7
                    + sin(t * (1.1 + r2 * 2.2) + r1 * 6.2831 + flow * (0.15 + r2 * 0.2)) * 0.22;

          float d = abs(fract(cell - off) - 0.5) * 2.0;   // 0 on the strand, 1 at the lane edge

          // Antialias floor: widen the strand to at least a pixel.
          float w0 = mix(0.5, 0.06, clamp(sharp, 0.0, 1.0));
          float aa = fwidth(cell);
          float w  = max(w0, aa * 2.0);

          float bw   = min(1.0, w * 6.0);
          float core = pow(1.0 - smoothstep(0.0, w, d), 2.0);
          float body = (1.0 - smoothstep(0.0, bw, d)) * 0.15;

          // Widening alone is not enough. Once the pixel footprint approaches
          // the strand's own width the comb is pure aliasing \u2014 it beats against
          // the sample grid and draws a stipple of dots and dashes instead of
          // hair. Past that point fade each profile into its average over the
          // lane, which is what an infinitely-sampled comb integrates to: the
          // strands melt into a smooth sheet, exactly what the dense tresses
          // should do anyway. The threshold has to track w0, not be a constant:
          // the sharper the hairlines, the sooner they stop resolving.
          float resolve = 1.0 - smoothstep(w0 * 0.35, w0 * 1.5, aa);
          core = mix(clamp(w, 0.0, 1.0) * 0.30, core, resolve);
          body = mix(bw * 0.5 * 0.15, body, resolve);

          // Per-strand weight. The frequency along t is deliberately low: raise
          // it and the hairlines break into dashes instead of fading in and out
          // over their length.
          float amp = mix(0.22, 1.0, r2)
                    * smoothstep(-0.45, 0.35,
                        fbm3(vec3(t * 1.5 - flow * 0.25, id * 2.7 + seed, uTime * 0.12)));

          return vec2(core, body) * amp;
        }

        void main() {
          float t      = clamp(vAlong, 0.0, 1.0);
          float across = vUv.y * 2.0 - 1.0;
          float radial = abs(across);

          float fres = fresnelTerm(vViewDir, vNormalW, 2.2, 1.0) * uFresnel;

          float flow = uTime * uSwirlSpeed;
          float freq = max(uNoiseFrequency, 0.05);

          // ---- comb frame -------------------------------------------------
          // Both fields depend on t alone, so every hairline in a cross-section
          // is displaced identically and the strands stay long and parallel.
          vec3 sp = vec3(t * freq * 2.4 - flow * 0.22, vSeed * 29.0, uTime * 0.15);
          float sway  = fbm3(sp) * uTurbulence;
          // Bunching: below 1 the comb squeezes into a tight tress, above 1 it
          // opens out into a fan.
          float gather = 0.45 + 0.75 * (fbm3(sp + vec3(31.7, 8.3, 2.1)) + 0.5);

          // Hairlines never sit on an even pitch \u2014 they crowd into two or three
          // tresses that slide across the sheet. A sine remap of the lateral
          // coordinate does it: where its derivative is small the lanes pack in
          // and read as a bright tress, where it is large they fan out into
          // separate hairs. The amplitude is capped so the derivative stays
          // positive; past that the comb folds back and mirrors itself.
          float twine = fbm3(sp + vec3(5.1, 19.4, 0.0)) * 3.0 + t * 1.8 - flow * 0.2;
          float clump = across + 0.20 * sin(across * 4.2 + twine);

          float u = (clump - sway * 0.45) / max(gather, 0.2);

          float n = max(uFilaments, 1.0);
          vec2 fine   = comb(u, n, vSeed * 53.0, uFilamentSharp, t, flow);
          // The coarse comb is a third as dense and much softer \u2014 the silky
          // sheets the hairlines ride on.
          vec2 coarse = comb(u * 0.34 + 7.3, n, vSeed * 91.0 + 13.0,
                             uFilamentSharp * 0.5, t, flow * 0.75);

          float core = fine.x + coarse.x * 0.5;
          float body = fine.y + coarse.y * 0.6;

          // Density falls away well inside the geometric edge, and strands with
          // a high stray value reach further out than the rest \u2014 the loose
          // flyaway hairs that sell the silhouette. Every added term is
          // positive, so the envelope is zero by radial = 1 whatever the noise
          // does and the quad edge can never show.
          // Per-lane, so it aliases the same way the comb does \u2014 collapse it to
          // its mean once the lanes stop resolving.
          float stray = hash11(floor(u * n) * 1.91 + vSeed * 7.0);
          stray = mix(0.5, stray, 1.0 - smoothstep(0.20, 0.55, fwidth(u * n)));
          float env = smoothstep(0.92, 0.05, radial + abs(sway) * 0.08 + (1.0 - stray) * 0.42);

          // The middle of the sheet is where strands overlap along the view ray,
          // so it reads as a bright spine.
          float spine = exp(-radial * radial * 3.5);

          // Milky vapour filling the gaps. It thins out towards the head, where
          // several ribbons overlap and would otherwise stack into a solid white
          // blob under additive blending.
          float hz = fbm3(vec3(t * freq * 1.9 - flow * 0.4, across * 1.2, uTime * 0.3));
          float haze = smoothstep(1.0, 0.05, radial + hz * uNoiseStrength * 0.35)
                     * uHaze * mix(1.0, 0.4, smoothstep(0.55, 1.0, t));

          float strand = (core * (0.85 + spine * 0.5) + body) * env;

          // Feather both ends. Both have to close all the way down or the strip
          // stops on a straight bright cut; the width profile narrows them, this
          // takes them out.
          float tail = smoothstep(0.0, max(uTailFade, 0.01), t)
                     * (1.0 - 0.85 * smoothstep(0.78, 1.0, t));
          float alpha = (strand * (0.8 + fres * 0.5) + haze * (0.13 + fres * 0.2)) * uOpacity * tail;

          vec2 screenUV = gl_FragCoord.xy / uResolution;
          alpha *= softFade(uSceneDepth, screenUV, vViewZ, uCameraNear, uCameraFar, 0.4);
          if (alpha < 0.004) discard;

          // Strand cores burn out to the inner (near-white) colour; the haze
          // stays on the outer tint so the bundle keeps its cool cast.
          vec3 color = mix(uColorOuter, uColorInner,
                           clamp(core * 1.6 + spine * 0.25 + fres * 0.3, 0.0, 1.0));
          color *= uGlow * uGlobalGlow * mix(0.7, 1.0, uShaderIntensity);

          gl_FragColor = vec4(color, alpha);
        }
      `})}sync(){let e=D.wind,t=D.global,i=this.uniforms;i.uColorInner.value.copy(se(e.colorInner)),i.uColorOuter.value.copy(se(e.colorOuter)),i.uOpacity.value=e.ribbonOpacity*e.opacity*t.opacity*2,i.uGlow.value=e.glow,i.uFresnel.value=e.fresnel*t.fresnel,i.uNoiseStrength.value=e.noiseStrength*t.noiseStrength,i.uNoiseFrequency.value=e.noiseFrequency*t.noiseFrequency,i.uSwirlSpeed.value=e.swirlSpeed*t.noiseSpeed,i.uFilaments.value=e.filamentCount,i.uFilamentSharp.value=e.filamentSharpness,i.uTurbulence.value=e.turbulence,i.uHaze.value=e.haze}},Dh=class extends We{constructor(e=0){super({transparent:!0,depthWrite:!1,depthTest:!0,blending:Kt,side:At,toneMapped:!1,uniforms:ti({uColorInner:{value:new Y(.92,.97,1)},uColorOuter:{value:new Y(.56,.84,1)},uAge:{value:0},uOpacity:{value:.5},uSpin:{value:4},uNoiseStrength:{value:.7},uGlow:{value:1},uFresnel:{value:1.2},uNeck:{value:.18},uFlare:{value:2},uSkirt:{value:.4},uRough:{value:.16},uLean:{value:.5},uSeed:{value:0},uShellScale:{value:1}}),vertexShader:`
        uniform float uTime;
        uniform float uAge;
        uniform float uNeck;
        uniform float uFlare;
        uniform float uSkirt;
        uniform float uRough;
        uniform float uLean;
        uniform float uSeed;
        uniform float uShellScale;

        varying vec2  vUv;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vViewZ;

        ${_t}

        /** How far the funnel has roped out \u2014 thin and whipping, near the end. */
        float ropeT() { return smoothstep(0.62, 1.0, uAge); }

        /**
         * Lateral drift of the column's axis at height h, in local units.
         *
         * Deliberately seed-free so every shell snakes identically and the
         * stack stays coaxial. The ground contact is pinned and the drift grows
         * with height: a tornado is anchored where it touches down and leans
         * away from there, not the other way round.
         */
        vec2 coreOffset(float h) {
          float w = pow(clamp(h, 0.0, 1.0), 1.5);
          vec2 slow = vec2(snoise(vec3(h * 1.05, uTime * 0.33, 0.0)),
                           snoise(vec3(h * 1.05, uTime * 0.29, 17.3)));
          vec2 fast = vec2(snoise(vec3(h * 3.1, uTime * 0.95, 5.7)),
                           snoise(vec3(h * 3.1, uTime * 0.88, 41.2)));
          return (slow * 0.78 + fast * 0.3) * uLean * w * (1.0 + ropeT() * 2.0);
        }

        /** The funnel's radius at height h and azimuth ang, top radius = 1. */
        float funnelRadius(float h, float ang) {
          float hc = clamp(h, 0.0, 1.0);

          // Concave core profile: a tight neck opening out into the cloud.
          float r = mix(uNeck, 1.0, pow(hc, uFlare));

          // Debris fan where the funnel drags along the ground. Kept tight \u2014
          // a wide flare is a large, near-horizontal surface, and additive
          // shading turns that into a saucer of milk around the contact.
          r += uSkirt * exp(-hc * 18.0);

          // Bulges and constrictions riding up the column. Constant around the
          // circumference \u2014 this is the column breathing, not a lumpy tube.
          r *= 1.0 + uRough * fbm3(vec3(hc * 2.6 - uTime * 0.9, uSeed * 7.0, uTime * 0.2));

          // A little out of round, so the silhouette never reads as a lathe.
          // Sampled on the circle itself, so it wraps at the seam.
          r *= 1.0 + 0.07 * snoise(vec3(cos(ang) * 1.3, sin(ang) * 1.3,
                                        hc * 2.2 - uTime * 0.7 + uSeed));

          // Roping out: the whole column narrows as it dies.
          r *= mix(1.0, 0.34, ropeT());
          return max(r, 0.015);
        }

        vec3 funnelPoint(float h, float ang) {
          float r = funnelRadius(h, ang) * uShellScale;
          vec3 p = vec3(cos(ang) * r, h, sin(ang) * r);
          p.xz += coreOffset(h);
          return p;
        }

        void main() {
          vUv = uv;
          float ang = uv.x * 6.2831853;
          vec3 pos = funnelPoint(uv.y, ang);

          // The mesh normal is meaningless once the profile is rebuilt here,
          // and the fresnel term is what draws the silhouette, so difference
          // the surface for a real one. Both tangents are pushed through the
          // model matrix first: the funnel is scaled far more in height than in
          // radius, and a normal transformed by that scale would point wrong.
          vec3 dh = funnelPoint(uv.y + 0.02, ang) - pos;
          vec3 da = funnelPoint(uv.y, ang + 0.06) - pos;

          vec4 world = modelMatrix * vec4(pos, 1.0);
          vec3 wh = (modelMatrix * vec4(pos + dh, 1.0)).xyz - world.xyz;
          vec3 wa = (modelMatrix * vec4(pos + da, 1.0)).xyz - world.xyz;
          vNormalW = normalize(cross(wh, wa) + 1e-6);

          vViewDir = cameraPosition - world.xyz;
          vec4 mv = viewMatrix * world;
          vViewZ = mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uAge;
        uniform vec3  uColorInner;
        uniform vec3  uColorOuter;
        uniform float uOpacity;
        uniform float uSpin;
        uniform float uNoiseStrength;
        uniform float uGlow;
        uniform float uFresnel;
        uniform float uSeed;
        uniform float uGlobalGlow;
        uniform float uShaderIntensity;
        uniform vec2  uResolution;
        uniform sampler2D uSceneDepth;
        uniform float uCameraNear;
        uniform float uCameraFar;

        varying vec2  vUv;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vViewZ;

        ${_t}
        ${hi}

        void main() {
          float h = clamp(vUv.y, 0.0, 1.0);
          float ang = vUv.x * 6.2831853;

          // Conservation of angular momentum: the tight neck whips round
          // several times faster than the wide top. Shearing the dust that way
          // is most of what separates a vortex from a spinning cylinder.
          float rate = uSpin * mix(2.2, 0.55, smoothstep(0.0, 0.9, h));
          float lift = uTime * uSpin * 0.5;

          // Two dust sheets at different depths in the wall, each sampled on a
          // circle so it wraps at the seam, each sheared into its own helix.
          // The two helix pitches are kept close. Pull them apart and the
          // streaks cross into a woven lattice instead of running together.
          float w1 = uTime * rate + h * 5.0 + uSeed;
          float w2 = uTime * rate * 0.72 + h * 6.4 + uSeed * 2.7;
          vec2 c1 = vec2(cos(ang - w1), sin(ang - w1));
          vec2 c2 = vec2(cos(ang - w2), sin(ang - w2));

          // Vertical frequency well under the angular one \u2014 that ratio is what
          // stretches the dust into streaks instead of tumbling it into blobs.
          float n1 = ridged(vec3(c1 * 2.1, h * 2.4 - lift), 4);
          float n2 = ridged(vec3(c2 * 3.9, h * 4.6 - lift * 1.5), 4);
          float dust = smoothstep(0.42, 1.0, (n1 * 0.62 + n2 * 0.38) * uNoiseStrength + 0.26);

          // Fine grit, so the streaks are granular rather than airbrushed.
          float grit = fbm3(vec3(c1 * 8.5, h * 8.0 - lift * 2.1)) * 0.5 + 0.5;
          dust *= 0.62 + 0.62 * grit;

          // Grazing rays travel much further through the shell than face-on
          // ones, which is why a funnel's edges are its brightest part.
          float fres = fresnelTerm(vViewDir, vNormalW, 2.0, 1.0) * uFresnel;

          // Dust is picked up at the ground and thins as it is carried up. The
          // fan itself is held back to a haze: the particle debris cloud is
          // what should fill the contact, not this surface.
          float load = mix(1.15, 0.45, smoothstep(0.0, 0.8, h)) * mix(0.4, 1.0, smoothstep(0.0, 0.16, h));

          // The funnel reaches down out of the air rather than popping in.
          float tip = mix(1.2, -0.25, smoothstep(0.0, 0.3, uAge));
          float descend = smoothstep(tip - 0.2, tip, h);

          // Dissolve the top; leave the ground contact solid, since that is
          // where the debris cloud is. The depth fade blends it into the floor.
          float vertical = smoothstep(1.0, 0.66, h) * smoothstep(0.0, 0.04, h) * descend;
          float death = 1.0 - smoothstep(0.72, 1.0, uAge);

          // The shell is drawn double-sided, so the far wall stacks on the near
          // one and its helix leans the opposite way on screen \u2014 at equal
          // brightness the two weave into a net. Holding the far wall well back
          // keeps it as the depth cue it should be.
          float facing = gl_FrontFacing ? 1.0 : 0.4;
          float body = vertical * load * uOpacity * death * facing;
          // The veil term keeps the gaps between streaks reading as a body of
          // air rather than holes punched through the column.
          float alpha = dust * (0.42 + fres * 0.6) * body + fres * 0.07 * body;

          vec2 screenUV = gl_FragCoord.xy / uResolution;
          alpha *= softFade(uSceneDepth, screenUV, vViewZ, uCameraNear, uCameraFar, 0.5);
          if (alpha < 0.004) discard;

          vec3 color = mix(uColorOuter, uColorInner, clamp(dust * 0.9 + fres * 0.45, 0.0, 1.0));
          color *= uGlow * uGlobalGlow * mix(0.7, 1.0, uShaderIntensity);

          gl_FragColor = vec4(color, alpha);
        }
      `}),this.index=e}sync(e=1){let t=D.wind,i=D.global,n=this.uniforms,s=this.index;n.uColorInner.value.copy(se(t.colorInner)),n.uColorOuter.value.copy(se(t.colorOuter)),n.uOpacity.value=t.opacity*i.opacity*.75*(1.5/(.5+e)),n.uNoiseStrength.value=t.noiseStrength*i.noiseStrength,n.uGlow.value=t.glow,n.uFresnel.value=t.fresnel*i.fresnel,n.uLean.value=t.tornadoLean,n.uFlare.value=2,n.uShellScale.value=1-s*.17,n.uSeed.value=s*3.77,n.uSpin.value=t.rotationSpeed*i.noiseSpeed*(1+s*.3),n.uNeck.value=t.tornadoNeck*(1-s*.15),n.uRough.value=t.tornadoRoughness*(1+s*.35),n.uSkirt.value=.3*Math.max(0,1-s*.4)}};var Ro=8,Po=64,Bd=4,a0=(r,e,t)=>{let i=ke((t-r)/(e-r));return i*i*(3-2*i)},tS=r=>.05+.95*Math.pow(a0(0,.3,r),.7)*(1-.8*a0(.55,1,r)),oe={},Qn=new T,na=new T,zd=new T,iS=new T(0,1,0),o0=new T,sa=new T,nS=new Y,sS=[new Y(.72,.34,.09),new Y(.6,.25,.07),new Y(.44,.19,.06),new Y(.26,.11,.04)],l0=[new Y(1.35,1.05,.55),new Y(1.15,.78,.4),new Y(1,.55,.3),new Y(.85,.42,.3),new Y(.95,.9,.6)];function Vd(){let r=l0[Math.random()*l0.length|0];return nS.copy(r).multiplyScalar(et(.75,1.25))}var Lh=class extends In{constructor(e){super("wind",e)}createShaders(){this.material=new Ih,this.ribbons=[];for(let e=0;e<Ro;e++){let t=new Pn(Po-1),i=new He(t.geometry,this.material);i.frustumCulled=!1,i.matrixAutoUpdate=!1,i.layers.set(Ye.VFX),i.renderOrder=11,i.visible=!1,this.group.add(i);let n=[];for(let o=0;o<Po;o++)n.push(new T);let s=e*.6180339887%1,a=new Float32Array(Po*2).fill(s);t.geometry.setAttribute("aSeed",new ct(a,1)),this.ribbons.push({ribbon:t,mesh:i,points:n,seed:s,phase:0,radiusScale:.5+.55*(e*.37%1),twistScale:.8+.45*(e*.71%1)})}this.distortionMaterial=new Rs({frequency:3,speed:2.2,stream:!0}),this.distortionMesh=new He(this.ribbons[0].ribbon.geometry,this.distortionMaterial),this.distortionMesh.layers.set(Ye.DISTORTION),this.distortionMesh.frustumCulled=!1,this.distortionMesh.matrixAutoUpdate=!1,this.group.add(this.distortionMesh),this.tornadoGeometry=new Da(1,1,1,72,56,!0),this.tornadoGeometry.translate(0,.5,0),this.tornado=new Rt,this.tornado.layers.set(Ye.VFX),this.tornado.visible=!1,this.group.add(this.tornado),this.tornadoShells=[];for(let e=0;e<Bd;e++){let t=new Dh(e),i=new He(this.tornadoGeometry,t);i.layers.set(Ye.VFX),i.renderOrder=13,i.frustumCulled=!1,this.tornado.add(i),this.tornadoShells.push({mesh:i,material:t})}this._tornadoAge=-1}createParticles(){let e=this.ctx.particles;this.leaves=e.get("wind.leaves",{capacity:1200,shape:ri.LEAF,additive:!1,swirl:!0,lit:!0,softFade:.3}),this.leaves.uniforms.uGravity.value.set(0,-1.6,0),this.leaves.uniforms.uDrag.value=.6,this.leaves.uniforms.uEndSize.value=1,this.leaves.uniforms.uFadeOut.value=.7,this.leaves.uniforms.uSwirlExpand.value=.9,this.dust=e.get("wind.dust",{capacity:2600,shape:ri.SOFT,additive:!0,swirl:!0,softFade:.5}),this.dust.uniforms.uGravity.value.set(0,-.4,0),this.dust.uniforms.uDrag.value=.9,this.dust.uniforms.uEndSize.value=.5,this.dust.uniforms.uSwirlExpand.value=1.4,this.leafEmitter=new ii,this.dustEmitter=new ii}get trailLength(){return D.wind.ribbonLength}get impactDuration(){return Math.max(.7,D.wind.tornadoDuration)}get fadeDuration(){return 1.4}speedProfile(e){return 1+.25*Math.sin(e*14)}onSpawn(){this.leafEmitter.reset(),this.dustEmitter.reset(),this._tornadoAge=-1,this.tornado.visible=!1;for(let e of this.ribbons)e.mesh.visible=!1,e.ribbon.clear()}_syncUniforms(){let e=D.wind,t=D.global;this.material.sync();let i=je.clamp(Math.round(e.tornadoShells),1,Bd);for(let o=0;o<Bd;o++){let l=this.tornadoShells[o];l.mesh.visible=o<i,o<i&&l.material.sync(i)}let n=this.distortionMaterial.uniforms;n.uStrength.value=e.distortion*t.distortion*.7,n.uFrequency.value=1.6+e.noiseFrequency*.6,n.uSpeed.value=e.swirlSpeed*1.2;let s=se(e.colorInner),a=se(e.colorOuter);this.dust.setGradient(s,a,a,s),this.dust.uniforms.uSizeScale.value=e.dustSize*t.particleSize*3.5,this.dust.uniforms.uLifeScale.value=t.particleLifetime,this.dust.uniforms.uSpeedScale.value=t.particleSpeed,this.dust.uniforms.uOpacity.value=e.dustAmount*.35*t.opacity,this.dust.uniforms.uGlow.value=e.glow*.8,this.dust.uniforms.uSwirl.value=e.rotationSpeed*e.vortexStrength,this.leaves.setGradient(...sS),this.leaves.uniforms.uSizeScale.value=e.leafSize*t.particleSize*7,this.leaves.uniforms.uLifeScale.value=t.particleLifetime,this.leaves.uniforms.uSpeedScale.value=t.particleSpeed,this.leaves.uniforms.uOpacity.value=t.opacity,this.leaves.uniforms.uSwirl.value=e.rotationSpeed*e.vortexStrength}_buildRibbonPoints(e,t){let i=D.wind,n=Xe.uTime.value,s=i.turbulence*i.spiralRadius*.9;for(let a=0;a<t;a++){let o=a/(t-1),l=this.trailPoints[a],c=this.trailPoints[Math.min(t-1,a+1)],h=this.trailPoints[Math.max(0,a-1)];sa.copy(c).sub(h),sa.lengthSq()<1e-8&&sa.set(0,0,1),sa.normalize(),zd.crossVectors(sa,iS).normalize(),o0.crossVectors(sa,zd).normalize();let u=e.phase+o*i.vortexStrength*1.5*e.twistScale+n*i.rotationSpeed*.22,d=.7+.5*Math.sin(o*2.4-n*1.1+e.phase),f=i.spiralRadius*e.radiusScale*d*(.3+.7*Math.pow(o,.6)),p=e.seed*31,y=Math.sin(o*2.7+n*.8+p)*.7+Math.sin(o*5.9-n*1.3+p*2.3)*.28,g=Math.cos(o*2.2-n*.9+p*1.7)*.7+Math.cos(o*5.1+n*1.1+p)*.28;e.points[a].copy(l).setY(l.y+.9+Math.sin(u*.5)*.12+g*s*.35).addScaledVector(zd,Math.cos(u)*f+y*s).addScaledVector(o0,Math.sin(u)*f+g*s)}}_activeRibbons(){let e=je.clamp(Math.round(D.wind.ribbonCount),1,Ro);for(let t=0;t<Ro;t++)this.ribbons[t].phase=t/e*Math.PI*2;return e}_buildSheet(e,t,i){let n=D.wind;this._buildRibbonPoints(e,t),e.ribbon.build(e.points,{count:t,width:n.ribbonWidth*e.twistScale*i,mode:Ji.BILLBOARD,cameraPosition:this.ctx.camera.position,widthProfile:tS,twist:n.sheetTwist*e.twistScale,twistPhase:e.phase})}onTravel(e){this._syncUniforms();let t=Math.min(this.trailCount,Po),i=this._activeRibbons();for(let n=0;n<Ro;n++){let s=this.ribbons[n],a=n<i&&t>=2;s.mesh.visible=a,a&&this._buildSheet(s,t,1)}this.distortionMesh.visible=t>=2,this._emitDebris(e)}_emitDebris(e){let t=D.wind,i=D.global,n=Xe.uTime.value,s=Qn.copy(this.position).setY(this.position.y+.9);na.copy(this.tangent);let a=Math.round(this.leafEmitter.tick(e,t.leafCount)*i.particleCount);a>0&&(oe.position=s,oe.radius=t.spiralRadius*1.3,oe.direction=na,oe.speed=this.velocity.length()*.55,oe.speedVariance=.3,oe.spread=.25,oe.inherit=null,oe.anchor=s,oe.size=.16,oe.sizeVariance=.5,oe.life=t.leafLifetime,oe.lifeVariance=.4,oe.spin=t.leafSpin,oe.tint=Vd(),oe.time=n,this.leaves.emit(a,oe));let o=Math.round(this.dustEmitter.tick(e,t.dustRate*t.dustAmount)*i.particleCount);o>0&&(oe.position=s,oe.radius=t.spiralRadius*1.1,oe.direction=na,oe.speed=this.velocity.length()*.4,oe.speedVariance=.4,oe.spread=.35,oe.anchor=s,oe.size=.12,oe.sizeVariance=.6,oe.life=.9,oe.lifeVariance=.5,oe.spin=0,oe.tint=null,oe.time=n,this.dust.emit(o,oe))}onImpact(){let e=D.wind,t=D.global,i=Xe.uTime.value,n=se(e.colorInner),s=se(e.colorOuter);this._tornadoAge=0,this.tornado.visible=!0,this.tornado.position.copy(this.position),this.tornado.rotation.y=Math.random()*Math.PI*2,this.tornado.scale.set(e.tornadoRadius*.55,e.tornadoHeight,e.tornadoRadius*.55);for(let a of this.tornadoShells)a.material.uniforms.uAge.value=0;Qn.copy(this.position).setY(this.position.y+1),this.ctx.bursts.spawn(Pi.AIR,Qn,{radius:.4,endRadius:e.tornadoRadius*2.4*e.burstIntensity*t.explosionIntensity,life:.7,intensity:e.burstIntensity*t.glow,fresnel:e.fresnel*t.fresnel,displace:.25,colorA:s,colorB:n,colorC:n}),this.ctx.decals.spawn(It.SHOCKWAVE,this.position,{radius:e.tornadoRadius*2.6*t.explosionIntensity,life:.7,width:.06,intensity:1,colorA:s,colorB:n}),this.ctx.decals.spawn(It.DUSTRING,this.position,{radius:e.tornadoRadius*2,life:1.4,intensity:Math.min(1,e.dustAmount)*.3,colorA:n,colorB:s}),oe.position=Qn,oe.radius=e.tornadoRadius*.8,oe.direction=na.set(0,1,0),oe.speed=7.5*e.burstIntensity,oe.speedVariance=.6,oe.spread=.9,oe.inherit=null,oe.anchor=Qn,oe.size=.18,oe.sizeVariance=.6,oe.life=e.leafLifetime*1.4,oe.lifeVariance=.5,oe.spin=e.leafSpin*1.5,oe.tint=Vd(),oe.time=i,this.leaves.emit(Math.round(140*t.particleCount),oe),oe.size=.14,oe.speed=9,oe.life=1.2,oe.spin=0,oe.tint=null,this.dust.emit(Math.round(220*t.particleCount),oe),this.ctx.shake.add(.3*e.explosionShake*t.explosionIntensity,2,24),this.ctx.flash.trigger(n,e.explosionFlash*t.explosionIntensity*.3),this.lightBoost=e.lightIntensity*1.6*t.explosionIntensity}onFade(e,t){let i=D.wind;this._syncUniforms();let n=ke(t),s=i.ribbonLength*(1-ke(t*.8)),a=Math.min(this.trailCount,Po);if(s>.1&&this.curve){this._updateTrailWindow(s);let o=this._activeRibbons();for(let l=0;l<Ro;l++){let c=this.ribbons[l],h=l<o&&a>=2;c.mesh.visible=h,h&&this._buildSheet(c,a,1-n*.6)}}else{for(let o of this.ribbons)o.mesh.visible=!1;this.distortionMesh.visible=!1}if(this.material.uniforms.uOpacity.value*=1-n*.9,this._tornadoAge>=0){this._tornadoAge+=e;let o=Math.max(.2,i.tornadoDuration),l=ke(this._tornadoAge/o);for(let h of this.tornadoShells)h.material.uniforms.uAge.value=l;let c=.55+.45*Lt.outCubic(ke(this._tornadoAge/.4));if(this.tornado.scale.set(i.tornadoRadius*c,i.tornadoHeight,i.tornadoRadius*c),this.tornado.rotation.y+=e*i.rotationSpeed*.6,this.tornado.visible=l<1,l<.9){let h=Math.round(this.dustEmitter.tick(e,i.dustRate*i.dustAmount*.8)*D.global.particleCount);for(let u=0;u<h;u++){let d=Math.random()*Math.PI*2,f=i.tornadoRadius*c*et(.45,1);Qn.set(this.position.x+Math.cos(d)*f,this.position.y+et(.02,.5),this.position.z+Math.sin(d)*f),oe.position=Qn,oe.radius=.25,oe.direction=na.set(Math.cos(d)*1.2,.28,Math.sin(d)*1.2).normalize(),oe.speed=et(1.6,3.4),oe.speedVariance=.5,oe.spread=.5,oe.anchor=this.position,oe.size=et(.14,.26),oe.sizeVariance=.5,oe.life=1.1,oe.lifeVariance=.5,oe.spin=0,oe.tint=null,oe.inherit=null,oe.time=Xe.uTime.value,this.dust.emit(1,oe)}}if(l<.85&&Math.random()<.6){let h=Math.random()*Math.PI*2;Qn.set(this.position.x+Math.cos(h)*i.tornadoRadius*.9,et(.1,i.tornadoHeight*.4),this.position.z+Math.sin(h)*i.tornadoRadius*.9),oe.position=Qn,oe.radius=.3,oe.direction=na.set(-Math.sin(h),.9,Math.cos(h)),oe.speed=4.5,oe.speedVariance=.5,oe.spread=.3,oe.anchor=this.position,oe.size=.15,oe.sizeVariance=.5,oe.life=1.1,oe.lifeVariance=.4,oe.spin=i.leafSpin,oe.tint=Vd(),oe.inherit=null,oe.time=Xe.uTime.value,this.leaves.emit(3,oe),oe.tint=null,this.dust.emit(5,oe)}}}onDestroy(){this.tornado.visible=!1,this.distortionMesh.visible=!1;for(let e of this.ribbons)e.mesh.visible=!1,e.ribbon.clear()}dispose(){for(let e of this.ribbons)e.ribbon.dispose();this.material.dispose();for(let e of this.tornadoShells)e.material.dispose();this.tornadoGeometry.dispose(),this.distortionMaterial.dispose(),super.dispose()}};var Gd={fire:wh,water:Ah,earth:Ph,wind:Lh},rS=8,Fh=class{constructor(e){this.ctx=e,this.active=[],this.selected=bi[0],this.pools=new Map;for(let[t,i]of Object.entries(Gd))this.pools.set(t,new Es(()=>{let n=new i(this.ctx);return this.ctx.scene.add(n.group),n.group.visible=!1,n}))}select(e){Gd[e]&&(this.selected=e)}cast(e,t=this.selected){if(!Gd[t])return null;if(this.active.length>=rS){let n=this.active.shift();n.destroy(),this.pools.get(n.element).release(n)}let i=this.pools.get(t).acquire();return i.spawn(e),this.active.push(i),i}update(e){for(let t=this.active.length-1;t>=0;t--){let i=this.active[t];i.update(e),i.isFinished&&(this.active.splice(t,1),i.destroy(),this.pools.get(i.element).release(i))}}clear(){for(let e of this.active)e.destroy(),this.pools.get(e.element).release(e);this.active.length=0}get focus(){for(let e=this.active.length-1;e>=0;e--)if(this.active[e].isActive)return this.active[e];return null}dispose(){this.clear();for(let e of this.pools.values())e.dispose(t=>t.dispose());this.pools.clear()}};var ra={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Io=class extends Bi{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let n=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(n.REPLACE,n.REPLACE,n.REPLACE),s.buffers.stencil.setFunc(n.ALWAYS,a,4294967295),s.buffers.stencil.setClear(o),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(n.EQUAL,1,4294967295),s.buffers.stencil.setOp(n.KEEP,n.KEEP,n.KEEP),s.buffers.stencil.setLocked(!0)}},Uh=class extends Bi{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Nh=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new ve);this._width=i.width,this._height=i.height,t=new Pt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:zt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Kn(ra),this.copyPass.material.blending=Yi,this.timer=new Za}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let n=0,s=this.passes.length;n<s;n++){let a=this.passes[n];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(n),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),a.needsSwap){if(i){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Io!==void 0&&(a instanceof Io?i=!0:a instanceof Uh&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new ve);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,n=this._height*this._pixelRatio;this.renderTarget1.setSize(i,n),this.renderTarget2.setSize(i,n);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(i,n)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Oh=class extends Bi{constructor(e,t,i=null,n=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=n,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Y}render(e,t,i){let n=e.autoClear;e.autoClear=!1;let s,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=n}};var c0={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Y(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var aa=class r extends Bi{constructor(e,t=1,i,n){super(),this.strength=t,this.radius=i,this.threshold=n,this.resolution=e!==void 0?new ve(e.x,e.y):new ve(256,256),this.clearColor=new Y(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Pt(s,a,{type:zt}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new Pt(s,a,{type:zt});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let d=new Pt(s,a,{type:zt});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),s=Math.round(s/2),a=Math.round(a/2)}let o=c0;this.highPassUniforms=Zn.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=n,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new We({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new ve(1/s,1/a),s=Math.round(s/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new T(1,1,1),new T(1,1,1),new T(1,1,1),new T(1,1,1),new T(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Zn.clone(ra.uniforms),this.blendMaterial=new We({uniforms:this.copyUniforms,vertexShader:ra.vertexShader,fragmentShader:ra.fragmentShader,premultipliedAlpha:!0,blending:Kt,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Y,this._oldClearAlpha=1,this._basic=new Hn,this._fsQuad=new As(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),n=Math.round(t/2);this.renderTargetBright.setSize(i,n);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(i,n),this.renderTargetsVertical[s].setSize(i,n),this.separableBlurMaterials[s].uniforms.invSize.value=new ve(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2)}render(e,t,i,n,s){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=r.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=r.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){let t=[],i=e/3;for(let n=0;n<e;n++)t.push(.39894*Math.exp(-.5*n*n/(i*i))/i);return new We({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new ve(.5,.5)},direction:{value:new ve(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {

					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;

					for ( int i = 1; i < KERNEL_RADIUS; i ++ ) {

						float x = float( i );
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * w;

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new We({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};aa.BlurDirectionX=new ve(1,0);aa.BlurDirectionY=new ve(0,1);var Do={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var kh=class extends Bi{constructor(){super(),this.isOutputPass=!0,this.uniforms=Zn.clone(Do.uniforms),this.material=new Fr({name:Do.name,uniforms:this.uniforms,vertexShader:Do.vertexShader,fragmentShader:Do.fragmentShader}),this._fsQuad=new As(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Ve.getTransfer(this._outputColorSpace)===ht&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===io?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===no?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===so?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Qs?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===ao?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===oo?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ro&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var h0={name:"GradeShader",uniforms:{tDiffuse:{value:null},uTime:{value:0},uAberration:{value:.35},uVignette:{value:.4},uContrast:{value:1.05},uSaturation:{value:1.1},uTemperature:{value:.05},uLift:{value:0},uGain:{value:1},uGrain:{value:.03},uFlashColor:{value:null},uFlashStrength:{value:0}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uAberration;
    uniform float uVignette;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uTemperature;
    uniform float uLift;
    uniform float uGain;
    uniform float uGrain;
    uniform vec3  uFlashColor;
    uniform float uFlashStrength;

    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 uv = vUv;
      vec2 centered = uv - 0.5;
      float r2 = dot(centered, centered);

      // ---- chromatic aberration (radial, strongest at the corners) ------
      vec3 color;
      if (uAberration > 0.001) {
        vec2 offset = centered * r2 * uAberration * 0.02;
        color.r = texture2D(tDiffuse, uv + offset).r;
        color.g = texture2D(tDiffuse, uv).g;
        color.b = texture2D(tDiffuse, uv - offset).b;
      } else {
        color = texture2D(tDiffuse, uv).rgb;
      }

      // ---- grading -------------------------------------------------------
      color = (color - 0.5) * uContrast + 0.5;          // contrast
      color = color * uGain + uLift;                     // lift / gain

      float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
      color = mix(vec3(luma), color, uSaturation);       // saturation

      // Temperature: push warm into R/B, cool the other way.
      color.r += uTemperature * 0.12;
      color.b -= uTemperature * 0.12;

      // ---- vignette ------------------------------------------------------
      // Falls off from the centre and reaches (1 - uVignette) in the corners,
      // so the control maps directly onto "how much darker the corners are".
      color *= 1.0 - uVignette * smoothstep(0.15, 0.72, r2 * 1.9);

      // ---- impact flash --------------------------------------------------
      if (uFlashStrength > 0.001) {
        color = mix(color, uFlashColor, clamp(uFlashStrength, 0.0, 1.0) * 0.75);
      }

      // ---- grain ---------------------------------------------------------
      if (uGrain > 0.0005) {
        float grain = hash12(uv * vec2(1920.0, 1080.0) + fract(uTime) * 137.0) - 0.5;
        color += grain * uGrain;
      }

      gl_FragColor = vec4(max(color, 0.0), 1.0);
    }
  `};var u0={name:"DistortionShader",uniforms:{tDiffuse:{value:null},tDistortion:{value:null},uScale:{value:.03}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform sampler2D tDistortion;
    uniform float uScale;
    varying vec2 vUv;

    void main() {
      vec4 d = texture2D(tDistortion, vUv);
      vec2 offset = (d.rg - 0.5) * 2.0 * d.b * d.a * uScale;
      // Clamp so a hot spot can never sample outside the frame.
      vec2 uv = clamp(vUv + offset, vec2(0.0), vec2(1.0));
      gl_FragColor = texture2D(tDiffuse, uv);
    }
  `};var aS=new Y(.5,.5,0),Bh=class{constructor(e,t,i){this.renderer=e,this.gl=e.gl,this.scene=t,this.camera=i;let n=this.gl.getSize(new ve),s=this.gl.getPixelRatio(),a=Math.floor(n.x*s),o=Math.floor(n.y*s);this.depthTarget=new Pt(Math.floor(a/2),Math.floor(o/2)),this.depthTarget.texture.generateMipmaps=!1,this.depthMaterial=new fs({depthPacking:Yu}),this.distortionTarget=new Pt(Math.floor(a/2),Math.floor(o/2),{type:zt}),this.distortionTarget.texture.generateMipmaps=!1,Xe.uSceneDepth.value=this.depthTarget.texture,Xe.uCameraNear.value=i.near,Xe.uCameraFar.value=i.far,Xe.uResolution.value.set(a,o),this.composer=new Nh(this.gl),this.composer.setPixelRatio(s),this.composer.setSize(n.x,n.y),this.renderPass=new Oh(t,i),this.composer.addPass(this.renderPass),this.distortionPass=new Kn(u0),this.distortionPass.uniforms.tDistortion.value=this.distortionTarget.texture,this.composer.addPass(this.distortionPass),this.bloomPass=new aa(new ve(n.x,n.y),D.post.bloomStrength,D.post.bloomRadius,D.post.bloomThreshold),this.composer.addPass(this.bloomPass),this.outputPass=new kh,this.composer.addPass(this.outputPass),this.gradePass=new Kn(h0),this.gradePass.uniforms.uFlashColor.value=new Y(1,1,1),this.gradePass.renderToScreen=!0,this.composer.addPass(this.gradePass),this._clearColor=new Y}_renderDepth(){let e=this.gl,t=this.scene,i=this.camera,n=t.background,s=t.overrideMaterial,a=i.layers.mask;e.getClearColor(this._clearColor);let o=e.getClearAlpha();t.background=null,t.overrideMaterial=this.depthMaterial,i.layers.set(Ye.WORLD),e.setRenderTarget(this.depthTarget),e.setClearColor(16777215,1),e.clear(),e.render(t,i),t.background=n,t.overrideMaterial=s,i.layers.mask=a,e.setClearColor(this._clearColor,o)}_renderDistortion(){let e=this.gl,t=this.scene,i=this.camera,n=t.background,s=i.layers.mask;e.getClearColor(this._clearColor);let a=e.getClearAlpha();t.background=null,i.layers.set(Ye.DISTORTION),e.setRenderTarget(this.distortionTarget),e.setClearColor(aS,0),e.clear(),e.render(t,i),t.background=n,i.layers.mask=s,e.setClearColor(this._clearColor,a),e.setRenderTarget(null)}sync(e,t){let i=D.post;this.bloomPass.strength=i.bloomStrength,this.bloomPass.radius=i.bloomRadius,this.bloomPass.threshold=i.bloomThreshold,this.bloomPass.enabled=i.enabled&&i.bloomStrength>.001;let n=this.gradePass.uniforms;n.uTime.value=e,n.uAberration.value=i.enabled?i.chromaticAberration:0,n.uVignette.value=i.enabled?i.vignette:0,n.uContrast.value=i.enabled?i.contrast:1,n.uSaturation.value=i.enabled?i.saturation:1,n.uTemperature.value=i.enabled?i.temperature:0,n.uLift.value=i.lift,n.uGain.value=i.gain,n.uGrain.value=i.enabled?i.grain:0,n.uFlashStrength.value=t.strength,n.uFlashColor.value.copy(t.color),this.distortionPass.uniforms.uScale.value=i.enabled?.045:0,this.distortionPass.enabled=i.enabled}render(){this._renderDepth(),this._renderDistortion(),this.composer.render(),this.gl.setRenderTarget(null)}setSize(e,t,i){this.composer.setPixelRatio(i),this.composer.setSize(e,t),this.bloomPass.setSize(e,t);let n=Math.floor(e*i),s=Math.floor(t*i);this.depthTarget.setSize(Math.max(2,Math.floor(n/2)),Math.max(2,Math.floor(s/2))),this.distortionTarget.setSize(Math.max(2,Math.floor(n/2)),Math.max(2,Math.floor(s/2))),Xe.uResolution.value.set(n,s)}dispose(){this.depthTarget.dispose(),this.distortionTarget.dispose(),this.depthMaterial.dispose(),this.composer.dispose()}};var zh=r=>`<svg class="glyph-svg" viewBox="0 0 100 100" aria-hidden="true" fill="none"
     stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">${r}</svg>`,oS=zh(`
  <path d="M52.4 7.2C48 16 47 20 45.6 22.8C42 30 36 38 31.5 45.6C27 43 21 41.5 15.6 41.6C16.5 47 15.5 52 15 58C14.5 66 14.5 74 17 81C19.5 87 25 90 32 91C43 92 60 90 72 82C80 76 85 66 84 54C83 42 82 32 80.4 23.1C77 32 70 44 64.4 51.9C61 40 57 21 52.4 7.2Z"/>
  <path d="M54.7 14.4C49 25 44 34 42 40C41 44 40.5 50 40.2 57.8A15.1 15.1 0 0 1 51.3 54.4A14.2 14.2 0 0 1 60.9 59.5A13.3 13.3 0 0 1 63.9 69.2A12.4 12.4 0 0 1 59.3 77.6A11.5 11.5 0 0 1 50.8 80.1A10.7 10.7 0 0 1 43.7 76.1A9.8 9.8 0 0 1 41.7 68.8A8.9 8.9 0 0 1 45.1 62.9A8 8 0 0 1 51.1 61.4A7.1 7.1 0 0 1 55.8 64.4A6.2 6.2 0 0 1 56.8 69.1A5.4 5.4 0 0 1 54.4 72.5A4.5 4.5 0 0 1 50.9 73A3.6 3.6 0 0 1 48.7 71.2A2.7 2.7 0 0 1 48.7 69A1.8 1.8 0 0 1 50 68"/>
`),lS=zh(`
  <circle cx="50" cy="50" r="44"/>
  <path d="M30.4 49A1.9 1.9 0 0 0 30.7 47.3A2.9 2.9 0 0 0 29 45.7A3.8 3.8 0 0 0 25.9 45.9A4.8 4.8 0 0 0 23.7 49A5.8 5.8 0 0 0 24.6 53.4A6.7 6.7 0 0 0 29 56.2A7.7 7.7 0 0 0 34.8 54.8A8.7 8.7 0 0 0 38.2 49A9.7 9.7 0 0 0 36.2 41.8A10.6 10.6 0 0 0 29 37.9A11.6 11.6 0 0 0 20.5 40.5A12.6 12.6 0 0 0 15.9 49A13.5 13.5 0 0 0 19.1 58.9A14.5 14.5 0 0 0 29 64A17 17 0 0 0 41.2 63.6A21 21 0 0 0 51.7 53"/>
  <path d="M52.2 33.9A1.7 1.7 0 0 0 50.8 34.7A2.6 2.6 0 0 0 50.6 36.9A3.5 3.5 0 0 0 52.6 38.9A4.4 4.4 0 0 0 56.1 38.7A5.3 5.3 0 0 0 58.7 35.5A6.1 6.1 0 0 0 58 30.7A7 7 0 0 0 53.4 27.5A7.9 7.9 0 0 0 47.4 28.8A8.8 8.8 0 0 0 43.8 34.7A9.7 9.7 0 0 0 45.7 42.1A10.6 10.6 0 0 0 53 46A12.5 12.5 0 0 0 64.5 43"/>
  <path d="M73.3 29A1.6 1.6 0 0 0 74.3 30A2.4 2.4 0 0 0 76.2 29.7A3.2 3.2 0 0 0 77.6 27.6A4 4 0 0 0 76.9 24.6A4.9 4.9 0 0 0 73.6 22.8A5.7 5.7 0 0 0 69.5 23.9A6.5 6.5 0 0 0 67.1 28.2A7.3 7.3 0 0 0 68.7 33.5A8.1 8.1 0 0 0 74 36.5A9.8 9.8 0 0 0 83 34.3"/>
  <path d="M13 61C27 75 50 78 68 66C77 60 84 53 89 46"/>
  <path d="M15 72C30 85 52 87 69 76C77 71 83 65 87 59"/>
  <path d="M27 84C40 94 58 94 72 86C78 82 82 79 85 75"/>
`),cS=zh(`
  <path d="M34 12H66C70 12 72 14 73 18L86 80C87 86 85 88 80 88H20C15 88 13 86 14 80L27 18C28 14 30 12 34 12Z"/>
  <path d="M53.2 40.6A1.8 1.8 0 0 1 53.9 42.1A2.7 2.7 0 0 1 52.8 44A3.6 3.6 0 0 1 49.9 44.5A4.5 4.5 0 0 1 47.1 42.2A5.5 5.5 0 0 1 47 37.8A6.4 6.4 0 0 1 50.6 34.3A7.3 7.3 0 0 1 56.4 34.6A8.2 8.2 0 0 1 60.6 39.5A9.2 9.2 0 0 1 59.8 46.6A10.1 10.1 0 0 1 53.5 51.4A11 11 0 0 1 45 50.1A11.9 11.9 0 0 1 39.7 42.4A12.8 12.8 0 0 1 41.7 32.5A13.8 13.8 0 0 1 50.8 26.8A14.7 14.7 0 0 1 62 29.6A15.6 15.6 0 0 1 68.1 40.2A16.5 16.5 0 0 1 64.4 52.6"/>
  <path d="M21 68H48V81H18"/>
  <path d="M79 68H52V81H82"/>
`),Hd="M47.6 74.1A1.8 1.8 0 0 1 46.2 73.4A2.7 2.7 0 0 1 45.7 71.3A3.6 3.6 0 0 1 47.3 69.1A4.4 4.4 0 0 1 50.7 68.6A5.3 5.3 0 0 1 53.8 71.1A6.2 6.2 0 0 1 54.4 75.7A7 7 0 0 1 51.1 79.9A7.9 7.9 0 0 1 45.2 80.6A8.7 8.7 0 0 1 40 76.6A9.6 9.6 0 0 1 39 69.4A10.5 10.5 0 0 1 43.6 63.1A11.3 11.3 0 0 1 52 61.7A12.2 12.2 0 0 1 59.5 66.8A13.1 13.1 0 0 1 61.4 76.4A15.3 15.3 0 0 1 57.1 87.7A18.9 18.9 0 0 1 43.4 93A22.6 22.6 0 0 1 27.6 85.6A26.2 26.2 0 0 1 21.1 66.6",hS=zh(`
  <path d="${Hd}"/>
  <path d="${Hd}" transform="rotate(120 50 50)"/>
  <path d="${Hd}" transform="rotate(240 50 50)"/>
`),d0={fire:oS,water:lS,earth:cS,wind:hS};var Vh=class{constructor(e){this.root=e,this.onSelect=null,this.onMode=null,this._toastTimer=0,this._statsAccumulator=0,this._frames=0,this._fps=0,e.innerHTML=`
      <div class="hud__panel hud__title">
        Bending Sandbox
        <span data-blurb>Draw a path. Release to cast.</span>
      </div>

      <div class="hud__panel hud__stats">
        <div>FPS <b data-stat="fps">\u2014</b></div>
        <div>Particles <b data-stat="particles">0</b></div>
        <div>Draw calls <b data-stat="calls">0</b></div>
        <div>Abilities <b data-stat="abilities">0</b></div>
      </div>

      <div class="hud__panel hud__help">
        <div><strong>Hold left mouse</strong> \u2014 draw a path on the ground</div>
        <div><strong>Release</strong> \u2014 cast the selected element</div>
        <div><strong>Right drag</strong> \u2014 orbit the camera</div>
        <div><strong>Scroll</strong> \u2014 zoom in / out</div>
        <div style="margin-top:6px">
          <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> elements &nbsp;
          <kbd>Q</kbd><kbd>E</kbd> cycle
        </div>
        <div><kbd>G</kbd> editor &nbsp; <kbd>C</kbd> clear &nbsp; <kbd>P</kbd> pause &nbsp; <kbd>H</kbd> hide</div>
        <div><kbd>T</kbd> sit / stand &nbsp; <kbd>M</kbd> cast / walk</div>
      </div>

      <div class="hud__modes">
        ${An.map(t=>{let i=qr[t];return`
            <div class="mode-card" data-mode="${t}">
              <span class="mode-card__glyph">${i.glyph}</span>${i.label}
            </div>`}).join("")}
        <span class="hud__modes-key">M</span>
      </div>

      <div class="hud__elements">
        ${bi.map((t,i)=>{let n=xo[t];return`
            <div class="element-card" data-element="${t}" style="--accent:${n.accent}">
              <div class="element-card__key">${i+1}</div>
              <div class="element-card__glyph">${d0[t]??n.glyph}</div>
              <div class="element-card__label">${n.label}</div>
            </div>`}).join("")}
      </div>

      <div class="hud__toast" data-toast></div>
    `,this.cards=new Map;for(let t of e.querySelectorAll(".element-card"))this.cards.set(t.dataset.element,t),t.addEventListener("pointerdown",i=>{i.stopPropagation(),this.onSelect?.(t.dataset.element)});this.modeCards=new Map;for(let t of e.querySelectorAll(".mode-card"))this.modeCards.set(t.dataset.mode,t),t.addEventListener("pointerdown",i=>{i.stopPropagation(),this.onMode?.(t.dataset.mode)});this.stats={fps:e.querySelector('[data-stat="fps"]'),particles:e.querySelector('[data-stat="particles"]'),calls:e.querySelector('[data-stat="calls"]'),abilities:e.querySelector('[data-stat="abilities"]')},this.help=e.querySelector(".hud__help"),this.toast=e.querySelector("[data-toast]"),this.blurb=e.querySelector("[data-blurb]"),this.elements=e.querySelector(".hud__elements")}setElement(e){for(let[i,n]of this.cards)n.classList.toggle("is-active",i===e);let t=xo[e];t&&this.showToast(`${t.hint} selected`)}setMode(e){for(let[i,n]of this.modeCards)n.classList.toggle("is-active",i===e);let t=qr[e];t&&(this.blurb.textContent=t.blurb,this.elements.classList.toggle("is-dimmed",e!=="casting"))}toggleHelp(){this.help.classList.toggle("is-hidden")}showToast(e,t=1400){this.toast.textContent=e,this.toast.classList.add("is-visible"),clearTimeout(this._toastTimer),this._toastTimer=setTimeout(()=>this.toast.classList.remove("is-visible"),t)}update(e,t){if(this._frames++,this._statsAccumulator+=e,this._statsAccumulator<.4)return;this._fps=Math.round(this._frames/this._statsAccumulator),this._frames=0,this._statsAccumulator=0;let i=t();this.stats.fps.textContent=this._fps,this.stats.particles.textContent=i.particles,this.stats.calls.textContent=i.calls,this.stats.abilities.textContent=i.abilities}},oa=class{constructor(){this.element=document.getElementById("loader"),this.fill=document.getElementById("loader-fill"),this.status=document.getElementById("loader-status")}setProgress(e,t){this.fill.style.width=`${Math.round(Math.min(1,Math.max(0,e))*100)}%`,t&&(this.status.textContent=t)}hide(){this.setProgress(1),setTimeout(()=>this.element.classList.add("is-hidden"),220)}fail(e){this.status.textContent=e,this.status.style.color="#ff7a6a"}};var Ps=class r{constructor(e,t,i,n,s="div"){this.parent=e,this.object=t,this.property=i,this._disabled=!1,this._hidden=!1,this.initialValue=this.getValue(),this.domElement=document.createElement(s),this.domElement.classList.add("lil-controller"),this.domElement.classList.add(n),this.$name=document.createElement("div"),this.$name.classList.add("lil-name"),r.nextNameID=r.nextNameID||0,this.$name.id=`lil-gui-name-${++r.nextNameID}`,this.$widget=document.createElement("div"),this.$widget.classList.add("lil-widget"),this.$disable=this.$widget,this.domElement.appendChild(this.$name),this.domElement.appendChild(this.$widget),this.domElement.addEventListener("keydown",a=>a.stopPropagation()),this.domElement.addEventListener("keyup",a=>a.stopPropagation()),this.parent.children.push(this),this.parent.controllers.push(this),this.parent.$children.appendChild(this.domElement),this._listenCallback=this._listenCallback.bind(this),this.name(i)}name(e){return this._name=e,this.$name.textContent=e,this}onChange(e){return this._onChange=e,this}_callOnChange(){this.parent._callOnChange(this),this._onChange!==void 0&&this._onChange.call(this,this.getValue()),this._changed=!0}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(){this._changed&&(this.parent._callOnFinishChange(this),this._onFinishChange!==void 0&&this._onFinishChange.call(this,this.getValue())),this._changed=!1}reset(){return this.setValue(this.initialValue),this._callOnFinishChange(),this}enable(e=!0){return this.disable(!e)}disable(e=!0){return e===this._disabled?this:(this._disabled=e,this.domElement.classList.toggle("lil-disabled",e),this.$disable.toggleAttribute("disabled",e),this)}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?"none":"",this}hide(){return this.show(!1)}options(e){let t=this.parent.add(this.object,this.property,e);return t.name(this._name),this.destroy(),t}min(e){return this}max(e){return this}step(e){return this}decimals(e){return this}listen(e=!0){return this._listening=e,this._listenCallbackID!==void 0&&(cancelAnimationFrame(this._listenCallbackID),this._listenCallbackID=void 0),this._listening&&this._listenCallback(),this}_listenCallback(){this._listenCallbackID=requestAnimationFrame(this._listenCallback);let e=this.save();e!==this._listenPrevValue&&this.updateDisplay(),this._listenPrevValue=e}getValue(){return this.object[this.property]}setValue(e){return this.getValue()!==e&&(this.object[this.property]=e,this._callOnChange(),this.updateDisplay()),this}updateDisplay(){return this}load(e){return this.setValue(e),this._callOnFinishChange(),this}save(){return this.getValue()}destroy(){this.listen(!1),this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.controllers.splice(this.parent.controllers.indexOf(this),1),this.parent.$children.removeChild(this.domElement)}},Wd=class extends Ps{constructor(e,t,i){super(e,t,i,"lil-boolean","label"),this.$input=document.createElement("input"),this.$input.setAttribute("type","checkbox"),this.$input.setAttribute("aria-labelledby",this.$name.id),this.$widget.appendChild(this.$input),this.$input.addEventListener("change",()=>{this.setValue(this.$input.checked),this._callOnFinishChange()}),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.checked=this.getValue(),this}};function Xd(r){let e,t;return(e=r.match(/(#|0x)?([a-f0-9]{6})/i))?t=e[2]:(e=r.match(/rgb\(\s*(\d*)\s*,\s*(\d*)\s*,\s*(\d*)\s*\)/))?t=parseInt(e[1]).toString(16).padStart(2,0)+parseInt(e[2]).toString(16).padStart(2,0)+parseInt(e[3]).toString(16).padStart(2,0):(e=r.match(/^#?([a-f0-9])([a-f0-9])([a-f0-9])$/i))&&(t=e[1]+e[1]+e[2]+e[2]+e[3]+e[3]),t?"#"+t:!1}var uS={isPrimitive:!0,match:r=>typeof r=="string",fromHexString:Xd,toHexString:Xd},Fo={isPrimitive:!0,match:r=>typeof r=="number",fromHexString:r=>parseInt(r.substring(1),16),toHexString:r=>"#"+r.toString(16).padStart(6,0)},dS={isPrimitive:!1,match:r=>Array.isArray(r)||ArrayBuffer.isView(r),fromHexString(r,e,t=1){let i=Fo.fromHexString(r);e[0]=(i>>16&255)/255*t,e[1]=(i>>8&255)/255*t,e[2]=(i&255)/255*t},toHexString([r,e,t],i=1){i=255/i;let n=r*i<<16^e*i<<8^t*i<<0;return Fo.toHexString(n)}},fS={isPrimitive:!1,match:r=>Object(r)===r,fromHexString(r,e,t=1){let i=Fo.fromHexString(r);e.r=(i>>16&255)/255*t,e.g=(i>>8&255)/255*t,e.b=(i&255)/255*t},toHexString({r,g:e,b:t},i=1){i=255/i;let n=r*i<<16^e*i<<8^t*i<<0;return Fo.toHexString(n)}},pS=[uS,Fo,dS,fS];function mS(r){return pS.find(e=>e.match(r))}var qd=class extends Ps{constructor(e,t,i,n){super(e,t,i,"lil-color"),this.$input=document.createElement("input"),this.$input.setAttribute("type","color"),this.$input.setAttribute("tabindex",-1),this.$input.setAttribute("aria-labelledby",this.$name.id),this.$text=document.createElement("input"),this.$text.setAttribute("type","text"),this.$text.setAttribute("spellcheck","false"),this.$text.setAttribute("aria-labelledby",this.$name.id),this.$display=document.createElement("div"),this.$display.classList.add("lil-display"),this.$display.appendChild(this.$input),this.$widget.appendChild(this.$display),this.$widget.appendChild(this.$text),this._format=mS(this.initialValue),this._rgbScale=n,this._initialValueHexString=this.save(),this._textFocused=!1,this.$input.addEventListener("input",()=>{this._setValueFromHexString(this.$input.value)}),this.$input.addEventListener("blur",()=>{this._callOnFinishChange()}),this.$text.addEventListener("input",()=>{let s=Xd(this.$text.value);s&&this._setValueFromHexString(s)}),this.$text.addEventListener("focus",()=>{this._textFocused=!0,this.$text.select()}),this.$text.addEventListener("blur",()=>{this._textFocused=!1,this.updateDisplay(),this._callOnFinishChange()}),this.$disable=this.$text,this.updateDisplay()}reset(){return this._setValueFromHexString(this._initialValueHexString),this}_setValueFromHexString(e){if(this._format.isPrimitive){let t=this._format.fromHexString(e);this.setValue(t)}else this._format.fromHexString(e,this.getValue(),this._rgbScale),this._callOnChange(),this.updateDisplay()}save(){return this._format.toHexString(this.getValue(),this._rgbScale)}load(e){return this._setValueFromHexString(e),this._callOnFinishChange(),this}updateDisplay(){return this.$input.value=this._format.toHexString(this.getValue(),this._rgbScale),this._textFocused||(this.$text.value=this.$input.value.substring(1)),this.$display.style.backgroundColor=this.$input.value,this}},Lo=class extends Ps{constructor(e,t,i){super(e,t,i,"lil-function"),this.$button=document.createElement("button"),this.$button.appendChild(this.$name),this.$widget.appendChild(this.$button),this.$button.addEventListener("click",n=>{n.preventDefault(),this.getValue().call(this.object),this._callOnChange()}),this.$button.addEventListener("touchstart",()=>{},{passive:!0}),this.$disable=this.$button}},Yd=class extends Ps{constructor(e,t,i,n,s,a){super(e,t,i,"lil-number"),this._initInput(),this.min(n),this.max(s);let o=a!==void 0;this.step(o?a:this._getImplicitStep(),o),this.updateDisplay()}decimals(e){return this._decimals=e,this.updateDisplay(),this}min(e){return this._min=e,this._onUpdateMinMax(),this}max(e){return this._max=e,this._onUpdateMinMax(),this}step(e,t=!0){return this._step=e,this._stepExplicit=t,this}updateDisplay(){let e=this.getValue();if(this._hasSlider){let t=(e-this._min)/(this._max-this._min);t=Math.max(0,Math.min(t,1)),this.$fill.style.width=t*100+"%"}return this._inputFocused||(this.$input.value=this._decimals===void 0?e:e.toFixed(this._decimals)),this}_initInput(){this.$input=document.createElement("input"),this.$input.setAttribute("type","text"),this.$input.setAttribute("aria-labelledby",this.$name.id),window.matchMedia("(pointer: coarse)").matches&&(this.$input.setAttribute("type","number"),this.$input.setAttribute("step","any")),this.$widget.appendChild(this.$input),this.$disable=this.$input;let t=()=>{let b=parseFloat(this.$input.value);isNaN(b)||(this._stepExplicit&&(b=this._snap(b)),this.setValue(this._clamp(b)))},i=b=>{let S=parseFloat(this.$input.value);isNaN(S)||(this._snapClampSetValue(S+b),this.$input.value=this.getValue())},n=b=>{b.key==="Enter"&&this.$input.blur(),b.code==="ArrowUp"&&(b.preventDefault(),i(this._step*this._arrowKeyMultiplier(b))),b.code==="ArrowDown"&&(b.preventDefault(),i(this._step*this._arrowKeyMultiplier(b)*-1))},s=b=>{this._inputFocused&&(b.preventDefault(),i(this._step*this._normalizeMouseWheel(b)))},a=!1,o,l,c,h,u,d=5,f=b=>{o=b.clientX,l=c=b.clientY,a=!0,h=this.getValue(),u=0,window.addEventListener("mousemove",p),window.addEventListener("mouseup",y)},p=b=>{if(a){let S=b.clientX-o,x=b.clientY-l;Math.abs(x)>d?(b.preventDefault(),this.$input.blur(),a=!1,this._setDraggingStyle(!0,"vertical")):Math.abs(S)>d&&y()}if(!a){let S=b.clientY-c;u-=S*this._step*this._arrowKeyMultiplier(b),h+u>this._max?u=this._max-h:h+u<this._min&&(u=this._min-h),this._snapClampSetValue(h+u)}c=b.clientY},y=()=>{this._setDraggingStyle(!1,"vertical"),this._callOnFinishChange(),window.removeEventListener("mousemove",p),window.removeEventListener("mouseup",y)},g=()=>{this._inputFocused=!0},m=()=>{this._inputFocused=!1,this.updateDisplay(),this._callOnFinishChange()};this.$input.addEventListener("input",t),this.$input.addEventListener("keydown",n),this.$input.addEventListener("wheel",s,{passive:!1}),this.$input.addEventListener("mousedown",f),this.$input.addEventListener("focus",g),this.$input.addEventListener("blur",m)}_initSlider(){this._hasSlider=!0,this.$slider=document.createElement("div"),this.$slider.classList.add("lil-slider"),this.$fill=document.createElement("div"),this.$fill.classList.add("lil-fill"),this.$slider.appendChild(this.$fill),this.$widget.insertBefore(this.$slider,this.$input),this.domElement.classList.add("lil-has-slider");let e=(m,b,S,x,E)=>(m-b)/(S-b)*(E-x)+x,t=m=>{let b=this.$slider.getBoundingClientRect(),S=e(m,b.left,b.right,this._min,this._max);this._snapClampSetValue(S)},i=m=>{this._setDraggingStyle(!0),t(m.clientX),window.addEventListener("mousemove",n),window.addEventListener("mouseup",s)},n=m=>{t(m.clientX)},s=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener("mousemove",n),window.removeEventListener("mouseup",s)},a=!1,o,l,c=m=>{m.preventDefault(),this._setDraggingStyle(!0),t(m.touches[0].clientX),a=!1},h=m=>{m.touches.length>1||(this._hasScrollBar?(o=m.touches[0].clientX,l=m.touches[0].clientY,a=!0):c(m),window.addEventListener("touchmove",u,{passive:!1}),window.addEventListener("touchend",d))},u=m=>{if(a){let b=m.touches[0].clientX-o,S=m.touches[0].clientY-l;Math.abs(b)>Math.abs(S)?c(m):(window.removeEventListener("touchmove",u),window.removeEventListener("touchend",d))}else m.preventDefault(),t(m.touches[0].clientX)},d=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener("touchmove",u),window.removeEventListener("touchend",d)},f=this._callOnFinishChange.bind(this),p=400,y,g=m=>{if(Math.abs(m.deltaX)<Math.abs(m.deltaY)&&this._hasScrollBar)return;m.preventDefault();let S=this._normalizeMouseWheel(m)*this._step;this._snapClampSetValue(this.getValue()+S),this.$input.value=this.getValue(),clearTimeout(y),y=setTimeout(f,p)};this.$slider.addEventListener("mousedown",i),this.$slider.addEventListener("touchstart",h,{passive:!1}),this.$slider.addEventListener("wheel",g,{passive:!1})}_setDraggingStyle(e,t="horizontal"){this.$slider&&this.$slider.classList.toggle("lil-active",e),document.body.classList.toggle("lil-dragging",e),document.body.classList.toggle(`lil-${t}`,e)}_getImplicitStep(){return this._hasMin&&this._hasMax?(this._max-this._min)/1e3:.1}_onUpdateMinMax(){!this._hasSlider&&this._hasMin&&this._hasMax&&(this._stepExplicit||this.step(this._getImplicitStep(),!1),this._initSlider(),this.updateDisplay())}_normalizeMouseWheel(e){let{deltaX:t,deltaY:i}=e;return Math.floor(e.deltaY)!==e.deltaY&&e.wheelDelta&&(t=0,i=-e.wheelDelta/120,i*=this._stepExplicit?1:10),t+-i}_arrowKeyMultiplier(e){let t=this._stepExplicit?1:10;return e.shiftKey?t*=10:e.altKey&&(t/=10),t}_snap(e){let t=0;return this._hasMin?t=this._min:this._hasMax&&(t=this._max),e-=t,e=Math.round(e/this._step)*this._step,e+=t,e=parseFloat(e.toPrecision(15)),e}_clamp(e){return e<this._min&&(e=this._min),e>this._max&&(e=this._max),e}_snapClampSetValue(e){this.setValue(this._clamp(this._snap(e)))}get _hasScrollBar(){let e=this.parent.root.$children;return e.scrollHeight>e.clientHeight}get _hasMin(){return this._min!==void 0}get _hasMax(){return this._max!==void 0}},$d=class extends Ps{constructor(e,t,i,n){super(e,t,i,"lil-option"),this.$select=document.createElement("select"),this.$select.setAttribute("aria-labelledby",this.$name.id),this.$display=document.createElement("div"),this.$display.classList.add("lil-display"),this.$select.addEventListener("change",()=>{this.setValue(this._values[this.$select.selectedIndex]),this._callOnFinishChange()}),this.$select.addEventListener("focus",()=>{this.$display.classList.add("lil-focus")}),this.$select.addEventListener("blur",()=>{this.$display.classList.remove("lil-focus")}),this.$widget.appendChild(this.$select),this.$widget.appendChild(this.$display),this.$disable=this.$select,this.options(n)}options(e){return this._values=Array.isArray(e)?e:Object.values(e),this._names=Array.isArray(e)?e:Object.keys(e),this.$select.replaceChildren(),this._names.forEach(t=>{let i=document.createElement("option");i.textContent=t,this.$select.appendChild(i)}),this.updateDisplay(),this}updateDisplay(){let e=this.getValue(),t=this._values.indexOf(e);return this.$select.selectedIndex=t,this.$display.textContent=t===-1?e:this._names[t],this}},Zd=class extends Ps{constructor(e,t,i){super(e,t,i,"lil-string"),this.$input=document.createElement("input"),this.$input.setAttribute("type","text"),this.$input.setAttribute("spellcheck","false"),this.$input.setAttribute("aria-labelledby",this.$name.id),this.$input.addEventListener("input",()=>{this.setValue(this.$input.value)}),this.$input.addEventListener("keydown",n=>{n.code==="Enter"&&this.$input.blur()}),this.$input.addEventListener("blur",()=>{this._callOnFinishChange()}),this.$widget.appendChild(this.$input),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.value=this.getValue(),this}},gS=`.lil-gui {
  font-family: var(--font-family);
  font-size: var(--font-size);
  line-height: 1;
  font-weight: normal;
  font-style: normal;
  text-align: left;
  color: var(--text-color);
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  --background-color: #1f1f1f;
  --text-color: #ebebeb;
  --title-background-color: #111111;
  --title-text-color: #ebebeb;
  --widget-color: #424242;
  --hover-color: #4f4f4f;
  --focus-color: #595959;
  --number-color: #2cc9ff;
  --string-color: #a2db3c;
  --font-size: 11px;
  --input-font-size: 11px;
  --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  --font-family-mono: Menlo, Monaco, Consolas, "Droid Sans Mono", monospace;
  --padding: 4px;
  --spacing: 4px;
  --widget-height: 20px;
  --title-height: calc(var(--widget-height) + var(--spacing) * 1.25);
  --name-width: 45%;
  --slider-knob-width: 2px;
  --slider-input-width: 27%;
  --color-input-width: 27%;
  --slider-input-min-width: 45px;
  --color-input-min-width: 45px;
  --folder-indent: 7px;
  --widget-padding: 0 0 0 3px;
  --widget-border-radius: 2px;
  --checkbox-size: calc(0.75 * var(--widget-height));
  --scrollbar-width: 5px;
}
.lil-gui, .lil-gui * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.lil-gui.lil-root {
  width: var(--width, 245px);
  display: flex;
  flex-direction: column;
  background: var(--background-color);
}
.lil-gui.lil-root > .lil-title {
  background: var(--title-background-color);
  color: var(--title-text-color);
}
.lil-gui.lil-root > .lil-children {
  overflow-x: hidden;
  overflow-y: auto;
}
.lil-gui.lil-root > .lil-children::-webkit-scrollbar {
  width: var(--scrollbar-width);
  height: var(--scrollbar-width);
  background: var(--background-color);
}
.lil-gui.lil-root > .lil-children::-webkit-scrollbar-thumb {
  border-radius: var(--scrollbar-width);
  background: var(--focus-color);
}
@media (pointer: coarse) {
  .lil-gui.lil-allow-touch-styles, .lil-gui.lil-allow-touch-styles .lil-gui {
    --widget-height: 28px;
    --padding: 6px;
    --spacing: 6px;
    --font-size: 13px;
    --input-font-size: 16px;
    --folder-indent: 10px;
    --scrollbar-width: 7px;
    --slider-input-min-width: 50px;
    --color-input-min-width: 65px;
  }
}
.lil-gui.lil-force-touch-styles, .lil-gui.lil-force-touch-styles .lil-gui {
  --widget-height: 28px;
  --padding: 6px;
  --spacing: 6px;
  --font-size: 13px;
  --input-font-size: 16px;
  --folder-indent: 10px;
  --scrollbar-width: 7px;
  --slider-input-min-width: 50px;
  --color-input-min-width: 65px;
}
.lil-gui.lil-auto-place, .lil-gui.autoPlace {
  max-height: 100%;
  position: fixed;
  top: 0;
  right: 15px;
  z-index: 1001;
}

.lil-controller {
  display: flex;
  align-items: center;
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
}
.lil-controller.lil-disabled {
  opacity: 0.5;
}
.lil-controller.lil-disabled, .lil-controller.lil-disabled * {
  pointer-events: none !important;
}
.lil-controller > .lil-name {
  min-width: var(--name-width);
  flex-shrink: 0;
  white-space: pre;
  padding-right: var(--spacing);
  line-height: var(--widget-height);
}
.lil-controller .lil-widget {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: var(--widget-height);
}
.lil-controller.lil-string input {
  color: var(--string-color);
}
.lil-controller.lil-boolean {
  cursor: pointer;
}
.lil-controller.lil-color .lil-display {
  width: 100%;
  height: var(--widget-height);
  border-radius: var(--widget-border-radius);
  position: relative;
}
@media (hover: hover) {
  .lil-controller.lil-color .lil-display:hover:before {
    content: " ";
    display: block;
    position: absolute;
    border-radius: var(--widget-border-radius);
    border: 1px solid #fff9;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
}
.lil-controller.lil-color input[type=color] {
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.lil-controller.lil-color input[type=text] {
  margin-left: var(--spacing);
  font-family: var(--font-family-mono);
  min-width: var(--color-input-min-width);
  width: var(--color-input-width);
  flex-shrink: 0;
}
.lil-controller.lil-option select {
  opacity: 0;
  position: absolute;
  width: 100%;
  max-width: 100%;
}
.lil-controller.lil-option .lil-display {
  position: relative;
  pointer-events: none;
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  line-height: var(--widget-height);
  max-width: 100%;
  overflow: hidden;
  word-break: break-all;
  padding-left: 0.55em;
  padding-right: 1.75em;
  background: var(--widget-color);
}
@media (hover: hover) {
  .lil-controller.lil-option .lil-display.lil-focus {
    background: var(--focus-color);
  }
}
.lil-controller.lil-option .lil-display.lil-active {
  background: var(--focus-color);
}
.lil-controller.lil-option .lil-display:after {
  font-family: "lil-gui";
  content: "\u2195";
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  padding-right: 0.375em;
}
.lil-controller.lil-option .lil-widget,
.lil-controller.lil-option select {
  cursor: pointer;
}
@media (hover: hover) {
  .lil-controller.lil-option .lil-widget:hover .lil-display {
    background: var(--hover-color);
  }
}
.lil-controller.lil-number input {
  color: var(--number-color);
}
.lil-controller.lil-number.lil-has-slider input {
  margin-left: var(--spacing);
  width: var(--slider-input-width);
  min-width: var(--slider-input-min-width);
  flex-shrink: 0;
}
.lil-controller.lil-number .lil-slider {
  width: 100%;
  height: var(--widget-height);
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
  padding-right: var(--slider-knob-width);
  overflow: hidden;
  cursor: ew-resize;
  touch-action: pan-y;
}
@media (hover: hover) {
  .lil-controller.lil-number .lil-slider:hover {
    background: var(--hover-color);
  }
}
.lil-controller.lil-number .lil-slider.lil-active {
  background: var(--focus-color);
}
.lil-controller.lil-number .lil-slider.lil-active .lil-fill {
  opacity: 0.95;
}
.lil-controller.lil-number .lil-fill {
  height: 100%;
  border-right: var(--slider-knob-width) solid var(--number-color);
  box-sizing: content-box;
}

.lil-dragging .lil-gui {
  --hover-color: var(--widget-color);
}
.lil-dragging * {
  cursor: ew-resize !important;
}
.lil-dragging.lil-vertical * {
  cursor: ns-resize !important;
}

.lil-gui .lil-title {
  height: var(--title-height);
  font-weight: 600;
  padding: 0 var(--padding);
  width: 100%;
  text-align: left;
  background: none;
  text-decoration-skip: objects;
}
.lil-gui .lil-title:before {
  font-family: "lil-gui";
  content: "\u25BE";
  padding-right: 2px;
  display: inline-block;
}
.lil-gui .lil-title:active {
  background: var(--title-background-color);
  opacity: 0.75;
}
@media (hover: hover) {
  body:not(.lil-dragging) .lil-gui .lil-title:hover {
    background: var(--title-background-color);
    opacity: 0.85;
  }
  .lil-gui .lil-title:focus {
    text-decoration: underline var(--focus-color);
  }
}
.lil-gui.lil-root > .lil-title:focus {
  text-decoration: none !important;
}
.lil-gui.lil-closed > .lil-title:before {
  content: "\u25B8";
}
.lil-gui.lil-closed > .lil-children {
  transform: translateY(-7px);
  opacity: 0;
}
.lil-gui.lil-closed:not(.lil-transition) > .lil-children {
  display: none;
}
.lil-gui.lil-transition > .lil-children {
  transition-duration: 300ms;
  transition-property: height, opacity, transform;
  transition-timing-function: cubic-bezier(0.2, 0.6, 0.35, 1);
  overflow: hidden;
  pointer-events: none;
}
.lil-gui .lil-children:empty:before {
  content: "Empty";
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
  display: block;
  height: var(--widget-height);
  font-style: italic;
  line-height: var(--widget-height);
  opacity: 0.5;
}
.lil-gui.lil-root > .lil-children > .lil-gui > .lil-title {
  border: 0 solid var(--widget-color);
  border-width: 1px 0;
  transition: border-color 300ms;
}
.lil-gui.lil-root > .lil-children > .lil-gui.lil-closed > .lil-title {
  border-bottom-color: transparent;
}
.lil-gui + .lil-controller {
  border-top: 1px solid var(--widget-color);
  margin-top: 0;
  padding-top: var(--spacing);
}
.lil-gui .lil-gui .lil-gui > .lil-title {
  border: none;
}
.lil-gui .lil-gui .lil-gui > .lil-children {
  border: none;
  margin-left: var(--folder-indent);
  border-left: 2px solid var(--widget-color);
}
.lil-gui .lil-gui .lil-controller {
  border: none;
}

.lil-gui label, .lil-gui input, .lil-gui button {
  -webkit-tap-highlight-color: transparent;
}
.lil-gui input {
  border: 0;
  outline: none;
  font-family: var(--font-family);
  font-size: var(--input-font-size);
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  background: var(--widget-color);
  color: var(--text-color);
  width: 100%;
}
@media (hover: hover) {
  .lil-gui input:hover {
    background: var(--hover-color);
  }
  .lil-gui input:active {
    background: var(--focus-color);
  }
}
.lil-gui input:disabled {
  opacity: 1;
}
.lil-gui input[type=text],
.lil-gui input[type=number] {
  padding: var(--widget-padding);
  -moz-appearance: textfield;
}
.lil-gui input[type=text]:focus,
.lil-gui input[type=number]:focus {
  background: var(--focus-color);
}
.lil-gui input[type=checkbox] {
  appearance: none;
  width: var(--checkbox-size);
  height: var(--checkbox-size);
  border-radius: var(--widget-border-radius);
  text-align: center;
  cursor: pointer;
}
.lil-gui input[type=checkbox]:checked:before {
  font-family: "lil-gui";
  content: "\u2713";
  font-size: var(--checkbox-size);
  line-height: var(--checkbox-size);
}
@media (hover: hover) {
  .lil-gui input[type=checkbox]:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui button {
  outline: none;
  cursor: pointer;
  font-family: var(--font-family);
  font-size: var(--font-size);
  color: var(--text-color);
  width: 100%;
  border: none;
}
.lil-gui .lil-controller button {
  height: var(--widget-height);
  text-transform: none;
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
}
@media (hover: hover) {
  .lil-gui .lil-controller button:hover {
    background: var(--hover-color);
  }
  .lil-gui .lil-controller button:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui .lil-controller button:active {
  background: var(--focus-color);
}

@font-face {
  font-family: "lil-gui";
  src: url("${new URL("../data/6ce4ec625ebf8ae51674.woff2",import.meta.url).href}") format("woff2");
}`;function vS(r){let e=document.createElement("style");e.innerHTML=r;let t=document.querySelector("head link[rel=stylesheet], head style");t?document.head.insertBefore(e,t):document.head.appendChild(e)}var f0=!1,Gh=class r{constructor({parent:e,autoPlace:t=e===void 0,container:i,width:n,title:s="Controls",closeFolders:a=!1,injectStyles:o=!0,touchStyles:l=!0}={}){if(this.parent=e,this.root=e?e.root:this,this.children=[],this.controllers=[],this.folders=[],this._closed=!1,this._hidden=!1,this.domElement=document.createElement("div"),this.domElement.classList.add("lil-gui"),this.$title=document.createElement("button"),this.$title.classList.add("lil-title"),this.$title.setAttribute("aria-expanded",!0),this.$title.addEventListener("click",()=>this.openAnimated(this._closed)),this.$title.addEventListener("touchstart",()=>{},{passive:!0}),this.$children=document.createElement("div"),this.$children.classList.add("lil-children"),this.domElement.appendChild(this.$title),this.domElement.appendChild(this.$children),this.title(s),this.parent){this.parent.children.push(this),this.parent.folders.push(this),this.parent.$children.appendChild(this.domElement);return}this.domElement.classList.add("lil-root"),l&&this.domElement.classList.add("lil-allow-touch-styles"),!f0&&o&&(vS(gS),f0=!0),i?i.appendChild(this.domElement):t&&(this.domElement.classList.add("lil-auto-place","autoPlace"),document.body.appendChild(this.domElement)),n&&this.domElement.style.setProperty("--width",n+"px"),this._closeFolders=a}add(e,t,i,n,s){if(Object(i)===i)return new $d(this,e,t,i);let a=e[t];switch(typeof a){case"number":return new Yd(this,e,t,i,n,s);case"boolean":return new Wd(this,e,t);case"string":return new Zd(this,e,t);case"function":return new Lo(this,e,t)}console.error(`gui.add failed
	property:`,t,`
	object:`,e,`
	value:`,a)}addColor(e,t,i=1){return new qd(this,e,t,i)}addFolder(e){let t=new r({parent:this,title:e});return this.root._closeFolders&&t.close(),t}load(e,t=!0){return e.controllers&&this.controllers.forEach(i=>{i instanceof Lo||i._name in e.controllers&&i.load(e.controllers[i._name])}),t&&e.folders&&this.folders.forEach(i=>{i._title in e.folders&&i.load(e.folders[i._title])}),this}save(e=!0){let t={controllers:{},folders:{}};return this.controllers.forEach(i=>{if(!(i instanceof Lo)){if(i._name in t.controllers)throw new Error(`Cannot save GUI with duplicate property "${i._name}"`);t.controllers[i._name]=i.save()}}),e&&this.folders.forEach(i=>{if(i._title in t.folders)throw new Error(`Cannot save GUI with duplicate folder "${i._title}"`);t.folders[i._title]=i.save()}),t}open(e=!0){return this._setClosed(!e),this.$title.setAttribute("aria-expanded",!this._closed),this.domElement.classList.toggle("lil-closed",this._closed),this}close(){return this.open(!1)}_setClosed(e){this._closed!==e&&(this._closed=e,this._callOnOpenClose(this))}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?"none":"",this}hide(){return this.show(!1)}openAnimated(e=!0){return this._setClosed(!e),this.$title.setAttribute("aria-expanded",!this._closed),requestAnimationFrame(()=>{let t=this.$children.clientHeight;this.$children.style.height=t+"px",this.domElement.classList.add("lil-transition");let i=s=>{s.target===this.$children&&(this.$children.style.height="",this.domElement.classList.remove("lil-transition"),this.$children.removeEventListener("transitionend",i))};this.$children.addEventListener("transitionend",i);let n=e?this.$children.scrollHeight:0;this.domElement.classList.toggle("lil-closed",!e),requestAnimationFrame(()=>{this.$children.style.height=n+"px"})}),this}title(e){return this._title=e,this.$title.textContent=e,this}reset(e=!0){return(e?this.controllersRecursive():this.controllers).forEach(i=>i.reset()),this}onChange(e){return this._onChange=e,this}_callOnChange(e){this.parent&&this.parent._callOnChange(e),this._onChange!==void 0&&this._onChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(e){this.parent&&this.parent._callOnFinishChange(e),this._onFinishChange!==void 0&&this._onFinishChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onOpenClose(e){return this._onOpenClose=e,this}_callOnOpenClose(e){this.parent&&this.parent._callOnOpenClose(e),this._onOpenClose!==void 0&&this._onOpenClose.call(this,e)}destroy(){this.parent&&(this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.folders.splice(this.parent.folders.indexOf(this),1)),this.domElement.parentElement&&this.domElement.parentElement.removeChild(this.domElement),Array.from(this.children).forEach(e=>e.destroy())}controllersRecursive(){let e=Array.from(this.controllers);return this.folders.forEach(t=>{e=e.concat(t.controllersRecursive())}),e}foldersRecursive(){let e=Array.from(this.folders);return this.folders.forEach(t=>{e=e.concat(t.foldersRecursive())}),e}};var p0="bending-sandbox.presets.v1",m0="bending-sandbox.lastPreset",Hh=class{constructor(){this.presets=this._read()}_read(){try{let e=localStorage.getItem(p0);return e?JSON.parse(e):{}}catch(e){return console.warn("[PresetManager] could not read presets",e),{}}}_write(){try{localStorage.setItem(p0,JSON.stringify(this.presets))}catch(e){console.warn("[PresetManager] could not persist presets",e)}}get names(){return Object.keys(this.presets).sort()}has(e){return Object.prototype.hasOwnProperty.call(this.presets,e)}save(e){return e?(this.presets[e]=yd(),this._write(),localStorage.setItem(m0,e),!0):!1}load(e){let t=this.presets[e];return t?(bo(t),localStorage.setItem(m0,e),!0):!1}duplicate(e){if(!this.has(e))return null;let t=`${e} copy`,i=2;for(;this.has(t);)t=`${e} copy ${i++}`;return this.presets[t]=structuredClone(this.presets[e]),this._write(),t}remove(e){return this.has(e)?(delete this.presets[e],this._write(),!0):!1}reset(){bo(structuredClone(fm))}exportJSON(e=null){let t=e&&this.has(e)?this.presets[e]:yd(),i=new Blob([JSON.stringify(t,null,2)],{type:"application/json"}),n=URL.createObjectURL(i),s=document.createElement("a");s.href=n,s.download=`${(e??"bending-settings").replace(/\s+/g,"-").toLowerCase()}.json`,s.click(),URL.revokeObjectURL(n)}exportAll(){let e=new Blob([JSON.stringify(this.presets,null,2)],{type:"application/json"}),t=URL.createObjectURL(e),i=document.createElement("a");i.href=t,i.download="bending-presets.json",i.click(),URL.revokeObjectURL(t)}importFromFile(){return new Promise(e=>{let t=document.createElement("input");t.type="file",t.accept="application/json,.json",t.onchange=async()=>{let i=t.files?.[0];if(!i)return e({imported:[],applied:!1});try{let n=JSON.parse(await i.text());if(n&&n.global&&n.fire)bo(n),e({imported:[],applied:!0});else{let s=[];for(let[a,o]of Object.entries(n))o&&typeof o=="object"&&(this.presets[a]=o,s.push(a));this._write(),e({imported:s,applied:!1})}}catch(n){console.error("[PresetManager] import failed",n),e({imported:[],applied:!1})}},t.click()})}get current(){return D}};var Wh=class r{constructor(e={}){this.hooks=e,this.presets=new Hh,this.gui=new Gh({title:"VFX Editor",width:320}),this.gui.domElement.style.setProperty("--title-height","30px"),this._presetState={name:"My preset",selected:this.presets.names[0]??""},this._buildPresets(),this._buildGlobal(),this._buildTrail();for(let t of bi)this._buildElement(t);this._buildEnvironment(),this._buildPost(),this._buildCamera(),this._buildCharacter(),this._buildWalk(),this.gui.folders.forEach(t=>t.close()),this.globalFolder.open()}static range(e,t,i,n,s,a,o){return e.add(t,i,n,s,a).name(o??i)}refresh(){this.gui.controllersRecursive().forEach(e=>e.updateDisplay())}toggle(){this._hidden=!this._hidden,this.gui.show(!this._hidden)}_buildPresets(){let e=this.gui.addFolder("Presets"),t=this._presetState,i=e.add(t,"selected",this.presets.names.length?this.presets.names:[""]).name("preset"),n=()=>{let s=this.presets.names;i=i.options(s.length?s:[""]).name("preset"),i.setValue(s.includes(t.selected)?t.selected:s[0]??"")};e.add(t,"name").name("name"),e.add({save:()=>{this.presets.save(t.name),t.selected=t.name,n(),this.hooks.onToast?.(`Saved preset "${t.name}"`)}},"save").name("Save preset"),e.add({load:()=>{this.presets.load(t.selected)&&(this.refresh(),this.hooks.onToast?.(`Loaded "${t.selected}"`))}},"load").name("Load preset"),e.add({duplicate:()=>{let s=this.presets.duplicate(t.selected);s&&(t.selected=s,n(),this.hooks.onToast?.(`Duplicated to "${s}"`))}},"duplicate").name("Duplicate"),e.add({remove:()=>{this.presets.remove(t.selected)&&(n(),this.hooks.onToast?.("Preset deleted"))}},"remove").name("Delete"),e.add({exportOne:()=>this.presets.exportJSON()},"exportOne").name("Export current (JSON)"),e.add({exportAll:()=>this.presets.exportAll()},"exportAll").name("Export all presets"),e.add({import:async()=>{let s=await this.presets.importFromFile();n(),this.refresh(),this.hooks.onToast?.(s.applied?"Settings imported":s.imported.length?`Imported ${s.imported.length} preset(s)`:"Nothing imported")}},"import").name("Import JSON\u2026"),e.add({reset:()=>{this.presets.reset(),this.refresh(),this.hooks.onToast?.("Reset to defaults")}},"reset").name("Reset to defaults"),this.presetFolder=e}_buildGlobal(){let e=this.gui.addFolder("Global"),t=D.global,i=r.range;i(e,t,"timeScale",.05,2,.01,"time scale"),i(e,t,"speed",.1,4,.01,"ability speed"),i(e,t,"lifetime",.1,4,.01,"lifetime"),i(e,t,"glow",0,5,.01,"glow intensity"),i(e,t,"shaderIntensity",0,2,.01,"shader intensity"),i(e,t,"opacity",0,2,.01,"opacity"),i(e,t,"noiseStrength",0,3,.01,"noise strength"),i(e,t,"noiseFrequency",.1,4,.01,"noise frequency"),i(e,t,"noiseSpeed",0,4,.01,"noise speed"),i(e,t,"turbulence",0,4,.01,"turbulence"),i(e,t,"randomness",0,2,.01,"randomness"),i(e,t,"distortion",0,3,.01,"distortion strength"),i(e,t,"fresnel",0,3,.01,"fresnel strength");let n=e.addFolder("Particles");i(n,t,"particleCount",0,3,.01,"count"),i(n,t,"particleLifetime",.1,3,.01,"lifetime"),i(n,t,"particleSpeed",.1,3,.01,"speed"),i(n,t,"particleSize",.1,3,.01,"size"),i(n,t,"emissionRate",0,3,.01,"emission rate");let s=e.addFolder("Lighting & impact");i(s,t,"lightIntensity",0,4,.01,"light intensity"),i(s,t,"lightRadius",.1,4,.01,"light radius"),i(s,t,"explosionIntensity",0,3,.01,"explosion intensity"),i(s,t,"cameraShake",0,3,.01,"camera shake"),i(s,t,"animationSpeed",0,3,.01,"animation speed"),this.globalFolder=e}_buildTrail(){let e=this.gui.addFolder("Cast trail"),t=D.trail,i=r.range;i(e,t,"width",.05,3,.01,"trail width"),i(e,t,"length",.05,1,.01,"trail length"),i(e,t,"opacity",0,2,.01,"trail opacity"),i(e,t,"glow",0,10,.01,"trail glow"),e.addColor(t,"colorInner").name("inner colour"),e.addColor(t,"colorOuter").name("outer colour"),i(e,t,"flowSpeed",0,6,.01,"flow speed"),i(e,t,"noiseStrength",0,2,.01,"noise strength"),i(e,t,"noiseFrequency",.1,8,.01,"noise frequency"),i(e,t,"dissolveSpeed",.1,6,.01,"dissolve speed"),i(e,t,"taper",0,1,.01,"taper"),i(e,t,"softness",.02,1,.01,"softness"),i(e,t,"sparkle",0,3,.01,"sparkle"),i(e,t,"height",.01,1,.01,"hover height");let n=e.addFolder("Drawing");i(n,D.input,"minPointDistance",.02,1,.01,"jitter filter"),i(n,D.input,"minPathLength",.2,8,.1,"min path length"),i(n,D.input,"smoothing",0,.95,.01,"smoothing"),i(n,D.input,"curveTension",0,1,.01,"curve tension"),i(n,D.input,"samplesPerUnit",.5,8,.1,"samples / unit")}_buildElement(e){let t=xo[e],i=this.gui.addFolder(`${t.glyph}  ${t.label}`),n=D[e],s=r.range;s(i,n,"speed",.5,40,.1,"speed"),s(i,n,"lifetime",.2,10,.1,"lifetime"),{fire:()=>{let l=i.addFolder("Flight");s(l,n,"flightHeight",0,8,.01,"cruise height"),s(l,n,"flightArc",0,5,.01,"arc");let c=i.addFolder("Flame shape");s(c,n,"flameWidth",.05,3,.01,"tube radius"),s(c,n,"headSize",1,5,.01,"fireball size"),s(c,n,"flameHeight",1,6,.01,"updraft stretch"),s(c,n,"streamLength",.5,20,.1,"stream length"),s(c,n,"wakeSpread",0,3,.01,"wake spread"),s(c,n,"wakeRise",0,3,.01,"wake rise"),s(c,n,"bulge",0,.8,.01,"silhouette lobes"),s(c,n,"bulgeScale",.1,2,.01,"lobe frequency"),s(c,n,"detachment",0,1.5,.01,"tail break-up"),s(c,n,"softness",.05,1,.01,"softness");let h=i.addFolder("Turbulence");s(h,n,"vortex",0,3,.01,"vortex roll-up"),s(h,n,"ringFrequency",0,3,.01,"vortices per metre"),s(h,n,"ringSpeed",0,6,.01,"vortex speed"),s(h,n,"flameCurl",0,5,.01,"swirl"),s(h,n,"flameTurbulence",0,6,.01,"turbulence"),s(h,n,"flameWarp",0,2,.01,"domain warp"),s(h,n,"tongueStretch",.15,2,.01,"tongue stretch"),s(h,n,"streamStretch",.15,2,.01,"streamwise stretch"),s(h,n,"lick",0,5,.01,"fringe shear"),s(h,n,"wisps",0,2,.01,"wisps"),s(h,n,"shred",0,3,.01,"fringe shred"),s(h,n,"flameSpeed",0,8,.01,"flow speed"),s(h,n,"buoyancy",0,6,.01,"buoyancy"),s(h,n,"flicker",0,2,.01,"flicker"),s(h,n,"noiseStrength",0,3,.01,"noise strength"),s(h,n,"noiseFrequency",.1,6,.01,"noise frequency"),s(h,n,"detailOctaves",2,5,1,"detail octaves");let u=i.addFolder("Temperature & radiance");s(u,n,"tempCore",1500,6e3,10,"core temp (K)"),s(u,n,"tempEdge",800,3e3,10,"edge temp (K)"),s(u,n,"emissionCurve",1,8,.05,"radiance curve"),s(u,n,"heatFocus",.4,4,.01,"heat focus"),s(u,n,"heatFalloff",.2,4,.01,"heat falloff"),s(u,n,"heatFollow",0,1,.01,"heat follows noise"),s(u,n,"tailHeat",0,1.5,.01,"wake temperature"),s(u,n,"scatter",0,4,.01,"firelight scatter"),s(u,n,"scatterFalloff",.2,8,.05,"scatter falloff"),s(u,n,"glow",0,10,.01,"glow");let d=i.addFolder("Volume rendering");s(d,n,"volumeDensity",0,4,.01,"density"),s(d,n,"soot",0,6,.01,"soot absorption"),s(d,n,"coreClarity",.02,1,.01,"core clarity"),s(d,n,"opacity",0,2,.01,"opacity"),s(d,n,"volumeSteps",6,72,1,"raymarch steps");let f=i.addFolder("Fire gradient");s(f,n,"paletteBlend",0,1,.01,"palette vs physics"),f.addColor(n,"colorCore").name("core"),f.addColor(n,"colorMid").name("mid"),f.addColor(n,"colorEdge").name("edge"),f.addColor(n,"colorSmoke").name("smoke");let p=i.addFolder("Embers & smoke");s(p,n,"emberRate",0,400,1,"ember rate"),s(p,n,"emberCount",0,3,.01,"ember count"),s(p,n,"emberSize",.01,.6,.005,"ember size"),s(p,n,"emberSpeed",0,10,.05,"ember speed"),s(p,n,"emberLifetime",.1,5,.05,"ember lifetime"),s(p,n,"sparkRate",0,200,1,"spark rate"),s(p,n,"sparkSpeed",0,20,.1,"spark speed"),s(p,n,"smokeDensity",0,2,.01,"smoke density"),s(p,n,"smokeSpeed",0,5,.01,"smoke speed"),s(p,n,"smokeSize",.1,5,.01,"smoke size"),s(p,n,"smokeLifetime",.2,8,.05,"smoke lifetime");let y=i.addFolder("Heat & explosion");s(y,n,"heatDistortion",0,4,.01,"heat distortion"),s(y,n,"distortionRadius",.2,6,.05,"distortion radius"),s(y,n,"explosionSize",.2,10,.05,"explosion size"),s(y,n,"explosionBrightness",0,8,.05,"explosion brightness"),s(y,n,"explosionShake",0,3,.01,"explosion shake"),s(y,n,"explosionFlash",0,2,.01,"screen flash")},water:()=>{let l=i.addFolder("Flight");s(l,n,"height",0,4,.01,"cruise height"),s(l,n,"surge",0,2,.01,"surge amplitude"),s(l,n,"surgeLength",0,6,.01,"surges along body"),s(l,n,"surgeSpeed",0,10,.01,"surge speed"),s(l,n,"wakeSag",0,3,.01,"wake sag");let c=i.addFolder("Water body");s(c,n,"radius",.05,3,.01,"tube radius"),s(c,n,"headSize",1,5,.01,"crest size"),s(c,n,"crest",1,4,.01,"crest stretch"),s(c,n,"streamLength",.5,24,.1,"body length"),s(c,n,"waveAmplitude",0,1.5,.01,"wave amplitude"),s(c,n,"waveFrequency",.1,8,.01,"wave frequency"),s(c,n,"chop",0,3,.01,"chop"),s(c,n,"flowSpeed",0,6,.01,"flow speed"),s(c,n,"noiseFrequency",.1,6,.01,"noise frequency"),s(c,n,"swirl",0,4,.01,"swirl"),s(c,n,"detail",0,2,.01,"ripple detail"),s(c,n,"streamStretch",.2,10,.05,"streamwise stretch"),s(c,n,"crestSharpness",0,2,.01,"crest creases"),s(c,n,"volumeSteps",8,64,1,"raymarch steps");let h=i.addFolder("Surface");s(h,n,"transparency",0,1.5,.01,"transparency"),s(h,n,"depthDensity",0,4,.01,"depth density"),s(h,n,"refraction",0,4,.01,"refraction strength"),s(h,n,"fresnel",0,5,.01,"fresnel"),s(h,n,"envIntensity",0,4,.01,"reflection"),s(h,n,"skyReflection",0,3,.01,"sky reflection"),s(h,n,"specular",0,6,.01,"sun glint"),s(h,n,"translucency",0,4,.01,"translucency"),s(h,n,"foam",0,5,.01,"foam amount"),s(h,n,"foamSharpness",.2,6,.01,"foam sharpness"),s(h,n,"shred",0,1.5,.01,"edge break-up"),s(h,n,"shredDepth",.02,2,.01,"break-up depth"),s(h,n,"glow",0,6,.01,"glow"),s(h,n,"opacity",0,2,.01,"opacity"),h.addColor(n,"colorDeep").name("deep"),h.addColor(n,"colorShallow").name("shallow"),h.addColor(n,"colorFoam").name("foam");let u=i.addFolder("Spray, foam & mist");s(u,n,"dropletRate",0,800,1,"droplet count/s"),s(u,n,"dropletSize",.005,.5,.005,"droplet size"),s(u,n,"dropletSpeed",0,10,.05,"droplet speed"),s(u,n,"dropletLifetime",.1,5,.05,"droplet lifetime"),s(u,n,"sprayRate",0,600,1,"spray count/s"),s(u,n,"spraySpeed",0,20,.1,"spray speed"),s(u,n,"foamRate",0,200,1,"foam count/s"),s(u,n,"foamSize",.05,3,.01,"foam size"),s(u,n,"foamLifetime",.1,6,.05,"foam lifetime"),s(u,n,"mistDensity",0,2,.01,"mist density"),s(u,n,"mistSize",.1,5,.01,"mist size"),s(u,n,"mistLifetime",.2,6,.05,"mist lifetime"),s(u,n,"wakeRate",0,30,.5,"wake ripples/s");let d=i.addFolder("Splash");s(d,n,"splashSize",.2,12,.05,"splash size"),s(d,n,"splashIntensity",0,5,.01,"splash intensity"),s(d,n,"crownJets",0,40,1,"crown jets"),s(d,n,"foamSpread",0,20,.1,"foam spread"),s(d,n,"foamLingering",.5,12,.1,"foam lifetime"),s(d,n,"rippleSize",.5,20,.1,"ripple size"),s(d,n,"rippleSpeed",.1,4,.01,"ripple speed"),s(d,n,"explosionShake",0,3,.01,"shake"),s(d,n,"explosionFlash",0,2,.01,"screen flash")},earth:()=>{let l=i.addFolder("Crust");s(l,n,"crustWidth",.5,10,.05,"crust width"),s(l,n,"crustDensity",.2,3,.01,"plate density"),s(l,n,"plateSize",.2,3,.01,"plate size"),s(l,n,"plateThickness",.02,1,.01,"plate thickness"),s(l,n,"paintTime",.03,1.5,.01,"paint time");let c=i.addFolder("Fracture");s(c,n,"crackDelay",.02,3,.01,"crack delay"),s(c,n,"crackSharpness",.05,1.5,.01,"crack snap"),s(c,n,"plateTilt",0,1.6,.01,"plate tilt"),s(c,n,"plateLift",0,1.5,.01,"plate lift"),s(c,n,"plateSpread",0,1.5,.01,"plate spread");let h=i.addFolder("Rocks");s(h,n,"rockCount",.1,3,.01,"rock count"),s(h,n,"rockSpacing",.2,4,.01,"rock spacing"),s(h,n,"rockSize",.1,3,.01,"rock size"),s(h,n,"rockRandomness",0,2,.01,"boulder randomness"),s(h,n,"riseHeight",.1,4,.01,"rise height"),s(h,n,"riseSpeed",.5,14,.05,"rise speed"),s(h,n,"sinkDelay",0,4,.01,"sink delay"),s(h,n,"tumble",0,4,.01,"tumble"),h.addColor(n,"colorRock").name("rock"),h.addColor(n,"colorRockDark").name("rock dark"),h.addColor(n,"colorMoss").name("moss");let u=i.addFolder("Ground damage");s(u,n,"crackWidth",0,2,.01,"crack width"),s(u,n,"crackDepth",0,3,.01,"crack depth"),s(u,n,"groundDisplacement",0,2,.01,"ground displacement"),s(u,n,"glow",0,4,.01,"crack glow");let d=i.addFolder("Dust & debris");s(d,n,"dustAmount",0,3,.01,"dust amount"),s(d,n,"dustLifetime",.2,6,.05,"dust lifetime"),s(d,n,"dustSize",.1,5,.01,"dust size"),s(d,n,"debrisRate",0,300,1,"debris rate"),s(d,n,"debrisVelocity",0,20,.1,"debris velocity"),s(d,n,"debrisSize",.01,.6,.005,"debris size"),s(d,n,"debrisLifetime",.1,5,.05,"debris lifetime"),s(d,n,"pebbleRate",0,200,1,"pebble rate");let f=i.addFolder("Tower");s(f,n,"towerHeight",.5,20,.05,"tower height"),s(f,n,"towerWidth",.1,5,.01,"tower width"),s(f,n,"towerRiseTime",.1,4,.01,"rise time"),s(f,n,"towerHold",0,8,.05,"hold time"),s(f,n,"towerRocks",0,60,1,"base rocks"),s(f,n,"towerRockRadius",.2,8,.05,"base rock radius"),s(f,n,"shakeIntensity",0,4,.01,"shake intensity"),s(f,n,"shakeDuration",.1,4,.01,"shake duration"),s(f,n,"explosionFlash",0,2,.01,"screen flash")},wind:()=>{let l=i.addFolder("Spiral");s(l,n,"ribbonCount",1,8,1,"sheet count"),s(l,n,"ribbonWidth",.05,6,.01,"sheet width"),s(l,n,"ribbonOpacity",0,2,.01,"ribbon opacity"),s(l,n,"ribbonLength",1,24,.1,"ribbon length"),s(l,n,"spiralRadius",.05,4,.01,"spiral radius"),s(l,n,"sheetTwist",0,3.14,.01,"sheet roll"),s(l,n,"rotationSpeed",0,20,.05,"rotation speed"),s(l,n,"vortexStrength",0,5,.01,"vortex strength"),s(l,n,"swirlSpeed",0,8,.01,"swirl speed"),s(l,n,"filamentCount",1,64,1,"hairlines/sheet"),s(l,n,"filamentSharpness",0,1,.01,"hairline sharpness"),s(l,n,"turbulence",0,3,.01,"turbulence"),s(l,n,"haze",0,2,.01,"vapour haze"),s(l,n,"opacity",0,2,.01,"opacity"),s(l,n,"glow",0,5,.01,"glow"),s(l,n,"fresnel",0,5,.01,"fresnel"),s(l,n,"distortion",0,4,.01,"distortion"),s(l,n,"noiseStrength",0,3,.01,"noise strength"),s(l,n,"noiseFrequency",.1,6,.01,"noise frequency"),l.addColor(n,"colorInner").name("inner colour"),l.addColor(n,"colorOuter").name("outer colour");let c=i.addFolder("Leaves & dust");s(c,n,"leafCount",0,200,1,"leaf count/s"),s(c,n,"leafSize",.02,.8,.005,"leaf size"),s(c,n,"leafSpin",0,12,.05,"leaf spin"),s(c,n,"leafLifetime",.2,6,.05,"leaf lifetime"),s(c,n,"dustAmount",0,3,.01,"dust amount"),s(c,n,"dustSize",.05,3,.01,"dust size"),s(c,n,"dustRate",0,400,1,"dust rate");let h=i.addFolder("Tornado");s(h,n,"tornadoHeight",1,20,.1,"tornado height"),s(h,n,"tornadoRadius",.2,8,.05,"tornado radius"),s(h,n,"tornadoDuration",.2,6,.05,"tornado duration"),s(h,n,"tornadoNeck",.04,.8,.01,"funnel neck"),s(h,n,"tornadoShells",1,4,1,"funnel shells"),s(h,n,"tornadoRoughness",0,.5,.01,"funnel roughness"),s(h,n,"tornadoLean",0,1.5,.01,"funnel lean"),s(h,n,"burstIntensity",0,5,.01,"burst intensity"),s(h,n,"explosionShake",0,3,.01,"shake"),s(h,n,"explosionFlash",0,2,.01,"screen flash")}}[e]?.();let o=i.addFolder("Dynamic light");r.range(o,n,"lightIntensity",0,80,.1,"light intensity"),r.range(o,n,"lightRadius",.5,40,.1,"light radius"),o.addColor(n,"lightColor").name("light colour")}_buildEnvironment(){let e=this.gui.addFolder("Environment"),t=D.environment,i=r.range;i(e,t,"sunIntensity",0,8,.01,"key intensity"),e.addColor(t,"sunColor").name("key colour"),i(e,t,"sunAzimuth",0,Math.PI*2,.01,"key azimuth"),i(e,t,"sunElevation",.05,1.5,.01,"key elevation"),i(e,t,"ambientIntensity",0,3,.01,"ambient"),e.addColor(t,"ambientColor").name("ambient colour"),i(e,t,"hemiIntensity",0,3,.01,"hemisphere"),i(e,t,"envIntensity",0,3,.01,"env (IBL)"),i(e,t,"shadowRadius",0,8,.05,"shadow softness"),i(e,t,"shadowBias",-.01,.001,1e-4,"shadow bias"),i(e,t,"contactShadow",0,1.5,.01,"contact shadow");let n=e.addFolder("Rim light");i(n,t,"rimIntensity",0,4,.01,"rim intensity"),n.addColor(t,"rimColor").name("rim colour"),i(n,t,"rimAzimuth",0,Math.PI*2,.01,"rim azimuth"),i(n,t,"rimElevation",.05,1.5,.01,"rim elevation"),n.addColor(t,"hemiSkyColor").name("hemi sky"),n.addColor(t,"hemiGroundColor").name("hemi bounce");let s=e.addFolder("Backdrop, fog & dust");s.addColor(t,"backgroundColor").name("backdrop"),s.addColor(t,"fogColor").name("fog colour"),i(s,t,"fogNear",1,120,1,"fog near"),i(s,t,"fogFar",10,400,1,"fog far"),i(s,t,"dustAmount",0,3,.01,"floating dust");let a=e.addFolder("Stage floor");a.addColor(t,"floorColor").name("floor colour"),a.addColor(t,"floorTint").name("floor tint"),i(a,t,"floorRoughness",.05,1,.01,"roughness"),i(a,t,"floorSheen",0,1,.01,"sheen"),i(a,t,"floorPool",0,1,.01,"light pool")}_buildPost(){let e=this.gui.addFolder("Post processing"),t=D.post,i=r.range;e.add(t,"enabled").name("enabled"),i(e,t,"exposure",.1,3,.01,"exposure"),i(e,t,"bloomStrength",0,3,.01,"bloom intensity"),i(e,t,"bloomRadius",0,1.5,.01,"bloom radius"),i(e,t,"bloomThreshold",0,2,.01,"bloom threshold"),i(e,t,"contrast",.5,2,.01,"contrast"),i(e,t,"saturation",0,2.5,.01,"saturation"),i(e,t,"temperature",-.5,.5,.01,"temperature"),i(e,t,"lift",-.2,.2,.005,"lift"),i(e,t,"gain",.5,2,.01,"gain"),i(e,t,"vignette",0,1.5,.01,"vignette"),i(e,t,"chromaticAberration",0,3,.01,"chromatic aberration"),i(e,t,"grain",0,.2,.001,"film grain"),i(e,t,"flashStrength",0,2,.01,"impact flash")}_buildCamera(){let e=this.gui.addFolder("Camera"),t=D.camera,i=r.range;i(e,t,"distance",1,40,.1,"distance").listen(),i(e,t,"minDistance",1,20,.1,"min distance"),i(e,t,"maxDistance",4,40,.1,"max distance"),i(e,t,"zoomSpeed",.1,3,.01,"zoom speed"),i(e,t,"fov",20,90,.5,"field of view"),i(e,t,"targetHeight",0,4,.01,"target height"),i(e,t,"minPolar",.05,1.5,.01,"min pitch"),i(e,t,"maxPolar",.2,1.55,.01,"max pitch"),i(e,t,"damping",.001,.5,.001,"follow damping"),i(e,t,"autoFrame",0,1,.01,"auto framing"),e.add({clear:()=>this.hooks.onClear?.()},"clear").name("Clear effects (C)")}_buildCharacter(){let e=this.gui.addFolder("Character"),t=D.character,i=r.range;e.add(t,"pose",["idle","sitting"]).name("pose (T)"),i(e,t,"blendTime",.05,3,.01,"blend time"),i(e,D.global,"animationSpeed",.1,3,.01,"idle speed"),i(e,t,"breathing",0,3,.01,"breathing"),i(e,t,"breathRate",.05,1,.01,"breaths / sec"),i(e,t,"legSpread",.6,1.4,.01,"leg spread"),i(e,t,"torsoLean",-20,20,.5,"torso lean"),i(e,t,"seatClearance",0,.08,.002,"seat clearance"),i(e,t,"handHeight",0,.25,.005,"hand height"),e.add(t,"handsOnKnees").name("hands on knees")}_buildWalk(){let e=this.gui.addFolder("\u25CE  Walk mode"),t=D.walk,i=r.range;e.add(D,"mode",An).name("mode (M)");let n=e.addFolder("Leap");i(n,t,"jumpSpeed",1,20,.1,"leap speed"),i(n,t,"jumpHeight",0,6,.05,"leap height"),i(n,t,"jumpMin",.1,2,.05,"min duration"),i(n,t,"jumpMax",.2,3,.05,"max duration"),i(n,t,"tuck",0,1,.01,"fold at"),i(n,t,"poseBlend",.05,2,.01,"pose blend"),i(n,t,"landShake",0,3,.01,"landing shake");let s=e.addFolder("Ride");i(s,t,"speed",.5,16,.1,"ride speed"),i(s,t,"accel",.01,3,.01,"spin-up time"),i(s,t,"brake",.05,3,.01,"braking time"),i(s,t,"dismountTime",.1,2,.01,"dismount time"),i(s,t,"hover",0,.5,.005,"ground clearance"),i(s,t,"seatSink",0,1,.01,"seat sink"),i(s,t,"bob",0,.3,.005,"bounce"),i(s,t,"bobRate",.2,8,.05,"bounces / sec"),i(s,t,"lean",0,60,.5,"bank angle"),i(s,t,"leanRate",.2,6,.05,"full-bank turn rate"),i(s,t,"leanDamping",5e-5,.2,5e-5,"bank follow"),i(s,t,"turnDamping",1e-6,.01,1e-6,"turn follow"),s.add(t,"returnHome").name("leap home after");let a=e.addFolder("Air ball");i(a,t,"radius",.1,1.5,.01,"radius"),i(a,t,"squash",0,.6,.01,"squash"),i(a,t,"spin",0,8,.01,"swirl speed"),i(a,t,"bands",2,20,1,"streamlines"),i(a,t,"twist",0,8,.01,"pole-to-pole twist"),i(a,t,"filamentSharp",0,1,.01,"strand sharpness"),i(a,t,"turbulence",0,3,.01,"turbulence"),i(a,t,"haze",0,2,.01,"vapour haze"),i(a,t,"wobble",0,.5,.01,"silhouette wobble"),i(a,t,"fresnel",0,5,.01,"fresnel"),i(a,t,"opacity",0,2,.01,"opacity"),i(a,t,"glow",0,5,.01,"glow"),a.addColor(t,"colorInner").name("inner colour"),a.addColor(t,"colorOuter").name("outer colour");let o=e.addFolder("Dust & light");i(o,t,"dustRate",0,600,1,"dust rate"),i(o,t,"dustSize",.05,3,.01,"dust size"),i(o,t,"dustLifetime",.1,4,.05,"dust lifetime"),i(o,t,"lightIntensity",0,40,.1,"light intensity"),i(o,t,"lightRadius",.5,30,.1,"light radius"),o.addColor(t,"lightColor").name("light colour"),this.walkFolder=e}dispose(){this.gui.destroy()}};var yS="./hdri/spruit_sunrise.hdr",Xh=class{constructor(e){this.canvas=e,this.time=new kc,this.elapsed=0,this.paused=!1,this._raf=0,this.renderer=new Oc(e),this.rig=new Gc(e),this.camera=this.rig.camera,this.environment=new Wc(this.renderer,this.camera),this.scene=this.environment.scene,this.ground=new Xc(this.environment),this.dust=new Yc,this.contactShadows=new $c(this.renderer,{size:2.6,height:2.4,blur:2}),this.scene.add(this.ground.mesh,this.dust.points,this.contactShadows.group),this.dust.setPixelRatio(this.renderer.gl.getPixelRatio()),this.particles=new lh(this.scene),this.lights=new yh(this.scene),this.decals=new hh(this.scene),this.bursts=new ch(this.scene),this.shake=new _h(this.rig),this.flash=new xh,this.abilities=new Fh({scene:this.scene,camera:this.camera,environment:this.environment,particles:this.particles,lights:this.lights,decals:this.decals,bursts:this.bursts,shake:this.shake,flash:this.flash}),this.character=new rh(this.environment),this.scene.add(this.character.root),this.walk=new dh(this.character,{scene:this.scene,particles:this.particles,lights:this.lights,decals:this.decals,bursts:this.bursts,shake:this.shake}),this.input=new fh(e),this.pathDrawer=new vh(this.camera),this.scene.add(this.pathDrawer.object3D),this.post=new Bh(this.renderer,this.scene,this.camera),this.loading=new oa,this.hud=new Vh(document.getElementById("hud")),this.editor=new Wh({onClear:()=>this.clearEffects(),onToast:t=>this.hud.showToast(t)}),this._bindEvents(),this._mode=null,this.setMode(D.mode),this.selectElement(bi[0]),this._focusPoint=new T}_bindEvents(){this.renderer.onResize((e,t,i)=>{this.rig.resize(e,t),this.post.setSize(e,t,i),this.dust.setPixelRatio(i)}),this.input.on("draw:start",e=>this.pathDrawer.begin(e)),this.input.on("draw:move",e=>this.pathDrawer.move(e)),this.input.on("draw:end",()=>this.pathDrawer.end()),this.input.on("element",e=>this.selectElement(bi[e])),this.input.on("action",e=>this._handleAction(e)),this.pathDrawer.on("cast",e=>{D.mode==="walk"?this.walk.begin(e)||this.hud.showToast("Path too short to ride"):this.abilities.cast(e)}),this.hud.onSelect=e=>this.selectElement(e),this.hud.onMode=e=>this.setMode(e)}_handleAction(e){let t=bi.indexOf(this.abilities.selected);switch(e){case"nextElement":this.selectElement(bi[(t+1)%bi.length]);break;case"prevElement":this.selectElement(bi[(t-1+bi.length)%bi.length]);break;case"toggleHelp":this.hud.toggleHelp();break;case"toggleEditor":this.editor.toggle();break;case"clear":this.clearEffects(),this.hud.showToast("Effects cleared");break;case"togglePause":this.paused=!this.paused,this.hud.showToast(this.paused?"Paused":"Resumed");break;case"togglePose":{let i=this.character.togglePose();this.editor.refresh(),this.hud.showToast(i==="sitting"?"Meditation pose":"Standing idle");break}case"toggleMode":this.setMode(An[(An.indexOf(D.mode)+1)%An.length]);break;default:break}}selectElement(e){e&&(this.abilities.select(e),this.hud.setElement(e))}setMode(e){let t=An.includes(e)?e:An[0],i=this._mode!==t;this._mode=t,D.mode=t,t!=="walk"&&this.walk.cancel(),this.hud.setMode(t),i&&this.hud.showToast(`${qr[t].hint} \u2014 ${qr[t].blurb}`),this.editor.refresh()}clearEffects(){this.walk.cancel(),this.abilities.clear(),this.particles.reset(),this.decals.clear(),this.bursts.clear(),this.lights.reset(),this.shake.reset(),this.flash.reset(),this.pathDrawer.trail.hide()}async load(){let e=new th;this.loading.setProgress(.05,"Loading environment\u2026");let t=await e.loadHDR(yS);await this.environment.loadEnvironment(t),Xe.uEnvMap.value=this.environment.equirect,this.loading.setProgress(.5,"Loading character\u2026"),await this.character.load(e),this.loading.setProgress(.85,"Compiling shaders\u2026"),await this.renderer.gl.compileAsync(this.scene,this.camera),this.loading.setProgress(1,"Ready"),this.loading.hide(),this.start()}start(){this.time.reset();let e=()=>{this._raf=requestAnimationFrame(e),this.frame()};this._raf=requestAnimationFrame(e)}stop(){cancelAnimationFrame(this._raf)}frame(){let e=this.renderer.gl;e.info.reset();let t=this.time.tick(),i=this.paused?0:t*D.global.timeScale;this.elapsed+=i,Xe.uTime.value=this.elapsed,Xe.uDelta.value=i,Xe.uShaderIntensity.value=D.global.shaderIntensity,Xe.uGlobalGlow.value=D.global.glow,Xe.uCameraNear.value=this.camera.near,Xe.uCameraFar.value=this.camera.far,this.renderer.syncSettings(),D.mode!==this._mode&&this.setMode(D.mode),this.environment.setFocus(this.character.position.x,this.character.position.z),this.environment.update(),this.walk.update(i),this.character.update(i),this.ground.update(this.elapsed),this.dust.update(this.elapsed,this.character.position),this.pathDrawer.update(t),this.abilities.update(i),this.particles.flush(),this.decals.update(i),this.bursts.update(i),this.lights.update(i);let n=this.abilities.focus;n&&this.rig.lookAt(n.position,je.clamp(1-n.u*.4,0,1)),this.rig.setAnchor(this.character.position.x,0,this.character.position.z),this.shake.update(t),this.flash.update(t),this.rig.update(t),this.contactShadows.setPosition(this.character.position.x,this.character.position.z),this.contactShadows.render(this.scene),e.shadowMap.needsUpdate=!0,this.post.sync(this.elapsed,this.flash),this.post.render(),this.hud.update(t,()=>({particles:this.particles.countLive(this.elapsed),calls:e.info.render.calls,abilities:this.abilities.active.length}))}dispose(){this.stop(),this.input.dispose(),this.pathDrawer.dispose(),this.abilities.dispose(),this.particles.dispose(),this.decals.dispose(),this.bursts.dispose(),this.lights.dispose(),this.walk.dispose(),this.character.dispose(),this.ground.dispose(),this.dust.dispose(),this.contactShadows.dispose(),this.post.dispose(),this.environment.dispose(),this.editor.dispose(),this.rig.dispose(),this.renderer.dispose()}};var _S=document.getElementById("viewport");async function xS(){try{let r=new Xh(_S);r.start=()=>r.time.reset(),await r.load(),r.dungeonOutput=dm(r),window.app=r,r.stop(),window.__stageReady=!0}catch(r){window.__stageError=String(r?.stack||r),console.error("[boot] failed to start",r),new oa().fail(r?.message?`Failed to start: ${r.message}`:"Failed to start \u2014 see the console.")}}xS();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

three/examples/jsm/libs/fflate.module.js:
  (*!
  fflate - fast JavaScript compression/decompression
  <https://101arrowz.github.io/fflate>
  Licensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE
  version 0.8.2
  *)

lil-gui/dist/lil-gui.esm.js:
  (**
   * lil-gui
   * https://lil-gui.georgealways.com
   * @version 0.21.0
   * @author George Michael Brower
   * @license MIT
   *)
*/
