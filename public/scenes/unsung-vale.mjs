var Nh=0,jl=1,Fh=2;var Mr=1,Uh=2,Ls=3,Pn=0,ui=1,At=2,Zi=0,Ds=1,Ql=2,ec=3,tc=4,Ns=5;var Bi=100,Oh=101,zh=102,Bh=103,Hh=104,kh=200,In=201,Gh=202,Vh=203,ic=204,nc=205,Wh=206,qh=207,Xh=208,Yh=209,$h=210,Zh=211,Kh=212,Jh=213,jh=214,xo=0,_o=1,yo=2,Ms=3,Mo=4,So=5,bo=6,wo=7,sc=0,Qh=1,eu=2,Pi=0,rc=1,oc=2,ac=3,lc=4,cc=5,hc=6,uc=7;var fc=300,jn=301,Fs=302,Yo=303,$o=304,si=1e3,pi=1001,Eo=1002,at=1003,tu=1004;var Sr=1005;var $e=1006,Zo=1007;var bt=1008;var Qe=1009,dc=1010,pc=1011,Us=1012,Ko=1013,Hi=1014,Pt=1015,ai=1016,Jo=1017,jo=1018,Qn=1020,mc=35902,gc=35899,vc=1021,xc=1022,It=1023,ln=1026,un=1027,vi=1028,Qo=1029,fi=1030,ea=1031;var ta=1033,br=33776,wr=33777,Er=33778,Tr=33779,ia=35840,na=35841,sa=35842,ra=35843,oa=36196,aa=37492,la=37496,ca=37488,ha=37489,Ar=37490,ua=37491,fa=37808,da=37809,pa=37810,ma=37811,ga=37812,va=37813,xa=37814,_a=37815,ya=37816,Ma=37817,Sa=37818,ba=37819,wa=37820,Ea=37821,Ta=36492,Aa=36494,Ra=36495,Ca=36283,Pa=36284,Rr=36285,Ia=36286;var rr=2300,To=2301,go=2302,ql=2303,Xl=2400,Yl=2401,$l=2402;var iu=3200;var _c=0,nu=1,Qt="",Vt="srgb",Xn="srgb-linear",or="linear",ct="srgb";var vo=7680;var su=519,ru=512,ou=513,au=514,Cr=515,lu=516,cu=517,Pr=518,yc=519,hu=35044,Ln=35048;var Ir="300 es",Ri=2e3,Ss=2001;function Wf(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function qf(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function ar(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function uu(){let n=ar("canvas");return n.style.display="block",n}var ah={},bs=null;function Mc(...n){let e="THREE."+n.shift();bs?bs("log",e,...n):console.log(e,...n)}function fu(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Le(...n){n=fu(n);let e="THREE."+n.shift();if(bs)bs("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Ue(...n){n=fu(n);let e="THREE."+n.shift();if(bs)bs("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function ir(...n){let e=n.join(" ");e in ah||(ah[e]=!0,Le(...n))}function du(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var pu={[xo]:xo,[yo]:bo,[Mo]:Mo,[Ms]:So,[_o]:_o,[bo]:yo,[wo]:wo,[So]:Ms},Xi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},ii=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],lh=1234567,nr=Math.PI/180,ws=180/Math.PI;function Os(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ii[n&255]+ii[n>>8&255]+ii[n>>16&255]+ii[n>>24&255]+"-"+ii[e&255]+ii[e>>8&255]+"-"+ii[e>>16&15|64]+ii[e>>24&255]+"-"+ii[t&63|128]+ii[t>>8&255]+"-"+ii[t>>16&255]+ii[t>>24&255]+ii[i&255]+ii[i>>8&255]+ii[i>>16&255]+ii[i>>24&255]).toLowerCase()}function je(n,e,t){return Math.max(e,Math.min(t,n))}function Sc(n,e){return(n%e+e)%e}function Xf(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Yf(n,e,t){return n!==e?(t-n)/(e-n):0}function sr(n,e,t){return(1-t)*n+t*e}function $f(n,e,t,i){return sr(n,e,1-Math.exp(-t*i))}function Zf(n,e=1){return e-Math.abs(Sc(n,e*2)-e)}function Kf(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function Jf(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function jf(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Qf(n,e){return n+Math.random()*(e-n)}function ed(n){return n*(.5-Math.random())}function td(n){n!==void 0&&(lh=n);let e=lh+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function id(n){return n*nr}function nd(n){return n*ws}function sd(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function rd(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function bc(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function od(n,e,t,i,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+i)/2),h=o((e+i)/2),u=r((e-i)/2),f=o((e-i)/2),d=r((i-e)/2),p=o((i-e)/2);switch(s){case"XYX":n.set(a*h,l*u,l*f,a*c);break;case"YZY":n.set(l*f,a*h,l*u,a*c);break;case"ZXZ":n.set(l*u,l*f,a*h,a*c);break;case"XZX":n.set(a*h,l*p,l*d,a*c);break;case"YXY":n.set(l*d,a*h,l*p,a*c);break;case"ZYZ":n.set(l*p,l*d,a*h,a*c);break;default:Le("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function wc(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function mu(n,e){if(e.constructor===Float32Array)return n;let t=wc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function gu(n,e){if(e.constructor===Float32Array)return n;let t=wc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var zs={DEG2RAD:nr,RAD2DEG:ws,generateUUID:Os,clamp:je,euclideanModulo:Sc,mapLinear:Xf,inverseLerp:Yf,lerp:sr,damp:$f,pingpong:Zf,smoothstep:Kf,smootherstep:Jf,randInt:jf,randFloat:Qf,randFloatSpread:ed,seededRandom:td,degToRad:id,radToDeg:nd,isPowerOfTwo:sd,ceilPowerOfTwo:rd,floorPowerOfTwo:bc,setQuaternionFromProperEuler:od,normalize:gu,denormalize:mu},Ee=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ci=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],f=r[o+0],d=r[o+1],p=r[o+2],v=r[o+3];if(u!==v||l!==f||c!==d||h!==p){let m=l*f+c*d+h*p+u*v;m<0&&(f=-f,d=-d,p=-p,v=-v,m=-m);let g=1-a;if(m<.9995){let x=Math.acos(m),M=Math.sin(x);g=Math.sin(g*x)/M,a=Math.sin(a*x)/M,l=l*g+f*a,c=c*g+d*a,h=h*g+p*a,u=u*g+v*a}else{l=l*g+f*a,c=c*g+d*a,h=h*g+p*a,u=u*g+v*a;let x=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=x,c*=x,h*=x,u*=x}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return e[t]=a*p+h*u+l*d-c*f,e[t+1]=l*p+h*f+c*u-a*d,e[t+2]=c*p+h*d+a*f-l*u,e[t+3]=h*p-a*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),u=a(r/2),f=l(i/2),d=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:Le("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=i+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(i>a&&i>u){let d=2*Math.sqrt(1+i-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-i-u);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(je(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ch.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ch.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),h=2*(a*t-r*s),u=2*(r*i-o*t);return this.x=t+l*c+o*u-a*h,this.y=i+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return El.copy(this).projectOnVector(e),this.sub(El)}reflect(e){return this.sub(El.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},El=new U,ch=new Ci,Fe=class{static{this.prototype.isMatrix3=!0}constructor(e,t,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],p=i[8],v=s[0],m=s[3],g=s[6],x=s[1],M=s[4],y=s[7],S=s[2],w=s[5],_=s[8];return r[0]=o*v+a*x+l*S,r[3]=o*m+a*M+l*w,r[6]=o*g+a*y+l*_,r[1]=c*v+h*x+u*S,r[4]=c*m+h*M+u*w,r[7]=c*g+h*y+u*_,r[2]=f*v+d*x+p*S,r[5]=f*m+d*M+p*w,r[8]=f*g+d*y+p*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,p=t*u+i*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return e[0]=u*v,e[1]=(s*c-h*i)*v,e[2]=(a*i-s*o)*v,e[3]=f*v,e[4]=(h*t-s*l)*v,e[5]=(s*r-a*t)*v,e[6]=d*v,e[7]=(i*l-c*t)*v,e[8]=(o*t-i*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return ir("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Tl.makeScale(e,t)),this}rotate(e){return ir("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Tl.makeRotation(-e)),this}translate(e,t){return ir("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Tl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Tl=new Fe,hh=new Fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),uh=new Fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ad(){let n={enabled:!0,workingColorSpace:Xn,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ct&&(s.r=an(s.r),s.g=an(s.g),s.b=an(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ct&&(s.r=ys(s.r),s.g=ys(s.g),s.b=ys(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Qt?or:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Xn]:{primaries:e,whitePoint:i,transfer:or,toXYZ:hh,fromXYZ:uh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Vt},outputColorSpaceConfig:{drawingBufferColorSpace:Vt}},[Vt]:{primaries:e,whitePoint:i,transfer:ct,toXYZ:hh,fromXYZ:uh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Vt}}}),n}var Je=ad();function an(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ys(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var os,Ao=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{os===void 0&&(os=ar("canvas")),os.width=e.width,os.height=e.height;let s=os.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=os}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ar("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=an(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(an(t[i]/255)*255):t[i]=an(t[i]);return{data:t,width:e.width,height:e.height}}else return Le("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ld=0,Es=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ld++}),this.uuid=Os(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Al(s[o].image)):r.push(Al(s[o]))}else r=Al(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Al(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ao.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Le("Texture: Unable to serialize Texture."),{})}var cd=0,Rl=new U,mi=class n extends Xi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=pi,s=pi,r=$e,o=bt,a=It,l=Qe,c=n.DEFAULT_ANISOTROPY,h=Qt){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:cd++}),this.uuid=Os(),this.name="",this.source=new Es(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ee(0,0),this.repeat=new Ee(1,1),this.center=new Ee(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Fe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Rl).x}get height(){return this.source.getSize(Rl).y}get depth(){return this.source.getSize(Rl).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Le(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Le(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==fc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case si:e.x=e.x-Math.floor(e.x);break;case pi:e.x=e.x<0?0:1;break;case Eo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case si:e.y=e.y-Math.floor(e.y);break;case pi:e.y=e.y<0?0:1;break;case Eo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};mi.DEFAULT_IMAGE=null;mi.DEFAULT_MAPPING=fc;mi.DEFAULT_ANISOTROPY=1;var Be=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],v=l[2],m=l[6],g=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,y=(d+1)/2,S=(g+1)/2,w=(h+f)/4,_=(u+v)/4,b=(p+m)/4;return M>y&&M>S?M<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(M),s=w/i,r=_/i):y>S?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=w/s,r=b/s):S<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),i=_/r,s=b/r),this.set(i,s,r,t),this}let x=Math.sqrt((m-p)*(m-p)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(x)<.001&&(x=1),this.x=(m-p)/x,this.y=(u-v)/x,this.z=(f-h)/x,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this.w=je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this.w=je(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ro=class extends Xi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:$e,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Be(0,0,e,t),this.scissorTest=!1,this.viewport=new Be(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new mi({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:$e,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Es(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ht=class extends Ro{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Ts=class extends mi{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=at,this.minFilter=at,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},cn=class extends ht{constructor(e=1,t=1,i=1,s={}){super(e,t,s),this.isWebGLArrayRenderTarget=!0,this.depth=i,this.texture=new Ts(null,e,t,i),this._setTextureOptions(s),this.texture.isRenderTargetTexture=!0}},lr=class extends mi{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=at,this.minFilter=at,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},cr=class extends ht{constructor(e=1,t=1,i=1,s={}){super(e,t,s),this.isWebGL3DRenderTarget=!0,this.depth=i,this.texture=new lr(null,e,t,i),this._setTextureOptions(s),this.texture.isRenderTargetTexture=!0}},Ne=class n{static{this.prototype.isMatrix4=!0}constructor(e,t,i,s,r,o,a,l,c,h,u,f,d,p,v,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,h,u,f,d,p,v,m)}set(e,t,i,s,r,o,a,l,c,h,u,f,d,p,v,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=p,g[11]=v,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/as.setFromMatrixColumn(e,0).length(),r=1/as.setFromMatrixColumn(e,1).length(),o=1/as.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,d=o*u,p=a*h,v=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+p*c,t[5]=f-v*c,t[9]=-a*l,t[2]=v-f*c,t[6]=p+d*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,p=c*h,v=c*u;t[0]=f+v*a,t[4]=p*a-d,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=d*a-p,t[6]=v+f*a,t[10]=o*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,p=c*h,v=c*u;t[0]=f-v*a,t[4]=-o*u,t[8]=p+d*a,t[1]=d+p*a,t[5]=o*h,t[9]=v-f*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let f=o*h,d=o*u,p=a*h,v=a*u;t[0]=l*h,t[4]=p*c-d,t[8]=f*c+v,t[1]=l*u,t[5]=v*c+f,t[9]=d*c-p,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,d=o*c,p=a*l,v=a*c;t[0]=l*h,t[4]=v-f*u,t[8]=p*u+d,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=d*u+p,t[10]=f-v*u}else if(e.order==="XZY"){let f=o*l,d=o*c,p=a*l,v=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+v,t[5]=o*h,t[9]=d*u-p,t[2]=p*u-d,t[6]=a*h,t[10]=v*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(hd,e,ud)}lookAt(e,t,i){let s=this.elements;return _i.subVectors(e,t),_i.lengthSq()===0&&(_i.z=1),_i.normalize(),Mn.crossVectors(i,_i),Mn.lengthSq()===0&&(Math.abs(i.z)===1?_i.x+=1e-4:_i.z+=1e-4,_i.normalize(),Mn.crossVectors(i,_i)),Mn.normalize(),$r.crossVectors(_i,Mn),s[0]=Mn.x,s[4]=$r.x,s[8]=_i.x,s[1]=Mn.y,s[5]=$r.y,s[9]=_i.y,s[2]=Mn.z,s[6]=$r.z,s[10]=_i.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],p=i[2],v=i[6],m=i[10],g=i[14],x=i[3],M=i[7],y=i[11],S=i[15],w=s[0],_=s[4],b=s[8],E=s[12],R=s[1],C=s[5],L=s[9],N=s[13],P=s[2],O=s[6],H=s[10],B=s[14],K=s[3],k=s[7],Y=s[11],ee=s[15];return r[0]=o*w+a*R+l*P+c*K,r[4]=o*_+a*C+l*O+c*k,r[8]=o*b+a*L+l*H+c*Y,r[12]=o*E+a*N+l*B+c*ee,r[1]=h*w+u*R+f*P+d*K,r[5]=h*_+u*C+f*O+d*k,r[9]=h*b+u*L+f*H+d*Y,r[13]=h*E+u*N+f*B+d*ee,r[2]=p*w+v*R+m*P+g*K,r[6]=p*_+v*C+m*O+g*k,r[10]=p*b+v*L+m*H+g*Y,r[14]=p*E+v*N+m*B+g*ee,r[3]=x*w+M*R+y*P+S*K,r[7]=x*_+M*C+y*O+S*k,r[11]=x*b+M*L+y*H+S*Y,r[15]=x*E+M*N+y*B+S*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],p=e[3],v=e[7],m=e[11],g=e[15],x=l*d-c*f,M=a*d-c*u,y=a*f-l*u,S=o*d-c*h,w=o*f-l*h,_=o*u-a*h;return t*(v*x-m*M+g*y)-i*(p*x-m*S+g*w)+s*(p*M-v*S+g*_)-r*(p*y-v*w+m*_)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-i*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],p=e[12],v=e[13],m=e[14],g=e[15],x=t*a-i*o,M=t*l-s*o,y=t*c-r*o,S=i*l-s*a,w=i*c-r*a,_=s*c-r*l,b=h*v-u*p,E=h*m-f*p,R=h*g-d*p,C=u*m-f*v,L=u*g-d*v,N=f*g-d*m,P=x*N-M*L+y*C+S*R-w*E+_*b;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/P;return e[0]=(a*N-l*L+c*C)*O,e[1]=(s*L-i*N-r*C)*O,e[2]=(v*_-m*w+g*S)*O,e[3]=(f*w-u*_-d*S)*O,e[4]=(l*R-o*N-c*E)*O,e[5]=(t*N-s*R+r*E)*O,e[6]=(m*y-p*_-g*M)*O,e[7]=(h*_-f*y+d*M)*O,e[8]=(o*L-a*R+c*b)*O,e[9]=(i*R-t*L-r*b)*O,e[10]=(p*w-v*y+g*x)*O,e[11]=(u*y-h*w-d*x)*O,e[12]=(a*E-o*C-l*b)*O,e[13]=(t*C-i*E+s*b)*O,e[14]=(v*M-p*S-m*x)*O,e[15]=(h*S-u*M+f*x)*O,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,p=r*u,v=o*h,m=o*u,g=a*u,x=l*c,M=l*h,y=l*u,S=i.x,w=i.y,_=i.z;return s[0]=(1-(v+g))*S,s[1]=(d+y)*S,s[2]=(p-M)*S,s[3]=0,s[4]=(d-y)*w,s[5]=(1-(f+g))*w,s[6]=(m+x)*w,s[7]=0,s[8]=(p+M)*_,s[9]=(m-x)*_,s[10]=(1-(f+v))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let o=as.set(s[0],s[1],s[2]).length(),a=as.set(s[4],s[5],s[6]).length(),l=as.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Ni.copy(this);let c=1/o,h=1/a,u=1/l;return Ni.elements[0]*=c,Ni.elements[1]*=c,Ni.elements[2]*=c,Ni.elements[4]*=h,Ni.elements[5]*=h,Ni.elements[6]*=h,Ni.elements[8]*=u,Ni.elements[9]*=u,Ni.elements[10]*=u,t.setFromRotationMatrix(Ni),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,s,r,o,a=Ri,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),f=(t+e)/(t-e),d=(i+s)/(i-s),p,v;if(l)p=r/(o-r),v=o*r/(o-r);else if(a===Ri)p=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===Ss)p=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=Ri,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),f=-(t+e)/(t-e),d=-(i+s)/(i-s),p,v;if(l)p=1/(o-r),v=o/(o-r);else if(a===Ri)p=-2/(o-r),v=-(o+r)/(o-r);else if(a===Ss)p=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},as=new U,Ni=new Ne,hd=new U(0,0,0),ud=new U(1,1,1),Mn=new U,$r=new U,_i=new U,fh=new Ne,dh=new Ci,Yi=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(je(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-je(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Le("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return fh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(fh,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return dh.setFromEuler(this),this.setFromQuaternion(dh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Yi.DEFAULT_ORDER="XYZ";var hr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},fd=0,ph=new U,ls=new Ci,tn=new Ne,Zr=new U,Ks=new U,dd=new U,pd=new Ci,mh=new U(1,0,0),gh=new U(0,1,0),vh=new U(0,0,1),xh={type:"added"},md={type:"removed"},cs={type:"childadded",child:null},Cl={type:"childremoved",child:null},ri=class n extends Xi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:fd++}),this.uuid=Os(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new U,t=new Yi,i=new Ci,s=new U(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ne},normalMatrix:{value:new Fe}}),this.matrix=new Ne,this.matrixWorld=new Ne,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new hr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ls.setFromAxisAngle(e,t),this.quaternion.multiply(ls),this}rotateOnWorldAxis(e,t){return ls.setFromAxisAngle(e,t),this.quaternion.premultiply(ls),this}rotateX(e){return this.rotateOnAxis(mh,e)}rotateY(e){return this.rotateOnAxis(gh,e)}rotateZ(e){return this.rotateOnAxis(vh,e)}translateOnAxis(e,t){return ph.copy(e).applyQuaternion(this.quaternion),this.position.add(ph.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(mh,e)}translateY(e){return this.translateOnAxis(gh,e)}translateZ(e){return this.translateOnAxis(vh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(tn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Zr.copy(e):Zr.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Ks.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?tn.lookAt(Ks,Zr,this.up):tn.lookAt(Zr,Ks,this.up),this.quaternion.setFromRotationMatrix(tn),s&&(tn.extractRotation(s.matrixWorld),ls.setFromRotationMatrix(tn),this.quaternion.premultiply(ls.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ue("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(xh),cs.child=e,this.dispatchEvent(cs),cs.child=null):Ue("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(md),Cl.child=e,this.dispatchEvent(Cl),Cl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),tn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),tn.multiply(e.parent.matrixWorld)),e.applyMatrix4(tn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(xh),cs.child=e,this.dispatchEvent(cs),cs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,e,dd),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,pd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),d=o(e.animations),p=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};ri.DEFAULT_UP=new U(0,1,0);ri.DEFAULT_MATRIX_AUTO_UPDATE=!0;ri.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var it=class extends ri{constructor(){super(),this.isGroup=!0,this.type="Group"}},gd={type:"move"},As=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new it,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new it,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new it,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let v of e.hand.values()){let m=t.getJointPose(v,i),g=this._getHandJoint(c,v);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(gd)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new it;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},vu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Sn={h:0,s:0,l:0},Kr={h:0,s:0,l:0};function Pl(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Xe=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Vt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Je.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Je.workingColorSpace){return this.r=e,this.g=t,this.b=i,Je.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Je.workingColorSpace){if(e=Sc(e,1),t=je(t,0,1),i=je(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=Pl(o,r,e+1/3),this.g=Pl(o,r,e),this.b=Pl(o,r,e-1/3)}return Je.colorSpaceToWorking(this,s),this}setStyle(e,t=Vt){function i(r){r!==void 0&&parseFloat(r)<1&&Le("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Le("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Le("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Vt){let i=vu[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Le("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=an(e.r),this.g=an(e.g),this.b=an(e.b),this}copyLinearToSRGB(e){return this.r=ys(e.r),this.g=ys(e.g),this.b=ys(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Vt){return Je.workingToColorSpace(ni.copy(this),e),Math.round(je(ni.r*255,0,255))*65536+Math.round(je(ni.g*255,0,255))*256+Math.round(je(ni.b*255,0,255))}getHexString(e=Vt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Je.workingColorSpace){Je.workingToColorSpace(ni.copy(this),t);let i=ni.r,s=ni.g,r=ni.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Je.workingColorSpace){return Je.workingToColorSpace(ni.copy(this),t),e.r=ni.r,e.g=ni.g,e.b=ni.b,e}getStyle(e=Vt){Je.workingToColorSpace(ni.copy(this),e);let t=ni.r,i=ni.g,s=ni.b;return e!==Vt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Sn),this.setHSL(Sn.h+e,Sn.s+t,Sn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Sn),e.getHSL(Kr);let i=sr(Sn.h,Kr.h,t),s=sr(Sn.s,Kr.s,t),r=sr(Sn.l,Kr.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ni=new Xe;Xe.NAMES=vu;var zi=class extends ri{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Yi,this.environmentIntensity=1,this.environmentRotation=new Yi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Fi=new U,nn=new U,Il=new U,sn=new U,hs=new U,us=new U,_h=new U,Ll=new U,Dl=new U,Nl=new U,Fl=new Be,Ul=new Be,Ol=new Be,Tn=class n{constructor(e=new U,t=new U,i=new U){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Fi.subVectors(e,t),s.cross(Fi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Fi.subVectors(s,t),nn.subVectors(i,t),Il.subVectors(e,t);let o=Fi.dot(Fi),a=Fi.dot(nn),l=Fi.dot(Il),c=nn.dot(nn),h=nn.dot(Il),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-a*h)*f,p=(o*h-a*l)*f;return r.set(1-d-p,p,d)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,sn)===null?!1:sn.x>=0&&sn.y>=0&&sn.x+sn.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,sn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,sn.x),l.addScaledVector(o,sn.y),l.addScaledVector(a,sn.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return Fl.setScalar(0),Ul.setScalar(0),Ol.setScalar(0),Fl.fromBufferAttribute(e,t),Ul.fromBufferAttribute(e,i),Ol.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Fl,r.x),o.addScaledVector(Ul,r.y),o.addScaledVector(Ol,r.z),o}static isFrontFacing(e,t,i,s){return Fi.subVectors(i,t),nn.subVectors(e,t),Fi.cross(nn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Fi.subVectors(this.c,this.b),nn.subVectors(this.a,this.b),Fi.cross(nn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;hs.subVectors(s,i),us.subVectors(r,i),Ll.subVectors(e,i);let l=hs.dot(Ll),c=us.dot(Ll);if(l<=0&&c<=0)return t.copy(i);Dl.subVectors(e,s);let h=hs.dot(Dl),u=us.dot(Dl);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(i).addScaledVector(hs,o);Nl.subVectors(e,r);let d=hs.dot(Nl),p=us.dot(Nl);if(p>=0&&d<=p)return t.copy(r);let v=d*c-l*p;if(v<=0&&c>=0&&p<=0)return a=c/(c-p),t.copy(i).addScaledVector(us,a);let m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return _h.subVectors(r,s),a=(u-h)/(u-h+(d-p)),t.copy(s).addScaledVector(_h,a);let g=1/(m+v+f);return o=v*g,a=f*g,t.copy(i).addScaledVector(hs,o).addScaledVector(us,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},oi=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Ui.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Ui.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Ui.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Ui):Ui.fromBufferAttribute(r,o),Ui.applyMatrix4(e.matrixWorld),this.expandByPoint(Ui);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Jr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Jr.copy(i.boundingBox)),Jr.applyMatrix4(e.matrixWorld),this.union(Jr)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ui),Ui.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Js),jr.subVectors(this.max,Js),fs.subVectors(e.a,Js),ds.subVectors(e.b,Js),ps.subVectors(e.c,Js),bn.subVectors(ds,fs),wn.subVectors(ps,ds),Gn.subVectors(fs,ps);let t=[0,-bn.z,bn.y,0,-wn.z,wn.y,0,-Gn.z,Gn.y,bn.z,0,-bn.x,wn.z,0,-wn.x,Gn.z,0,-Gn.x,-bn.y,bn.x,0,-wn.y,wn.x,0,-Gn.y,Gn.x,0];return!zl(t,fs,ds,ps,jr)||(t=[1,0,0,0,1,0,0,0,1],!zl(t,fs,ds,ps,jr))?!1:(Qr.crossVectors(bn,wn),t=[Qr.x,Qr.y,Qr.z],zl(t,fs,ds,ps,jr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ui).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ui).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(rn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),rn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),rn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),rn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),rn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),rn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),rn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),rn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(rn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},rn=[new U,new U,new U,new U,new U,new U,new U,new U],Ui=new U,Jr=new oi,fs=new U,ds=new U,ps=new U,bn=new U,wn=new U,Gn=new U,Js=new U,jr=new U,Qr=new U,Vn=new U;function zl(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Vn.fromArray(n,r);let a=s.x*Math.abs(Vn.x)+s.y*Math.abs(Vn.y)+s.z*Math.abs(Vn.z),l=e.dot(Vn),c=t.dot(Vn),h=i.dot(Vn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Ht=new U,eo=new Ee,vd=0,Ft=class extends Xi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:vd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=hu,this.updateRanges=[],this.gpuType=Pt,this.version=0,this._normalizationScale=e!==void 0?wc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)eo.fromBufferAttribute(this,t),eo.applyMatrix3(e),this.setXY(t,eo.x,eo.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.applyMatrix3(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.applyMatrix4(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.applyNormalMatrix(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.transformDirection(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):mu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):gu(e,this.array)}};var Yn=class extends Ft{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var $n=class extends Ft{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Ce=class extends Ft{constructor(e,t,i){super(new Float32Array(e),t,i)}},xd=new oi,js=new U,Bl=new U,Mi=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):xd.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;js.subVectors(e,this.center);let t=js.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(js,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Bl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(js.copy(e.center).add(Bl)),this.expandByPoint(js.copy(e.center).sub(Bl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},_d=0,Ai=new Ne,Hl=new ri,ms=new U,yi=new oi,Qs=new oi,Zt=new U,Tt=class n extends Xi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_d++}),this.uuid=Os(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Wf(e)?$n:Yn)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Fe().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ai.makeRotationFromQuaternion(e),this.applyMatrix4(Ai),this}rotateX(e){return Ai.makeRotationX(e),this.applyMatrix4(Ai),this}rotateY(e){return Ai.makeRotationY(e),this.applyMatrix4(Ai),this}rotateZ(e){return Ai.makeRotationZ(e),this.applyMatrix4(Ai),this}translate(e,t,i){return Ai.makeTranslation(e,t,i),this.applyMatrix4(Ai),this}scale(e,t,i){return Ai.makeScale(e,t,i),this.applyMatrix4(Ai),this}lookAt(e){return Hl.lookAt(e),Hl.updateMatrix(),this.applyMatrix4(Hl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ms).negate(),this.translate(ms.x,ms.y,ms.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ce(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Le("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new oi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ue("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];yi.setFromBufferAttribute(r),this.morphTargetsRelative?(Zt.addVectors(this.boundingBox.min,yi.min),this.boundingBox.expandByPoint(Zt),Zt.addVectors(this.boundingBox.max,yi.max),this.boundingBox.expandByPoint(Zt)):(this.boundingBox.expandByPoint(yi.min),this.boundingBox.expandByPoint(yi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ue('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Mi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ue("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(e){let i=this.boundingSphere.center;if(yi.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Qs.setFromBufferAttribute(a),this.morphTargetsRelative?(Zt.addVectors(yi.min,Qs.min),yi.expandByPoint(Zt),Zt.addVectors(yi.max,Qs.max),yi.expandByPoint(Zt)):(yi.expandByPoint(Qs.min),yi.expandByPoint(Qs.max))}yi.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)Zt.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Zt));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Zt.fromBufferAttribute(a,c),l&&(ms.fromBufferAttribute(e,c),Zt.add(ms)),s=Math.max(s,i.distanceToSquared(Zt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ue('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ue("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new Ft(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let E=0;E<i.count;E++)a[E]=new U,l[E]=new U;let h=new U,u=new U,f=new U,d=new Ee,p=new Ee,v=new Ee,m=new U,g=new U;function x(E,R,C){c[E]=c[R]=c[C]=1,h.fromBufferAttribute(i,E),u.fromBufferAttribute(i,R),f.fromBufferAttribute(i,C),d.fromBufferAttribute(r,E),p.fromBufferAttribute(r,R),v.fromBufferAttribute(r,C),u.sub(h),f.sub(h),p.sub(d),v.sub(d);let L=1/(p.x*v.y-v.x*p.y);isFinite(L)&&(m.copy(u).multiplyScalar(v.y).addScaledVector(f,-p.y).multiplyScalar(L),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-v.x).multiplyScalar(L),a[E].add(m),a[R].add(m),a[C].add(m),l[E].add(g),l[R].add(g),l[C].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let E=0,R=M.length;E<R;++E){let C=M[E],L=C.start,N=C.count;for(let P=L,O=L+N;P<O;P+=3)x(e.getX(P+0),e.getX(P+1),e.getX(P+2))}let y=new U,S=new U,w=new U,_=new U;function b(E){w.fromBufferAttribute(s,E),_.copy(w);let R=a[E];y.copy(R),y.sub(w.multiplyScalar(w.dot(R))).normalize(),S.crossVectors(_,R);let L=S.dot(l[E])<0?-1:1;o.setXYZW(E,y.x,y.y,y.z,L)}for(let E=0,R=i.count;E<R;++E)c[E]&&b(E);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Ft(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new U,r=new U,o=new U,a=new U,l=new U,c=new U,h=new U,u=new U;if(e)for(let f=0,d=e.count;f<d;f+=3){let p=e.getX(f+0),v=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,v),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(i,p),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Zt.fromBufferAttribute(e,t),Zt.normalize(),e.setXYZ(t,Zt.x,Zt.y,Zt.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let v=0,m=l.length;v<m;v++){a.isInterleavedBufferAttribute?d=l[v]*a.data.stride+a.offset:d=l[v]*h;for(let g=0;g<h;g++)f[p++]=c[d++]}return new Ft(f,h,u)}if(this.index===null)return Le("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,i);l.push(d)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var kl=new U,yd=new U,Md=new Fe,Oi=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=kl.subVectors(i,t).cross(yd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(kl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Md.getNormalMatrix(e),s=this.coplanarPoint(kl).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Sd=0,Zn=class extends Xi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Sd++}),this.uuid=Os(),this.name="",this.type="Material",this.blending=Ds,this.side=Pn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ic,this.blendDst=nc,this.blendEquation=Bi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Xe(0,0,0),this.blendAlpha=0,this.depthFunc=Ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=su,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=vo,this.stencilZFail=vo,this.stencilZPass=vo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Le(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Le(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Xe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Oi().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ee().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ee().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var on=new U,Gl=new U,to=new U,io=new U,Co=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,on)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=on.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(on.copy(this.origin).addScaledVector(this.direction,t),on.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Gl.copy(e).add(t).multiplyScalar(.5),to.copy(t).sub(e).normalize(),io.copy(this.origin).sub(Gl);let r=e.distanceTo(t)*.5,o=-this.direction.dot(to),a=io.dot(this.direction),l=-io.dot(to),c=io.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*l-a,f=o*a-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let v=1/h;u*=v,f*=v,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Gl).addScaledVector(to,f),d}intersectSphere(e,t){if(e.radius<0)return null;on.subVectors(e.center,this.origin);let i=on.dot(this.direction),s=on.dot(on)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,on)!==null}intersectTriangle(e,t,i,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=e.x-o.x,f=e.y-o.y,d=e.z-o.z,p=t.x-o.x,v=t.y-o.y,m=t.z-o.z,g=i.x-o.x,x=i.y-o.y,M=i.z-o.z,y=Math.abs(l),S=Math.abs(c),w=Math.abs(h),_,b,E,R,C,L,N,P,O,H,B,K;if(y>=S&&y>=w?(E=l,L=u,O=p,K=g,l>=0?(_=c,b=h,R=f,C=d,N=v,P=m,H=x,B=M):(_=h,b=c,R=d,C=f,N=m,P=v,H=M,B=x)):S>=w?(E=c,L=f,O=v,K=x,c>=0?(_=h,b=l,R=d,C=u,N=m,P=p,H=M,B=g):(_=l,b=h,R=u,C=d,N=p,P=m,H=g,B=M)):(E=h,L=d,O=m,K=M,h>=0?(_=l,b=c,R=u,C=f,N=p,P=v,H=g,B=x):(_=c,b=l,R=f,C=u,N=v,P=p,H=x,B=g)),E===0)return null;let k=_/E,Y=b/E,ee=1/E,ie=R-k*L,ye=C-Y*L,$=N-k*O,oe=P-Y*O,fe=H-k*K,Se=B-Y*K,ae=fe*oe-Se*$,Oe=ie*Se-ye*fe,wt=$*ye-oe*ie;if(s){if(ae<0||Oe<0||wt<0)return null}else if((ae<0||Oe<0||wt<0)&&(ae>0||Oe>0||wt>0))return null;let Pe=ae+Oe+wt;if(Pe===0)return null;let nt=ee*(ae*L+Oe*O+wt*K);return(Pe>0?nt<0:nt>0)?null:this.at(nt/Pe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Po=class extends Zn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yi,this.combine=sc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},yh=new Ne,Wn=new Co,no=new Mi,Mh=new U,so=new U,ro=new U,oo=new U,Vl=new U,ao=new U,Sh=new U,lo=new U,De=class extends ri{constructor(e=new Tt,t=new Po){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){ao.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(Vl.fromBufferAttribute(u,e),o?ao.addScaledVector(Vl,h):ao.addScaledVector(Vl.sub(t),h))}t.add(ao)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),no.copy(i.boundingSphere),no.applyMatrix4(r),Wn.copy(e.ray).recast(e.near),!(no.containsPoint(Wn.origin)===!1&&(Wn.intersectSphere(no,Mh)===null||Wn.origin.distanceToSquared(Mh)>(e.far-e.near)**2))&&(yh.copy(r).invert(),Wn.copy(e.ray).applyMatrix4(yh),!(i.boundingBox!==null&&Wn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Wn)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,v=f.length;p<v;p++){let m=f[p],g=o[m.materialIndex],x=Math.max(m.start,d.start),M=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let y=x,S=M;y<S;y+=3){let w=a.getX(y),_=a.getX(y+1),b=a.getX(y+2);s=co(this,g,e,i,c,h,u,w,_,b),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),v=Math.min(a.count,d.start+d.count);for(let m=p,g=v;m<g;m+=3){let x=a.getX(m),M=a.getX(m+1),y=a.getX(m+2);s=co(this,o,e,i,c,h,u,x,M,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,v=f.length;p<v;p++){let m=f[p],g=o[m.materialIndex],x=Math.max(m.start,d.start),M=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let y=x,S=M;y<S;y+=3){let w=y,_=y+1,b=y+2;s=co(this,g,e,i,c,h,u,w,_,b),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let m=p,g=v;m<g;m+=3){let x=m,M=m+1,y=m+2;s=co(this,o,e,i,c,h,u,x,M,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function bd(n,e,t,i,s,r,o,a){let l;if(e.side===ui?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===Pn,a),l===null)return null;lo.copy(a),lo.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(lo);return c<t.near||c>t.far?null:{distance:c,point:lo.clone(),object:n}}function co(n,e,t,i,s,r,o,a,l,c){n.getVertexPosition(a,so),n.getVertexPosition(l,ro),n.getVertexPosition(c,oo);let h=bd(n,e,t,i,so,ro,oo,Sh);if(h){let u=new U;Tn.getBarycoord(Sh,so,ro,oo,u),s&&(h.uv=Tn.getInterpolatedAttribute(s,a,l,c,u,new Ee)),r&&(h.uv1=Tn.getInterpolatedAttribute(r,a,l,c,u,new Ee)),o&&(h.normal=Tn.getInterpolatedAttribute(o,a,l,c,u,new U),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new U,materialIndex:0};Tn.getNormal(so,ro,oo,f.normal),h.face=f,h.barycoord=u}return h}var Kn=class extends mi{constructor(e=null,t=1,i=1,s,r,o,a,l,c=at,h=at,u,f){super(null,o,a,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var lt=class extends Ft{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},gs=new Ne,bh=new Ne,ho=[],wh=new oi,wd=new Ne,er=new De,tr=new Mi,Rs=class extends De{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new lt(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,wd)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new oi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,gs),wh.copy(e.boundingBox).applyMatrix4(gs),this.boundingBox.union(wh)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Mi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,gs),tr.copy(e.boundingSphere).applyMatrix4(gs),this.boundingSphere.union(tr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=e*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(er.geometry=this.geometry,er.material=this.material,er.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),tr.copy(this.boundingSphere),tr.applyMatrix4(i),e.ray.intersectsSphere(tr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,gs),bh.multiplyMatrices(i,gs),er.matrixWorld=bh,er.raycast(e,ho);for(let o=0,a=ho.length;o<a;o++){let l=ho[o];l.instanceId=r,l.object=this,t.push(l)}ho.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new lt(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Kn(new Float32Array(s*this.count),s,this.count,vi,Pt));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},qn=new Mi,Ed=new Ee(.5,.5),uo=new U,$i=class{constructor(e=new Oi,t=new Oi,i=new Oi,s=new Oi,r=new Oi,o=new Oi){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Ri,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],v=r[9],m=r[10],g=r[11],x=r[12],M=r[13],y=r[14],S=r[15];if(s[0].setComponents(c-o,d-h,g-p,S-x).normalize(),s[1].setComponents(c+o,d+h,g+p,S+x).normalize(),s[2].setComponents(c+a,d+u,g+v,S+M).normalize(),s[3].setComponents(c-a,d-u,g-v,S-M).normalize(),i)s[4].setComponents(l,f,m,y).normalize(),s[5].setComponents(c-l,d-f,g-m,S-y).normalize();else if(s[4].setComponents(c-l,d-f,g-m,S-y).normalize(),t===Ri)s[5].setComponents(c+l,d+f,g+m,S+y).normalize();else if(t===Ss)s[5].setComponents(l,f,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),qn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),qn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(qn)}intersectsSprite(e){qn.center.set(0,0,0);let t=Ed.distanceTo(e.center);return qn.radius=.7071067811865476+t,qn.applyMatrix4(e.matrixWorld),this.intersectsSphere(qn)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(uo.x=s.normal.x>0?e.max.x:e.min.x,uo.y=s.normal.y>0?e.max.y:e.min.y,uo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(uo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Eh=new Ne,Io=class n{constructor(){this.coordinateSystem=Ri,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Eh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new $i),i[s].setFromProjectionMatrix(Eh,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new $i),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var ur=class extends mi{constructor(e=[],t=jn,i,s,r,o,a,l,c,h){super(e,t,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var gi=class extends mi{constructor(e,t,i=Hi,s,r,o,a=at,l=at,c,h=ln,u=1){if(h!==ln&&h!==un)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Es(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},fr=class extends gi{constructor(e,t=Hi,i=jn,s,r,o=at,a=at,l,c=ln){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,s,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},dr=class extends mi{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Cs=class n extends Tt{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,i,t,e,o,r,0),p("z","y","x",1,-1,i,t,-e,o,r,1),p("x","z","y",1,1,e,i,t,s,o,2),p("x","z","y",1,-1,e,i,-t,s,o,3),p("x","y","z",1,-1,e,t,i,s,r,4),p("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Ce(c,3)),this.setAttribute("normal",new Ce(h,3)),this.setAttribute("uv",new Ce(u,2));function p(v,m,g,x,M,y,S,w,_,b,E){let R=y/_,C=S/b,L=y/2,N=S/2,P=w/2,O=_+1,H=b+1,B=0,K=0,k=new U;for(let Y=0;Y<H;Y++){let ee=Y*C-N;for(let ie=0;ie<O;ie++){let ye=ie*R-L;k[v]=ye*x,k[m]=ee*M,k[g]=P,c.push(k.x,k.y,k.z),k[v]=0,k[m]=0,k[g]=w>0?1:-1,h.push(k.x,k.y,k.z),u.push(ie/_),u.push(1-Y/b),B+=1}}for(let Y=0;Y<b;Y++)for(let ee=0;ee<_;ee++){let ie=f+ee+O*Y,ye=f+ee+O*(Y+1),$=f+(ee+1)+O*(Y+1),oe=f+(ee+1)+O*Y;l.push(ie,ye,oe),l.push(ye,$,oe),K+=6}a.addGroup(d,K,E),d+=K,f+=B}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Jn=class n extends Tt{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new U,h=new Ee;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){let d=i+u/t*s;c.x=e*Math.cos(d),c.y=e*Math.sin(d),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[f]/e+1)/2,h.y=(o[f+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Ce(o,3)),this.setAttribute("normal",new Ce(a,3)),this.setAttribute("uv",new Ce(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}};var Lo=class n extends Tt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],o=[];a(s),c(i),h(),this.setAttribute("position",new Ce(r,3)),this.setAttribute("normal",new Ce(r.slice(),3)),this.setAttribute("uv",new Ce(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(x){let M=new U,y=new U,S=new U;for(let w=0;w<t.length;w+=3)d(t[w+0],M),d(t[w+1],y),d(t[w+2],S),l(M,y,S,x)}function l(x,M,y,S){let w=S+1,_=[];for(let b=0;b<=w;b++){_[b]=[];let E=x.clone().lerp(y,b/w),R=M.clone().lerp(y,b/w),C=w-b;for(let L=0;L<=C;L++)L===0&&b===w?_[b][L]=E:_[b][L]=E.clone().lerp(R,L/C)}for(let b=0;b<w;b++)for(let E=0;E<2*(w-b)-1;E++){let R=Math.floor(E/2);E%2===0?(f(_[b][R+1]),f(_[b+1][R]),f(_[b][R])):(f(_[b][R+1]),f(_[b+1][R+1]),f(_[b+1][R]))}}function c(x){let M=new U;for(let y=0;y<r.length;y+=3)M.x=r[y+0],M.y=r[y+1],M.z=r[y+2],M.normalize().multiplyScalar(x),r[y+0]=M.x,r[y+1]=M.y,r[y+2]=M.z}function h(){let x=new U;for(let M=0;M<r.length;M+=3){x.x=r[M+0],x.y=r[M+1],x.z=r[M+2];let y=m(x)/2/Math.PI+.5,S=g(x)/Math.PI+.5;o.push(y,1-S)}p(),u()}function u(){for(let x=0;x<o.length;x+=6){let M=o[x+0],y=o[x+2],S=o[x+4],w=Math.max(M,y,S),_=Math.min(M,y,S);w>.9&&_<.1&&(M<.2&&(o[x+0]+=1),y<.2&&(o[x+2]+=1),S<.2&&(o[x+4]+=1))}}function f(x){r.push(x.x,x.y,x.z)}function d(x,M){let y=x*3;M.x=e[y+0],M.y=e[y+1],M.z=e[y+2]}function p(){let x=new U,M=new U,y=new U,S=new U,w=new Ee,_=new Ee,b=new Ee;for(let E=0,R=0;E<r.length;E+=9,R+=6){x.set(r[E+0],r[E+1],r[E+2]),M.set(r[E+3],r[E+4],r[E+5]),y.set(r[E+6],r[E+7],r[E+8]),w.set(o[R+0],o[R+1]),_.set(o[R+2],o[R+3]),b.set(o[R+4],o[R+5]),S.copy(x).add(M).add(y).divideScalar(3);let C=m(S);v(w,R+0,x,C),v(_,R+2,M,C),v(b,R+4,y,C)}}function v(x,M,y,S){S<0&&x.x===1&&(o[M]=x.x-1),y.x===0&&y.z===0&&(o[M]=S/2/Math.PI+.5)}function m(x){return Math.atan2(x.z,-x.x)}function g(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}};var pr=class n extends Lo{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var hn=class n extends Tt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,u=e/a,f=t/l,d=[],p=[],v=[],m=[];for(let g=0;g<h;g++){let x=g*f-o;for(let M=0;M<c;M++){let y=M*u-r;p.push(y,-x,0),v.push(0,0,1),m.push(M/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let x=0;x<a;x++){let M=x+c*g,y=x+c*(g+1),S=x+1+c*(g+1),w=x+1+c*g;d.push(M,y,w),d.push(y,S,w)}this.setIndex(d),this.setAttribute("position",new Ce(p,3)),this.setAttribute("normal",new Ce(v,3)),this.setAttribute("uv",new Ce(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};function es(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(Th(s))s.isRenderTargetTexture?(Le("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(Th(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function li(n){let e={};for(let t=0;t<n.length;t++){let i=es(n[t]);for(let s in i)e[s]=i[s]}return e}function Th(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Td(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Ec(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Je.workingColorSpace}var xu={clone:es,merge:li},Ad=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Rd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ge=class extends Zn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ad,this.fragmentShader=Rd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=es(e.uniforms),this.uniformsGroups=Td(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Xe().setHex(s.value);break;case"v2":this.uniforms[i].value=new Ee().fromArray(s.value);break;case"v3":this.uniforms[i].value=new U().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Be().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Fe().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Ne().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ps=class extends Ge{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Do=class extends Zn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=iu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},No=class extends Zn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function vs(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function fo(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var An=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];i:{e:{let o;t:{n:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break n;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break i}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Fo=class extends An{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Xl,endingEnd:Xl}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Yl:r=e,a=2*t-i;break;case $l:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Yl:o=e,l=2*i-t;break;case $l:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(i-t)/(s-t),v=p*p,m=v*p,g=-f*m+2*f*v-f*p,x=(1+f)*m+(-1.5-2*f)*v+(-.5+f)*p+1,M=(-1-d)*m+(1.5+d)*v+.5*p,y=d*m-d*v;for(let S=0;S!==a;++S)r[S]=g*o[h+S]+x*o[c+S]+M*o[l+S]+y*o[u+S];return r}},Uo=class extends An{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(s-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},Oo=class extends An{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},zo=class extends An{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-t)/(s-t),v=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*v+o[l+m]*p;return r}let f=a*2,d=e-1;for(let p=0;p!==a;++p){let v=o[c+p],m=o[l+p],g=d*f+p*2,x=u[g],M=u[g+1],y=e*f+p*2,S=h[y],w=h[y+1],_=Pd(i,t,x,S,s);r[p]=_u(_,v,M,w,m)}return r}};function _u(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function Cd(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function Pd(n,e,t,i,s){let r=(n-e)/(s-e);for(let o=0;o<8;o++){let a=_u(r,e,t,i,s)-n;if(Math.abs(a)<1e-10)break;let l=Cd(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var Si=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=vs(t,this.TimeBufferType),this.values=vs(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:vs(e.times,Array),values:vs(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),fo(e.settings)&&(i.settings={inTangents:vs(e.settings.inTangents,Array),outTangents:vs(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Oo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Uo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Fo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new zo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case rr:t=this.InterpolantFactoryMethodDiscrete;break;case To:t=this.InterpolantFactoryMethodLinear;break;case go:t=this.InterpolantFactoryMethodSmooth;break;case ql:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Le("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return rr;case this.InterpolantFactoryMethodLinear:return To;case this.InterpolantFactoryMethodSmooth:return go;case this.InterpolantFactoryMethodBezier:return ql}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;fo(this.settings)&&(Ah(this.settings.inTangents,e),Ah(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;fo(this.settings)&&(Rh(this.settings.inTangents,e),Rh(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ue("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Ue("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){Ue("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Ue("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&qf(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Ue("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===go,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*i,f=u-i,d=u+i;for(let p=0;p!==i;++p){let v=t[u+p];if(v!==t[f+p]||v!==t[d+p]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*i,f=o*i;for(let d=0;d!==i;++d)t[f+d]=t[u+d]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,fo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Ah(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function Rh(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}Si.prototype.ValueTypeName="";Si.prototype.TimeBufferType=Float32Array;Si.prototype.ValueBufferType=Float32Array;Si.prototype.DefaultInterpolation=To;var Rn=class extends Si{constructor(e,t,i){super(e,t,i)}};Rn.prototype.ValueTypeName="bool";Rn.prototype.ValueBufferType=Array;Rn.prototype.DefaultInterpolation=rr;Rn.prototype.InterpolantFactoryMethodLinear=void 0;Rn.prototype.InterpolantFactoryMethodSmooth=void 0;var Bo=class extends Si{constructor(e,t,i,s){super(e,t,i,s)}};Bo.prototype.ValueTypeName="color";var Ho=class extends Si{constructor(e,t,i,s){super(e,t,i,s)}};Ho.prototype.ValueTypeName="number";var ko=class extends An{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)Ci.slerpFlat(r,0,o,c-a,o,c,l);return r}},mr=class extends Si{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new ko(this.times,this.values,this.getValueSize(),e)}};mr.prototype.ValueTypeName="quaternion";mr.prototype.InterpolantFactoryMethodSmooth=void 0;var Cn=class extends Si{constructor(e,t,i){super(e,t,i)}};Cn.prototype.ValueTypeName="string";Cn.prototype.ValueBufferType=Array;Cn.prototype.DefaultInterpolation=rr;Cn.prototype.InterpolantFactoryMethodLinear=void 0;Cn.prototype.InterpolantFactoryMethodSmooth=void 0;var Go=class extends Si{constructor(e,t,i,s){super(e,t,i,s)}};Go.prototype.ValueTypeName="vector";var Vo=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},yu=new Vo,Wo=class{constructor(e){this.manager=e!==void 0?e:yu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Wo.DEFAULT_MATERIAL_NAME="__DEFAULT";var gr=class extends ri{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Xe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},vr=class extends gr{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ri.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Xe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Wl=new Ne,Ch=new U,Ph=new U,qo=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ee(512,512),this.mapType=Qe,this.map=null,this.mapPass=null,this.matrix=new Ne,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new $i,this._frameExtents=new Ee(1,1),this._viewportCount=1,this._viewports=[new Be(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ch.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ch),Ph.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ph),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Wl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Wl,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Ss||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(Wl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},po=new U,mo=new Ci,qi=new U,xr=class extends ri{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ne,this.projectionMatrix=new Ne,this.projectionMatrixInverse=new Ne,this.coordinateSystem=Ri,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(po,mo,qi),qi.x===1&&qi.y===1&&qi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(po,mo,qi.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(po,mo,qi),qi.x===1&&qi.y===1&&qi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(po,mo,qi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},En=new U,Ih=new Ee,Lh=new Ee,hi=class extends xr{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ws*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(nr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ws*2*Math.atan(Math.tan(nr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){En.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(En.x,En.y).multiplyScalar(-e/En.z),En.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(En.x,En.y).multiplyScalar(-e/En.z)}getViewSize(e,t){return this.getViewBounds(e,Ih,Lh),t.subVectors(Lh,Ih)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(nr*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var jt=class extends xr{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Zl=class extends qo{constructor(){super(new jt(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},_r=class extends gr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ri.DEFAULT_UP),this.updateMatrix(),this.target=new ri,this.shadow=new Zl}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ut=class extends Tt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var xs=-90,_s=1,Is=class extends ri{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new hi(xs,_s,e,t);s.layers=this.layers,this.add(s);let r=new hi(xs,_s,e,t);r.layers=this.layers,this.add(r);let o=new hi(xs,_s,e,t);o.layers=this.layers,this.add(o);let a=new hi(xs,_s,e,t);a.layers=this.layers,this.add(a);let l=new hi(xs,_s,e,t);l.layers=this.layers,this.add(l);let c=new hi(xs,_s,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Ri)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ss)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Xo=class extends hi{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Tc="\\[\\]\\.:\\/",Id=new RegExp("["+Tc+"]","g"),Ac="[^"+Tc+"]",Ld="[^"+Tc.replace("\\.","")+"]",Dd=/((?:WC+[\/:])*)/.source.replace("WC",Ac),Nd=/(WCOD+)?/.source.replace("WCOD",Ld),Fd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ac),Ud=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ac),Od=new RegExp("^"+Dd+Nd+Fd+Ud+"$"),zd=["material","materials","bones","map"],Kl=class{constructor(e,t,i){let s=i||_t.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},_t=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Id,"")}static parseTrackName(e){let t=Od.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);zd.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Le("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Ue("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ue("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ue("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ue("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ue("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Ue("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Ue("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;Ue("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ue("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ue("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_t.Composite=Kl;_t.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_t.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_t.prototype.GetterByBindingType=[_t.prototype._getValue_direct,_t.prototype._getValue_array,_t.prototype._getValue_arrayElement,_t.prototype._getValue_toArray];_t.prototype.SetterByBindingTypeAndVersioning=[[_t.prototype._setValue_direct,_t.prototype._setValue_direct_setNeedsUpdate,_t.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_array,_t.prototype._setValue_array_setNeedsUpdate,_t.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_arrayElement,_t.prototype._setValue_arrayElement_setNeedsUpdate,_t.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_fromArray,_t.prototype._setValue_fromArray_setNeedsUpdate,_t.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var R1=new Float32Array(1);var Jl=class{static{this.prototype.isMatrix2=!0}constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}},Dh=new Ee,yr=class{constructor(e=new Ee(1/0,1/0),t=new Ee(-1/0,-1/0)){this.isBox2=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Dh.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(e){return this.isEmpty()?e.set(0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Dh).distanceTo(e)}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}};function Rc(n,e,t,i){let s=Bd(i);switch(t){case vc:return n*e;case vi:return n*e/s.components*s.byteLength;case Qo:return n*e/s.components*s.byteLength;case fi:return n*e*2/s.components*s.byteLength;case ea:return n*e*2/s.components*s.byteLength;case xc:return n*e*3/s.components*s.byteLength;case It:return n*e*4/s.components*s.byteLength;case ta:return n*e*4/s.components*s.byteLength;case br:case wr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Er:case Tr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case na:case ra:return Math.max(n,16)*Math.max(e,8)/4;case ia:case sa:return Math.max(n,8)*Math.max(e,8)/2;case oa:case aa:case ca:case ha:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case la:case Ar:case ua:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case fa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case da:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case pa:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case ma:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case ga:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case va:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case xa:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case _a:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case ya:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ma:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Sa:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case ba:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case wa:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Ea:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Ta:case Aa:case Ra:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Ca:case Pa:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Rr:case Ia:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Bd(n){switch(n){case Qe:case dc:return{byteLength:1,components:1};case Us:case pc:case ai:return{byteLength:2,components:1};case Jo:case jo:return{byteLength:2,components:4};case Hi:case Ko:case Pt:return{byteLength:4,components:1};case mc:case gc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Le("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Gu(){let n=null,e=!1,t=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function kd(n){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,a),u.length===0)n.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],v=u[d];v.start<=p.start+p.count+1?p.count=Math.max(p.count,v.start+v.count-p.start):(++f,u[f]=v)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let v=u[d];n.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var Gd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Vd=`#ifdef USE_ALPHAHASH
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
#endif`,Wd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,qd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Xd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Yd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$d=`#ifdef USE_AOMAP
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
#endif`,Zd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Kd=`#ifdef USE_BATCHING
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
#endif`,Jd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,jd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Qd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ep=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,tp=`#ifdef USE_IRIDESCENCE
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
#endif`,ip=`#ifdef USE_BUMPMAP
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
#endif`,np=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,sp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,op=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ap=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,lp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,cp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,hp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,up=`#define PI 3.141592653589793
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
} // validated`,fp=`vec3 transformedNormal = objectNormal;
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
#endif`,dp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,pp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,mp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,gp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vp="gl_FragColor = linearToOutputTexel( gl_FragColor );",xp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,_p=`#ifdef USE_ENVMAP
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
#endif`,yp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Mp=`#ifdef USE_ENVMAP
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
#endif`,Sp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bp=`#ifdef USE_ENVMAP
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
#endif`,wp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ep=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Tp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ap=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Rp=`#ifdef USE_GRADIENTMAP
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
}`,Cp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Pp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ip=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Lp=`uniform bool receiveShadow;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
#include <lightprobes_pars_fragment>`,Dp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Np=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Fp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Up=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Op=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,zp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
#endif`,Bp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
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
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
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
}`,Hp=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,kp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Gp=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Vp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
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
#endif`,Wp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,qp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Yp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$p=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Zp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Kp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Jp=`#if defined( USE_POINTS_UV )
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
#endif`,jp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Qp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,e0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,t0=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,i0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,n0=`#ifdef USE_MORPHTARGETS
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
#endif`,s0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,r0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,o0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,a0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,l0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,c0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,h0=`#ifdef USE_NORMALMAP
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
#endif`,u0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,f0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,d0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,p0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,m0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,g0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,v0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,x0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,_0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,y0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,M0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,S0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,b0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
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
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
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
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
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
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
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
#endif`,w0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,E0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,T0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
}`,A0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,R0=`#ifdef USE_SKINNING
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
#endif`,C0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,P0=`#ifdef USE_SKINNING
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
#endif`,I0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,L0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,D0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,N0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,F0=`#ifdef USE_TRANSMISSION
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
#endif`,U0=`#ifdef USE_TRANSMISSION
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
#endif`,O0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,B0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,H0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,k0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,G0=`uniform sampler2D t2D;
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
}`,V0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,W0=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,q0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,X0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Y0=`#include <common>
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
}`,$0=`#if DEPTH_PACKING == 3200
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
}`,Z0=`#define DISTANCE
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
}`,K0=`#define DISTANCE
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
}`,J0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,j0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Q0=`uniform float scale;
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
}`,em=`uniform vec3 diffuse;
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
}`,tm=`#include <common>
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
}`,im=`uniform vec3 diffuse;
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
}`,nm=`#define LAMBERT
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
}`,sm=`#define LAMBERT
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
}`,rm=`#define MATCAP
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
}`,om=`#define MATCAP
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
}`,am=`#define NORMAL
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
}`,lm=`#define NORMAL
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
}`,cm=`#define PHONG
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
}`,hm=`#define PHONG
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
}`,um=`#define STANDARD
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
}`,fm=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
}`,dm=`#define TOON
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
}`,pm=`#define TOON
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
}`,mm=`uniform float size;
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
}`,gm=`uniform vec3 diffuse;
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
}`,vm=`#include <common>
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
}`,xm=`uniform vec3 color;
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
}`,_m=`uniform float rotation;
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
}`,ym=`uniform vec3 diffuse;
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
}`,ke={alphahash_fragment:Gd,alphahash_pars_fragment:Vd,alphamap_fragment:Wd,alphamap_pars_fragment:qd,alphatest_fragment:Xd,alphatest_pars_fragment:Yd,aomap_fragment:$d,aomap_pars_fragment:Zd,batching_pars_vertex:Kd,batching_vertex:Jd,begin_vertex:jd,beginnormal_vertex:Qd,bsdfs:ep,iridescence_fragment:tp,bumpmap_pars_fragment:ip,clipping_planes_fragment:np,clipping_planes_pars_fragment:sp,clipping_planes_pars_vertex:rp,clipping_planes_vertex:op,color_fragment:ap,color_pars_fragment:lp,color_pars_vertex:cp,color_vertex:hp,common:up,defaultnormal_vertex:fp,displacementmap_pars_vertex:dp,displacementmap_vertex:pp,emissivemap_fragment:mp,emissivemap_pars_fragment:gp,colorspace_fragment:vp,colorspace_pars_fragment:xp,envmap_fragment:_p,envmap_common_pars_fragment:yp,envmap_pars_fragment:Mp,envmap_pars_vertex:Sp,envmap_physical_pars_fragment:Dp,envmap_vertex:bp,fog_vertex:wp,fog_pars_vertex:Ep,fog_fragment:Tp,fog_pars_fragment:Ap,gradientmap_pars_fragment:Rp,lightmap_pars_fragment:Cp,lights_lambert_fragment:Pp,lights_lambert_pars_fragment:Ip,lights_pars_begin:Lp,lights_toon_fragment:Np,lights_toon_pars_fragment:Fp,lights_phong_fragment:Up,lights_phong_pars_fragment:Op,lights_physical_fragment:zp,lights_physical_pars_fragment:Bp,lights_fragment_begin:Hp,lights_fragment_maps:kp,lights_fragment_end:Gp,lightprobes_pars_fragment:Vp,logdepthbuf_fragment:Wp,logdepthbuf_pars_fragment:qp,logdepthbuf_pars_vertex:Xp,logdepthbuf_vertex:Yp,map_fragment:$p,map_pars_fragment:Zp,map_particle_fragment:Kp,map_particle_pars_fragment:Jp,metalnessmap_fragment:jp,metalnessmap_pars_fragment:Qp,morphinstance_vertex:e0,morphcolor_vertex:t0,morphnormal_vertex:i0,morphtarget_pars_vertex:n0,morphtarget_vertex:s0,normal_fragment_begin:r0,normal_fragment_maps:o0,normal_pars_fragment:a0,normal_pars_vertex:l0,normal_vertex:c0,normalmap_pars_fragment:h0,clearcoat_normal_fragment_begin:u0,clearcoat_normal_fragment_maps:f0,clearcoat_pars_fragment:d0,iridescence_pars_fragment:p0,opaque_fragment:m0,packing:g0,premultiplied_alpha_fragment:v0,project_vertex:x0,dithering_fragment:_0,dithering_pars_fragment:y0,roughnessmap_fragment:M0,roughnessmap_pars_fragment:S0,shadowmap_pars_fragment:b0,shadowmap_pars_vertex:w0,shadowmap_vertex:E0,shadowmask_pars_fragment:T0,skinbase_vertex:A0,skinning_pars_vertex:R0,skinning_vertex:C0,skinnormal_vertex:P0,specularmap_fragment:I0,specularmap_pars_fragment:L0,tonemapping_fragment:D0,tonemapping_pars_fragment:N0,transmission_fragment:F0,transmission_pars_fragment:U0,uv_pars_fragment:O0,uv_pars_vertex:z0,uv_vertex:B0,worldpos_vertex:H0,background_vert:k0,background_frag:G0,backgroundCube_vert:V0,backgroundCube_frag:W0,cube_vert:q0,cube_frag:X0,depth_vert:Y0,depth_frag:$0,distance_vert:Z0,distance_frag:K0,equirect_vert:J0,equirect_frag:j0,linedashed_vert:Q0,linedashed_frag:em,meshbasic_vert:tm,meshbasic_frag:im,meshlambert_vert:nm,meshlambert_frag:sm,meshmatcap_vert:rm,meshmatcap_frag:om,meshnormal_vert:am,meshnormal_frag:lm,meshphong_vert:cm,meshphong_frag:hm,meshphysical_vert:um,meshphysical_frag:fm,meshtoon_vert:dm,meshtoon_frag:pm,points_vert:mm,points_frag:gm,shadow_vert:vm,shadow_frag:xm,sprite_vert:_m,sprite_frag:ym},xe={common:{diffuse:{value:new Xe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Fe}},envmap:{envMap:{value:null},envMapRotation:{value:new Fe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Fe},normalScale:{value:new Ee(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Xe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Xe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0},uvTransform:{value:new Fe}},sprite:{diffuse:{value:new Xe(16777215)},opacity:{value:1},center:{value:new Ee(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}}},Ji={basic:{uniforms:li([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:ke.meshbasic_vert,fragmentShader:ke.meshbasic_frag},lambert:{uniforms:li([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Xe(0)},envMapIntensity:{value:1}}]),vertexShader:ke.meshlambert_vert,fragmentShader:ke.meshlambert_frag},phong:{uniforms:li([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new Xe(0)},specular:{value:new Xe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ke.meshphong_vert,fragmentShader:ke.meshphong_frag},standard:{uniforms:li([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new Xe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag},toon:{uniforms:li([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new Xe(0)}}]),vertexShader:ke.meshtoon_vert,fragmentShader:ke.meshtoon_frag},matcap:{uniforms:li([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:ke.meshmatcap_vert,fragmentShader:ke.meshmatcap_frag},points:{uniforms:li([xe.points,xe.fog]),vertexShader:ke.points_vert,fragmentShader:ke.points_frag},dashed:{uniforms:li([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ke.linedashed_vert,fragmentShader:ke.linedashed_frag},depth:{uniforms:li([xe.common,xe.displacementmap]),vertexShader:ke.depth_vert,fragmentShader:ke.depth_frag},normal:{uniforms:li([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:ke.meshnormal_vert,fragmentShader:ke.meshnormal_frag},sprite:{uniforms:li([xe.sprite,xe.fog]),vertexShader:ke.sprite_vert,fragmentShader:ke.sprite_frag},background:{uniforms:{uvTransform:{value:new Fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ke.background_vert,fragmentShader:ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Fe}},vertexShader:ke.backgroundCube_vert,fragmentShader:ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ke.cube_vert,fragmentShader:ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ke.equirect_vert,fragmentShader:ke.equirect_frag},distance:{uniforms:li([xe.common,xe.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ke.distance_vert,fragmentShader:ke.distance_frag},shadow:{uniforms:li([xe.lights,xe.fog,{color:{value:new Xe(0)},opacity:{value:1}}]),vertexShader:ke.shadow_vert,fragmentShader:ke.shadow_frag}};Ji.physical={uniforms:li([Ji.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Fe},clearcoatNormalScale:{value:new Ee(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Fe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Fe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Fe},sheen:{value:0},sheenColor:{value:new Xe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Fe},transmissionSamplerSize:{value:new Ee},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Fe},attenuationDistance:{value:0},attenuationColor:{value:new Xe(0)},specularColor:{value:new Xe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Fe},anisotropyVector:{value:new Ee},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Fe}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag};var La={r:0,b:0,g:0},Mm=new Ne,Vu=new Fe;Vu.set(-1,0,0,0,1,0,0,0,1);function Sm(n,e,t,i,s,r){let o=new Xe(0),a=s===!0?0:1,l,c,h=null,u=0,f=null;function d(x){let M=x.isScene===!0?x.background:null;if(M&&M.isTexture){let y=x.backgroundBlurriness>0;M=e.get(M,y)}return M}function p(x){let M=!1,y=d(x);y===null?m(o,a):y&&y.isColor&&(m(y,1),M=!0);let S=n.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function v(x,M){let y=d(M);y&&y.isCubeTexture?(c===void 0&&(c=new De(new Cs(1,1,1),new Ge({name:"BackgroundCubeMaterial",uniforms:es(Ji.backgroundCube.uniforms),vertexShader:Ji.backgroundCube.vertexShader,fragmentShader:Ji.backgroundCube.fragmentShader,side:ui,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,w,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Mm.makeRotationFromEuler(M.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Vu),c.material.toneMapped=Je.getTransfer(y.colorSpace)!==ct,(h!==y||u!==y.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,h=y,u=y.version,f=n.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new De(new hn(2,2),new Ge({name:"BackgroundMaterial",uniforms:es(Ji.background.uniforms),vertexShader:Ji.background.vertexShader,fragmentShader:Ji.background.fragmentShader,side:Pn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Je.getTransfer(y.colorSpace)!==ct,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||u!==y.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=y,u=y.version,f=n.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function m(x,M){x.getRGB(La,Ec(n)),t.buffers.color.setClear(La.r,La.g,La.b,M,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,M=1){o.set(x),a=M,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(x){a=x,m(o,a)},render:p,addToRenderList:v,dispose:g}}function bm(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,o=!1;function a(C,L,N,P,O){let H=!1,B=u(C,P,N,L);r!==B&&(r=B,c(r.object)),H=d(C,P,N,O),H&&p(C,P,N,O),O!==null&&e.update(O,n.ELEMENT_ARRAY_BUFFER),(H||o)&&(o=!1,y(C,L,N,P),O!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(O).buffer))}function l(){return n.createVertexArray()}function c(C){return n.bindVertexArray(C)}function h(C){return n.deleteVertexArray(C)}function u(C,L,N,P){let O=P.wireframe===!0,H=i[L.id];H===void 0&&(H={},i[L.id]=H);let B=C.isInstancedMesh===!0?C.id:0,K=H[B];K===void 0&&(K={},H[B]=K);let k=K[N.id];k===void 0&&(k={},K[N.id]=k);let Y=k[O];return Y===void 0&&(Y=f(l()),k[O]=Y),Y}function f(C){let L=[],N=[],P=[];for(let O=0;O<t;O++)L[O]=0,N[O]=0,P[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:N,attributeDivisors:P,object:C,attributes:{},index:null}}function d(C,L,N,P){let O=r.attributes,H=L.attributes,B=0,K=N.getAttributes();for(let k in K)if(K[k].location>=0){let ee=O[k],ie=H[k];if(ie===void 0&&(k==="instanceMatrix"&&C.instanceMatrix&&(ie=C.instanceMatrix),k==="instanceColor"&&C.instanceColor&&(ie=C.instanceColor)),ee===void 0||ee.attribute!==ie||ie&&ee.data!==ie.data)return!0;B++}return r.attributesNum!==B||r.index!==P}function p(C,L,N,P){let O={},H=L.attributes,B=0,K=N.getAttributes();for(let k in K)if(K[k].location>=0){let ee=H[k];ee===void 0&&(k==="instanceMatrix"&&C.instanceMatrix&&(ee=C.instanceMatrix),k==="instanceColor"&&C.instanceColor&&(ee=C.instanceColor));let ie={};ie.attribute=ee,ee&&ee.data&&(ie.data=ee.data),O[k]=ie,B++}r.attributes=O,r.attributesNum=B,r.index=P}function v(){let C=r.newAttributes;for(let L=0,N=C.length;L<N;L++)C[L]=0}function m(C){g(C,0)}function g(C,L){let N=r.newAttributes,P=r.enabledAttributes,O=r.attributeDivisors;N[C]=1,P[C]===0&&(n.enableVertexAttribArray(C),P[C]=1),O[C]!==L&&(n.vertexAttribDivisor(C,L),O[C]=L)}function x(){let C=r.newAttributes,L=r.enabledAttributes;for(let N=0,P=L.length;N<P;N++)L[N]!==C[N]&&(n.disableVertexAttribArray(N),L[N]=0)}function M(C,L,N,P,O,H,B){B===!0?n.vertexAttribIPointer(C,L,N,O,H):n.vertexAttribPointer(C,L,N,P,O,H)}function y(C,L,N,P){v();let O=P.attributes,H=N.getAttributes(),B=L.defaultAttributeValues;for(let K in H){let k=H[K];if(k.location>=0){let Y=O[K];if(Y===void 0&&(K==="instanceMatrix"&&C.instanceMatrix&&(Y=C.instanceMatrix),K==="instanceColor"&&C.instanceColor&&(Y=C.instanceColor)),Y!==void 0){let ee=Y.normalized,ie=Y.itemSize,ye=e.get(Y);if(ye===void 0)continue;let $=ye.buffer,oe=ye.type,fe=ye.bytesPerElement,Se=oe===n.INT||oe===n.UNSIGNED_INT||Y.gpuType===Ko;if(Y.isInterleavedBufferAttribute){let ae=Y.data,Oe=ae.isInterleavedBuffer===!0?ae.stride:ae.itemSize,wt=Y.offset;if(ae.isInstancedInterleavedBuffer||ae.isInstancedBufferAttribute){for(let Pe=0;Pe<k.locationSize;Pe++)g(k.location+Pe,ae.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let Pe=0;Pe<k.locationSize;Pe++)m(k.location+Pe);n.bindBuffer(n.ARRAY_BUFFER,$);for(let Pe=0;Pe<k.locationSize;Pe++)M(k.location+Pe,ie/k.locationSize,oe,ee,Oe*fe,(wt+ie/k.locationSize*Pe)*fe,Se)}else{if(Y.isInstancedBufferAttribute){for(let ae=0;ae<k.locationSize;ae++)g(k.location+ae,Y.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let ae=0;ae<k.locationSize;ae++)m(k.location+ae);n.bindBuffer(n.ARRAY_BUFFER,$);for(let ae=0;ae<k.locationSize;ae++)M(k.location+ae,ie/k.locationSize,oe,ee,ie*fe,ie/k.locationSize*ae*fe,Se)}}else if(B!==void 0){let ee=B[K];if(ee!==void 0)switch(ee.length){case 2:n.vertexAttrib2fv(k.location,ee);break;case 3:n.vertexAttrib3fv(k.location,ee);break;case 4:n.vertexAttrib4fv(k.location,ee);break;default:n.vertexAttrib1fv(k.location,ee)}}}}x()}function S(){E();for(let C in i){let L=i[C];for(let N in L){let P=L[N];for(let O in P){let H=P[O];for(let B in H)h(H[B].object),delete H[B];delete P[O]}}delete i[C]}}function w(C){if(i[C.id]===void 0)return;let L=i[C.id];for(let N in L){let P=L[N];for(let O in P){let H=P[O];for(let B in H)h(H[B].object),delete H[B];delete P[O]}}delete i[C.id]}function _(C){for(let L in i){let N=i[L];for(let P in N){let O=N[P];if(O[C.id]===void 0)continue;let H=O[C.id];for(let B in H)h(H[B].object),delete H[B];delete O[C.id]}}}function b(C){for(let L in i){let N=i[L],P=C.isInstancedMesh===!0?C.id:0,O=N[P];if(O!==void 0){for(let H in O){let B=O[H];for(let K in B)h(B[K].object),delete B[K];delete O[H]}delete N[P],Object.keys(N).length===0&&delete i[L]}}}function E(){R(),o=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:E,resetDefaultState:R,dispose:S,releaseStatesOfGeometry:w,releaseStatesOfObject:b,releaseStatesOfProgram:_,initAttributes:v,enableAttribute:m,disableUnusedAttributes:x}}function wm(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];t.update(f,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Em(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==It&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let b=_===ai&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==Qe&&_!==Pt&&!b&&i.convert(_)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Le("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Le("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Le("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),p=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),x=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),M=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),S=n.getParameter(n.MAX_SAMPLES),w=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:x,maxVaryings:M,maxFragmentUniforms:y,maxSamples:S,samples:w}}function Tm(n){let e=this,t=null,i=0,s=!1,r=!1,o=new Oi,a=new Fe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,g=n.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{let x=r?0:i,M=x*4,y=g.clippingState||null;l.value=y,y=h(p,f,M,d);for(let S=0;S!==M;++S)y[S]=t[S];g.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,f,d,p){let v=u!==null?u.length:0,m=null;if(v!==0){if(m=l.value,p!==!0||m===null){let g=d+v*4,x=f.matrixWorldInverse;a.getNormalMatrix(x),(m===null||m.length<g)&&(m=new Float32Array(g));for(let M=0,y=d;M!==v;++M,y+=4)o.copy(u[M]).applyMatrix4(x,a),o.normal.toArray(m,y),m[y+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}var Nr=class extends ht{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new ur(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Cs(5,5,5),r=new Ge({name:"CubemapFromEquirect",uniforms:es(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:ui,blending:Zi});r.uniforms.tEquirect.value=t;let o=new De(s,r),a=t.minFilter;return t.minFilter===bt&&(t.minFilter=$e),new Is(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},Mu=256,Am=3,Rm=20,Wu=256,qu=16,Cm=3,Pm=new U,Im=new Xe,Na=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Is(1,10,null),this._boxMesh=new De(new Cs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=Pm}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(Im));let m=new Is(i,s,h);return m.position.copy(a),m.update(l,e),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=wu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=bu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Mu,bc(e))}_fromTexture(e,t){e.mapping===jn||e.mapping===Fs?this._setSize(e.image.length===0?Mu:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=Su(e,!1,!1),i=Math.log2(e)-Am;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Su(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===jn||e.mapping===Fs?(this._cubemapMaterial===null&&(this._cubemapMaterial=wu()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=bu()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Lm(),this._integrationMaterial=Dm());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/qu);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-Cm)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(Wu*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Nm());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}};function Su(n,e,t){return new Nr(n,{minFilter:bt,generateMipmaps:e,type:ai,colorSpace:Xn,depthBuffer:t})}function Fr(n,e,t){return new Ge({name:n,uniforms:e,vertexShader:ke.cube_vert,fragmentShader:t,side:ui,blending:Zi,depthTest:!1,depthWrite:!1})}function Lm(){return Fr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Wu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Dm(){return Fr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:qu}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Nm(){return Fr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Rm}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function bu(){return Fr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function wu(){return Fr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Fm(n){let e=new WeakMap,t=new WeakMap,i=null;function s(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Yo||d===$o)if(e.has(f)){let p=e.get(f).texture;return a(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let v=new Nr(p.height);return v.fromEquirectangularTexture(n,f),e.set(f,v),f.addEventListener("dispose",c),a(v.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===Yo||d===$o,v=d===jn||d===Fs;if(p||v){let m=t.get(f),g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return i===null&&(i=new Na(n)),m=p?i.fromEquirectangular(f,m):i.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,t.set(f,m),m.texture;if(m!==void 0)return m.texture;{let x=f.image;return p&&x&&x.height>0||v&&x&&l(x)?(i===null&&(i=new Na(n)),m=p?i.fromEquirectangular(f):i.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,t.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function a(f,d){return d===Yo?f.mapping=jn:d===$o&&(f.mapping=Fs),f}function l(f){let d=0,p=6;for(let v=0;v<p;v++)f[v]!==void 0&&d++;return d===p}function c(f){let d=f.target;d.removeEventListener("dispose",c);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function Um(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&ir("WebGLRenderer: "+i+" extension not supported."),s}}}function Om(n,e,t,i){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let v=r.get(p);v&&(e.remove(v),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,v){return s[v.id]!==void 0||(v.addEventListener("dispose",a),s[v.id]=new WeakRef(v),o.register(v,v.id,v),t.memory.geometries++),v}function h(p){let v=p.attributes;for(let m in v)e.update(v[m],n.ARRAY_BUFFER)}function u(p){let v=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let x=v!==null?v.array.length:m.array.length/3-1,M=m.count>=65535?$n:Yn,y=new M(Math.ceil(x/3)*6,1),S=y.array;if(v!==null){let _=v.array;g=v.version;for(let b=0,E=0;b<x;b+=3){let R=_[b+0],C=_[b+1],L=_[b+2];S[E++]=R,S[E++]=C,S[E++]=C,S[E++]=L,S[E++]=L,S[E++]=R}}else{g=m.version;for(let _=0,b=0;_<x;_+=3){let E=_+0,R=_+1,C=_+2;S[b++]=E,S[b++]=R,S[b++]=R,S[b++]=C,S[b++]=C,S[b++]=E}}y.version=g;let w=r.get(p);w&&e.remove(w),r.set(p,y)}function f(p){let v=r.get(p);if(v){let m=p.index;m!==null&&v.version<m.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in s){let v=s[p].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function zm(n,e,t){let i;function s(u){i=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,f){n.drawElements(i,f,r,u*o),t.update(f,i,1)}function c(u,f,d){d!==0&&(n.drawElementsInstanced(i,f,r,u*o,d),t.update(f,i,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let v=0;for(let m=0;m<d;m++)v+=f[m];t.update(v,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Bm(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:Ue("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Hm(n,e,t){let i=new WeakMap,s=new Be;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(a);if(f===void 0||f.count!==u){let E=function(){_.dispose(),i.delete(a),a.removeEventListener("dispose",E)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],x=a.morphAttributes.color||[],M=0;d===!0&&(M=1),p===!0&&(M=2),v===!0&&(M=3);let y=a.attributes.position.count*M,S=1;y>e.maxTextureSize&&(S=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let w=new Float32Array(y*S*4*u),_=new Ts(w,y,S,u);_.type=Pt,_.needsUpdate=!0;let b=M*4;for(let R=0;R<u;R++){let C=m[R],L=g[R],N=x[R],P=y*S*4*R;for(let O=0;O<C.count;O++){let H=O*b;d===!0&&(s.fromBufferAttribute(C,O),w[P+H+0]=s.x,w[P+H+1]=s.y,w[P+H+2]=s.z,w[P+H+3]=0),p===!0&&(s.fromBufferAttribute(L,O),w[P+H+4]=s.x,w[P+H+5]=s.y,w[P+H+6]=s.z,w[P+H+7]=0),v===!0&&(s.fromBufferAttribute(N,O),w[P+H+8]=s.x,w[P+H+9]=s.y,w[P+H+10]=s.z,w[P+H+11]=N.itemSize===4?s.w:1)}}f={count:u,texture:_,size:new Ee(y,S)},i.set(a,f),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let d=0;for(let v=0;v<c.length;v++)d+=c[v];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",p),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function km(n,e,t,i,s){let r=new WeakMap;function o(c){let h=s.render.frame,u=c.geometry,f=e.get(c,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var Gm={[rc]:"LINEAR_TONE_MAPPING",[oc]:"REINHARD_TONE_MAPPING",[ac]:"CINEON_TONE_MAPPING",[lc]:"ACES_FILMIC_TONE_MAPPING",[hc]:"AGX_TONE_MAPPING",[uc]:"NEUTRAL_TONE_MAPPING",[cc]:"CUSTOM_TONE_MAPPING"};function Vm(n,e,t,i,s,r){let o=new ht(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Tt;h.setAttribute("position",new Ce([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ce([0,2,0,0,2,0],2));let u=new Ps({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new De(h,u),d=new jt(-1,1,1,-1,0,1),p=null,v=null,m=!1,g,x=null,M=[],y=!1;this.setSize=function(S,w){o.setSize(S,w),a!==null&&a.setSize(S,w),l!==null&&l.setSize(S,w);for(let _=0;_<M.length;_++){let b=M[_];b.setSize&&b.setSize(S,w)}},this.setEffects=function(S){M=S,y=M.length>0&&M[0].isRenderPass===!0;let w=o.width,_=o.height;M.length>0&&a===null&&(a=new ht(w,_,{type:ai,depthBuffer:!1,stencilBuffer:!1}),l=new ht(w,_,{type:ai,depthBuffer:!1,stencilBuffer:!1}));let b=s===!0&&M.some(E=>E.needsDepthTexture===!0);b!==(o.depthTexture!==null)&&(b===!0&&c===null&&(c=new gi(w,_),r===!0&&(c.format=un,c.type=Qn)),o.dispose(),o.depthTexture=b?c:null,o.resolveDepthBuffer=b,o.storeMultisampledDepthBuffer=b);for(let E=0;E<M.length;E++){let R=M[E];R.setSize&&R.setSize(w,_),b&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(c)}},this.begin=function(S,w){if(m||S.toneMapping===Pi&&M.length===0)return!1;if(x=w,w!==null){let _=w.width,b=w.height;(o.width!==_||o.height!==b)&&this.setSize(_,b)}return y===!1&&S.setRenderTarget(o),g=S.toneMapping,S.toneMapping=Pi,!0},this.hasRenderPass=function(){return y},this.end=function(S,w){S.toneMapping=g,m=!0;let _=o,b=a;for(let E=0;E<M.length;E++){let R=M[E];R.enabled!==!1&&(R.render(S,b,_,w),R.needsSwap!==!1&&(_=b,b=b===a?l:a))}if(p!==S.outputColorSpace||v!==S.toneMapping){p=S.outputColorSpace,v=S.toneMapping,u.defines={},Je.getTransfer(p)===ct&&(u.defines.SRGB_TRANSFER="");let E=Gm[v];E&&(u.defines[E]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,S.setRenderTarget(x),S.render(f,d),x=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Xu=new mi,Yu=new gi(1,1),$u=new fr(1),Zu=new Ts,Ku=new lr,Ju=new ur,Eu=[],Tu=[],Au=new Float32Array(16),Ru=new Float32Array(9),Cu=new Float32Array(4);function Hs(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Eu[s];if(r===void 0&&(r=new Float32Array(s),Eu[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function Wt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function qt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Ua(n,e){let t=Tu[e];t===void 0&&(t=new Int32Array(e),Tu[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Wm(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function qm(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;n.uniform2fv(this.addr,e),qt(t,e)}}function Xm(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Wt(t,e))return;n.uniform3fv(this.addr,e),qt(t,e)}}function Ym(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;n.uniform4fv(this.addr,e),qt(t,e)}}function $m(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Wt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),qt(t,e)}else{if(Wt(t,i))return;Cu.set(i),n.uniformMatrix2fv(this.addr,!1,Cu),qt(t,i)}}function Zm(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Wt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),qt(t,e)}else{if(Wt(t,i))return;Ru.set(i),n.uniformMatrix3fv(this.addr,!1,Ru),qt(t,i)}}function Km(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Wt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),qt(t,e)}else{if(Wt(t,i))return;Au.set(i),n.uniformMatrix4fv(this.addr,!1,Au),qt(t,i)}}function Jm(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function jm(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;n.uniform2iv(this.addr,e),qt(t,e)}}function Qm(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;n.uniform3iv(this.addr,e),qt(t,e)}}function eg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;n.uniform4iv(this.addr,e),qt(t,e)}}function tg(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function ig(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Wt(t,e))return;n.uniform2uiv(this.addr,e),qt(t,e)}}function ng(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Wt(t,e))return;n.uniform3uiv(this.addr,e),qt(t,e)}}function sg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Wt(t,e))return;n.uniform4uiv(this.addr,e),qt(t,e)}}function Oa(n){return n.version===0&&(n.compareFunction=yc,n.needsUpdate=!0),n}function rg(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Oa(Yu):r=Xu,t.setTexture2D(e||r,s)}function og(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Ku,s)}function ag(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Oa($u):r=Ju,t.setTextureCube(e||r,s)}function lg(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Zu,s)}function cg(n){switch(n){case 5126:return Wm;case 35664:return qm;case 35665:return Xm;case 35666:return Ym;case 35674:return $m;case 35675:return Zm;case 35676:return Km;case 5124:case 35670:return Jm;case 35667:case 35671:return jm;case 35668:case 35672:return Qm;case 35669:case 35673:return eg;case 5125:return tg;case 36294:return ig;case 36295:return ng;case 36296:return sg;case 35678:case 36198:case 36298:case 36306:case 35682:return rg;case 35679:case 36299:case 36307:return og;case 35680:case 36300:case 36308:case 36293:return ag;case 36289:case 36303:case 36311:case 36292:return lg}}function hg(n,e){n.uniform1fv(this.addr,e)}function ug(n,e){let t=Hs(e,this.size,2);n.uniform2fv(this.addr,t)}function fg(n,e){let t=Hs(e,this.size,3);n.uniform3fv(this.addr,t)}function dg(n,e){let t=Hs(e,this.size,4);n.uniform4fv(this.addr,t)}function pg(n,e){let t=Hs(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function mg(n,e){let t=Hs(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function gg(n,e){let t=Hs(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function vg(n,e){n.uniform1iv(this.addr,e)}function xg(n,e){n.uniform2iv(this.addr,e)}function _g(n,e){n.uniform3iv(this.addr,e)}function yg(n,e){n.uniform4iv(this.addr,e)}function Mg(n,e){n.uniform1uiv(this.addr,e)}function Sg(n,e){n.uniform2uiv(this.addr,e)}function bg(n,e){n.uniform3uiv(this.addr,e)}function wg(n,e){n.uniform4uiv(this.addr,e)}function Eg(n,e,t){let i=this.cache,s=e.length,r=Ua(t,s);Wt(i,r)||(n.uniform1iv(this.addr,r),qt(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=Oa(Yu):o=Xu;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function Tg(n,e,t){let i=this.cache,s=e.length,r=Ua(t,s);Wt(i,r)||(n.uniform1iv(this.addr,r),qt(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Ku,r[o])}function Ag(n,e,t){let i=this.cache,s=e.length,r=Ua(t,s);Wt(i,r)||(n.uniform1iv(this.addr,r),qt(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=Oa($u):o=Ju;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function Rg(n,e,t){let i=this.cache,s=e.length,r=Ua(t,s);Wt(i,r)||(n.uniform1iv(this.addr,r),qt(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Zu,r[o])}function Cg(n){switch(n){case 5126:return hg;case 35664:return ug;case 35665:return fg;case 35666:return dg;case 35674:return pg;case 35675:return mg;case 35676:return gg;case 5124:case 35670:return vg;case 35667:case 35671:return xg;case 35668:case 35672:return _g;case 35669:case 35673:return yg;case 5125:return Mg;case 36294:return Sg;case 36295:return bg;case 36296:return wg;case 35678:case 36198:case 36298:case 36306:case 35682:return Eg;case 35679:case 36299:case 36307:return Tg;case 35680:case 36300:case 36308:case 36293:return Ag;case 36289:case 36303:case 36311:case 36292:return Rg}}var Ic=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=cg(t.type)}},Lc=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Cg(t.type)}},Dc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},Cc=/(\w+)(\])?(\[|\.)?/g;function Pu(n,e){n.seq.push(e),n.map[e.id]=e}function Pg(n,e,t){let i=n.name,s=i.length;for(Cc.lastIndex=0;;){let r=Cc.exec(i),o=Cc.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Pu(t,c===void 0?new Ic(a,n,e):new Lc(a,n,e));break}else{let u=t.map[a];u===void 0&&(u=new Dc(a),Pu(t,u)),t=u}}}var Bs=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);Pg(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function Iu(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Ig=37297,Lg=0;function Dg(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var Lu=new Fe;function Ng(n){Je._getMatrix(Lu,Je.workingColorSpace,n);let e=`mat3( ${Lu.elements.map(t=>t.toFixed(4))} )`;switch(Je.getTransfer(n)){case or:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return Le("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Du(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Dg(n.getShaderSource(e),a)}else return r}function Fg(n,e){let t=Ng(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Ug={[rc]:"Linear",[oc]:"Reinhard",[ac]:"Cineon",[lc]:"ACESFilmic",[hc]:"AgX",[uc]:"Neutral",[cc]:"Custom"};function Og(n,e){let t=Ug[e];return t===void 0?(Le("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Da=new U;function zg(){Je.getLuminanceCoefficients(Da);let n=Da.x.toFixed(4),e=Da.y.toFixed(4),t=Da.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Bg(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Dr).join(`
`)}function Hg(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function kg(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function Dr(n){return n!==""}function Nu(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Fu(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Gg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Nc(n){return n.replace(Gg,Vg)}function Vg(n,e){let t=ke[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Nc(t)}var Wg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Uu(n){return n.replace(Wg,qg)}function qg(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ou(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Xg={[Mr]:"SHADOWMAP_TYPE_PCF",[Ls]:"SHADOWMAP_TYPE_VSM"};function Yg(n){return Xg[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var $g={[Fs]:"ENVMAP_MODE_REFRACTION"};function Zg(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":$g[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Kg={[sc]:"ENVMAP_BLENDING_MULTIPLY",[Qh]:"ENVMAP_BLENDING_MIX",[eu]:"ENVMAP_BLENDING_ADD"};function Jg(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":Kg[n.combine]||"ENVMAP_BLENDING_NONE"}function jg(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Yg(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Zg(t),u=Jg(t),f=Bg(t),d=Hg(r),p=s.createProgram(),v,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Dr).join(`
`),v.length>0&&(v+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Dr).join(`
`),m.length>0&&(m+=`
`)):(v=[Ou(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Dr).join(`
`),m=[Ou(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Pi?"#define TONE_MAPPING":"",t.toneMapping!==Pi?ke.tonemapping_pars_fragment:"",t.toneMapping!==Pi?Og("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ke.colorspace_pars_fragment,Fg("linearToOutputTexel",t.outputColorSpace),zg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Dr).join(`
`)),o=Nc(o),o=Nu(o,t),o=Fu(o,t),a=Nc(a),a=Nu(a,t),a=Fu(a,t),o=Uu(o),a=Uu(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,v=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,m=["#define varying in",t.glslVersion===Ir?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ir?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let x=g+v+o,M=g+m+a,y=Iu(s,s.VERTEX_SHADER,x),S=Iu(s,s.FRAGMENT_SHADER,M);s.attachShader(p,y),s.attachShader(p,S),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function w(R){if(n.debug.checkShaderErrors){let C=s.getProgramInfoLog(p)||"",L=s.getShaderInfoLog(y)||"",N=s.getShaderInfoLog(S)||"",P=C.trim(),O=L.trim(),H=N.trim(),B=!0,K=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,y,S);else{let k=Du(s,y,"vertex"),Y=Du(s,S,"fragment");Ue("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+P+`
`+k+`
`+Y)}else P!==""?Le("WebGLProgram: Program Info Log:",P):(O===""||H==="")&&(K=!1);K&&(R.diagnostics={runnable:B,programLog:P,vertexShader:{log:O,prefix:v},fragmentShader:{log:H,prefix:m}})}s.deleteShader(y),s.deleteShader(S),_=new Bs(s,p),b=kg(s,p)}let _;this.getUniforms=function(){return _===void 0&&w(this),_};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(p,Ig)),E},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Lg++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=S,this}var Qg=0,Fc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Uc(e),t.set(e,i)),i}},Uc=class{constructor(e){this.id=Qg++,this.code=e,this.usedTimes=0}};function ev(n){return n===fi||n===Ar||n===Rr}function tv(n,e,t,i,s,r){let o=new hr,a=new Fc,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,b,E,R,C,L){let N=R.fog,P=C.geometry,O=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?R.environment:null,H=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,B=e.get(_.envMap||O,H),K=f[_.type],k=i.precision;_.precision!==null&&(k=i.getMaxPrecision(_.precision),k!==_.precision&&Le("WebGLProgram.getParameters:",_.precision,"not supported, using",k,"instead."));let Y=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,ee=Y!==void 0?Y.length:0,ie=0;P.morphAttributes.position!==void 0&&(ie=1),P.morphAttributes.normal!==void 0&&(ie=2),P.morphAttributes.color!==void 0&&(ie=3);let ye,$,oe,fe;if(K){let ve=Ji[K];ye=ve.vertexShader,$=ve.fragmentShader}else{ye=_.vertexShader,$=_.fragmentShader;let ve=a.getVertexShaderStage(_),ft=a.getFragmentShaderStage(_);a.update(_,ve,ft),oe=ve.id,fe=ft.id}let Se=n.getRenderTarget(),ae=n.state.buffers.depth.getReversed(),Oe=C.isInstancedMesh===!0,wt=C.isBatchedMesh===!0,Pe=!!_.map,nt=!!_.matcap,rt=!!B,We=rt&&B.isPMREMTexture===!0,mt=!!_.aoMap,Nt=!!_.lightMap,kt=!!_.bumpMap&&_.wireframe===!1,xt=!!_.normalMap,bi=!!_.displacementMap,zt=!!_.emissiveMap,di=!!_.metalnessMap,wi=!!_.roughnessMap,Ei=_.anisotropy>0,z=_.clearcoat>0,Ti=_.diffuseRoughness>0,Mt=_.dispersion>0,St=_.retroreflectivity>0,ge=_.iridescence>0,Gt=_.sheen>0,Ie=_.transmission>0,ze=Ei&&!!_.anisotropyMap,I=z&&!!_.clearcoatMap,T=z&&!!_.clearcoatNormalMap,W=z&&!!_.clearcoatRoughnessMap,ne=Ti&&!!_.diffuseRoughnessMap,te=ge&&!!_.iridescenceMap,le=ge&&!!_.iridescenceThicknessMap,pe=Gt&&!!_.sheenColorMap,J=Gt&&!!_.sheenRoughnessMap,j=!!_.specularMap,he=!!_.specularColorMap,D=!!_.specularIntensityMap,Q=Ie&&!!_.transmissionMap,Z=Ie&&!!_.thicknessMap,ue=!!_.gradientMap,re=!!_.alphaMap,ce=_.alphaTest>0,Ae=!!_.alphaHash,qe=!!_.extensions,se=Pi;_.toneMapped&&(Se===null||Se.isXRRenderTarget===!0)&&(se=n.toneMapping);let Re=We?B.isCompressedCubeTexture?B.image[0].mipmaps:B.mipmaps:null,Ve={shaderID:K,shaderType:_.type,shaderName:_.name,vertexShader:ye,fragmentShader:$,defines:_.defines,customVertexShaderID:oe,customFragmentShaderID:fe,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:k,batching:wt,batchingColor:wt&&C._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&C.instanceColor!==null,instancingMorph:Oe&&C.morphTexture!==null,outputColorSpace:Se===null?n.outputColorSpace:Se.isXRRenderTarget===!0?Se.texture.colorSpace:Je.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Pe,matcap:nt,envMap:rt,envMapMode:rt&&B.mapping,envMapPMREM:We,envMapMaxLod:We?Re.length-1:null,envMapSize:We?Re[0].width:null,aoMap:mt,lightMap:Nt,bumpMap:kt,normalMap:xt,displacementMap:bi,emissiveMap:zt,normalMapObjectSpace:xt&&_.normalMapType===nu,normalMapTangentSpace:xt&&_.normalMapType===_c,packedNormalMap:xt&&_.normalMapType===_c&&ev(_.normalMap.format),metalnessMap:di,roughnessMap:wi,anisotropy:Ei,anisotropyMap:ze,clearcoat:z,clearcoatMap:I,clearcoatNormalMap:T,clearcoatRoughnessMap:W,diffuseRoughness:Ti,diffuseRoughnessMap:ne,dispersion:Mt,retroreflection:St,iridescence:ge,iridescenceMap:te,iridescenceThicknessMap:le,sheen:Gt,sheenColorMap:pe,sheenRoughnessMap:J,specularMap:j,specularColorMap:he,specularIntensityMap:D,transmission:Ie,transmissionMap:Q,thicknessMap:Z,gradientMap:ue,opaque:_.transparent===!1&&_.blending===Ds&&_.alphaToCoverage===!1,alphaMap:re,alphaTest:ce,alphaHash:Ae,combine:_.combine,mapUv:Pe&&d(_.map.channel),aoMapUv:mt&&d(_.aoMap.channel),lightMapUv:Nt&&d(_.lightMap.channel),bumpMapUv:kt&&d(_.bumpMap.channel),normalMapUv:xt&&d(_.normalMap.channel),displacementMapUv:bi&&d(_.displacementMap.channel),emissiveMapUv:zt&&d(_.emissiveMap.channel),metalnessMapUv:di&&d(_.metalnessMap.channel),roughnessMapUv:wi&&d(_.roughnessMap.channel),anisotropyMapUv:ze&&d(_.anisotropyMap.channel),clearcoatMapUv:I&&d(_.clearcoatMap.channel),clearcoatNormalMapUv:T&&d(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&d(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ne&&d(_.diffuseRoughnessMap.channel),iridescenceMapUv:te&&d(_.iridescenceMap.channel),iridescenceThicknessMapUv:le&&d(_.iridescenceThicknessMap.channel),sheenColorMapUv:pe&&d(_.sheenColorMap.channel),sheenRoughnessMapUv:J&&d(_.sheenRoughnessMap.channel),specularMapUv:j&&d(_.specularMap.channel),specularColorMapUv:he&&d(_.specularColorMap.channel),specularIntensityMapUv:D&&d(_.specularIntensityMap.channel),transmissionMapUv:Q&&d(_.transmissionMap.channel),thicknessMapUv:Z&&d(_.thicknessMap.channel),alphaMapUv:re&&d(_.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(xt||Ei),vertexNormals:!!P.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!P.attributes.uv&&(Pe||re),fog:!!N,useFog:_.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||P.attributes.normal===void 0&&xt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ae,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:ie,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:L.filter(ve=>ve.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&E.length>0,shadowMapType:n.shadowMap.type,toneMapping:se,decodeVideoTexture:Pe&&_.map.isVideoTexture===!0&&Je.getTransfer(_.map.colorSpace)===ct,decodeVideoTextureEmissive:zt&&_.emissiveMap.isVideoTexture===!0&&Je.getTransfer(_.emissiveMap.colorSpace)===ct,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===At,flipSided:_.side===ui,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:qe&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(qe&&_.extensions.multiDraw===!0||wt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Ve.vertexUv1s=l.has(1),Ve.vertexUv2s=l.has(2),Ve.vertexUv3s=l.has(3),l.clear(),Ve}function v(_){let b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(let E in _.defines)b.push(E),b.push(_.defines[E]);return _.isRawShaderMaterial===!1&&(m(b,_),g(b,_),b.push(n.outputColorSpace)),b.push(_.customProgramCacheKey),b.join()}function m(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapPMREM),_.push(b.envMapMaxLod),_.push(b.envMapSize),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.diffuseRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.numSunLights),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numSunLightShadows),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbes),_.push(b.numLightProbeGrids),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function g(_,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function x(_){let b=f[_.type],E;if(b){let R=Ji[b];E=xu.clone(R.uniforms)}else E=_.uniforms;return E}function M(_,b){let E=h.get(b);return E!==void 0?++E.usedTimes:(E=new jg(n,b,_,s),c.push(E),h.set(b,E)),E}function y(_){if(--_.usedTimes===0){let b=c.indexOf(_);c[b]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function S(_){a.remove(_)}function w(){a.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:x,acquireProgram:M,releaseProgram:y,releaseShaderCache:S,programs:c,dispose:w}}function iv(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function nv(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function zu(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Bu(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,p,v,m,g){let x=n[e];return x===void 0?(x={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:v,renderOrder:f.renderOrder,z:m,group:g},n[e]=x):(x.id=f.id,x.object=f,x.geometry=d,x.material=p,x.materialVariant=o(f),x.groupOrder=v,x.renderOrder=f.renderOrder,x.z=m,x.group=g),e++,x}function l(f,d,p,v,m,g,x){x.reversedDepth===!0&&(m=-m);let M=a(f,d,p,v,m,g);p.transmission>0?i.push(M):p.transparent===!0?s.push(M):t.push(M)}function c(f,d,p,v,m,g){let x=a(f,d,p,v,m,g);p.transmission>0?i.unshift(x):p.transparent===!0?s.unshift(x):t.unshift(x)}function h(f,d){t.length>1&&t.sort(f||nv),i.length>1&&i.sort(d||zu),s.length>1&&s.sort(d||zu)}function u(){for(let f=e,d=n.length;f<d;f++){let p=n[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function sv(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new Bu,n.set(i,[o])):s>=r.length?(o=new Bu,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function rv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new U,color:new Xe};break;case"SpotLight":t={position:new U,direction:new U,color:new Xe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new U,color:new Xe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new U,skyColor:new Xe,groundColor:new Xe};break;case"RectAreaLight":t={color:new Xe,position:new U,halfWidth:new U,halfHeight:new U};break}return n[e.id]=t,t}}}function ov(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var av=0;function lv(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function cv(n){let e=new rv,t=ov(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new U);let s=new U,r=new Ne,o=new Ne;function a(c){let h=0,u=0,f=0;for(let L=0;L<9;L++)i.probe[L].set(0,0,0);let d=0,p=0,v=0,m=0,g=0,x=0,M=0,y=0,S=0,w=0,_=0,b=0,E=0,R=0;c.sort(lv);for(let L=0,N=c.length;L<N;L++){let P=c[L],O=P.color,H=P.intensity,B=P.distance,K=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===fi?K=P.shadow.map.texture:K=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=O.r*H,u+=O.g*H,f+=O.b*H;else if(P.isLightProbe){for(let k=0;k<9;k++)i.probe[k].addScaledVector(P.sh.coefficients[k],H);R++}else if(P.isSunLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let Y=P.shadow,ee=t.get(P);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),i.sunShadow[p]=ee,i.sunShadowMap[p]=K;let ie=Y.getViewportCount();for(let ye=0;ye<ie;ye++)i.sunShadowMatrix[v+ye]=Y.getMatrix(ye),i.sunShadowCascade[v+ye]=Y._cascadeData[ye];v+=ie,p++}i.sun[d]=k,d++}else if(P.isDirectionalLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let Y=P.shadow,ee=t.get(P);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize=Y.mapSize,i.directionalShadow[m]=ee,i.directionalShadowMap[m]=K,i.directionalShadowMatrix[m]=P.shadow.matrix,S++}i.directional[m]=k,m++}else if(P.isSpotLight){let k=e.get(P);k.position.setFromMatrixPosition(P.matrixWorld),k.color.copy(O).multiplyScalar(H),k.distance=B,k.coneCos=Math.cos(P.angle),k.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),k.decay=P.decay,i.spot[x]=k;let Y=P.shadow;if(P.map&&(i.spotLightMap[b]=P.map,b++,Y.updateMatrices(P),P.castShadow&&E++),i.spotLightMatrix[x]=Y.matrix,P.castShadow){let ee=t.get(P);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize=Y.mapSize,i.spotShadow[x]=ee,i.spotShadowMap[x]=K,_++}x++}else if(P.isRectAreaLight){let k=e.get(P);k.color.copy(O).multiplyScalar(H),k.halfWidth.set(P.width*.5,0,0),k.halfHeight.set(0,P.height*.5,0),i.rectArea[M]=k,M++}else if(P.isPointLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),k.distance=P.distance,k.decay=P.decay,P.castShadow){let Y=P.shadow,ee=t.get(P);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize=Y.mapSize,ee.shadowCameraNear=Y.camera.near,ee.shadowCameraFar=Y.camera.far,i.pointShadow[g]=ee,i.pointShadowMap[g]=K,i.pointShadowMatrix[g]=P.shadow.matrix,w++}i.point[g]=k,g++}else if(P.isHemisphereLight){let k=e.get(P);k.skyColor.copy(P.color).multiplyScalar(H),k.groundColor.copy(P.groundColor).multiplyScalar(H),i.hemi[y]=k,y++}}M>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=xe.LTC_FLOAT_1,i.rectAreaLTC2=xe.LTC_FLOAT_2):(i.rectAreaLTC1=xe.LTC_HALF_1,i.rectAreaLTC2=xe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let C=i.hash;(C.sunLength!==d||C.directionalLength!==m||C.pointLength!==g||C.spotLength!==x||C.rectAreaLength!==M||C.hemiLength!==y||C.numSunShadows!==p||C.numDirectionalShadows!==S||C.numPointShadows!==w||C.numSpotShadows!==_||C.numSpotMaps!==b||C.numLightProbes!==R)&&(i.sun.length=d,i.directional.length=m,i.spot.length=x,i.rectArea.length=M,i.point.length=g,i.hemi.length=y,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=S,i.directionalShadowMap.length=S,i.directionalShadowMatrix.length=S,i.pointShadow.length=w,i.pointShadowMap.length=w,i.pointShadowMatrix.length=w,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+b-E,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=E,i.numLightProbes=R,C.sunLength=d,C.directionalLength=m,C.pointLength=g,C.spotLength=x,C.rectAreaLength=M,C.hemiLength=y,C.numSunShadows=p,C.numDirectionalShadows=S,C.numPointShadows=w,C.numSpotShadows=_,C.numSpotMaps=b,C.numLightProbes=R,i.version=av++)}function l(c,h){let u=0,f=0,d=0,p=0,v=0,m=0,g=h.matrixWorldInverse;for(let x=0,M=c.length;x<M;x++){let y=c[x];if(y.isSunLight){let S=i.sun[u];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(g),u++}else if(y.isDirectionalLight){let S=i.directional[f];S.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),f++}else if(y.isSpotLight){let S=i.spot[p];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(g),S.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let S=i.rectArea[v];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(g),o.identity(),r.copy(y.matrixWorld),r.premultiply(g),o.extractRotation(r),S.halfWidth.set(y.width*.5,0,0),S.halfHeight.set(0,y.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),v++}else if(y.isPointLight){let S=i.point[d];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){let S=i.hemi[m];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:i}}function Hu(n){let e=new cv(n),t=[],i=[],s=[];function r(u){h.camera=u,t.length=0,i.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):t.push(u)}function a(u){i.push(u)}function l(){e.setup(t),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function hv(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Hu(n),e.set(s,[a])):r>=o.length?(a=new Hu(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var uv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fv=`uniform sampler2D shadow_pass;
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
}`,dv=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],pv=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],ku=new Ne,Lr=new U,Pc=new U;function mv(n,e,t){let i=new $i,s=new Ee,r=new Ee,o=new Be,a=new Do,l=new No,c={},h=t.maxTextureSize,u={[Pn]:ui,[ui]:Pn,[At]:At},f=new Ge({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ee},radius:{value:4}},vertexShader:uv,fragmentShader:fv}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Tt;p.setAttribute("position",new Ft(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new De(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Mr;let g=this.type;this.render=function(w,_,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;this.type===Uh&&(Le("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Mr);let E=n.getRenderTarget(),R=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),L=n.state;L.setBlending(Zi),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let N=g!==this.type;N&&_.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(O=>O.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,O=w.length;P<O;P++){let H=w[P],B=H.shadow;if(B===void 0){Le("WebGLShadowMap:",H,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);let K=B.getFrameExtents();s.multiply(K),r.copy(B.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,B.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,B.mapSize.y=r.y));let k=n.state.buffers.depth.getReversed();if(B.camera._reversedDepth=k,B.map===null||N===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===Ls){if(H.isPointLight){Le("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new ht(s.x,s.y,{format:fi,type:ai,minFilter:$e,magFilter:$e,generateMipmaps:!1}),B.map.texture.name=H.name+".shadowMap",B.map.depthTexture=new gi(s.x,s.y,Pt),B.map.depthTexture.name=H.name+".shadowMapDepth",B.map.depthTexture.format=ln,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=at,B.map.depthTexture.magFilter=at}else H.isPointLight?(B.map=new Nr(s.x),B.map.depthTexture=new fr(s.x,Hi)):(B.map=new ht(s.x,s.y),B.map.depthTexture=new gi(s.x,s.y,Hi)),B.map.depthTexture.name=H.name+".shadowMap",B.map.depthTexture.format=ln,this.type===Mr?(B.map.depthTexture.compareFunction=k?Pr:Cr,B.map.depthTexture.minFilter=$e,B.map.depthTexture.magFilter=$e):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=at,B.map.depthTexture.magFilter=at);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);let Y=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();H.isPointLight!==!0&&B.updateMatrices(H,b);let ee=(B.camera.layers.mask&4294967294)!==0?B.camera.layers:b.layers;for(let ie=0;ie<Y;ie++){let ye=B.getCamera(ie);if(H.isPointLight){let $=B.camera,oe=B.matrix,fe=H.distance||$.far;fe!==$.far&&($.far=fe,$.updateProjectionMatrix()),Lr.setFromMatrixPosition(H.matrixWorld),$.position.copy(Lr),Pc.copy($.position),Pc.add(dv[ie]),$.up.copy(pv[ie]),$.lookAt(Pc),$.updateMatrixWorld(),oe.makeTranslation(-Lr.x,-Lr.y,-Lr.z),ku.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),B._frustum.setFromProjectionMatrix(ku,$.coordinateSystem,$.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)n.setRenderTarget(B.map,ie),n.clear();else{ie===0&&(n.setRenderTarget(B.map),n.clear());let $=B.getViewport(ie);o.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),L.viewport(o)}i=B.getFrustum(ie),y(_,b,ye,H,ee,this.type)}B.isPointLightShadow!==!0&&this.type===Ls&&x(B,b),B.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(E,R,C)};function x(w,_){let b=e.update(v);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new ht(s.x,s.y,{format:fi,type:ai}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),f.uniforms.shadow_pass.value=w.map.depthTexture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(_,null,b,f,v,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(_,null,b,d,v,null)}function M(w,_,b,E){let R=null,C=b.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(C!==void 0)R=C;else if(R=b.isPointLight===!0?l:a,n.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let L=R.uuid,N=_.uuid,P=c[L];P===void 0&&(P={},c[L]=P);let O=P[N];O===void 0&&(O=R.clone(),P[N]=O,_.addEventListener("dispose",S)),R=O}if(R.visible=_.visible,R.wireframe=_.wireframe,E===Ls?R.side=_.shadowSide!==null?_.shadowSide:_.side:R.side=_.shadowSide!==null?_.shadowSide:u[_.side],R.alphaMap=_.alphaMap,R.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,R.map=_.map,R.clipShadows=_.clipShadows,R.clippingPlanes=_.clippingPlanes,R.clipIntersection=_.clipIntersection,R.displacementMap=_.displacementMap,R.displacementScale=_.displacementScale,R.displacementBias=_.displacementBias,R.wireframeLinewidth=_.wireframeLinewidth,R.linewidth=_.linewidth,b.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let L=n.properties.get(R);L.light=b}return R}function y(w,_,b,E,R,C){if(w.visible===!1)return;if(w.layers.test(R)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&C===Ls)&&(!w.frustumCulled||(w.intersectsFrustum?w.intersectsFrustum(i):w.isSprite?i.intersectsSprite(w):i.intersectsObject(w)))){w.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,w.matrixWorld);let P=e.update(w),O=w.material;if(Array.isArray(O)){let H=P.groups;for(let B=0,K=H.length;B<K;B++){let k=H[B],Y=O[k.materialIndex];if(Y&&Y.visible){let ee=M(w,Y,E,C);w.onBeforeShadow(n,w,_,b,P,ee,k),n.renderBufferDirect(b,null,P,ee,w,k),w.onAfterShadow(n,w,_,b,P,ee,k)}}}else if(O.visible){let H=M(w,O,E,C);w.onBeforeShadow(n,w,_,b,P,H,null),n.renderBufferDirect(b,null,P,H,w,null),w.onAfterShadow(n,w,_,b,P,H,null)}}let N=w.children;for(let P=0,O=N.length;P<O;P++)y(N[P],_,b,E,R,C)}function S(w){w.target.removeEventListener("dispose",S);for(let b in c){let E=c[b],R=w.target.uuid;R in E&&(E[R].dispose(),delete E[R])}}}function gv(n,e){function t(){let D=!1,Q=new Be,Z=null,ue=new Be(0,0,0,0);return{setMask:function(re){Z!==re&&!D&&(n.colorMask(re,re,re,re),Z=re)},setLocked:function(re){D=re},setClear:function(re,ce,Ae,qe,se){se===!0&&(re*=qe,ce*=qe,Ae*=qe),Q.set(re,ce,Ae,qe),ue.equals(Q)===!1&&(n.clearColor(re,ce,Ae,qe),ue.copy(Q))},reset:function(){D=!1,Z=null,ue.set(-1,0,0,0)}}}function i(){let D=!1,Q=!1,Z=null,ue=null,re=null;return{setReversed:function(ce){if(Q!==ce){let Ae=e.get("EXT_clip_control");ce?Ae.clipControlEXT(Ae.LOWER_LEFT_EXT,Ae.ZERO_TO_ONE_EXT):Ae.clipControlEXT(Ae.LOWER_LEFT_EXT,Ae.NEGATIVE_ONE_TO_ONE_EXT),Q=ce;let qe=re;re=null,this.setClear(qe)}},getReversed:function(){return Q},setTest:function(ce){ce?ae(n.DEPTH_TEST):Oe(n.DEPTH_TEST)},setMask:function(ce){Z!==ce&&!D&&(n.depthMask(ce),Z=ce)},setFunc:function(ce){if(Q&&(ce=pu[ce]),ue!==ce){switch(ce){case xo:n.depthFunc(n.NEVER);break;case _o:n.depthFunc(n.ALWAYS);break;case yo:n.depthFunc(n.LESS);break;case Ms:n.depthFunc(n.LEQUAL);break;case Mo:n.depthFunc(n.EQUAL);break;case So:n.depthFunc(n.GEQUAL);break;case bo:n.depthFunc(n.GREATER);break;case wo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ue=ce}},setLocked:function(ce){D=ce},setClear:function(ce){re!==ce&&(re=ce,Q&&(ce=1-ce),n.clearDepth(ce))},reset:function(){D=!1,Z=null,ue=null,re=null,Q=!1}}}function s(){let D=!1,Q=null,Z=null,ue=null,re=null,ce=null,Ae=null,qe=null,se=null;return{setTest:function(Re){D||(Re?ae(n.STENCIL_TEST):Oe(n.STENCIL_TEST))},setMask:function(Re){Q!==Re&&!D&&(n.stencilMask(Re),Q=Re)},setFunc:function(Re,Ve,ve){(Z!==Re||ue!==Ve||re!==ve)&&(n.stencilFunc(Re,Ve,ve),Z=Re,ue=Ve,re=ve)},setOp:function(Re,Ve,ve){(ce!==Re||Ae!==Ve||qe!==ve)&&(n.stencilOp(Re,Ve,ve),ce=Re,Ae=Ve,qe=ve)},setLocked:function(Re){D=Re},setClear:function(Re){se!==Re&&(n.clearStencil(Re),se=Re)},reset:function(){D=!1,Q=null,Z=null,ue=null,re=null,ce=null,Ae=null,qe=null,se=null}}}let r=new t,o=new i,a=new s,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],v=null,m=!1,g=null,x=null,M=null,y=null,S=null,w=null,_=null,b=new Xe(0,0,0),E=0,R=!1,C=null,L=null,N=null,P=null,O=null,H=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,K=0,k=n.getParameter(n.VERSION);k.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(k)[1]),B=K>=1):k.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),B=K>=2);let Y=null,ee={},ie=n.getParameter(n.SCISSOR_BOX),ye=n.getParameter(n.VIEWPORT),$=new Be().fromArray(ie),oe=new Be().fromArray(ye);function fe(D,Q,Z,ue){let re=new Uint8Array(4),ce=n.createTexture();n.bindTexture(D,ce),n.texParameteri(D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(D,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ae=0;Ae<Z;Ae++)D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY?n.texImage3D(Q,0,n.RGBA,1,1,ue,0,n.RGBA,n.UNSIGNED_BYTE,re):n.texImage2D(Q+Ae,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,re);return ce}let Se={};Se[n.TEXTURE_2D]=fe(n.TEXTURE_2D,n.TEXTURE_2D,1),Se[n.TEXTURE_CUBE_MAP]=fe(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Se[n.TEXTURE_2D_ARRAY]=fe(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Se[n.TEXTURE_3D]=fe(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ae(n.DEPTH_TEST),o.setFunc(Ms),kt(!1),xt(jl),ae(n.CULL_FACE),mt(Zi);function ae(D){h[D]!==!0&&(n.enable(D),h[D]=!0)}function Oe(D){h[D]!==!1&&(n.disable(D),h[D]=!1)}function wt(D,Q){return f[D]!==Q?(n.bindFramebuffer(D,Q),f[D]=Q,D===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=Q),D===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=Q),!0):!1}function Pe(D,Q){let Z=p,ue=!1;if(D){Z=d.get(Q),Z===void 0&&(Z=[],d.set(Q,Z));let re=D.textures;if(Z.length!==re.length||Z[0]!==n.COLOR_ATTACHMENT0){for(let ce=0,Ae=re.length;ce<Ae;ce++)Z[ce]=n.COLOR_ATTACHMENT0+ce;Z.length=re.length,ue=!0}}else Z[0]!==n.BACK&&(Z[0]=n.BACK,ue=!0);ue&&n.drawBuffers(Z)}function nt(D){return v!==D?(n.useProgram(D),v=D,!0):!1}let rt={[Bi]:n.FUNC_ADD,[Oh]:n.FUNC_SUBTRACT,[zh]:n.FUNC_REVERSE_SUBTRACT};rt[Bh]=n.MIN,rt[Hh]=n.MAX;let We={[kh]:n.ZERO,[In]:n.ONE,[Gh]:n.SRC_COLOR,[ic]:n.SRC_ALPHA,[$h]:n.SRC_ALPHA_SATURATE,[Xh]:n.DST_COLOR,[Wh]:n.DST_ALPHA,[Vh]:n.ONE_MINUS_SRC_COLOR,[nc]:n.ONE_MINUS_SRC_ALPHA,[Yh]:n.ONE_MINUS_DST_COLOR,[qh]:n.ONE_MINUS_DST_ALPHA,[Zh]:n.CONSTANT_COLOR,[Kh]:n.ONE_MINUS_CONSTANT_COLOR,[Jh]:n.CONSTANT_ALPHA,[jh]:n.ONE_MINUS_CONSTANT_ALPHA};function mt(D,Q,Z,ue,re,ce,Ae,qe,se,Re){if(D===Zi){m===!0&&(Oe(n.BLEND),m=!1);return}if(m===!1&&(ae(n.BLEND),m=!0),D!==Ns){if(D!==g||Re!==R){if((x!==Bi||S!==Bi)&&(n.blendEquation(n.FUNC_ADD),x=Bi,S=Bi),Re)switch(D){case Ds:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ql:n.blendFunc(n.ONE,n.ONE);break;case ec:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case tc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Ue("WebGLState: Invalid blending: ",D);break}else switch(D){case Ds:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ql:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case ec:Ue("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case tc:Ue("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ue("WebGLState: Invalid blending: ",D);break}M=null,y=null,w=null,_=null,b.set(0,0,0),E=0,g=D,R=Re}return}re=re||Q,ce=ce||Z,Ae=Ae||ue,(Q!==x||re!==S)&&(n.blendEquationSeparate(rt[Q],rt[re]),x=Q,S=re),(Z!==M||ue!==y||ce!==w||Ae!==_)&&(n.blendFuncSeparate(We[Z],We[ue],We[ce],We[Ae]),M=Z,y=ue,w=ce,_=Ae),(qe.equals(b)===!1||se!==E)&&(n.blendColor(qe.r,qe.g,qe.b,se),b.copy(qe),E=se),g=D,R=!1}function Nt(D,Q){D.side===At?Oe(n.CULL_FACE):ae(n.CULL_FACE);let Z=D.side===ui;Q&&(Z=!Z),kt(Z),D.blending===Ds&&D.transparent===!1?mt(Zi):mt(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),r.setMask(D.colorWrite);let ue=D.stencilWrite;a.setTest(ue),ue&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),zt(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ae(n.SAMPLE_ALPHA_TO_COVERAGE):Oe(n.SAMPLE_ALPHA_TO_COVERAGE)}function kt(D){C!==D&&(D?n.frontFace(n.CW):n.frontFace(n.CCW),C=D)}function xt(D){D!==Nh?(ae(n.CULL_FACE),D!==L&&(D===jl?n.cullFace(n.BACK):D===Fh?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Oe(n.CULL_FACE),L=D}function bi(D){D!==N&&(B&&n.lineWidth(D),N=D)}function zt(D,Q,Z){D?(ae(n.POLYGON_OFFSET_FILL),(P!==Q||O!==Z)&&(P=Q,O=Z,o.getReversed()&&(Q=-Q,Z=-Z),n.polygonOffset(Q,Z))):Oe(n.POLYGON_OFFSET_FILL)}function di(D){D?ae(n.SCISSOR_TEST):Oe(n.SCISSOR_TEST)}function wi(D){D===void 0&&(D=n.TEXTURE0+H-1),Y!==D&&(n.activeTexture(D),Y=D)}function Ei(D,Q,Z){Z===void 0&&(Y===null?Z=n.TEXTURE0+H-1:Z=Y);let ue=ee[Z];ue===void 0&&(ue={type:void 0,texture:void 0},ee[Z]=ue),(ue.type!==D||ue.texture!==Q)&&(Y!==Z&&(n.activeTexture(Z),Y=Z),n.bindTexture(D,Q||Se[D]),ue.type=D,ue.texture=Q)}function z(){let D=ee[Y];D!==void 0&&D.type!==void 0&&(n.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Ti(){try{n.compressedTexImage2D(...arguments)}catch(D){Ue("WebGLState:",D)}}function Mt(){try{n.compressedTexImage3D(...arguments)}catch(D){Ue("WebGLState:",D)}}function St(){try{n.texSubImage2D(...arguments)}catch(D){Ue("WebGLState:",D)}}function ge(){try{n.texSubImage3D(...arguments)}catch(D){Ue("WebGLState:",D)}}function Gt(){try{n.compressedTexSubImage2D(...arguments)}catch(D){Ue("WebGLState:",D)}}function Ie(){try{n.compressedTexSubImage3D(...arguments)}catch(D){Ue("WebGLState:",D)}}function ze(){try{n.texStorage2D(...arguments)}catch(D){Ue("WebGLState:",D)}}function I(){try{n.texStorage3D(...arguments)}catch(D){Ue("WebGLState:",D)}}function T(){try{n.texImage2D(...arguments)}catch(D){Ue("WebGLState:",D)}}function W(){try{n.texImage3D(...arguments)}catch(D){Ue("WebGLState:",D)}}function ne(D){return u[D]!==void 0?u[D]:n.getParameter(D)}function te(D,Q){u[D]!==Q&&(n.pixelStorei(D,Q),u[D]=Q)}function le(D){$.equals(D)===!1&&(n.scissor(D.x,D.y,D.z,D.w),$.copy(D))}function pe(D){oe.equals(D)===!1&&(n.viewport(D.x,D.y,D.z,D.w),oe.copy(D))}function J(D,Q){let Z=c.get(Q);Z===void 0&&(Z=new WeakMap,c.set(Q,Z));let ue=Z.get(D);ue===void 0&&(ue=n.getUniformBlockIndex(Q,D.name),n.uniformBlockBinding(Q,ue,ue),Z.set(D,ue))}function j(D,Q,Z){let re=c.get(Q).get(D);l[re]!==Z&&(n.bindBufferBase(n.UNIFORM_BUFFER,re,Z),l[re]=Z)}function he(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},Y=null,ee={},f={},l={},d=new WeakMap,p=[],v=null,m=!1,g=null,x=null,M=null,y=null,S=null,w=null,_=null,b=new Xe(0,0,0),E=0,R=!1,C=null,L=null,N=null,P=null,O=null,$.set(0,0,n.canvas.width,n.canvas.height),oe.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ae,disable:Oe,bindFramebuffer:wt,drawBuffers:Pe,useProgram:nt,setBlending:mt,setMaterial:Nt,setFlipSided:kt,setCullFace:xt,setLineWidth:bi,setPolygonOffset:zt,setScissorTest:di,activeTexture:wi,bindTexture:Ei,unbindTexture:z,compressedTexImage2D:Ti,compressedTexImage3D:Mt,texImage2D:T,texImage3D:W,pixelStorei:te,getParameter:ne,updateUBOMapping:J,uniformBlockBinding:j,texStorage2D:ze,texStorage3D:I,texSubImage2D:St,texSubImage3D:ge,compressedTexSubImage2D:Gt,compressedTexSubImage3D:Ie,scissor:le,viewport:pe,reset:he}}function vv(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ee,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,v=new FinalizationRegistry(I=>p.delete(I)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,T){return m?new OffscreenCanvas(I,T):ar("canvas")}function x(I,T,W){let ne=1,te=ze(I);if((te.width>W||te.height>W)&&(ne=W/Math.max(te.width,te.height)),ne<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let le=Math.floor(ne*te.width),pe=Math.floor(ne*te.height);f===void 0&&(f=g(le,pe));let J=T?g(le,pe):f;return J.width=le,J.height=pe,J.getContext("2d").drawImage(I,0,0,le,pe),Le("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+le+"x"+pe+")."),J}else return"data"in I&&Le("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),I;return I}function M(I){return I.generateMipmaps}function y(I){n.generateMipmap(I)}function S(I){return I.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?n.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function w(I,T,W,ne,te,le=!1){if(I!==null){if(n[I]!==void 0)return n[I];Le("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let pe;ne&&(pe=e.get("EXT_texture_norm16"),pe||Le("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=T;if(T===n.RED&&(W===n.FLOAT&&(J=n.R32F),W===n.HALF_FLOAT&&(J=n.R16F),W===n.UNSIGNED_BYTE&&(J=n.R8),W===n.UNSIGNED_SHORT&&pe&&(J=pe.R16_EXT),W===n.SHORT&&pe&&(J=pe.R16_SNORM_EXT)),T===n.RED_INTEGER&&(W===n.UNSIGNED_BYTE&&(J=n.R8UI),W===n.UNSIGNED_SHORT&&(J=n.R16UI),W===n.UNSIGNED_INT&&(J=n.R32UI),W===n.BYTE&&(J=n.R8I),W===n.SHORT&&(J=n.R16I),W===n.INT&&(J=n.R32I)),T===n.RG&&(W===n.FLOAT&&(J=n.RG32F),W===n.HALF_FLOAT&&(J=n.RG16F),W===n.UNSIGNED_BYTE&&(J=n.RG8),W===n.UNSIGNED_SHORT&&pe&&(J=pe.RG16_EXT),W===n.SHORT&&pe&&(J=pe.RG16_SNORM_EXT)),T===n.RG_INTEGER&&(W===n.UNSIGNED_BYTE&&(J=n.RG8UI),W===n.UNSIGNED_SHORT&&(J=n.RG16UI),W===n.UNSIGNED_INT&&(J=n.RG32UI),W===n.BYTE&&(J=n.RG8I),W===n.SHORT&&(J=n.RG16I),W===n.INT&&(J=n.RG32I)),T===n.RGB_INTEGER&&(W===n.UNSIGNED_BYTE&&(J=n.RGB8UI),W===n.UNSIGNED_SHORT&&(J=n.RGB16UI),W===n.UNSIGNED_INT&&(J=n.RGB32UI),W===n.BYTE&&(J=n.RGB8I),W===n.SHORT&&(J=n.RGB16I),W===n.INT&&(J=n.RGB32I)),T===n.RGBA_INTEGER&&(W===n.UNSIGNED_BYTE&&(J=n.RGBA8UI),W===n.UNSIGNED_SHORT&&(J=n.RGBA16UI),W===n.UNSIGNED_INT&&(J=n.RGBA32UI),W===n.BYTE&&(J=n.RGBA8I),W===n.SHORT&&(J=n.RGBA16I),W===n.INT&&(J=n.RGBA32I)),T===n.RGB&&(W===n.UNSIGNED_SHORT&&pe&&(J=pe.RGB16_EXT),W===n.SHORT&&pe&&(J=pe.RGB16_SNORM_EXT),W===n.UNSIGNED_INT_5_9_9_9_REV&&(J=n.RGB9_E5),W===n.UNSIGNED_INT_10F_11F_11F_REV&&(J=n.R11F_G11F_B10F)),T===n.RGBA){let j=le?or:Je.getTransfer(te);W===n.FLOAT&&(J=n.RGBA32F),W===n.HALF_FLOAT&&(J=n.RGBA16F),W===n.UNSIGNED_BYTE&&(J=j===ct?n.SRGB8_ALPHA8:n.RGBA8),W===n.UNSIGNED_SHORT&&pe&&(J=pe.RGBA16_EXT),W===n.SHORT&&pe&&(J=pe.RGBA16_SNORM_EXT),W===n.UNSIGNED_SHORT_4_4_4_4&&(J=n.RGBA4),W===n.UNSIGNED_SHORT_5_5_5_1&&(J=n.RGB5_A1)}return(J===n.R16F||J===n.R32F||J===n.RG16F||J===n.RG32F||J===n.RGBA16F||J===n.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function _(I,T){let W;return I?T===null||T===Hi||T===Qn?W=n.DEPTH24_STENCIL8:T===Pt?W=n.DEPTH32F_STENCIL8:T===Us&&(W=n.DEPTH24_STENCIL8,Le("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Hi||T===Qn?W=n.DEPTH_COMPONENT24:T===Pt?W=n.DEPTH_COMPONENT32F:T===Us&&(W=n.DEPTH_COMPONENT16),W}function b(I,T){return M(I)===!0||I.isFramebufferTexture&&I.minFilter!==at&&I.minFilter!==$e?Math.log2(Math.max(T.width,T.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?T.mipmaps.length:1}function E(I){let T=new WeakRef(I);i.get(I).__ref=T,p.add(T),v.register(I,T,T)}function R(I){let T=i.get(I).__ref;T!==void 0&&(p.delete(T),v.unregister(T))}function C(I){N(I.target)}function L(I){P(I.target)}function N(I){I.removeEventListener("dispose",C),R(I),H(I),I.isVideoTexture&&h.delete(I),I.isHTMLTexture&&u.delete(I)}function P(I){I.removeEventListener("dispose",L),R(I),K(I)}function O(){for(let I of p){let T=I.deref();T!==void 0&&(T.isRenderTarget===!0?P(T):N(T))}p.clear(),u.clear()}function H(I){let T=i.get(I);if(T.__webglInit===void 0)return;let W=I.source,ne=d.get(W);if(ne){let te=ne[T.__cacheKey];te.usedTimes--,te.usedTimes===0&&B(I),Object.keys(ne).length===0&&d.delete(W)}i.remove(I)}function B(I){let T=i.get(I);n.deleteTexture(T.__webglTexture);let W=I.source,ne=d.get(W);delete ne[T.__cacheKey],o.memory.textures--}function K(I){let T=i.get(I);T.__depthDisposeCallback&&T.__depthDisposeCallback();let W=I.depthTexture;if(W&&W.renderTarget===I&&N(W),I.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(T.__webglFramebuffer[te]))for(let le=0;le<T.__webglFramebuffer[te].length;le++)n.deleteFramebuffer(T.__webglFramebuffer[te][le]);else n.deleteFramebuffer(T.__webglFramebuffer[te]);T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer[te])}else{if(Array.isArray(T.__webglFramebuffer))for(let te=0;te<T.__webglFramebuffer.length;te++)n.deleteFramebuffer(T.__webglFramebuffer[te]);else n.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&n.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let te=0;te<T.__webglColorRenderbuffer.length;te++)T.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(T.__webglColorRenderbuffer[te]);T.__webglDepthRenderbuffer&&n.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let ne=I.textures;for(let te=0,le=ne.length;te<le;te++){let pe=i.get(ne[te]);pe.__webglTexture&&(n.deleteTexture(pe.__webglTexture),o.memory.textures--),i.remove(ne[te])}i.remove(I)}let k=0;function Y(){k=0}function ee(){return k}function ie(I){k=I}function ye(){let I=k;return I>=s.maxTextures&&Le("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),k+=1,I}function $(I){let T=[];return T.push(I.wrapS),T.push(I.wrapT),T.push(I.wrapR||0),T.push(I.magFilter),T.push(I.minFilter),T.push(I.anisotropy),T.push(I.internalFormat),T.push(I.format),T.push(I.type),T.push(I.generateMipmaps),T.push(I.mipmapsAutoUpdate),T.push(I.premultiplyAlpha),T.push(I.flipY),T.push(I.unpackAlignment),T.push(I.colorSpace),T.join()}function oe(I,T){let W=i.get(I);if(I.isVideoTexture&&Gt(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&W.__version!==I.version){let ne=I.image;if(ne===null)Le("WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)Le("WebGLRenderer: Texture marked for update but image is incomplete");else{Nt(W,I,T);return}}else I.isExternalTexture&&(W.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,W.__webglTexture,n.TEXTURE0+T)}function fe(I,T){let W=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&W.__version!==I.version){Nt(W,I,T);return}else I.isExternalTexture&&(W.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,W.__webglTexture,n.TEXTURE0+T)}function Se(I,T){let W=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&W.__version!==I.version){Nt(W,I,T);return}t.bindTexture(n.TEXTURE_3D,W.__webglTexture,n.TEXTURE0+T)}function ae(I,T){let W=i.get(I);if(I.version>0&&W.__version!==I.version){kt(W,I,T);return}t.bindTexture(n.TEXTURE_CUBE_MAP,W.__webglTexture,n.TEXTURE0+T)}let Oe={[si]:n.REPEAT,[pi]:n.CLAMP_TO_EDGE,[Eo]:n.MIRRORED_REPEAT},wt={[at]:n.NEAREST,[tu]:n.NEAREST_MIPMAP_NEAREST,[Sr]:n.NEAREST_MIPMAP_LINEAR,[$e]:n.LINEAR,[Zo]:n.LINEAR_MIPMAP_NEAREST,[bt]:n.LINEAR_MIPMAP_LINEAR},Pe={[ru]:n.NEVER,[yc]:n.ALWAYS,[ou]:n.LESS,[Cr]:n.LEQUAL,[au]:n.EQUAL,[Pr]:n.GEQUAL,[lu]:n.GREATER,[cu]:n.NOTEQUAL};function nt(I,T){if(T.type===Pt&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===$e||T.magFilter===Zo||T.magFilter===Sr||T.magFilter===bt||T.minFilter===$e||T.minFilter===Zo||T.minFilter===Sr||T.minFilter===bt)&&Le("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(I,n.TEXTURE_WRAP_S,Oe[T.wrapS]),n.texParameteri(I,n.TEXTURE_WRAP_T,Oe[T.wrapT]),(I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY)&&n.texParameteri(I,n.TEXTURE_WRAP_R,Oe[T.wrapR]),n.texParameteri(I,n.TEXTURE_MAG_FILTER,wt[T.magFilter]),n.texParameteri(I,n.TEXTURE_MIN_FILTER,wt[T.minFilter]),T.compareFunction&&(n.texParameteri(I,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(I,n.TEXTURE_COMPARE_FUNC,Pe[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===at||T.minFilter!==Sr&&T.minFilter!==bt||T.type===Pt&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let W=e.get("EXT_texture_filter_anisotropic");n.texParameterf(I,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function rt(I,T){let W=!1;I.__webglInit===void 0&&(I.__webglInit=!0,T.addEventListener("dispose",C),E(T));let ne=T.source,te=d.get(ne);te===void 0&&(te={},d.set(ne,te));let le=$(T);if(le!==I.__cacheKey){te[le]===void 0&&(te[le]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,W=!0),te[le].usedTimes++;let pe=te[I.__cacheKey];pe!==void 0&&(te[I.__cacheKey].usedTimes--,pe.usedTimes===0&&B(T)),I.__cacheKey=le,I.__webglTexture=te[le].texture}return W}function We(I,T,W){return Math.floor(Math.floor(I/W)/T)}function mt(I,T,W,ne){let le=I.updateRanges;if(le.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,T.width,T.height,W,ne,T.data);else{le.sort((D,Q)=>D.start-Q.start);let pe=0;for(let D=1;D<le.length;D++){let Q=le[pe],Z=le[D],ue=Q.start+Q.count,re=We(Z.start,T.width,4),ce=We(Q.start,T.width,4);Z.start<=ue+1&&re===ce&&We(Z.start+Z.count-1,T.width,4)===re?Q.count=Math.max(Q.count,Z.start+Z.count-Q.start):(++pe,le[pe]=Z)}le.length=pe+1;let J=t.getParameter(n.UNPACK_ROW_LENGTH),j=t.getParameter(n.UNPACK_SKIP_PIXELS),he=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,T.width);for(let D=0,Q=le.length;D<Q;D++){let Z=le[D],ue=Math.floor(Z.start/4),re=Math.ceil(Z.count/4),ce=ue%T.width,Ae=Math.floor(ue/T.width),qe=re,se=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ce),t.pixelStorei(n.UNPACK_SKIP_ROWS,Ae),t.texSubImage2D(n.TEXTURE_2D,0,ce,Ae,qe,se,W,ne,T.data)}I.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,J),t.pixelStorei(n.UNPACK_SKIP_PIXELS,j),t.pixelStorei(n.UNPACK_SKIP_ROWS,he)}}function Nt(I,T,W){let ne=n.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(ne=n.TEXTURE_2D_ARRAY),T.isData3DTexture&&(ne=n.TEXTURE_3D);let te=rt(I,T),le=T.source;t.bindTexture(ne,I.__webglTexture,n.TEXTURE0+W);let pe=i.get(le);if(le.version!==pe.__version||te===!0){if(t.activeTexture(n.TEXTURE0+W),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let se=Je.getPrimaries(Je.workingColorSpace),Re=T.colorSpace===Qt?null:Je.getPrimaries(T.colorSpace),Ve=T.colorSpace===Qt||se===Re?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ve)}t.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment);let j=x(T.image,!1,s.maxTextureSize);j=Ie(T,j);let he=r.convert(T.format,T.colorSpace),D=r.convert(T.type),Q=w(T.internalFormat,he,D,T.normalized,T.colorSpace,T.isVideoTexture);nt(ne,T);let Z,ue=T.mipmaps,re=T.isVideoTexture!==!0,ce=pe.__version===void 0||te===!0,Ae=le.dataReady,qe=b(T,j);if(T.isDepthTexture)Q=_(T.format===un,T.type),ce&&(re?t.texStorage2D(n.TEXTURE_2D,1,Q,j.width,j.height):t.texImage2D(n.TEXTURE_2D,0,Q,j.width,j.height,0,he,D,null));else if(T.isDataTexture)if(ue.length>0){re&&ce&&t.texStorage2D(n.TEXTURE_2D,qe,Q,ue[0].width,ue[0].height);for(let se=0,Re=ue.length;se<Re;se++)Z=ue[se],re?Ae&&t.texSubImage2D(n.TEXTURE_2D,se,0,0,Z.width,Z.height,he,D,Z.data):t.texImage2D(n.TEXTURE_2D,se,Q,Z.width,Z.height,0,he,D,Z.data);T.generateMipmaps=!1}else re?(ce&&t.texStorage2D(n.TEXTURE_2D,qe,Q,j.width,j.height),Ae&&mt(T,j,he,D)):t.texImage2D(n.TEXTURE_2D,0,Q,j.width,j.height,0,he,D,j.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){re&&ce&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Q,ue[0].width,ue[0].height,j.depth);for(let se=0,Re=ue.length;se<Re;se++)if(Z=ue[se],T.format!==It)if(he!==null)if(re){if(Ae)if(T.layerUpdates.size>0){let Ve=Rc(Z.width,Z.height,T.format,T.type);for(let ve of T.layerUpdates){let ft=Z.data.subarray(ve*Ve/Z.data.BYTES_PER_ELEMENT,(ve+1)*Ve/Z.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,ve,Z.width,Z.height,1,he,ft)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,0,Z.width,Z.height,j.depth,he,Z.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,se,Q,Z.width,Z.height,j.depth,0,Z.data,0,0);else Le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else re?Ae&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,0,Z.width,Z.height,j.depth,he,D,Z.data):t.texImage3D(n.TEXTURE_2D_ARRAY,se,Q,Z.width,Z.height,j.depth,0,he,D,Z.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{re&&ce&&t.texStorage2D(n.TEXTURE_2D,qe,Q,ue[0].width,ue[0].height);for(let se=0,Re=ue.length;se<Re;se++)Z=ue[se],T.format!==It?he!==null?re?Ae&&t.compressedTexSubImage2D(n.TEXTURE_2D,se,0,0,Z.width,Z.height,he,Z.data):t.compressedTexImage2D(n.TEXTURE_2D,se,Q,Z.width,Z.height,0,Z.data):Le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):re?Ae&&t.texSubImage2D(n.TEXTURE_2D,se,0,0,Z.width,Z.height,he,D,Z.data):t.texImage2D(n.TEXTURE_2D,se,Q,Z.width,Z.height,0,he,D,Z.data)}else if(T.isDataArrayTexture)if(re){if(ce&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Q,j.width,j.height,j.depth),Ae)if(T.layerUpdates.size>0){let se=Rc(j.width,j.height,T.format,T.type);for(let Re of T.layerUpdates){let Ve=j.data.subarray(Re*se/j.data.BYTES_PER_ELEMENT,(Re+1)*se/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Re,j.width,j.height,1,he,D,Ve)}T.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,he,D,j.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Q,j.width,j.height,j.depth,0,he,D,j.data);else if(T.isData3DTexture)re?(ce&&t.texStorage3D(n.TEXTURE_3D,qe,Q,j.width,j.height,j.depth),Ae&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,he,D,j.data)):t.texImage3D(n.TEXTURE_3D,0,Q,j.width,j.height,j.depth,0,he,D,j.data);else if(T.isFramebufferTexture){if(ce)if(re)t.texStorage2D(n.TEXTURE_2D,qe,Q,j.width,j.height);else{let se=j.width,Re=j.height;for(let Ve=0;Ve<qe;Ve++)t.texImage2D(n.TEXTURE_2D,Ve,Q,se,Re,0,he,D,null),se>>=1,Re>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in n){let se=n.canvas;if(se.hasAttribute("layoutsubtree")||se.setAttribute("layoutsubtree","true"),j.parentNode!==se){se.appendChild(j),u.add(T),se.onpaint=Re=>{let Ve=Re.changedElements;for(let ve of u)Ve.includes(ve.image)&&(ve.needsUpdate=!0)},se.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,j);else{let Ve=n.RGBA,ve=n.RGBA,ft=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Ve,ve,ft,j)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(ue.length>0){if(re&&ce){let se=ze(ue[0]);t.texStorage2D(n.TEXTURE_2D,qe,Q,se.width,se.height)}for(let se=0,Re=ue.length;se<Re;se++)Z=ue[se],re?Ae&&t.texSubImage2D(n.TEXTURE_2D,se,0,0,he,D,Z):t.texImage2D(n.TEXTURE_2D,se,Q,he,D,Z);T.generateMipmaps=!1}else if(re){if(ce){let se=ze(j);t.texStorage2D(n.TEXTURE_2D,qe,Q,se.width,se.height)}Ae&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,he,D,j)}else t.texImage2D(n.TEXTURE_2D,0,Q,he,D,j);M(T)&&T.mipmapsAutoUpdate===!0&&y(ne),pe.__version=le.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function kt(I,T,W){if(T.image.length!==6)return;let ne=rt(I,T),te=T.source;t.bindTexture(n.TEXTURE_CUBE_MAP,I.__webglTexture,n.TEXTURE0+W);let le=i.get(te);if(te.version!==le.__version||ne===!0){t.activeTexture(n.TEXTURE0+W);let pe=Je.getPrimaries(Je.workingColorSpace),J=T.colorSpace===Qt?null:Je.getPrimaries(T.colorSpace),j=T.colorSpace===Qt||pe===J?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let he=T.isCompressedTexture||T.image[0].isCompressedTexture,D=T.image[0]&&T.image[0].isDataTexture,Q=[];for(let ve=0;ve<6;ve++)!he&&!D?Q[ve]=x(T.image[ve],!0,s.maxCubemapSize):Q[ve]=D?T.image[ve].image:T.image[ve],Q[ve]=Ie(T,Q[ve]);let Z=Q[0],ue=r.convert(T.format,T.colorSpace),re=r.convert(T.type),ce=w(T.internalFormat,ue,re,T.normalized,T.colorSpace),Ae=T.isVideoTexture!==!0,qe=le.__version===void 0||ne===!0,se=te.dataReady,Re=b(T,Z);nt(n.TEXTURE_CUBE_MAP,T);let Ve;if(T.isDepthTexture){if(ce=_(T.format===un,T.type),qe)if(Ae)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,ce,Z.width,Z.height);else for(let ve=0;ve<6;ve++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,ce,Z.width,Z.height,0,ue,re,null)}else if(he){Ae&&qe&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Re,ce,Z.width,Z.height);for(let ve=0;ve<6;ve++){Ve=Q[ve].mipmaps;for(let ft=0;ft<Ve.length;ft++){let Yt=Ve[ft];T.format!==It?ue!==null?Ae?se&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ft,0,0,Yt.width,Yt.height,ue,Yt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ft,ce,Yt.width,Yt.height,0,Yt.data):Le("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ae?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ft,0,0,Yt.width,Yt.height,ue,re,Yt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ft,ce,Yt.width,Yt.height,0,ue,re,Yt.data)}}}else{if(Ve=T.mipmaps,Ae&&qe){Ve.length>0&&Re++;let ve=ze(Q[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Re,ce,ve.width,ve.height)}for(let ve=0;ve<6;ve++)if(D){Ae?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,Q[ve].width,Q[ve].height,ue,re,Q[ve].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,ce,Q[ve].width,Q[ve].height,0,ue,re,Q[ve].data);for(let ft=0;ft<Ve.length;ft++){let _n=Ve[ft].image[ve].image;Ae?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ft+1,0,0,_n.width,_n.height,ue,re,_n.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ft+1,ce,_n.width,_n.height,0,ue,re,_n.data)}}else{Ae?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,ue,re,Q[ve]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,ce,ue,re,Q[ve]);for(let ft=0;ft<Ve.length;ft++){let Yt=Ve[ft];Ae?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ft+1,0,0,ue,re,Yt.image[ve]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ft+1,ce,ue,re,Yt.image[ve])}}}M(T)&&T.mipmapsAutoUpdate===!0&&y(n.TEXTURE_CUBE_MAP),le.__version=te.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function xt(I,T,W,ne,te,le){let pe=r.convert(W.format,W.colorSpace),J=r.convert(W.type),j=w(W.internalFormat,pe,J,W.normalized,W.colorSpace),he=i.get(T),D=i.get(W);if(D.__renderTarget=T,!he.__hasExternalTextures){let Q=Math.max(1,T.width>>le),Z=Math.max(1,T.height>>le);te===n.TEXTURE_3D||te===n.TEXTURE_2D_ARRAY?t.texImage3D(te,le,j,Q,Z,T.depth,0,pe,J,null):t.texImage2D(te,le,j,Q,Z,0,pe,J,null)}t.bindFramebuffer(n.FRAMEBUFFER,I),ge(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ne,te,D.__webglTexture,0,St(T)):(te===n.TEXTURE_2D||te>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ne,te,D.__webglTexture,le),t.bindFramebuffer(n.FRAMEBUFFER,null)}function bi(I,T,W){if(n.bindRenderbuffer(n.RENDERBUFFER,I),T.depthBuffer){let ne=T.depthTexture,te=ne&&ne.isDepthTexture?ne.type:null,le=_(T.stencilBuffer,te),pe=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ge(T)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,St(T),le,T.width,T.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,St(T),le,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,le,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,pe,n.RENDERBUFFER,I)}else{let ne=T.textures;for(let te=0;te<ne.length;te++){let le=ne[te],pe=r.convert(le.format,le.colorSpace),J=r.convert(le.type),j=w(le.internalFormat,pe,J,le.normalized,le.colorSpace);ge(T)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,St(T),j,T.width,T.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,St(T),j,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,j,T.width,T.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function zt(I,T,W){let ne=T.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,I),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let te=i.get(T.depthTexture);te.__renderTarget=T;let le=ne?T.depthTexture.image[0]:T.depthTexture.image;(!te.__webglTexture||le.width!==T.width||le.height!==T.height)&&(le.width=T.width,le.height=T.height,T.depthTexture.needsUpdate=!0),ne?ae(T.depthTexture,0):oe(T.depthTexture,0);let pe=te.__webglTexture,J=St(T),j=ne?n.TEXTURE_CUBE_MAP_POSITIVE_X+W:n.TEXTURE_2D,he=T.depthTexture.format===un?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(T.depthTexture.format===ln)ge(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,he,j,pe,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,he,j,pe,0);else if(T.depthTexture.format===un)ge(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,he,j,pe,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,he,j,pe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function di(I){let T=i.get(I),W=I.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==I.depthTexture){let ne=I.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),ne){let te=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,ne.removeEventListener("dispose",te)};ne.addEventListener("dispose",te),T.__depthDisposeCallback=te}T.__boundDepthTexture=ne}if(I.depthTexture&&!T.__autoAllocateDepthBuffer)if(W)for(let ne=0;ne<6;ne++)zt(T.__webglFramebuffer[ne],I,ne);else I.texture.mipmaps.length>0?zt(T.__webglFramebuffer[0],I,0):zt(T.__webglFramebuffer,I,0);else if(W){T.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[ne]),T.__webglDepthbuffer[ne]===void 0)T.__webglDepthbuffer[ne]=n.createRenderbuffer(),bi(T.__webglDepthbuffer[ne],I,!1);else{let te=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=T.__webglDepthbuffer[ne];n.bindRenderbuffer(n.RENDERBUFFER,le),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,le)}}else if(I.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=n.createRenderbuffer(),bi(T.__webglDepthbuffer,I,!1);else{let te=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=T.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,le),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,le)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function wi(I,T,W){let ne=i.get(I);T!==void 0&&xt(ne.__webglFramebuffer,I,I.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),W!==void 0&&di(I)}function Ei(I){let T=I.texture,W=i.get(I),ne=i.get(T);I.addEventListener("dispose",L),E(I);let te=I.textures,le=I.isWebGLCubeRenderTarget===!0,pe=te.length>1;if(pe||(ne.__webglTexture===void 0&&(ne.__webglTexture=n.createTexture()),ne.__version=T.version,o.memory.textures++),le){W.__webglFramebuffer=[];for(let J=0;J<6;J++)if(T.mipmaps.length>0){W.__webglFramebuffer[J]=[];for(let j=0;j<T.mipmaps.length;j++)W.__webglFramebuffer[J][j]=n.createFramebuffer()}else W.__webglFramebuffer[J]=n.createFramebuffer()}else{if(T.mipmaps.length>0){W.__webglFramebuffer=[];for(let J=0;J<T.mipmaps.length;J++)W.__webglFramebuffer[J]=n.createFramebuffer()}else W.__webglFramebuffer=n.createFramebuffer();if(pe)for(let J=0,j=te.length;J<j;J++){let he=i.get(te[J]);he.__webglTexture===void 0&&(he.__webglTexture=n.createTexture(),o.memory.textures++)}if(I.samples>0&&ge(I)===!1){W.__webglMultisampledFramebuffer=n.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let J=0;J<te.length;J++){let j=te[J];W.__webglColorRenderbuffer[J]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,W.__webglColorRenderbuffer[J]);let he=r.convert(j.format,j.colorSpace),D=r.convert(j.type),Q=w(j.internalFormat,he,D,j.normalized,j.colorSpace,I.isXRRenderTarget===!0),Z=St(I);n.renderbufferStorageMultisample(n.RENDERBUFFER,Z,Q,I.width,I.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+J,n.RENDERBUFFER,W.__webglColorRenderbuffer[J])}n.bindRenderbuffer(n.RENDERBUFFER,null),I.depthBuffer&&(W.__webglDepthRenderbuffer=n.createRenderbuffer(),bi(W.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(le){t.bindTexture(n.TEXTURE_CUBE_MAP,ne.__webglTexture),nt(n.TEXTURE_CUBE_MAP,T);for(let J=0;J<6;J++)if(T.mipmaps.length>0)for(let j=0;j<T.mipmaps.length;j++)xt(W.__webglFramebuffer[J][j],I,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,j);else xt(W.__webglFramebuffer[J],I,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);M(T)?y(n.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}else if(pe){for(let J=0,j=te.length;J<j;J++){let he=te[J],D=i.get(he),Q=n.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(Q=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Q,D.__webglTexture),nt(Q,he),xt(W.__webglFramebuffer,I,he,n.COLOR_ATTACHMENT0+J,Q,0),M(he)&&y(Q)}t.unbindTexture()}else{let J=n.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(J=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(J,ne.__webglTexture),nt(J,T),T.mipmaps.length>0)for(let j=0;j<T.mipmaps.length;j++)xt(W.__webglFramebuffer[j],I,T,n.COLOR_ATTACHMENT0,J,j);else xt(W.__webglFramebuffer,I,T,n.COLOR_ATTACHMENT0,J,0);M(T)?y(J):T.mipmaps.length>0&&n.texParameteri(J,n.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}I.depthBuffer&&di(I)}function z(I){let T=I.textures;for(let W=0,ne=T.length;W<ne;W++){let te=T[W];if(M(te)&&te.mipmapsAutoUpdate===!0){let le=S(I),pe=i.get(te).__webglTexture;t.bindTexture(le,pe),y(le),t.unbindTexture()}}}let Ti=[];function Mt(I){if(I.samples>0){if(ge(I)===!1){let T=I.textures,W=I.width,ne=I.height,te=n.COLOR_BUFFER_BIT,le=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,pe=i.get(I),J=T.length>1;if(J)for(let he=0;he<T.length;he++)t.bindFramebuffer(n.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,pe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,pe.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,pe.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,pe.__webglFramebuffer);for(let he=0;he<T.length;he++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(te|=n.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(te|=n.STENCIL_BUFFER_BIT)),J){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,pe.__webglColorRenderbuffer[he]);let D=i.get(T[he]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,D,0)}n.blitFramebuffer(0,0,W,ne,0,0,W,ne,te,n.NEAREST),l===!0&&(Ti.length=0,Ti.push(n.COLOR_ATTACHMENT0+he),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&Ti.push(le),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Ti))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),J)for(let he=0;he<T.length;he++){t.bindFramebuffer(n.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.RENDERBUFFER,pe.__webglColorRenderbuffer[he]);let D=i.get(T[he]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,pe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.TEXTURE_2D,D,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,pe.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&l){let T=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[T])}}}function St(I){return Math.min(s.maxSamples,I.samples)}function ge(I){let T=i.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Gt(I){let T=o.render.frame;h.get(I)!==T&&(h.set(I,T),I.update())}function Ie(I,T){let W=I.colorSpace,ne=I.format,te=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||W!==Xn&&W!==Qt&&(Je.getTransfer(W)===ct?(ne!==It||te!==Qe)&&Le("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ue("WebGLTextures: Unsupported texture color space:",W)),T}function ze(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=ye,this.resetTextureUnits=Y,this.getTextureUnits=ee,this.setTextureUnits=ie,this.setTexture2D=oe,this.setTexture2DArray=fe,this.setTexture3D=Se,this.setTextureCube=ae,this.rebindTextures=wi,this.setupRenderTarget=Ei,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=Mt,this.setupDepthRenderbuffer=di,this.setupFrameBufferTexture=xt,this.useMultisampledRTT=ge,this.dispose=O}function xv(n,e){function t(i,s=Qt){let r,o=Je.getTransfer(s);if(i===Qe)return n.UNSIGNED_BYTE;if(i===Jo)return n.UNSIGNED_SHORT_4_4_4_4;if(i===jo)return n.UNSIGNED_SHORT_5_5_5_1;if(i===mc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===gc)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===dc)return n.BYTE;if(i===pc)return n.SHORT;if(i===Us)return n.UNSIGNED_SHORT;if(i===Ko)return n.INT;if(i===Hi)return n.UNSIGNED_INT;if(i===Pt)return n.FLOAT;if(i===ai)return n.HALF_FLOAT;if(i===vc)return n.ALPHA;if(i===xc)return n.RGB;if(i===It)return n.RGBA;if(i===ln)return n.DEPTH_COMPONENT;if(i===un)return n.DEPTH_STENCIL;if(i===vi)return n.RED;if(i===Qo)return n.RED_INTEGER;if(i===fi)return n.RG;if(i===ea)return n.RG_INTEGER;if(i===ta)return n.RGBA_INTEGER;if(i===br||i===wr||i===Er||i===Tr)if(o===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===br)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Er)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Tr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===br)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===wr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Er)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Tr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ia||i===na||i===sa||i===ra)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===ia)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===na)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===sa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ra)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===oa||i===aa||i===la||i===ca||i===ha||i===Ar||i===ua)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===oa||i===aa)return o===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===la)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===ca)return r.COMPRESSED_R11_EAC;if(i===ha)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Ar)return r.COMPRESSED_RG11_EAC;if(i===ua)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===fa||i===da||i===pa||i===ma||i===ga||i===va||i===xa||i===_a||i===ya||i===Ma||i===Sa||i===ba||i===wa||i===Ea)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===fa)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===da)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===pa)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ma)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ga)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===va)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===xa)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===_a)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===ya)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ma)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Sa)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===ba)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===wa)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Ea)return o===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ta||i===Aa||i===Ra)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Ta)return o===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Aa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ra)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ca||i===Pa||i===Rr||i===Ia)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ca)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Pa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Rr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ia)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Qn?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var _v=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,yv=`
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

}`,Oc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new dr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Ge({vertexShader:_v,fragmentShader:yv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new De(new hn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},zc=class extends Xi{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,v=typeof XRWebGLBinding<"u",m=new Oc,g={},x=t.getContextAttributes(),M=null,y=null,S=[],w=[],_=new Ee,b=null,E=null,R=new hi;R.viewport=new Be;let C=new hi;C.viewport=new Be;let L=[R,C],N=new Xo,P=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let oe=S[$];return oe===void 0&&(oe=new As,S[$]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function($){let oe=S[$];return oe===void 0&&(oe=new As,S[$]=oe),oe.getGripSpace()},this.getHand=function($){let oe=S[$];return oe===void 0&&(oe=new As,S[$]=oe),oe.getHandSpace()};function H($){let oe=w.indexOf($.inputSource);if(oe===-1)return;let fe=S[oe];fe!==void 0&&(fe.update($.inputSource,$.frame,c||o),fe.dispatchEvent({type:$.type,data:$.inputSource}))}function B(){s.removeEventListener("select",H),s.removeEventListener("selectstart",H),s.removeEventListener("selectend",H),s.removeEventListener("squeeze",H),s.removeEventListener("squeezestart",H),s.removeEventListener("squeezeend",H),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",K);for(let $=0;$<S.length;$++){let oe=w[$];oe!==null&&(w[$]=null,S[$].disconnect(oe))}P=null,O=null,m.reset();for(let $ in g)delete g[$];if(e.setRenderTarget(M),d=null,f=null,u=null,s=null,y=null,ye.stop(),i.isPresenting=!1,e.setPixelRatio(b),e.setSize(_.width,_.height,!1),E!==null){let $=E.camera;$.fov=E.fov,$.zoom=E.zoom,$.updateProjectionMatrix(),E=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,i.isPresenting===!0&&Le("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,i.isPresenting===!0&&Le("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",H),s.addEventListener("selectstart",H),s.addEventListener("selectend",H),s.addEventListener("squeeze",H),s.addEventListener("squeezestart",H),s.addEventListener("squeezeend",H),s.addEventListener("end",B),s.addEventListener("inputsourceschange",K),x.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(_),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let fe=null,Se=null,ae=null;x.depth&&(ae=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,fe=x.stencil?un:ln,Se=x.stencil?Qn:Hi);let Oe={colorFormat:t.RGBA8,depthFormat:ae,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Oe),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),y=new ht(f.textureWidth,f.textureHeight,{format:It,type:Qe,depthTexture:new gi(f.textureWidth,f.textureHeight,Se,void 0,void 0,void 0,void 0,void 0,void 0,fe),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let fe={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,fe),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new ht(d.framebufferWidth,d.framebufferHeight,{format:It,type:Qe,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),ye.setContext(s),ye.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function K($){for(let oe=0;oe<$.removed.length;oe++){let fe=$.removed[oe],Se=w.indexOf(fe);Se>=0&&(w[Se]=null,S[Se].disconnect(fe))}for(let oe=0;oe<$.added.length;oe++){let fe=$.added[oe],Se=w.indexOf(fe);if(Se===-1){for(let Oe=0;Oe<S.length;Oe++)if(Oe>=w.length){w.push(fe),Se=Oe;break}else if(w[Oe]===null){w[Oe]=fe,Se=Oe;break}if(Se===-1)break}let ae=S[Se];ae&&ae.connect(fe)}}function k($,oe){oe===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(oe.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let oe=$.near,fe=$.far;m.texture!==null&&(m.depthNear>0&&(oe=m.depthNear),m.depthFar>0&&(fe=m.depthFar)),N.near=C.near=R.near=oe,N.far=C.far=R.far=fe,(P!==N.near||O!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),P=N.near,O=N.far),N.layers.mask=$.layers.mask|6,R.layers.mask=N.layers.mask&-5,C.layers.mask=N.layers.mask&-3;let Se=$.parent,ae=N.cameras;k(N,Se);for(let Oe=0;Oe<ae.length;Oe++)k(ae[Oe],Se);N.projectionMatrix.copy(R.projectionMatrix),N.projectionMatrixInverse.copy(R.projectionMatrixInverse),E===null&&$.isPerspectiveCamera&&(E={camera:$,fov:$.fov,zoom:$.zoom}),Y($,N,Se)};function Y($,oe,fe){fe===null?$.matrix.copy(oe.matrixWorld):($.matrix.copy(fe.matrixWorld),$.matrix.invert(),$.matrix.multiply(oe.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(oe.projectionMatrix),$.projectionMatrixInverse.copy(oe.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=ws*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function($){l=$,f!==null&&(f.fixedFoveation=$),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=$)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function($){return g[$]};let ee=null;function ie($,oe){if(h=oe.getViewerPose(c||o),p=oe,h!==null){let fe=h.views;d!==null&&(e.setRenderTargetFramebuffer(y,d.framebuffer),e.setRenderTarget(y));let Se=!1;fe.length!==N.cameras.length&&(N.cameras.length=0,Se=!0);for(let Pe=0;Pe<fe.length;Pe++){let nt=fe[Pe],rt=null;if(d!==null)rt=d.getViewport(nt);else{let mt=u.getViewSubImage(f,nt);rt=mt.viewport,Pe===0&&(e.setRenderTargetTextures(y,mt.colorTexture,mt.depthStencilTexture),e.setRenderTarget(y))}let We=L[Pe];We===void 0&&(We=new hi,We.layers.enable(Pe),We.viewport=new Be,L[Pe]=We),We.matrix.fromArray(nt.transform.matrix),We.matrix.decompose(We.position,We.quaternion,We.scale),We.projectionMatrix.fromArray(nt.projectionMatrix),We.projectionMatrixInverse.copy(We.projectionMatrix).invert(),We.viewport.set(rt.x,rt.y,rt.width,rt.height),Pe===0&&(N.matrix.copy(We.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Se===!0&&N.cameras.push(We)}let ae=s.enabledFeatures;if(ae&&ae.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){u=i.getBinding();let Pe=u.getDepthInformation(fe[0]);Pe&&Pe.isValid&&Pe.texture&&m.init(Pe,s.renderState)}if(ae&&ae.includes("camera-access")&&v){e.state.unbindTexture(),u=i.getBinding();for(let Pe=0;Pe<fe.length;Pe++){let nt=fe[Pe].camera;if(nt){let rt=g[nt];rt||(rt=new dr,g[nt]=rt);let We=u.getCameraImage(nt);rt.sourceTexture=We}}}}for(let fe=0;fe<S.length;fe++){let Se=w[fe],ae=S[fe];Se!==null&&ae!==void 0&&ae.update(Se,oe,c||o)}ee&&ee($,oe),oe.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:oe}),p=null}let ye=new Gu;ye.setAnimationLoop(ie),this.setAnimationLoop=function($){ee=$},this.dispose=function(){}}},Mv=new Ne,ju=new Fe;ju.set(-1,0,0,0,1,0,0,0,1);function Sv(n,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,Ec(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,x,M,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,y)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),v(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,x,M):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===ui&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===ui&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let x=e.get(g),M=x.envMap,y=x.envMapRotation;M&&(m.envMap.value=M,m.envMapRotation.value.setFromMatrix4(Mv.makeRotationFromEuler(y)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(ju),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,x,M){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*x,m.scale.value=M*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,x){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===ui&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function v(m,g){let x=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function bv(n,e,t,i){let s={},r={};function o(x,M){let y=M.program;i.uniformBlockBinding(x,y,s[x.id])}function a(x,M){let y=s[x.id];y===void 0&&(p(x),y=l(x),s[x.id]=y,x.addEventListener("dispose",m));let S=M.program;i.updateUBOMapping(x,S);let w=e.render.frame;r[x.id]!==w&&(c(x),r[x.id]=w)}function l(x){let M=n.createBuffer(),y=x.__size,S=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,y,S),n.bindBuffer(n.UNIFORM_BUFFER,null),M}function c(x){let M=s[x.id],y=x.uniforms,S=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,M);for(let w=0,_=y.length;w<_;w++){let b=y[w];if(Array.isArray(b))for(let E=0,R=b.length;E<R;E++)h(b[E],w,E,S);else h(b,w,0,S)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(x,M,y,S){if(f(x,M,y,S)===!0){let w=x.__offset,_=x.value;if(Array.isArray(_)){let b=0;for(let E=0;E<_.length;E++){let R=_[E],C=v(R,!0);u(R,x.__data,b),b+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,x.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,w,x.__data)}}function u(x,M,y){typeof x=="number"||typeof x=="boolean"?M[y]=x:x.isMatrix3?(M[y]=x.elements[0],M[y+1]=x.elements[1],M[y+2]=x.elements[2],M[y+3]=0,M[y+4]=x.elements[3],M[y+5]=x.elements[4],M[y+6]=x.elements[5],M[y+7]=0,M[y+8]=x.elements[6],M[y+9]=x.elements[7],M[y+10]=x.elements[8],M[y+11]=0):ArrayBuffer.isView(x)?M.set(x.subarray(0,M.length-y),y):x.toArray(M,y)}function f(x,M,y,S){let w=x.value,_=M+"_"+y;if(Array.isArray(w)){S[_]===void 0&&(S[_]=[]);let b=S[_],E=!1;for(let R=0;R<w.length;R++)d(w[R],b,R)===!0&&(E=!0);return E}return d(w,S,_)}function d(x,M,y){if(M[y]===void 0)return typeof x=="number"||typeof x=="boolean"?M[y]=x:ArrayBuffer.isView(x)?M[y]=x.slice():M[y]=x.clone(),!0;{let S=M[y];if(typeof x=="number"||typeof x=="boolean"){if(S!==x)return M[y]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(S.equals(x)===!1)return S.copy(x),!0}}return!1}function p(x){let M=x.uniforms,y=0,S=16;for(let _=0,b=M.length;_<b;_++){let E=Array.isArray(M[_])?M[_]:[M[_]];for(let R=0,C=E.length;R<C;R++){let L=E[R],N=Array.isArray(L.value)?L.value:[L.value],P=Array.isArray(M[_])||Array.isArray(L.value),O=y;for(let B=0,K=N.length;B<K;B++){let k=N[B],Y=v(k,P),ee=y%S,ie=ee%Y.boundary,ye=ee+ie;y+=ie,ye!==0&&S-ye<Y.storage&&(y+=S-ye),B===0&&(O=y),y+=Y.storage}let H=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new H((y-O)/Float32Array.BYTES_PER_ELEMENT),L.__offset=O}}let w=y%S;return w>0&&(y+=S-w),x.__size=y,x.__cache={},this}function v(x,M){let y={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(y.boundary=4,y.storage=4):x.isVector2?(y.boundary=8,y.storage=8):x.isVector3||x.isColor?(y.boundary=16,y.storage=12):x.isVector4?(y.boundary=16,y.storage=16):x.isMatrix3?(y.boundary=16,y.storage=48):x.isMatrix4?(y.boundary=16,y.storage=64):x.isTexture?Le("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(y.boundary=16,y.storage=x.byteLength):Le("WebGLRenderer: Unsupported uniform value type.",x),M===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(x){let M=x.target;M.removeEventListener("dispose",m),n.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function g(){for(let x in s)n.deleteBuffer(s[x]);s={},r={}}return{bind:o,update:a,dispose:g}}var wv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ki=null;function Ev(){return Ki===null&&(Ki=new Kn(wv,16,16,fi,ai),Ki.name="DFG_LUT",Ki.minFilter=$e,Ki.magFilter=$e,Ki.wrapS=pi,Ki.wrapT=pi,Ki.generateMipmaps=!1,Ki.needsUpdate=!0),Ki}var Fa=class{constructor(e={}){let{canvas:t=uu(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Qe}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let v=d,m=new Set([ta,ea,Qo]),g=new Set([Qe,Hi,Us,Qn,Jo,jo]),x=new Uint32Array(4),M=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},S=null,w=null,_=[],b=[],E=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Pi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,C=!1,L=null,N=null,P=null,O=null;this._outputColorSpace=Vt;let H=0,B=0,K=null,k=-1,Y=null,ee=new Be,ie=new Be,ye=null,$=new Xe(0),oe=0,fe=t.width,Se=t.height,ae=1,Oe=null,wt=null,Pe=new Be(0,0,fe,Se),nt=new Be(0,0,fe,Se),rt=!1,We=new $i,mt=new Io,Nt=!1,kt=!1,xt=new Ne,bi=new U,zt=new Be,di={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},wi=!1;function Ei(){return K===null?ae:1}let z=i;function Ti(A,F){return t.getContext(A,F)}let Mt,St,ge,Gt,Ie,ze,I,T,W,ne,te,le,pe,J,j,he,D,Q,Z,ue,re,ce,Ae;try{let A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Re,!1),t.addEventListener("webglcontextrestored",Ve,!1),t.addEventListener("webglcontextcreationerror",ve,!1),z===null){let F="webgl2";if(z=Ti(F,A),z===null)throw Ti(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}qe()}catch(A){throw t.removeEventListener("webglcontextlost",Re,!1),t.removeEventListener("webglcontextrestored",Ve,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),Ue("WebGLRenderer: "+A.message),A}function qe(){Mt=new Um(z),Mt.init(),re=new xv(z,Mt),St=new Em(z,Mt,e,re),ge=new gv(z,Mt),St.reversedDepthBuffer&&f&&ge.buffers.depth.setReversed(!0),N=z.createFramebuffer(),P=z.createFramebuffer(),O=z.createFramebuffer(),Gt=new Bm(z),Ie=new iv,ze=new vv(z,Mt,ge,Ie,St,re,Gt),I=new Fm(R),T=new kd(z),ce=new bm(z,T),W=new Om(z,T,Gt,ce),ne=new km(z,W,T,ce,Gt),Q=new Hm(z,St,ze),j=new Tm(Ie),te=new tv(R,I,Mt,St,ce,j),le=new Sv(R,Ie),pe=new sv,J=new hv(Mt),D=new Sm(R,I,ge,ne,p,l),he=new mv(R,ne,St),Ae=new bv(z,Gt,St,ge),Z=new wm(z,Mt,Gt),ue=new zm(z,Mt,Gt),Gt.programs=te.programs,R.capabilities=St,R.extensions=Mt,R.properties=Ie,R.renderLists=pe,R.shadowMap=he,R.state=ge,R.info=Gt}v!==Qe&&(E=new Vm(v,t.width,t.height,a,s,r));let se=new zc(R,z);this.xr=se,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let A=Mt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Mt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return ae},this.setPixelRatio=function(A){A!==void 0&&(ae=A,this.setSize(fe,Se,!1))},this.getSize=function(A){return A.set(fe,Se)},this.setSize=function(A,F,X=!0){if(se.isPresenting){Le("WebGLRenderer: Can't change size while VR device is presenting.");return}fe=A,Se=F,t.width=Math.floor(A*ae),t.height=Math.floor(F*ae),X===!0&&(t.style.width=A+"px",t.style.height=F+"px"),E!==null&&E.setSize(t.width,t.height),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(fe*ae,Se*ae).floor()},this.setDrawingBufferSize=function(A,F,X){fe=A,Se=F,ae=X,t.width=Math.floor(A*X),t.height=Math.floor(F*X),this.setViewport(0,0,A,F)},this.setEffects=function(A){if(v===Qe){Ue("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let F=0;F<A.length;F++)if(A[F].isOutputPass===!0){Le("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(ee)},this.getViewport=function(A){return A.copy(Pe)},this.setViewport=function(A,F,X,V){A.isVector4?Pe.set(A.x,A.y,A.z,A.w):Pe.set(A,F,X,V),ge.viewport(ee.copy(Pe).multiplyScalar(Ei()).round())},this.getScissor=function(A){return A.copy(nt)},this.setScissor=function(A,F,X,V){A.isVector4?nt.set(A.x,A.y,A.z,A.w):nt.set(A,F,X,V),ge.scissor(ie.copy(nt).multiplyScalar(Ei()).round())},this.getScissorTest=function(){return rt},this.setScissorTest=function(A){ge.setScissorTest(rt=A)},this.setOpaqueSort=function(A){Oe=A},this.setTransparentSort=function(A){wt=A},this.getClearColor=function(A){return A.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(A=!0,F=!0,X=!0){let V=0;if(A){let q=!1;if(K!==null){let me=K.texture.format;q=m.has(me)}if(q){let me=K.texture.type,Me=g.has(me),de=D.getClearColor(),_e=D.getClearAlpha(),Te=de.r,He=de.g,Ze=de.b;Me?(x[0]=Te,x[1]=He,x[2]=Ze,x[3]=_e,z.clearBufferuiv(z.COLOR,0,x)):(M[0]=Te,M[1]=He,M[2]=Ze,M[3]=_e,z.clearBufferiv(z.COLOR,0,M))}else V|=z.COLOR_BUFFER_BIT}F&&(V|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(V|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&z.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),L=A},this.dispose=function(){t.removeEventListener("webglcontextlost",Re,!1),t.removeEventListener("webglcontextrestored",Ve,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),D.dispose(),pe.dispose(),J.dispose(),ze.dispose(),Ie.dispose(),I.dispose(),ne.dispose(),W.dispose(),ce.dispose(),Ae.dispose(),te.dispose(),se.dispose(),se.removeEventListener("sessionstart",Jc),se.removeEventListener("sessionend",jc),Bn.stop()};function Re(A){A.preventDefault(),Mc("WebGLRenderer: Context Lost."),C=!0}function Ve(){Mc("WebGLRenderer: Context Restored."),C=!1;let A=Gt.autoReset,F=he.enabled,X=he.autoUpdate,V=he.needsUpdate,q=he.type;qe(),Gt.autoReset=A,he.enabled=F,he.autoUpdate=X,he.needsUpdate=V,he.type=q}function ve(A){Ue("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function ft(A){let F=A.target;F.removeEventListener("dispose",ft),Yt(F)}function Yt(A){_n(A),Ie.remove(A)}function _n(A){let F=Ie.get(A).programs;F!==void 0&&(F.forEach(function(X){te.releaseProgram(X)}),A.isShaderMaterial&&te.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,X,V,q,me){F===null&&(F=di);let Me=q.isMesh&&(q.matrixWorld.determinantAffine?.()??q.matrixWorld.determinant())<0,de=kf(A,F,X,V,q);ge.setMaterial(V,Me);let _e=X.index,Te=1;if(V.wireframe===!0){if(_e=W.getWireframeAttribute(X),_e===void 0)return;Te=2}let He=X.drawRange,Ze=X.attributes.position,be=He.start*Te,Ke=(He.start+He.count)*Te;me!==null&&(be=Math.max(be,me.start*Te),Ke=Math.min(Ke,(me.start+me.count)*Te)),_e!==null?(be=Math.max(be,0),Ke=Math.min(Ke,_e.count)):Ze!=null&&(be=Math.max(be,0),Ke=Math.min(Ke,Ze.count));let Bt=Ke-be;if(Bt<0||Bt===1/0)return;ce.setup(q,V,de,X,_e);let gt,pt=Z;if(_e!==null&&(gt=T.get(_e),pt=ue,pt.setIndex(gt)),q.isMesh)V.wireframe===!0?(ge.setLineWidth(V.wireframeLinewidth*Ei()),pt.setMode(z.LINES)):pt.setMode(z.TRIANGLES);else if(q.isLine){let ei=V.linewidth;ei===void 0&&(ei=1),ge.setLineWidth(ei*Ei()),q.isLineSegments?pt.setMode(z.LINES):q.isLineLoop?pt.setMode(z.LINE_LOOP):pt.setMode(z.LINE_STRIP)}else q.isPoints?pt.setMode(z.POINTS):q.isSprite&&pt.setMode(z.TRIANGLES);if(q.isBatchedMesh)if(Mt.get("WEBGL_multi_draw"))pt.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let ei=q._multiDrawStarts,we=q._multiDrawCounts,ci=q._multiDrawCount,ot=_e?T.get(_e).bytesPerElement:1,Hn=Ie.get(V).currentProgram.getUniforms();for(let ti=0;ti<ci;ti++)Hn.setValue(z,"_gl_DrawID",ti),pt.render(ei[ti]/ot,we[ti])}else if(q.isInstancedMesh)pt.renderInstances(be,Bt,q.count);else if(X.isInstancedBufferGeometry){let ei=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,we=Math.min(X.instanceCount,ei);pt.renderInstances(be,Bt,we)}else pt.render(be,Bt)};function Kc(A,F,X,V){L!==null&&A.isNodeMaterial&&L.setObject(V,A),Nt===!0&&j.setState(A,X,!1),A.transparent===!0&&A.side===At&&A.forceSinglePass===!1?(A.side=ui,A.needsUpdate=!0,Zs(A,F,V),A.side=Pn,A.needsUpdate=!0,Zs(A,F,V),A.side=At):Zs(A,F,V)}this.compile=function(A,F,X=null){X===null&&(X=A),L!==null&&L.renderStart(A,F,X),w=J.get(X),w.init(F),b.push(w),X.traverseVisible(function(q){q.isLight&&q.layers.test(F.layers)&&(w.pushLight(q),q.castShadow&&w.pushShadow(q))}),A!==X&&A.traverseVisible(function(q){q.isLight&&q.layers.test(F.layers)&&(w.pushLight(q),q.castShadow&&w.pushShadow(q))}),w.setupLights(),L!==null&&L.updateLights(w.state.lightsArray),kt=this.localClippingEnabled,Nt=j.init(this.clippingPlanes,kt),Nt===!0&&j.setGlobalState(this.clippingPlanes,F),L!==null&&he.render(w.state.shadowsArray,X,F);let V=new Set;return A.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let me=q.material;if(me)if(Array.isArray(me))for(let Me=0;Me<me.length;Me++){let de=me[Me];Kc(de,X,F,q),V.add(de)}else Kc(me,X,F,q),V.add(me)}),w=b.pop(),L!==null&&L.renderEnd(),V},this.compileAsync=function(A,F,X=null){let V=this.compile(A,F,X);return new Promise(q=>{function me(){if(V.forEach(function(Me){let _e=Ie.get(Me).currentProgram;(_e===void 0||_e.isReady())&&V.delete(Me)}),V.size===0){q(A);return}setTimeout(me,10)}Mt.get("KHR_parallel_shader_compile")!==null?me():setTimeout(me,10)})};let bl=null;function Bf(A){bl&&bl(A)}function Jc(){Bn.stop()}function jc(){Bn.start()}let Bn=new Gu;Bn.setAnimationLoop(Bf),typeof self<"u"&&Bn.setContext(self),this.setAnimationLoop=function(A){bl=A,se.setAnimationLoop(A),A===null?Bn.stop():Bn.start()},se.addEventListener("sessionstart",Jc),se.addEventListener("sessionend",jc),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){Ue("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;L!==null&&L.renderStart(A,F);let X=se.enabled===!0&&se.isPresenting===!0,V=E!==null&&(K===null||X)&&E.begin(R,K);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),se.enabled===!0&&se.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(se.cameraAutoUpdate===!0&&se.updateCamera(F),F=se.getCamera()),A.isScene===!0&&A.onBeforeRender(R,A,F,K),w=J.get(A,b.length),w.init(F),w.state.textureUnits=ze.getTextureUnits(),b.push(w),xt.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?mt.setFromArrayCamera(F):We.setFromProjectionMatrix(xt,Ri,F.reversedDepth),kt=this.localClippingEnabled,Nt=j.init(this.clippingPlanes,kt),S=pe.get(A,_.length),S.init(),_.push(S),this.info.render.frame++,se.enabled===!0&&se.isPresenting===!0){let Me=R.xr.getDepthSensingMesh();Me!==null&&wl(Me,F,-1/0,R.sortObjects)}wl(A,F,0,R.sortObjects),S.finish(),L!==null&&L.updateLights(w.state.lightsArray),R.sortObjects===!0&&S.sort(Oe,wt),wi=se.enabled===!1||se.isPresenting===!1||se.hasDepthSensing()===!1,wi&&D.addToRenderList(S,A),this.info.autoReset===!0&&this.info.reset(),Nt===!0&&j.beginShadows();let q=w.state.shadowsArray;if(he.render(q,A,F),Nt===!0&&j.endShadows(),(V&&E.hasRenderPass())===!1){let Me=S.opaque,de=S.transmissive;if(w.setupLights(),F.isArrayCamera){let _e=F.cameras;if(de.length>0)for(let Te=0,He=_e.length;Te<He;Te++){let Ze=_e[Te];eh(Me,de,A,Ze)}wi&&D.render(A);for(let Te=0,He=_e.length;Te<He;Te++){let Ze=_e[Te];Qc(S,A,Ze,Ze.viewport)}}else de.length>0&&eh(Me,de,A,F),wi&&D.render(A),Qc(S,A,F)}K!==null&&B===0&&(ze.updateMultisampleRenderTarget(K),ze.updateRenderTargetMipmap(K)),V&&E.end(R),A.isScene===!0&&A.onAfterRender(R,A,F),ce.resetDefaultState(),k=-1,Y=null,b.pop(),b.length>0?(w=b[b.length-1],ze.setTextureUnits(w.state.textureUnits),Nt===!0&&j.setGlobalState(R.clippingPlanes,w.state.camera)):w=null,_.pop(),_.length>0?S=_[_.length-1]:S=null,L!==null&&L.renderEnd()};function wl(A,F,X,V){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)X=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLight)w.pushLight(A),A.castShadow&&w.pushShadow(A);else if(A.isSprite){let Me=F.isArrayCamera?mt:We;if(!A.frustumCulled||(A.intersectsFrustum?A.intersectsFrustum(Me):A.isSprite?Me.intersectsSprite(A):Me.intersectsObject(A))){V&&zt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(xt);let de=ne.update(A),_e=A.material;_e.visible&&S.push(A,de,_e,X,zt.z,null,F)}}else if(A.isMesh||A.isLine||A.isPoints){let Me=F.isArrayCamera?mt:We;if(!A.frustumCulled||(A.intersectsFrustum?A.intersectsFrustum(Me):A.isSprite?Me.intersectsSprite(A):Me.intersectsObject(A))){let de=ne.update(A),_e=A.material;if(V&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),zt.copy(A.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),zt.copy(de.boundingSphere.center)),zt.applyMatrix4(A.matrixWorld).applyMatrix4(xt)),Array.isArray(_e)){let Te=de.groups;for(let He=0,Ze=Te.length;He<Ze;He++){let be=Te[He],Ke=_e[be.materialIndex];Ke&&Ke.visible&&S.push(A,de,Ke,X,zt.z,be,F)}}else _e.visible&&S.push(A,de,_e,X,zt.z,null,F)}}}let me=A.children;for(let Me=0,de=me.length;Me<de;Me++)wl(me[Me],F,X,V)}function Qc(A,F,X,V){let{opaque:q,transmissive:me,transparent:Me}=A;w.setupLightsView(X),Nt===!0&&j.setGlobalState(R.clippingPlanes,X),V&&ge.viewport(ee.copy(V)),q.length>0&&Xr(q,F,X),me.length>0&&Xr(me,F,X),Me.length>0&&Xr(Me,F,X),ge.buffers.depth.setTest(!0),ge.buffers.depth.setMask(!0),ge.buffers.color.setMask(!0),ge.setPolygonOffset(!1)}function eh(A,F,X,V){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[V.id]===void 0){let be=Mt.has("EXT_color_buffer_half_float")||Mt.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[V.id]=new ht(1,1,{generateMipmaps:!0,type:be?ai:Qe,minFilter:bt,samples:Math.max(4,St.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Je.workingColorSpace})}let me=w.state.transmissionRenderTarget[V.id],Me=V.viewport||ee;me.setSize(Me.z*R.transmissionResolutionScale,Me.w*R.transmissionResolutionScale);let de=R.getRenderTarget(),_e=R.getActiveCubeFace(),Te=R.getActiveMipmapLevel();R.setRenderTarget(me),R.getClearColor($),oe=R.getClearAlpha(),oe<1&&R.setClearColor(16777215,.5),R.clear(),wi&&D.render(X);let He=R.toneMapping;R.toneMapping=Pi;let Ze=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),w.setupLightsView(V),Nt===!0&&j.setGlobalState(R.clippingPlanes,V),Xr(A,X,V),ze.updateMultisampleRenderTarget(me),ze.updateRenderTargetMipmap(me),Mt.has("WEBGL_multisampled_render_to_texture")===!1){let be=!1;for(let Ke=0,Bt=F.length;Ke<Bt;Ke++){let gt=F[Ke],{object:pt,geometry:ei,material:we,group:ci}=gt;if(we.side===At&&pt.layers.test(V.layers)){let ot=we.side;we.side=ui,we.needsUpdate=!0,th(pt,X,V,ei,we,ci),we.side=ot,we.needsUpdate=!0,be=!0}}be===!0&&(ze.updateMultisampleRenderTarget(me),ze.updateRenderTargetMipmap(me))}R.setRenderTarget(de,_e,Te),R.setClearColor($,oe),Ze!==void 0&&(V.viewport=Ze),R.toneMapping=He}function Xr(A,F,X){let V=F.isScene===!0?F.overrideMaterial:null;for(let q=0,me=A.length;q<me;q++){let Me=A[q],{object:de,geometry:_e,group:Te}=Me,He=Me.material;He.allowOverride===!0&&V!==null&&(He=V),de.layers.test(X.layers)&&th(de,F,X,_e,He,Te)}}function th(A,F,X,V,q,me){L!==null&&q.isNodeMaterial&&L.setObject(A,q),A.onBeforeRender(R,F,X,V,q,me),A.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),q.onBeforeRender(R,F,X,V,A,me),q.transparent===!0&&q.side===At&&q.forceSinglePass===!1?(q.side=ui,q.needsUpdate=!0,R.renderBufferDirect(X,F,V,q,A,me),q.side=Pn,q.needsUpdate=!0,R.renderBufferDirect(X,F,V,q,A,me),q.side=At):R.renderBufferDirect(X,F,V,q,A,me),A.onAfterRender(R,F,X,V,q,me)}function ih(A){let F=0;for(let X of A)X.texture!==null&&F++;return F}function Zs(A,F,X){F.isScene!==!0&&(F=di);let V=Ie.get(A),q=w.state.lights,me=w.state.shadowsArray,Me=q.state.version,de=te.getParameters(A,q.state,me,F,X,w.state.lightProbeGridArray),_e=te.getProgramCacheKey(de),Te=V.programs;V.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?F.environment:null,V.fog=F.fog;let He=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;V.envMap=I.get(A.envMap||V.environment,He),V.envMapRotation=V.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,Te===void 0&&(A.addEventListener("dispose",ft),Te=new Map,V.programs=Te,V.programVariants=new Map);let Ze=Te.get(_e);if(Ze!==void 0){if(V.currentProgram===Ze&&V.lightsStateVersion===Me)return sh(A,de),Ze}else de.uniforms=te.getUniforms(A),L!==null&&A.isNodeMaterial&&L.build(A,X,de),A.onBeforeCompile(de,R),Ze=te.acquireProgram(de,_e),Te.set(_e,Ze),V.uniforms=de.uniforms;let be=V.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(be.clippingPlanes=j.uniform),sh(A,de),V.needsLights=Vf(A),V.lightsStateVersion=Me,V.needsLights&&(be.ambientLightColor.value=q.state.ambient,be.lightProbe.value=q.state.probe,be.sunLights.value=q.state.sun,be.sunLightShadows.value=q.state.sunShadow,be.directionalLights.value=q.state.directional,be.directionalLightShadows.value=q.state.directionalShadow,be.spotLights.value=q.state.spot,be.spotLightShadows.value=q.state.spotShadow,be.rectAreaLights.value=q.state.rectArea,be.ltc_1.value=q.state.rectAreaLTC1,be.ltc_2.value=q.state.rectAreaLTC2,be.pointLights.value=q.state.point,be.pointLightShadows.value=q.state.pointShadow,be.hemisphereLights.value=q.state.hemi,be.sunShadowMatrix.value=q.state.sunShadowMatrix,be.sunShadowCascade.value=q.state.sunShadowCascade,be.directionalShadowMatrix.value=q.state.directionalShadowMatrix,be.spotLightMatrix.value=q.state.spotLightMatrix,be.spotLightMap.value=q.state.spotLightMap,be.pointShadowMatrix.value=q.state.pointShadowMatrix),V.numLightProbeGrids=ih(w.state.lightProbeGridArray),V.currentProgram=Ze,V.uniformsList=null,Ze}function Hf(A,F,X,V,q){let me=Ie.get(A),Me=me.currentProgram.id+","+V+","+q,de=me.programVariants.get(Me);return de===void 0?(de=Zs(A,F,X),me.programVariants.set(Me,de)):(me.currentProgram=de,me.uniformsList=null,me.outputColorSpace=V,me.toneMapping=q),de}function nh(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=Bs.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function sh(A,F){let X=Ie.get(A);X.outputColorSpace=F.outputColorSpace,X.batching=F.batching,X.batchingColor=F.batchingColor,X.instancing=F.instancing,X.instancingColor=F.instancingColor,X.instancingMorph=F.instancingMorph,X.skinning=F.skinning,X.morphTargets=F.morphTargets,X.morphNormals=F.morphNormals,X.morphColors=F.morphColors,X.morphTargetsCount=F.morphTargetsCount,X.numClippingPlanes=F.numClippingPlanes,X.numIntersection=F.numClipIntersection,X.vertexAlphas=F.vertexAlphas,X.vertexTangents=F.vertexTangents,X.toneMapping=F.toneMapping}function kf(A,F,X,V,q){F.isScene!==!0&&(F=di),ze.resetTextureUnits();let me=F.fog,Me=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?F.environment:null,de=K===null?R.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Je.workingColorSpace,_e=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,Te=I.get(V.envMap||Me,_e),He=V.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ze=!!X.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),be=!!X.morphAttributes.position,Ke=!!X.morphAttributes.normal,Bt=!!X.morphAttributes.color,gt=Pi;V.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(gt=R.toneMapping);let pt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,ei=pt!==void 0?pt.length:0,we=Ie.get(V),ci=w.state.lights;if(Nt===!0&&(kt===!0||A!==Y)){let Et=A===Y&&V.id===k;j.setState(V,A,Et)}let ot=!1,Hn=!1;V.version===we.__version?we.needsLights&&we.lightsStateVersion!==ci.state.version||q.isBatchedMesh&&we.batching===!1||!q.isBatchedMesh&&we.batching===!0||q.isBatchedMesh&&we.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&we.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&we.instancing===!1||!q.isInstancedMesh&&we.instancing===!0||q.isSkinnedMesh&&we.skinning===!1||!q.isSkinnedMesh&&we.skinning===!0||q.isInstancedMesh&&we.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&we.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&we.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&we.instancingMorph===!1&&q.morphTexture!==null||we.envMap!==Te||V.fog===!0&&we.fog!==me||we.numClippingPlanes!==void 0&&(we.numClippingPlanes!==j.numPlanes||we.numIntersection!==j.numIntersection)||we.vertexAlphas!==He||we.vertexTangents!==Ze||we.morphTargets!==be||we.morphNormals!==Ke||we.morphColors!==Bt||we.morphTargetsCount!==ei||we.numLightProbeGrids!==ih(w.state.lightProbeGridArray)?ot=!0:(we.outputColorSpace!==de||we.toneMapping!==gt)&&(Hn=!0):(ot=!0,we.__version=V.version);let ti=we.currentProgram;(ot===!0||Hn===!0)&&(ti=Hn===!0?Hf(V,F,q,de,gt):Zs(V,F,q),L&&V.isNodeMaterial&&L.onUpdateProgram(V,ti,we));let Yr=!1,yn=!1,kn=!1,tt=ti.getUniforms(),Jt=we.uniforms;if(ge.useProgram(ti.program)&&(Yr=!0,yn=!0,kn=!0),V.id!==k&&(k=V.id,yn=!0),Yr||Y!==A){ge.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),tt.setValue(z,"projectionMatrix",A.projectionMatrix),tt.setValue(z,"viewMatrix",A.matrixWorldInverse);let $t=tt.map.cameraPosition;$t!==void 0&&$t.setValue(z,bi.setFromMatrixPosition(A.matrixWorld)),St.logarithmicDepthBuffer&&tt.setValue(z,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&tt.setValue(z,"isOrthographic",A.isOrthographicCamera===!0),Y!==A&&(Y=A,yn=!0,kn=!0)}if(we.needsLights&&(ci.state.sunShadowMap.length>0&&tt.setValue(z,"sunShadowMap",ci.state.sunShadowMap,ze),ci.state.directionalShadowMap.length>0&&tt.setValue(z,"directionalShadowMap",ci.state.directionalShadowMap,ze),ci.state.spotShadowMap.length>0&&tt.setValue(z,"spotShadowMap",ci.state.spotShadowMap,ze),ci.state.pointShadowMap.length>0&&tt.setValue(z,"pointShadowMap",ci.state.pointShadowMap,ze)),q.isSkinnedMesh){tt.setOptional(z,q,"bindMatrix"),tt.setOptional(z,q,"bindMatrixInverse");let Et=q.skeleton;Et&&(Et.boneTexture===null&&Et.computeBoneTexture(),tt.setValue(z,"boneTexture",Et.boneTexture,ze))}q.isBatchedMesh&&(tt.setOptional(z,q,"batchingTexture"),tt.setValue(z,"batchingTexture",q._matricesTexture,ze),tt.setOptional(z,q,"batchingIdTexture"),tt.setValue(z,"batchingIdTexture",q._indirectTexture,ze),tt.setOptional(z,q,"batchingColorTexture"),q._colorsTexture!==null&&tt.setValue(z,"batchingColorTexture",q._colorsTexture,ze));let Di=X.morphAttributes;if((Di.position!==void 0||Di.normal!==void 0||Di.color!==void 0)&&Q.update(q,X,ti),(yn||we.receiveShadow!==q.receiveShadow)&&(we.receiveShadow=q.receiveShadow,tt.setValue(z,"receiveShadow",q.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&F.environment!==null&&(Jt.envMapIntensity.value=F.environmentIntensity),Jt.dfgLUT!==void 0&&(Jt.dfgLUT.value=Ev()),yn){if(tt.setValue(z,"toneMappingExposure",R.toneMappingExposure),we.needsLights&&Gf(Jt,kn),me&&V.fog===!0&&le.refreshFogUniforms(Jt,me),le.refreshMaterialUniforms(Jt,V,ae,Se,w.state.transmissionRenderTarget[A.id]),we.needsLights&&we.numLightProbeGrids>0){let Et=y,$t=0;for(let en of w.state.lightProbeGridArray)en.texture!==null&&(Et.textures[$t]=en.texture,Et.min[$t]=en.boundingBox.min,Et.max[$t]=en.boundingBox.max,Et.resolution[$t]=en.resolution,$t++);for(let en in Et)Et[en].length=$t;Jt.probesSH.value=Et.textures,Jt.probesMin.value=Et.min,Jt.probesMax.value=Et.max,Jt.probesResolution.value=Et.resolution}Bs.upload(z,nh(we),Jt,ze)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(Bs.upload(z,nh(we),Jt,ze),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&tt.setValue(z,"center",q.center),tt.setValue(z,"modelViewMatrix",q.modelViewMatrix),tt.setValue(z,"normalMatrix",q.normalMatrix),tt.setValue(z,"modelMatrix",q.matrixWorld),V.uniformsGroups!==void 0){let Et=V.uniformsGroups;for(let $t=0,en=Et.length;$t<en;$t++){let oh=Et[$t];Ae.update(oh,ti),Ae.bind(oh,ti)}}return ti}function Gf(A,F){A.ambientLightColor.needsUpdate=F,A.lightProbe.needsUpdate=F,A.sunLights.needsUpdate=F,A.sunLightShadows.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function Vf(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(A,F,X){let V=Ie.get(A);V.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Ie.get(A.texture).__webglTexture=F,Ie.get(A.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:X,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,F){let X=Ie.get(A);X.__webglFramebuffer=F,X.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(A,F=0,X=0){K=A,H=F,B=X;let V=null,q=!1,me=!1;if(A){let de=Ie.get(A);if(de.__useDefaultFramebuffer!==void 0){ge.bindFramebuffer(z.FRAMEBUFFER,de.__webglFramebuffer),ee.copy(A.viewport),ie.copy(A.scissor),ye=A.scissorTest,ge.viewport(ee),ge.scissor(ie),ge.setScissorTest(ye),k=-1;return}else if(de.__webglFramebuffer===void 0)ze.setupRenderTarget(A);else if(de.__hasExternalTextures)ze.rebindTextures(A,Ie.get(A.texture).__webglTexture,Ie.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let He=A.depthTexture;if(de.__boundDepthTexture!==He){if(He!==null&&Ie.has(He)&&(A.width!==He.image.width||A.height!==He.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ze.setupDepthRenderbuffer(A)}}let _e=A.texture;(_e.isData3DTexture||_e.isDataArrayTexture||_e.isCompressedArrayTexture)&&(me=!0);let Te=Ie.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Te[F])?V=Te[F][X]:V=Te[F],q=!0):A.samples>0&&ze.useMultisampledRTT(A)===!1?V=Ie.get(A).__webglMultisampledFramebuffer:Array.isArray(Te)?V=Te[X]:V=Te,ee.copy(A.viewport),ie.copy(A.scissor),ye=A.scissorTest}else ee.copy(Pe).multiplyScalar(ae).floor(),ie.copy(nt).multiplyScalar(ae).floor(),ye=rt;if(X!==0&&(V=N),ge.bindFramebuffer(z.FRAMEBUFFER,V)&&ge.drawBuffers(A,V),ge.viewport(ee),ge.scissor(ie),ge.setScissorTest(ye),q){let de=Ie.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+F,de.__webglTexture,X)}else if(me){let de=F;for(let _e=0;_e<A.textures.length;_e++){let Te=Ie.get(A.textures[_e]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+_e,Te.__webglTexture,X,de)}}else if(A!==null&&X!==0){let de=Ie.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,de.__webglTexture,X)}k=-1};function rh(A){let F=Ie.get(A);return(F.__readFormat!==A.format||F.__readType!==A.type)&&(F.__readFormat=A.format,F.__readType=A.type,F.__formatReadable=St.textureFormatReadable(A.format),F.__typeReadable=St.textureTypeReadable(A.type)),F}this.readRenderTargetPixels=function(A,F,X,V,q,me,Me,de=0){if(!(A&&A.isWebGLRenderTarget)){Ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _e=Ie.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Me!==void 0&&(_e=_e[Me],Array.isArray(_e)&&(_e=_e[0])),_e){ge.bindFramebuffer(z.FRAMEBUFFER,_e);try{let Te=A.textures[de],He=Te.format,Ze=Te.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+de);let be=rh(Te);if(be.__formatReadable===!1){Ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(be.__typeReadable===!1){Ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-V&&X>=0&&X<=A.height-q&&z.readPixels(F,X,V,q,re.convert(He),re.convert(Ze),me)}finally{let Te=K!==null?Ie.get(K).__webglFramebuffer:null;ge.bindFramebuffer(z.FRAMEBUFFER,Te)}}},this.readRenderTargetPixelsAsync=async function(A,F,X,V,q,me,Me,de=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _e=Ie.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Me!==void 0&&(_e=_e[Me],Array.isArray(_e)&&(_e=_e[0])),_e)if(F>=0&&F<=A.width-V&&X>=0&&X<=A.height-q){ge.bindFramebuffer(z.FRAMEBUFFER,_e);let Te=A.textures[de],He=Te.format,Ze=Te.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+de);let be=rh(Te);if(be.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(be.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ke=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Ke),z.bufferData(z.PIXEL_PACK_BUFFER,me.byteLength,z.STREAM_READ),z.readPixels(F,X,V,q,re.convert(He),re.convert(Ze),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null);let Bt=K!==null?Ie.get(K).__webglFramebuffer:null;ge.bindFramebuffer(z.FRAMEBUFFER,Bt);let gt=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await du(z,gt,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Ke),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,me),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(Ke),z.deleteSync(gt),me}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,F=null,X=0){let V=Math.pow(2,-X),q=Math.floor(A.image.width*V),me=Math.floor(A.image.height*V),Me=F!==null?F.x:0,de=F!==null?F.y:0;ze.setTexture2D(A,0),z.copyTexSubImage2D(z.TEXTURE_2D,X,0,0,Me,de,q,me),ge.unbindTexture()},this.copyTextureToTexture=function(A,F,X=null,V=null,q=0,me=0){let Me,de,_e,Te,He,Ze,be,Ke,Bt,gt=A.isCompressedTexture?A.mipmaps[me]:A.image;if(X!==null)Me=X.max.x-X.min.x,de=X.max.y-X.min.y,_e=X.isBox3?X.max.z-X.min.z:1,Te=X.min.x,He=X.min.y,Ze=X.isBox3?X.min.z:0;else{let tt=Math.pow(2,-q);Me=Math.floor(gt.width*tt),de=Math.floor(gt.height*tt),A.isDataArrayTexture?_e=gt.depth:A.isData3DTexture?_e=Math.floor(gt.depth*tt):_e=1,Te=0,He=0,Ze=0}V!==null?(be=V.x,Ke=V.y,Bt=V.z):(be=0,Ke=0,Bt=0);let pt=re.convert(F.format),ei=re.convert(F.type),we;F.isData3DTexture?(ze.setTexture3D(F,0),we=z.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(ze.setTexture2DArray(F,0),we=z.TEXTURE_2D_ARRAY):(ze.setTexture2D(F,0),we=z.TEXTURE_2D),ge.activeTexture(z.TEXTURE0),ge.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,F.flipY),ge.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),ge.pixelStorei(z.UNPACK_ALIGNMENT,F.unpackAlignment);let ci=ge.getParameter(z.UNPACK_ROW_LENGTH),ot=ge.getParameter(z.UNPACK_IMAGE_HEIGHT),Hn=ge.getParameter(z.UNPACK_SKIP_PIXELS),ti=ge.getParameter(z.UNPACK_SKIP_ROWS),Yr=ge.getParameter(z.UNPACK_SKIP_IMAGES);ge.pixelStorei(z.UNPACK_ROW_LENGTH,gt.width),ge.pixelStorei(z.UNPACK_IMAGE_HEIGHT,gt.height),ge.pixelStorei(z.UNPACK_SKIP_PIXELS,Te),ge.pixelStorei(z.UNPACK_SKIP_ROWS,He),ge.pixelStorei(z.UNPACK_SKIP_IMAGES,Ze);let yn=A.isDataArrayTexture||A.isData3DTexture,kn=F.isDataArrayTexture||F.isData3DTexture;if(A.isDepthTexture){let tt=Ie.get(A),Jt=Ie.get(F),Di=Ie.get(tt.__renderTarget),Et=Ie.get(Jt.__renderTarget);ge.bindFramebuffer(z.READ_FRAMEBUFFER,Di.__webglFramebuffer),ge.bindFramebuffer(z.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let $t=0;$t<_e;$t++)yn&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Ie.get(A).__webglTexture,q,Ze+$t),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Ie.get(F).__webglTexture,me,Bt+$t)),z.blitFramebuffer(Te,He,Te+Me,He+de,be,Ke,be+Me,Ke+de,z.DEPTH_BUFFER_BIT,z.NEAREST);ge.bindFramebuffer(z.READ_FRAMEBUFFER,null),ge.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(q!==0||A.isRenderTargetTexture||Ie.has(A)){let tt=Ie.get(A),Jt=Ie.get(F);ge.bindFramebuffer(z.READ_FRAMEBUFFER,P),ge.bindFramebuffer(z.DRAW_FRAMEBUFFER,O);for(let Di=0;Di<_e;Di++)yn?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,tt.__webglTexture,q,Ze+Di):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,tt.__webglTexture,q),kn?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Jt.__webglTexture,me,Bt+Di):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Jt.__webglTexture,me),q!==0?z.blitFramebuffer(Te,He,Te+Me,He+de,be,Ke,be+Me,Ke+de,z.COLOR_BUFFER_BIT,z.NEAREST):kn?z.copyTexSubImage3D(we,me,be,Ke,Bt+Di,Te,He,Me,de):z.copyTexSubImage2D(we,me,be,Ke,Te,He,Me,de);ge.bindFramebuffer(z.READ_FRAMEBUFFER,null),ge.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else kn?A.isDataTexture||A.isData3DTexture?z.texSubImage3D(we,me,be,Ke,Bt,Me,de,_e,pt,ei,gt.data):F.isCompressedArrayTexture?z.compressedTexSubImage3D(we,me,be,Ke,Bt,Me,de,_e,pt,gt.data):z.texSubImage3D(we,me,be,Ke,Bt,Me,de,_e,pt,ei,gt):A.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,me,be,Ke,Me,de,pt,ei,gt.data):A.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,me,be,Ke,gt.width,gt.height,pt,gt.data):z.texSubImage2D(z.TEXTURE_2D,me,be,Ke,Me,de,pt,ei,gt);ge.pixelStorei(z.UNPACK_ROW_LENGTH,ci),ge.pixelStorei(z.UNPACK_IMAGE_HEIGHT,ot),ge.pixelStorei(z.UNPACK_SKIP_PIXELS,Hn),ge.pixelStorei(z.UNPACK_SKIP_ROWS,ti),ge.pixelStorei(z.UNPACK_SKIP_IMAGES,Yr),me===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&z.generateMipmap(we),ge.unbindTexture()},this.initRenderTarget=function(A){Ie.get(A).__webglFramebuffer===void 0&&ze.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?ze.setTextureCube(A,0):A.isData3DTexture?ze.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?ze.setTexture2DArray(A,0):ze.setTexture2D(A,0),ge.unbindTexture()},this.resetState=function(){H=0,B=0,K=null,ge.reset(),ce.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ri}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Je._getDrawingBufferColorSpace(e),t.unpackColorSpace=Je._getUnpackColorSpace()}};var tf=new Tt;tf.setAttribute("position",new Ft(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));var Qu=new jt(-1,1,1,-1,0,1),ef=`
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.5, 1.0);
}`,Tv=`
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;
precision highp sampler2DArray;
precision highp sampler2DShadow;
in vec2 vUv;
`,et=class{constructor({fragment:e,uniforms:t={},defines:i={},blending:s=Zi,outputs:r="layout(location = 0) out vec4 outColor;",far:o=!1}){this.uniforms=t,this.material=new Ps({glslVersion:Ir,vertexShader:o?ef.replace("0.5, 1.0","0.0, 1.0"):ef,fragmentShader:Tv+r+`
`+e,uniforms:t,defines:i,depthTest:o,depthWrite:!1,blending:s}),s!==Zi&&(this.material.transparent=!0),this.mesh=new De(tf,this.material),this.mesh.frustumCulled=!1}render(e,t=null){e.setRenderTarget(t),e.render(this.mesh,Qu)}renderRegion(e,t,i,s,r,o,a=0){t.scissor.set(i,s,r,o),t.scissorTest=!0,e.setRenderTarget(t,a),e.render(this.mesh,Qu),t.scissorTest=!1}dispose(){this.material.dispose()}};function Kt(n,e,t={}){return new ht(n,e,{type:ai,format:It,minFilter:$e,magFilter:$e,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1,colorSpace:Qt,...t})}var Ye=`
#define PI 3.14159265359
#define TAU 6.28318530718
#define saturate(x) clamp(x, 0.0, 1.0)

float remap(float v, float a, float b, float c, float d) { return c + (v - a) / (b - a) * (d - c); }
float remap01(float v, float a, float b) { return saturate((v - a) / (b - a)); }
float sq(float x) { return x * x; }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3) { p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3 hash32(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }
vec3 hash33(vec3 p3) { p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yxx) * p3.zyx); }

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float vnoise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y),
             mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y), u.z);
}
float fbm2(vec2 p, int oct) {
  float a = 0.5, s = 0.0, n = 0.0;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < oct; i++) { s += a * vnoise(p); n += a; p = r * p * 2.03 + 17.1; a *= 0.5; }
  return s / n;
}
float fbm3(vec3 p, int oct) {
  float a = 0.5, s = 0.0, n = 0.0;
  for (int i = 0; i < oct; i++) { s += a * vnoise3(p); n += a; p = p * 2.02 + vec3(11.3, 5.7, 3.1); a *= 0.5; }
  return s / n;
}
// Interleaved gradient noise: good per-pixel dither for ray-march offsets.
float ign(vec2 px) { return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715)))); }

vec3 srgbToLinear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 linearToSrgb(vec3 c) { c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
`,st=`
const float SKY_POW = 1.7;
vec2 dirToSky(vec3 d) {
  float e = asin(clamp(d.y, -1.0, 1.0)) / 1.5707963;
  float t = sign(e) * pow(abs(e), 1.0 / SKY_POW);
  return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, t * 0.5 + 0.5);
}
vec3 skyToDir(vec2 uv) {
  float t = uv.y * 2.0 - 1.0;
  float e = sign(t) * pow(abs(t), SKY_POW) * 1.5707963;
  float a = (uv.x - 0.5) * 6.2831853;
  return vec3(cos(e) * cos(a), sin(e), cos(e) * sin(a));
}
`,fn=`
const float RG = 6360.0e3;
const float RT = 6460.0e3;
const vec3 BETA_R = vec3(5.802e-6, 13.558e-6, 33.1e-6);
const float BETA_M = 3.996e-6;
const float BETA_M_EXT = 4.44e-6;
const vec3 BETA_O = vec3(0.650e-6, 1.881e-6, 0.085e-6);
const float H_R = 8000.0;
const float H_M = 1200.0;

vec2 raySphere(vec3 ro, vec3 rd, float r) {
  float b = dot(ro, rd), c = dot(ro, ro) - r * r, d = b * b - c;
  if (d < 0.0) return vec2(1e20, -1e20);
  d = sqrt(d);
  return vec2(-b - d, -b + d);
}
vec3 atmoDensity(float h) {
  h = max(h, 0.0);
  return vec3(exp(-h / H_R), exp(-h / H_M), max(0.0, 1.0 - abs(h - 25000.0) / 15000.0));
}
vec3 atmoExtinction(vec3 od) { return BETA_R * od.x + BETA_M_EXT * od.y + BETA_O * od.z; }

// Optical depth from p toward the sun, with samples packed near p where the air is dense.
vec3 sunOpticalDepth(vec3 p, vec3 L) {
  float tTop = raySphere(p, L, RT).y;
  vec3 od = vec3(0.0);
  float prev = 0.0;
  for (int i = 1; i <= 8; i++) {
    float f = float(i) / 8.0;
    float t = tTop * f * f;
    vec3 q = p + L * (0.5 * (t + prev));
    od += atmoDensity(length(q) - RG) * (t - prev);
    prev = t;
  }
  return od;
}
float phaseR(float mu) { return 0.0596831 * (1.0 + mu * mu); }
float phaseHG(float mu, float g) { float g2 = g * g; return 0.0795775 * (1.0 - g2) / pow(max(1.0 + g2 - 2.0 * g * mu, 1e-4), 1.5); }
`;var Av=new jt(-1,1,1,-1,0,1),Rv=`
uniform float uSlice;
uniform int uMode;
vec3 h33(vec3 p) {
  uvec3 q = uvec3(ivec3(p)) * uvec3(1597334673u, 3812015801u, 2798796415u);
  q = (q.x ^ q.y ^ q.z) * uvec3(1597334673u, 3812015801u, 2798796415u);
  return -1.0 + 2.0 * vec3(q) * (1.0 / float(0xffffffffu));
}
float gradNoise(vec3 x, float freq) {
  vec3 p = floor(x), w = fract(x);
  vec3 u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
  vec3 ga = h33(mod(p + vec3(0, 0, 0), freq)), gb = h33(mod(p + vec3(1, 0, 0), freq));
  vec3 gc = h33(mod(p + vec3(0, 1, 0), freq)), gd = h33(mod(p + vec3(1, 1, 0), freq));
  vec3 ge = h33(mod(p + vec3(0, 0, 1), freq)), gf = h33(mod(p + vec3(1, 0, 1), freq));
  vec3 gg = h33(mod(p + vec3(0, 1, 1), freq)), gh = h33(mod(p + vec3(1, 1, 1), freq));
  float va = dot(ga, w - vec3(0, 0, 0)), vb = dot(gb, w - vec3(1, 0, 0));
  float vc = dot(gc, w - vec3(0, 1, 0)), vd = dot(gd, w - vec3(1, 1, 0));
  float ve = dot(ge, w - vec3(0, 0, 1)), vf = dot(gf, w - vec3(1, 0, 1));
  float vg = dot(gg, w - vec3(0, 1, 1)), vh = dot(gh, w - vec3(1, 1, 1));
  return va + u.x * (vb - va) + u.y * (vc - va) + u.z * (ve - va) + u.x * u.y * (va - vb - vc + vd)
    + u.y * u.z * (va - vc - ve + vg) + u.z * u.x * (va - vb - ve + vf) + u.x * u.y * u.z * (-va + vb + vc - vd + ve - vf - vg + vh);
}
float worley(vec3 uv, float freq) {
  vec3 id = floor(uv), p = fract(uv);
  float md = 1e4;
  for (float x = -1.0; x <= 1.0; x++) for (float y = -1.0; y <= 1.0; y++) for (float z = -1.0; z <= 1.0; z++) {
    vec3 o = vec3(x, y, z);
    vec3 h = h33(mod(id + o, vec3(freq))) * 0.5 + 0.5 + o;
    vec3 d = p - h;
    md = min(md, dot(d, d));
  }
  return 1.0 - md;
}
float perlinFbm(vec3 p, float freq, int oct) {
  float g = exp2(-0.85), amp = 1.0, n = 0.0;
  for (int i = 0; i < oct; i++) { n += amp * gradNoise(p * freq, freq); freq *= 2.0; amp *= g; }
  return n;
}
float worleyFbm(vec3 p, float freq) {
  return worley(p * freq, freq) * 0.625 + worley(p * freq * 2.0, freq * 2.0) * 0.25 + worley(p * freq * 4.0, freq * 4.0) * 0.125;
}
float rmp(float x, float a, float b, float c, float d) { return (x - a) / (b - a) * (d - c) + c; }
float perlinWorley(vec3 p, float freq) {
  float pf = mix(1.0, perlinFbm(p, freq, 6), 0.5);
  pf = abs(pf * 2.0 - 1.0);
  return rmp(pf, 0.0, 1.0, worleyFbm(p, freq), 1.0);
}
void main() {
  vec3 p = vec3(vUv, uSlice);
  if (uMode == 0) {
    // Base shape: Perlin-Worley in r, with the low-frequency Worley erosion folded into g.
    float pw = perlinWorley(p, 4.0);
    float lf = worleyFbm(p, 4.0) * 0.625 + worleyFbm(p, 8.0) * 0.25 + worleyFbm(p, 16.0) * 0.125;
    // The constants stretch each field to fill 0..1 (measured 2nd to 98th percentile).
    float base = rmp(pw, lf - 1.0, 1.0, 0.0, 1.0);
    outColor = vec4(clamp((base - 0.62) / 0.35, 0.0, 1.0), lf, 0.0, 1.0);
  } else if (uMode == 1) {
    float hf = worleyFbm(p, 2.0) * 0.625 + worleyFbm(p, 4.0) * 0.25 + worleyFbm(p, 8.0) * 0.125;
    outColor = vec4(clamp((hf - 0.45) / 0.47, 0.0, 1.0), worleyFbm(p, 6.0), 0.0, 1.0);
  } else {
    // Weather map (2D, tileable): r = coverage field, g = how tall the clouds grow there.
    // Three scales so the sky holds separate cumulus cells rather than one overcast sheet.
    float a = perlinWorley(vec3(vUv, 0.31), 2.0);
    float b = perlinWorley(vec3(vUv, 0.67), 5.0);
    float c = perlinWorley(vec3(vUv, 0.89), 11.0);
    float t = perlinFbm(vec3(vUv, 0.13), 3.0, 3) * 0.5 + 0.5;
    outColor = vec4(clamp((a * 0.34 + b * 0.5 + c * 0.26 - 0.7) / 0.27, 0.0, 1.0), clamp((t - 0.25) / 0.45, 0.0, 1.0), 0.0, 1.0);
  }
}`,of=`
uniform vec3 uSunDir;
uniform vec3 uSunE;
uniform float uTurbidity;
vec3 sunTransmittance(vec3 p) {
  vec3 od = sunOpticalDepth(p, uSunDir);
  od.y *= uTurbidity;
  // Earth shadow: the sun is gone once the ray toward it dips below the horizon.
  vec2 g = raySphere(p, uSunDir, RG - 200.0);
  float vis = (g.x > 0.0 && g.x < 1e19) ? 0.0 : 1.0;
  return exp(-atmoExtinction(od)) * vis;
}`,Cv=`
${Ye}
${st}
${fn}
${of}
uniform float uMs;
uniform float uCamAlt;
uniform vec3 uAmbTop;
uniform vec3 uGroundAlbedo;
void main() {
  vec3 rd = skyToDir(vUv);
  vec3 ro = vec3(0.0, RG + uCamAlt, 0.0);
  vec2 tg = raySphere(ro, rd, RG);
  bool ground = tg.x > 0.0 && tg.x < 1e19;
  float tEnd = ground ? tg.x : raySphere(ro, rd, RT).y;
  float mu = dot(rd, uSunDir);
  float pr = phaseR(mu);
  float pm = mix(phaseHG(mu, 0.80), phaseHG(mu, 0.35), 0.35);
  vec3 od = vec3(0.0), sum = vec3(0.0);
  vec3 softL = normalize(uSunDir + vec3(0.0, 0.32, 0.0));
  float prev = 0.0;
  const int N = 24;
  for (int i = 1; i <= N; i++) {
    float f = float(i) / float(N);
    float t = tEnd * f * f;
    float dt = t - prev;
    vec3 p = ro + rd * (0.5 * (t + prev));
    vec3 d = atmoDensity(length(p) - RG);
    d.y *= uTurbidity;
    od += d * dt * 0.5;
    vec3 tv = exp(-atmoExtinction(od));
    vec3 ts = sunTransmittance(p);
    vec3 odSoft = sunOpticalDepth(p, softL);
    odSoft.y *= uTurbidity;
    vec3 tsSoft = exp(-atmoExtinction(odSoft));
    vec3 scatR = BETA_R * d.x, scatM = vec3(BETA_M * d.y);
    // Single scattering plus a soft isotropic fill standing in for multiple scattering.
    sum += tv * dt * uSunE * (ts * (scatR * pr + scatM * pm) + tsSoft * (scatR + scatM) * uMs * 0.0795775);
    od += d * dt * 0.5;
    prev = t;
  }
  if (ground) {
    // A plausible lit ground below the horizon so reflections and bounce light see something.
    vec3 gp = ro + rd * tg.x;
    vec3 irr = uSunE * sunTransmittance(gp + normalize(gp) * 30.0) * max(uSunDir.y, 0.0) + uAmbTop * 2.2;
    sum += exp(-atmoExtinction(od)) * uGroundAlbedo * irr / PI;
  }
  outColor = vec4(max(sum, 0.0), 1.0);
}`,af=`
const float CLOUD_POW = 1.7;
vec2 dirToCloudUv(vec3 d) {
  float e = asin(clamp(d.y, 0.0, 1.0)) / 1.5707963;
  return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, pow(e, 1.0 / CLOUD_POW));
}
vec3 cloudUvToDir(vec2 uv) {
  float e = pow(uv.y, CLOUD_POW) * 1.5707963;
  float a = (uv.x - 0.5) * 6.2831853;
  return vec3(cos(e) * cos(a), sin(e), cos(e) * sin(a));
}`,Pv=`
${Ye}
${st}
${fn}
${of}
${af}
uniform float uCamAlt;
uniform float uCloudTime;
uniform vec2 uWind;
uniform float uCoverage;
uniform float uDensity;
uniform float uSeed;
uniform vec3 uAmbTop;
uniform vec3 uAmbBottom;
uniform sampler3D uNoiseBase;
uniform sampler3D uNoiseDetail;
uniform sampler2D uWeather;
uniform sampler2D uAtmo;
uniform int uSteps;
uniform vec3 uCloudTint;     // colour of the sunlight that reaches the clouds, relative to physical

const float CLOUD_BOTTOM = 2300.0;
const float CLOUD_TOP = 5200.0;
const float INV_2R = 0.5 / 6360.0e3;

float altOf(vec3 p) { return p.y + dot(p.xz, p.xz) * INV_2R; }

float shellT(vec3 rd, float h) {
  float a = (1.0 - rd.y * rd.y) * INV_2R, c = uCamAlt - h;
  if (a < 1e-12) return -c / max(rd.y, 1e-5);
  return (-rd.y + sqrt(max(rd.y * rd.y - 4.0 * a * c, 0.0))) / (2.0 * a);
}

float cloudDensity(vec3 p, bool detail) {
  float h = (altOf(p) - CLOUD_BOTTOM) / (CLOUD_TOP - CLOUD_BOTTOM);
  if (h <= 0.0 || h >= 1.0) return 0.0;
  vec3 wp = vec3(p.x + uWind.x * uCloudTime, p.y, p.z + uWind.y * uCloudTime);
  vec2 w = textureLod(uWeather, wp.xz / 104000.0, 0.0).rg;
  float cov = saturate((w.r - (1.0 - uCoverage)) / uCoverage);
  // The sky opens around the sun: only thin veils remain there, so the disc and its glow
  // break through a gap whose edges catch the light.
  float cs = dot(normalize(vec3(p.x, p.y - uCamAlt, p.z)), uSunDir);
  cov *= mix(0.25, 1.0, 1.0 - smoothstep(0.982, 0.9972, cs));
  if (cov <= 0.01) return 0.0;
  float topH = mix(0.28, 1.0, smoothstep(0.2, 0.85, cov) * (0.55 + 0.45 * w.g));
  float hg = smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(topH * 0.5, topH, h));
  float base = textureLod(uNoiseBase, wp * (1.0 / 8200.0), 0.0).r * hg;
  float d = saturate((base - (1.0 - cov)) / cov) * cov;
  if (d <= 0.0) return 0.0;
  if (detail) {
    float hf = textureLod(uNoiseDetail, wp * (1.0 / 1500.0) + vec3(uCloudTime * 0.004), 0.0).r;
    float m = mix(hf, 1.0 - hf, saturate(h * 5.0));
    d = saturate((d - m * 0.36) / (1.0 - m * 0.36));
  }
  return d * uDensity;
}

void main() {
  vec3 rd = cloudUvToDir(vUv);
  vec3 ro = vec3(0.0, uCamAlt, 0.0);
  float t0 = shellT(rd, CLOUD_BOTTOM), t1 = min(shellT(rd, CLOUD_TOP), 240000.0);
  vec3 sky = textureLod(uAtmo, dirToSky(rd), 0.0).rgb;
  float jitter = ign(gl_FragCoord.xy + uSeed);
  float mu = dot(rd, uSunDir);
  float phase = mix(phaseHG(mu, 0.78), phaseHG(mu, -0.25), 0.42) + 0.05 * phaseHG(mu, 0.97);
  // Sun colour at cloud altitude, evaluated once per pixel.
  vec3 pMid = ro + rd * (0.5 * (t0 + t1));
  vec3 sunC = uSunE * sunTransmittance(vec3(0.0, RG + altOf(pMid), 0.0)) * uCloudTint;

  float T = 1.0, wsum = 0.0, dist = 0.0;
  vec3 L = vec3(0.0);
  if (t1 > t0) {
    float dt = (t1 - t0) / float(uSteps);
    for (int i = 0; i < 96; i++) {
      if (i >= uSteps || T < 0.015) break;
      float t = t0 + (float(i) + jitter) * dt;
      vec3 p = ro + rd * t;
      float d = cloudDensity(p, true);
      if (d > 0.0) {
        float h = saturate((altOf(p) - CLOUD_BOTTOM) / (CLOUD_TOP - CLOUD_BOTTOM));
        // Three widening taps toward the sun approximate the self-shadowing integral.
        float od = cloudDensity(p + uSunDir * 150.0, false) * 300.0
                 + cloudDensity(p + uSunDir * 620.0, false) * 800.0
                 + cloudDensity(p + uSunDir * 1900.0, false) * 1900.0;
        float tl = max(exp(-od), 0.62 * exp(-od * 0.22));
        float powder = 1.0 - exp(-d * 190.0);
        vec3 amb = mix(uAmbBottom, uAmbTop, sqrt(h));
        // Thick cloud is dominated by multiple scattering, which is close to isotropic, so
        // blend the single-scatter phase toward 1/(4 pi) and keep the forward peak on top.
        float phaseEff = mix(phase, 0.0796, 0.56) + 0.4 * phase * tl;
        vec3 S = (sunC * tl * phaseEff * mix(1.0, powder, 0.5) * PI + amb) * d;
        float e = exp(-d * dt);
        L += T * (S - S * e) / max(d, 1e-6);
        wsum += T * (1.0 - e);
        dist += T * (1.0 - e) * t;
        T *= e;
      }
    }
  }
  dist = wsum > 0.0 ? dist / wsum : 0.0;
  float a = 1.0 - T;

  // High cirrus: a thin streaked sheet that catches the warm light.
  float ts = shellT(rd, 9500.0);
  vec3 pc = ro + rd * ts;
  vec2 q = (pc.xz + uWind * uCloudTime * 2.2) / 9000.0;
  q = mat2(0.86, 0.5, -0.5, 0.86) * q;
  float streak = fbm2(vec2(q.x * 0.55, q.y * 3.4) + fbm2(q * 1.3, 3) * 1.6, 5);
  float cover = fbm2(q * 0.35 + 4.2, 3);
  float ca = smoothstep(0.5, 0.82, streak) * smoothstep(0.42, 0.7, cover) * 0.5 * smoothstep(0.004, 0.06, rd.y);
  vec3 sunHi = uSunE * sunTransmittance(vec3(0.0, RG + 9500.0, 0.0));
  vec3 cc = (sunHi * (0.11 + 0.9 * phaseHG(mu, 0.7)) + uAmbTop * 0.9) * ca;
  vec3 cAer = exp(-ts * vec3(0.6e-5, 0.9e-5, 1.5e-5));
  cc = mix(sky * ca, cc, cAer);

  // Aerial perspective: distant clouds dissolve into the sky colour behind them.
  vec3 aer = exp(-dist * vec3(0.9e-5, 1.25e-5, 2.0e-5));
  vec3 cl = mix(sky * a, L, aer);
  // Composite cirrus behind the cumulus. Output is premultiplied radiance plus opacity.
  outColor = vec4(max(cl + cc * (1.0 - a), 0.0), 1.0 - (1.0 - a) * (1.0 - ca));
}`,Iv=`
uniform sampler2D uSrc;
uniform vec2 uTexel;
void main() {
  vec4 c = vec4(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) c += textureLod(uSrc, vUv + vec2(float(x), float(y)) * uTexel, 0.0);
  outColor = c / 9.0;
}`,dt=`
${af}
uniform sampler2D uSkyAtmo;
uniform sampler2D uCloudA;
uniform sampler2D uCloudB;
uniform float uCloudMix;
uniform sampler2D uSkyEnv;
vec4 sampleClouds(vec3 d) {
  if (d.y <= 0.0) return vec4(0.0);
  vec2 uv = dirToCloudUv(d);
  return mix(textureLod(uCloudA, uv, 0.0), textureLod(uCloudB, uv, 0.0), uCloudMix);
}
// B-spline lookup in four bilinear taps: hides the texel grid when the sky is magnified.
uniform vec2 uCloudRes;
vec4 cubicTap(sampler2D tex, vec2 uv) {
  vec2 st = uv * uCloudRes - 0.5, i = floor(st), f = st - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = (i - 0.5 + w1 / g0) / uCloudRes, h1 = (i + 1.5 + w3 / g1) / uCloudRes;
  return (textureLod(tex, vec2(h0.x, h0.y), 0.0) * g0.x + textureLod(tex, vec2(h1.x, h0.y), 0.0) * g1.x) * g0.y
       + (textureLod(tex, vec2(h0.x, h1.y), 0.0) * g0.x + textureLod(tex, vec2(h1.x, h1.y), 0.0) * g1.x) * g1.y;
}
vec4 sampleCloudsSmooth(vec3 d) {
  if (d.y <= 0.0) return vec4(0.0);
  vec2 uv = dirToCloudUv(d);
  return mix(cubicTap(uCloudA, uv), cubicTap(uCloudB, uv), uCloudMix);
}
// rgb = sky radiance, a = how much of the sun disc survives the clouds.
vec4 sampleSkySmooth(vec3 d) {
  vec3 atmo = textureLod(uSkyAtmo, dirToSky(d), 0.0).rgb;
  vec4 c = sampleCloudsSmooth(d);
  return vec4(atmo * (1.0 - c.a) + c.rgb, 1.0 - c.a);
}
vec4 sampleSky(vec3 d) {
  vec3 atmo = textureLod(uSkyAtmo, dirToSky(d), 0.0).rgb;
  vec4 c = sampleClouds(d);
  return vec4(atmo * (1.0 - c.a) + c.rgb, 1.0 - c.a);
}
vec3 sampleEnv(vec3 d, float lod) { return textureLod(uSkyEnv, dirToSky(d), lod).rgb; }
`,Lv=`
${Ye}
${st}
${dt}
void main() {
  outColor = vec4(min(sampleSky(skyToDir(vUv)).rgb, vec3(60.0)), 1.0);
}`,nf=636e4,sf=646e4,Dv=[5802e-9,13558e-9,331e-7],Nv=444e-8,Fv=[65e-8,1881e-9,85e-9];function Uv(n,e,t){let i=nf+n,s=i*e[1],r=i*i-sf*sf,o=-s+Math.sqrt(s*s-r),a=0,l=0,c=0,h=0,u=48;for(let f=1;f<=u;f++){let d=f/u,p=o*d*d,v=.5*(p+h),m=Math.max(0,Math.hypot(e[0]*v,i+e[1]*v,e[2]*v)-nf);a+=Math.exp(-m/8e3)*(p-h),l+=Math.exp(-m/1200)*(p-h)*t,c+=Math.max(0,1-Math.abs(m-25e3)/15e3)*(p-h),h=p}return[0,1,2].map(f=>Math.exp(-(Dv[f]*a+Nv*l+Fv[f]*c)))}var za=class{constructor(e,t={}){this.renderer=e,this.cloudW=t.cloudWidth??1024,this.cloudH=t.cloudHeight??256,this.tile=t.tile??32,this.tilesPerFrame=t.tilesPerFrame??1,this.fadeSeconds=t.fadeSeconds??4,this.sunDir=new U(1,.15,.3).normalize(),this.sunIrradiance=new U(1,.97,.93).multiplyScalar(22),this.turbidity=2.6,this.cloudTime=2600,this.windSpeed=1,this.sunColor=new Xe,this.sh=Array.from({length:9},()=>new U),this.atmo=Kt(1024,512),this.atmo.texture.wrapS=si;let i=()=>{let r=Kt(this.cloudW,this.cloudH);return r.texture.wrapS=si,r};this.cloudFront=i(),this.cloudBack=i(),this.cloudRaw=i(),this.env=Kt(256,128,{generateMipmaps:!0,minFilter:bt}),this.env.texture.wrapS=si,this.tiny=Kt(32,16,{type:Pt,minFilter:at,magFilter:at}),this.mix=1,this.cursor=0,this.ready=!1,this._sweep=0,this._bakeTarget=null,this._makeNoise();let s={uSunDir:{value:this.sunDir},uSunE:{value:this.sunIrradiance},uTurbidity:{value:this.turbidity}};this.ambTop=new U(.16,.24,.42),this.ambBottom=new U(.2,.17,.2),this.atmoBake=new et({fragment:Cv,uniforms:{...s,uMs:{value:1.25},uCamAlt:{value:350},uAmbTop:{value:this.ambTop},uGroundAlbedo:{value:new U(.1,.12,.07)}}}),this.cloudBake=new et({fragment:Pv,uniforms:{...s,uCamAlt:{value:350},uCloudTime:{value:0},uWind:{value:new Ee(14,5)},uCoverage:{value:.58},uDensity:{value:.045},uSeed:{value:0},uSteps:{value:t.cloudSteps??44},uCloudTint:{value:new U(1.45,1,.66)},uAmbTop:{value:this.ambTop},uAmbBottom:{value:this.ambBottom},uNoiseBase:{value:this.noiseBase.texture},uNoiseDetail:{value:this.noiseDetail.texture},uWeather:{value:this.weather.texture},uAtmo:{value:this.atmo.texture}}}),this.cloudFilter=new et({fragment:Iv,uniforms:{uSrc:{value:this.cloudRaw.texture},uTexel:{value:new Ee(1/this.cloudW,1/this.cloudH)}}}),this.uniforms={uSkyAtmo:{value:this.atmo.texture},uCloudA:{value:this.cloudFront.texture},uCloudB:{value:this.cloudBack.texture},uCloudMix:{value:1},uCloudRes:{value:new Ee(this.cloudW,this.cloudH)},uSkyEnv:{value:this.env.texture}},this.resolve=new et({fragment:Lv,uniforms:this.uniforms}),this.setSun(t.azimuthDeg??16,t.elevationDeg??9)}_makeNoise(){let e=this.renderer,t=new et({fragment:Rv,uniforms:{uSlice:{value:0},uMode:{value:0}}}),i=(s,r)=>{let o=new cr(s,s,s,{depthBuffer:!1}),a=o.texture;a.format=fi,a.type=Qe,a.minFilter=a.magFilter=$e,a.wrapS=a.wrapT=a.wrapR=si,a.generateMipmaps=!1,t.uniforms.uMode.value=r;for(let l=0;l<s;l++)t.uniforms.uSlice.value=(l+.5)/s,e.setRenderTarget(o,l),e.render(t.mesh,Av);return o};this.noiseBase=i(64,0),this.noiseDetail=i(32,1),this.weather=new ht(512,512,{depthBuffer:!1,format:fi,type:Qe}),this.weather.texture.wrapS=this.weather.texture.wrapT=si,t.uniforms.uMode.value=2,t.render(e,this.weather),t.dispose(),e.setRenderTarget(null)}setSun(e,t){let i=zs.degToRad(e),s=zs.degToRad(t);this.sunDir.set(Math.cos(s)*Math.cos(i),Math.sin(s),Math.cos(s)*Math.sin(i));let r=Uv(350,this.sunDir.toArray(),this.turbidity),o=[this.sunIrradiance.x*r[0],this.sunIrradiance.y*r[1],this.sunIrradiance.z*r[2]],a=.2126*o[0]+.7152*o[1]+.0722*o[2],l=this.sunWarmth??.6,c=this.sunBoost??1.25;this.sunColor.setRGB(a+(o[0]-a)*l,a+(o[1]-a)*l,a+(o[2]-a)*l).multiplyScalar(c),this.invalidate()}invalidate(){this.ready=!1}setCloudQuality(e,t=44){let i=e/4;if(this.cloudBake.uniforms.uSteps.value=t,e!==this.cloudW){this.cloudW=e,this.cloudH=i;for(let s of[this.cloudFront,this.cloudBack,this.cloudRaw])s.setSize(e,i);this.cloudFilter.uniforms.uTexel.value.set(1/e,1/i),this.uniforms.uCloudRes.value.set(e,i),this._bakeTarget=null,this.mix=1,this.invalidate()}}_bakeAtmosphere(){for(let e=0;e<512;e+=128)for(let t=0;t<1024;t+=128)this.atmoBake.renderRegion(this.renderer,this.atmo,t,e,128,128)}_bakeCloudTiles(e){let t=Math.ceil(this.cloudW/this.tile),i=Math.ceil(this.cloudH/this.tile),s=t*i;for(let r=0;r<e&&this.cursor<s;r++,this.cursor++){let o=this.cursor%t,a=Math.floor(this.cursor/t);this.cloudBake.renderRegion(this.renderer,this._bakeTarget,o*this.tile,a*this.tile,this.tile,this.tile)}return this.cursor>=s}_startSweep(e){this._bakeTarget=this.cloudRaw,this.cloudBake.uniforms.uCloudTime.value=e,this.cloudBake.uniforms.uSeed.value=this._sweep%16*7.31,this.cursor=0}_finishSweep(e){this.cloudFilter.render(this.renderer,this.cloudBack),[this.cloudFront,this.cloudBack]=[this.cloudBack,this.cloudFront],this.uniforms.uCloudA.value=this.cloudBack.texture,this.uniforms.uCloudB.value=this.cloudFront.texture,this.mix=e?1:0,this._sweep++,this._bakeTarget=null,this._needSH=!0}bakeFull(){this._bakeAtmosphere();for(let e=0;e<2;e++){this._startSweep(this.cloudTime);let t=this.renderer.getContext();for(;!this._bakeCloudTiles(64);)t.flush();this._finishSweep(!0),this.uniforms.uCloudMix.value=1,this.resolve.render(this.renderer,this.env),this._computeSH()}this._needSH=!1,this.ready=!0}update(e){this.cloudTime+=e*this.windSpeed,this.ready||this.bakeFull(),this.mix<1?this.mix=Math.min(1,this.mix+e/this.fadeSeconds):(this._bakeTarget||this._startSweep(this.cloudTime+this.fadeSeconds*this.windSpeed),this.tilesPerFrame>0&&this._bakeCloudTiles(this.tilesPerFrame)&&this._finishSweep(!1)),this.uniforms.uCloudMix.value=this.mix,this.resolve.render(this.renderer,this.env),this._needSH&&this.mix>=1&&(this._needSH=!1,this._computeSHAsync())}_computeSHAsync(){this.resolve.render(this.renderer,this.tiny);let i=new Float32Array(512*4);this.renderer.readRenderTargetPixelsAsync(this.tiny,0,0,32,16,i).then(()=>this._projectSH(i)).catch(()=>{})}_computeSH(){this.resolve.render(this.renderer,this.tiny);let i=new Float32Array(512*4);this.renderer.readRenderTargetPixels(this.tiny,0,0,32,16,i),this._projectSH(i)}_projectSH(e){let s=this.sh;for(let u of s)u.set(0,0,0);let r=0,o=1.7;for(let u=0;u<16;u++){let f=(u+.5)/16*2-1,d=Math.sign(f)*Math.pow(Math.abs(f),o)*Math.PI*.5,p=Math.cos(d)*o*Math.pow(Math.abs(f),o-1);for(let v=0;v<32;v++){let m=((v+.5)/32-.5)*Math.PI*2,g=Math.cos(d)*Math.cos(m),x=Math.sin(d),M=Math.cos(d)*Math.sin(m),y=(u*32+v)*4,S=Math.min(e[y],40),w=Math.min(e[y+1],40),_=Math.min(e[y+2],40),b=rf(g,x,M);for(let E=0;E<9;E++)s[E].x+=S*b[E]*p,s[E].y+=w*b[E]*p,s[E].z+=_*b[E]*p;r+=p}}let a=4*Math.PI/r,l=[1,2/3,2/3,2/3,.25,.25,.25,.25,.25];for(let u=0;u<9;u++)s[u].multiplyScalar(a*l[u]);let c=this.evalSH(0,1,0),h=this.evalSH(0,-1,0);this.ambTop.copy(c).multiplyScalar(.6),this.ambBottom.copy(h).multiplyScalar(.55).addScaledVector(c,.18)}evalSH(e,t,i){let s=rf(e,t,i),r=new U;for(let o=0;o<9;o++)r.addScaledVector(this.sh[o],s[o]);return r}};function rf(n,e,t){return[.282095,.488603*e,.488603*t,.488603*n,1.092548*n*e,1.092548*e*t,.315392*(3*t*t-1),1.092548*n*t,.546274*(n*n-e*e)]}var vt=`
uniform vec3 uSH[9];
vec3 shIrradiance(vec3 n) {
  return max(uSH[0] * 0.282095 + uSH[1] * (0.488603 * n.y) + uSH[2] * (0.488603 * n.z) + uSH[3] * (0.488603 * n.x)
    + uSH[4] * (1.092548 * n.x * n.y) + uSH[5] * (1.092548 * n.y * n.z) + uSH[6] * (0.315392 * (3.0 * n.z * n.z - 1.0))
    + uSH[7] * (1.092548 * n.x * n.z) + uSH[8] * (0.546274 * (n.x * n.x - n.y * n.y)), vec3(0.0));
}`;var Ur=`
uniform mat4 uProjInv;
uniform mat4 uCamWorld;
uniform vec3 uCamPos;
#ifdef REVERSED_DEPTH
  bool isSky(float d) { return d <= 0.0; }
  vec3 viewPosFromDepth(vec2 uv, float d) { vec4 v = uProjInv * vec4(uv * 2.0 - 1.0, d, 1.0); return v.xyz / v.w; }
#else
  bool isSky(float d) { return d >= 1.0; }
  vec3 viewPosFromDepth(vec2 uv, float d) { vec4 v = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
#endif
vec3 worldFromView(vec3 v) { return (uCamWorld * vec4(v, 1.0)).xyz; }
`,Or=`
uniform vec4 uHaze;   // x: extinction at sea level (1/m), y: scale height (m), z: sun glow, w: unused
uniform vec4 uMist;   // x: extinction at the lake surface, y: scale height, z: base height, w: unused
float fogOpticalDepth(float beta, float H, float h0, float h1, float dist) {
  float dh = h1 - h0;
  float a = exp(-max(h0, -200.0) / H), b = exp(-max(h1, -200.0) / H);
  float avg = abs(dh) > 0.05 ? (a - b) * H / dh : a;
  return beta * avg * dist;
}
// Returns in-scattered light in rgb and transmittance in a for a view ray segment.
vec4 fogBetween(vec3 ro, vec3 rd, float dist, vec3 sunDir, vec3 sunColor) {
  vec3 p1 = ro + rd * dist;
  float odH = fogOpticalDepth(uHaze.x, uHaze.y, ro.y, p1.y, dist);
  float odM = fogOpticalDepth(uMist.x, uMist.y, ro.y - uMist.z, p1.y - uMist.z, dist);
  float mu = dot(rd, sunDir);
  // Haze takes the colour of the sky at the horizon in this direction, plus a forward glow.
  vec3 hdir = normalize(vec3(rd.x, 0.05 + max(rd.y, 0.0) * 0.35, rd.z));
  vec3 hazeCol = sampleEnv(hdir, 1.0) + sunColor * uHaze.z * phaseHG(mu, 0.72);
  vec3 mistCol = shIrradiance(vec3(0.0, 1.0, 0.0)) * 0.9 + sunColor * (0.035 + 0.5 * uHaze.z * phaseHG(mu, 0.6));
  float od = odH + odM;
  float T = exp(-od);
  vec3 col = (hazeCol * odH + mistCol * odM) / max(od, 1e-6);
  return vec4(col * (1.0 - T), T);
}
`,Ov=`
${Ye}
${st}
${fn}
${dt}
${vt}
${Ur}
${Or}
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform sampler2D uVol;
uniform sampler2D uAo;
uniform float uAoStrength;
uniform vec3 uVolInfo;     // x: enabled, y: march distance, z: unused
uniform vec4 uMute[8];     // xz centre, radius, strength: where the land has fallen silent
uniform vec4 uHero;        // xyz, radius: the hero keeps a small island of colour about him (radius 0: off)
uniform float uTimeF;
uniform vec2 uVolSize;
uniform vec3 uSunDir;
uniform vec3 uSunColor;

float viewDist(vec2 uv) {
  float d = textureLod(uDepth, uv, 0.0).r;
  return isSky(d) ? 1.0e5 : length(viewPosFromDepth(uv, d));
}
// Depth-aware upsample of the quarter-resolution volumetrics so shafts do not bleed
// across silhouettes.
vec4 volumetric(float dist) {
  vec2 p = vUv * uVolSize - 0.5;
  vec2 base = floor(p), f = p - base;
  vec4 acc = vec4(0.0); float wsum = 0.0;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    vec2 o = vec2(float(i), float(j));
    vec2 uv = (base + o + 0.5) / uVolSize;
    float w = (i == 0 ? 1.0 - f.x : f.x) * (j == 0 ? 1.0 - f.y : f.y);
    float dd = min(viewDist(uv), uVolInfo.y), dc = min(dist, uVolInfo.y);
    w *= 1.0 / (1.0 + abs(dd - dc) * 40.0 / max(dc, 1.0));
    acc += textureLod(uVol, uv, 0.0) * w; wsum += w;
  }
  return acc / max(wsum, 1e-5);
}
void main() {
  vec3 col = texture(uColor, vUv).rgb;
  float d = texture(uDepth, vUv).r;
  bool sky = isSky(d);
  vec3 vp = viewPosFromDepth(vUv, sky ? 0.5 : d);
  float dist = sky ? 1.0e5 : length(vp);
  vec3 rd = normalize(worldFromView(vp) - uCamPos);
  if (!sky && uAoStrength > 0.0) {
    // Contact shadows from the half-resolution occlusion buffer; bright sunlit surfaces keep
    // most of their light so only the ambient part is really darkened.
    float ao = texture(uAo, vUv).r;
    col *= mix(1.0, ao, uAoStrength * (1.0 - 0.45 * saturate(luma(col) * 0.6)));
  }
  if (!sky) {
    // Silence drains the colour out of the world; a thin warm rim marks its edge.
    vec3 wp = uCamPos + rd * dist;
    // Whoever carries the last note is never quite inside the silence: colour holds within
    // a few steps of him, on his clothes, on the paving at his feet, on whatever closes in.
    float hd = distance(wp, uHero.xyz), keep = uHero.w > 0.0 ? 1.0 - smoothstep(uHero.w * 0.4, uHero.w, hd + (vnoise(wp.xz * 1.7 + uTimeF * 0.3) - 0.5) * 0.5) : 0.0;
    for (int i = 0; i < 8; i++) {
      if (uMute[i].w <= 0.001) continue;
      float d = distance(wp.xz, uMute[i].xy) + (vnoise(wp.xz * 0.21) - 0.5) * 7.0 + sin(uTimeF * 0.7 + wp.x * 0.05) * 0.8;
      float m = (1.0 - smoothstep(uMute[i].z - 5.0, uMute[i].z, d)) * uMute[i].w * (1.0 - keep);
      float g = luma(col);
      // Not plain grey: a cold duotone, indigo in the shade and silver where light still falls.
      vec3 duo = mix(vec3(0.6, 0.67, 0.96), vec3(0.95, 0.97, 1.0), smoothstep(0.0, 1.4, g)) * g * 1.12;
      // Light itself is not drained: sparks, the blade and the waves of the Cantor's craft keep
      // their colour inside the silence, which is what makes them read as the cure for it.
      col = mix(col, duo, m * 0.92 * (1.0 - smoothstep(2.5, 8.0, g)));
      float rim = exp(-sq((d - uMute[i].z) / 1.6)) * uMute[i].w;
      col += vec3(1.0, 0.72, 0.35) * rim * (0.05 + g * 0.5);
    }
  }
  if (uVolInfo.x > 0.5) {
    vec4 v = volumetric(dist);
    vec4 far = vec4(0.0, 0.0, 0.0, 1.0);
    if (!sky && dist > uVolInfo.y) far = fogBetween(uCamPos + rd * uVolInfo.y, rd, dist - uVolInfo.y, uSunDir, uSunColor);
    col = col * v.a * far.a + v.rgb + v.a * far.rgb;
  } else if (!sky) {
    vec4 f = fogBetween(uCamPos, rd, dist, uSunDir, uSunColor);
    col = col * f.a + f.rgb;
  }
  outColor = vec4(col, 1.0);
}`,zv=`
${Ye}
${Ur}
uniform sampler2D uCurrent;
uniform sampler2D uHistory;
uniform sampler2D uDepth;
uniform mat4 uPrevViewProj;
uniform vec2 uJitter;        // this frame's jitter in uv units
uniform vec2 uRenderSize;
uniform vec2 uOutSize;
uniform float uBlend;
uniform float uReset;

vec3 toYCoCg(vec3 c) { return vec3(0.25 * c.r + 0.5 * c.g + 0.25 * c.b, 0.5 * c.r - 0.5 * c.b, -0.25 * c.r + 0.5 * c.g - 0.25 * c.b); }
vec3 fromYCoCg(vec3 c) { return vec3(c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z); }
// Tonemapped space keeps bright pixels from dominating the neighbourhood statistics.
vec3 squash(vec3 c) { return c / (1.0 + luma(c)); }
vec3 expand(vec3 c) { return c / max(1.0 - luma(c), 1e-4); }

vec3 historyCatmullRom(vec2 uv) {
  vec2 pos = uv * uOutSize;
  vec2 tc = floor(pos - 0.5) + 0.5;
  vec2 f = pos - tc;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 t0 = (tc - 1.0) / uOutSize, t3 = (tc + 2.0) / uOutSize, t12 = (tc + w2 / w12) / uOutSize;
  vec3 c = textureLod(uHistory, vec2(t12.x, t0.y), 0.0).rgb * (w12.x * w0.y)
         + textureLod(uHistory, vec2(t0.x, t12.y), 0.0).rgb * (w0.x * w12.y)
         + textureLod(uHistory, vec2(t12.x, t12.y), 0.0).rgb * (w12.x * w12.y)
         + textureLod(uHistory, vec2(t3.x, t12.y), 0.0).rgb * (w3.x * w12.y)
         + textureLod(uHistory, vec2(t12.x, t3.y), 0.0).rgb * (w12.x * w3.y);
  float wsum = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y;
  return max(c / wsum, 0.0);
}

void main() {
  vec2 texel = 1.0 / uRenderSize;
  // The jittered frame is the stable image shifted by uJitter, so look it up there.
  vec2 cuv = vUv + uJitter;

  // Neighbourhood statistics and the closest depth in a 3x3 for sharper edges.
  vec3 m1 = vec3(0.0), m2 = vec3(0.0), cur = vec3(0.0);
  float bestD = -1.0; vec2 bestUv = cuv;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y)) * texel;
    vec3 c = toYCoCg(squash(textureLod(uCurrent, cuv + o, 0.0).rgb));
    m1 += c; m2 += c * c;
    if (x == 0 && y == 0) cur = c;
    float d = textureLod(uDepth, cuv + o, 0.0).r;
#ifdef REVERSED_DEPTH
    if (d > bestD) { bestD = d; bestUv = cuv + o; }
#else
    if (bestD < 0.0 || d < bestD) { bestD = d; bestUv = cuv + o; }
#endif
  }
  m1 /= 9.0; m2 /= 9.0;
  vec3 sigma = sqrt(max(m2 - m1 * m1, 0.0));

  // Reproject with camera motion only.
  vec2 huv = vUv;
  if (!isSky(bestD)) {
    vec3 wp = worldFromView(viewPosFromDepth(bestUv, bestD));
    vec4 pc = uPrevViewProj * vec4(wp, 1.0);
    huv = vUv + (pc.xy / pc.w * 0.5 + 0.5 - (bestUv - uJitter));
  } else {
    vec4 v = uProjInv * vec4(cuv * 2.0 - 1.0, 0.5, 1.0);
    vec3 dir = normalize((uCamWorld * vec4(normalize(v.xyz / v.w), 0.0)).xyz);
    vec4 pc = uPrevViewProj * vec4(dir, 0.0);
    huv = pc.xy / pc.w * 0.5 + 0.5;
  }
  bool offscreen = huv.x < 0.0 || huv.x > 1.0 || huv.y < 0.0 || huv.y > 1.0;
  vec3 hist = toYCoCg(squash(historyCatmullRom(huv)));
  // Variance clip of the history toward the current neighbourhood.
  vec3 lo = m1 - sigma * 1.25, hi = m1 + sigma * 1.25;
  vec3 clipped = clamp(hist, lo, hi);
  float blend = (offscreen || uReset > 0.5) ? 1.0 : uBlend;
  vec3 res = mix(clipped, cur, blend);
  outColor = vec4(max(expand(fromYCoCg(res)), 0.0), 1.0);
}`,Bv=`
${Ye}
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uFirst;
vec3 karis(vec3 c) { return c / (1.0 + luma(c)); }
void main() {
  vec2 t = uTexel;
  vec3 a = textureLod(uTex, vUv + t * vec2(-2, 2), 0.0).rgb, b = textureLod(uTex, vUv + t * vec2(0, 2), 0.0).rgb, c = textureLod(uTex, vUv + t * vec2(2, 2), 0.0).rgb;
  vec3 d = textureLod(uTex, vUv + t * vec2(-2, 0), 0.0).rgb, e = textureLod(uTex, vUv, 0.0).rgb, f = textureLod(uTex, vUv + t * vec2(2, 0), 0.0).rgb;
  vec3 g = textureLod(uTex, vUv + t * vec2(-2, -2), 0.0).rgb, h = textureLod(uTex, vUv + t * vec2(0, -2), 0.0).rgb, i = textureLod(uTex, vUv + t * vec2(2, -2), 0.0).rgb;
  vec3 j = textureLod(uTex, vUv + t * vec2(-1, 1), 0.0).rgb, k = textureLod(uTex, vUv + t * vec2(1, 1), 0.0).rgb;
  vec3 l = textureLod(uTex, vUv + t * vec2(-1, -1), 0.0).rgb, m = textureLod(uTex, vUv + t * vec2(1, -1), 0.0).rgb;
  vec3 col;
  if (uFirst > 0.5) {
    // Karis average on the first step stops single hot pixels from flickering.
    vec3 g0 = (a + b + d + e) * 0.25, g1 = (b + c + e + f) * 0.25, g2 = (d + e + g + h) * 0.25, g3 = (e + f + h + i) * 0.25, g4 = (j + k + l + m) * 0.25;
    float w0 = 1.0 / (1.0 + luma(g0)), w1 = 1.0 / (1.0 + luma(g1)), w2 = 1.0 / (1.0 + luma(g2)), w3 = 1.0 / (1.0 + luma(g3)), w4 = 1.0 / (1.0 + luma(g4));
    col = (g0 * w0 * 0.125 + g1 * w1 * 0.125 + g2 * w2 * 0.125 + g3 * w3 * 0.125 + g4 * w4 * 0.5) / (0.125 * (w0 + w1 + w2 + w3) + 0.5 * w4);
  } else {
    col = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  }
  outColor = vec4(max(col, 0.0), 1.0);
}`,Hv=`
uniform sampler2D uTex;      // smaller mip being upsampled
uniform sampler2D uBase;     // this level's downsampled image
uniform vec2 uTexel;
uniform float uRadius;
void main() {
  vec2 t = uTexel * uRadius;
  vec3 s = textureLod(uTex, vUv + vec2(-t.x, t.y), 0.0).rgb + textureLod(uTex, vUv + vec2(t.x, t.y), 0.0).rgb
         + textureLod(uTex, vUv + vec2(-t.x, -t.y), 0.0).rgb + textureLod(uTex, vUv + vec2(t.x, -t.y), 0.0).rgb;
  s += 2.0 * (textureLod(uTex, vUv + vec2(0.0, t.y), 0.0).rgb + textureLod(uTex, vUv + vec2(0.0, -t.y), 0.0).rgb
            + textureLod(uTex, vUv + vec2(t.x, 0.0), 0.0).rgb + textureLod(uTex, vUv + vec2(-t.x, 0.0), 0.0).rgb);
  s += 4.0 * textureLod(uTex, vUv, 0.0).rgb;
  outColor = vec4(textureLod(uBase, vUv, 0.0).rgb + s / 16.0, 1.0);
}`,kv=`
${Ye}
${Ur}
uniform sampler2D uDepth;
uniform vec2 uTexel;
uniform float uProjScale;
uniform float uFrame;
uniform float uRadius;
const int N = 10;
vec3 vpos(vec2 uv) { float d = textureLod(uDepth, uv, 0.0).r; return viewPosFromDepth(uv, isSky(d) ? 1e-6 : d); }
void main() {
  float d = textureLod(uDepth, vUv, 0.0).r;
  if (isSky(d)) { outColor = vec4(1.0); return; }
  vec3 P = viewPosFromDepth(vUv, d);
  vec3 r = vpos(vUv + vec2(uTexel.x, 0.0)) - P, l = P - vpos(vUv - vec2(uTexel.x, 0.0));
  vec3 u = vpos(vUv + vec2(0.0, uTexel.y)) - P, dn = P - vpos(vUv - vec2(0.0, uTexel.y));
  vec3 dx = abs(r.z) < abs(l.z) ? r : l, dy = abs(u.z) < abs(dn.z) ? u : dn;
  vec3 n = normalize(cross(dx, dy));
  float dist = -P.z;
  float R = uRadius * (1.0 + dist * 0.025);
  float rpx = R * uProjScale / max(dist, 0.1);
  if (rpx < 1.5) { outColor = vec4(1.0); return; }
  rpx = min(rpx, 90.0);
  float phi = ign(gl_FragCoord.xy + uFrame * 5.588) * 6.2831853;
  float sum = 0.0, R2 = R * R;
  for (int i = 0; i < N; i++) {
    float a = (float(i) + 0.5) / float(N);
    float ang = a * 43.98 + phi;
    vec3 Q = vpos(vUv + vec2(cos(ang), sin(ang)) * a * rpx * uTexel);
    vec3 v = Q - P;
    float vv = dot(v, v), vn = dot(v, n);
    float f = max(R2 - vv, 0.0);
    sum += f * f * f * max((vn - 0.012 * dist - 0.02) / (0.01 + vv), 0.0);
  }
  float ao = max(0.0, 1.0 - sum * 5.0 / (R2 * R2 * R2 * float(N)) * 1.15);
  outColor = vec4(ao);
}`,Ba=class{constructor(e){this.pipe=e,this.enabled=!0,this.radius=1.3,this.pass=new et({fragment:kv,defines:e.depthDefines,uniforms:{...e.camUniforms,uDepth:{value:null},uTexel:{value:new Ee},uProjScale:{value:1},uFrame:e.globals.uFrame,uRadius:{value:this.radius}}})}setSize(e,t){this.target?.dispose(),this.target=Kt(Math.ceil(e/2),Math.ceil(t/2),{type:Qe,format:vi}),this.pass.uniforms.uTexel.value.set(1/e,1/t),this.rh=t}render(e,t,i){let s=this.pass.uniforms;return s.uDepth.value=t,s.uRadius.value=this.radius,s.uProjScale.value=.5*this.rh*i.projectionMatrix.elements[5],this.pass.render(e,this.target),this.target.texture}},Ha=class{constructor(e){let t=e.globals;this.haze=new Be(4e-5,900,.025,0),this.mist=new Be(2e-4,60,2,0),this.mute=Array.from({length:8},()=>new Be),this.hero=new Be,this.uniforms={uHaze:{value:this.haze},uMist:{value:this.mist}},this.pass=new et({fragment:Ov,defines:e.depthDefines,uniforms:{uColor:{value:null},uDepth:{value:null},uVol:{value:null},uVolInfo:{value:new U},uVolSize:{value:new Ee(1,1)},uMute:{value:this.mute},uHero:{value:this.hero},uTimeF:t.uTime,uAo:{value:null},uAoStrength:{value:0},...e.camUniforms,...e.sky.uniforms,...this.uniforms,uSunDir:t.uSunDir,uSunColor:t.uSunColor,uSH:t.uSH}})}render(e,t,i,s,r=null,o=0,a=null){let l=this.pass.uniforms;l.uAo.value=a,l.uAoStrength.value=a?this.aoStrength??.9:0,l.uColor.value=t,l.uDepth.value=i,l.uVol.value=r,l.uVolInfo.value.set(r?1:0,o,0),r&&l.uVolSize.value.set(r.image.width,r.image.height),this.pass.render(e,s)}},lf=Array.from({length:16},(n,e)=>{let t=i=>{let s=1,r=0,o=e+1;for(;o>0;)s/=i,r+=s*(o%i),o=Math.floor(o/i);return r};return[t(2)-.5,t(3)-.5]}),ka=class{constructor(e){this.pipe=e,this.prevViewProj=new Ne,this.jitter=new Ee,this.index=0,this.reset=!0,this.enabled=!0,this.pass=new et({fragment:zv,defines:e.depthDefines,uniforms:{uCurrent:{value:null},uHistory:{value:null},uDepth:{value:null},...e.camUniforms,uPrevViewProj:{value:this.prevViewProj},uJitter:{value:this.jitter},uRenderSize:{value:new Ee},uOutSize:{value:new Ee},uBlend:{value:.1},uReset:{value:1}}})}setSize(e,t){this.history?.forEach(i=>i.dispose()),this.history=[Kt(e,t),Kt(e,t)],this.pass.uniforms.uOutSize.value.set(e,t),this.reset=!0}applyJitter(e,t,i){if(!this.enabled){this.jitter.set(0,0);return}let[s,r]=lf[this.index=(this.index+1)%lf.length],o=e.projectionMatrix.elements;o[8]+=s*2/t,o[9]+=r*2/i,e.projectionMatrixInverse.copy(e.projectionMatrix).invert(),this.jitter.set(-s/t,-r/i)}render(e,t,i,s,r){let o=this.pass.uniforms,[a,l]=this.history;return o.uCurrent.value=t,o.uDepth.value=i,o.uHistory.value=a.texture,o.uRenderSize.value.set(s,r),o.uReset.value=this.reset?1:0,this.pass.render(e,l),this.history=[l,a],this.reset=!1,l.texture}},Ga=class{constructor(){this.levels=6,this.down=new et({fragment:Bv,uniforms:{uTex:{value:null},uTexel:{value:new Ee},uFirst:{value:0}}}),this.up=new et({fragment:Hv,uniforms:{uTex:{value:null},uBase:{value:null},uTexel:{value:new Ee},uRadius:{value:1}}})}setSize(e,t){this.mips?.forEach(i=>i.dispose()),this.ups?.forEach(i=>i.dispose()),this.mips=[],this.ups=[];for(let i=0;i<this.levels;i++)e=Math.max(2,Math.floor(e/2)),t=Math.max(2,Math.floor(t/2)),this.mips.push(Kt(e,t)),this.ups.push(Kt(e,t))}render(e,t){let i=t,s=t.image?.width,r=t.image?.height;for(let a=0;a<this.levels;a++){let l=this.mips[a];this.down.uniforms.uTex.value=i,this.down.uniforms.uTexel.value.set(.5/l.width,.5/l.height),this.down.uniforms.uFirst.value=a===0?1:0,this.down.render(e,l),i=l.texture}let o=this.mips[this.levels-1].texture;for(let a=this.levels-2;a>=0;a--){let l=this.ups[a];this.up.uniforms.uTex.value=o,this.up.uniforms.uBase.value=this.mips[a].texture,this.up.uniforms.uTexel.value.set(1/l.width,1/l.height),this.up.render(e,l),o=l.texture}return o}};var mf=`
uniform sampler2DShadow uShadowCsm;
uniform sampler2DShadow uShadowStatic;
uniform mat4 uCsmMat[2];
uniform mat4 uStaticMat;
uniform vec4 uShadowInfo;    // x: cascade texel (uv), y: static texel (uv), z: cascade fade distance, w: enabled

float shadowTap(sampler2DShadow tex, vec3 c) {
#ifdef REVERSED_DEPTH
  return texture(tex, c);
#else
  return texture(tex, vec3(c.xy, c.z * 0.5 + 0.5));
#endif
}
// 3x3 PCF built from four bilinear comparison taps plus the centre.
float shadowPcf(sampler2DShadow tex, vec3 c, vec2 texel) {
  float s = shadowTap(tex, c) * 2.0;
  s += shadowTap(tex, c + vec3(-texel.x, -texel.y, 0.0)) + shadowTap(tex, c + vec3(texel.x, -texel.y, 0.0));
  s += shadowTap(tex, c + vec3(-texel.x, texel.y, 0.0)) + shadowTap(tex, c + vec3(texel.x, texel.y, 0.0));
  return s / 6.0;
}
#ifdef SOFT_SHADOWS
uniform sampler2D uShadowRaw;   // the cascades again, readable as plain depth for the blocker search
uniform vec4 uSoft;             // x: 0 off, 0.75 near cascade only, 1 both; y: frame index, zw: penumbra (uv) per unit of depth, cascade 0 / 1
uniform vec4 uSoftLimit;        // xy: widest penumbra (uv) for cascade 0 / 1, z: narrowest (uv), w: unused
const vec2 DISC[12] = vec2[12](vec2(-0.326, -0.406), vec2(-0.840, -0.074), vec2(-0.696, 0.457), vec2(-0.203, 0.621),
  vec2(0.962, -0.195), vec2(0.473, -0.480), vec2(0.519, 0.767), vec2(0.185, -0.893),
  vec2(0.507, 0.064), vec2(0.896, 0.412), vec2(-0.322, -0.933), vec2(-0.792, -0.598));
// Soft shadows: measure how far above the receiver its blockers sit and widen the filter in
// proportion, so a shadow is crisp at the foot of the thing that casts it and soft far away.
// uv is local to cascade i; z is the receiver's depth as stored in the map; dz is how that
// depth changes across the map, so a sloping receiver is not taken for its own blocker.
float softShadow(int i, vec2 uv, float z, float bias, vec2 dz) {
  float rmax = i == 0 ? uSoftLimit.x : uSoftLimit.y;
  float a = ign(gl_FragCoord.xy + uSoft.y * 5.588) * 6.2831853;
  vec2 rx = vec2(cos(a), sin(a)), ry = vec2(-rx.y, rx.x);
  float sum = 0.0, cnt = 0.0;
  // Nine taps: the receiver's own spot, then a ring that crowds toward the centre so thin
  // casters close by (a leg, a sword) are found as surely as broad ones far away.
  for (int k = 0; k < 9; k++) {
    vec2 o = k == 0 ? vec2(0.0) : DISC[k - 1] * length(DISC[k - 1]);
    vec2 q = clamp(uv + (rx * o.x + ry * o.y) * rmax, 0.003, 0.997);
    float d = textureLod(uShadowRaw, vec2((q.x + float(i)) * 0.5, q.y), 0.0).r;
    float zq = z + dot(q - uv, dz);
#ifdef REVERSED_DEPTH
    float b = step(zq + bias, d);
#else
    float b = step(d, zq - bias);
#endif
    sum += d * b; cnt += b;
  }
  if (cnt < 0.5) return 1.0;
  if (cnt > 8.5) return 0.0;
  float pen = clamp(abs(sum / cnt - z) * (i == 0 ? uSoft.z : uSoft.w), uSoftLimit.z, rmax);
  float s = 0.0;
  for (int k = 0; k < 12; k++) {
    vec2 q = clamp(uv + (rx * DISC[k].x + ry * DISC[k].y) * pen, 0.003, 0.997);
    float zq = z + dot(q - uv, dz);
#ifdef REVERSED_DEPTH
    s += textureLod(uShadowCsm, vec3((q.x + float(i)) * 0.5, q.y, zq + bias), 0.0);
#else
    s += textureLod(uShadowCsm, vec3((q.x + float(i)) * 0.5, q.y, zq - bias), 0.0);
#endif
  }
  return s / 12.0;
}
#endif
// 1 = lit, 0 = shadowed by an object. p should already be nudged off the surface.
// One exit only: some shader compilers mishandle several returns inside the cascade loop.
float objectShadow(vec3 p) {
  float lit = -1.0;
#ifdef SOFT_SHADOWS
  vec3 dpx = dFdx(p), dpy = dFdy(p);
#endif
  if (uShadowInfo.w < 0.5) lit = 1.0;
  for (int i = 0; i < 2; i++) {
    if (lit >= 0.0) break;
    vec3 n = (uCsmMat[i] * vec4(p, 1.0)).xyz;
    vec2 e = abs(n.xy);
    if (max(e.x, e.y) >= 0.96) continue;
    vec2 uv = n.xy * 0.5 + 0.5;
    float bias = (i == 0 ? 0.0006 : 0.0016);
#ifdef REVERSED_DEPTH
    float z = n.z, zb = bias;
#else
    float z = n.z * 0.5 + 0.5, zb = bias * 0.5;
#endif
#ifdef SOFT_SHADOWS
    if (uSoft.x > (i == 0 ? 0.5 : 0.9)) {
      // How the receiver's depth changes across the map, from its screen-space slope.
      vec3 sx = mat3(uCsmMat[i]) * dpx, sy = mat3(uCsmMat[i]) * dpy;
      vec2 ux = sx.xy * 0.5, uy = sy.xy * 0.5;
      float det = ux.x * uy.y - ux.y * uy.x;
      vec2 dz = abs(det) > 1e-14 ? vec2(uy.y * sx.z - ux.y * sy.z, ux.x * sy.z - uy.x * sx.z) / det : vec2(0.0);
#ifndef REVERSED_DEPTH
      dz *= 0.5;
#endif
      float lim = 0.02 / (i == 0 ? uSoftLimit.x : uSoftLimit.y);
      lit = softShadow(i, uv, z, zb, clamp(dz, vec2(-lim), vec2(lim)));
    } else
#endif
    {
#ifdef REVERSED_DEPTH
      lit = shadowPcf(uShadowCsm, vec3((uv.x + float(i)) * 0.5, uv.y, n.z + bias), vec2(uShadowInfo.x * 0.5, uShadowInfo.x));
#else
      lit = shadowPcf(uShadowCsm, vec3((uv.x + float(i)) * 0.5, uv.y, n.z - bias), vec2(uShadowInfo.x * 0.5, uShadowInfo.x));
#endif
    }
  }
  if (lit < 0.0) {
    vec4 c = uStaticMat * vec4(p, 1.0);
    vec2 e = abs(c.xy);
    lit = 1.0;
    if (max(e.x, e.y) <= 0.995) {
#ifdef REVERSED_DEPTH
      lit = shadowPcf(uShadowStatic, vec3(c.xy * 0.5 + 0.5, c.z + 0.0025), vec2(uShadowInfo.y, uShadowInfo.y * 4.0));
#else
      lit = shadowPcf(uShadowStatic, vec3(c.xy * 0.5 + 0.5, c.z - 0.0025), vec2(uShadowInfo.y, uShadowInfo.y * 4.0));
#endif
    }
  }
  return lit;
}
`,Gv="void main() {}",Nn=class{constructor(e,t={}){this.pipe=e,this.size=t.size??1536,this.splits=t.splits??[26,96],this.enabled=!0;let i=e.reversed,s=(r,o)=>{let a=new ht(r,o,{depthBuffer:!0,format:vi,type:Qe,minFilter:at,magFilter:at}),l=new gi(r,o,Pt);return l.compareFunction=i?Pr:Cr,l.minFilter=l.magFilter=$e,a.depthTexture=l,a};this.csm=s(this.size*2,this.size),this.csmRaw=new ht(this.size*2,this.size,{depthBuffer:!0,format:vi,type:Qe,minFilter:at,magFilter:at}),this.csmRaw.depthTexture=new gi(this.size*2,this.size,Pt),this.csmRaw.depthTexture.minFilter=this.csmRaw.depthTexture.magFilter=at,e.renderer.initRenderTarget(this.csmRaw),this.soft=!0,this.rate=1,this.softness=.012,this.staticSize=t.staticSize??[4096,1024],this.static=s(...this.staticSize),this.cams=[new jt,new jt],this.staticCam=new jt,this.scene=new zi,this.staticScene=new zi,this.scene.matrixWorldAutoUpdate=!1,this.staticScene.matrixWorldAutoUpdate=!1,this.twins=[],this.uniforms={uShadowCsm:{value:this.csm.depthTexture},uShadowStatic:{value:this.static.depthTexture},uCsmMat:{value:[new Ne,new Ne]},uStaticMat:{value:new Ne},uShadowInfo:{value:new Be(1/this.size,1/this.staticSize[0],this.splits[1],1)},uShadowRaw:{value:this.csmRaw.depthTexture},uSoft:{value:new Be(1,0,0,0)},uSoftLimit:{value:new Be(.01,.004,1.2/this.size,0)}},this._staticDirty=!0}static depthMaterial(e={}){return new Ge({vertexShader:"void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:Gv,colorWrite:!1,...e})}addCaster(e,t,{dynamic:i=!0,fixed:s=!1,staticMat:r=null}={}){let o=a=>{let l=new De(e.geometry,a);return l.matrixAutoUpdate=!1,l.frustumCulled=e.frustumCulled,l};if(i){let a=o(t);this.scene.add(a),this.twins.push([e,a])}if(s){let a=o(r??t);this.staticScene.add(a),this.twins.push([e,a]),this._staticDirty=!0}}_sync(){for(let[e,t]of this.twins)t.visible=e.visible,t.matrixWorld.copy(e.matrixWorld),t.isSkinnedMesh&&t.bindMatrixInverse.copy(e.bindMatrixInverse)}_fitOrtho(e,t,i,s,r){let o=this.pipe.sky.sunDir;Dn.lookAt(cf.set(0,0,0),hf.copy(o).negate(),uf),Va.copy(Dn).invert();let a=ff.copy(t).applyMatrix4(Va);if(r){let l=i*2/r;a.x=Math.round(a.x/l)*l,a.y=Math.round(a.y/l)*l}a.applyMatrix4(Dn),e.position.copy(a).addScaledVector(o,s),e.quaternion.setFromRotationMatrix(Dn),e.left=-i,e.right=i,e.top=i,e.bottom=-i,e.near=.5,e.far=s+i+60,this.pipe.reversed&&(e._reversedDepth=!0),e.updateProjectionMatrix(),e.updateMatrixWorld(!0),e.matrixWorldInverse.copy(e.matrixWorld).invert()}bakeStatic(){let e=this.pipe.renderer,t=this.pipe.sky.sunDir,i=this.staticCam;Dn.lookAt(cf.set(0,0,0),hf.copy(t).negate(),uf),Va.copy(Dn).invert();let s=new oi;for(let a of[-1040,1040])for(let l of[-5,340])for(let c of[-1040,1040])s.expandByPoint(ff.set(a,l,c).applyMatrix4(Va));let r=(s.min.x+s.max.x)/2,o=(s.min.y+s.max.y)/2;i.position.set(r,o,s.max.z+50).applyMatrix4(Dn),i.quaternion.setFromRotationMatrix(Dn),i.left=s.min.x-r,i.right=s.max.x-r,i.bottom=s.min.y-o,i.top=s.max.y-o,i.near=1,i.far=s.max.z-s.min.z+100,this.pipe.reversed&&(i._reversedDepth=!0),i.updateProjectionMatrix(),i.updateMatrixWorld(!0),i.matrixWorldInverse.copy(i.matrixWorld).invert(),this._sync(),e.setRenderTarget(this.static),e.clear(!0,!0,!1),e.render(this.staticScene,i),this.uniforms.uStaticMat.value.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._staticDirty=!1}update(e){if(this.uniforms.uShadowInfo.value.w=this.enabled?1:0,this.uniforms.uSoft.value.x=this.soft==="near"?.75:this.soft?1:0,this.uniforms.uSoft.value.y=this.pipe.globals.uFrame.value,!this.enabled)return;this._staticDirty&&this.bakeStatic();let t=this.pipe.renderer,i=this.size;this._sync(),e.getWorldDirection(df);let s=Vv.setFromMatrixPosition(e.matrixWorld),r=Math.tan(zs.degToRad(e.fov/2)),o=r*e.aspect,a=e.near;this._frame=(this._frame??0)+1;for(let l=0;l<2;l++){let c=this.splits[l];if((this.rate===2?l===0?this._frame%2===1:this._frame%4!==1:l===1&&this._frame%3!==0)&&this._frame>4){a=c;continue}let u=1+r*r+o*o,f=Math.min(c,.5*(a+c)*u),d=Math.ceil(Math.hypot(c-f,c*o,c*r)*1.02);if(pf.copy(s).addScaledVector(df,f),this._fitOrtho(this.cams[l],pf,d,260,i),this.csm.viewport.set(l*i,0,i,i),this.csm.scissor.set(l*i,0,i,i),this.csm.scissorTest=!0,t.setRenderTarget(this.csm),t.clear(!1,!0,!1),t.render(this.scene,this.cams[l]),this.uniforms.uCsmMat.value[l].multiplyMatrices(this.cams[l].projectionMatrix,this.cams[l].matrixWorldInverse),this.soft){t.copyTextureToTexture(this.csm.depthTexture,this.csmRaw.depthTexture,Wv.set(qv.set(l*i,0),Xv.set((l+1)*i,i)),Yv.set(l*i,0));let p=this.cams[l],v=p.far-p.near,m=d*2,g=this.uniforms.uSoft.value,x=this.uniforms.uSoftLimit.value;l===0?(g.z=v*this.softness/m,x.x=.9/m):(g.w=v*this.softness/m,x.y=1.3/m)}a=c}this.csm.scissorTest=!1,this.csm.viewport.set(0,0,i*2,i)}},Dn=new Ne,Va=new Ne,cf=new U,hf=new U,uf=new U(0,1,0),ff=new U,df=new U,Vv=new U,pf=new U,Wv=new yr,qv=new Ee,Xv=new Ee,Yv=new Ee;var Lt=`
uniform vec3 uSunDir;
uniform vec3 uSunColor;     // sun irradiance at ground level
uniform float uBounce;
${mf}
uniform sampler2D uWeatherTex;
uniform vec4 uCloudShadow;  // xy: drift offset (m), z: threshold, w: strength

// Slow patches of cloud shade drifting over the land.
float cloudShadow(vec3 p) {
  vec2 q = p.xz + uSunDir.xz * ((4300.0 - p.y) / max(uSunDir.y, 0.08)) + uCloudShadow.xy;
  float w = textureLod(uWeatherTex, q / 9000.0, 0.0).r;
  return 1.0 - uCloudShadow.w * smoothstep(uCloudShadow.z, uCloudShadow.z + 0.2, w);
}
// Sun visibility at a world position: terrain, objects and clouds combined.
float sunVisibility(vec3 p) { return terrainSunVis(p) * objectShadow(p) * cloudShadow(p); }

// Sunlight thrown back by lit cliff walls and ground. The sky probe cannot know about it, so
// faces turned away from the sun get a warm fill, strongest on walls and weaker on floors.
vec3 bounceLight(vec3 N) {
  vec2 lh = normalize(uSunDir.xz);
  float away = saturate(0.4 - 0.6 * dot(N.xz, lh));
  return uSunColor * (uBounce * away * (1.0 - 0.35 * saturate(N.y)));
}

// Warm light from the nearest lanterns: small pools that matter in the shade and at dusk.
// Returns irradiance for a white surface; multiply by albedo.
uniform vec4 uLamps[8];     // xyz: position, w: strength (0 = unused)
vec3 lampLight(vec3 P, vec3 N) {
  float sum = 0.0;
  for (int i = 0; i < 8; i++) {
    vec3 d = uLamps[i].xyz - P;
    float r2 = dot(d, d);
    if (uLamps[i].w <= 0.0 || r2 > 256.0) continue;
    float fall = sq(1.0 - sq(r2 / 256.0)) / (1.0 + r2 * 0.35);
    // Wrapped a little: a lantern is a glowing box, not a point.
    sum += uLamps[i].w * fall * saturate(dot(N, d) * inversesqrt(r2) * 0.8 + 0.2);
  }
  return vec3(1.0, 0.6, 0.27) * sum;
}

vec3 envBRDF(vec3 F0, float rough, float ndv) {
  vec4 r = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float a004 = min(r.x * r.x, exp2(-9.28 * ndv)) * r.x + r.y;
  vec2 ab = vec2(-1.04, 1.04) * a004 + r.zw;
  return F0 * ab.x + ab.y;
}

// translucency: 0 for solid surfaces, up to 1 for thin leaves and petals.
vec3 shadeSurface(vec3 albedo, float rough, float metal, vec3 N, vec3 V, float sunVis, float ao, float translucency) {
  vec3 L = uSunDir, H = normalize(V + L);
  float ndl = saturate(dot(N, L)), ndv = max(dot(N, V), 1e-3), ndh = saturate(dot(N, H)), vdh = saturate(dot(V, H));
  vec3 F0 = mix(vec3(0.04), albedo, metal);
  float a = rough * rough, a2 = a * a;
  float D = a2 / (PI * sq(ndh * ndh * (a2 - 1.0) + 1.0));
  float k = sq(rough + 1.0) * 0.125;
  float G = (ndl / (ndl * (1.0 - k) + k)) * (ndv / (ndv * (1.0 - k) + k));
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - vdh, 5.0);
  vec3 spec = min(D * G / max(4.0 * ndl * ndv, 1e-3), 60.0) * F;
  vec3 kd = (1.0 - F) * (1.0 - metal);
  vec3 col = (kd * albedo * 0.3183 + spec) * uSunColor * ndl * sunVis;
  // Light passing through thin foliage when the sun is behind it.
  if (translucency > 0.0) {
    float back = saturate(dot(-N, L)) * 0.6 + pow(saturate(dot(-V, L)), 4.0) * 0.8;
    col += albedo * uSunColor * 0.3183 * back * translucency * sunVis;
  }
  // Sky ambient and environment reflection, with horizon fade for the specular part.
  vec3 R = reflect(-V, N);
  vec3 envS = sampleEnv(R, rough * 6.0) * envBRDF(F0, rough, ndv) * saturate(1.0 + dot(R, N));
  col += (kd * albedo * (shIrradiance(N) + bounceLight(N)) + envS * mix(1.0, ao, 0.7)) * ao;
  return col;
}
`;var Wa=`
#define PI 3.14159265359
#define saturate(x) clamp(x, 0.0, 1.0)
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3 hash32(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }

// Periodic gradient noise, roughly [-1, 1]. per is the lattice period (use the frequency).
float pgn(vec2 p, vec2 per, float seed) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 ga = hash22(mod(i, per) + seed) * 2.0 - 1.0, gb = hash22(mod(i + vec2(1, 0), per) + seed) * 2.0 - 1.0;
  vec2 gc = hash22(mod(i + vec2(0, 1), per) + seed) * 2.0 - 1.0, gd = hash22(mod(i + vec2(1, 1), per) + seed) * 2.0 - 1.0;
  float a = dot(ga, f), b = dot(gb, f - vec2(1, 0)), c = dot(gc, f - vec2(0, 1)), d = dot(gd, f - vec2(1, 1));
  return 1.6 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
// fbm in [0,1]. freq is a vec2 so noise can be stretched and still tile.
float pfbm(vec2 uv, vec2 freq, int oct, float seed) {
  float a = 0.5, s = 0.0, n = 0.0;
  for (int i = 0; i < oct; i++) { s += a * pgn(uv * freq, freq, seed + float(i) * 19.7); n += a; freq *= 2.0; a *= 0.5; }
  return s / n * 0.5 + 0.5;
}
float pridge(vec2 uv, vec2 freq, int oct, float seed) {
  float a = 0.5, s = 0.0, n = 0.0;
  for (int i = 0; i < oct; i++) { float v = 1.0 - abs(pgn(uv * freq, freq, seed + float(i) * 13.1)); s += a * v * v; n += a; freq *= 2.0; a *= 0.5; }
  return s / n;
}
// Periodic cellular noise: x = F1, y = F2, z = cell id, w = second hash of the cell.
vec4 pworley(vec2 uv, vec2 freq, float seed) {
  vec2 p = uv * freq, i = floor(p), f = fract(p);
  float f1 = 9.0, f2 = 9.0; vec2 idc = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 c = mod(i + o, freq);
    vec2 r = o + hash22(c + seed * 7.7) - f;
    float d = dot(r, r);
    if (d < f1) { f2 = f1; f1 = d; idc = c; } else if (d < f2) f2 = d;
  }
  return vec4(sqrt(f1), sqrt(f2), hash12(idc + seed * 3.3), hash12(idc * 1.7 + seed * 9.1 + 4.0));
}
// Vector from p to the closest cell point plus that cell's id, for placing shapes per cell.
vec4 pcell(vec2 uv, vec2 freq, float seed) {
  vec2 p = uv * freq, i = floor(p), f = fract(p);
  float f1 = 9.0; vec2 best = vec2(0.0), idc = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 c = mod(i + o, freq);
    vec2 r = o + hash22(c + seed * 7.7) - f;
    float d = dot(r, r);
    if (d < f1) { f1 = d; best = r; idc = c; }
  }
  return vec4(best, hash12(idc + seed * 3.3), hash12(idc * 1.7 + seed * 9.1 + 4.0));
}
float remap01(float v, float a, float b) { return saturate((v - a) / (b - a)); }
float sq3(float x) { x = saturate(x); return x * x; }
vec3 srgb(float r, float g, float b) { return pow(vec3(r, g, b), vec3(2.2)); }
`,$v=n=>`
${Wa}
${n}
void main() {
  float h; vec3 col; float rough;
  material(vUv, h, col, rough);
  outColor = vec4(max(col, 0.0), saturate(h));
}`,Zv=n=>`
${Wa}
${n}
uniform sampler2DArray uA;
uniform float uLayer;
uniform float uBump;
uniform float uRes;
uniform float uAoR;
uniform float uAoS;
float H(vec2 uv) { return textureLod(uA, vec3(uv, uLayer), 0.0).a; }
// Slopes come from the material itself: the stored height has only 8 bits, which would
// terrace every gentle ramp into contour lines.
float HM(vec2 uv) { float h; vec3 c; float r; material(uv, h, c, r); return saturate(h); }
void main() {
  float h; vec3 col; float rough;
  material(vUv, h, col, rough);
  float e = 1.0 / uRes;
  float hl = HM(vUv - vec2(e, 0.0)), hr = HM(vUv + vec2(e, 0.0)), hd = HM(vUv - vec2(0.0, e)), hu = HM(vUv + vec2(0.0, e));
  vec3 n = normalize(vec3((hl - hr) * uBump, (hd - hu) * uBump, 1.0));
  // Cavity occlusion: how far this texel sits below a ring of neighbours.
  float occ = 0.0;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 0.5236;
    float r = ((i % 2 == 0) ? 5.0 : 13.0) * uAoR;
    occ += max(H(vUv + vec2(cos(a), sin(a)) * r * e) - h, 0.0);
  }
  float ao = saturate(1.0 - occ / 12.0 * uBump * 0.9 * uAoS);
  outColor = vec4(n.xy * 0.5 + 0.5, saturate(rough), ao);
}`,Fn=class{constructor(e){this.renderer=e}bake(e,t=1024){let i=this.renderer,s=e.length,r=c=>{let h=new cn(t,t,s,{depthBuffer:!1}),u=h.texture;return u.format=It,u.type=Qe,u.colorSpace=c?Vt:Qt,u.wrapS=u.wrapT=si,u.minFilter=bt,u.magFilter=$e,u.generateMipmaps=!0,u.anisotropy=Math.min(8,i.capabilities.getMaxAnisotropy()),h},o=r(!0),a=r(!1),l={};return e.forEach((c,h)=>{l[c.name]=h;let u=new et({fragment:$v(c.code)});i.setRenderTarget(o,h),i.render(u.mesh,gf),u.dispose()}),e.forEach((c,h)=>{let u=new et({fragment:Zv(c.code),uniforms:{uA:{value:o.texture},uLayer:{value:h},uBump:{value:c.bump??6},uRes:{value:t},uAoR:{value:c.aoRadius??1},uAoS:{value:c.aoStrength??1}}});i.setRenderTarget(a,h),i.render(u.mesh,gf),u.dispose()}),i.setRenderTarget(null),{a:o.texture,b:a.texture,index:l,targets:[o,a]}}},gf=new jt(-1,1,1,-1,0,1);var vf=`
// Jointed rock: cells measured with a squared-off distance so their borders run mostly
// along and across the bedding, like real fracture sets. Returns x = distance to the nearest
// joint, yzw = three hashes of the block; rel is the offset from the block's centre.
vec4 blocks(vec2 uv, vec2 freq, float seed, out vec2 rel) {
  vec2 p = uv * freq, i = floor(p), f = fract(p);
  float f1 = 9.0, f2 = 9.0; vec2 idc = vec2(0.0); rel = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 c = mod(i + o, freq);
    vec2 r = o + 0.14 + 0.72 * hash22(c + seed * 7.7) - f;
    float d = max(abs(r.x), abs(r.y)) + 0.12 * (abs(r.x) + abs(r.y));
    if (d < f1) { f2 = f1; f1 = d; idc = c; rel = r; } else if (d < f2) f2 = d;
  }
  return vec4(f2 - f1, hash12(idc + seed * 3.3), hash12(idc * 1.7 + seed * 9.1 + 4.0), hash12(idc * 2.3 + seed * 5.7 + 9.0));
}`,Kv=`
${vf}

// Close-up cliff detail for a tile of a few metres: broken facets, chips and pitting.
// Its colour is authored around mid grey because it multiplies the far layer's colour.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float wa = pfbm(uv, vec2(4.0), 3, 1.0) - 0.5, wb = pfbm(uv, vec2(4.0), 3, 2.0) - 0.5;
  vec2 q = uv + vec2(wb, wa) * 0.045;
  vec2 r1, r2, r3;
  vec4 b1 = blocks(q, vec2(4.0, 3.0), 3.0, r1);
  vec4 b2 = blocks(q + vec2(b1.y * 0.3, b1.z * 0.4), vec2(10.0, 7.0), 5.0, r2);
  vec4 b3 = blocks(q + vec2(b2.z * 0.2, b2.y * 0.3), vec2(23.0, 17.0), 7.0, r3);
  float open2 = smoothstep(0.38, 0.62, pfbm(q, vec2(5.0, 4.0), 2, 23.0));
  float j1 = smoothstep(0.0, 0.05, b1.x), j2 = mix(1.0, smoothstep(0.0, 0.07, b2.x), open2);
  // Every block breaks along its own plane, so neighbouring faces catch the light differently.
  float t1 = 0.5 + (b1.y - 0.5) * 0.6 + dot(r1, vec2(b1.z - 0.5, b1.w - 0.5)) * 0.9;
  float t2 = 0.5 + (b2.y - 0.5) * 0.5 + dot(r2, vec2(b2.z - 0.5, b2.w - 0.5)) * 1.5;
  float t3 = 0.5 + (b3.y - 0.5) * 0.5 + dot(r3, vec2(b3.z - 0.5, b3.w - 0.5)) * 1.5;
  float chips = pridge(uv + 0.01 * wa, vec2(17.0, 12.0), 4, 9.0);
  float pits = pfbm(uv, vec2(38.0), 4, 11.0);
  float grain = pfbm(uv, vec2(120.0), 3, 13.0);
  h = saturate(0.2 * t1 * j1 + 0.3 * t2 * j2 + 0.18 * t3 + 0.14 * (1.0 - chips) + 0.1 * pits + 0.08 * grain);
  col = vec3(0.5) * mix(vec3(0.88, 0.91, 0.97), vec3(1.12, 1.04, 0.92), b2.w);
  col *= 0.86 + 0.28 * b3.w;
  col *= mix(0.62, 1.0, j1) * mix(0.76, 1.0, j2);
  col *= 0.74 + 0.3 * smoothstep(0.15, 0.75, h) + 0.34 * (grain - 0.5);
  col *= 1.0 - 0.25 * smoothstep(0.55, 0.8, pits);
  vec4 l = pworley(uv, vec2(15.0), 21.0);
  float lichen = (1.0 - smoothstep(0.1, 0.34, l.x + 0.25 * (grain - 0.5))) * step(0.66, l.z) * j1;
  col = mix(col, vec3(0.5) * (l.w < 0.5 ? vec3(1.18, 1.2, 0.9) : vec3(1.3, 1.02, 0.62)), lichen * 0.55);
  rough = 0.9 - 0.08 * lichen;
}`,Jv=`
// Turf seen between the blades: fine fibres lying every way, soft tufts, no hard lumps.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float big = pfbm(uv, vec2(3.0), 4, 1.0);
  float mid = pfbm(uv, vec2(11.0), 4, 2.0);
  float b1 = pfbm(uv + 0.02 * mid, vec2(130.0, 20.0), 3, 3.0), b2 = pfbm(uv, vec2(20.0, 130.0), 3, 4.0);
  float b3 = pfbm(uv + 0.03 * big, vec2(70.0, 70.0), 3, 6.0);
  float blades = mix(mix(b1, b2, smoothstep(0.4, 0.6, pfbm(uv, vec2(7.0), 2, 5.0))), b3, 0.35);
  vec4 tuft = pworley(uv, vec2(19.0), 6.0);
  float clump = 1.0 - smoothstep(0.0, 0.8, tuft.x);
  h = 0.18 * clump + 0.62 * blades + 0.2 * mid;
  vec3 deep = srgb(0.17, 0.31, 0.08), lush = srgb(0.35, 0.51, 0.15), dry = srgb(0.56, 0.54, 0.26), dark = srgb(0.09, 0.16, 0.05);
  col = mix(deep, lush, smoothstep(0.25, 0.75, big * 0.6 + blades * 0.4));
  col = mix(col, dry, smoothstep(0.62, 0.85, mid) * 0.4);
  col = mix(mix(dark, col, 0.8), col, smoothstep(0.2, 0.6, blades));
  col *= 0.92 + 0.16 * tuft.z;
  rough = 0.84;
}`,jv=`
// Packed earth: uneven tone, a scatter of stones in two sizes, chaff pressed into the dirt,
// and hairline cracks only where it has dried hardest.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float n = pfbm(uv, vec2(5.0), 5, 1.0), mid = pfbm(uv, vec2(17.0), 4, 2.0), fine = pfbm(uv, vec2(64.0), 4, 3.0);
  float earth = 0.5 * n + 0.3 * mid + 0.2 * fine;
  vec4 p1 = pworley(uv, vec2(13.0), 3.0), p2 = pworley(uv, vec2(37.0), 5.0);
  float s1 = (1.0 - smoothstep(0.15, 0.26, p1.x)) * step(0.74, p1.z);
  float s2 = (1.0 - smoothstep(0.2, 0.33, p2.x)) * step(0.64, p2.z);
  float stone = max(s1, s2 * 0.85);
  vec4 crk = pworley(uv + 0.03 * (mid - 0.5), vec2(7.0), 4.0);
  float crack = 1.0 - (1.0 - smoothstep(0.0, 0.03, crk.y - crk.x)) * smoothstep(0.56, 0.74, n) * 0.6;
  float chaff = smoothstep(0.7, 0.86, pfbm(uv, vec2(44.0, 9.0), 3, 7.0)) * (1.0 - stone);
  h = (0.45 * earth + 0.1) * crack + 0.42 * stone * (0.55 + 0.45 * (1.0 - min(p1.x, p2.x) * 3.0));
  vec3 dry = srgb(0.5, 0.4, 0.28), damp = srgb(0.3, 0.23, 0.16), pale = srgb(0.58, 0.5, 0.38);
  col = mix(damp, dry, smoothstep(0.3, 0.7, n * 0.7 + mid * 0.3));
  col = mix(col, pale, smoothstep(0.6, 0.85, mid) * 0.4) * (0.82 + 0.36 * fine);
  col *= mix(0.7, 1.0, crack);
  vec3 sc = mix(srgb(0.56, 0.54, 0.5), srgb(0.4, 0.37, 0.34), p1.w);
  sc = mix(sc, srgb(0.62, 0.5, 0.38), step(0.75, p2.w));
  col = mix(col, sc * (0.8 + 0.4 * fine), stone);
  col = mix(col, srgb(0.55, 0.5, 0.25), chaff * 0.5);
  rough = mix(0.94, 0.68, stone);
}`,Qv=`
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  vec4 w = pworley(uv, vec2(9.0), 1.0), w2 = pworley(uv, vec2(23.0), 2.0);
  float lump = 1.0 - smoothstep(0.0, 0.8, w.x), lump2 = 1.0 - smoothstep(0.0, 0.75, w2.x);
  float fuzz = pfbm(uv, vec2(96.0), 3, 3.0);
  h = 0.5 * lump * lump + 0.3 * lump2 + 0.2 * fuzz;
  col = mix(srgb(0.13, 0.2, 0.05), srgb(0.36, 0.44, 0.1), smoothstep(0.2, 0.9, h));
  col = mix(col, srgb(0.45, 0.42, 0.14), smoothstep(0.6, 0.9, pfbm(uv, vec2(5.0), 3, 4.0)) * 0.4);
  col *= 0.8 + 0.4 * fuzz;
  rough = 0.95;
}`,ex=`
// Shore and gravel: rippled sand with stones of three sizes that gather in drifts, so no
// two metres of it look alike.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float big = pfbm(uv, vec2(3.0), 4, 1.0), sandN = pfbm(uv, vec2(72.0), 4, 3.0);
  float ripple = pfbm(uv + 0.02 * big, vec2(5.0, 24.0), 3, 5.0);
  float drift = smoothstep(0.38, 0.66, big);
  vec4 a = pworley(uv, vec2(8.0), 1.0), b = pworley(uv, vec2(19.0), 2.0), c = pworley(uv, vec2(43.0), 3.0);
  float sa = (1.0 - smoothstep(0.2, 0.3, a.x)) * step(1.0 - 0.4 * drift, a.z);
  float sb = (1.0 - smoothstep(0.22, 0.33, b.x)) * step(0.94 - 0.5 * drift, b.z);
  float sc = (1.0 - smoothstep(0.24, 0.36, c.x)) * step(0.8 - 0.45 * drift, c.z);
  float da = sa * (1.0 - sq3(a.x / 0.3)), db = sb * (1.0 - sq3(b.x / 0.33)), dc = sc * (1.0 - sq3(c.x / 0.36));
  float stone = max(sa, max(sb, sc));
  float sand = 0.16 + 0.1 * ripple + 0.06 * sandN;
  h = max(sand, max(0.5 + 0.5 * da, max(0.36 + 0.4 * db, 0.26 + 0.3 * dc)) * stone);
  float id = sa > 0.5 ? a.w : sb > 0.5 ? b.w : c.w;
  vec3 st = id < 0.4 ? srgb(0.55, 0.54, 0.52) : id < 0.62 ? srgb(0.38, 0.37, 0.37) : id < 0.82 ? srgb(0.63, 0.52, 0.4) : srgb(0.8, 0.78, 0.72);
  st *= 0.78 + 0.44 * pfbm(uv, vec2(60.0), 3, 5.0);
  vec3 sandC = mix(srgb(0.6, 0.54, 0.42), srgb(0.5, 0.44, 0.33), smoothstep(0.4, 0.7, ripple)) * (0.8 + 0.4 * sandN);
  col = mix(sandC, st, stone);
  // A dark rim of damp around each stone seats it in the sand.
  col *= 1.0 - 0.3 * (1.0 - stone) * (1.0 - smoothstep(0.3, 0.42, min(a.x + (1.0 - step(1.0 - 0.4 * drift, a.z)), b.x + (1.0 - step(0.94 - 0.5 * drift, b.z)))));
  rough = mix(0.92, 0.5, stone);
}`,tx=`
// Forest floor: dark humus under scattered fallen leaves in autumn reds and ochres.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float n = pfbm(uv, vec2(7.0), 5, 1.0), fine = pfbm(uv, vec2(60.0), 3, 2.0);
  h = 0.3 * n + 0.1 * fine;
  col = mix(srgb(0.16, 0.12, 0.08), srgb(0.26, 0.2, 0.13), n) * (0.75 + 0.5 * fine);
  rough = 0.95;
  for (int k = 0; k < 3; k++) {
    vec4 c = pcell(uv, vec2(13.0 + 6.0 * float(k)), 3.0 + float(k) * 5.0);
    float ang = c.z * 6.283;
    vec2 d = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * c.xy;
    float leaf = 1.0 - smoothstep(0.2, 0.24, length(vec2(d.x, d.y * 2.3)) + 2.2 * d.x * d.x);
    leaf *= step(0.42, c.w);
    float vein = 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.02, abs(d.y)));
    vec3 lc = c.z < 0.3 ? srgb(0.62, 0.3, 0.1) : c.z < 0.55 ? srgb(0.5, 0.13, 0.09) : c.z < 0.8 ? srgb(0.6, 0.48, 0.16) : srgb(0.32, 0.21, 0.12);
    lc *= (0.7 + 0.6 * c.w) * vein;
    col = mix(col, lc, leaf);
    h = mix(h, 0.5 + 0.15 * float(k) + 0.1 * (1.0 - length(d) * 4.0), leaf);
    rough = mix(rough, 0.7, leaf);
  }
}`,ix=`
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float drift = pfbm(uv, vec2(4.0), 5, 1.0), fine = pfbm(uv, vec2(70.0), 3, 2.0);
  h = 0.75 * drift + 0.25 * fine;
  col = mix(srgb(0.86, 0.9, 0.96), srgb(0.97, 0.98, 1.0), drift);
  rough = 0.55 + 0.25 * fine;
}`,nx=`
${vf}

// Cliff face for a tile of well over a hundred metres: tall pillars between vertical joints,
// cut by bedding planes into stepped blocks that each break along their own plane.
// u runs along the face, v is up.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float wa = pfbm(uv, vec2(3.0), 3, 1.0) - 0.5, wb = pfbm(uv, vec2(3.0), 3, 2.0) - 0.5;
  vec2 q = uv + vec2(wb * 0.035, wa * 0.05);
  vec2 r1, r2, r3, r4;
  vec4 b1 = blocks(q, vec2(6.0, 2.0), 3.0, r1);
  vec4 b2 = blocks(q + vec2(0.0, b1.y * 0.41), vec2(11.0, 5.0), 5.0, r2);
  vec4 b3 = blocks(q + vec2(b2.y * 0.3, b1.y * 0.17), vec2(26.0, 13.0), 7.0, r3);
  vec4 b4 = blocks(q + vec2(b3.y * 0.2, b2.z * 0.3), vec2(57.0, 37.0), 11.0, r4);
  float flute = pridge(uv + vec2(0.0, wa * 0.1), vec2(34.0, 3.0), 3, 9.0);
  float grain = pfbm(uv, vec2(64.0), 4, 13.0);
  float beds = pfbm(q, vec2(2.0, 30.0), 3, 15.0);
  // Joints are only open in places, so blocks merge into larger slabs of irregular size.
  float open2 = smoothstep(0.34, 0.58, pfbm(q, vec2(4.0, 3.0), 2, 23.0));
  float open3 = smoothstep(0.46, 0.7, pfbm(q, vec2(8.0, 6.0), 2, 29.0));
  float j1 = smoothstep(0.0, 0.07, b1.x);
  float j2 = mix(1.0, smoothstep(0.0, 0.08, b2.x), open2);
  float j3 = mix(1.0, smoothstep(0.0, 0.11, b3.x), open3);
  float t1 = 0.5 + (b1.y - 0.5) * 0.8 + r1.x * (b1.z - 0.5) * 0.9;
  float t2 = 0.5 + mix(0.0, (b2.y - 0.5) * 0.7 + dot(r2, vec2(b2.z - 0.5, b2.w - 0.5)) * 1.2, open2);
  float t3 = 0.5 + (b3.y - 0.5) * 0.4 + dot(r3, vec2(b3.z - 0.5, b3.w - 0.5)) * 1.6;
  float t4 = 0.5 + dot(r4, vec2(b4.z - 0.5, b4.w - 0.5)) * 1.7;
  h = saturate(0.26 * t1 * j1 + 0.22 * t2 * j2 + 0.22 * t3 * j3 + 0.1 * t4 + 0.1 * flute + 0.05 * grain + 0.03 * beds);
  vec3 cream = srgb(0.74, 0.7, 0.62), grey = srgb(0.56, 0.56, 0.55), warm = srgb(0.68, 0.56, 0.43), dark = srgb(0.3, 0.28, 0.27), pale = srgb(0.8, 0.78, 0.72);
  col = mix(grey, cream, smoothstep(0.2, 0.8, 0.5 * b2.w + 0.3 * b1.w + 0.2 * b3.w));
  col = mix(col, warm, smoothstep(0.52, 0.82, pfbm(q, vec2(3.0, 5.0), 3, 17.0)) * 0.5);
  col = mix(col, pale, smoothstep(0.6, 0.85, pfbm(q, vec2(5.0, 9.0), 3, 31.0)) * 0.35);
  col *= 0.94 + 0.14 * (beds - 0.5);
  col *= 0.9 + 0.2 * b4.y;
  col *= mix(0.7, 1.0, j1) * mix(0.78, 1.0, j2) * mix(0.86, 1.0, j3);
  col *= 0.84 + 0.28 * smoothstep(0.15, 0.8, h);
  float streak = pfbm(uv + vec2(0.0, wa * 0.06), vec2(42.0, 2.0), 3, 19.0);
  col = mix(col, dark, smoothstep(0.58, 0.84, streak) * 0.42);
  col *= 0.87 + 0.26 * grain;
  rough = 0.9;
}`,sx=`
// Meadow seen from tens of metres away: soft swathes laid over by the wind, broad patches of
// tone and a dusting of wildflowers. Nothing in it should read as a lump.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float big = pfbm(uv, vec2(3.0), 5, 1.0), mid = pfbm(uv, vec2(9.0), 4, 2.0), fine = pfbm(uv, vec2(48.0), 4, 3.0);
  float swathe = pfbm(uv + 0.05 * big, vec2(7.0, 26.0), 3, 5.0);
  float tips = pfbm(uv, vec2(120.0, 60.0), 3, 7.0);
  h = 0.4 * swathe + 0.3 * fine + 0.2 * mid + 0.1 * tips;
  vec3 deep = srgb(0.17, 0.31, 0.08), lush = srgb(0.36, 0.52, 0.15), dry = srgb(0.56, 0.54, 0.26);
  col = mix(deep, lush, smoothstep(0.3, 0.7, big * 0.5 + mid * 0.5));
  col = mix(col, dry, smoothstep(0.6, 0.8, pfbm(uv, vec2(5.0), 4, 6.0)) * 0.45);
  col *= 0.84 + 0.2 * swathe + 0.12 * tips;
  vec4 fl = pworley(uv, vec2(120.0), 9.0);
  float patchy = smoothstep(0.52, 0.7, pfbm(uv, vec2(4.0), 3, 8.0));
  float speck = (1.0 - smoothstep(0.1, 0.22, fl.x)) * step(0.45, fl.z) * patchy;
  vec3 fc = fl.w < 0.3 ? srgb(0.95, 0.93, 0.88) : fl.w < 0.55 ? srgb(0.78, 0.5, 0.86) : fl.w < 0.8 ? srgb(0.96, 0.6, 0.72) : srgb(0.98, 0.84, 0.3);
  col = mix(col, fc, speck * 0.8);
  rough = 0.86;
}`,ks=[{name:"grass",code:Jv,bump:2},{name:"soil",code:jv,bump:7},{name:"rock",code:Kv,bump:24,aoStrength:.4},{name:"moss",code:Qv,bump:6},{name:"pebble",code:ex,bump:9},{name:"litter",code:tx,bump:5},{name:"snow",code:ix,bump:3},{name:"rockFar",code:nx,bump:22,aoRadius:4,aoStrength:.33},{name:"meadowFar",code:sx,bump:2.2}];var qa=`
// 0 = lush, 1 = dry and golden. Broad drift across the mesa with patches a few strides wide.
float meadowFamily(vec4 n1, vec4 n2, float patchNoise) { return clamp(0.5 + (n1.a - 0.5) * 1.5 + (n2.a - 0.5) * 1.2 + (patchNoise - 0.5) * 1.3, 0.0, 1.0); }
// Low, dark, blue-green patches (clover and moss) scattered through the taller grass.
float meadowClover(float patchNoise) { return smoothstep(0.6, 0.7, patchNoise); }
// Light and dark through the sward: deeper, bluer green in the hollows of the pattern and
// paler, yellower growth between, whatever the family. a: metre-scale noise, b: ten-metre scale.
vec3 meadowShade(float a, float b) {
  return mix(vec3(0.7, 0.84, 0.8), vec3(1.32, 1.2, 0.86), smoothstep(0.34, 0.66, a * 0.55 + b * 0.45));
}
// Colour of a blade tip. r is a per-blade random pair; pass 0.5 for the average.
vec3 meadowTip(float fam, vec2 r) {
  vec3 lush = vec3(0.07, 0.19, 0.028), olive = vec3(0.15, 0.2, 0.045), gold = vec3(0.3, 0.26, 0.075);
  vec3 c = mix(lush, olive, smoothstep(0.3, 0.56, fam + (r.x - 0.5) * 0.34));
  return mix(c, gold, smoothstep(0.6, 0.86, fam + (r.y - 0.5) * 0.4) * 0.8);
}
`;function Ct(n){let e=n>>>0;return function(){e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}function ts(n,e,t=0){let i=Math.imul(n|0,374761393)^Math.imul(e|0,668265263)^Math.imul(t|0,2147483647);return i=Math.imul(i^i>>>13,1274126177),i^=i>>>16,(i>>>0)/4294967296}var xf=n=>n*n*n*(n*(n*6-15)+10);function Xa(n,e,t){let i=ts(n,e,t)*6.283185307;return[Math.cos(i),Math.sin(i)]}function _f(n,e,t=0){let i=Math.floor(n),s=Math.floor(e),r=n-i,o=e-s,a=Xa(i,s,t),l=Xa(i+1,s,t),c=Xa(i,s+1,t),h=Xa(i+1,s+1,t),u=a[0]*r+a[1]*o,f=l[0]*(r-1)+l[1]*o,d=c[0]*r+c[1]*(o-1),p=h[0]*(r-1)+h[1]*(o-1),v=xf(r),m=xf(o);return 1.41*(u+v*(f-u)+m*(d-u)+v*m*(u-f-d+p))}function ki(n,e,t=5,i=0,s=2.03,r=.5){let o=.5,a=0,l=0;for(let c=0;c<t;c++)a+=o*_f(n,e,i+c*17),l+=o,n=n*s+13.7,e=e*s-7.3,o*=r;return a/l}var yf=n=>n<0?0:n>1?1:n,Gs=(n,e,t)=>n+(e-n)*t;function xi(n,e,t){let i=yf((t-n)/(e-n));return i*i*(3-2*i)}var ji={seed:20261112,coreSize:2048,coreRes:2048,regionSize:16384,regionRes:2048,waterLevel:0,heightMin:-64,heightMax:3136,sun:{azimuthDeg:33,elevationDeg:12}},Bc=[{id:"dawn",x:-650,z:-70,r:150,h:208,ax:1.25,rot:.25,seed:11},{id:"crown",x:-960,z:-110,r:290,h:268,ax:1,rot:0,seed:12},{id:"petal",x:-335,z:-410,r:185,h:176,ax:1.2,rot:-.3,seed:13},{id:"cantor",x:95,z:-525,r:235,h:150,ax:1.3,rot:.1,seed:14},{id:"east",x:575,z:-440,r:195,h:128,ax:1.1,rot:.5,seed:15},{id:"south1",x:-390,z:430,r:225,h:192,ax:1.25,rot:.2,seed:16},{id:"aurel",x:115,z:545,r:265,h:162,ax:1.35,rot:-.15,seed:17},{id:"south3",x:640,z:440,r:205,h:136,ax:1.1,rot:.4,seed:18},{id:"choir",x:150,z:-15,r:92,h:84,ax:1.15,rot:.6,seed:19},{id:"pin1",x:-180,z:60,r:26,h:96,ax:1,rot:0,seed:21,pinnacle:!0},{id:"pin2",x:-95,z:-120,r:19,h:64,ax:1,rot:0,seed:22,pinnacle:!0},{id:"pin3",x:380,z:95,r:32,h:118,ax:1.2,rot:1,seed:23,pinnacle:!0},{id:"pin4",x:455,z:-70,r:17,h:58,ax:1,rot:0,seed:24,pinnacle:!0},{id:"pin5",x:-330,z:-60,r:22,h:74,ax:1,rot:0,seed:25,pinnacle:!0},{id:"pin6",x:720,z:30,r:36,h:102,ax:1.3,rot:2,seed:26,pinnacle:!0},{id:"pin7",x:15,z:170,r:15,h:46,ax:1,rot:0,seed:27,pinnacle:!0},{id:"elder",x:2750,z:1480,r:430,h:236,ax:1.2,rot:.3,seed:31}],dn=[{id:"petalPool",x:-300,z:-330,r:34,level:173.2,depth:3,out:[.35,.94]},{id:"cantorPool",x:60,z:-400,r:46,level:147,depth:3.5,out:[.1,.99]},{id:"eastPool",x:560,z:-330,r:38,level:125.2,depth:3,out:[-.2,.98]},{id:"aurelPool",x:80,z:400,r:52,level:159,depth:3.5,out:[.15,-.99]},{id:"south1Pool",x:-330,z:320,r:40,level:189,depth:3,out:[.3,-.95]},{id:"south3Pool",x:600,z:330,r:36,level:133.2,depth:3,out:[-.25,-.97]},{id:"crownPool",x:-865,z:65,r:44,level:264.5,depth:3.5,out:[.75,.66]}];function Un(n){return 150*Math.sin(n/2600+.2)+50*Math.sin(n/1100+2)-75}function rx(n){let e=xi(-1500,-820,n),t=xi(2200,6200,n);return 46+224*e+2100*t*t}function ox(n,e){let t=Un(n),i=t-e,s=e-t,r=xi(1700,5200,i),o=xi(2600,6800,s)*.5,a=xi(-1500,-5200,n)*.9,l=1-.88*xi(1200,5200,n);return Math.max(Math.max(r,o)*l,a*.85)}function Mf(){let n=Bc.map(s=>({...s})),e=Ct(ji.seed),t=540,i=7700;for(let s=-i;s<i;s+=t)for(let r=-i;r<i;r+=t){let o=e(),a=e(),l=e(),c=e(),h=e(),u=e(),f=e(),d=r+(.15+.7*o)*t,p=s+(.15+.7*a)*t;if(Math.abs(d)<1150&&Math.abs(p)<1050)continue;let v=xi(3e3,6500,d);if(l<.22+.6*v||ox(d,p)>.42)continue;let m=Gs(130,255,c)*(1-.3*v),g=Math.abs(p-Un(d));if(g<rx(d)+m*.85)continue;let x=!1;for(let S of n)if(Math.hypot(S.x-d,S.z-p)<(S.r+m)*.82){x=!0;break}if(x)continue;let M=xi(300,2600,g),y=Gs(Gs(105,180,h),Gs(150,330,h),M)*(1-.45*v);n.push({id:`m${n.length}`,x:d,z:p,r:m,h:y,ax:Gs(.8,1.45,u),rot:f*3.14,seed:100+n.length})}return n}async function Sf(n,e){let t=await fetch(n);if(!t.ok)throw new Error(`${n} answered ${t.status}`);let i=t.body.pipeThrough(new DecompressionStream("gzip")),s=await new Response(i).arrayBuffer(),r=new Uint16Array(s),o=new Float32Array(r.length),a=(e.max-e.min)/65535;for(let l=0;l<r.length;l++)o[l]=e.min+r[l]*a;return o}function bf(n,e){let t=new Kn(n,e,e,vi,Pt);return t.minFilter=$e,t.magFilter=$e,t.generateMipmaps=!1,t.wrapS=t.wrapT=pi,t.needsUpdate=!0,t}var ax=`
uniform sampler2D uH;
uniform float uTexel;   // metres per texel
uniform float uRes;
void main() {
  float e = 1.0 / uRes;
  float hl = textureLod(uH, vUv - vec2(e, 0.0), 0.0).r, hr = textureLod(uH, vUv + vec2(e, 0.0), 0.0).r;
  float hd = textureLod(uH, vUv - vec2(0.0, e), 0.0).r, hu = textureLod(uH, vUv + vec2(0.0, e), 0.0).r;
  float hc = textureLod(uH, vUv, 0.0).r;
  vec3 n = normalize(vec3(hl - hr, 2.0 * uTexel, hd - hu));
  // Curvature: positive in creases, negative on ridges.
  float curv = (hl + hr + hd + hu - 4.0 * hc) / uTexel;
  // Cliff mask baked here so that its mips average the mask, not the normals.
  float cliff = smoothstep(0.26, 0.5, 1.0 - n.y);
  outColor = vec4(n.xz * 0.5 + 0.5, clamp(curv * 0.25 + 0.5, 0.0, 1.0), cliff);
}`,lx=`
uniform sampler2D uH;
uniform float uSize;
uniform float uRadius;
void main() {
  float h0 = textureLod(uH, vUv, 0.0).r;
  float vis = 0.0;
  for (int d = 0; d < 8; d++) {
    float a = (float(d) + 0.5) * 0.7853982;
    vec2 dir = vec2(cos(a), sin(a));
    float maxTan = 0.0;
    for (int i = 1; i <= 10; i++) {
      float t = uRadius * float(i * i) / 100.0;
      float h = textureLod(uH, vUv + dir * t / uSize, 0.0).r;
      maxTan = max(maxTan, (h - h0) / t);
    }
    vis += 1.0 - maxTan / sqrt(1.0 + maxTan * maxTan);
  }
  outColor = vec4(vis / 8.0);
}`,cx=`
uniform sampler2D uH;        // the map being baked
uniform sampler2D uHFar;     // region map, used once the ray leaves this map
uniform float uSize;
uniform float uFarSize;
uniform float uTexel;
uniform vec3 uSunDir;
uniform int uSteps;
float heightAt(vec2 xz) {
  vec2 uv = xz / uSize + 0.5;
  if (uv.x > 0.001 && uv.x < 0.999 && uv.y > 0.001 && uv.y < 0.999) return textureLod(uH, uv, 0.0).r;
  return textureLod(uHFar, xz / uFarSize + 0.5, 0.0).r;
}
void main() {
  vec2 xz = (vUv - 0.5) * uSize;
  float h0 = textureLod(uH, vUv, 0.0).r;
  vec2 dir = normalize(uSunDir.xz);
  float tanEl = uSunDir.y / length(uSunDir.xz);
  float best = 0.0, bestT = 0.0, t = uTexel;
  for (int i = 0; i < uSteps; i++) {
    float h = heightAt(xz + dir * t) - t * tanEl - h0;
    if (h > best) { best = h; bestT = t; }
    t += max(uTexel, t * 0.035);
    if (t > 14000.0) break;
  }
  outColor = vec4(best, bestT, 0.0, 1.0);
}`,hx=`
${Wa}
void main() {
  outColor = vec4(pfbm(vUv, vec2(4.0), 6, 1.0), pfbm(vUv, vec2(4.0), 6, 7.0), pfbm(vUv, vec2(6.0), 5, 13.0), pfbm(vUv, vec2(3.0), 6, 23.0));
}`,ux=`
uniform vec4 uSeg[96];
uniform float uRad[96];      // 0: a worn path; above 0: paved ground cleared to this radius
uniform int uCount;
uniform float uSize;
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float d = 1e6, clear = 0.0, cut = 0.0;
  for (int i = 0; i < 96; i++) {
    if (i >= uCount) break;
    vec2 a = uSeg[i].xy, b = uSeg[i].zw, ab = b - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
    float ds = length(p - a - ab * t), r = uRad[i];
    // The cut stays well inside the paving so a coarse texel can never open a gap beside it.
    if (r > 0.0) { clear = max(clear, 1.0 - smoothstep(r - 0.7, r, ds)); cut = max(cut, 1.0 - smoothstep(r - 2.4, r - 1.4, ds)); } else d = min(d, ds);
  }
  // Ragged edges: the width wanders a little along the way.
  float w = 1.5 + 1.3 * vn(p * 0.21) + 0.6 * vn(p * 0.9);
  outColor = vec4(max(1.0 - smoothstep(w, w + 2.6, d), clear), cut, 0.0, 1.0);
}`,yt=`
uniform sampler2D uHCore;
uniform sampler2D uHRegion;
uniform sampler2D uSCore;
uniform sampler2D uSRegion;
const float CORE_SIZE = ${ji.coreSize.toFixed(1)};
const float REGION_SIZE = ${ji.regionSize.toFixed(1)};
float coreWeight(vec2 xz) {
  vec2 e = abs(xz) / (CORE_SIZE * 0.5);
  return 1.0 - smoothstep(0.9, 0.985, max(e.x, e.y));
}
float terrainHeight(vec2 xz) {
  float h = textureLod(uHRegion, xz / REGION_SIZE + 0.5, 0.0).r;
  float w = coreWeight(xz);
  if (w > 0.0) h = mix(h, textureLod(uHCore, xz / CORE_SIZE + 0.5, 0.0).r, w);
  return h;
}
// Sun visibility from the baked terrain shadow maps for a point at any height.
float terrainSunVis(vec3 p) {
  float w = coreWeight(p.xz);
  vec2 s = textureLod(uSRegion, p.xz / REGION_SIZE + 0.5, 0.0).rg;
  float g = textureLod(uHRegion, p.xz / REGION_SIZE + 0.5, 0.0).r;
  if (w > 0.0) {
    s = mix(s, textureLod(uSCore, p.xz / CORE_SIZE + 0.5, 0.0).rg, w);
    g = mix(g, textureLod(uHCore, p.xz / CORE_SIZE + 0.5, 0.0).r, w);
  }
  float pen = 0.35 + s.g * 0.012;        // penumbra widens with distance to the occluder
  return smoothstep(-pen, pen, p.y - (g + s.r));
}
`,fx=`
${yt}
in vec4 iNode;
uniform vec3 uLodCam;
uniform float uLodBase;
out vec3 vWorld;
void main() {
  float cell = iNode.z / 8.0;
  vec2 g = position.xy;
  vec2 xz = iNode.xy + g * cell;
  float h = terrainHeight(xz);
  float rEnd = uLodBase * exp2(iNode.w);
  float k = clamp((distance(vec3(xz.x, h, xz.y), uLodCam) - rEnd * 0.82) / (rEnd * 0.16), 0.0, 1.0);
  xz -= fract(g * 0.5) * 2.0 * cell * k;
  // Point-sampled heights keep cliff edges crisp at every level of detail.
  h = terrainHeight(xz);
  vWorld = vec3(xz.x, h, xz.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`,dx=ks.map((n,e)=>`#define L_${n.name.toUpperCase()} ${e.toFixed(1)}`).join(`
`),px=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
uniform sampler2D uNCore;
uniform sampler2D uNRegion;
uniform sampler2DArray uAO;      // layer 0: core, layer 1: region (one sampler keeps us inside the unit limit)
uniform sampler2DArray uTA;
uniform sampler2DArray uTB;
${dx}
uniform sampler2D uNoise;
uniform sampler2D uPathTex;
uniform float uFrame;
in vec3 vWorld;
${qa}

void layerAt(float layer, vec2 p, vec2 dpx, vec2 dpy, float s, out vec4 A, out vec4 B) {
  A = textureGrad(uTA, vec3(p / s, layer), dpx / s, dpy / s);
  B = textureGrad(uTB, vec3(p / s, layer), dpx / s, dpy / s);
}
// Cliff rock. The far layer carries the pillars, joints and blocks at every range; the close
// layer adds fracture detail on top, and past a kilometre a coarser copy keeps the faces
// alive. p is the position on the projection plane in metres, sunP the sun direction in that
// plane and sunN its part along the outward normal, used to let the relief shadow itself.
const float ROCK_TILE = 130.0;
const float ROCK_DEPTH = 5.6;
void rockSample(vec2 p, float dist, vec2 sunP, float sunN, out vec4 A, out vec4 B, out vec2 nrm, out float shade) {
  vec2 dpx = dFdx(p), dpy = dFdy(p);
  float near = 1.0 - smoothstep(60.0, 220.0, dist), far = smoothstep(700.0, 1600.0, dist);
  vec4 a, b;
  layerAt(L_ROCKFAR, p, dpx, dpy, ROCK_TILE, A, B);
  float h0 = A.a;
  nrm = B.rg * 2.0 - 1.0;
  if (far > 0.0) {
    layerAt(L_ROCKFAR, p + 211.0, dpx, dpy, 620.0, a, b);
    A = mix(A, a, far); B.ba = mix(B.ba, b.ba, far); nrm = mix(nrm, b.rg * 2.0 - 1.0, far);
  }
  if (near > 0.0) {
    layerAt(L_ROCK, p, dpx, dpy, 9.0, a, b);
    A.rgb *= mix(vec3(1.0), a.rgb * 2.0, near);
    A.a = mix(A.a, A.a * 0.8 + a.a * 0.2, near);
    B.b = mix(B.b, b.b, near * 0.5); B.a *= mix(1.0, b.a, near);
    nrm += (b.rg * 2.0 - 1.0) * near * 0.85;
  }
  shade = 1.0;
  if (sunN > 0.0 && far < 1.0) {
    float lp = max(length(sunP), 1e-3);
    vec2 dir = sunP / lp;
    float rise = sunN / lp;                                   // climb per metre along the face
    float reach = min(ROCK_DEPTH * (1.02 - h0) / max(rise, 0.04), 22.0);
    float lod = max(0.5 * log2(max(dot(dpx, dpx), dot(dpy, dpy))) + log2(1024.0 / ROCK_TILE), 0.0);
    float jit = fract(ign(gl_FragCoord.xy) + uFrame * 0.618);
    float occ = 0.0;
    for (int i = 0; i < 6; i++) {
      float s = reach * (float(i) + jit) / 6.0;
      float hi = textureLod(uTA, vec3((p + dir * s) / ROCK_TILE, L_ROCKFAR), lod).a;
      occ = max(occ, ((hi - h0) * ROCK_DEPTH - s * rise) / (0.2 + 0.1 * s));
    }
    shade = 1.0 - saturate(occ) * (1.0 - far);
  }
}
void main() {
  vec2 xz = vWorld.xz;
  float dist = distance(vWorld, cameraPosition);
  vec3 V = (cameraPosition - vWorld) / dist;
  float cw = coreWeight(xz);
  // Under paved courts the ground is cut away, so no bump of turf shows through the stone.
  if (cw > 0.0 && textureLod(uPathTex, xz / CORE_SIZE + 0.5, 0.0).g > 0.5) discard;
  vec4 nm = texture(uNRegion, xz / REGION_SIZE + 0.5);
  float aoM = texture(uAO, vec3(xz / REGION_SIZE + 0.5, 1.0)).r;
  if (cw > 0.0) {
    nm = mix(nm, texture(uNCore, xz / CORE_SIZE + 0.5), cw);
    aoM *= mix(1.0, texture(uAO, vec3(xz / CORE_SIZE + 0.5, 0.0)).r, cw);
  }
  vec2 nd = nm.rg * 2.0 - 1.0;
  vec3 N = normalize(vec3(nd.x, sqrt(max(1.0 - dot(nd, nd), 0.0)), nd.y));
  // The baked normal has one texel per metre of ground, which smears a rim down the steep
  // face below it. Where the real face is much steeper than the map claims, trust the face.
  vec3 Ng = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (Ng.y < 0.0) Ng = -Ng;
  float steeper = smoothstep(0.1, 0.34, N.y - Ng.y);
  N = normalize(mix(N, Ng, steeper));
  nm.a = mix(nm.a, 1.0, steeper * smoothstep(0.26, 0.5, 1.0 - Ng.y));
  float curv = nm.b * 2.0 - 1.0;
  float h = vWorld.y;

  vec4 n1 = texture(uNoise, xz / 410.0);
  vec4 n2 = texture(uNoise, xz / 57.0 + 0.31);
  // Outside the core the height map has one texel every eight metres, and its slopes come
  // out smooth as clay. Break them into ribs and gullies with a few taps of noise, most on
  // steep ground, so the far ranges catch the light like weathered rock.
  float farK = (1.0 - cw) * smoothstep(500.0, 1400.0, dist);
  if (farK > 0.0) {
    float lodF = clamp(log2(dist / 600.0), 0.0, 4.0), e = 14.0;
    #define FAR_H(p) (textureLod(uNoise, (p) / 700.0, 0.0).r + 0.4 * textureLod(uNoise, (p) / 190.0 + 0.3, lodF).g)
    float f0 = FAR_H(xz), fx = FAR_H(xz + vec2(e, 0.0)), fz = FAR_H(xz + vec2(0.0, e));
    vec2 fg = vec2(fx - f0, fz - f0) * (150.0 / e);
    N = normalize(N + vec3(-fg.x, 0.0, -fg.y) * farK * (0.35 + 0.65 * smoothstep(0.02, 0.3, 1.0 - N.y)));
  }

  // --- layer weights ---
  float cliff = smoothstep(0.3, 0.7, nm.a + (n2.r - 0.5) * 0.35);
  float shore = (1.0 - smoothstep(0.5, 2.6, h + n2.g * 1.6)) * (1.0 - cliff);
  float snow = smoothstep(1000.0, 1450.0, h + n1.r * 520.0) * (1.0 - 0.75 * cliff);
  float ledge = smoothstep(0.5, 0.85, N.y + (n2.b - 0.5) * 0.3);
  float moss = cliff * ledge * smoothstep(0.35, 0.6, n1.g + n2.a * 0.3);
  float rock = cliff * (1.0 - moss);
  float flat_ = (1.0 - cliff) * (1.0 - shore);
  float soil = flat_ * saturate(smoothstep(0.1, 0.26, 1.0 - N.y) + smoothstep(0.25, 0.7, curv) * 0.7 + smoothstep(0.66, 0.8, n2.r) * 0.5);
  // Worn routes between the sites: packed earth and gravel instead of turf.
  float path = cw > 0.0 ? texture(uPathTex, xz / CORE_SIZE + 0.5).r * cw * (1.0 - cliff) : 0.0;
  soil = max(soil, path * flat_ * 0.75);
  float gravel = path * flat_ * 0.6 * smoothstep(0.35, 0.7, n2.g);
  soil -= min(soil, gravel);
  float grass = flat_ - soil - gravel;
  float lowland = 1.0 - smoothstep(26.0, 60.0, h);             // shaded forest floor in the lowlands
  float litter = grass * smoothstep(0.5, 0.7, n1.b) * lowland * 0.8;
  grass -= litter;

  vec2 dpx = dFdx(xz), dpy = dFdy(xz);
  vec4 A = vec4(0.0), B = vec4(0.0), a, b;
  float ws = 0.0, w;
  vec3 Nd = vec3(0.0);
#define TOP(layer, weight, s0) if (weight > 0.004) { layerAt(layer, xz, dpx, dpy, s0, a, b); w = weight * (0.3 + a.a); A += a * w; B += b * w; ws += w; vec2 t = b.rg * 2.0 - 1.0; Nd += w * vec3(t.x, 0.0, t.y); }
  // Grass hands over to the far meadow layer so the ground never goes flat with distance.
  float gFar = smoothstep(18.0, 70.0, dist);
  TOP(L_GRASS, grass * (1.0 - gFar), 2.6)
  TOP(L_MEADOWFAR, grass * gFar, 46.0)
  TOP(L_SOIL, soil, 3.2)
  TOP(L_PEBBLE, shore + gravel, 2.2)
  TOP(L_MOSS, moss, 3.4)
  TOP(L_LITTER, litter, 2.8)
  TOP(L_SNOW, snow * (1.0 - cliff), 6.0)
  float relief = 1.0;
  if (rock > 0.004) {
    // Triplanar on the two side planes so joints stay upright on every face.
    vec2 bw = pow(abs(N.xz) + 1e-4, vec2(6.0));
    bw /= bw.x + bw.y;
    vec3 pos = vWorld + vec3(n1.a * 9.0, 0.0, n1.r * 9.0);    // keep the tiling from lining up
    vec2 t; float sh, rs = 0.0, rw = 0.0;
    if (bw.x > 0.03) {
      rockSample(pos.zy, dist, uSunDir.zy, uSunDir.x * sign(N.x), a, b, t, sh);
      w = rock * bw.x * (0.3 + a.a); A += a * w; B += b * w; ws += w;
      Nd += w * 1.5 * vec3(0.0, t.y, t.x); rs += sh * w; rw += w;
    }
    if (bw.y > 0.03) {
      rockSample(pos.xy, dist, uSunDir.xy, uSunDir.z * sign(N.z), a, b, t, sh);
      w = rock * bw.y * (0.3 + a.a); A += a * w; B += b * w; ws += w;
      Nd += w * 1.5 * vec3(t.x, t.y, 0.0); rs += sh * w; rw += w;
    }
    relief = mix(1.0, rs / max(rw, 1e-4), saturate(rw / max(ws, 1e-4)));
  }
  A /= max(ws, 1e-4); B /= max(ws, 1e-4); Nd /= max(ws, 1e-4);
  vec3 Ns = normalize(N + Nd * 0.9);

  vec3 alb = A.rgb;
  // Large-scale colour drift so no two meadows or cliff faces look the same.
  alb *= mix(vec3(0.82, 0.9, 0.8), vec3(1.16, 1.08, 0.94), n1.r) * (0.86 + 0.28 * n2.a);
  // Under the blades the ground wears the meadow's own colours, a little darker, so what
  // shows between them reads as depth in the grass. Clover patches are darker and bluer.
  vec4 pn = texture(uNoise, xz / 13.0 + 0.7);
  float fam = meadowFamily(n1, n2, pn.r);
  float clover = meadowClover(pn.g);
  vec3 meadow = meadowTip(fam, vec2(0.5)) * mix(vec3(0.82, 0.9, 0.8), vec3(1.16, 1.08, 0.94), n1.r);
  meadow = mix(meadow, meadow * vec3(0.62, 0.92, 0.78), clover) * meadowShade(pn.b, n2.g);
  alb = mix(alb, meadow * (0.34 + 3.4 * dot(A.rgb, vec3(0.3, 0.6, 0.1))), grass * 0.9);
  // Away from the valley the green is alpine: paler and browner with height, with dark woods
  // on the middle slopes.
  float outer = 1.0 - cw, lumA = dot(A.rgb, vec3(0.3, 0.6, 0.1));
  alb = mix(alb, vec3(0.2, 0.18, 0.095) * (0.6 + 2.0 * lumA), outer * smoothstep(250.0, 900.0, h) * grass * 0.6);
  float woods = outer * grass * smoothstep(0.5, 0.62, n2.b + (n1.g - 0.5) * 0.4) * smoothstep(60.0, 250.0, h) * (1.0 - smoothstep(800.0, 1200.0, h));
  alb = mix(alb, vec3(0.028, 0.05, 0.024) * (0.7 + 1.5 * lumA), woods * 0.8);
  // The worn routes are pale, sandy earth: a warm line through the green that leads the eye.
  alb = mix(alb, vec3(0.44, 0.34, 0.215) * (0.55 + 1.9 * dot(A.rgb, vec3(0.3, 0.6, 0.1))), path * flat_ * 0.62);
  // Petals blown onto the bare earth of the paths.
  if (dist < 30.0 && path > 0.05) {
    vec2 pc = xz * 5.5, pid = floor(pc), pf = fract(pc) - 0.5;
    vec3 ph = hash32(pid);
    float pdrift = smoothstep(0.5, 0.72, textureLod(uNoise, xz / 37.0, 0.0).b) * 0.6 + 0.04;
    float pa = ph.z * 6.2832;
    vec2 pq = mat2(cos(pa), -sin(pa), sin(pa), cos(pa)) * (pf - (ph.xy - 0.5) * 0.6);
    pq.x *= 1.75;
    float petal = (1.0 - smoothstep(0.1, 0.13, length(pq))) * step(hash12(pid + 7.3), pdrift) * (1.0 - smoothstep(20.0, 30.0, dist)) * path;
    alb = mix(alb, mix(vec3(0.86, 0.5, 0.58), vec3(0.93, 0.8, 0.82), ph.x), petal * 0.9);
  }
  // Past the reach of the drawn blades and flowers the ground has to be the whole meadow:
  // the drifts of lupin, poppy, daisy and buttercup show as a broken wash of their colour.
  float farMeadow = grass * gFar;
  float drift = smoothstep(0.5, 0.68, texture(uNoise, xz / 73.0 + 0.6).b);
  float famF = fract(texture(uNoise, xz / 131.0 + 0.2).g * 3.7);
  vec3 fcol = famF < 0.34 ? vec3(0.4, 0.29, 0.72) : famF < 0.6 ? vec3(0.78, 0.2, 0.2) : famF < 0.82 ? vec3(0.86, 0.86, 0.8) : vec3(0.92, 0.68, 0.14);
  float speck = smoothstep(0.42, 0.7, texture(uNoise, xz / 5.3 + 0.13).r);
  alb = mix(alb, fcol * 0.55, drift * speck * 0.34 * farMeadow);
  // Rain streaks and damp at the foot of the cliffs.
  alb *= 1.0 - rock * 0.3 * smoothstep(0.5, 0.75, texture(uNoise, vec2(dot(xz, vec2(0.021, 0.017)), h * 0.0016)).g);
  float wet = 1.0 - smoothstep(-0.1, 0.9, h);
  alb *= mix(1.0, 0.55, wet);
  float rough = mix(B.b, 0.28, wet);
  alb = mix(alb, vec3(0.9, 0.93, 0.98), snow * cliff * 0.5);

  float ao = B.a * (0.25 + 0.75 * aoM) * (1.0 - 0.3 * saturate(curv * 1.5));
  // On a steep face one shadow-map texel spans many metres of height, so a shadow lying on
  // the ledge above would smear down the wall. Look the shadow up a texel out from the face.
  float texel = mix(REGION_SIZE / ${ji.regionRes.toFixed(1)}, CORE_SIZE / ${ji.coreRes.toFixed(1)}, cw);
  vec3 out_ = vec3(N.x, 0.0, N.z) * (1.5 * texel * smoothstep(0.3, 0.7, 1.0 - N.y) / max(length(N.xz), 1e-3));
  float vis = sunVisibility(vWorld + N * 0.35 + out_ + uSunDir * 0.25) * relief;
  vec3 col = shadeSurface(alb, rough, 0.0, Ns, V, vis, ao, 0.0);
  // Standing grass catches a low sun on its blades and glows when the sun is behind it;
  // a bare ground plane would do neither. Add what the blades would add where they are no
  // longer drawn, so near and far meadow carry the same light.
  if (farMeadow > 0.0) {
    float back = pow(saturate(dot(-V, uSunDir)), 2.0);
    col += alb * uSunColor * (0.3183 * vis * (0.16 + 0.6 * back) * farMeadow * ao);
  }
  if (cw > 0.0) col += alb * lampLight(vWorld, Ns) * ao;
  gl_FragColor = vec4(col, 1.0);
}`,Ya=class n{static async load(e,t=()=>{}){let i=await(await fetch(new URL("vale-world.json",import.meta.url).href)).json();t("heights",.1);let[s,r]=await Promise.all([Sf(new URL("vale-core_h.bin",import.meta.url).href,i.core),Sf(new URL("vale-region_h.bin",import.meta.url).href,i.region)]);return t("maps",.5),new n(e,s,r,i)}constructor(e,t,i,s){this.pipe=e,this.core=t,this.region=i,this.meta=s,this.coreRes=s.core.res,this.regionRes=s.region.res,this.coreSize=s.core.size,this.regionSize=s.region.size;let r=e.renderer;this.texHCore=bf(t,this.coreRes),this.texHRegion=bf(i,this.regionRes);let o=(c,h,u)=>{let f=h===Qe,d=new ht(c,c,{depthBuffer:!1,type:h,format:u,generateMipmaps:f,minFilter:f?bt:$e,magFilter:$e});return d.texture.anisotropy=f?8:1,d};this.nCore=o(this.coreRes,Qe,It),this.nRegion=o(this.regionRes,Qe,It),this.ao=new cn(this.coreRes,this.coreRes,2,{depthBuffer:!1}),Object.assign(this.ao.texture,{format:vi,type:Qe,generateMipmaps:!0,minFilter:bt,magFilter:$e,anisotropy:8}),this.sCore=o(this.coreRes,ai,fi),this.sRegion=o(this.regionRes,ai,fi);let a=new et({fragment:ax,uniforms:{uH:{value:this.texHCore},uTexel:{value:this.coreSize/this.coreRes},uRes:{value:this.coreRes}}});a.render(r,this.nCore),a.uniforms.uH.value=this.texHRegion,a.uniforms.uTexel.value=this.regionSize/this.regionRes,a.uniforms.uRes.value=this.regionRes,a.render(r,this.nRegion),a.dispose(),this.noise=new ht(256,256,{depthBuffer:!1,generateMipmaps:!0,minFilter:bt,magFilter:$e}),this.noise.texture.wrapS=this.noise.texture.wrapT=si;let l=new et({fragment:hx});l.render(r,this.noise),l.dispose(),this.layers=new Fn(r).bake(ks,1024),this.shadowBake=new et({fragment:cx,uniforms:{uH:{value:null},uHFar:{value:this.texHRegion},uSize:{value:1},uFarSize:{value:this.regionSize},uTexel:{value:1},uSunDir:{value:e.sky.sunDir},uSteps:{value:200}}}),this.aoBake=new et({fragment:lx,uniforms:{uH:{value:null},uSize:{value:1},uRadius:{value:1}}}),this._queue=[],this.queueBakes(),this.uniforms={uHCore:{value:this.texHCore},uHRegion:{value:this.texHRegion},uSCore:{value:this.sCore.texture},uSRegion:{value:this.sRegion.texture}},this.surfaceUniforms={uNCore:{value:this.nCore.texture},uNRegion:{value:this.nRegion.texture},uAO:{value:this.ao.texture},uTA:{value:this.layers.a},uTB:{value:this.layers.b},uNoise:{value:this.noise.texture},uPathTex:{value:null}},this.pathMask=new ht(2048,2048,{depthBuffer:!1,type:Qe,format:fi,generateMipmaps:!0,minFilter:bt,magFilter:$e}),this.surfaceUniforms.uPathTex.value=this.pathMask.texture,e.terrainUniforms=this.uniforms,this._buildPyramid(),this._buildMesh()}bakePaths(e,t=[]){let i=[],s=[];for(let a of t)i.push(new Be(a[0],a[1],a[2],a[3])),s.push(a[4]);for(let a of e)for(let l=0;l<a.length-1&&i.length<96;l++)i.push(new Be(a[l][0],a[l][1],a[l+1][0],a[l+1][1]));let r=i.length;for(;i.length<96;)i.push(new Be);for(;s.length<96;)s.push(0);let o=new et({fragment:ux,uniforms:{uSeg:{value:i},uRad:{value:s},uCount:{value:r},uSize:{value:this.coreSize}}});o.render(this.pipe.renderer,this.pathMask),o.dispose(),this.pipe.renderer.setRenderTarget(null)}queueBakes(){this._queue.length=0;let e=256,t=(o,a)=>{for(let l=0;l<o;l+=e)for(let c=0;c<o;c+=e)this._queue.push(()=>a(c,l,e))},i=this.pipe.renderer,s=(o,a,l,c)=>(h,u,f)=>{let d=this.aoBake.uniforms;d.uH.value=a,d.uSize.value=l,d.uRadius.value=c,this.aoBake.renderRegion(i,this.ao,h,u,f,f,o)},r=(o,a,l,c,h)=>(u,f,d)=>{let p=this.shadowBake.uniforms;p.uH.value=a,p.uSize.value=l,p.uTexel.value=l/c,p.uSteps.value=h,this.shadowBake.renderRegion(i,o,u,f,d,d)};t(this.regionRes,s(1,this.texHRegion,this.regionSize,640)),t(this.coreRes,s(0,this.texHCore,this.coreSize,48)),t(this.regionRes,r(this.sRegion,this.texHRegion,this.regionSize,this.regionRes,150)),t(this.coreRes,r(this.sCore,this.texHCore,this.coreSize,this.coreRes,230)),this._queueTotal=this._queue.length}bakeStep(e=2){for(let t=0;t<e&&this._queue.length;t++)this._queue.shift()();return this._queue.length/this._queueTotal}heightAt(e,t){let i=(c,h,u)=>{let f=(e/u+.5)*h-.5,d=(t/u+.5)*h-.5,p=Math.max(0,Math.min(h-2,Math.floor(f))),v=Math.max(0,Math.min(h-2,Math.floor(d))),m=Math.max(0,Math.min(1,f-p)),g=Math.max(0,Math.min(1,d-v)),x=v*h+p;return(c[x]*(1-m)+c[x+1]*m)*(1-g)+(c[x+h]*(1-m)+c[x+h+1]*m)*g},s=Math.max(Math.abs(e),Math.abs(t))/(this.coreSize*.5),r=s<.9?0:i(this.region,this.regionRes,this.regionSize);if(s>=.985)return r;let o=i(this.core,this.coreRes,this.coreSize);if(s<=.9)return o;let a=(s-.9)/.085,l=1-a*a*(3-2*a);return r+(o-r)*l}_buildPyramid(){let e=this.regionRes,t=e/2,i=new Float32Array(t*t),s=new Float32Array(t*t);for(let r=0;r<t;r++)for(let o=0;o<t;o++){let a=this.region[2*r*e+2*o],l=this.region[2*r*e+2*o+1],c=this.region[(2*r+1)*e+2*o],h=this.region[(2*r+1)*e+2*o+1];i[r*t+o]=Math.min(a,l,c,h),s[r*t+o]=Math.max(a,l,c,h)}for(this.pyr=[{n:t,mn:i,mx:s}];t>1;){let r=t/2,o=new Float32Array(r*r),a=new Float32Array(r*r);for(let l=0;l<r;l++)for(let c=0;c<r;c++){let h=2*l*t+2*c;o[l*r+c]=Math.min(i[h],i[h+1],i[h+t],i[h+t+1]),a[l*r+c]=Math.max(s[h],s[h+1],s[h+t],s[h+t+1])}t=r,i=o,s=a,this.pyr.push({n:t,mn:i,mx:s})}this.levels=this.pyr.length,this.leaf=this.regionSize/this.pyr[0].n}_buildMesh(){let t=[],i=[];for(let o=0;o<=8;o++)for(let a=0;a<=8;a++)t.push(a,o,0);for(let o=0;o<8;o++)for(let a=0;a<8;a++){let l=o*9+a,c=l+1,h=l+8+1,u=h+1;(a+o)%2===0?i.push(l,h,c,c,h,u):i.push(l,h,u,l,u,c)}let s=new Ut;s.setAttribute("position",new Ce(t,3)),s.setIndex(i),this.maxNodes=4096,this.nodeData=new Float32Array(this.maxNodes*4),this.nodeAttr=new lt(this.nodeData,4),this.nodeAttr.setUsage(Ln),s.setAttribute("iNode",this.nodeAttr),s.instanceCount=0;let r=this.pipe.globals;this.lodUniforms={uLodCam:{value:new U},uLodBase:{value:64}},this.material=new Ge({vertexShader:fx,fragmentShader:px,defines:{...this.pipe.depthDefines,SOFT_SHADOWS:1},uniforms:{...this.pipe.lit(),...this.surfaceUniforms,...this.lodUniforms}}),this.mesh=new De(s,this.material),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.geometry=s,this.lodScale=2}select(e){let t=mx.setFromMatrixPosition(e.matrixWorld);wf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),Ef.setFromProjectionMatrix(wf,e.coordinateSystem,e.reversedDepth);let i=64*this.lodScale;this.lodUniforms.uLodCam.value.copy(t),this.lodUniforms.uLodBase.value=i;let s=this.regionSize/2,r=this.leaf,o=this.pyr,a=this.nodeData,l=this.maxNodes,c=0,h=(p,v,m,g)=>{if(c>=l)return;let x=c*4;a[x]=p,a[x+1]=v,a[x+2]=m,a[x+3]=g,c++},u=(p,v,m,g,x,M)=>{let y=Math.max(p-t.x,0,t.x-p-m),S=Math.max(g-t.y,0,t.y-x),w=Math.max(v-t.z,0,t.z-v-m);return y*y+S*S+w*w<=M*M},f=(p,v,m)=>{let g=o[p],x=r*(1<<p),M=-s+v*x,y=-s+m*x,S=g.mn[m*g.n+v]-4,w=g.mx[m*g.n+v]+4;if(!u(M,y,x,S,w,i*(1<<p)))return!1;if(Hc.min.set(M,S,y),Hc.max.set(M+x,w,y+x),!Ef.intersectsBox(Hc))return!0;let _=x/2;if(p===0||!u(M,y,x,S,w,i*(1<<p-1)))h(M,y,_,p),h(M+_,y,_,p),h(M,y+_,_,p),h(M+_,y+_,_,p);else for(let b=0;b<4;b++){let E=2*v+(b&1),R=2*m+(b>>1);f(p-1,E,R)||h(M+(b&1)*_,y+(b>>1)*_,_,p)}return!0},d=this.levels-1;if(!f(d,0,0)){let p=this.regionSize/2;h(-p,-p,p,d),h(0,-p,p,d),h(-p,0,p,d),h(0,0,p,d)}this.geometry.instanceCount=c,this.nodeAttr.clearUpdateRanges(),this.nodeAttr.addUpdateRange(0,c*4),this.nodeAttr.needsUpdate=!0,this.nodeCount=c}},mx=new U,wf=new Ne,Ef=new $i,Hc=new oi;var gx=`
${Ye}
${st}
${fn}
${dt}
${vt}
${Ur}
${Or}
${yt}
${Lt}
uniform sampler2D uDepth;
uniform sampler3D uNoise3;
uniform float uTime;
uniform float uFrame;
uniform float uMaxDist;
uniform vec3 uWindDir;
const int STEPS = 16;

// Extinction at a point: thin high haze plus low mist broken up by drifting noise.
vec2 densities(vec3 p) {
  float haze = uHaze.x * exp(-max(p.y, -200.0) / uHaze.y);
  float mist = uMist.x * exp(-max(p.y - uMist.z, -50.0) / uMist.y);
  if (mist > 1e-6) {
    vec3 q = p * (1.0 / 240.0) + uWindDir * uTime * 0.012;
    float n = textureLod(uNoise3, q, 0.0).r;
    float n2 = textureLod(uNoise3, q * 3.7 + 0.3, 0.0).r;
    mist *= smoothstep(0.25, 0.85, n * 0.75 + n2 * 0.35) * 2.6;
  }
  return vec2(haze, mist);
}

void main() {
  float d = texture(uDepth, vUv).r;
  vec3 vp = viewPosFromDepth(vUv, isSky(d) ? 0.5 : d);
  vec3 rd = normalize(worldFromView(vp) - uCamPos);
  float dist = isSky(d) ? uMaxDist : min(length(vp), uMaxDist);
  float mu = dot(rd, uSunDir);
  float phase = mix(phaseHG(mu, 0.74), phaseHG(mu, 0.2), 0.4);
  vec3 hdir = normalize(vec3(rd.x, 0.05 + max(rd.y, 0.0) * 0.35, rd.z));
  vec3 skyCol = sampleEnv(hdir, 1.0);
  vec3 ambient = shIrradiance(vec3(0.0, 1.0, 0.0));

  float jitter = ign(gl_FragCoord.xy + uFrame * 5.588);
  vec3 L = vec3(0.0);
  float T = 1.0;
  // Quadratic step distribution: fine near the camera, coarse far away.
  float prev = 0.0;
  for (int i = 0; i < STEPS; i++) {
    float f = (float(i) + jitter) / float(STEPS);
    float t1 = dist * f * f + dist * f * 0.08;
    t1 = min(t1, dist);
    float dt = t1 - prev;
    vec3 p = uCamPos + rd * (prev + dt * 0.5);
    prev = t1;
    vec2 dn = densities(p);
    float sigma = dn.x + dn.y;
    if (sigma < 1e-7) continue;
    float vis = terrainSunVis(p) * cloudShadow(p);
    // Buildings and trees: one unfiltered tap of the static map is enough for shafts.
    vec4 sc = uStaticMat * vec4(p, 1.0);
    if (max(abs(sc.x), abs(sc.y)) < 0.995) vis *= shadowTap(uShadowStatic, vec3(sc.xy * 0.5 + 0.5, sc.z + 0.004));
    vec3 S = (uSunColor * phase * vis * 1.7 + skyCol * 0.2 + ambient * 0.22) * dn.x
           + (uSunColor * (0.03 + phase * 0.9) * vis * 1.7 + ambient * 0.85) * dn.y;
    float e = exp(-sigma * dt);
    L += T * S * (1.0 - e) / sigma;
    T *= e;
  }
  outColor = vec4(L, T);
}`,$a=class{constructor(e){this.pipe=e,this.maxDist=1400,this.enabled=!0;let t=e.globals;this.pass=new et({fragment:gx,defines:e.depthDefines,uniforms:{...e.lit(),...e.camUniforms,...e.fog.uniforms,uDepth:{value:null},uNoise3:{value:e.sky.noiseDetail.texture},uMaxDist:{value:this.maxDist},uWindDir:{value:new U(.9,.05,.4)},uTime:t.uTime,uFrame:t.uFrame}})}setSize(e,t){this.target?.dispose(),this.target=Kt(Math.max(2,Math.ceil(e/4)),Math.max(2,Math.ceil(t/4)))}render(e,t){return this.pass.uniforms.uDepth.value=t,this.pass.uniforms.uMaxDist.value=this.maxDist,this.pass.render(e,this.target),this.target.texture}};var vx=`
${Ye}
${st}
${dt}
uniform mat4 uProjInv;
uniform mat4 uCamWorld;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
void main() {
  vec4 v = uProjInv * vec4(vUv * 2.0 - 1.0, 0.5, 1.0);
  vec3 rd = normalize((uCamWorld * vec4(normalize(v.xyz / v.w), 0.0)).xyz);
  vec4 s = sampleSkySmooth(rd);
  vec3 col = s.rgb;
  // Sun disc with limb darkening, dimmed by the cloud transmittance stored in alpha.
  float ang = acos(clamp(dot(rd, uSunDir), -1.0, 1.0));
  float disc = 1.0 - smoothstep(0.0046, 0.0054, ang);
  float limb = 1.0 - 0.45 * sq(ang / 0.0054);
  col += uSunColor * disc * limb * 260.0 * s.a * step(0.0, rd.y + 0.004);
  // The aureole: sunlight scattered forward by the haze, far wider than the disc itself.
  float au = 0.42 * exp(-ang * 30.0) + 0.075 * exp(-ang * 8.0) + 0.013 * exp(-ang * 2.6);
  col += uSunColor * au * mix(0.3, 1.0, s.a) * smoothstep(-0.03, 0.01, rd.y);
  outColor = vec4(col, 1.0);
}`,xx=`
uniform float uSaturation;
uniform float uContrast;
vec3 agxDefaultContrastApprox(vec3 x) {
  vec3 x2 = x * x, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
vec3 agx(vec3 c) {
  const mat3 inMat = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const mat3 outMat = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  const float minEv = -12.47393, maxEv = 4.026069;
  c = inMat * c;
  c = clamp(log2(max(c, 1e-10)), minEv, maxEv);
  c = (c - minEv) / (maxEv - minEv);
  c = agxDefaultContrastApprox(c);
  float l = luma(c);
  c = pow(max(c, 0.0), vec3(uContrast));
  c = l + uSaturation * (c - l);
  c = pow(max(outMat * c, 0.0), vec3(2.2));
  // Split tone: shadows lean cool, highlights lean warm, as in evening light.
  float lt = luma(c);
  return c * mix(vec3(0.9, 0.97, 1.09), vec3(1.04, 1.0, 0.95), smoothstep(0.04, 0.55, lt));
}`,_x=`
${Ye}
${xx}
uniform sampler2D uColor;
uniform sampler2D uBloom;
uniform float uBloomStrength;
uniform float uExposure;
uniform float uVignette;
uniform float uSharpen;
uniform vec2 uTexel;
// Reversible compression to 0..1, so sharpening treats sunlit and shaded detail alike and
// bright edges do not ring.
vec3 squash(vec3 x) { x *= uExposure; return x / (1.0 + max(x.r, max(x.g, x.b))); }
vec3 unsquash(vec3 y) { return y / (max(1.0 - max(y.r, max(y.g, y.b)), 1e-3) * uExposure); }
void main() {
  vec3 c = textureLod(uColor, vUv, 0.0).rgb;
  if (uSharpen > 0.0) {
    // Contrast-adaptive sharpening: strongest on soft detail, backing off at hard edges.
    vec3 m = squash(c);
    vec3 n = squash(textureLod(uColor, vUv + vec2(0.0, uTexel.y), 0.0).rgb), s = squash(textureLod(uColor, vUv - vec2(0.0, uTexel.y), 0.0).rgb);
    vec3 e = squash(textureLod(uColor, vUv + vec2(uTexel.x, 0.0), 0.0).rgb), w = squash(textureLod(uColor, vUv - vec2(uTexel.x, 0.0), 0.0).rgb);
    float lc = luma(m), ln = luma(n), ls = luma(s), le = luma(e), lw = luma(w);
    float mn = min(lc, min(min(ln, ls), min(le, lw))), mx = max(lc, max(max(ln, ls), max(le, lw)));
    float amp = sqrt(saturate(min(mn, 1.0 - mx) / max(mx, 1e-4)));
    float k = -amp * uSharpen * 0.2;
    vec3 sharp = clamp((m + (n + s + e + w) * k) / (1.0 + 4.0 * k), 0.0, 0.995);
    c = unsquash(sharp);
  }
  c = mix(c, textureLod(uBloom, vUv, 0.0).rgb / 6.0, uBloomStrength);
  vec2 q = vUv - 0.5;
  c *= 1.0 - uVignette * smoothstep(0.25, 1.1, dot(q, q) * 2.2);
  c = agx(c * uExposure);
  c = linearToSrgb(saturate(c));
  c += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(c, 1.0);
}`,yx=`
uniform sampler2D uDepth;
uniform mat4 uProjInv;
void main() {
  float d = texture(uDepth, vUv).r;
#ifdef REVERSED_DEPTH
  vec4 v = uProjInv * vec4(vUv * 2.0 - 1.0, d, 1.0);
  outColor = vec4(d <= 0.0 ? 1.0e6 : -v.z / v.w);
#else
  vec4 v = uProjInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  outColor = vec4(d >= 1.0 ? 1.0e6 : -v.z / v.w);
#endif
}`,Mx=`
uniform sampler2D uTex;
void main() { outColor = texture(uTex, vUv); }`,Za=class{constructor(e,t={}){let i=new Fa({canvas:e,antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"high-performance",reversedDepthBuffer:!0});i.outputColorSpace=Xn,i.toneMapping=Pi,i.autoClear=!1,i.info.autoReset=!1,i.setPixelRatio(1),this.renderer=i,this.reversed=i.capabilities.reversedDepthBuffer===!0,this.depthDefines=this.reversed?{REVERSED_DEPTH:1}:{},this.scene=new zi,this.sceneT=new zi,this.scene.matrixWorldAutoUpdate=!1,this.sceneT.matrixWorldAutoUpdate=!1,this.camera=new hi(55,16/9,.3,12e4),this.renderScale=t.renderScale??1,this.exposure=.29,this.bloomStrength=.1,this.time=0,this.onBeforeScene=[],this.sky=new za(i,t.sky),this.globals={uTime:{value:0},uFrame:{value:0},uSunDir:{value:this.sky.sunDir},uSunColor:{value:this.sky.sunColor},uSH:{value:this.sky.sh},uBounce:{value:.07},uLamps:{value:Array.from({length:8},()=>new Be)},...this.sky.uniforms},this.camUniforms={uProjInv:{value:new Ne},uCamWorld:{value:new Ne},uCamPos:{value:new U}},this.shadows=new Nn(this,t.shadows),this.cloudShadow=new Be(0,0,.7,.72),this.terrainUniforms={},this.skyPass=new et({fragment:vx,far:this.reversed,uniforms:{...this.sky.uniforms,...this.camUniforms,uSunDir:this.globals.uSunDir,uSunColor:this.globals.uSunColor}}),this.sceneUniforms={uOpaque:{value:null},uLinDepth:{value:null},uProjJ:{value:new Ne},uResolution:{value:new Ee}},this.linDepthPass=new et({fragment:yx,defines:this.depthDefines,uniforms:{uDepth:{value:null},uProjInv:this.camUniforms.uProjInv}}),this.copyPass=new et({fragment:Mx,uniforms:{uTex:{value:null}}}),this.fog=new Ha(this),this.ao=new Ba(this),this.taa=new ka(this),this.bloom=new Ga,this.tonemap=new et({fragment:_x,uniforms:{uColor:{value:null},uBloom:{value:null},uBloomStrength:{value:.06},uExposure:{value:this.exposure},uSaturation:{value:1.42},uContrast:{value:1.14},uVignette:{value:.22},uSharpen:{value:.5},uTexel:{value:new Ee}}}),this._viewProj=new Ne,this.setSize(e.clientWidth||1280,e.clientHeight||720)}resetGL(){if(this.renderer.resetState(),this.reversed){let e=this.renderer.state.buffers.depth;e.setReversed(!0),e.setClear(1)}}attachWorld(){this.volumetrics=new $a(this),this.volumetrics.setSize(this.rw,this.rh)}lit(){let e=this.globals;return{...this.sky.uniforms,...this.shadows.uniforms,...this.terrainUniforms,uSunDir:e.uSunDir,uSunColor:e.uSunColor,uSH:e.uSH,uBounce:e.uBounce,uLamps:e.uLamps,uTime:e.uTime,uFrame:e.uFrame,uWeatherTex:{value:this.sky.weather.texture},uCloudShadow:{value:this.cloudShadow}}}setSize(e,t,i=!1){this.displayW=Math.max(2,Math.floor(e)),this.displayH=Math.max(2,Math.floor(t)),i||this.renderer.setSize(this.displayW,this.displayH,!1);let s=Math.max(2,Math.round(this.displayW*this.renderScale)),r=Math.max(2,Math.round(this.displayH*this.renderScale));this.rw=s,this.rh=r,this.rtScene?.dispose(),this.rtFog?.dispose(),this.rtScene=Kt(s,r,{depthBuffer:!0}),this.rtScene.depthTexture=new gi(s,r,Pt),this.rtScene.depthTexture.minFilter=this.rtScene.depthTexture.magFilter=at,this.rtFog=Kt(s,r),this.volumetrics?.setSize(s,r),this.ao.setSize(s,r),this.rtOpaque?.dispose(),this.rtLinDepth?.dispose(),this.rtOpaque=Kt(s,r),this.rtLinDepth=Kt(s,r,{type:Pt,format:vi,minFilter:at,magFilter:at}),this.sceneUniforms.uOpaque.value=this.rtOpaque.texture,this.sceneUniforms.uLinDepth.value=this.rtLinDepth.texture,this.sceneUniforms.uResolution.value.set(s,r),i||(this.taa.setSize(this.displayW,this.displayH),this.bloom.setSize(this.displayW,this.displayH)),this.tonemap.uniforms.uTexel.value.set(1/this.displayW,1/this.displayH),this.camera.aspect=this.displayW/this.displayH,this.camera.updateProjectionMatrix()}setLamps(e,t=2){this.lampList=e.map(([i,s,r],o)=>({x:i,y:s,z:r,s:t,i:o,d:0}))}_updateLamps(e){let t=this.lampList,i=this.globals.uLamps.value;if(!t||!t.length)return;let s=e.position;for(let r of t)r.d=Math.hypot(r.x-s.x,r.y-s.y,r.z-s.z);t.sort((r,o)=>r.d-o.d);for(let r=0;r<8;r++){let o=t[r],a=o?o.s*(1-Math.min(1,Math.max(0,(o.d-60)/30)))*(.94+.06*Math.sin(this.time*6.3+o.i*2.4)):0;o&&a>0?i[r].set(o.x,o.y,o.z,a):i[r].set(0,0,0,0)}}setRenderScale(e){this.renderScale=e,this.setSize(this.displayW,this.displayH,!0),this.tonemap.uniforms.uSharpen.value=.45+.5*Math.min(1,Math.max(0,(1-e)/.45))}render(e,t={}){let i=this.renderer;this.time+=e,this.globals.uTime.value=this.time,this.globals.uFrame.value=(this.globals.uFrame.value+1)%64,this._updateLamps(this.camera),i.info.reset(),this.sky.update(e);let s=this.camera;s.updateMatrixWorld(),this.reversed&&(s._reversedDepth=!0),s.updateProjectionMatrix(),this._viewProj.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),this.taa.applyJitter(s,this.rw,this.rh),this.camUniforms.uProjInv.value.copy(s.projectionMatrixInverse),this.camUniforms.uCamWorld.value.copy(s.matrixWorld),this.camUniforms.uCamPos.value.setFromMatrixPosition(s.matrixWorld);for(let h of this.onBeforeScene)h(s,e);this.cloudShadow.x=this.sky.cloudTime*14,this.cloudShadow.y=this.sky.cloudTime*5,this.shadows.update(s),i.setRenderTarget(this.rtScene),i.clear(!1,!0,!1),this.reversed||(this.skyPass.render(i,this.rtScene),i.setRenderTarget(this.rtScene)),i.render(this.scene,s),this.reversed&&this.skyPass.render(i,this.rtScene),this.sceneT.children.length&&(this.copyPass.uniforms.uTex.value=this.rtScene.texture,this.copyPass.render(i,this.rtOpaque),this.linDepthPass.uniforms.uDepth.value=this.rtScene.depthTexture,this.linDepthPass.render(i,this.rtLinDepth),this.sceneUniforms.uProjJ.value.copy(s.projectionMatrix),i.setRenderTarget(this.rtScene),i.render(this.sceneT,s));let r=this.volumetrics?.enabled?this.volumetrics.render(i,this.rtScene.depthTexture):null,o=this.ao.enabled?this.ao.render(i,this.rtScene.depthTexture,s):null;this.fog.render(i,this.rtScene.texture,this.rtScene.depthTexture,this.rtFog,r,this.volumetrics?.maxDist??0,o);let a=this.rtFog.texture;if(this.taa.enabled&&(a=this.taa.render(i,this.rtFog.texture,this.rtScene.depthTexture,this.rw,this.rh),this.taa.prevViewProj.copy(this._viewProj)),t.toScreen===!1)return a;let l=this.bloom.render(i,a),c=this.tonemap.uniforms;c.uColor.value=this.debugTex??a,c.uBloom.value=l,c.uBloomStrength.value=this.debugTex?0:this.bloomStrength??.06,c.uExposure.value=this.exposure,this.tonemap.render(i,null)}};var Sx=`
vec2 h22(vec2 p, float per) {
  p = mod(p, per);
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
}
float gn(vec2 p, float per) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(normalize(h22(i, per)), f), b = dot(normalize(h22(i + vec2(1, 0), per)), f - vec2(1, 0));
  float c = dot(normalize(h22(i + vec2(0, 1), per)), f - vec2(0, 1)), d = dot(normalize(h22(i + vec2(1, 1), per)), f - vec2(1, 1));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float height(vec2 uv) {
  float h = 0.0, a = 0.5, f = 4.0;
  for (int i = 0; i < 6; i++) {
    // Slightly ridged octaves read as wind ripples rather than blobs.
    float n = gn(uv * f + float(i) * 3.7, f);
    h += a * (1.0 - abs(n) * 1.6);
    a *= 0.52; f *= 2.0;
  }
  return h;
}
void main() {
  float e = 1.0 / 512.0;
  float hx = height(vUv + vec2(e, 0.0)) - height(vUv - vec2(e, 0.0));
  float hy = height(vUv + vec2(0.0, e)) - height(vUv - vec2(0.0, e));
  vec3 n = normalize(vec3(-hx * 9.0, -hy * 9.0, 1.0));
  outColor = vec4(n * 0.5 + 0.5, height(vUv));
}`,bx=`
out vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,wx=`
${Ye}
${st}
${fn}
${dt}
${vt}
${Or}
${yt}
${Lt}
uniform sampler2D uOpaque;
uniform sampler2D uLinDepth;
uniform sampler2D uWaves;
uniform mat4 uProjJ;
uniform vec2 uResolution;
uniform float uTime;
in vec3 vWorld;

vec3 waveNormal(vec2 xz, float dist) {
  vec2 w1 = vec2(0.9, 0.35) * uTime;
  vec3 a = texture(uWaves, xz / 23.0 + w1 * 0.021).xyz * 2.0 - 1.0;
  vec3 b = texture(uWaves, xz / 7.3 - w1.yx * 0.047 + 0.37).xyz * 2.0 - 1.0;
  vec3 c = texture(uWaves, xz / 97.0 + w1 * 0.006 + 0.11).xyz * 2.0 - 1.0;
  // Fine ripples fade with distance so the far lake becomes a calm mirror instead of noise.
  float fine = 1.0 / (1.0 + dist * 0.012), mid = 1.0 / (1.0 + dist * 0.0022);
  vec2 n = a.xy * 0.34 * mid + b.xy * 0.22 * fine + c.xy * 0.3;
  return normalize(vec3(n.x, 1.0, n.y));
}

void main() {
  vec2 suv = gl_FragCoord.xy / uResolution;
  vec3 V = normalize(cameraPosition - vWorld);
  float dist = distance(cameraPosition, vWorld);
  float viewZ = -(viewMatrix * vec4(vWorld, 1.0)).z;
  vec3 N = waveNormal(vWorld.xz, dist);

  // Refraction: scene behind the surface, bent by the wave normal and limited near the shore.
  float sceneZ = texture(uLinDepth, suv).r;
  float thick = max(sceneZ - viewZ, 0.0);
  vec2 ruv = suv + N.xz * 0.035 * saturate(thick * 0.4) / (1.0 + viewZ * 0.02);
  float sceneZ2 = texture(uLinDepth, ruv).r;
  if (sceneZ2 < viewZ) { ruv = suv; sceneZ2 = sceneZ; }
  float depth = max(sceneZ2 - viewZ, 0.0) * max(V.y, 0.25);
  vec3 refr = textureLod(uOpaque, ruv, 0.0).rgb;

  float vis = sunVisibility(vWorld + vec3(0.0, 0.3, 0.0));
  vec3 skyUp = shIrradiance(vec3(0.0, 1.0, 0.0));
  vec3 light = uSunColor * max(uSunDir.y, 0.0) * vis * 0.3183 + skyUp;
  vec3 absorb = exp(-depth * vec3(0.4, 0.1, 0.08));
  // Light scattered back out of the water: bright turquoise where it is a few metres deep
  // over pale sand, settling to a deeper teal in open water.
  float shallow = exp(-depth * 0.16);
  vec3 scatter = mix(vec3(0.014, 0.1, 0.105), vec3(0.05, 0.2, 0.17), shallow) * light;
  vec3 body = refr * absorb + scatter * (1.0 - absorb.g);

  // Screen-space reflection against the linear depth, falling back to the sky.
  vec3 R = reflect(-V, N);
  R.y = abs(R.y);
  vec3 refl = sampleSky(R).rgb;
  vec3 vp = (viewMatrix * vec4(vWorld, 1.0)).xyz;
  vec3 rv = normalize((viewMatrix * vec4(R, 0.0)).xyz);
  float t = 1.5 + viewZ * 0.02, stepLen = 2.0 + viewZ * 0.045;
  float jitter = ign(gl_FragCoord.xy + fract(uTime) * 61.0);
  t += stepLen * jitter;
  float hit = 0.0; vec2 huv = suv;
  for (int i = 0; i < 28; i++) {
    vec3 p = vp + rv * t;
    vec4 c = uProjJ * vec4(p, 1.0);
    vec2 uv = c.xy / c.w * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 || c.w <= 0.0) break;
    float sz = textureLod(uLinDepth, uv, 0.0).r;
    float rz = -p.z;
    if (rz > sz && rz - sz < stepLen * 2.5 + sz * 0.06) { hit = 1.0; huv = uv; break; }
    stepLen *= 1.17;
    t += stepLen;
  }
  if (hit > 0.5) {
    vec2 edge = smoothstep(vec2(0.0), vec2(0.06), huv) * (1.0 - smoothstep(vec2(0.94), vec2(1.0), huv));
    vec3 hc = textureLod(uOpaque, huv, 0.0).rgb;
    // The reflected scene is seen through extra air; fade it toward the sky reflection a little.
    float hazeT = exp(-t * uHaze.x * 2.0);
    refl = mix(refl, mix(refl, hc, hazeT), edge.x * edge.y);
  }

  float ndv = saturate(dot(N, V));
  float fres = 0.035 + 0.965 * pow(1.0 - ndv, 5.0);
  // Sun glitter.
  vec3 H = normalize(V + uSunDir);
  float ndh = saturate(dot(N, H));
  float rough = 0.045 + 0.1 * saturate(dist / 4000.0);
  float a2 = rough * rough;
  float d = a2 / (PI * sq(ndh * ndh * (a2 - 1.0) + 1.0));
  vec3 spec = uSunColor * vis * min(d, 900.0) * (0.02 + 0.98 * pow(1.0 - saturate(dot(V, H)), 5.0)) * saturate(dot(N, uSunDir)) * 0.25;

  vec3 col = mix(body, refl, fres) + spec;
  // Soft foam line where the water meets the land.
  float shore = 1.0 - smoothstep(0.0, 0.55, thick);
  float foamN = texture(uWaves, vWorld.xz / 3.1 + uTime * 0.02).a;
  col = mix(col, light * 0.55, shore * smoothstep(0.45, 0.75, foamN + shore * 0.35) * 0.8);
  gl_FragColor = vec4(col, 1.0);
}`,Ka=class{constructor(e,t){this.pipe=e;let i=e.renderer,s=e.globals,r=new ht(512,512,{depthBuffer:!1,generateMipmaps:!0,minFilter:bt,magFilter:$e});r.texture.wrapS=r.texture.wrapT=si,r.texture.anisotropy=8;let o=new et({fragment:Sx});o.render(i,r),o.dispose(),this.waves=r,this.uniforms={uWaves:{value:r.texture},...e.sceneUniforms},this.material=new Ge({vertexShader:bx,fragmentShader:wx,defines:e.depthDefines,uniforms:{...this.uniforms,...e.lit(),...e.fog.uniforms}}),this.group=new it;let a=new De(new hn(12e4,12e4).rotateX(-Math.PI/2),this.material);a.position.y=ji.waterLevel,a.frustumCulled=!1,this.group.add(a);for(let l of dn){let c=new De(new Jn(l.r+10,40).rotateX(-Math.PI/2),this.material);c.position.set(l.x,l.level,l.z),this.group.add(c)}this.group.updateMatrixWorld(!0)}};var pn=[0,1,0],kc=2.399963,Dt=(n,e)=>[n[0]+e[0],n[1]+e[1],n[2]+e[2]],On=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],ut=(n,e)=>[n[0]*e,n[1]*e,n[2]*e],Tf=(n,e)=>n[0]*e[0]+n[1]*e[1]+n[2]*e[2],Vs=(n,e)=>[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],zr=n=>Math.hypot(n[0],n[1],n[2]),Ot=n=>{let e=zr(n)||1;return[n[0]/e,n[1]/e,n[2]/e]},Gi=(n,e,t)=>n+(e-n)*t;function ns(n){let e=Math.abs(n[1])<.9?pn:[1,0,0];return Ot(Vs(n,e))}function is(n,e,t){let i=Math.cos(t),s=Math.sin(t),r=Tf(n,e),o=Vs(e,n);return[n[0]*i+o[0]*s+e[0]*r*(1-i),n[1]*i+o[1]*s+e[1]*r*(1-i),n[2]*i+o[2]*s+e[2]*r*(1-i)]}var Br={ember:{height:[11,17],trunkR:.42,lean:.12,branchStart:.28,n1:[10,13],n2:[6,8],n3:[4,5],spread:.62,crown:n=>Math.pow(Math.sin(Math.PI*Math.min(1,n*.92+.08)),.55),tropism:.1,droop:0,wiggle:.34,cardSize:[1.3,2],cardsPerTwig:5,leaf:0},blossom:{height:[6.5,10],trunkR:.3,lean:.22,branchStart:.3,n1:[9,12],n2:[6,8],n3:[4,5],spread:.82,crown:n=>Math.pow(Math.sin(Math.PI*Math.min(1,n*.8+.2)),.45),tropism:.02,droop:.42,wiggle:.42,cardSize:[1.05,1.6],cardsPerTwig:5,leaf:1},elder:{height:[15,23],trunkR:.55,lean:.08,branchStart:.36,n1:[12,15],n2:[6,8],n3:[4,5],spread:.5,crown:n=>Math.pow(Math.sin(Math.PI*Math.min(1,n*.9+.1)),.7),tropism:.16,droop:.12,wiggle:.3,cardSize:[1.5,2.2],cardsPerTwig:5,leaf:2},cypress:{height:[13,24],trunkR:.26,lean:.03,branchStart:.06,n1:[26,34],n2:[2,3],n3:[0,0],spread:.085,crown:n=>.35+.65*Math.pow(Math.sin(Math.PI*Math.min(1,n*.78+.2)),.6)*(1-n*.55),tropism:.55,droop:0,wiggle:.12,cardSize:[1.3,1.9],cardsPerTwig:3,leaf:3},great:{height:[470,470],trunkR:30,lean:.05,branchStart:.34,n1:[26,26],n2:[9,10],n3:[4,5],spread:.7,crown:n=>Math.pow(Math.sin(Math.PI*Math.min(1,n*.86+.14)),.5),tropism:.1,droop:.1,wiggle:.3,cardSize:[30,48],cardsPerTwig:5,leaf:1},shrub:{height:[1.3,2.2],trunkR:.055,lean:.25,branchStart:.04,n1:[8,10],n2:[3,4],n3:[0,0],spread:.8,crown:n=>Math.pow(Math.sin(Math.PI*Math.min(1,n*.8+.2)),.5),tropism:.04,droop:.22,wiggle:.5,cardSize:[.75,1.1],cardsPerTwig:3,leaf:4},green:{height:[10,16],trunkR:.4,lean:.1,branchStart:.3,n1:[10,13],n2:[6,7],n3:[4,5],spread:.56,crown:n=>Math.pow(Math.sin(Math.PI*Math.min(1,n*.9+.1)),.6),tropism:.12,droop:.05,wiggle:.34,cardSize:[1.3,1.95],cardsPerTwig:5,leaf:4}};function Ja(n,e){let t=Br[n],i=Ct(e*7919+13),s=E=>Gi(E[0],E[1],i()),r=E=>Math.round(Gi(E[0],E[1],i())),o=s(t.height),a=o*t.spread,l=[],c=[];function h(E,R,C,L,N,P,O,H){let B=[E],K=[L],k=R,Y=E,ee=C/P;for(let ie=1;ie<=P;ie++){let ye=ie/P,$=ns(k),oe=t.wiggle*(N===0?.35:1);k=Ot(Dt(Dt(k,ut(is($,k,i()*6.283),(i()-.2)*oe)),ut(pn,O(ye)))),Y=Dt(Y,ut(k,ee)),B.push(Y),K.push(Math.max(.012,L*Math.pow(1-ye*.82,N===0?.9:1.15)))}return l.push({pts:B,radii:K,level:N,phase:H}),B}let u=(E,R)=>{let C=R*(E.length-1),L=Math.min(E.length-2,Math.floor(C)),N=C-L;return{p:Dt(ut(E[L],1-N),ut(E[L+1],N)),d:Ot(On(E[L+1],E[L]))}},f=is([1,0,0],pn,i()*6.283),d=h([0,-.4,0],Ot(Dt(pn,ut(f,t.lean*(.4+i())))),o*.96+.4,t.trunkR*(o/Gi(t.height[0],t.height[1],.5)),0,9,()=>.05,0),p=E=>l[0].radii[Math.min(l[0].radii.length-1,Math.round(E*(l[0].radii.length-1)))],v=o*t.branchStart,m=o-v,g=[d[d.length-1][0]*.6,v+m*.55,d[d.length-1][2]*.6];function x(E,R,C,L,N=null){for(let P=0;P<R;P++){let{p:O,d:H}=u(E,R===1?1:.45+.55*(P/(R-1))),B=Ot(On(O,g)),K=Ot(Dt(Dt(ut(B,.6),ut(pn,.35+.5*i())),ut(is(ns(H),H,i()*6.283),.75)));t.leaf===3&&(K=Ot(Dt(ut(B,1),ut(is(ns(H),H,i()*6.283),.35))));let k=t.leaf===3?Ot(Dt(pn,ut(B,.25))):Ot(Vs(K,Dt(H,[.01,.02,.03]))),Y=s(t.cardSize)*C,ee=Dt(O,ut(B,Y*.18));t.droop>0&&(ee[1]-=Y*.25*t.droop),c.push({c:ee,n:K,t:k,size:Y,phase:L,lobe:N}),t.leaf!==3&&P%2===0&&c.push({c:Dt(ee,ut(K,Y*.12)),n:Ot(Vs(K,k)),t:k,size:Y*.9,phase:L,lobe:N})}}let M=r(t.n1);for(let E=0;E<M;E++){let R=(E+.3+i()*.5)/M,C=Gi(t.branchStart,.97,Math.pow(R,.85)),{p:L,d:N}=u(d,C),P=E*kc+i()*.6,O=is(ns(N),N,P),H=(C-t.branchStart)/(1-t.branchStart),B=t.leaf===3?Gi(.9,.5,H):Gi(1.35,.35,Math.pow(H,.9)),K=Ot(Dt(ut(N,Math.cos(B)),ut(O,Math.sin(B)))),k=Math.max(.6,a*t.crown(H)*(t.leaf===3?.75+.5*i():.6+.75*i())),Y=i()*6.283,ee=Math.min(p(C)*.6,.05+k*.028),ie=t.droop,ye=h(L,K,k,ee,1,t.leaf===3?4:7,fe=>t.tropism*(1-fe)*.5-ie*fe*fe*.6,Y),$=t.leaf===3?null:{c:u(ye,.72).p,r:Math.max(1,k*.55)};if(t.leaf===3)x(ye,3,1,Y);else for(let fe of[.55,.85]){let Se=u(ye,fe);c.push({c:Se.p,n:Ot(Dt(pn,ut(O,.4))),t:Se.d,size:s(t.cardSize)*2.1,phase:Y,fill:!0,lobe:$})}let oe=r(t.n2);for(let fe=0;fe<oe;fe++){let Se=Gi(.28,.98,(fe+i()*.6)/oe),ae=u(ye,Se),Oe=is(ns(ae.d),ae.d,fe*kc*1.7+i()),wt=Gi(.5,.95,i()),Pe=Ot(Dt(Dt(ut(ae.d,Math.cos(wt)),ut(Oe,Math.sin(wt))),ut(pn,.12))),nt=k*(1-Se*.55)*Gi(.42,.7,i()),rt=h(ae.p,Pe,nt,ee*(1-Se*.7)*.6,2,5,mt=>t.tropism*.3-ie*mt*.75,Y+fe);t.leaf!==3&&x(rt,2,1.15,Y+fe,$);let We=r(t.n3);if(We===0){x(rt,t.cardsPerTwig,1,Y+fe,$);continue}for(let mt=0;mt<We;mt++){let Nt=Gi(.3,1,(mt+i()*.5)/We),kt=u(rt,Nt),xt=is(ns(kt.d),kt.d,mt*kc*2.1+i()),bi=Ot(Dt(Dt(ut(kt.d,.75),ut(xt,.7)),ut(pn,.1-ie*.9))),zt=h(kt.p,bi,nt*Gi(.3,.5,i()),.03,3,3,di=>-ie*di*.9,Y+fe+mt*.3);x(zt,t.cardsPerTwig,1,Y+fe+mt*.3,$)}}}let y=0,S=0,w=0;for(let E of c)y+=E.c[0],S+=E.c[1],w+=E.c[2];let _=[y/c.length,S/c.length,w/c.length],b=0;for(let E of c)b=Math.max(b,zr(On(E.c,_)));return{species:n,height:o,crownCenter:_,crownRadius:b,branches:l,cards:c,leafKind:t.leaf}}function Hr(n,e=3,t=[9,6,4,3]){let i=[],s=[],r=[],o=[],a=[],l=n.height;for(let c of n.branches){if(c.level>e)continue;let h=t[c.level],u=i.length/3,f=null,d=0;for(let p=0;p<c.pts.length;p++){let v=c.pts[p],m=Ot(On(c.pts[Math.min(p+1,c.pts.length-1)],c.pts[Math.max(p-1,0)])),g=f?Ot(On(f,ut(m,Tf(f,m)))):ns(m);f=g;let x=Vs(m,g),M=c.radii[p];c.level===0&&(M*=1+1.1*Math.exp(-Math.max(0,v[1])*1.6)),p>0&&(d+=zr(On(v,c.pts[p-1])));for(let y=0;y<=h;y++){let S=y/h*6.283185,w=Dt(ut(g,Math.cos(S)),ut(x,Math.sin(S))),_=c.level===0?1+.07*Math.sin(S*3+v[1]*.9)+.05*Math.sin(S*5-v[1]*1.7):1;i.push(v[0]+w[0]*M*_,v[1]+w[1]*M*_,v[2]+w[2]*M*_),s.push(w[0],w[1],w[2]),r.push(y/h*Math.max(1,Math.round(M*6.283/.9)),d/.9);let b=Math.pow(Math.max(0,v[1])/l,1.5);o.push(b,c.phase,c.level>=2?p/(c.pts.length-1):0)}}for(let p=0;p<c.pts.length-1;p++)for(let v=0;v<h;v++){let m=u+p*(h+1)+v,g=m+h+1;a.push(m,m+1,g,m+1,g+1,g)}}return{position:new Float32Array(i),normal:new Float32Array(s),uv:new Float32Array(r),wind:new Float32Array(o),index:new Uint32Array(a)}}function kr(n,e=1,t=1){let i=[],s=[],r=[],o=[],a=[],l=[],c=n.height,h=n.crownCenter,u=Ct(991),f=1/e,d=0;for(let p of n.cards){if(d+=1,d<f)continue;d-=f;let v=p.size*t*.5,m=p.t,g=Ot(Vs(p.n,m)),x=u(),M=u()<.5?-1:1,y=i.length/3,S=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let[w,_]of S){let b=[p.c[0]+(m[0]*w+g[0]*_)*v,p.c[1]+(m[1]*w+g[1]*_)*v,p.c[2]+(m[2]*w+g[2]*_)*v],E=On(b,h),R=zr(E),C=ut(Ot(E),.45),L=1-Math.min(1,R/n.crownRadius);if(p.lobe){let N=On(b,p.lobe.c),P=zr(N);C=Dt(C,ut(Ot(N),.8)),L=Math.min(1,L*.75+(1-Math.min(1,P/p.lobe.r))*.45)}else C=Dt(C,ut(Ot(E),.55));C=Ot(Dt(C,ut(p.n,.14))),p.fill&&(L=Math.max(L,.72)),i.push(b[0],b[1],b[2]),s.push(C[0],C[1],C[2]),r.push(M*w*.5+.5,_*.5+.5),o.push(Math.pow(Math.max(0,p.c[1])/c,1.5),p.phase,1),a.push(L,x)}l.push(y,y+1,y+2,y,y+2,y+3)}return{position:new Float32Array(i),normal:new Float32Array(s),uv:new Float32Array(r),wind:new Float32Array(o),leaf:new Float32Array(a),index:new Uint32Array(l)}}var Ex=`
uniform int uKind;
uniform int uOut;     // 0: colour and coverage. 1: rg = leaf normal tilt, b = thinness, a = 1
#define saturate(x) clamp(x, 0.0, 1.0)
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec3 srgb(float r, float g, float b) { return pow(vec3(r, g, b), vec3(2.2)); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// Each shape returns colour in rgb and coverage in a. p is in leaf space, roughly -1..1.
vec4 maple(vec2 p, float id) {
  float a = atan(p.y, p.x), r = length(p);
  float lobes = 0.5 + 0.5 * cos(a * 5.0);
  float edge = (0.36 + 0.64 * pow(lobes, 1.7)) * (1.0 - 0.1 * abs(sin(a * 20.0)));
  float cov = 1.0 - smoothstep(edge - 0.06, edge, r);
  vec3 c = id < 0.58 ? mix(srgb(0.45, 0.07, 0.05), srgb(0.73, 0.17, 0.07), id * 1.72) : mix(srgb(0.88, 0.45, 0.11), srgb(0.76, 0.25, 0.08), (id - 0.58) * 2.38);
  float vein = 1.0 - smoothstep(0.0, 0.05, abs(sin(a * 2.5)) * r);
  c = mix(c, c * 1.5 + 0.03, vein * 0.5);
  c *= 0.62 + 0.5 * r;
  return vec4(c, cov);
}
vec4 ovate(vec2 p, float id, vec3 cA, vec3 cB, float aspect) {
  float x = p.x * 0.5 + 0.5;
  float w = aspect * sin(3.14159 * pow(saturate(x), 0.75));
  float cov = (1.0 - smoothstep(w - 0.06, w, abs(p.y))) * step(0.0, x) * step(x, 1.0);
  vec3 c = mix(cA, cB, id);
  float mid = 1.0 - smoothstep(0.0, 0.04, abs(p.y));
  float side = 1.0 - smoothstep(0.0, 0.03, abs(fract(x * 6.0 - abs(p.y) * 2.0) - 0.5) - 0.42);
  c = mix(c, c * 1.5 + 0.02, max(mid, side * 0.4) * 0.45);
  c *= 0.7 + 0.5 * abs(p.y) / max(w, 0.05);
  return vec4(c, cov);
}
vec4 flower(vec2 p, float id, vec3 petal, vec3 heart, float n) {
  float a = atan(p.y, p.x), r = length(p);
  float edge = 0.5 + 0.5 * pow(abs(cos(a * n * 0.5)), 0.45);
  float cov = 1.0 - smoothstep(edge - 0.1, edge, r);
  vec3 c = mix(heart, petal, smoothstep(0.08, 0.5, r));
  c = mix(c, vec3(1.0), smoothstep(0.55, 0.95, r) * 0.35);
  c = mix(srgb(0.98, 0.85, 0.3), c, smoothstep(0.06, 0.13, r));
  c *= 0.85 + 0.25 * id;
  return vec4(c, cov);
}

// Whole flowering plants for the meadow (kinds 5-8): stems rising from the bottom centre of
// the card, a few leaves, and blooms. p is the card uv.
vec4 plant(vec2 uv, int kind) {
  vec3 col = vec3(0.0); float alpha = 0.0;
  float k = float(kind) * 13.0;
  int stems = kind == 5 ? 3 : kind == 6 ? 7 : kind == 7 ? 4 : 6;
  vec3 green = srgb(0.2, 0.36, 0.1), green2 = srgb(0.3, 0.46, 0.14);
  // Basal leaves: a tuft of narrow blades.
  for (int i = 0; i < 9; i++) {
    float fi = float(i) + k;
    float ang = 1.5708 + (h1(fi * 2.3) - 0.5) * 2.0;
    vec2 q = rot(-ang) * (uv - vec2(0.5 + (h1(fi * 4.1) - 0.5) * 0.1, 0.0)) / (0.24 + 0.2 * h1(fi * 6.7));
    vec4 l = ovate(q * 2.0 - vec2(1.0, 0.0), h1(fi), green, green2, 0.16);
    col = mix(col * (1.0 - 0.25 * l.a), l.rgb, l.a); alpha = max(alpha, l.a);
  }
  for (int i = 0; i < 7; i++) {
    if (i >= stems) break;
    float fi = float(i) + k;
    vec2 base = vec2(0.5 + (h1(fi * 1.3) - 0.5) * 0.08, 0.0);
    float spread = kind == 5 ? 0.3 : 0.74, lo = kind == 5 ? 0.78 : 0.42;
    vec2 top = vec2(0.5 + (h1(fi * 3.1) - 0.5) * spread, lo + (0.93 - lo) * h1(fi * 5.7));
    float bend = (h1(fi * 7.9) - 0.5) * 0.12;
    float t = clamp((uv.y - base.y) / (top.y - base.y), 0.0, 1.0);
    float sx = mix(base.x, top.x, t) + sin(t * 3.14159) * bend;
    float stem = (1.0 - smoothstep(0.005, 0.011, abs(uv.x - sx))) * step(uv.y, top.y);
    col = mix(col, green * 0.8, stem); alpha = max(alpha, stem);
    if (kind == 5) {
      // Lupin-like spike: florets packed up the top half of the stem, smaller toward the tip.
      for (int j = 0; j < 14; j++) {
        float tj = 0.42 + 0.58 * float(j) / 13.0;
        vec2 c = vec2(mix(base.x, top.x, tj) + sin(tj * 3.14159) * bend + (mod(float(j), 2.0) - 0.5) * 0.05 * (1.2 - tj), mix(base.y, top.y, tj));
        float s = 0.05 * (1.25 - tj * 0.75);
        vec4 f = flower((uv - c) / s, h1(fi + float(j)), mix(srgb(0.58, 0.44, 0.9), srgb(0.42, 0.32, 0.8), h1(float(j) * 1.7 + fi)), srgb(0.3, 0.2, 0.6), 4.0);
        col = mix(col, f.rgb, f.a); alpha = max(alpha, f.a);
      }
    } else {
      float s = kind == 6 ? 0.075 : kind == 7 ? 0.11 : 0.062;
      vec3 petal = kind == 6 ? srgb(0.97, 0.96, 0.92) : kind == 7 ? mix(srgb(0.93, 0.36, 0.46), srgb(0.86, 0.22, 0.26), h1(fi * 9.3)) : srgb(0.98, 0.78, 0.22);
      vec3 heart = kind == 6 ? srgb(0.95, 0.75, 0.2) : kind == 7 ? srgb(0.25, 0.08, 0.1) : srgb(0.85, 0.5, 0.1);
      vec4 f = flower(rot(h1(fi * 11.0) * 6.283) * (uv - top) / s, h1(fi * 2.1), petal, heart, kind == 6 ? 9.0 : kind == 7 ? 5.0 : 6.0);
      col = mix(col, f.rgb, f.a); alpha = max(alpha, f.a);
    }
  }
  return vec4(mix(green, col, step(0.01, alpha)), alpha);
}

void main() {
  vec2 uv = vUv;
  if (uKind >= 5 && uKind <= 8) { vec4 pl = plant(uv, uKind); outColor = uOut == 0 ? pl : vec4(0.5, 0.5, 1.0, 1.0); return; }
  vec3 col = vec3(0.0); float alpha = 0.0, layers = 0.0;
  vec2 nrm = vec2(0.0);
  if (uKind == 9) {
    // Wisteria: racemes hanging from the top edge of the card, each a tapering tail of small
    // flowers, pale where they have opened and deep violet toward the tip.
    for (int i = 0; i < 420; i++) {
      float fi = float(i) + 500.0;
      float rc = floor(h1(fi * 1.7) * 7.0);
      float rx = 0.12 + 0.76 * h1(rc * 5.3 + 1.0), rl = 0.5 + 0.46 * h1(rc * 9.1 + 2.0);
      float t = pow(h1(fi * 6.1), 0.8);
      float wdt = 0.075 * (1.0 - 0.8 * t) + 0.008;
      vec2 c = vec2(rx + (h1(fi * 8.3) - 0.5) * 2.0 * wdt + 0.018 * sin(t * 5.0 + rc * 2.0), 0.985 - t * rl);
      // Florets large enough to overlap, so each raceme is a solid tapering tail, not a string of dots.
      float s = mix(0.052, 0.022, t), id = h1(fi * 9.1), ang = h1(fi * 3.1) * 6.283;
      vec2 q = rot(-ang) * (uv - c) / s;
      if (dot(q, q) > 1.6) continue;
      vec3 pale = mix(srgb(0.8, 0.72, 0.93), srgb(0.66, 0.55, 0.9), id), deep = srgb(0.42, 0.28, 0.66);
      vec4 l = flower(q, id, mix(pale, deep, smoothstep(0.45, 1.0, t)), srgb(0.5, 0.36, 0.72), 4.0);
      float ta = h1(fi * 12.7) * 6.283, tm = 0.12 + 0.5 * h1(fi * 14.3);
      vec2 ln = vec2(cos(ta), sin(ta)) * tm + rot(ang) * q * 0.3;
      col = mix(col * (1.0 - 0.3 * l.a), l.rgb, l.a);
      nrm = mix(nrm, ln, l.a);
      layers += l.a;
      alpha = max(alpha, l.a);
    }
    if (uOut == 0) outColor = vec4(mix(srgb(0.62, 0.52, 0.84), col, step(0.01, alpha)), alpha);
    else outColor = vec4(clamp(nrm * 0.5 + 0.5, 0.0, 1.0), 1.0 / (1.0 + 0.5 * max(layers - 1.0, 0.0)), 1.0);
    return;
  }
  vec3 mean = vec3(0.1);
  int count = 440; float sMin = 0.03, sMax = 0.05;
  if (uKind == 0) { mean = srgb(0.6, 0.16, 0.07); }
  if (uKind == 1) { count = 480; sMin = 0.024; sMax = 0.04; mean = srgb(0.9, 0.68, 0.73); }
  if (uKind == 2) { count = 520; sMin = 0.02; sMax = 0.034; mean = srgb(0.9, 0.84, 0.92); }
  if (uKind == 3) { count = 240; sMin = 0.08; sMax = 0.14; mean = srgb(0.1, 0.2, 0.09); }
  if (uKind == 4) { mean = srgb(0.2, 0.36, 0.1); }
  float kk = float(uKind);
  for (int i = 0; i < 520; i++) {
    if (i >= count) break;
    float fi = float(i) + kk * 31.0;
    vec2 c; float th;
    if (uKind == 3) {
      // Conifer: scale leaves along a handful of sprigs fanning upward.
      float sprig = floor(h1(fi * 1.7) * 13.0) + kk * 17.0;
      th = h1(sprig * 4.3) * 6.283 + (h1(fi * 2.9) - 0.5) * 0.5;
      float reach = 0.22 + 0.25 * h1(sprig * 7.7), along = pow(h1(fi * 6.1), 0.7);
      vec2 sd = vec2(cos(th), sin(th));
      c = vec2(0.5) + sd * reach * along + vec2(-sd.y, sd.x) * (h1(fi * 8.3) - 0.5) * 0.15 * (1.0 - 0.4 * along);
      c.x = 0.5 + (c.x - 0.5) * 0.8;
    } else {
      // Broadleaf and blossom: leaves gather in a few overlapping clumps inside a ragged,
      // lobed outline with holes where the sky shows. From a distance the cards then merge
      // into one mass of foliage instead of reading as separate rosettes.
      float cl = floor(h1(fi * 1.7) * 8.0) + kk * 17.0;
      vec2 cc = (vec2(h1(cl * 4.3), h1(cl * 7.7)) - 0.5) * 0.46;
      th = h1(fi * 2.9) * 6.283;
      vec2 d = cc + vec2(cos(th), sin(th)) * sqrt(h1(fi * 6.1)) * (0.12 + 0.1 * h1(cl * 2.1));
      float phi = atan(d.y, d.x), len = length(d);
      float lim = 0.41 * (0.7 + 0.3 * (0.5 + 0.5 * sin(phi * 3.0 + kk * 2.1)) * (0.6 + 0.4 * sin(phi * 7.0 + kk)));
      if (len > lim) d *= lim / len * sqrt(h1(fi * 3.3));
      c = vec2(0.5) + d;
      if (vn(c * 6.0 + kk * 9.0) < 0.27) continue;
    }
    float ang = th + (h1(fi * 3.1) - 0.5) * 2.2;
    if (uKind == 3) ang = 1.5708 + (h1(fi * 3.1) - 0.5) * 1.5;
    float s = mix(sMin, sMax, h1(fi * 5.3));
    float id = h1(fi * 9.1);
    vec2 q = rot(-ang) * (uv - c) / s;
    if (dot(q, q) > 1.6) continue;
    vec4 l; bool bloom = false;
    if (uKind == 0) l = maple(q, id);
    else if (uKind == 1) { bloom = id < 0.8; l = bloom ? flower(q, id, mix(srgb(0.92, 0.75, 0.79), srgb(0.88, 0.6, 0.68), h1(fi * 4.7)), srgb(0.82, 0.42, 0.54), 5.0) : ovate(q, id, srgb(0.32, 0.4, 0.14), srgb(0.5, 0.36, 0.2), 0.3); }
    else if (uKind == 2) { bloom = id < 0.86; l = bloom ? flower(q, id, mix(srgb(0.9, 0.85, 0.87), srgb(0.83, 0.75, 0.88), h1(fi * 4.7)), srgb(0.72, 0.6, 0.82), 4.0) : ovate(q, id, srgb(0.36, 0.5, 0.22), srgb(0.5, 0.58, 0.3), 0.3); }
    else if (uKind == 3) l = ovate(q, id, srgb(0.07, 0.17, 0.08), srgb(0.16, 0.3, 0.12), 0.11);
    else l = ovate(q, id, id > 0.9 ? srgb(0.42, 0.5, 0.13) : srgb(0.14, 0.31, 0.075), srgb(0.34, 0.48, 0.12), 0.34);
    // How this leaf leans, plus the fold along its midrib and the droop of its tip (a flower
    // is a shallow cup instead).
    float ta = h1(fi * 12.7) * 6.283, tm = 0.12 + 0.5 * h1(fi * 14.3);
    vec2 ln = vec2(cos(ta), sin(ta)) * tm + rot(ang) * (bloom ? q * 0.3 : vec2(-0.22 * q.x, -0.3 * clamp(q.y * 3.0, -1.0, 1.0)));
    // Leaves drawn later sit on top and cast a soft darkening on those beneath.
    col = mix(col * (1.0 - 0.3 * l.a), l.rgb, l.a);
    nrm = mix(nrm, ln, l.a);
    layers += l.a;
    alpha = max(alpha, l.a);
  }
  // Fill the transparent area with the mean colour so mip-maps do not pick up dark fringes.
  if (uOut == 0) outColor = vec4(mix(mean, col, step(0.01, alpha)), alpha);
  else outColor = vec4(clamp(nrm * 0.5 + 0.5, 0.0, 1.0), 1.0 / (1.0 + 0.5 * max(layers - 1.0, 0.0)), 1.0);
}`;function Af(n,e=512){let i=c=>{let h=new cn(e,e,10,{depthBuffer:!1}),u=h.texture;return u.format=It,u.type=Qe,u.colorSpace=c?Vt:Qt,u.wrapS=u.wrapT=pi,u.minFilter=bt,u.magFilter=$e,u.generateMipmaps=!0,u.anisotropy=4,h},s=i(!0),r=i(!1),o=new et({fragment:Ex,uniforms:{uKind:{value:0},uOut:{value:0}}}),a=n.getContext(),l=e/2;for(let[c,h]of[[s,0],[r,1]]){o.uniforms.uOut.value=h;for(let u=0;u<10;u++){o.uniforms.uKind.value=u;for(let f=0;f<2;f++)for(let d=0;d<2;d++)o.renderRegion(n,c,d*l,f*l,l,l,u),a.flush()}}return o.dispose(),n.setRenderTarget(null),{a:s.texture,b:r.texture}}var Gc=typeof location<"u"?new URLSearchParams(location.search):null,Ii=!!Gc&&(Gc.has("capture")||Gc.has("film"));var Tx=`
// Furrowed bark: long interlacing ridges running up the trunk, narrow plates split across
// here and there, with lichen and moss on the weather side.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float warp = pfbm(uv, vec2(4.0, 2.0), 3, 1.0) - 0.5;
  vec2 q = vec2(uv.x + warp * 0.05, uv.y);
  float r1 = pridge(q, vec2(14.0, 1.0), 3, 2.0);
  float r2 = pridge(q + vec2(0.0, r1 * 0.05), vec2(31.0, 3.0), 3, 4.0);
  vec4 w = pworley(q, vec2(16.0, 2.0), 3.0);
  float plate = smoothstep(0.0, 0.1, w.y - w.x);
  float split = smoothstep(0.75, 0.9, pfbm(q, vec2(3.0, 22.0), 3, 6.0));
  float fine = pfbm(uv, vec2(70.0, 18.0), 3, 5.0);
  h = saturate(0.42 * r1 + 0.2 * r2 + 0.22 * plate * (1.0 - 0.5 * split) + 0.16 * fine);
  vec3 deep = srgb(0.13, 0.1, 0.08), ridge = srgb(0.43, 0.36, 0.29), grey = srgb(0.5, 0.47, 0.42);
  col = mix(deep, ridge, smoothstep(0.25, 0.75, h));
  col = mix(col, grey, smoothstep(0.7, 0.92, h) * 0.5) * (0.82 + 0.36 * fine);
  col = mix(col, srgb(0.32, 0.38, 0.2), smoothstep(0.62, 0.85, pfbm(uv, vec2(3.0, 2.0), 3, 7.0)) * 0.4);
  col = mix(col, srgb(0.62, 0.64, 0.52), smoothstep(0.8, 0.95, pfbm(uv, vec2(9.0, 7.0), 3, 9.0)) * 0.35);
  rough = 0.92;
}`,Ax=[["ember",1],["ember",2],["ember",3],["blossom",1],["blossom",2],["elder",1],["elder",2],["cypress",1],["cypress",2],["green",1],["green",2],["green",3]],Gr=Ii?96:56,tl=Ii?300:160,ss=8,Li=256,nl=`
in vec4 iTree;     // xyz position, w scale
in vec4 iParam;    // x yaw, y seed, z leaf layer, w unused
in vec3 aWind;
uniform float uTime;
uniform vec3 uWind;   // xz = direction * strength
vec3 treeRotate(vec3 p) { float c = cos(iParam.x), s = sin(iParam.x); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 windOffset(vec3 wp) {
  float ph = dot(iTree.xz, vec2(0.031, 0.047));
  float gust = 0.55 + 0.3 * sin(uTime * 0.55 + ph) + 0.15 * sin(uTime * 1.3 + ph * 2.3);
  vec3 off = vec3(uWind.x, 0.0, uWind.z) * aWind.x * gust * 0.5;
  float b = aWind.y;
  off += vec3(sin(uTime * 1.7 + b), 0.4 * sin(uTime * 2.1 + b * 1.3), cos(uTime * 1.5 + b)) * aWind.x * 0.07 * length(uWind);
  off += vec3(sin(uTime * 5.1 + wp.x * 2.1 + b * 3.0), sin(uTime * 6.3 + wp.z * 1.7), sin(uTime * 4.6 + wp.y * 2.3)) * aWind.z * 0.03 * length(uWind);
  return off * iTree.w;
}`,Rf=`
uniform vec2 uFade;   // x: fade-in end distance (0 = none), y: fade-out start distance
uniform float uFrame;
in float vTreeDist;
// Screen-door fade between levels of detail. The two neighbouring levels use complementary
// tests so every pixel is covered by exactly one of them.
void lodFade() {
  float dist = vTreeDist;
  float n = ign(gl_FragCoord.xy + uFrame * 5.588);
  if (uFade.x > 0.0 && n > (dist - uFade.x + 10.0) / 10.0) discard;
  if (uFade.y > 0.0 && n <= (dist - uFade.y) / 10.0) discard;
}`,Rx=`
${nl}
out vec3 vWorld; out vec3 vNormal; out vec2 vUv; out float vH; out float vTreeDist;
void main() {
  vTreeDist = distance(iTree.xyz, cameraPosition);
  vec3 wp = treeRotate(position) * iTree.w + iTree.xyz;
  wp += windOffset(wp);
  vWorld = wp; vNormal = treeRotate(normal); vUv = uv; vH = aWind.x;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`,Cx=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
${Rf}
uniform sampler2DArray uBarkA;
uniform sampler2DArray uBarkB;
uniform vec3 uBarkTint;
in vec3 vWorld; in vec3 vNormal; in vec2 vUv; in float vH;
void main() {
  lodFade();
  vec4 a = texture(uBarkA, vec3(vUv, 0.0)), b = texture(uBarkB, vec3(vUv, 0.0));
  vec3 N = normalize(vNormal);
  vec3 alb = a.rgb * uBarkTint;
#ifdef BAKE_ALBEDO
  gl_FragColor = vec4(alb, 1.0); return;
#endif
#ifdef BAKE_NORMAL
  gl_FragColor = vec4(N * 0.5 + 0.5, 0.75); return;
#endif
  vec3 V = normalize(cameraPosition - vWorld);
  // Under the canopy the wood sits in the crown's shade.
  float ao = b.a * mix(1.0, 0.45, smoothstep(0.1, 0.5, vH));
  float vis = sunVisibility(vWorld + N * 0.08 + uSunDir * 0.15) * mix(1.0, 0.5, smoothstep(0.08, 0.4, vH));
  gl_FragColor = vec4(shadeSurface(alb, b.b, 0.0, N, V, vis, ao, 0.0), 1.0);
}`,Px=`
${nl}
in vec2 aLeaf;
out vec3 vWorld; out vec3 vNormal; out vec2 vUv; out vec3 vLeaf; out float vTreeDist;
void main() {
  vTreeDist = distance(iTree.xyz, cameraPosition);
  vec3 wp = treeRotate(position) * iTree.w + iTree.xyz;
  wp += windOffset(wp);
  vWorld = wp; vNormal = treeRotate(normal); vUv = uv; vLeaf = vec3(aLeaf, iParam.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`,Cf=`
vec3 shadeLeaves(vec3 alb, vec3 Nc, vec3 N, vec3 V, vec3 wp, float inner, float thin) {
  float ao = mix(1.0, 0.24, inner);
  float tv = sunVisibility(wp + uSunDir * 0.7);
  // The crown shades its own far side and its core; the rim stays bright.
  float self = smoothstep(-0.55, 0.45, dot(Nc, uSunDir));
  float vis = tv * mix(1.0, self, 0.85) * mix(1.0, 0.3, inner);
  vec3 col = shadeSurface(alb, 0.52, 0.0, N, V, vis, ao, 0.0);
  // Thin leaves glow when the sun is behind them, mostly around the edge of the crown. The
  // light that comes through a leaf is yellower and more saturated than what it reflects.
  float back = pow(saturate(dot(-V, uSunDir)), 3.0) * 0.9 + saturate(dot(-N, uSunDir)) * 0.4;
  vec3 through = mix(alb, sqrt(alb) * 0.5, 0.5) * vec3(1.1, 1.0, 0.7);
  col += through * uSunColor * 0.3183 * back * tv * (1.0 - inner * 0.85) * 0.6 * thin;
  return col;
}`,Ix=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
${Rf}
${Cf}
uniform sampler2DArray uLeaves;
uniform sampler2DArray uLeavesB;
uniform float uLeafLayer;
uniform float uLeafTile;     // sprays per card edge: 1 for ordinary trees, more for the colossal one
in vec3 vWorld; in vec3 vNormal; in vec2 vUv; in vec3 vLeaf;
void main() {
  vec2 uvt = vUv * uLeafTile, dux = dFdx(uvt), duy = dFdy(uvt);
  vec4 t = textureGrad(uLeaves, vec3(fract(uvt), uLeafLayer), dux, duy);
  vec4 tb = textureGrad(uLeavesB, vec3(fract(uvt), uLeafLayer), dux, duy);
#ifdef LEAF_TILED
  // A second layer of sprays, turned and shifted half a tile, fills the gaps between the
  // first so the tiles never line up into rows of dots.
  vec2 uv2 = uvt.yx * 1.31 + 0.5;
  vec4 t2 = textureGrad(uLeaves, vec3(fract(uv2), uLeafLayer), dux.yx * 1.31, duy.yx * 1.31);
  if (t2.a > t.a) { t = t2; tb = textureGrad(uLeavesB, vec3(fract(uv2), uLeafLayer), dux.yx * 1.31, duy.yx * 1.31); tb.rg = tb.gr; }
#endif
  vec3 dpx = dFdx(vWorld), dpy = dFdy(vWorld);
  // Far crowns keep more of each card so they stay full instead of thinning into specks.
#if defined(BAKE_ALBEDO) || defined(BAKE_NORMAL)
  if (t.a < 0.22) discard;
#elif defined(FIXED_ALPHA)
  // Hanging curtains: the outline is torn by noise in world space rather than by the texture,
  // so with distance the sprays can fill in (no speckle from minified cut-outs) without the
  // ribbon turning into a rectangle.
  float tilesPerPixel = length(dux) + length(duy);
  float side = min(vUv.x - 0.1, 0.9 - vUv.x) * 2.5;
  float rag = vnoise(vWorld.xy * 0.9 + vWorld.z * 0.7);
  if (side < 0.12 + 0.55 * rag * rag) discard;
  if (t.a < mix(0.36, 0.08, smoothstep(0.006, 0.03, tilesPerPixel))) discard;
#else
  if (t.a < mix(0.4, 0.2, saturate(vTreeDist / 110.0))) discard;
#endif
  lodFade();
  // Per-tree and per-card colour drift.
  vec3 alb = t.rgb * mix(vec3(0.8, 0.86, 0.92), vec3(1.18, 1.07, 0.94), vLeaf.z) * (0.84 + 0.3 * vLeaf.y);
  // Some sprays of a red or pink crown turn toward orange and peach, as real crowns do.
  alb.g += 0.3 * alb.r * step(alb.g, alb.r * 0.62) * smoothstep(0.58, 0.95, fract(vLeaf.y * 7.31 + vLeaf.z));
#ifdef LEAF_ROSE
  alb *= vec3(1.1, 0.8, 0.98);       // the great tree: a deeper rose that stays pink in warm light
#endif
  vec3 Nc = normalize(vNormal);
  // Each leaf leans its own way: tilt the crown normal by the baked leaf normal, using the
  // card's frame rebuilt from screen-space derivatives.
  float det = dux.x * duy.y - duy.x * dux.y;
  vec3 T = (dpx * duy.y - dpy * dux.y) * sign(det), Bt = (dpy * dux.x - dpx * duy.x) * sign(det);
  vec2 tl = (tb.rg - 0.5) * 2.0;
  vec3 N = normalize(Nc + (normalize(T + 1e-9) * tl.x + normalize(Bt + 1e-9) * tl.y) * 0.85);
#ifdef BAKE_ALBEDO
  gl_FragColor = vec4(alb, 1.0); return;
#endif
#ifdef BAKE_NORMAL
  gl_FragColor = vec4(normalize(mix(Nc, N, 0.6)) * 0.5 + 0.5, 1.0 - vLeaf.x * 0.9); return;
#endif
  vec3 V = normalize(cameraPosition - vWorld);
  gl_FragColor = vec4(shadeLeaves(alb, Nc, N, V, vWorld, vLeaf.x, tb.b), 1.0);
}`,Lx=`
in vec4 iTree;     // xyz position, w scale
in vec4 iParam;    // x yaw, y seed, z atlas row, w quad size (m, unscaled)
out vec2 vUv; out vec3 vWorld; out vec4 vInfo; out float vTreeDist;
void main() {
  vec3 toCam = cameraPosition - iTree.xyz;
  vTreeDist = length(toCam);
  vec2 dir = normalize(toCam.xz);
  vec3 right = vec3(dir.y, 0.0, -dir.x);
  float size = iParam.w * iTree.w;
  vec3 wp = iTree.xyz + right * position.x * size * 0.5 + vec3(0.0, position.y * size, 0.0);
  // Pick the baked view closest to where the camera sits in the tree's own frame.
  float phi = atan(dir.y, dir.x) + iParam.x;
  float frame = mod(floor(phi / 6.2831853 * ${ss}.0 + 0.5), ${ss}.0);
  vUv = vec2((frame + position.x * 0.5 + 0.5) / ${ss}.0, position.y);
  vWorld = wp;
  vInfo = vec4(iParam.x, iParam.y, iParam.z, frame);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`,Dx=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
${Cf}
uniform sampler2D uImpA;
uniform sampler2D uImpB;
uniform float uRows;
uniform float uFrame;
in vec2 vUv; in vec3 vWorld; in vec4 vInfo; in float vTreeDist;
void main() {
  vec2 uv = vec2(vUv.x, (vInfo.z + clamp(vUv.y, 0.004, 0.996)) / uRows);
  vec4 a = texture(uImpA, uv);
  if (a.a < 0.5) discard;
  // Hand over from the mid-detail mesh.
  if (ign(gl_FragCoord.xy + uFrame * 5.588) > (vTreeDist - ${(tl-10).toFixed(1)}) / 10.0) discard;
  vec4 b = texture(uImpB, uv);
  vec3 n = normalize(b.xyz * 2.0 - 1.0);
  float c = cos(vInfo.x), s = sin(vInfo.x);
  vec3 N = vec3(c * n.x + s * n.z, n.y, -s * n.x + c * n.z);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 alb = a.rgb * mix(vec3(0.78, 0.84, 0.92), vec3(1.2, 1.08, 0.94), vInfo.y);
  gl_FragColor = vec4(shadeLeaves(alb, N, N, V, vWorld, 1.0 - b.a, 0.8), 1.0);
}`,Nx=`
${nl}
void main() {
  vec3 wp = treeRotate(position) * iTree.w + iTree.xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp + windOffset(wp), 1.0);
}`,Fx=`
${nl}
out vec2 vUv;
void main() {
  vec3 wp = treeRotate(position) * iTree.w + iTree.xyz;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp + windOffset(wp), 1.0);
}`,Ux=`
precision highp sampler2DArray;
uniform sampler2DArray uLeaves;
uniform float uLeafLayer;
in vec2 vUv;
void main() { if (texture(uLeaves, vec3(vUv, uLeafLayer)).a < 0.4) discard; }`,Ox=`
in vec4 iTree; in vec4 iParam;
uniform vec3 uSunDir;
uniform vec3 uCamPos;
uniform float uSkipNear;
out vec2 vUv; out float vRow;
void main() {
  // In the camera cascades, trees close enough to be real meshes are left out here.
  if (uSkipNear > 0.0 && distance(iTree.xyz, uCamPos) < uSkipNear) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 dir = normalize(uSunDir.xz);
  vec3 right = vec3(dir.y, 0.0, -dir.x);
  float size = iParam.w * iTree.w;
  vec3 wp = iTree.xyz + right * position.x * size * 0.5 + vec3(0.0, position.y * size, 0.0);
  float phi = atan(dir.y, dir.x) + iParam.x;
  float frame = mod(floor(phi / 6.2831853 * 8.0 + 0.5), 8.0);
  vUv = vec2((frame + position.x * 0.5 + 0.5) / 8.0, position.y);
  vRow = iParam.z;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`,zx=`
uniform sampler2D uImpA;
uniform float uRows;
in vec2 vUv; in float vRow;
void main() { if (texture(uImpA, vec2(vUv.x, (vRow + clamp(vUv.y, 0.004, 0.996)) / uRows)).a < 0.5) discard; }`;function ja(n,e={}){let t=new Ut;return t.setAttribute("position",new Ft(n.position,3)),t.setAttribute("normal",new Ft(n.normal,3)),t.setAttribute("uv",new Ft(n.uv,2)),t.setAttribute("aWind",new Ft(n.wind,3)),n.leaf&&t.setAttribute("aLeaf",new Ft(n.leaf,2)),t.setIndex(new Ft(n.index,1)),Object.assign(t,e),t}var Vc=Ii?150:84,Qa=48,el={ember:[.8,.72,.7],blossom:[.62,.52,.52],elder:[1.25,1.2,1.15],cypress:[.95,.72,.6],green:[.9,.85,.75]},il=class{constructor(e,t){this.pipe=e,this.terrain=t;let i=e.renderer,s=e.globals;this.group=new it,this.wind=new U(.7,0,.35);let r=Af(i,Ii?1024:512);this.leafAtlas=r.a,this.leafAtlasB=r.b,this.bark=new Fn(i).bake([{name:"bark",code:Tx,bump:12}],512);let o={...e.lit(),uWind:{value:this.wind}},a=e.depthDefines;this.shared=o;let l=(d,p,v={})=>new Ge({vertexShader:Rx,fragmentShader:Cx,defines:{...a,...v},uniforms:{...o,uBarkA:{value:this.bark.a},uBarkB:{value:this.bark.b},uBarkTint:{value:new U(...d)},uFade:{value:new Ee(...p)}}}),c=(d,p,v={},m=1)=>new Ge({vertexShader:Px,fragmentShader:Ix,defines:{...a,...v},side:At,uniforms:{...o,uLeaves:{value:this.leafAtlas},uLeavesB:{value:this.leafAtlasB},uLeafLayer:{value:d},uLeafTile:{value:m},uFade:{value:new Ee(...p)}}}),h=new Ge({vertexShader:Nx,fragmentShader:"void main() {}",uniforms:o,colorWrite:!1}),u={},f=d=>u[d]??=new Ge({vertexShader:Fx,fragmentShader:Ux,side:At,colorWrite:!1,uniforms:{...o,uLeaves:{value:this.leafAtlas},uLeafLayer:{value:d}}});this._mkWood=l,this._mkLeaf=c,this.variants=Ax.map(([d,p],v)=>{let m=Ja(d,p*17+v),g=Br[d].leaf,x=[{max:Ii?260:96,wood:Hr(m,2,[9,6,4,3]),leaves:kr(m,1,1),fade:[0,Gr-10]},{max:Ii?2400:768,wood:Hr(m,1,[6,4,3,3]),leaves:kr(m,.2,1.75),fade:[Gr,tl-10]}].map((S,w)=>{let _=new lt(new Float32Array(S.max*4),4),b=new lt(new Float32Array(S.max*4),4);_.setUsage(Ln),b.setUsage(Ln);let E=[[S.wood,l(el[d],S.fade)],[S.leaves,c(g,S.fade)]].map(([R,C],L)=>{let N=ja(R);N.setAttribute("iTree",_),N.setAttribute("iParam",b),N.instanceCount=0;let P=new De(N,C);return P.frustumCulled=!1,P.matrixAutoUpdate=!1,this.group.add(P),w===0&&e.shadows.addCaster(P,L===0?h:f(g)),P});return{...S,iTree:_,iParam:b,meshes:E,count:0}}),M=Math.max(m.crownRadius*1.05,1.5),y=Math.max(m.height+1.2,M*2)*1.04;return{species:d,tree:m,layer:g,lods:x,size:y}}),this._bakeImpostors(l,c),this.trees=[],this.chunks=new Map}_bakeImpostors(e,t){let i=this.pipe.renderer,s=this.variants.length,r=d=>{let p=new ht(ss*Li,s*Li,{depthBuffer:!0,type:Qe,format:It,generateMipmaps:!0,minFilter:bt,magFilter:$e});return p.texture.colorSpace=d?Vt:Qt,p};this.impA=r(!0),this.impB=r(!1);let o=()=>{let d=new lt(new Float32Array([0,0,0,1]),4),p=new lt(new Float32Array([0,.5,0,0]),4);return[d,p]},a=new jt(-1,1,1,-1,.1,200),l=this.wind.clone();this.wind.set(0,0,0);let c=new Xe;i.getClearColor(c);let h=i.getClearAlpha();for(let[d,p,v]of[[this.impA,{BAKE_ALBEDO:1},0],[this.impB,{BAKE_NORMAL:1},8421631]])i.setRenderTarget(d),i.setClearColor(v,0),i.clear(!0,!0,!1),this.variants.forEach((m,g)=>{let[x,M]=o(),y=new zi,S=[e(el[m.species],[0,0],p),t(m.layer,[0,0],p)];[m.lods[0].wood,m.lods[0].leaves].forEach((_,b)=>{let E=ja(_);E.setAttribute("iTree",x),E.setAttribute("iParam",M),E.instanceCount=1;let R=new De(E,S[b]);R.frustumCulled=!1,y.add(R)});let w=m.size/2;a.left=-w,a.right=w,a.bottom=0,a.top=m.size,a.updateProjectionMatrix();for(let _=0;_<ss;_++){let b=_/ss*Math.PI*2;a.position.set(Math.cos(b)*80,0,Math.sin(b)*80),a.up.set(0,1,0),a.lookAt(0,0,0),a.position.y=0,a.updateMatrixWorld(),d.viewport.set(_*Li,g*Li,Li,Li),d.scissor.set(_*Li,g*Li,Li,Li),d.scissorTest=!0,i.setRenderTarget(d),i.render(y,a)}S.forEach(_=>_.dispose())}),d.scissorTest=!1,d.viewport.set(0,0,ss*Li,s*Li);i.setClearColor(c,h),i.setRenderTarget(null),this.wind.copy(l),this.impMaterial=new Ge({vertexShader:Lx,fragmentShader:Dx,defines:this.pipe.depthDefines,uniforms:{...this.shared,uImpA:{value:this.impA.texture},uImpB:{value:this.impB.texture},uRows:{value:s}}});let u=d=>new Ge({vertexShader:Ox,fragmentShader:zx,colorWrite:!1,uniforms:{uSunDir:this.pipe.globals.uSunDir,uImpA:{value:this.impA.texture},uRows:{value:s},uCamPos:this.pipe.camUniforms.uCamPos,uSkipNear:{value:d}}});this.impDepth=u(0),this.impDepthCsm=u(Gr-6);let f=new Tt;f.setAttribute("position",new Ft(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),f.setIndex([0,1,2,0,2,3]),this.impQuad=f}addGreatTree(e,t,i){let s=Ja("great",4),r=c=>new lt(new Float32Array(c),4),o=r([e,t,i,1]),a=r([.6,.35,Br.great.leaf,0]),l=[[Hr(s,3,[14,9,6,4]),this._mkWood(el.elder,[0,0])],[kr(s,1,1),this._mkLeaf(Br.great.leaf,[0,0],{LEAF_TILED:1,LEAF_ROSE:1},4)]];for(let[c,h]of l){let u=ja(c);u.setAttribute("iTree",o),u.setAttribute("iParam",a),u.instanceCount=1;let f=new De(u,h);f.frustumCulled=!1,f.matrixAutoUpdate=!1,this.group.add(f)}return s}trunkColliders(e,t=1100){let i=0;for(let s of this.trees){if(Math.abs(s.x)>t||Math.abs(s.z)>t)continue;let r=this.variants[s.v],o=r.tree.branches[0],a=Math.cos(s.yaw),l=Math.sin(s.yaw),c=h=>[s.x+(a*h[0]+l*h[2])*s.s,s.y+h[1]*s.s,s.z+(-l*h[0]+a*h[2])*s.s];for(let h=0;h<o.pts.length-1&&!(o.pts[h][1]*s.s>5);h++)e(c(o.pts[h]),c(o.pts[h+1]),Math.max(o.radii[h],o.radii[h+1])*s.s*.94),i++;r.species==="cypress"&&(e([s.x,s.y+.4,s.z],[s.x,s.y+5,s.z],.62*s.s),i++)}return i}populate(e=()=>!1,t=[]){let i=this.terrain,s=Ct(90210),r={};this.variants.forEach((c,h)=>{(r[c.species]??=[]).push(h)});let o=c=>{let h=r[c];return h[Math.floor(s()*h.length)]},a=this.trees,l=(c,h,u,f)=>{for(let d=-c;d<c;d+=h)for(let p=-c;p<c;p+=h){let v=p+s()*h,m=d+s()*h,g=s(),x=s(),M=s(),y=s();if(Math.max(Math.abs(v),Math.abs(m))<u||f&&v*v+m*m>c*c)continue;let S=i.heightAt(v,m);if(S<1.3||S>900)continue;let w=f?6:1.6,_=i.heightAt(v+w,m)-i.heightAt(v-w,m),b=i.heightAt(v,m+w)-i.heightAt(v,m-w);if(Math.hypot(_,b)/(2*w)>.42)continue;let E=ki(v/170,m/170,3,501)*.5+.5,R=S<62,C=R?xi(.4,.62,E)*.7:xi(.5,.7,E)*.5;if(C=Math.max(C,.03)*(f?1.6:1),g>C||e(v,m))continue;let L=ki(v/290,m/290,2,777)*.5+.5,N;x<.12?N="cypress":R?N=M<.9?"green":M<.94?"ember":M<.97?"elder":"blossom":L<.4?N=M<.5?"ember":M<.88?"green":"elder":L<.55?N=M<.5?"blossom":M<.8?"green":"ember":N=M<.68?"green":M<.86?"elder":"blossom",a.push({x:v,y:S-.15,z:m,s:.8+.5*y,yaw:s()*6.283,seed:s(),v:o(N)})}};l(1e3,7.5,0,!1),l(4600,15,1e3,!0);for(let c of t)a.push({x:c.x,y:i.heightAt(c.x,c.z)-.15,z:c.z,s:c.scale??1,yaw:s()*6.283,seed:s(),v:o(c.species)});return this._buildChunks(),a.length}_buildChunks(){this.chunkSize=128;for(let i of this.trees){let s=Math.floor(i.x/128)+","+Math.floor(i.z/128),r=this.chunks.get(s);r||(r={cx:Math.floor(i.x/128),cz:Math.floor(i.z/128),list:[]},this.chunks.set(s,r)),r.list.push(i)}let t=new Map;for(let i of this.trees){let s=Math.max(Math.abs(i.x),Math.abs(i.z))<1024?512:1536,r=s+":"+Math.floor(i.x/s)+","+Math.floor(i.z/s);(t.get(r)??t.set(r,[]).get(r)).push(i)}for(let i of t.values()){let s=i.length,r=new Float32Array(s*4),o=new Float32Array(s*4),a=new oi;i.forEach((h,u)=>{let f=this.variants[h.v];r.set([h.x,h.y,h.z,h.s],u*4),o.set([h.yaw,h.seed,h.v,f.size],u*4),a.expandByPoint(Wc.set(h.x,h.y,h.z)),a.expandByPoint(Wc.set(h.x,h.y+f.size*h.s,h.z))});let l=new Ut;l.setAttribute("position",this.impQuad.getAttribute("position")),l.setIndex(this.impQuad.getIndex()),l.setAttribute("iTree",new lt(r,4)),l.setAttribute("iParam",new lt(o,4)),l.instanceCount=s,l.boundingSphere=a.getBoundingSphere(new Mi),l.boundingSphere.radius+=30;let c=new De(l,this.impMaterial);c.matrixAutoUpdate=!1,this.group.add(c),this.pipe.shadows.addCaster(c,this.impDepthCsm,{dynamic:!0,fixed:!0,staticMat:this.impDepth})}}addShrubs(e){let t=this.terrain,i=Ct(60611),s=Qa,r=[[4,.62],[1,.2],[2,.18]];this.shrubs=r.map(([c],h)=>{let u=Ja("shrub",301+h*7),f=Ii?900:320,d=new lt(new Float32Array(f*4),4),p=new lt(new Float32Array(f*4),4);d.setUsage(Ln),p.setUsage(Ln);let v=[0,Vc-12],m=[[Hr(u,1,[5,4,3,3]),this._mkWood(el.green,v)],[kr(u,1,1),this._mkLeaf(c,v)]].map(([g,x])=>{let M=ja(g);M.setAttribute("iTree",d),M.setAttribute("iParam",p),M.instanceCount=0;let y=new De(M,x);return y.frustumCulled=!1,y.matrixAutoUpdate=!1,y.visible=!1,this.group.add(y),y});return{layer:c,iTree:d,iParam:p,meshes:m,count:0,max:f}}),this.shrubCells=new Map,this._listPos=null;let o=6.5,a=1e3,l=0;for(let c=-a;c<a;c+=o)for(let h=-a;h<a;h+=o){let u=h+i()*o,f=c+i()*o,d=i(),p=i(),v=i(),m=t.heightAt(u,f);if(m<1.6||m>300)continue;let g=1.5,x=t.heightAt(u+g,f)-t.heightAt(u-g,f),M=t.heightAt(u,f+g)-t.heightAt(u,f-g);if(Math.hypot(x,M)/(2*g)>.4)continue;let y=ki(u/170,f/170,3,501)*.5+.5,S=xi(.36,.5,y)*(1-xi(.6,.8,y));if(d>.03+.3*S||e(u,f))continue;let w=p<r[0][1]?0:p<r[0][1]+r[1][1]?1:2,_=Math.floor(u/s)+","+Math.floor(f/s),b=this.shrubCells.get(_);b||this.shrubCells.set(_,b=[]),b.push({x:u,y:m-.06,z:f,s:.7+.75*v,yaw:i()*6.283,seed:i(),k:w}),l++}return l}addShrubAt(e,t,i,s=.6,r=1){let o=Math.floor(e/Qa)+","+Math.floor(i/Qa),a=this.shrubCells.get(o);a||this.shrubCells.set(o,a=[]),a.push({x:e,y:t,z:i,s,yaw:(e*12.9898+i*78.233)%6.283,seed:Math.abs(Math.sin(e*3.7+i*1.3)),k:r}),this._listPos=null}_updateShrubs(e){for(let o of this.shrubs)o.count=0;let t=Qa,i=Math.ceil((Vc+4)/t),s=Math.floor(e.x/t),r=Math.floor(e.z/t);for(let o=-i;o<=i;o++)for(let a=-i;a<=i;a++){let l=this.shrubCells.get(s+a+","+(r+o));if(l)for(let c of l){if(Math.hypot(c.x-e.x,c.y-e.y,c.z-e.z)>Vc+2)continue;let h=this.shrubs[c.k];if(h.count>=h.max)continue;let u=h.count*4;h.iTree.array[u]=c.x,h.iTree.array[u+1]=c.y,h.iTree.array[u+2]=c.z,h.iTree.array[u+3]=c.s,h.iParam.array[u]=c.yaw,h.iParam.array[u+1]=c.seed,h.iParam.array[u+2]=h.layer,h.iParam.array[u+3]=0,h.count++}}for(let o of this.shrubs){for(let a of o.meshes)a.geometry.instanceCount=o.count,a.visible=o.count>0;if(o.count)for(let a of[o.iTree,o.iParam])a.clearUpdateRanges(),a.addUpdateRange(0,o.count*4),a.needsUpdate=!0}}update(e){let t=Wc.setFromMatrixPosition(e.matrixWorld);if(this._listPos&&t.distanceToSquared(this._listPos)<1.44&&this._listTrees===this.trees.length)return;(this._listPos??=new U).copy(t),this._listTrees=this.trees.length,this.shrubs&&this._updateShrubs(t);for(let a of this.variants)for(let l of a.lods)l.count=0;let i=this.chunkSize,s=Math.ceil((tl+10)/i),r=Math.floor(t.x/i),o=Math.floor(t.z/i);for(let a=-s;a<=s;a++)for(let l=-s;l<=s;l++){let c=this.chunks.get(r+l+","+(o+a));if(c)for(let h of c.list){let u=Math.hypot(h.x-t.x,h.y-t.y,h.z-t.z);if(u>tl+4)continue;let f=this.variants[h.v];for(let d=0;d<2;d++){if(d===0?u>Gr+2:u<Gr-12)continue;let p=f.lods[d];if(p.count>=p.max)continue;let v=p.count*4;p.iTree.array[v]=h.x,p.iTree.array[v+1]=h.y,p.iTree.array[v+2]=h.z,p.iTree.array[v+3]=h.s,p.iParam.array[v]=h.yaw,p.iParam.array[v+1]=h.seed,p.iParam.array[v+2]=f.layer,p.iParam.array[v+3]=0,p.count++}}}for(let a of this.variants)for(let l of a.lods){for(let c of l.meshes)c.geometry.instanceCount=l.count,c.visible=l.count>0;if(l.count)for(let c of[l.iTree,l.iParam])c.clearUpdateRanges(),c.addUpdateRange(0,l.count*4),c.needsUpdate=!0}}},Wc=new U;var mn=16,gn=32,Pf=`
uniform sampler2D uNCore;
uniform sampler2D uNoise;
uniform sampler2D uPathTex;
uniform vec3 uWind;
uniform float uTime;
uniform float uFadeDist;
uniform vec4 uPools[7];     // xz: centre, z: radius, w: water level of each mesa-top pool
${qa}
// x: height above sea level, y: growth 0..1 (0 = nothing grows here), z: macro tone,
// w: meadow family (lush to dry). clover is set to how much of a low clover patch this is.
float gClover;
vec3 gShade;
vec4 groundInfo(vec2 xz) {
  float h = terrainHeight(xz);
  vec4 nm = textureLod(uNCore, xz / CORE_SIZE + 0.5, 0.0);
  vec4 n1 = textureLod(uNoise, xz / 410.0, 0.0);
  vec4 n2 = textureLod(uNoise, xz / 57.0 + 0.31, 0.0);
  float cliff = smoothstep(0.3, 0.7, nm.a + (n2.r - 0.5) * 0.35);
  float soil = smoothstep(0.66, 0.8, n2.r);
  // Grass comes down close to the lake shore; nothing grows under the water of a pool.
  float grow = (1.0 - smoothstep(0.02, 0.2, cliff)) * smoothstep(0.7, 1.5, h) * (1.0 - soil * 0.85);
  for (int i = 0; i < 7; i++) {
    if (h < uPools[i].w + 0.25 && distance(xz, uPools[i].xy) < uPools[i].z + 8.0) grow = 0.0;
  }
  grow *= step(max(abs(xz.x), abs(xz.y)), CORE_SIZE * 0.45);
  grow *= 1.0 - smoothstep(0.25, 0.7, textureLod(uPathTex, xz / CORE_SIZE + 0.5, 0.0).r);
  vec4 pn = textureLod(uNoise, xz / 13.0 + 0.7, 0.0);
  gClover = meadowClover(pn.g);
  gShade = meadowShade(pn.b, n2.g);
  return vec4(h, grow, n1.r, meadowFamily(n1, n2, pn.r));
}
// One unfiltered shadow lookup is plenty for a blade of grass.
float coverShadow(vec3 p) {
  float v = terrainSunVis(p) * cloudShadow(p);
  for (int i = 0; i < 2; i++) {
    vec4 c = uCsmMat[i] * vec4(p, 1.0);
    if (max(abs(c.x), abs(c.y)) < 0.96) { vec2 uv = c.xy * 0.5 + 0.5; uv.x = (uv.x + float(i)) * 0.5; return v * shadowTap(uShadowCsm, vec3(uv, c.z + 0.002)); }
  }
  vec4 c = uStaticMat * vec4(p, 1.0);
  if (max(abs(c.x), abs(c.y)) < 0.995) v *= shadowTap(uShadowStatic, vec3(c.xy * 0.5 + 0.5, c.z + 0.003));
  return v;
}
vec2 windBend(vec2 xz, float stiff) {
  vec2 wd = uWind.xz;
  float wave = sin(uTime * 1.1 - dot(xz, wd) * 0.22) * 0.5 + sin(uTime * 2.3 + dot(xz, vec2(0.31, 0.17))) * 0.25;
  return wd * (0.22 + 0.3 * wave) * stiff + vec2(sin(uTime * 3.1 + xz.x * 1.7), cos(uTime * 2.7 + xz.y * 1.9)) * 0.04;
}`,Bx=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
${Pf}
in vec4 iBlade;     // xy: position inside the cell, zw: random
out vec3 vColor;
void main() {
  vec3 origin = modelMatrix[3].xyz;
  vec2 xz = origin.xz + iBlade.xy;
  float bi = position.z;
  vec2 rr = hash22(xz * 3.17 + bi * 7.1);
  xz += (hash22(xz + bi * 1.9) - 0.5) * 0.5;
  vec4 gi = groundInfo(xz);
  float dist = distance(vec3(xz.x, gi.x, xz.y), cameraPosition);
  float fade = 1.0 - smoothstep(uFadeDist * 0.72, uFadeDist, dist);
  float scale = gi.y * fade * step(iBlade.z, gi.y + 0.15);
  if (scale < 0.02) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vColor = vec3(0.0); return; }

  float t = position.y;
  // Taller where the meadow is lush, cropped short in the clover.
  float height = (0.13 + 0.2 * gi.z + 0.2 * smoothstep(0.35, 0.8, gi.w) + 0.3 * rr.x * rr.x * rr.x) * (0.55 + 0.45 * scale) * mix(1.0, 0.6, gClover);
  float width = 0.019 * (1.0 + dist * 0.11) * mix(1.0, 1.6, gClover);
  float yaw = rr.y * 6.2831853;
  vec2 dir = vec2(cos(yaw), sin(yaw));
  // Blades arch over under their own weight, the tall ones most.
  vec2 bend = (dir * (0.28 + 0.6 * rr.x) + windBend(xz, 1.0)) * t * t;
  float droop = 1.0 - 0.3 * min(dot(bend, bend), 1.6);
  vec3 p = vec3(xz.x, gi.x, xz.y) + vec3(bend.x, t * droop, bend.y) * height;
  // Full for most of its length, drawn to a point only at the tip.
  p += vec3(-dir.y, 0.0, dir.x) * position.x * width * (1.0 - t * t * 0.9);

  // Lighting per vertex: sun through and onto the blade, sky from above, dark at the root.
  vec3 base = vec3(xz.x, gi.x + 0.15, xz.y);
  vec3 V = normalize(cameraPosition - p);
  float vis = coverShadow(base + uSunDir * 0.3);
  vec3 tip = meadowTip(gi.w, rr);
  // A few dry straws stand in any patch; clover is darker and bluer.
  tip = mix(tip, vec3(0.36, 0.31, 0.14), step(0.94, rr.x) * 0.8);
  tip = mix(tip, tip * vec3(0.62, 0.92, 0.78), gClover) * gShade;
  vec3 root = tip * vec3(0.58, 0.66, 0.6);
  vec3 alb = mix(root, tip, t) * mix(vec3(0.82, 0.9, 0.8), vec3(1.16, 1.08, 0.94), gi.z);
  vec3 N = normalize(vec3(bend.x * 0.6, 1.0, bend.y * 0.6));
  float ndl = saturate(dot(N, uSunDir)) * 0.55 + 0.25;
  float back = pow(saturate(dot(-V, uSunDir)), 2.0) * t;
  vec3 col = alb * uSunColor * 0.3183 * vis * (ndl + back * 1.3);
  col += alb * (shIrradiance(vec3(0.0, 1.0, 0.0)) + bounceLight(vec3(0.0, 1.0, 0.0))) * mix(0.74, 1.0, t);
  col += alb * lampLight(p, vec3(0.0, 1.0, 0.0));
  vColor = col;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,Hx=`
in vec3 vColor;
void main() { gl_FragColor = vec4(vColor, 1.0); }`,kx=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
${Pf}
in vec4 iBlade;
out vec3 vLight; out vec3 vTint; out vec3 vUvl; out float vBack;
void main() {
  vec3 origin = modelMatrix[3].xyz;
  vec2 xz = origin.xz + iBlade.xy;
  vec4 gi = groundInfo(xz);
  vec3 rr = hash32(xz * 2.31);
  // Flowers gather in drifts; a few strays grow everywhere.
  float drift = smoothstep(0.5, 0.68, textureLod(uNoise, xz / 73.0 + 0.6, 0.0).b);
  float want = max(drift, 0.06);
  float dist = distance(vec3(xz.x, gi.x, xz.y), cameraPosition);
  float fade = 1.0 - smoothstep(uFadeDist * 0.75, uFadeDist, dist);
  if (gi.y < 0.5 || iBlade.z > want || fade < 0.02) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }

  // Colour families share whole drifts: lupin, poppy, daisy, bellflower.
  float fam = fract(textureLod(uNoise, xz / 131.0 + 0.2, 0.0).g * 3.7 + rr.z * 0.25);
  float layer = fam < 0.34 ? 5.0 : fam < 0.6 ? 7.0 : fam < 0.82 ? 6.0 : 8.0;
  float size = (layer == 5.0 ? 0.62 + 0.4 * rr.x : 0.38 + 0.3 * rr.x) * fade;
  float yaw = rr.y * 6.2831853 + position.z * 1.5708;      // second card at right angles
  vec2 dir = vec2(cos(yaw), sin(yaw));
  float t = position.y;
  vec2 bend = windBend(xz, 0.6) * t * t * 0.5;
  vec3 p = vec3(xz.x, gi.x - 0.03, xz.y) + vec3(dir.x * position.x * 0.5, t, dir.y * position.x * 0.5) * size + vec3(bend.x, 0.0, bend.y);

  vTint = vec3(0.9 + 0.2 * rr.z);
  vUvl = vec3(position.x * 0.5 + 0.5, t, layer);
  vec3 base = vec3(xz.x, gi.x + 0.2, xz.y);
  vec3 V = normalize(cameraPosition - p);
  float vis = coverShadow(base + uSunDir * 0.3);
  vLight = uSunColor * 0.3183 * vis * 0.75 + shIrradiance(vec3(0.0, 1.0, 0.0)) * mix(0.45, 1.0, t);
  vBack = pow(saturate(dot(-V, uSunDir)), 2.0) * vis;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,Gx=`
precision highp sampler2DArray;
uniform sampler2DArray uLeaves;
uniform vec3 uSunColor;
in vec3 vLight; in vec3 vTint; in vec3 vUvl; in float vBack;
void main() {
  vec4 t = texture(uLeaves, vUvl);
  if (t.a < 0.42) discard;
  vec3 alb = t.rgb * vTint;
  gl_FragColor = vec4(alb * (vLight + uSunColor * 0.3183 * vBack * 0.7), 1.0);
}`,sl=class{constructor(e,t,i,s,r={}){this.pipe=e,this.radius=r.radius??72,this.n=Math.ceil(this.radius*2/mn);let o=Ct(4242),a=e.depthDefines;this.fade={value:this.radius};let l={...e.lit(),uNCore:t.surfaceUniforms.uNCore,uNoise:t.surfaceUniforms.uNoise,uPathTex:t.surfaceUniforms.uPathTex,uWind:{value:s},uFadeDist:this.fade,uPools:{value:dn.map(S=>new Be(S.x,S.z,S.r,S.level))}},c=[],h=[];for(let S=0;S<3;S++){let w=S*5;c.push(-1,0,S,1,0,S,-1,.58,S,1,.58,S,0,1,S),h.push(w,w+1,w+2,w+1,w+3,w+2,w+2,w+3,w+4)}let u=Math.round(mn*mn*(r.density??15)),f=new Float32Array(u*4);for(let S=0;S<u;S++)f.set([o()*mn,o()*mn,o(),o()],S*4);let d=new lt(f,4),p=S=>{let w=new Ut;return w.setAttribute("position",new Ce(c,3)),w.setIndex(h),w.setAttribute("iBlade",d),w.instanceCount=S,w.boundingSphere=new Mi(new U(mn/2,0,mn/2),mn),w};this.grassGeo=[p(u),p(Math.round(u*.42)),p(Math.round(u*.17))],this.grassMat=new Ge({vertexShader:Bx,fragmentShader:Hx,uniforms:l,defines:a,side:At});let v=[],m=[];for(let S=0;S<2;S++){let w=S*4;v.push(-1,0,S,1,0,S,1,1,S,-1,1,S),m.push(w,w+1,w+2,w,w+2,w+3)}let g=Math.round(gn*gn*(r.flowerDensity??1.6)),x=new Float32Array(g*4);for(let S=0;S<g;S++)x.set([o()*gn,o()*gn,o(),o()],S*4);let M=new Ut;M.setAttribute("position",new Ce(v,3)),M.setIndex(m),M.setAttribute("iBlade",new lt(x,4)),M.instanceCount=g,M.boundingSphere=new Mi(new U(gn/2,0,gn/2),gn),this.flowerMat=new Ge({vertexShader:kx,fragmentShader:Gx,defines:a,side:At,uniforms:{...l,uLeaves:{value:i}}}),this.group=new it,this.cells=[];for(let S=0;S<this.n;S++)for(let w=0;w<this.n;w++){let _=new De(this.grassGeo[0],this.grassMat);this.group.add(_),this.cells.push({i:w,j:S,mesh:_,size:mn,n:this.n,grass:!0})}let y=Math.ceil(this.radius*2/gn)+1;for(let S=0;S<y;S++)for(let w=0;w<y;w++){let _=new De(M,this.flowerMat);this.group.add(_),this.cells.push({i:w,j:S,mesh:_,size:gn,n:y,grass:!1})}this.terrain=t}update(e){let t=Vx.setFromMatrixPosition(e.matrixWorld),i=this.scale??1;for(let s of this.cells){let r=s.size,o=s.n,a=Math.floor(t.x/r)-(o>>1),l=Math.floor(t.z/r)-(o>>1),c=a+((s.i-a)%o+o)%o,h=l+((s.j-l)%o+o)%o,u=c*r,f=h*r,d=u+r/2,p=f+r/2,v=this.terrain.heightAt(d,p),m=Math.hypot(d-t.x,p-t.z,v-t.y),g=m<this.radius*i+r&&v>.5;s.mesh.visible=g,g&&(s.grass&&(s.mesh.geometry=this.grassGeo[m<30*i?0:m<52*i?1:2]),s.mesh.position.set(u,v,f),s.mesh.updateMatrixWorld())}}},Vx=new U;var G={ASHLAR:0,MARBLE:1,GOLD:2,ROOF:3,PAVING:4,FRIEZE:5,GLASS:6,DARK:7},rl=Math.PI*2,Xt=class{constructor(){this.pos=[],this.nrm=[],this.mat=[],this.idx=[],this.m=new Ne,this.stack=[],this.matId=G.ASHLAR,this.flip=!1,this._v=new U,this._n=new U,this._nm=new Fe}get vertexCount(){return this.pos.length/3}get triCount(){return this.idx.length/3}push(){return this.stack.push(this.m.clone()),this}pop(){return this.m.copy(this.stack.pop()),this}translate(e,t,i){return this.m.multiply(Ws.makeTranslation(e,t,i)),this}rotateY(e){return this.m.multiply(Ws.makeRotationY(e)),this}rotateX(e){return this.m.multiply(Ws.makeRotationX(e)),this}rotateZ(e){return this.m.multiply(Ws.makeRotationZ(e)),this}scale(e,t,i){return this.m.multiply(Ws.makeScale(e,t,i)),this}shearYX(e){return this.m.multiply(Ws.set(1,0,0,0,e,1,0,0,0,0,1,0,0,0,0,1)),this}at(e,t,i,s,r){return this.push().translate(e,t,i),s&&this.rotateY(s),r(this),this.pop()}mat_(e){return this.matId=e,this}vert(e,t,i,s,r,o){let a=this._v.set(e,t,i).applyMatrix4(this.m);this._nm.getNormalMatrix(this.m);let l=this._n.set(s,r,o).applyMatrix3(this._nm).normalize();return this.pos.push(a.x,a.y,a.z),this.nrm.push(l.x,l.y,l.z),this.mat.push(this.matId),this.pos.length/3-1}tri(e,t,i){this.flip?this.idx.push(e,i,t):this.idx.push(e,t,i)}quad(e,t,i,s){let r=t[0]-e[0],o=t[1]-e[1],a=t[2]-e[2],l=s[0]-e[0],c=s[1]-e[1],h=s[2]-e[2],u=o*h-a*c,f=a*l-r*h,d=r*c-o*l,p=Math.hypot(u,f,d)||1;u/=p,f/=p,d/=p;let v=this.vert(e[0],e[1],e[2],u,f,d),m=this.vert(t[0],t[1],t[2],u,f,d),g=this.vert(i[0],i[1],i[2],u,f,d),x=this.vert(s[0],s[1],s[2],u,f,d);this.tri(v,m,g),this.tri(v,g,x)}triFlat(e,t,i){let s=t[0]-e[0],r=t[1]-e[1],o=t[2]-e[2],a=i[0]-e[0],l=i[1]-e[1],c=i[2]-e[2],h=r*c-o*l,u=o*a-s*c,f=s*l-r*a,d=Math.hypot(h,u,f)||1;h/=d,u/=d,f/=d,this.tri(this.vert(e[0],e[1],e[2],h,u,f),this.vert(t[0],t[1],t[2],h,u,f),this.vert(i[0],i[1],i[2],h,u,f))}box(e,t,i,s,r,o,a=""){let l=e+s,c=t+r,h=i+o;return a.includes("+x")||this.quad([l,t,h],[l,t,i],[l,c,i],[l,c,h]),a.includes("-x")||this.quad([e,t,i],[e,t,h],[e,c,h],[e,c,i]),a.includes("+y")||this.quad([e,c,h],[l,c,h],[l,c,i],[e,c,i]),a.includes("-y")||this.quad([e,t,i],[l,t,i],[l,t,h],[e,t,h]),a.includes("+z")||this.quad([e,t,h],[l,t,h],[l,c,h],[e,c,h]),a.includes("-z")||this.quad([l,t,i],[e,t,i],[e,c,i],[l,c,i]),this}cbox(e,t,i,s,r,o,a){return this.box(e-s/2,t,i-o/2,s,r,o,a)}lathe(e,t,{smooth:i=!0,a0:s=0,a1:r=rl,capTop:o=!1,capBottom:a=!1,phase:l=0}={}){let c=Math.abs(r-s-rl)<1e-6,h=e.length,u=e.map((d,p)=>{let v=e[Math.max(0,p-1)],m=e[Math.min(h-1,p+1)],g=m[0]-v[0],x=m[1]-v[1],M=Math.hypot(g,x)||1;return[x/M,-g/M]});for(let d=0;d<t;d++){let p=s+(r-s)*d/t+l,v=s+(r-s)*(d+1)/t+l,m=(p+v)/2;for(let g=0;g<h-1;g++){let[x,M]=e[g],[y,S]=e[g+1];if(x<1e-5&&y<1e-5)continue;let w=(N,P,O,H,B)=>{let K=Math.cos(O),k=Math.sin(O),Y=Math.cos(B),ee=Math.sin(B);return this.vert(N*K,P,N*k,u[H][0]*Y,u[H][1],u[H][0]*ee)},_=i?p:m,b=i?v:m,E=w(x,M,p,g,_),R=w(x,M,v,g,b),C=w(y,S,p,g+1,_),L=w(y,S,v,g+1,b);x>1e-5&&this.tri(E,L,R),y>1e-5&&this.tri(E,C,L)}}let f=(d,p)=>{let[v,m]=e[d];if(v<1e-5)return;let g=this.vert(0,m,0,0,p?1:-1,0);for(let x=0;x<t;x++){let M=s+(r-s)*x/t+l,y=s+(r-s)*(x+1)/t+l,S=this.vert(v*Math.cos(M),m,v*Math.sin(M),0,p?1:-1,0),w=this.vert(v*Math.cos(y),m,v*Math.sin(y),0,p?1:-1,0);p?this.tri(g,w,S):this.tri(g,S,w)}};return o&&f(h-1,!0),a&&f(0,!1),this}prism(e,t,i,s,r,o={}){return this.lathe([[e,i],[t,s]],r,{smooth:!1,phase:Math.PI/r,...o})}ribbon(e,t,i,s=!0){let r=e.length,o=s?r:r-1;for(let a=0;a<o;a++){let l=e[a],c=e[(a+1)%r];this.quad([l[0],l[1],t],[c[0],c[1],t],[c[0],c[1],i],[l[0],l[1],i])}return this}build(){let e=new Tt;return e.setAttribute("position",new Ce(this.pos,3)),e.setAttribute("normal",new Ce(this.nrm,3)),e.setAttribute("aMat",new Ce(this.mat,1)),e.setIndex(this.pos.length/3>65535?new $n(this.idx,1):new Yn(this.idx,1)),e.computeBoundingSphere(),e.computeBoundingBox(),e}},Ws=new Ne;function ol(n,e=1,t=12){let i=n/2,s=[];if(e<=.5){for(let h=0;h<=t;h++){let u=Math.PI*(1-h/t);s.push([Math.cos(u)*i,Math.sin(u)*i])}return s}let r=e*n,o=r-i,a=Math.sqrt(Math.max(r*r-o*o,0)),l=Math.atan2(a,-o),c=Math.floor(t/2);for(let h=0;h<=c;h++){let u=Math.PI+(l-Math.PI)*(h/c);s.push([o+Math.cos(u)*r,Math.sin(u)*r])}for(let h=c-1;h>=0;h--)s.push([-s[h][0],s[h][1]]);return s}function al(n,e=1){if(e<=.5)return n/2;let t=e*n,i=t-n/2;return Math.sqrt(Math.max(t*t-i*i,0))}function qs(n,e,t,i,s,r,o,a,l,c=1,h=12){let u=r/2,f=-r/2,d=o-a/2,p=o+a/2,v=ol(a,c,h).map(([g,x])=>[o+g,l+x]),m=(g,x)=>{let M=(y,S,w,_)=>x?n.quad([y[0],y[1],g],[S[0],S[1],g],[w[0],w[1],g],[_[0],_[1],g]):n.quad([_[0],_[1],g],[w[0],w[1],g],[S[0],S[1],g],[y[0],y[1],g]);d>e+1e-4&&M([e,i],[d,i],[d,s],[e,s]),t>p+1e-4&&M([p,i],[t,i],[t,s],[p,s]);for(let y=0;y<v.length-1;y++)M(v[y],v[y+1],[v[y+1][0],s],[v[y][0],s])};m(u,!0),m(f,!1),n.quad([d,i,u],[d,i,f],[d,l,f],[d,l,u]),n.quad([p,i,f],[p,i,u],[p,l,u],[p,l,f]);for(let g=0;g<v.length-1;g++){let x=v[g],M=v[g+1];n.quad([x[0],x[1],u],[x[0],x[1],f],[M[0],M[1],f],[M[0],M[1],u])}n.quad([e,s,u],[t,s,u],[t,s,f],[e,s,f]),n.quad([e,i,f],[e,i,u],[e,s,u],[e,s,f]),n.quad([t,i,u],[t,i,f],[t,s,f],[t,s,u])}function Xs(n,e,t,i,s,r,o=1,a=10){let l=e-s/2,c=e+s/2;n.quad([l,t,i],[c,t,i],[c,r,i],[l,r,i]);let h=ol(s,o,a).map(([u,f])=>[e+u,r+f]);for(let u=0;u<h.length-1;u++)n.triFlat([e,r,i],[h[u+1][0],h[u+1][1],i],[h[u][0],h[u][1],i])}function Qi(n,e,t,i,s,r,o,a,l,c=10){let h=ol(s+a*2,o,c).map(([v,m])=>[e+v,r+m]),u=ol(s,o,c).map(([v,m])=>[e+v,r+m]),f=i+l;for(let v=0;v<h.length-1;v++)n.quad([u[v][0],u[v][1],f],[u[v+1][0],u[v+1][1],f],[h[v+1][0],h[v+1][1],f],[h[v][0],h[v][1],f]),n.quad([h[v][0],h[v][1],f],[h[v+1][0],h[v+1][1],f],[h[v+1][0],h[v+1][1],i],[h[v][0],h[v][1],i]);let d=e-s/2,p=e+s/2;n.box(d-a,t,i,a,r-t,l,"-z"),n.box(p,t,i,a,r-t,l,"-z")}function rs(n,e,t,{sides:i=12,shaftMat:s=G.MARBLE,gold:r=!0}={}){let o=e,a=t;n.mat_(G.MARBLE).cbox(0,0,0,o*2.9,o*.5,o*2.9),n.mat_(s).lathe([[o*1.32,o*.5],[o*1.36,o*.72],[o*1.12,o*.86],[o*1.18,o*1.05],[o,o*1.25],[o*.98,a*.4],[o*.84,a-o*2.3]],i),n.mat_(r?G.GOLD:G.MARBLE).lathe([[o*.86,a-o*2.3],[o*.98,a-o*2.15],[o*.86,a-o*2]],i),n.mat_(G.MARBLE).lathe([[o*.84,a-o*2],[o*.92,a-o*1.5],[o*1.25,a-o*.75],[o*1.42,a-o*.45]],i),n.cbox(0,a-o*.45,0,o*3,o*.45,o*3)}function Vi(n,e,t,{sides:i=8,mat:s=G.ROOF,finial:r=!0}={}){let o=e,a=t;n.mat_(G.MARBLE).prism(o*1.12,o*1.12,0,o*.18,i,{capTop:!0}),s===G.ROOF?(n.mat_(G.ROOF).lathe([[o,o*.18],[o*.8,a*.16],[o*.5,a*.48]],i,{smooth:!1,phase:Math.PI/i}),n.mat_(G.GOLD).lathe([[o*.5,a*.48],[o*.56,a*.487],[o*.56,a*.5],[o*.485,a*.507],[o*.2,a*.84],[o*.045,a]],i,{smooth:!1,phase:Math.PI/i})):n.mat_(s).lathe([[o,o*.18],[o*.8,a*.16],[o*.5,a*.48],[o*.2,a*.84],[o*.045,a]],i,{smooth:!1,phase:Math.PI/i}),r&&(n.mat_(G.GOLD).lathe([[o*.1,a*.84],[o*.24,a*.86],[o*.24,a*.875],[o*.08,a*.89]],8),n.lathe([[o*.045,a],[o*.13,a+o*.14],[o*.16,a+o*.28],[o*.1,a+o*.42],[o*.022,a+o*.6],[o*.012,a+o*1.6],[0,a+o*1.8]],8))}function ll(n,e,{kind:t=1,sides:i=20,ribs:s=8,mat:r=G.MARBLE,lantern:o=!0}={}){let a=e,l=[],c=12,h=t===1?1.22:1;for(let u=0;u<=c;u++){let f=u/c*Math.PI*.5,d=t===1?1+.06*Math.sin(f*2):1;l.push([Math.cos(f)*a*d*(t===1?Math.pow(Math.cos(f),.12):1),Math.sin(f)*a*h])}if(l[c][0]=a*.05,n.mat_(G.MARBLE).lathe([[a*1.06,-a*.1],[a*1.09,-a*.03],[a*1.02,0]],i),n.mat_(r).lathe(l,i),s){n.mat_(G.GOLD);let u=l.map(([d,p])=>[d+a*.022,p]),f=.055;for(let d=0;d<s;d++)n.lathe(u,1,{a0:d/s*rl-f/2,a1:d/s*rl+f/2,smooth:!1})}if(o){let u=a*h;n.mat_(G.GOLD).lathe([[a*.1,u-a*.02],[a*.14,u+a*.05],[a*.07,u+a*.1],[a*.11,u+a*.2],[a*.03,u+a*.32],[a*.015,u+a*.75],[0,u+a*.82]],8)}return a*h}function vn(n,e,{height:t=1.05,detail:i=1}={}){let r=Math.max(1,Math.round(e/3.2)),o=e/r;n.mat_(G.MARBLE),n.box(0,0,-.17,e,.14,.34),n.box(0,t-.16,-.2,e,.16,.4);for(let a=0;a<=r;a++)n.box(a*o-.19,0,-.19,.38,t+.1,.38),n.at(a*o,0,0,0,l=>l.mat_(G.GOLD).lathe([[.1,t+.1],[.17,t+.2],[.11,t+.33],[0,t+.4]],6)),n.mat_(G.MARBLE);if(i>0){let a=Math.max(2,Math.round(o/.42));for(let l=0;l<r;l++)for(let c=1;c<a;c++)n.at(l*o+c*o/a,.14,0,0,h=>h.lathe([[.075,0],[.105,.12],[.05,.3],[.085,.55],[.05,t-.4],[.075,t-.3]],6))}else n.box(0,.14,-.05,e,t-.3,.1)}function qc(n,e,t,i,{solid:s=!0}={}){let r=Math.max(1,Math.round(t/.17)),o=e/r,a=t/r;n.mat_(G.PAVING);for(let l=0;l<r;l++)n.box(l*o,s?0:l*a,-i/2,o+.02,s?(l+1)*a:a,i,s?l===r-1?"-y":"-y+x":"")}var Yc=Math.PI*2;function Xc(n,e,t,i,s,r){let o=e/t*Yc;n.push().rotateY(Math.PI/2-o).translate(0,i,s),r(n),n.pop()}function cl(n,e,t,{detail:i=1,sharp:s=1.15,gold:r=!1}={}){let o=al(e,s),a=Math.max(.2,t-o);n.mat_(G.GLASS),Xs(n,0,0,.04,e,a,s,i?10:6),i&&(n.mat_(r?G.GOLD:G.MARBLE),Qi(n,0,0,0,e,a,s,Math.max(.14,e*.12),.16,10),n.mat_(G.MARBLE).box(-e/2-.3,-.22,0,e+.6,.22,.3),e>1.6&&n.mat_(G.DARK).box(-.05,0,.05,.1,a+o*.55,.06))}function Wi(n,{r:e=6,h:t=40,sides:i=8,stages:s=3,top:r="spire",spireH:o,detail:a=1,foot:l=14,glassEvery:c=1}={}){let h=t/s;n.mat_(G.ASHLAR).prism(e*1.14,e*1.08,-l,.01,i),n.mat_(G.MARBLE).prism(e*1.1,e*1.1,0,.9,i,{capTop:!0});let u=e;for(let d=0;d<s;d++){let p=d*h,v=p+h,m=u*.93;n.mat_(G.ASHLAR).prism(u,u,p,v,i),n.mat_(d===s-1?G.GOLD:G.MARBLE).lathe([[u,v-.9],[u+.38,v-.55],[u+.52,v-.1],[u+.52,v],[m,v+.01]],i,{smooth:!1,phase:Math.PI/i}),a&&n.mat_(G.FRIEZE).prism(u+.06,u+.06,v-1.9,v-.9,i);let g=u*Math.cos(Math.PI/i),x=2*u*Math.sin(Math.PI/i);for(let M=0;M<i;M+=c){let y=Math.min(x*.36,2.6),S=h*(d===s-1?.62:.5);Xc(n,M,i,p+h*.2,g,w=>cl(w,y,S,{detail:a})),a&&Xc(n,M,i,p,g,w=>{w.mat_(G.MARBLE).box(-x/2,0,-.02,.5,h-.9,.3)})}u=m}let f=t;if(n.mat_(G.MARBLE).prism(u*1.12,u*1.12,f,f+1.1,i,{capTop:!0}),a&&i<=8)for(let d=0;d<i;d++){let p=d/i*Yc+Math.PI/i;n.at(Math.cos(p)*u*1.08,f+1.1,Math.sin(p)*u*1.08,0,v=>Vi(v,u*.1,u*.85,{sides:4,mat:G.MARBLE}))}if(f+=1.1,r==="spire"){let d=o??t*.6;n.at(0,f,0,0,p=>Vi(p,u*.96,d,{sides:i})),f+=d*1.1}else r==="dome"?(n.mat_(G.ASHLAR).prism(u*.9,u*.9,f,f+u*.5,16),n.at(0,f+u*.5,0,0,d=>{f+=u*.5+ll(d,u*.92,{sides:a?20:12,ribs:8})*1.7})):(n.at(0,f,0,0,d=>Vi(d,u*.5,u*2.4,{sides:i})),f+=u*2.6);return f}function hl(n,{w:e=40,d:t=18,h:i=24,bays:s=6,detail:r=1,foot:o=14,door:a=!0}={}){n.mat_(G.ASHLAR).box(-e/2-.8,-o,-t/2-.8,e+1.6,o+1.2,t+1.6),n.box(-e/2,1.2,-t/2,e,i-1.2,t,"-y"),n.mat_(G.MARBLE).box(-e/2-.5,i,-t/2-.5,e+1,.9,t+1),r&&n.mat_(G.FRIEZE).box(-e/2-.08,i-1.3,-t/2-.08,e+.16,1.3,t+.16,"+y-y");let l=e/s;for(let d of[1,-1]){n.push(),d<0&&n.rotateY(Math.PI);for(let p=0;p<s;p++){let v=-e/2+(p+.5)*l;n.at(v,i*.16,t/2,0,m=>cl(m,Math.min(l*.42,3.4),i*.66,{detail:r}))}for(let p=0;p<=s;p++){let v=-e/2+p*l;n.mat_(G.ASHLAR).box(v-.7,0,t/2,1.4,i*.82,1.6,"-z"),n.mat_(G.MARBLE).box(v-.8,i*.82,t/2,1.6,.4,1.75,"-z"),r&&n.at(v,i*.82+.4,t/2+.85,0,m=>Vi(m,.5,i*.22,{sides:4,mat:G.MARBLE}))}n.pop()}for(let d of[1,-1])n.push(),n.rotateY(d>0?Math.PI/2:-Math.PI/2),n.at(0,i*.34,e/2,0,p=>cl(p,t*.3,i*.6,{detail:r,gold:!0})),a&&d>0&&(n.mat_(G.DARK),n.at(0,0,e/2,0,p=>Xs(p,0,0,.05,t*.2,i*.16,1,8)),n.mat_(G.GOLD),n.at(0,0,e/2,0,p=>Qi(p,0,0,0,t*.2,i*.16,1,.3,.3,8))),n.pop();let c=t*.5,h=i+.9,u=e/2+.6,f=t/2+.6;if(n.mat_(G.ROOF),n.quad([-u,h,f],[u,h,f],[u,h+c,0],[-u,h+c,0]),n.quad([u,h,-f],[-u,h,-f],[-u,h+c,0],[u,h+c,0]),n.mat_(G.ASHLAR),n.triFlat([u,h,f],[u,h,-f],[u,h+c,0]),n.triFlat([-u,h,-f],[-u,h,f],[-u,h+c,0]),n.mat_(G.GOLD).box(-u,h+c-.1,-.22,u*2,.4,.44),r)for(let d of[-1,1])n.at(d*u,h+c+.2,0,0,p=>Vi(p,.45,5,{sides:4,mat:G.GOLD}));return h+c}function ul(n,{r:e=5,colH:t=5.6,n:i=8,detail:s=1}={}){n.mat_(G.PAVING).lathe([[e+1.5,-3],[e+1.5,.2],[e+1.1,.2],[e+1.1,.4],[e+.7,.4],[e+.7,.6],[0,.6]],s?28:14);for(let a=0;a<i;a++){let l=a/i*Yc;n.at(Math.cos(l)*(e-.35),.6,Math.sin(l)*(e-.35),0,c=>rs(c,.34,t,{sides:s?12:6}))}let r=.6+t,o=s?28:14;n.mat_(G.MARBLE).lathe([[e-1,r],[e+.12,r],[e+.12,r+.5]],o),n.mat_(G.FRIEZE).lathe([[e+.06,r+.5],[e+.06,r+1.2]],o),n.mat_(G.GOLD).lathe([[e+.06,r+1.2],[e+.4,r+1.45],[e+.4,r+1.6],[e-.3,r+1.62]],o),n.at(0,r+1.6,0,0,a=>ll(a,e-.3,{sides:o,ribs:i}))}function fl(n,{w:e=30,d:t=20,depth:i=20,rail:s="nsew",detail:r=1}={}){n.mat_(G.ASHLAR).box(-e/2,-i,-t/2,e,i-.3,t,"+y-y"),n.mat_(G.MARBLE).box(-e/2-.35,-.75,-t/2-.35,e+.7,.45,t+.7),n.mat_(G.PAVING).box(-e/2,-.3,-t/2,e,.3,t,"-y");let o=(a,l,c)=>{for(let h=0;h<=l;h++)c(-a/2+h*a/l)};n.mat_(G.ASHLAR),o(e,Math.max(2,Math.round(e/9)),a=>{n.box(a-.6,-i,t/2,1.2,i-.75,.55,"-z"),n.box(a-.6,-i,-t/2-.55,1.2,i-.75,.55,"+z")}),o(t,Math.max(2,Math.round(t/9)),a=>{n.box(e/2,-i,a-.6,.55,i-.75,1.2,"-x"),n.box(-e/2-.55,-i,a-.6,.55,i-.75,1.2,"+x")}),s.includes("s")&&n.at(-e/2,0,t/2-.25,0,a=>vn(a,e,{detail:r})),s.includes("n")&&n.at(-e/2,0,-t/2+.25,0,a=>vn(a,e,{detail:r})),s.includes("e")&&n.at(e/2-.25,0,t/2,Math.PI/2,a=>vn(a,t,{detail:r})),s.includes("w")&&n.at(-e/2+.25,0,t/2,Math.PI/2,a=>vn(a,t,{detail:r}))}function zn(n,e,{bay:t=4.4,colH:i=4.8,t:s=.9,top:r=1.5,detail:o=1,colR:a=.33,grand:l=!1}={}){let c=Math.max(1,Math.round(e/t)),h=e/c,u=l?a*2.8:.9,f=o?12:6,d=al(h-u,.85),p=i+d+r;for(let v=0;v<=c;v++)if(n.at(v*h,0,0,0,m=>rs(m,a,i,{sides:f})),l){for(let m of[-1,1])n.at(v*h,0,m*a*1.2,0,g=>rs(g,a*.42,i,{sides:8}));n.at(v*h,p+.22,0,0,m=>Vi(m,a*.6,a*5,{sides:4,mat:G.MARBLE}))}n.mat_(G.MARBLE);for(let v=0;v<c;v++)qs(n,v*h,(v+1)*h,i,p,s,(v+.5)*h,h-u,i,.85,o?12:6);if(l){for(let v=0;v<c;v++){let m=(v+.5)*h;n.mat_(G.MARBLE),Qi(n,m,i,s/2,h-u,i,.85,.5,.24,12),n.at(m,0,0,Math.PI,g=>Qi(g,0,i,s/2,h-u,i,.85,.5,.24,12))}n.mat_(G.FRIEZE).box(0,p-1,-s/2-.06,e,.9,s+.12,"+y-y")}return n.mat_(G.GOLD).box(0,p,-s/2-.12,e,.22,s+.24),p+.22}function dl(n,e,t,i,s,r,o,{width:a=7,span:l=24,detail:c=1,parapet:h=!0,slope:u=0,balusters:f=!1}={}){let d=Math.hypot(s-t,r-i),p=Math.atan2(-(r-i),s-t),v=Math.max(1,Math.round(d/l)),m=d/v,g=Math.min(3.4,m*.2),x=m-g,M=.8,y=al(x,M),S=o-1.5-y,w=(s-t)/d,_=(r-i)/d;n.push().translate(t,0,i).rotateY(p),u&&n.shearYX(u);let b=[];for(let E=0;E<=v;E++){let R=t+w*E*m,C=i+_*E*m,L=1/0;for(let P of[-3,0,3])L=Math.min(L,e(R-_*P,C+w*P));L=Math.min(L-3,S-2)-Math.max(0,u*E*m),b.push(L);let N=S-L;n.mat_(G.ASHLAR).box(E*m-g/2,L,-a/2-.3,g,N,a+.6,"-y"),N>22&&n.box(E*m-g/2-.5,L,-a/2-.8,g+1,N*.45,a+1.6,"-y"),n.mat_(G.MARBLE);for(let P=S-.5;P>L+6;P-=17)n.box(E*m-g/2-.25,P,-a/2-.55,g+.5,.5,a+1.1);c&&n.at(E*m,o+(h?1.15:0),0,0,P=>{for(let O of[-1,1])P.mat_(G.MARBLE).box(-.3,0,O*(a/2-.1)-.3,.6,.5,.6),P.at(0,.5,O*(a/2-.1),0,H=>Vi(H,.24,2.6,{sides:4,mat:G.GOLD}))})}n.mat_(G.ASHLAR);for(let E=0;E<v;E++){qs(n,E*m,(E+1)*m,S,o-.5,a,(E+.5)*m,x,S,M,c?14:8);let R=Math.max(b[E],b[E+1]);if(S-R>70){let C=R+(S-R)*.5;qs(n,E*m+g/2,(E+1)*m-g/2,C-y,C+2.4,a*.7,(E+.5)*m,x,C-y,M,c?12:8)}}if(n.mat_(G.MARBLE).box(-1,o-.5,-a/2-.5,d+2,.3,a+1),n.mat_(G.PAVING).box(-1,o-.2,-a/2,d+2,.2,a,"-y"),h)if(c)for(let E of[-1,1])n.at(0,o,E*(a/2-.25),0,R=>vn(R,d,{detail:f?1:0}));else for(let E of[-1,1])n.mat_(G.MARBLE).box(0,o,E*(a/2-.25)-.15,d,1,.3);n.pop()}function Lf(n,{seed:e=1,scale:t=1,detail:i=1}={}){let s=Ct(e*977+5),r=t,o=(M,y)=>M+(y-M)*s(),a=o(64,86)*r,l=o(44,58)*r,c=46;n.at(0,4*r,0,0,M=>fl(M,{w:a,d:l,depth:c,rail:"s",detail:i?1:0}));let h=Math.round(a/(9*r));for(let M=0;M<h;M++){let y=-a/2+(M+.5)*(a/h);n.at(y,4*r-15*r,l/2+.02,0,S=>{S.mat_(G.DARK),Xs(S,0,0,.02,4.6*r,6*r,1,8),i&&(S.mat_(G.MARBLE),Qi(S,0,0,0,4.6*r,6*r,1,.4*r,.3,8))})}let u=4*r,f=a*.62,d=l*.36,p=o(22,30)*r;n.at(0,u,-l*.2,0,M=>hl(M,{w:f,d,h:p,bays:Math.round(f/(7*r)),detail:i,foot:2}));let v=o(74,112)*r;n.at(o(-6,6)*r,u,-l*.2-d*.2,0,M=>Wi(M,{r:7.4*r,h:v,sides:8,stages:4,top:"spire",spireH:v*o(.5,.7),detail:i,foot:4}));let m=[[-a*.42,-l*.34],[a*.42,-l*.34],[-a*.44,l*.3],[a*.44,l*.3],[-a*.2,-l*.44],[a*.22,-l*.44]];for(let[M,y]of m){if(s()<.18)continue;let S=o(30,68)*r,w=o(3.4,5.2)*r;n.at(M,u,y,s()*.4,_=>Wi(_,{r:w,h:S,sides:s()<.5?6:8,stages:S>46*r?3:2,top:s()<.72?"spire":"dome",spireH:S*o(.5,.85),detail:i,foot:6}))}let g=o(8.5,11.5)*r;n.at(o(-10,10)*r,u,l*.2,0,M=>{M.mat_(G.ASHLAR).prism(g,g,0,g*1.15,16),M.mat_(G.GOLD).lathe([[g,g*1.15],[g+.5*r,g*1.2],[g+.5*r,g*1.27],[g*.95,g*1.28]],16,{smooth:!1,phase:Math.PI/16});for(let y=0;y<16;y+=2)Xc(M,y,16,g*.2,g*Math.cos(Math.PI/16),S=>cl(S,g*.2,g*.8,{detail:i}));M.at(0,g*1.28,0,0,y=>ll(y,g*.95,{sides:i?24:14,ribs:12}))});let x=i?5:3;for(let M=0;M<x;M++){let y=o(-a*.48,a*.48),S=o(-l*.1,l*.44),w=o(16,34)*r;n.at(y,u,S,0,_=>{_.mat_(G.MARBLE).prism(1.3*r,1.1*r,0,w*.45,6,{capTop:!0}),_.at(0,w*.45,0,0,b=>Vi(b,1.05*r,w*.7,{sides:6,mat:G.MARBLE}))})}}function Df(n,e=3.2){n.mat_(G.MARBLE).cbox(0,0,0,.5,.35,.5),n.mat_(G.DARK).lathe([[.1,.35],[.07,e*.5],[.06,e-.55],[.16,e-.5]],6),n.mat_(G.GLASS).prism(.2,.26,e-.5,e-.05,4),n.mat_(G.GOLD).lathe([[.3,e-.05],[.2,e+.08],[.04,e+.2],[0,e+.36]],4,{smooth:!1,phase:Math.PI/4}),n.lathe([[.22,e-.56],[.28,e-.5],[.22,e-.46]],4,{smooth:!1,phase:Math.PI/4})}function $c(n,e=2.3){for(let t of[-1,1])n.mat_(G.MARBLE).box(t*(e/2-.42)-.16,0,-.24,.32,.4,.48),n.box(t*(e/2-.42)-.22,0,-.28,.44,.08,.56);n.mat_(G.MARBLE).box(-e/2,.4,-.3,e,.13,.6),n.mat_(G.GOLD).box(-e/2+.06,.445,.3,e-.12,.04,.012),n.box(-e/2+.06,.445,-.312,e-.12,.04,.012)}function Nf(n,e=6,t=.62){return n.mat_(G.MARBLE).box(-e/2,0,-t/2,e,.1,t),n.box(-e/2+.06,.1,-t/2+.06,e-.12,.34,t-.12),n.box(-e/2,.44,-t/2,e,.1,t),n.mat_(G.GOLD).box(-e/2+.05,.3,-t/2+.045,e-.1,.035,t-.09),n.mat_(G.DARK).box(-e/2+.1,.5,-t/2+.1,e-.2,.03,t-.2),.5}function Ys(n,e=.75){return n.mat_(G.MARBLE).lathe([[e*.62,0],[e*.7,.08],[e*.5,.16],[e*.42,.36],[e*.9,.8],[e,1],[e*1.07,1.04],[e*1.07,1.12],[e*.9,1.12],[e*.86,1.04]],14),n.mat_(G.GOLD).lathe([[e*.94,.83],[e*1,.87],[e*.96,.91]],14),n.mat_(G.DARK).lathe([[e*.88,1.05],[0,1.07]],14),1.05}function Zc(n,e=1.3){let t={smooth:!1,phase:Math.PI/8};n.mat_(G.MARBLE).lathe([[.95,0],[.95,.22],[.74,.32],[.62,1.15],[.76,1.25],[.76,1.36],[0,1.36]],8,t),n.mat_(G.FRIEZE).prism(.66,.64,.5,1,8),n.mat_(G.GOLD).lathe([[.2,1.36],[.09,1.46],[.07,1.95],[.14,2]],8);let i=2+e,s=(r,o)=>n.lathe([[r-o,-o],[r+o,-o],[r+o,o],[r-o,o],[r-o,-o]],40);return n.push().translate(0,i,0),s(e,.05),n.push().rotateX(Math.PI/2),s(e*.98,.045),n.pop(),n.push().rotateZ(.41).rotateX(.2),s(e*.86,.04),n.pop(),n.push().rotateY(.9).rotateX(Math.PI/2-.5),s(e*.72,.035),n.pop(),n.push().rotateZ(.41),n.lathe([[.022,-e*1.08],[.022,e*1.08]],6),n.pop(),n.lathe([[0,-.24],[.17,-.17],[.24,0],[.17,.17],[0,.24]],12),n.pop(),i+e}function If(n,e){let t=e*.35,i=e*.7;return n<t?1.12+(.96-1.12)*((n-2.8)/(t-2.8)):.96+(.76-.96)*((n-t)/(i-t))}function Vr(n,e=22){let t=Math.PI,i={smooth:!1,phase:t/8};n.mat_(G.PAVING).lathe([[5.2,-4],[5.2,.25],[4.4,.25],[4.4,.5],[3.6,.5],[3.6,.75],[0,.75]],24),n.mat_(G.GOLD).lathe([[3.3,.76],[3.1,.77]],24),n.mat_(G.MARBLE).lathe([[2,.75],[2,.98],[1.8,1.08],[1.66,1.24]],8,i),n.mat_(G.FRIEZE).prism(1.52,1.52,1.24,2.34,8),n.mat_(G.MARBLE).lathe([[1.52,2.34],[1.66,2.42],[1.86,2.52],[1.86,2.68],[1.2,2.8],[0,2.8]],8,i);for(let a=0;a<8;a++){let l=(a+.5)*t/4;n.at(Math.cos(l)*1.6,1.24,Math.sin(l)*1.6,0,c=>c.mat_(G.MARBLE).lathe([[.14,0],[.14,.07],[.1,.12],[.085,.96],[.14,1.03],[.14,1.1]],8))}n.mat_(G.GOLD).lathe([[1.9,2.69],[1.86,2.72],[1.26,2.82]],8,i);let s=e*.35,r=e*.7;n.mat_(G.MARBLE).lathe([[1.12,2.8],[.96,s],[.76,r]],8,i),n.mat_(G.GOLD);for(let a=0;a<8;a++){n.push().rotateY((a+.5)*t/4);for(let[c,h,u,f]of[[1.12,2.8,.96,s],[.96,s,.76,r]])n.quad([c+.04,h,-.055],[u+.04,f,-.055],[u+.04,f,.055],[c+.04,h,.055]),n.quad([c+.04,h,.055],[u+.04,f,.055],[u+.04-.09,f,.055],[c+.04-.09,h,.055]),n.quad([c+.04-.09,h,-.055],[u+.04-.09,f,-.055],[u+.04,f,-.055],[c+.04,h,-.055]);n.pop(),n.push().rotateY(a*t/4);let l=Math.cos(t/8);for(let c of[3,r-.3]){let h=If(c,e)*l;n.box(h-.03,c-.09,-.09,.14,.18,.18)}n.pop()}for(let a of[.3,.5]){let l=If(e*a,e);n.lathe([[l,e*a-.12],[l+.12,e*a],[l,e*a+.12]],8,i)}n.lathe([[.76,r-.16],[.9,r-.04],[.9,r+.04]],8,i);let o=e*.86;for(let a=0;a<4;a++){n.push().rotateY(a/4*Math.PI*2+Math.PI/4);let l=[[.55,e*.7],[1.5,e*.76],[1.75,e*.84],[1.3,e*.93],[.5,e*1]];for(let c=0;c<l.length-1;c++){let[h,u]=l[c],[f,d]=l[c+1],p=.16-c*.025;n.quad([h,u,-p],[f,d,-p],[f,d,p],[h,u,p]),n.quad([h,u,p],[f,d,p],[f-.2,d,p],[h-.2,u,p]),n.quad([h-.2,u,-p],[f-.2,d,-p],[f,d,-p],[h,u,-p]),n.quad([h-.2,u,p],[f-.2,d,p],[f-.2,d,-p],[h-.2,u,-p])}n.pop()}return n.mat_(G.MARBLE).lathe([[.72,e*.7],[.9,e*.72],[.4,e*.76],[0,e*.77]],8),o}function Ff(n,{w:e=70,tiers:t=3,step:i=22,out:s=9,detail:r=0,seed:o=1}={}){let a=Ct(o*131+7);for(let l=0;l<t;l++){let c=e*(1-l*.16),h=-l*i,u=l*s,f=16,d=f/2;n.at(0,h,u,0,p=>{fl(p,{w:c,d:f,depth:i+26,rail:"s",detail:0});let v=Math.max(3,Math.round(c/8.5)),m=c/v,g=-i+.4;for(let x=0;x<v;x++){let M=-c/2+(x+.5)*m,y=m*.56,S=i*.24;p.at(M,g,d+.03,0,b=>{b.mat_(a()<.35?G.GLASS:G.DARK),Xs(b,0,0,.02,y,S,1.05,8),b.mat_(G.MARBLE),Qi(b,0,0,0,y,S,1.05,.4,.34,8)});let w=g+i*.52,_=i*.27;for(let b of[-.2,.2])p.at(M+b*m,w,d+.03,0,E=>{E.mat_(a()<.6?G.GLASS:G.DARK),Xs(E,0,0,.02,m*.17,_*.72,1.3,6),E.mat_(G.MARBLE).box(-m*.11,-.3,0,m*.22,.3,.28)});p.mat_(G.MARBLE).box(M-m/2-.35,-i-4,d,.7,i+3.2,.7,"-z")}if(p.mat_(G.MARBLE).box(-c/2-.2,g+i*.46,d,c+.4,.42,.5,"-z"),p.box(-c/2-.2,g+i*.86,d,c+.4,.34,.42,"-z"),p.mat_(G.GOLD).box(-c/2,-1.1,d+.36,c,.3,.12),l>0){let x=c*.72,M=2.2,y=-s+d;p.at(-x/2,0,M,0,S=>{let w=zn(S,x,{bay:4.4,colH:4.4,t:.7,top:1,detail:0});S.mat_(G.ROOF).quad([-.5,w,.6],[x+.5,w,.6],[x+.5,w+2.6,y-M],[-.5,w+2.6,y-M]),S.mat_(G.MARBLE).box(-.5,w-.25,.35,x+1,.25,.3)})}else p.at(0,0,-1.5,0,x=>{ul(x,{r:5.2,colH:6.2,n:8,detail:0})});for(let x=0;x<2+(l===0?1:0);x++){let M=x%2?1:-1,y=M*c*(.3+.16*a()),S=12+a()*16;p.at(y,0,-f*.18,0,w=>Wi(w,{r:2.2+a()*1.4,h:S,sides:6,stages:2,top:a()<.7?"spire":"dome",spireH:S*.8,detail:0,foot:1,glassEvery:2}))}})}}var Wx=`
// Coursed limestone blocks in running bond.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  const float rows = 6.0, nb = 3.0;
  float y = uv.y * rows, row = floor(y), fy = fract(y);
  float x = uv.x * nb + hash12(vec2(row, 7.0)), bx = floor(x), fx = fract(x);
  float id = hash12(vec2(mod(bx, nb), row)), id2 = hash12(vec2(mod(bx, nb) + 9.0, row + 3.0));
  float dx = min(fx, 1.0 - fx) / nb, dy = min(fy, 1.0 - fy) / rows;
  float edge = min(dx, dy);
  float joint = smoothstep(0.0, 0.0045, edge);
  float face = pfbm(uv, vec2(24.0), 4, 3.0), fine = pfbm(uv, vec2(90.0), 3, 5.0);
  float chips = smoothstep(0.55, 0.8, pfbm(uv, vec2(38.0), 3, 11.0)) * (1.0 - smoothstep(0.0, 0.02, edge));
  h = joint * (0.55 + 0.22 * id + 0.14 * face + 0.05 * fine) * (0.86 + 0.14 * smoothstep(0.0, 0.03, edge)) * (1.0 - 0.5 * chips);
  vec3 base = mix(srgb(0.87, 0.84, 0.77), srgb(0.79, 0.75, 0.67), id);
  base = mix(base, srgb(0.92, 0.89, 0.83), id2 * 0.5) * (0.9 + 0.2 * face);
  base = mix(base, base * vec3(0.8, 0.77, 0.7), smoothstep(0.5, 0.8, pfbm(uv, vec2(5.0, 2.0), 4, 9.0)));
  col = mix(srgb(0.6, 0.57, 0.5), base, joint);
  rough = mix(0.95, 0.72 + 0.12 * face, joint);
}`,qx=`
// Dressed marble in large blocks: fine joints, a tone of its own for each block, veins that
// stop at the joints, pitting, and grime gathered along the edges.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  const float rows = 3.0, nb = 2.0;
  float y = uv.y * rows, row = floor(y), fy = fract(y);
  float x = uv.x * nb + 0.5 * mod(row, 2.0), bx = floor(x), fx = fract(x);
  float id = hash12(vec2(mod(bx, nb), row) + 3.0);
  float dx = min(fx, 1.0 - fx) / nb, dy = min(fy, 1.0 - fy) / rows;
  float edge = min(dx, dy);
  float joint = smoothstep(0.0, 0.0026, edge), bevel = smoothstep(0.0, 0.012, edge);
  float warp = pfbm(uv, vec2(3.0), 4, 1.0);
  float veins = pridge(uv + 0.08 * warp + id * 0.37, vec2(3.0), 4, 2.0);
  float fineVeins = pridge(uv + 0.05 * warp + id * 0.21, vec2(9.0), 3, 5.0);
  float cloud = pfbm(uv, vec2(5.0), 4, 7.0), grain = pfbm(uv, vec2(120.0), 3, 9.0);
  float v = smoothstep(0.86, 0.99, veins) * 0.55 + smoothstep(0.9, 0.99, fineVeins) * 0.3;
  float pits = smoothstep(0.7, 0.85, pfbm(uv, vec2(60.0), 3, 13.0));
  h = joint * (0.6 + 0.05 * id + 0.07 * cloud - 0.1 * v + 0.03 * grain - 0.06 * pits) * (0.9 + 0.1 * bevel);
  col = mix(srgb(0.93, 0.91, 0.86), srgb(0.85, 0.82, 0.76), cloud);
  col = mix(col, srgb(0.9, 0.86, 0.78), id * 0.55);
  col = mix(col, srgb(0.7, 0.66, 0.58), v * 0.5) * (0.96 + 0.08 * grain);
  col *= 1.0 - 0.1 * pits;
  col = mix(srgb(0.52, 0.49, 0.43), col, 0.4 + 0.6 * smoothstep(0.0, 0.02, edge));
  rough = mix(0.9, 0.36 + 0.2 * cloud + 0.2 * v + 0.2 * pits, joint);
}`,Xx=`
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  vec4 dimple = pworley(uv, vec2(26.0), 1.0);
  float brush = pfbm(uv, vec2(6.0, 140.0), 3, 2.0), cloud = pfbm(uv, vec2(5.0), 4, 3.0);
  h = 0.5 + 0.25 * smoothstep(0.0, 0.6, dimple.x) + 0.1 * brush;
  float tarnish = smoothstep(0.55, 0.85, cloud);
  col = mix(srgb(1.0, 0.8, 0.42), srgb(0.98, 0.7, 0.3), brush);
  col = mix(col, srgb(0.62, 0.42, 0.2), tarnish * 0.5);
  rough = 0.26 + 0.14 * brush + 0.25 * tarnish;
}`,Yx=`
// Overlapping scale tiles in weathered slate blue.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  const float rows = 10.0, cols = 8.0;
  float y = uv.y * rows, row = floor(y), fy = fract(y);
  float x = uv.x * cols + 0.5 * mod(row, 2.0), cx = floor(x), fx = fract(x) - 0.5;
  float id = hash12(vec2(mod(cx, cols), row));
  // Rounded lower edge of each tile; the row above overlaps the top.
  float tip = 1.0 - smoothstep(0.42, 0.5, length(vec2(fx, (0.5 - fy) * 0.8 + 0.1)));
  float lap = smoothstep(0.0, 0.12, fy);
  float fine = pfbm(uv, vec2(60.0), 3, 2.0);
  h = (0.3 + 0.6 * (1.0 - fy)) * mix(0.45, 1.0, tip) * lap + 0.05 * fine;
  col = mix(srgb(0.47, 0.53, 0.58), srgb(0.6, 0.64, 0.66), id) * (0.8 + 0.3 * fine);
  col = mix(col, srgb(0.5, 0.6, 0.5), smoothstep(0.6, 0.9, pfbm(uv, vec2(4.0), 3, 5.0)) * 0.3);
  col *= mix(0.5, 1.0, tip * lap);
  rough = 0.55 + 0.2 * fine;
}`,$x=`
// Coursed flagstones: long slabs of uneven width laid in rows, with fine joints that hold a
// little moss, worn smooth along the middle of each stone.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  const float rows = 5.0;
  float y = uv.y * rows, row = floor(y), fy = fract(y);
  // Each row is cut into stones of three widths; the cuts shift from row to row.
  float x = uv.x * 2.0 + hash12(vec2(row, 3.0)) * 2.0, cell = floor(x), fx = fract(x);
  float split = 0.34 + 0.32 * hash12(vec2(mod(cell, 2.0), row));
  float left = step(fx, split);
  float sx = left > 0.5 ? fx / split : (fx - split) / (1.0 - split), wx = left > 0.5 ? split : 1.0 - split;
  vec2 id = vec2(mod(cell, 2.0) * 2.0 + left, row);
  float r1 = hash12(id + 0.37), r2 = hash12(id * 1.7 + 5.1);
  float dx = min(sx, 1.0 - sx) * wx / 2.0, dy = min(fy, 1.0 - fy) / rows;
  float wob = 0.0012 * (pfbm(uv, vec2(40.0), 2, 9.0) - 0.5);
  float edge = min(dx, dy) + wob;
  float joint = smoothstep(0.0012, 0.0042, edge);
  float bevel = smoothstep(0.0, 0.016, edge);
  float face = pfbm(uv, vec2(26.0), 4, 4.0), fine = pfbm(uv, vec2(110.0), 3, 5.0);
  float pit = smoothstep(0.62, 0.8, pfbm(uv, vec2(48.0), 3, 13.0));
  h = joint * (0.62 + 0.1 * r1 + 0.1 * face + 0.04 * fine - 0.1 * pit) * (0.86 + 0.14 * bevel);
  vec3 base = mix(srgb(0.8, 0.77, 0.71), srgb(0.68, 0.66, 0.62), r1);
  base = mix(base, srgb(0.74, 0.68, 0.58), step(0.8, r2) * 0.7);
  base *= (0.9 + 0.2 * face) * (0.96 + 0.08 * fine) * (1.0 - 0.12 * pit);
  base = mix(base, base * vec3(0.84, 0.86, 0.78), smoothstep(0.5, 0.8, pfbm(uv, vec2(3.0), 4, 8.0)));
  vec3 gap = mix(srgb(0.27, 0.25, 0.2), srgb(0.2, 0.3, 0.11), smoothstep(0.4, 0.7, pfbm(uv, vec2(9.0), 3, 6.0)));
  col = mix(gap, base, joint);
  // Feet have polished the middle of each stone; the margins stay matt.
  rough = mix(0.95, 0.78 - 0.3 * bevel * (1.0 - pit) * (0.6 + 0.4 * r2), joint);
}`,Zx=`
// Carved band: interlaced waves between two beads, repeating along u.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float x = uv.x * 8.0, y = uv.y;
  float w1 = abs(y - (0.5 + 0.2 * sin(x * 6.2831853))), w2 = abs(y - (0.5 - 0.2 * sin(x * 6.2831853)));
  float strand = max(1.0 - smoothstep(0.03, 0.09, w1), 1.0 - smoothstep(0.03, 0.09, w2));
  vec2 c = vec2(fract(x * 2.0 + 0.5) - 0.5, (y - 0.5) * 2.0);
  float rosette = 1.0 - smoothstep(0.12, 0.2, length(c * vec2(1.0, 0.5)));
  float bead = max(1.0 - smoothstep(0.02, 0.05, abs(y - 0.1)), 1.0 - smoothstep(0.02, 0.05, abs(y - 0.9)));
  float grain = pfbm(uv, vec2(60.0), 3, 2.0);
  h = 0.35 + 0.4 * max(strand, rosette * 0.8) + 0.3 * bead + 0.04 * grain;
  col = mix(srgb(0.8, 0.77, 0.7), srgb(0.92, 0.9, 0.85), h) * (0.94 + 0.12 * grain);
  rough = 0.6;
}`,Kx=`
// Leaded lancet glazing: warm panes in a diamond lattice. Brightness doubles as the glow mask.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  vec2 p = vec2(uv.x * 6.0, uv.y * 6.0);
  vec2 d = vec2(p.x + p.y, p.x - p.y);
  vec2 id = floor(d), f = abs(fract(d) - 0.5);
  float lead = 1.0 - smoothstep(0.42, 0.47, max(f.x, f.y));
  float r = hash12(mod(id, 12.0));
  vec3 pane = r < 0.5 ? srgb(1.0, 0.78, 0.42) : r < 0.75 ? srgb(1.0, 0.62, 0.3) : r < 0.9 ? srgb(0.98, 0.9, 0.7) : srgb(0.75, 0.5, 0.42);
  pane *= 0.6 + 0.5 * pfbm(uv, vec2(9.0), 3, 2.0);
  col = mix(srgb(0.08, 0.07, 0.06), pane, lead);
  h = mix(0.8, 0.4, lead);
  rough = mix(0.6, 0.15, lead);
}`,Jx=`
// Aged bronze for doors, grilles and lamp frames.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float cloud = pfbm(uv, vec2(5.0), 4, 1.0), fine = pfbm(uv, vec2(70.0), 3, 2.0);
  h = 0.5 + 0.2 * fine;
  col = mix(srgb(0.2, 0.15, 0.1), srgb(0.34, 0.25, 0.15), cloud);
  col = mix(col, srgb(0.2, 0.36, 0.3), smoothstep(0.62, 0.85, pfbm(uv, vec2(8.0), 3, 3.0)) * 0.5);
  rough = 0.5 + 0.2 * fine;
}`,jx=[{name:"ashlar",code:Wx,bump:5},{name:"marble",code:qx,bump:5},{name:"gold",code:Xx,bump:4},{name:"roof",code:Yx,bump:10},{name:"paving",code:$x,bump:8},{name:"frieze",code:Zx,bump:9},{name:"glass",code:Kx,bump:5},{name:"dark",code:Jx,bump:4}],Qx=`
in float aMat;
out vec3 vWorld; out vec3 vNormal; out float vMat;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz; vNormal = normalize(mat3(modelMatrix) * normal); vMat = aMat;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,e1=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
uniform sampler2DArray uArchA;
uniform sampler2DArray uArchB;
uniform sampler2D uNoise;
uniform float uGlow;
uniform vec4 uLattice;      // xyz: centre of the great rings, w: how brightly they are lit (0 = dark)
uniform vec4 uPlazas[12];    // xy: centre (world xz), z: radius, w: points of the rose (radius 0 = unused)
in vec3 vWorld; in vec3 vNormal; in float vMat;
const float TILE[8] = float[8](4.2, 3.0, 1.3, 2.6, 3.4, 2.4, 1.7, 2.0);

void main() {
  int m = int(vMat + 0.5);
  vec3 N = normalize(vNormal);
  float dist = distance(vWorld, cameraPosition);
  vec3 V = (cameraPosition - vWorld) / dist;
  vec3 w = pow(abs(N), vec3(5.0));
  w /= w.x + w.y + w.z;
  float tile = TILE[m];
  vec3 p = vWorld / tile;
  vec4 A = vec4(0.0), B = vec4(0.0);
  vec3 Nd = vec3(0.0);
  float layer = float(m);
  // Masonry seen from above is paved rather than coursed.
  float topLayer = (m == 0) ? 4.0 : layer;
  if (w.x > 0.02) {
    vec2 uv = p.zy;
    vec4 a = textureGrad(uArchA, vec3(uv, layer), dFdx(uv), dFdy(uv)), b = textureGrad(uArchB, vec3(uv, layer), dFdx(uv), dFdy(uv));
    A += a * w.x; B += b * w.x;
    vec2 t = b.rg * 2.0 - 1.0; Nd += w.x * vec3(0.0, t.y, t.x);
  }
  if (w.z > 0.02) {
    vec2 uv = p.xy;
    vec4 a = textureGrad(uArchA, vec3(uv, layer), dFdx(uv), dFdy(uv)), b = textureGrad(uArchB, vec3(uv, layer), dFdx(uv), dFdy(uv));
    A += a * w.z; B += b * w.z;
    vec2 t = b.rg * 2.0 - 1.0; Nd += w.z * vec3(t.x, t.y, 0.0);
  }
  if (w.y > 0.02) {
    vec2 uv = p.xz * (m == 0 ? 0.84 : 1.0);
    vec4 a = textureGrad(uArchA, vec3(uv, topLayer), dFdx(uv), dFdy(uv)), b = textureGrad(uArchB, vec3(uv, topLayer), dFdx(uv), dFdy(uv));
    A += a * w.y; B += b * w.y;
    vec2 t = b.rg * 2.0 - 1.0; Nd += w.y * vec3(t.x, 0.0, t.y);
  }
  float wsum = (w.x > 0.02 ? w.x : 0.0) + (w.z > 0.02 ? w.z : 0.0) + (w.y > 0.02 ? w.y : 0.0);
  A /= wsum; B /= wsum; Nd /= wsum;
  vec3 Ns = normalize(N + Nd * 0.85);

  vec3 alb = A.rgb;
  float rough = B.b, metal = 0.0, ao = B.a;
  bool stone = m == 0 || m == 1 || m == 4 || m == 5;
  if (stone || m == 3) {
    // Weathering: damp and moss near the ground, rain streaks down walls, broad tone drift.
    float above = vWorld.y - terrainHeight(vWorld.xz);
    vec4 n1 = texture(uNoise, vWorld.xz / 63.0 + vWorld.y * 0.013);
    vec4 n2 = texture(uNoise, vec2(dot(vWorld.xz, vec2(0.19, 0.23)), vWorld.y * 0.021));
    // Floors people walk on stay cleaner than the foot of a wall.
    float floorK = 1.0 - 0.75 * smoothstep(0.5, 0.9, N.y);
    float damp = (1.0 - smoothstep(0.0, 7.0, above)) * (0.45 + 0.55 * n1.r) * floorK;
    float streak = smoothstep(0.5, 0.78, n2.g) * (1.0 - abs(N.y)) * 0.3;
    alb *= mix(vec3(0.92, 0.9, 0.86), vec3(1.06, 1.04, 1.0), n1.a);
    alb *= 1.0 - streak;
    alb = mix(alb, alb * vec3(0.62, 0.6, 0.5), damp * 0.7);
    float moss = smoothstep(0.58, 0.78, n1.g + damp * 0.4) * (1.0 - smoothstep(4.0, 26.0, above)) * 0.7 * floorK;
    alb = mix(alb, vec3(0.07, 0.11, 0.03) * (0.6 + n1.b), moss);
    rough = mix(rough, 0.95, moss);
    ao *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 2.5, above));
  }
  if ((m == 4 || m == 0) && N.y > 0.9) {
    // Inlaid floors: each court carries a rose of polished marble inside banded borders. The
    // slabs, joints and grain of the paving underneath stay visible through the pattern.
    float tone = luma(alb) / 0.5;
    for (int i = 0; i < 12; i++) {
      float R = uPlazas[i].z;
      vec2 d = vWorld.xz - uPlazas[i].xy;
      float r = length(d) / max(R, 1e-3);
      if (R <= 0.0 || r > 1.0) continue;
      float n = uPlazas[i].w, a = atan(d.y, d.x), aa = 0.008 + dist * 0.0022 / R;
      float t1 = abs(fract(a * n / TAU) - 0.5) * 2.0, t2 = abs(fract(a * n / TAU + 0.5) - 0.5) * 2.0;
      float s1 = 0.6 * mix(1.0, 0.36, pow(t1, 0.8)), s2 = 0.41 * mix(1.0, 0.45, pow(t2, 0.8));
      float in1 = 1.0 - smoothstep(s1 - aa, s1, r), in2 = 1.0 - smoothstep(s2 - aa, s2, r);
      float band = smoothstep(0.87, 0.87 + aa, r) * (1.0 - smoothstep(0.985 - aa, 0.985, r));
      float ring = smoothstep(0.655, 0.655 + aa, r) * (1.0 - smoothstep(0.7 - aa, 0.7, r));
      float core = 1.0 - smoothstep(0.1 - aa, 0.1, r);
      vec3 cream = vec3(0.86, 0.81, 0.72), rose = vec3(0.57, 0.44, 0.39), slate = vec3(0.27, 0.31, 0.36);
      alb = mix(alb, slate * tone, band * 0.8);
      alb = mix(alb, cream * tone, max(ring, in1) * 0.85);
      alb = mix(alb, rose * tone, in2 * 0.85);
      alb = mix(alb, slate * tone, core * 0.8);
      // A fine dark joint outlines every piece of the inlay.
      float line = max(max(1.0 - smoothstep(0.0, aa * 1.6, abs(r - s1)), 1.0 - smoothstep(0.0, aa * 1.6, abs(r - s2))),
                       max(1.0 - smoothstep(0.0, aa * 1.6, abs(r - 0.87)), 1.0 - smoothstep(0.0, aa * 1.6, abs(r - 0.7))));
      alb *= 1.0 - 0.45 * line * step(r, 0.99);
      rough = mix(rough, rough * 0.62, max(max(in1, in2), max(ring, band)) * (1.0 - line));
    }
    // Fallen petals, gathered in drifts by the wind.
    if (dist < 34.0) {
      vec2 pc = vWorld.xz * 5.5, pid = floor(pc), pf = fract(pc) - 0.5;
      vec3 ph = hash32(pid);
      float drift = smoothstep(0.5, 0.72, textureLod(uNoise, vWorld.xz / 37.0, 0.0).b) * 0.75 + 0.05;
      float pa = ph.z * 6.2832;
      vec2 pq = mat2(cos(pa), -sin(pa), sin(pa), cos(pa)) * (pf - (ph.xy - 0.5) * 0.6);
      pq.x *= 1.75;
      float petal = (1.0 - smoothstep(0.1, 0.13, length(pq))) * step(hash12(pid + 7.3), drift) * (1.0 - smoothstep(22.0, 34.0, dist));
      alb = mix(alb, mix(vec3(0.86, 0.5, 0.58), vec3(0.93, 0.8, 0.82), ph.x), petal * 0.92);
      rough = mix(rough, 0.8, petal);
    }
  }
  if (m == 2) metal = 1.0;
  if (m == 7) metal = 0.6;

  // Paving seen at a low angle stays stone: without this a court floor turns into a sheet of
  // reflected sky that reads as water, or as nothing at all.
  if ((m == 4 || m == 0) && N.y > 0.9) rough = mix(rough, max(rough, 0.72), pow(1.0 - saturate(dot(N, V)), 1.6));
  float vis = sunVisibility(vWorld + N * 0.12 + uSunDir * 0.12);
  vec3 col = shadeSurface(alb, rough, metal, Ns, V, vis, ao, 0.0);
  col += alb * (1.0 - metal) * lampLight(vWorld, Ns) * ao;
  // Gilding in shade mirrors the blue of the sky and comes out olive, which on a floor reads
  // as grass showing through the paving. It keeps its own hue at the brightness it had.
  if (m == 2) col = mix(col, luma(col) * vec3(1.45, 1.0, 0.42), 0.6);
  if (uLattice.w > 0.001) {
    // The Lattice answers every spire that sings: its gilding burns and its stone takes the glow.
    float on = (1.0 - smoothstep(1950.0, 2250.0, distance(vWorld, uLattice.xyz))) * uLattice.w;
    col += (m == 2 ? vec3(1.0, 0.7, 0.32) * 5.0 : m == 5 ? vec3(1.0, 0.78, 0.45) * 1.6 : m == 1 ? vec3(1.0, 0.8, 0.5) * 0.35 : vec3(0.0)) * on;
  }
  if (m == 6) {
    // Lit interiors: the glazing glows warm at dusk.
    // Not every room is lit: each window gets its own brightness, and some stay dark.
    float lit = hash12(floor(vWorld.xz * 0.21) + floor(vWorld.y * 0.09));
    col = col * 0.5 + A.rgb * vec3(1.0, 0.7, 0.4) * uGlow * smoothstep(0.3, 0.75, lit) * (0.5 + 0.9 * lit);
  }
  gl_FragColor = vec4(col, 1.0);
}`;function Uf(n,e){let t=new Fn(n.renderer).bake(jx,1024),i=new Ge({vertexShader:Qx,fragmentShader:e1,defines:{...n.depthDefines,SOFT_SHADOWS:1},uniforms:{...n.lit(),uArchA:{value:t.a},uArchB:{value:t.b},uNoise:e.surfaceUniforms.uNoise,uGlow:{value:3.2},uPlazas:{value:Array.from({length:12},()=>new Be)},uLattice:{value:new Be(3700,430,760,0)}}});return i.userData.layers=t,i}var pl=class{constructor(e,t,i){this.pipe=e,this.terrain=t,this.mesas=i,this.material=Uf(e,t),this.depthMaterial=Nn.depthMaterial(),this.group=new it,this.stats={meshes:0,tris:0},this.quarters=[],this.farSolids=[]}add(e,{near:t=!1}={}){let i=new De(e.build(),this.material);i.matrixAutoUpdate=!1,this.group.add(i);let s=i.geometry.boundingSphere.center;return Math.max(Math.abs(s.x),Math.abs(s.z))<1150&&this.pipe.shadows.addCaster(i,this.depthMaterial,{dynamic:t,fixed:!0}),this.stats.meshes++,this.stats.tris+=e.triCount,i}citadelOn(e,{seed:t,scale:i=1,detail:s=0,along:r=0,inset:o=.42}={}){let a=Math.sign(Un(e.x)-e.z)||1,l=e.x+r,c=e.z+a*e.r*o,h=this.terrain,u=Math.min(h.heightAt(l,c),h.heightAt(l+20,c),h.heightAt(l-20,c),h.heightAt(l,c+15),h.heightAt(l,c-15)),f=new Xt;return f.at(l,u,c,a>0?0:Math.PI,d=>Lf(d,{seed:t,scale:i,detail:s})),this.add(f)}buildFarCities(){let e=new Set(Bc.map(a=>a.id)),t=Object.fromEntries(this.mesas.map(a=>[a.id,a]));this.farSolids.push(this.citadelOn(t.aurel,{seed:11,scale:1.35,detail:1,along:70,inset:.3}).geometry),this.farSolids.push(this.citadelOn(t.crown,{seed:12,scale:1.2,detail:1,along:-20,inset:.2}).geometry),this.farSolids.push(this.citadelOn(t.south1,{seed:13,scale:.85,detail:0,along:-60,inset:.4}).geometry),this.farSolids.push(this.citadelOn(t.south3,{seed:14,scale:.95,detail:0,along:20,inset:.35}).geometry),this.citadelOn(t.elder,{seed:15,scale:1.5,detail:0,inset:.55});{let a=new Xt,l=[592,-262],c=[628,252],h=Math.min(this.terrain.heightAt(l[0],l[1]),this.terrain.heightAt(c[0],c[1]))-1.5;dl(a,(u,f)=>this.terrain.heightAt(u,f),l[0],l[1],c[0],c[1],h,{width:11,span:46,detail:0}),this.farSolids.push(this.add(a).geometry);for(let u of["pin1","pin3","pin6","pin5"]){let f=t[u],d=new Xt,p=this.terrain.heightAt(f.x,f.z);d.at(f.x,p,f.z,0,v=>Wi(v,{r:f.r*.22+1.5,h:22+f.r*.6,sides:8,stages:2,top:"spire",spireH:20+f.r*.5,detail:0,foot:12})),this.add(d)}}for(let[a,l,c,h,u,f]of[[150,296,Math.PI,96,4,1],[-330,222,Math.PI,70,3,2],[640,238,Math.PI,72,3,3],[260,-322,0,80,3,4],[600,-248,0,64,3,5],[-826,30,Math.PI/2,80,3,6]]){let d=new Xt,p=Math.sin(c),v=Math.cos(c),m=0,g=this.terrain.heightAt(a,l);for(;m<80&&this.terrain.heightAt(a+p*(m+6),l+v*(m+6))>g-8;)m+=2;d.at(a+p*m,g+.4,l+v*m,c,x=>Ff(x,{w:h,tiers:u,step:24,out:10,detail:0,seed:f})),this.quarters.push([a+p*m,l+v*m,h/2+10]),this.farSolids.push(this.add(d).geometry)}let i=[];for(let a of this.mesas){if(e.has(a.id)||a.pinnacle||a.r<150)continue;let l=Math.abs(a.z-Un(a.x)),c=l<900?.62:l<2200?.34:.14;if(ts(Math.round(a.x),Math.round(a.z),77)>c)continue;let h=.55+.6*ts(Math.round(a.x),Math.round(a.z),78);this.citadelOn(a,{seed:100+i.length,scale:h,detail:0}),i.push(a)}let s=this.terrain,r=(a,l)=>s.heightAt(a,l),o=0;for(let a=0;a<i.length&&o<14;a++)for(let l=a+1;l<i.length;l++){let c=i[a],h=i[l],u=Math.hypot(c.x-h.x,c.z-h.z),f=u-c.r-h.r;if(f>260||f<20||Math.abs(c.h-h.h)>45)continue;let d=(h.x-c.x)/u,p=(h.z-c.z)/u,v=Math.min(c.h,h.h)-4,m=new Xt;dl(m,r,c.x+d*(c.r*.78),c.z+p*(c.r*.78),h.x-d*(h.r*.78),h.z-p*(h.r*.78),v,{width:9,span:34,detail:0}),this.add(m),o++;break}return i.length}buildPlayable(){let e=this.terrain,t=(l,c)=>e.heightAt(l,c),i={spires:[],solids:[],lanterns:[],planters:[],beds:[],floors:[]};i.plazas=[[-515,-70,9.5,16],[-499,-70,6.6,8],[-372,-392,18.5,12],[66,-498,21.4,12],[150,-15,29.6,14]],i.plazas.forEach((l,c)=>this.material.uniforms.uPlazas.value[c].set(...l));let s=l=>{let c=this.add(l,{near:!0});return i.solids.push(c.geometry),c},r=(l,c,h,u)=>{l.at(c,h,u,0,f=>Df(f)),i.lanterns.push([c,h+2.95,u])};{let l=new Xt,c=-512,h=-70,u=210.4;l.at(c,u,h,Math.PI/2,p=>{fl(p,{w:42,d:26,depth:36,rail:"",detail:1});for(let g of[-1,1])p.at(g>0?7.2:-21,0,12.75,0,x=>vn(x,13.8,{detail:1}));p.at(0,0,13,0,g=>{g.mat_(G.ASHLAR).lathe([[7.4,-36],[7.4,-.75]],24),g.mat_(G.MARBLE).lathe([[7.4,-.75],[7.8,-.6],[7.8,-.3],[7.4,-.3]],24),g.mat_(G.PAVING).lathe([[7.4,-.3],[7.4,0],[0,0]],24),g.mat_(G.GOLD).lathe([[4.6,.012],[4.3,.014]],32),g.lathe([[2.2,.012],[2,.014]],24);for(let x=0;x<7;x++){let M=x/7*Math.PI,y=(x+1)/7*Math.PI,S=Math.cos(M)*7.05,w=Math.sin(M)*7.05,_=Math.cos(y)*7.05,b=Math.sin(y)*7.05;g.at(S,0,w,Math.atan2(-(b-w),_-S),E=>vn(E,Math.hypot(_-S,b-w),{detail:1}))}});for(let g of[-1,1])p.at(g*17.5,0,-11,-Math.PI/2,x=>zn(x,20,{bay:5,colH:5.2,detail:1,colR:.36,grand:!0}));for(let g of[-1,1])for(let x of[-8.5,-3.5,1.5,6.5])p.at(g*19.2,0,x,Math.PI/2,M=>$c(M,2.4));for(let g of[-1,1])p.at(g*12.6,0,7.4,g*.5,x=>Zc(x,1.25));for(let[g,x]of[[-20,11.4],[20,11.4],[-8.6,11.4],[8.6,11.4],[-7.2,-11.6],[7.2,-11.6],[-13.4,-2.5],[13.4,-2.5]]){let M=0;p.at(g,0,x,0,y=>{M=Ys(y,.72)}),i.planters.push([c+x,u+M,h-g])}for(let g of[-1,1]){let x=0;p.at(g*14.3,0,11.95,0,M=>{x=Nf(M,8.4)});for(let M=0;M<6;M++)i.beds.push([c+11.95,u+x,h-g*(10.8+M*1.4),M])}let v=u-t(c-13-7,h)+.3,m=v*2.3;p.at(0,-v,-13-m,-Math.PI/2,g=>qc(g,m,v,18));for(let g of[-1,1])p.mat_(G.ASHLAR).box(g*9.6-.5,-v-2,-13-m,1,v+2.9,m)});for(let[p,v]of[[12.5,20],[12.5,-20],[-12.5,20],[-12.5,-20],[14.7,6.3],[14.7,-6.3]])r(l,c+p,u,h+v);let f=-540,d=-22;l.at(f,t(f,d)+.05,d,0,p=>ul(p,{r:4.6,colH:5.2,n:8,detail:1})),s(l),i.floors.push({x:c,y:u,z:h,w:26,d:42},{x:c+13,y:u,z:h,r:7.4,half:!0}),i.spawn={x:c-7,y:u+.1,z:h,yaw:Math.PI/2},i.vista={x:c+14,y:u+1.7,z:h}}{let l=new Xt,c=[-573.5,-152.9],h=[-446.6,-289.7],u=t(c[0],c[1])+.3,f=t(h[0],h[1])+.3,d=Math.hypot(h[0]-c[0],h[1]-c[1]);dl(l,t,c[0],c[1],h[0],h[1],u,{width:6.4,span:28,detail:1,slope:(f-u)/d,balusters:!0}),i.viaduct={a:c,c:h,ya:u,yc:f},s(l)}{let l=new Xt,c=-372,h=-392,u=t(c,h);l.at(c,u,h,0,f=>{f.mat_(G.PAVING).lathe([[19,-6],[19,.12],[0,.12]],36),f.mat_(G.GOLD).lathe([[12.4,.13],[12,.135]],36);let d=Vr(f,22);i.spires.push({id:"petal",x:c,y:u+d,z:h,base:u,h:22}),i.floors.push({x:c,y:u+.12,z:h,r:19});for(let p=0;p<12;p++){if(p===3||p===8)continue;let v=p/12*Math.PI*2;f.at(Math.cos(v)*16.5,.12,Math.sin(v)*16.5,0,m=>rs(m,.42,p%5===0?3.2:6.4,{sides:12}))}for(let p of[.5,1.3,3,3.9,4.8]){let v=Math.cos(p)*17.8,m=Math.sin(p)*17.8,g=0;f.at(v,.12,m,0,x=>{g=Ys(x,.8)}),i.planters.push([c+v,u+.12+g,h+m])}for(let p of[1,6]){let v=p/12*Math.PI*2,m=(p+1)/12*Math.PI*2,g=Math.cos(v)*16.5,x=Math.sin(v)*16.5,M=Math.cos(m)*16.5,y=Math.sin(m)*16.5;f.at(g,6.52,x,Math.atan2(-(y-x),M-g),S=>{let w=Math.hypot(M-g,y-x);S.mat_(G.MARBLE).box(-.7,0,-.5,w+1.4,.55,1),S.mat_(G.FRIEZE).box(-.6,.55,-.44,w+1.2,.5,.88,"-y"),S.mat_(G.MARBLE).box(-.8,1.05,-.58,w+1.6,.22,1.16)})}for(let[p,v]of[[3,.5],[8,-.35]]){let m=p/12*Math.PI*2,g=Math.cos(m)*17.2,x=Math.sin(m)*17.2;for(let M=0;M<3;M++)f.push().translate(g+Math.cos(m+1.57)*(M*1.9-1.6),.5,x+Math.sin(m+1.57)*(M*1.9-1.6)+M*.4).rotateY(m+v+M*.3).rotateZ(Math.PI/2),f.mat_(G.MARBLE).lathe([[0,-.75],[.42,-.75],[.42,.75],[0,.75]],12),f.pop()}});for(let f of[.6,2.2,3.8,5.4])r(l,c+Math.cos(f)*20.5,t(c+Math.cos(f)*20.5,h+Math.sin(f)*20.5),h+Math.sin(f)*20.5);s(l)}{let l=new Xt,c=-118,h=-459,u=t(c,h)-.1,f=25.4,d=56;l.at(c,u,h,Math.PI,p=>{qc(p,d,f,9);for(let v=0;v<7;v++){let m=v*d/7,g=(v+1)*f/7;for(let x of[-1,1]){let M=g+1.2;for(let y=0;y<=5;y++)for(let S of[3.8,4.5,5.2,6])M=Math.max(M,t(c-(m+y/5*(d/7)),h-x*S)-u+.6);M=Math.min(M,g+9),p.mat_(G.ASHLAR).box(m,-3,x*4.5-.5,d/7+.1,M+3,1),p.mat_(G.MARBLE).box(m-.1,M,x*4.5-.6,d/7+.3,.25,1.2)}}p.mat_(G.PAVING).box(d,f-6,-7,9,6,14,"-y")});for(let p of[-1,1])l.at(c+5,u,h+p*9.5,0,v=>Wi(v,{r:2.6,h:17,sides:6,stages:2,top:"spire",spireH:12,detail:1,foot:8}));s(l)}{let l=new Xt,c=66,h=-498,u=t(c,h);l.at(c,u,h,0,g=>{g.mat_(G.PAVING).lathe([[22,-6],[22,.12],[0,.12]],40),g.mat_(G.GOLD).lathe([[14.4,.13],[14,.135]],40);let x=Vr(g,24);i.spires.push({id:"cantor",x:c,y:u+x,z:h,base:u,h:24}),i.floors.push({x:c,y:u+.12,z:h,r:22});for(let M=0;M<6;M++){let y=M/6*Math.PI*2+.26,S=Math.cos(y)*19.6,w=Math.sin(y)*19.6,_=0;g.at(S,.12,w,0,b=>{_=Ys(b,.8)}),i.planters.push([c+S,u+.12+_,h+w])}});let f=96,d=-590;l.at(f,t(f,d),d,0,g=>hl(g,{w:50,d:19,h:25,bays:7,detail:1,foot:10}));for(let g of[-31,31])l.at(f+g,t(f+g,d+4),d+4,0,x=>Wi(x,{r:4.2,h:44,sides:8,stages:3,top:"spire",spireH:30,detail:1,foot:10}));for(let g of[-13,13])l.at(f+g,t(f+g,d+14),d+14,-Math.PI/2,x=>zn(x,30,{bay:5,colH:5.4,detail:1}));for(let g of[.4,1.9,3.5,5])r(l,c+Math.cos(g)*23.5,t(c+Math.cos(g)*23.5,h+Math.sin(g)*23.5),h+Math.sin(g)*23.5);let p=98,v=-336,m=t(p,v);l.at(p,m,v,0,g=>{g.mat_(G.PAVING).box(-9,-8,-5,18,8.15,10),g.mat_(G.ASHLAR),qs(g,-8,8,.15,17,2.4,0,8.6,6.5,1,16),g.mat_(G.MARBLE),Qi(g,0,.15,1.2,8.6,6.5,1,.75,.36,16),g.at(0,0,0,Math.PI,x=>{x.mat_(G.MARBLE),Qi(x,0,.15,1.2,8.6,6.5,1,.75,.36,16)});for(let x of[-1,1])g.mat_(G.MARBLE).box(x*8-.7,.15,-1.55,1.4,16.9,3.1),g.mat_(G.GOLD).box(x*8-.8,5.2,-1.65,1.6,.22,3.3),g.box(x*8-.8,11.2,-1.65,1.6,.22,3.3);g.mat_(G.FRIEZE).box(-7.3,15.7,-1.26,14.6,1.15,2.52,"+y-y"),g.mat_(G.GOLD).box(-8.4,17,-1.4,16.8,.5,2.8);for(let x of[-1,1])g.at(x*7,17.5,0,0,M=>Wi(M,{r:1.2,h:4,sides:6,stages:1,top:"spire",spireH:7,detail:0,foot:.2,glassEvery:2}))});for(let g of[-1,1])r(l,p+g*6.2,t(p+g*6.2,v-8),v-8);i.gate={x:p,y:m,z:v},i.bridge={from:[p,m+.2,v+4.5],to:[150,t(150,-84)+.3,-84]},s(l)}i.outer=[],i.vines=[],i.banners=[];let o=(l,c,h,u,f)=>{let d=Math.cos(u)*c,p=Math.sin(u)*c,v=Math.cos(f)*c,m=Math.sin(f)*c,g=Math.hypot(v-d,m-p);l.at(d,h,p,Math.atan2(-(m-p),v-d),x=>{x.mat_(G.MARBLE).box(-.7,0,-.5,g+1.4,.55,1),x.mat_(G.FRIEZE).box(-.6,.55,-.44,g+1.2,.5,.88,"-y"),x.mat_(G.MARBLE).box(-.8,1.05,-.58,g+1.6,.22,1.16),x.mat_(G.GOLD).box(-.8,1.27,-.6,g+1.6,.05,1.2,"-y")})};for(let[l,c,h,u,f,d]of[["east",578,-437,24,0,5.5],["south3",517,437,26,1,1.57],["aurel",136,546,28,2,2.9],["south1",-405,435,26,3,3.4],["crown",-1005,-168,34,4,3.93]]){let p=new Xt,v=t(c,h)+.5,m=f===4?25:21,g=f===4?8.4:6.4,x=f===4?16:12,M=Math.PI*2,y=(b,E,R)=>Math.abs(Math.atan2(Math.sin(b-E),Math.cos(b-E)))<R,S=(b,E=Math.PI/x+.02)=>y(b,d,E)||y(b,d+Math.PI,E),w=b=>Math.atan2(-Math.cos(b),-Math.sin(b));p.at(c,v,h,0,b=>{b.mat_(G.PAVING).lathe([[m,-9],[m,.12],[0,.12]],48);let E=f===4?m+8:m,R=f===4?-.25:.12;f===4&&b.mat_(G.PAVING).lathe([[m+8,-9],[m+8,-.25],[m-.2,-.25]],48),b.mat_(G.MARBLE).lathe([[E+1.5,-9],[E+1.5,R-.38],[E+1,R-.38],[E+1,R-.2],[E+.5,R-.2],[E+.5,R-.02],[E-.05,R-.02]],48),b.mat_(G.ASHLAR).lathe([[E+5.6,R-2.7],[E+1.45,R-.4]],48),b.mat_(G.GOLD).lathe([[m*.64,.13],[m*.62,.135]],48),b.mat_(G.GOLD).lathe([[m*.87,.13],[m*.862,.135]],48);let C=Vr(b,u);i.spires.push({id:l,x:c,y:v+C,z:h,base:v,h:u}),i.floors.push({x:c,y:v+.12,z:h,r:m});let L=P=>(P+.5)/x*M,N=[];for(let P=0;P<x;P++)N.push(!S(L(P))),N[P]&&b.at(Math.cos(L(P))*(m-2.8),.12,Math.sin(L(P))*(m-2.8),0,O=>rs(O,.45,g,{sides:12}));for(let P=0;P<x;P++){let O=(P+1)%x;N[P]&&N[O]&&(P*5+f*3)%7!==0&&o(b,m-2.8,.12+g,L(P),L(O))}for(let P=0;P<x;P+=2){let O=P/x*M;if(S(O,.5))continue;let H=Math.cos(O)*(m-1.25),B=Math.sin(O)*(m-1.25),K=0;b.at(H,.12,B,0,k=>{K=Ys(k,.78)}),i.planters.push([c+H,v+.12+K,h+B])}if(f===2){for(let P of[.3,.46])b.mat_(G.GOLD).lathe([[m*P+.22,.13],[m*P,.135]],48);for(let P of[1.571,-1.571])b.at(Math.cos(d+P)*(m-6),.12,Math.sin(d+P)*(m-6),d+P,O=>Zc(O,1.2))}if(f===3)for(let P of[.9,2.2,-.9,-2.2])b.at(Math.cos(d+P)*(m-5.2),.12,Math.sin(d+P)*(m-5.2),w(d+P),O=>$c(O,2.4));if(f===4){let O=m+5.4;for(let H=0;H<12;H++){let B=H/12*M,K=(H+1)/12*M;if(S((B+K)/2,.3))continue;let k=Math.cos(B)*O,Y=Math.sin(B)*O,ee=Math.cos(K)*O,ie=Math.sin(K)*O,ye=Math.hypot(ee-k,ie-Y);b.at(k,-.25,Y,Math.atan2(-(ie-Y),ee-k),$=>zn($,ye,{bay:ye/2,colH:8.2,t:1.2,top:2,detail:1,colR:.5,grand:!0}))}}});let _=(b,E)=>[c+Math.cos(b)*E,h+Math.sin(b)*E];for(let b of[d,d+Math.PI])for(let E of[-.2,.2]){let[R,C]=_(b+E,(f===4?m+8:m)+2.6);r(p,R,t(R,C),C)}if(f===0){for(let R=0;R<10;R++){let C=R*.6283+.31;if(S(C,.3))continue;let[L,N]=_(C,m+8.5);r(p,L,t(L,N),N)}for(let R of[.75,1.9,-.75,-1.9]){let[C,L]=_(d+R,m-4.6);r(p,C,v+.12,L)}let[b,E]=_(d,m+13);p.at(b,t(b,E)-.3,E,0,R=>Wi(R,{r:3.1,h:23,sides:8,stages:3,top:"spire",spireH:13,detail:1,foot:6}))}if(f===1){let[b,E]=_(5.55,m+11);p.at(b,t(b,E)+.05,E,0,B=>ul(B,{r:4.2,colH:4.8,n:8,detail:1}));let R=18,[C,L]=_(d,m+8.5),N=w(d)+Math.PI/2,P=Math.cos(N),O=-Math.sin(N),H=t(C,L)-.15;p.at(C-P*R/2,H,L-O*R/2,N,B=>zn(B,R,{bay:3.6,colH:4.6,detail:1})),i.vines.push([[C-P*R/2,H+6.6,L-O*R/2],[C+P*R/2,H+6.6,L+O*R/2],{drop:2.8,density:1.4}])}if(f===2){let[b,E]=_(d,m+19),R=Math.min(t(b,E),t(..._(d,m+12)))-.2;p.at(b,R,E,w(d),C=>{hl(C,{w:30,d:12,h:15,bays:5,detail:1,foot:6});for(let L of[-19,19])C.at(L,0,1,0,N=>Wi(N,{r:3.3,h:26,sides:8,stages:3,top:"spire",spireH:14,detail:1,foot:6}))})}if(f===3)for(let b of[.785,2.356,-.785,-2.356]){let E=d+b,R=14,[C,L]=_(E,m+8),N=w(E)+Math.PI/2,P=Math.cos(N),O=-Math.sin(N),H=t(C,L)-.15;p.at(C-P*R/2,H,L-O*R/2,N,B=>zn(B,R,{bay:3.5,colH:4.2,detail:1})),i.vines.push([[C-P*R/2,H+6.2,L-O*R/2],[C+P*R/2,H+6.2,L+O*R/2],{drop:3,density:1.6}])}if(f===4){for(let b of[-.36,.36]){let[E,R]=_(d+b,m+15.5);p.at(E,t(E,R)-.3,R,0,C=>Wi(C,{r:3.6,h:30,sides:8,stages:4,top:"spire",spireH:17,detail:1,foot:6}))}for(let b=0;b<12;b++){let E=(b+.5)/12*M;if(S(E,.3)||b%2)continue;let[R,C]=_(E,m+4.7);i.banners.push([R,v+8.6,C,w(E),1.5,5.6])}}s(p),this.material.uniforms.uPlazas.value[5+f].set(c,h,m*.56,8+f*2),i.outer.push({id:l,x:c,z:h,y:v,r:m,away:d,style:f})}{let l=new Xt,c=150,h=-15,u=t(c,h);l.at(c,u,h,0,f=>{f.mat_(G.PAVING).lathe([[40,-8],[40,.1],[0,.1]],48),f.mat_(G.GOLD).lathe([[30.4,.11],[30,.115]],48),f.lathe([[9.3,.11],[9,.115]],32);let d=14,p=34,v=2*p*Math.sin(Math.PI/d);for(let g=0;g<d;g++){if(g===10)continue;let x=g/d*Math.PI*2,M=(g+1)/d*Math.PI*2,y=Math.cos(x)*p,S=Math.sin(x)*p,w=Math.cos(M)*p,_=Math.sin(M)*p;f.at(y,.1,S,Math.atan2(-(_-S),w-y),b=>zn(b,v,{bay:v,colH:9.5,t:1.5,top:2.8,detail:1,colR:.72,grand:!0}))}for(let g=0;g<d;g++){if(g===10||g===11)continue;let x=g/d*Math.PI*2,M=Math.cos(x)*37.7,y=Math.sin(x)*37.7,S=0;f.at(M,.1,y,0,w=>{S=Ys(w,.85)}),i.planters.push([c+M,u+.1+S,h+y])}let m=Vr(f,28);i.spires.push({id:"choir",x:c,y:u+m,z:h,base:u,h:28}),i.floors.push({x:c,y:u+.1,z:h,r:40})}),s(l),i.arena={x:c,y:u,z:h,r:31}}let a=["petal","cantor","choir","east","south3","aurel","south1","crown"];return i.spires.sort((l,c)=>a.indexOf(l.id)-a.indexOf(c.id)),i}};var t1=`
in vec3 aInfo;      // x: across (-1..1), y: distance along the fall (m), z: total length (m)
out vec3 vWorld; out vec3 vInfo;
void main() {
  vWorld = position; vInfo = aInfo;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`,i1=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
uniform sampler2D uNoise;
uniform sampler2D uLinDepth;
uniform vec2 uResolution;
uniform float uTime;
in vec3 vWorld; in vec3 vInfo;
void main() {
  float across = vInfo.x, along = vInfo.y, total = vInfo.z;
  // Falling water speeds up, so the streak pattern stretches further down.
  float fall = sqrt(along * 19.6 + 9.0);
  float tt = uTime * 0.62;
  vec2 uv1 = vec2(across * 0.7 + 3.1, along * 0.013 - tt * 0.9 - fall * 0.012);
  vec2 uv2 = vec2(across * 1.9 - 1.3, along * 0.031 - tt * 1.5);
  vec2 uv3 = vec2(across * 4.7, along * 0.075 - tt * 2.4);
  float n = texture(uNoise, uv1).r * 0.5 + texture(uNoise, uv2).g * 0.32 + texture(uNoise, uv3).b * 0.28;
  // Thin strands and beads that fall faster than the sheet they are part of.
  float strands = texture(uNoise, vec2(across * 9.0 + 0.7, along * 0.02 - tt * 1.9 - fall * 0.02)).a;
  float fine = texture(uNoise, vec2(across * 23.0, along * 0.055 - tt * 3.2)).r;
  // The sheet breaks up into veils toward the bottom and frays at its edges.
  float breakup = smoothstep(0.0, 1.0, along / max(total, 1.0));
  float edge = 1.0 - smoothstep(0.55, 1.0, abs(across) + (n - 0.5) * 0.5);
  float mass = n * 0.72 + strands * 0.4;
  float body = smoothstep(0.3 + 0.22 * breakup, 0.56 + 0.16 * breakup, mass) * edge;
  float lip = 1.0 - smoothstep(0.0, 5.0, along);
  float alpha = saturate(body * (0.97 - 0.28 * breakup) + lip * edge * 0.8);
  // Fade into whatever the water meets so there is no hard line at the cliff or the lake.
  float sceneZ = texture(uLinDepth, gl_FragCoord.xy / uResolution).r;
  float viewZ = -(viewMatrix * vec4(vWorld, 1.0)).z;
  alpha *= saturate((sceneZ - viewZ) * 0.8 + 0.25);
  if (alpha < 0.01) discard;
  vec3 V = normalize(cameraPosition - vWorld);
  float vis = sunVisibility(vWorld + uSunDir * 1.5);
  float back = pow(saturate(dot(-V, uSunDir)), 3.0);
  vec3 light = uSunColor * 0.3183 * vis * (0.55 + 1.6 * back) + shIrradiance(vec3(0.0, 1.0, 0.0)) * 0.9;
  float white = smoothstep(0.42, 0.8, n * 0.55 + strands * 0.35 + fine * 0.3);
  vec3 col = mix(vec3(0.5, 0.64, 0.7), vec3(1.0), white) * light;
  gl_FragColor = vec4(col, alpha);
}`,n1=`
in vec4 iPos;      // xyz: emitter, w: size
in vec4 iParam;    // x: phase, y: rise speed, z: drift, w: lifetime
uniform float uTime;
uniform vec3 uWind;
out vec2 vUv; out float vLife; out vec3 vWorld; out float vSeed;
void main() {
  float t = fract(uTime / iParam.w + iParam.x);
  vLife = t; vSeed = iParam.x;
  vec3 c = iPos.xyz + vec3(uWind.x, 0.0, uWind.z) * (t * iParam.w * 2.2 * iParam.z);
  c.y += t * iParam.y * iParam.w;
  c.xz += vec2(sin(iParam.x * 40.0), cos(iParam.x * 57.0)) * iPos.w * 0.5 * t;
  float size = iPos.w * (0.45 + 1.5 * t);
  vec3 right = normalize(vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]));
  vec3 up = normalize(vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]));
  float a = iParam.x * 6.283 + t * 0.6, ca = cos(a), sa = sin(a);
  vec2 q = vec2(position.x * ca - position.y * sa, position.x * sa + position.y * ca);
  vWorld = c + (right * q.x + up * q.y) * size;
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`,s1=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
uniform sampler2D uNoise;
uniform sampler2D uLinDepth;
uniform vec2 uResolution;
in vec2 vUv; in float vLife; in vec3 vWorld; in float vSeed;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float puff = texture(uNoise, vUv * 0.42 + vSeed * 3.7).r;
  float a = 1.0 - smoothstep(0.0, 1.0, r + (puff - 0.5) * 0.6);
  a = a * a * smoothstep(0.0, 0.15, vLife) * (1.0 - smoothstep(0.4, 1.0, vLife)) * 0.2;
  float sceneZ = texture(uLinDepth, gl_FragCoord.xy / uResolution).r;
  float viewZ = -(viewMatrix * vec4(vWorld, 1.0)).z;
  a *= saturate((sceneZ - viewZ) * 0.12) * saturate(viewZ * 0.08);
  if (a < 0.004) discard;
  vec3 V = normalize(cameraPosition - vWorld);
  float vis = terrainSunVis(vWorld) * cloudShadow(vWorld);
  float back = pow(saturate(dot(-V, uSunDir)), 2.0);
  vec3 light = uSunColor * 0.3183 * vis * (0.5 + 2.2 * back) + shIrradiance(vec3(0.0, 1.0, 0.0));
  gl_FragColor = vec4(vec3(0.74, 0.77, 0.8) * light, a);
}`,ml=class{constructor(e,t,i){this.pipe=e,this.terrain=t;let s=e.depthDefines,r={...e.lit(),...e.sceneUniforms,uNoise:t.surfaceUniforms.uNoise};this.fallMat=new Ge({vertexShader:t1,fragmentShader:i1,uniforms:r,defines:s,transparent:!0,depthWrite:!1,side:At}),this.wind=new U(.9,0,.4),this.mistMat=new Ge({vertexShader:n1,fragmentShader:s1,uniforms:{...r,uWind:{value:this.wind}},defines:s,transparent:!0,depthWrite:!1}),this.group=new it,this.falls=[];let o=[],a=[],l=[],c=[],h=Ct(31337),u=(x,M,y,S,w,_,b=2.6)=>{let E=t,R=[],C=0,L=0,N=null,P=null;for(let ie=0;ie<400;ie++){let ye=x+y*C,$=M+S*C,oe=E.heightAt(ye,$),fe=C/b,Se=Math.max(_-4.905*fe*fe,oe+.25),ae=[ye,Se,$];if(N&&(L+=Math.hypot(ae[0]-N[0],ae[1]-N[1],ae[2]-N[2])),R.push({p:ae,len:L}),N=ae,Se<=.4||ie>6&&oe>Se-.3&&oe<3){P=ae;break}if(ie>10&&Se<=oe+.3&&E.heightAt(ye+y*4,$+S*4)>oe-1.2){P=ae;break}C+=Se>oe+1?.35:1.2}if(R.length<4||L<12)return null;let O=o.length/3,H=-S,B=y;for(let{p:ie,len:ye}of R){let $=w*(.5+.12*Math.min(1,ye/30));o.push(ie[0]-H*$+y*.4,ie[1],ie[2]-B*$+S*.4,ie[0]+H*$+y*.4,ie[1],ie[2]+B*$+S*.4),a.push(-1,ye,L,1,ye,L)}for(let ie=0;ie<R.length-1;ie++){let ye=O+ie*2;l.push(ye,ye+1,ye+2,ye+1,ye+3,ye+2)}let K=P??R[R.length-1].p,k=_-K[1],Y=Math.min(44,Math.round(10+k/5));for(let ie=0;ie<Y;ie++)c.push([K[0]+(h()-.5)*w*1.6,K[1]+1+h()*3,K[2]+(h()-.5)*w*1.6,w*(1.3+h()*1.5)+k*.03,h(),.9+h()*1.6,.4+h(),7+h()*6]);let ee=R[Math.floor(R.length*.55)].p;for(let ie=0;ie<5;ie++)c.push([ee[0]+y*2,ee[1]-h()*k*.25,ee[2]+S*2,w*(1+h()),h(),-1.5-h()*2,.6+h(),6+h()*5]);return this.falls.push({top:[x,_,M],end:K,width:w,drop:k}),K};for(let x of dn){let[M,y]=x.out,S=x.r;for(;S<170&&t.heightAt(x.x+M*S,x.z+y*S)>x.level-2.2;)S+=1;u(x.x+M*(S-1.5),x.z+y*(S-1.5),M,y,13,x.level-.5);for(let w of[-1,1])u(x.x+M*(S-1.5)-y*w*15,x.z+y*(S-1.5)+M*w*15,M,y,4.5,x.level-1.2,2)}for(let x of i){if(x.pinnacle||x.r<140||Math.max(Math.abs(x.x),Math.abs(x.z))<1050)continue;let M=ts(Math.round(x.x),Math.round(x.z),55),y=Math.abs(x.z-Un(x.x));if(M>(y<1400?.7:.35))continue;let S=Math.sign(Un(x.x)-x.z)||1,w=(M*9.7%1-.5)*1.6,_=Math.sin(w),b=Math.cos(w)*S,E=x.r*.5,R=t.heightAt(x.x+_*E,x.z+b*E);for(;E<x.r*1.5&&t.heightAt(x.x+_*E,x.z+b*E)>R-6;)R=Math.min(R,t.heightAt(x.x+_*E,x.z+b*E)+.1),E+=1.5;u(x.x+_*(E-2),x.z+b*(E-2),_,b,9+M*8,R-1.5,3.2)}let f=new Tt;f.setAttribute("position",new Ce(o,3)),f.setAttribute("aInfo",new Ce(a,3)),f.setIndex(l);let d=new De(f,this.fallMat);d.frustumCulled=!1,d.renderOrder=2,this.group.add(d);let p=new Ut;p.setAttribute("position",new Ce([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),p.setIndex([0,1,2,0,2,3]);let v=new Float32Array(c.length*4),m=new Float32Array(c.length*4);c.forEach((x,M)=>{v.set(x.slice(0,4),M*4),m.set(x.slice(4),M*4)}),p.setAttribute("iPos",new lt(v,4)),p.setAttribute("iParam",new lt(m,4)),p.instanceCount=c.length;let g=new De(p,this.mistMat);g.frustumCulled=!1,g.renderOrder=3,this.group.add(g),this.mistCount=c.length}};var r1=Math.PI*2;function o1(n,e,t,i,{sides:s=180,teeth:r=0,toothLen:o=0}={}){n.mat_(G.MARBLE).lathe([[e-t,-i],[e+t,-i]],s),n.lathe([[e+t,i],[e-t,i]],s),n.mat_(G.GOLD).lathe([[e+t,-i],[e+t+i*.35,-i*.4],[e+t+i*.35,i*.4],[e+t,i]],s),n.lathe([[e-t,i],[e-t-i*.3,i*.4],[e-t-i*.3,-i*.4],[e-t,-i]],s),n.mat_(G.FRIEZE).lathe([[e-t*.45,-i*1.04],[e+t*.45,-i*1.04]],s),n.lathe([[e+t*.45,i*1.04],[e-t*.45,i*1.04]],s);for(let a=0;a<r;a++){let l=a/r*r1;n.push().rotateY(l).translate(e+t,0,0),n.mat_(G.MARBLE).box(0,-i*.7,-o*.5,o*.9,i*1.4,o),n.mat_(G.GOLD).box(o*.9,-i*.35,-o*.3,o*.3,i*.7,o*.6),n.pop()}}var gl=class{constructor(e,t){this.group=new it,this.center=new U(3700,430,760),this.rings=[];let i=(s,r,o,a,l,c,h,u)=>{let f=new Xt;if(o1(f,s,r,o,a),a.pendants)for(let v=0;v<a.pendants;v++){let m=Math.PI*(.18+.64*(v/(a.pendants-1))),g=120+260*Math.abs(Math.sin(v*2.4+1));f.push().translate(Math.sin(m)*(s-r),0,Math.cos(m)*(s-r)).rotateZ(Math.PI/2),f.mat_(G.GOLD).lathe([[1.2,0],[1.2,g*.82],[5.5,g*.86],[7.5,g*.92],[3,g*.97],[0,g]],8),f.pop()}let d=new De(f.build(),t);d.frustumCulled=!1;let p=new it;return p.position.copy(this.center),p.rotation.set(l,c,h),p.add(d),this.group.add(p),this.rings.push({mesh:d,pivot:p,spin:u,tris:f.triCount}),d};i(1500,26,15,{sides:220,teeth:72,toothLen:30,pendants:9},0,.32,Math.PI/2,0),i(1010,13,8,{sides:180,teeth:48,toothLen:18},.5,.1,Math.PI/2-.5,.006),i(1840,5,3.4,{sides:220},-.45,.5,Math.PI/2+.35,-.004),i(640,6,4,{sides:140,teeth:36,toothLen:10},.9,-.3,Math.PI/2-.2,.011),this.group.updateMatrixWorld(!0)}update(e){for(let t of this.rings)t.spin&&(t.mesh.rotation.y+=t.spin*e,t.mesh.updateMatrixWorld())}};var a1=`${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}`,l1=`
in vec3 aInfo;      // x: phase, y: hang (0 at the rod, 1 at the tip), z: unused
uniform float uTime; uniform vec3 uWind;
out vec3 vWorld; out vec3 vNormal; out vec2 vUv;
vec3 sway(vec3 p, float hang, float ph) {
  float w = hang * hang;
  float a = uTime * 1.6 + ph + hang * 2.6;
  return p + vec3(uWind.x, 0.0, uWind.z) * w * (0.22 + 0.16 * sin(a)) + vec3(sin(a * 1.3 + p.y) * 0.05, 0.0, cos(a * 0.9) * 0.06) * w;
}
void main() {
  vec3 p = sway(position, aInfo.y, aInfo.x);
  // Rebuild the normal from the displaced cloth so the folds catch the light.
  vec3 px = sway(position + normal.zyx * vec3(0.05, 0.0, -0.05), aInfo.y, aInfo.x);
  vec3 py = sway(position - vec3(0.0, 0.05, 0.0), min(1.0, aInfo.y + 0.0125), aInfo.x);
  vNormal = normalize(cross(py - p, px - p));
  vWorld = p; vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,c1=`
${a1}
in vec3 vWorld; in vec3 vNormal; in vec2 vUv;
void main() {
  vec3 N = normalize(vNormal); vec3 V = normalize(cameraPosition - vWorld);
  if (dot(N, V) < 0.0) N = -N;
  // Swallow-tail cut at the bottom edge.
  float tail = 1.0 - vUv.y;
  if (tail < 0.1 * (1.0 - abs(vUv.x - 0.5) * 2.0)) discard;
  vec2 q = vUv - vec2(0.5, 0.62);
  q.y *= 4.0;
  float ring = smoothstep(0.03, 0.0, abs(length(q) - 0.3)) + smoothstep(0.02, 0.0, abs(length(q) - 0.16));
  float ray = smoothstep(0.012, 0.0, abs(q.x)) * step(abs(q.y), 0.62) + smoothstep(0.05, 0.0, abs(q.y)) * step(abs(q.x), 0.3);
  float border = step(abs(vUv.x - 0.5), 0.5) * (1.0 - step(abs(vUv.x - 0.5), 0.42)) + (1.0 - step(0.03, vUv.y));
  float gold = saturate(max(max(ring, ray * 0.9), border));
  float weave = 0.9 + 0.1 * sin(vUv.x * 240.0) * sin(vUv.y * 900.0);
  vec3 alb = mix(vec3(0.3, 0.022, 0.035) * weave, vec3(0.95, 0.7, 0.3), gold);
  float vis = sunVisibility(vWorld + uSunDir * 0.2);
  vec3 col = shadeSurface(alb, mix(0.85, 0.35, gold), gold, N, V, vis, 1.0, 0.0);
  // Thin cloth lets the low sun through.
  col += alb * uSunColor * 0.3183 * saturate(dot(-N, uSunDir)) * 0.55 * vis * (1.0 - gold);
  gl_FragColor = vec4(col, 1.0);
}`,h1=`
in vec4 iSeed;
uniform float uTime; uniform vec3 uWind; uniform vec3 uCenter; uniform float uBox;
out vec2 vUv; out vec3 vLight; out float vShade;
${Ye.replace(/vec3 srgbToLinear[\s\S]*$/,"")}
${vt}
${yt}
uniform vec3 uSunDir; uniform vec3 uSunColor;
void main() {
  float t = uTime;
  // Each petal falls slowly, pushed along by the wind, and wraps inside the box.
  vec3 base = iSeed.xyz * uBox + vec3(uWind.x * 1.6, -0.55 - iSeed.w * 0.5, uWind.z * 1.6) * t;
  base.xz += vec2(sin(t * 0.7 + iSeed.w * 40.0), cos(t * 0.5 + iSeed.x * 31.0)) * 0.6;
  vec3 c = uCenter + mod(base - uCenter + uBox * 0.5, uBox) - uBox * 0.5;
  float ground = terrainHeight(c.xz);
  float fade = smoothstep(0.0, 0.6, c.y - ground) * (1.0 - smoothstep(0.42, 0.5, length(c - uCenter) / uBox));
  float a = t * (2.0 + iSeed.w * 3.0) + iSeed.x * 50.0, b = t * 1.3 + iSeed.z * 20.0;
  vec3 ax = normalize(vec3(cos(a) * cos(b), sin(b), sin(a) * cos(b))), ay = normalize(cross(ax, vec3(0.3, 1.0, 0.2)));
  vec3 wp = c + (ax * position.x + ay * position.y) * (0.035 + 0.03 * iSeed.w) * fade;
  vUv = position.xy;
  vShade = 0.75 + 0.25 * sin(a);
  vLight = uSunColor * 0.3183 * terrainSunVis(c) * 0.9 + shIrradiance(vec3(0.0, 1.0, 0.0));
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`,u1=`
in vec2 vUv; in vec3 vLight; in float vShade;
void main() {
  // A rounded petal with a notch.
  float d = length(vUv * vec2(1.0, 1.25) + vec2(0.0, 0.15));
  if (d > 0.9 || (vUv.y > 0.55 && abs(vUv.x) < 0.12)) discard;
  vec3 alb = mix(vec3(0.86, 0.5, 0.6), vec3(0.95, 0.78, 0.82), vUv.y * 0.5 + 0.5) * vShade;
  gl_FragColor = vec4(alb * vLight, 1.0);
}`,f1=`
in vec4 iSeed;
uniform float uTime; uniform vec3 uWind; uniform vec3 uCenter; uniform float uBox;
out vec2 vUv; out float vGlow;
${Ye.replace(/vec3 srgbToLinear[\s\S]*$/,"")}
${yt}
uniform vec3 uSunDir;
void main() {
  float t = uTime;
  // Carried slowly along by the wind, wandering a little, wrapped inside a box around the camera.
  vec3 base = iSeed.xyz * uBox + vec3(uWind.x * 0.45, 0.0, uWind.z * 0.45) * t;
  base += vec3(sin(t * 0.4 + iSeed.w * 40.0), sin(t * 0.33 + iSeed.x * 17.0), cos(t * 0.37 + iSeed.y * 31.0)) * 0.6;
  vec3 c = uCenter + mod(base - uCenter + uBox * 0.5, uBox) - uBox * 0.5;
  vec3 toC = cameraPosition - c;
  float d = length(toC);
  float fade = smoothstep(0.1, 0.8, c.y - terrainHeight(c.xz)) * (1.0 - smoothstep(0.38, 0.5, length(c - uCenter) / uBox)) * smoothstep(0.7, 2.5, d);
  // Forward scattering: they blaze when the sun is behind them and all but vanish otherwise.
  float mu = dot(-toC / d, uSunDir);
  float phase = 0.14 + 2.9 * pow(max(mu, 0.0), 6.0);
  float twinkle = 0.55 + 0.45 * sin(t * (1.5 + iSeed.w * 3.0) + iSeed.x * 60.0);
  vGlow = fade * terrainSunVis(c) * phase * twinkle;
  float size = (0.011 + 0.012 * iSeed.w) * (1.0 + d * 0.09);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), toC)), up = normalize(cross(toC, right));
  vUv = position.xy;
  gl_Position = projectionMatrix * viewMatrix * vec4(c + (right * position.x + up * position.y) * size, 1.0);
}`,d1=`
uniform vec3 uSunColor;
in vec2 vUv; in float vGlow;
void main() {
  float a = exp(-dot(vUv, vUv) * 3.6) - 0.027;
  if (a <= 0.0 || vGlow <= 0.002) discard;
  gl_FragColor = vec4(uSunColor * (0.13 * a * vGlow), 0.0);
}`,p1=`
in vec4 iSeed;
uniform float uTime; uniform vec3 uCenter; uniform float uBox;
out vec2 vUv; out vec3 vLight; out float vKind;
${Ye.replace(/vec3 srgbToLinear[sS]*$/,"")}
${vt}
${yt}
uniform vec3 uSunDir; uniform vec3 uSunColor;
void main() {
  float t = uTime, s = iSeed.w;
  // Each one wanders a slow loop with a quicker flutter on top, wrapped around the camera.
  float ang = t * (0.2 + 0.22 * s) + s * 40.0;
  vec2 base = (iSeed.xz - 0.5) * uBox + vec2(sin(ang), cos(ang * 0.83 + s * 9.0)) * 3.4 + vec2(sin(t * 1.3 + s * 9.0), cos(t * 1.7 + s * 5.0)) * 0.45;
  vec2 c = uCenter.xz + mod(base - uCenter.xz + uBox * 0.5, uBox) - uBox * 0.5;
  float ground = terrainHeight(c);
  float y = ground + 0.6 + 1.5 * iSeed.y + 0.3 * sin(t * 2.3 + s * 30.0);
  // Only over the high meadows, and fading out toward the edge of their box.
  float fade = (1.0 - smoothstep(0.4, 0.5, length(c - uCenter.xz) / uBox)) * step(60.0, ground);
  vec2 fw = normalize(vec2(cos(ang), -0.83 * sin(ang * 0.83 + s * 9.0)) + 1e-3);
  vec3 F = vec3(fw.x, 0.0, fw.y), R = vec3(-F.z, 0.0, F.x);
  float flap = sin(t * (15.0 + 9.0 * s) + s * 50.0);
  float size = (0.06 + 0.035 * fract(s * 3.1)) * fade;
  // Wings hinge on the body: the tips swing up and in on every beat.
  vec3 wing = R * position.x * (1.0 - 0.5 * abs(flap)) + vec3(0.0, abs(position.x) * flap * 0.8, 0.0) + F * position.y;
  vec3 wp = vec3(c.x, y, c.y) + wing * size;
  vUv = position.xy;
  vKind = fract(s * 5.7);
  vLight = uSunColor * 0.3183 * terrainSunVis(vec3(c.x, y, c.y)) * (0.75 + 0.25 * flap) + shIrradiance(vec3(0.0, 1.0, 0.0));
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`,m1=`
in vec2 vUv; in vec3 vLight; in float vKind;
void main() {
  // Two rounded wings with a darker margin.
  vec2 p = vec2(abs(vUv.x), vUv.y);
  float d = length((p - vec2(0.48, 0.08)) * vec2(1.0, 0.85));
  if (d > 0.52 || p.x < 0.03) discard;
  vec3 alb = vKind < 0.34 ? vec3(0.9, 0.9, 0.82) : vKind < 0.6 ? vec3(0.95, 0.72, 0.16) : vKind < 0.82 ? vec3(0.22, 0.4, 0.9) : vec3(0.9, 0.36, 0.1);
  alb *= mix(1.0, 0.25, smoothstep(0.36, 0.5, d));
  gl_FragColor = vec4(alb * vLight, 1.0);
}`,g1=`
in vec4 iBird;     // x: flock, y: place in flock, z: phase, w: size
uniform float uTime;
out float vShade;
void main() {
  float f = iBird.x, t = uTime * (0.045 + 0.012 * f) + f * 2.1;
  vec3 centre = vec3(60.0 + 260.0 * sin(f * 1.7), 150.0 + 46.0 * f + 14.0 * sin(t * 2.0), -30.0 + 150.0 * cos(f * 2.3));
  float R = 230.0 + 90.0 * f;
  vec3 c = centre + vec3(cos(t) * R, 0.0, sin(t) * R * 0.7);
  vec3 fwd = normalize(vec3(-sin(t) * R, 0.0, cos(t) * R * 0.7)), right = vec3(-fwd.z, 0.0, fwd.x);
  // Loose V formation that breathes a little.
  float k = iBird.y, side = mod(k, 2.0) * 2.0 - 1.0, row = floor((k + 1.0) * 0.5);
  c += -fwd * row * 5.0 + right * side * row * 3.6 + vec3(0.0, sin(uTime * 0.6 + iBird.z) * 1.6, 0.0);
  float flap = sin(uTime * (5.5 + iBird.z) + iBird.z * 6.0);
  vec3 p = position * iBird.w;
  p.y += abs(position.x) * flap * 0.55 * iBird.w;
  vec3 wp = c + right * p.x + vec3(0.0, p.y, 0.0) + fwd * p.z;
  vShade = 0.5 + 0.5 * flap;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`,v1=`
in float vShade;
void main() { gl_FragColor = vec4(vec3(0.035, 0.035, 0.045) * (0.7 + 0.5 * vShade), 1.0); }`,vl=class{constructor(e,t,i){this.pipe=e,this.group=new it,this.wind=i.wind;let s={...e.lit(),uWind:{value:this.wind}};this._b={pos:[],nrm:[],uv:[],info:[],idx:[]},this.bannerMat=new Ge({vertexShader:l1,fragmentShader:c1,uniforms:s,defines:e.depthDefines,side:At}),this._v={9:[],4:[]},this.forest=i,this.rnd=Ct(8675309);let r=520,o=new Float32Array(r*4),a=Ct(99);for(let x=0;x<r*4;x++)o[x]=a();let l=new Ut;l.setAttribute("position",new Ce([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),l.setIndex([0,1,2,0,2,3]),l.setAttribute("iSeed",new lt(o,4)),l.instanceCount=r,this.petalCenter=new U,this.petals=new De(l,new Ge({vertexShader:h1,fragmentShader:u1,side:At,uniforms:{...s,uCenter:{value:this.petalCenter},uBox:{value:46}}})),this.petals.frustumCulled=!1,this.group.add(this.petals);let c=700,h=new Float32Array(c*4);for(let x=0;x<c*4;x++)h[x]=a();let u=new Ut;u.setAttribute("position",new Ce([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),u.setIndex([0,1,2,0,2,3]),u.setAttribute("iSeed",new lt(h,4)),u.instanceCount=c,this.motes=new De(u,new Ge({vertexShader:f1,fragmentShader:d1,uniforms:{...s,uCenter:{value:this.petalCenter},uBox:{value:34}},transparent:!0,depthWrite:!1,blending:Ns,blendEquation:Bi,blendSrc:In,blendDst:In})),this.motes.frustumCulled=!1,this.groupT=new it,this.groupT.add(this.motes);let f=56,d=new Float32Array(f*4);for(let x=0;x<f*4;x++)d[x]=a();let p=new Ut;p.setAttribute("position",new Ce([-1,-.5,0,-1,.7,0,0,-.3,0,0,.45,0,1,-.5,0,1,.7,0],3)),p.setIndex([0,2,1,1,2,3,2,4,3,3,4,5]),p.setAttribute("iSeed",new lt(d,4)),p.instanceCount=f,this.butterflies=new De(p,new Ge({vertexShader:p1,fragmentShader:m1,side:At,uniforms:{...s,uCenter:{value:this.petalCenter},uBox:{value:44}}})),this.butterflies.frustumCulled=!1,this.group.add(this.butterflies);let v=33,m=new Float32Array(v*4);for(let x=0;x<v;x++)m.set([Math.floor(x/11),x%11,a()*3,.9+a()*.5],x*4);let g=new Ut;g.setAttribute("position",new Ce([0,0,.5,-1.6,0,-.1,-.5,0,-.35,0,0,.5,.5,0,-.35,1.6,0,-.1],3)),g.setAttribute("iBird",new lt(m,4)),g.instanceCount=v,this.birds=new De(g,new Ge({vertexShader:g1,fragmentShader:v1,uniforms:{uTime:e.globals.uTime},side:At})),this.birds.frustumCulled=!1,this.group.add(this.birds)}banner(e,t,i,s,r=1.3,o=4.2){let a=this._b,l=4,c=16,h=a.pos.length/3,u=this.rnd()*6.283,f=Math.cos(s),d=Math.sin(s);for(let p=0;p<=c;p++)for(let v=0;v<=l;v++){let m=v/l,g=p/c,x=(m-.5)*r;a.pos.push(e+x*f,t-g*o,i-x*d),a.nrm.push(d,0,f),a.uv.push(m,g),a.info.push(u,g,0)}for(let p=0;p<c;p++)for(let v=0;v<l;v++){let m=h+p*(l+1)+v,g=m+l+1;a.idx.push(m,g,m+1,m+1,g,g+1)}}vines(e,t,{drop:i=2.2,density:s=1.6}={}){let r=Math.hypot(t[0]-e[0],t[2]-e[2]),o=Math.round(r*s),a=this.rnd,l=(t[0]-e[0])/r,c=(t[2]-e[2])/r;for(let h=0;h<o;h++){let u=a(),f=e[0]+(t[0]-e[0])*u,d=e[2]+(t[2]-e[2])*u,p=e[1]+(t[1]-e[1])*u,v=i*(.45+.75*a()),m=.5+.35*a(),g=a()*Math.PI,x=(a()-.5)*.7,M=Math.cos(g),y=Math.sin(g);this._v[9].push({x:f-c*x,y:p,z:d+l*x,ux:M*m*.5,uz:y*m*.5,len:v,ph:a()*6.283,r:a()}),h%2===0&&this._v[4].push({x:f-c*x*1.3,y:p+.55,z:d+l*x*1.3,ux:l*.75,uz:c*.75,len:1+.5*a(),ph:a()*6.283,r:a()})}}finish(){let e=this._b;if(e.pos.length){let t=new Tt;t.setAttribute("position",new Ce(e.pos,3)),t.setAttribute("normal",new Ce(e.nrm,3)),t.setAttribute("uv",new Ce(e.uv,2)),t.setAttribute("aInfo",new Ce(e.info,3)),t.setIndex(e.idx);let i=new De(t,this.bannerMat);i.frustumCulled=!1,this.group.add(i)}for(let t of[9,4]){let i=this._v[t];if(!i.length)continue;let s=[],r=[],o=[],a=[],l=[],c=[];for(let d of i){let p=s.length/3;for(let[v,m]of[[-1,0],[1,0],[1,1],[-1,1]])s.push(d.x+d.ux*v,d.y-d.len*(1-m),d.z+d.uz*v),r.push(-d.uz*.5,.75,d.ux*.5),o.push(v*.5+.5,m),a.push(0,d.ph,(1-m)*2.2),l.push(.25*(1-m),d.r);c.push(p,p+1,p+2,p,p+2,p+3)}let h=d=>new lt(new Float32Array(d),4),u=new Ut;u.setAttribute("position",new Ce(s,3)),u.setAttribute("normal",new Ce(r,3)),u.setAttribute("uv",new Ce(o,2)),u.setAttribute("aWind",new Ce(a,3)),u.setAttribute("aLeaf",new Ce(l,2)),u.setIndex(c),u.setAttribute("iTree",h([0,0,0,1])),u.setAttribute("iParam",h([0,.5,t,0])),u.instanceCount=1;let f=new De(u,this.forest._mkLeaf(t,[0,0]));f.frustumCulled=!1,this.group.add(f)}}update(e){this.petalCenter.setFromMatrixPosition(e.matrixWorld)}};var Of="unsung-vale-settings-v1",Wr={low:{renderScale:.55,shadows:!1,volumetrics:!1,reflections:!1,cover:.55,clouds:0,cloudRes:1024,shadowRate:2,softShadows:0},medium:{renderScale:.63,shadows:!0,volumetrics:!0,reflections:!1,cover:.75,clouds:1,cloudRes:1024,shadowRate:2,softShadows:1},high:{renderScale:.8,shadows:!0,volumetrics:!0,reflections:!0,cover:1,clouds:1,cloudRes:2048,shadowRate:1,softShadows:2},ultra:{renderScale:1,shadows:!0,volumetrics:!0,reflections:!0,cover:1,clouds:2,cloudRes:2048,shadowRate:1,softShadows:2}},x1={preset:"medium",...Wr.medium,targetFps:50,fov:60,sensitivity:1,invertY:!1,master:.8,music:.55,sfx:.85,showFps:!1,challenge:"standard",shake:1,flashes:!0,sprintToggle:!1},xl=class{constructor(e){this.values={...x1};try{let t=e.getContext(),i=t.getExtension("WEBGL_debug_renderer_info"),s=i?String(t.getParameter(i.UNMASKED_RENDERER_WEBGL)):"";!/Intel|UHD|Iris|Radeon\(TM\) Graphics|780M|760M|680M|Vega|Apple M1\b/i.test(s)&&s&&Object.assign(this.values,{preset:"high",...Wr.high}),this.gpu=s}catch{}try{Object.assign(this.values,JSON.parse(localStorage.getItem(Of)??"{}"))}catch{}this.listeners=[]}get(e){return this.values[e]}set(e,t){this.values[e]=t,e==="preset"&&Wr[t]?Object.assign(this.values,Wr[t]):e in Wr.low&&(this.values.preset="custom");try{localStorage.setItem(Of,JSON.stringify(this.values))}catch{}for(let i of this.listeners)i(e,t)}onChange(e){this.listeners.push(e)}};function zf(n,{pipe:e,game:t,cover:i,audio:s,gloss:r,governor:o=null}){let a=n.values;o?o.setLimits(a.renderScale,a.targetFps??0):Math.abs(e.renderScale-a.renderScale)>.001&&e.setRenderScale(a.renderScale),e.shadows.enabled=a.shadows,e.shadows.rate=a.shadowRate??1;let l=a.softShadows??(a.preset==="medium"?1:a.preset==="low"?0:2);e.shadows.soft=l===2?!0:l===1?"near":!1,e.volumetrics&&(e.volumetrics.enabled=a.volumetrics),r&&(r.group.visible=a.reflections??(a.preset==="high"||a.preset==="ultra")),i&&(i.fade.value=i.radius*a.cover,i.scale=a.cover*(i.lodBoost??1)),e.sky.setCloudQuality(a.cloudRes??1024,a.cloudRes>1024?56:44),e.sky.tilesPerFrame=(a.clouds===0?0:a.clouds===2?2:1)*(a.cloudRes>1024?3:1),t.rig.baseFov=a.fov,t.challenge=a.challenge??"standard",t.rig.shakeScale=a.shake??1,t.flashScale=a.flashes??!0?1:.2,t.input.sensitivity=a.sensitivity,t.input.invertY=a.invertY,t.input.sprintToggle=!!a.sprintToggle,s?.setVolumes(a.master,a.music,a.sfx)}var xn=128,_1=340,y1=110;function qr(n,e){let t=new pr(1,e),i=Ct(n),s=t.attributes.position,r=new U,o=new U,a=[];for(let l=0;l<7;l++)o.set(i()*2-1,i()*1.4-.5,i()*2-1).normalize(),a.push([o.clone(),.55+.35*i()]);for(let l=0;l<s.count;l++){r.fromBufferAttribute(s,l);let c=r.clone().normalize();r.multiplyScalar(.86+.2*ki(c.x*1.7+n,c.y*1.7+c.z*2.3,2,n+3));for(let[h,u]of a){let f=r.dot(h)-u;f>0&&r.addScaledVector(h,-f)}s.setXYZ(l,r.x,r.y,r.z)}return t.computeVertexNormals(),t.computeBoundingSphere(),t}var M1=`
out vec3 vWorld; out vec3 vNormal; out float vUp;
void main() {
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vUp = position.y * 0.5 + 0.5;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,$s=ks.findIndex(n=>n.name==="rock").toFixed(1),S1=ks.findIndex(n=>n.name==="moss").toFixed(1),b1=`
${Ye}
${st}
${dt}
${vt}
${yt}
${Lt}
uniform sampler2DArray uTA;
uniform sampler2DArray uTB;
uniform sampler2D uNoise;
in vec3 vWorld; in vec3 vNormal; in float vUp;
void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  // Fracture detail from the cliff's close-up layer, projected on the two steepest axes.
  vec3 w = pow(abs(N), vec3(4.0)); w /= w.x + w.y + w.z;
  vec2 ux = vWorld.zy / 3.4, uy = vWorld.xz / 3.4, uz = vWorld.xy / 3.4;
  vec4 a = textureGrad(uTA, vec3(ux, ${$s}), dFdx(ux), dFdy(ux)) * w.x + textureGrad(uTA, vec3(uy, ${$s}), dFdx(uy), dFdy(uy)) * w.y + textureGrad(uTA, vec3(uz, ${$s}), dFdx(uz), dFdy(uz)) * w.z;
  vec4 b = textureGrad(uTB, vec3(ux, ${$s}), dFdx(ux), dFdy(ux)) * w.x + textureGrad(uTB, vec3(uy, ${$s}), dFdx(uy), dFdy(uy)) * w.y + textureGrad(uTB, vec3(uz, ${$s}), dFdx(uz), dFdy(uz)) * w.z;
  vec4 n1 = texture(uNoise, vWorld.xz / 37.0 + vWorld.y * 0.02);
  // The same limestone as the cliffs: cream to grey, stained warm in places.
  vec3 stone = mix(vec3(0.17, 0.17, 0.165), vec3(0.33, 0.3, 0.24), n1.r);
  stone = mix(stone, vec3(0.27, 0.19, 0.12), smoothstep(0.6, 0.85, n1.b) * 0.4);
  vec3 alb = stone * a.rgb * 2.0;
  // Moss and lichen settle on the tops; the foot stays dark and damp.
  float top = smoothstep(0.35, 0.75, N.y + (n1.g - 0.5) * 0.5) * smoothstep(0.25, 0.5, n1.a);
  vec2 um = vWorld.xz / 2.6;
  vec3 moss = textureGrad(uTA, vec3(um, ${S1}), dFdx(um), dFdy(um)).rgb;
  alb = mix(alb, moss, top * 0.8);
  float foot = smoothstep(0.02, 0.45, vUp);
  alb *= mix(0.4, 1.0, foot);
  float wet = 1.0 - smoothstep(-0.2, 0.7, vWorld.y);
  alb *= mix(1.0, 0.5, wet);
  float rough = mix(mix(b.b, 0.95, top), 0.3, wet);
  float ao = b.a * mix(0.35, 1.0, foot);
  float vis = sunVisibility(vWorld + N * 0.15 + uSunDir * 0.15);
  vec3 col = shadeSurface(alb, rough, 0.0, N, V, vis, ao, 0.0);
  col += alb * lampLight(vWorld, N) * ao;
  gl_FragColor = vec4(col, 1.0);
}`,_l=class{constructor(e,t,i=()=>!1){this.terrain=t,this.group=new it;let s=new Ge({vertexShader:"void main() { gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }",fragmentShader:"void main() {}",colorWrite:!1}),r=new Ge({vertexShader:M1,fragmentShader:b1,defines:e.depthDefines,uniforms:{...e.lit(),uTA:t.surfaceUniforms.uTA,uTB:t.surfaceUniforms.uTB,uNoise:t.surfaceUniforms.uNoise}}),o=[qr(11,2),qr(23,2),qr(37,2)],a=[qr(41,1),qr(53,1)],l=t,c=(y,S)=>l.heightAt(y,S),h=Ct(9041),u=new Map,f=(y,S,w,_)=>{let b=Math.floor(y/xn)+","+Math.floor(S/xn)+(_?"b":"s"),E=u.get(b);E||u.set(b,E={big:_,cx:(Math.floor(y/xn)+.5)*xn,cz:(Math.floor(S/xn)+.5)*xn,list:[]}),E.list.push([y,S,w])},d=1e3;for(let y=0;y<52e3;y++){let S=(h()*2-1)*d,w=(h()*2-1)*d,_=h(),b=h(),E=c(S,w);if(E<-2.2||E>280)continue;let R=2,C=c(S+R,w)-c(S-R,w),L=c(S,w+R)-c(S,w-R),N=Math.hypot(C,L)/(2*R);if(!(N>.75)){if(E<70){let P=0,O=0;for(let[B,K]of[[14,0],[-14,0],[0,14],[0,-14],[10,10],[-10,10],[10,-10],[-10,-10]])P=Math.max(P,c(S+B,w+K)-E),O=Math.max(O,c(S+B*2.2,w+K*2.2)-E);let H=E<2.2?1:0;P>22?f(S,w,.8+3*b*b,!0):O>22?_<.5&&f(S,w,.5+1.8*b*b,!0):H&&_<.16*(ki(S/60,w/60,2,31)*.5+.9)?f(S,w,.45+1.6*b*b,!0):_<.012&&f(S,w,.5+1.2*b,!0)}else if(N<.2&&!i(S,w)){let P=ki(S/46,w/46,3,77)*.5+.5;P>.62&&_<.22*(P-.62)/.38&&f(S,w,.32+.75*b*b,!1)}}}let p=new Ne,v=new Ci,m=new Yi,g=new U,x=new U;this.cells=[];let M=0;for(let y of u.values()){let S=y.big?o:a,w=new Rs(S[Math.floor(h()*S.length)],r,y.list.length);y.list.forEach(([b,E,R],C)=>{let L=.55+.4*h();m.set((h()-.5)*.7,h()*6.283,(h()-.5)*.7),g.set(b,c(b,E)+R*L*.3,E),x.set(R*(.8+.5*h()),R*L,R*(.8+.5*h())),w.setMatrixAt(C,p.compose(g,v.setFromEuler(m),x))}),w.instanceMatrix.needsUpdate=!0,w.frustumCulled=!1,w.matrixAutoUpdate=!1,this.group.add(w);let _=new Rs(w.geometry,s,y.list.length);_.instanceMatrix=w.instanceMatrix,_.frustumCulled=!1,_.matrixAutoUpdate=!1,_.visible=!1,e.shadows.scene.add(_),this.cells.push({mesh:w,twin:_,cx:y.cx,cz:y.cz,y:c(y.cx,y.cz),reach:y.big?_1:y1,sizes:y.list.map(b=>b[2])}),M+=y.list.length}this.count=M,this.group.updateMatrixWorld(!0)}colliders(){let e=new U,t=new Ne;return this.cells.map(i=>({cx:i.cx,cz:i.cz,r:xn*.75,build:()=>{let s=i.mesh.geometry.attributes.position,r=[];for(let a=0;a<i.mesh.count;a++)if(!(i.sizes[a]<.42)){i.mesh.getMatrixAt(a,t);for(let l=0;l<s.count;l++)e.fromBufferAttribute(s,l).applyMatrix4(t),r.push(e.x,e.y,e.z)}if(!r.length)return null;let o=new Tt;return o.setAttribute("position",new Ce(r,3)),o.setIndex(Array.from({length:r.length/3},(a,l)=>l)),o.computeBoundingBox(),o}}))}update(e){let t=w1.setFromMatrixPosition(e.matrixWorld);for(let i of this.cells){let s=Math.hypot(i.cx-t.x,i.cz-t.z);i.mesh.visible=s<i.reach+xn*.75,i.twin.visible=s<96+xn*.75}}},w1=new U;var yl=class{constructor(e,t,i=()=>!1){let s=(h,u)=>e.heightAt(h,u),r=Ct(4711),o={4:[],9:[],1:[]},a=1010,l=2.5,c=0;for(let h=-a;h<a;h+=l)for(let u=-a;u<a;u+=l){let f=u+r()*l,d=h+r()*l,p=r(),v=r(),m=r(),g=r(),x=r(),M=s(f,d);if(M<24)continue;let y=3,S=s(f-y,d)-s(f+y,d),w=s(f,d-y)-s(f,d+y),_=Math.hypot(S,w);if(_<7)continue;let b=S/_,E=w/_;if(Math.abs(s(f-b*2.5,d-E*2.5)-M)>1.1)continue;let R=ki(f/46,d/46,3,913)*.5+.5;if(p>(R>.43?.9:.12)||i(f,d))continue;let C=-1;for(let k=0;k<=4.5;k+=.25)if(s(f+b*k,d+E*k)<M-.9){C=k;break}if(C<0)continue;let L=s(f+b*Math.max(0,C-.5),d+E*Math.max(0,C-.5)),N=2.4+5.2*v*v,P=N*(.9+.3*m),O=2+Math.floor(g*4.2),H=[{s:C-.9,y:L+.3}],B=C;for(let k=1;k<=O;k++){let Y=L-k*P+.2,ee=!1;for(let ie=0;ie<40;ie++,B+=.2)if(s(f+b*B,d+E*B)<=Y){ee=!0;break}if(!ee)break;H.push({s:B+.32,y:Y})}if(H.length<2)continue;let K=x<.8?4:x<.93?9:1;K!==4&&H.length>3&&(H.length=3),o[K].push({x:f,z:d,nx:b,nz:E,w:N,rows:H,ph:r()*6.283,r:r()}),c++}this.count=c,this.group=new it;for(let h of[4,9,1]){let u=o[h];if(!u.length)continue;let f=[],d=[],p=[],v=[],m=[],g=[];for(let S of u){let w=-S.nz,_=S.nx,b=S.rows.length-1,E=new U(S.nx*.75,.62,S.nz*.75).normalize();for(let R=0;R<b;R++){let C=S.rows[R],L=S.rows[R+1],N=S.w*.5*(1-.42*(R/b)),P=S.w*.5*(1-.42*((R+1)/b)),O=f.length/3;for(let[H,B,K,k,Y]of[[L,-1,0,P,R+1],[L,1,0,P,R+1],[C,1,1,N,R],[C,-1,1,N,R]])f.push(S.x+S.nx*H.s+w*B*k,H.y,S.z+S.nz*H.s+_*B*k),d.push(E.x,E.y,E.z),p.push(.5+B*.4,.08+K*.86),v.push(0,S.ph,Y/b*1.6),m.push(.12+.22*(Y/b),S.r);g.push(O,O+1,O+2,O,O+2,O+3)}}let x=S=>new lt(new Float32Array(S),4),M=new Ut;M.setAttribute("position",new Ce(f,3)),M.setAttribute("normal",new Ce(d,3)),M.setAttribute("uv",new Ce(p,2)),M.setAttribute("aWind",new Ce(v,3)),M.setAttribute("aLeaf",new Ce(m,2)),M.setIndex(g),M.setAttribute("iTree",x([0,0,0,1])),M.setAttribute("iParam",x([0,.45,h,0])),M.instanceCount=1;let y=new De(M,t._mkLeaf(h,[0,0],{FIXED_ALPHA:1,LEAF_TILED:1},2));y.frustumCulled=!1,y.matrixAutoUpdate=!1,this.group.add(y)}}};var E1=`
out vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,T1=`
${Ye}
${st}
${dt}
uniform sampler2D uOpaque;
uniform sampler2D uLinDepth;
uniform mat4 uProjJ;
uniform vec2 uResolution;
uniform float uFrame;
uniform vec4 uPlazas[12];
in vec3 vWorld;
void main() {
  vec2 suv = gl_FragCoord.xy / uResolution;
  vec3 toCam = cameraPosition - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  float fade = 1.0 - smoothstep(50.0, 80.0, dist);
  if (fade <= 0.0 || V.y <= 0.02) discard;

  // The inlaid marble is polished; the flagstones around it are only worn smooth.
  float polished = 0.0;
  for (int i = 0; i < 12; i++) {
    float R = uPlazas[i].z;
    vec2 d = vWorld.xz - uPlazas[i].xy;
    float r = length(d) / max(R, 1e-3);
    if (R <= 0.0 || r > 1.0) continue;
    float n = uPlazas[i].w, a = atan(d.y, d.x);
    float t1 = abs(fract(a * n / TAU) - 0.5) * 2.0, t2 = abs(fract(a * n / TAU + 0.5) - 0.5) * 2.0;
    float s1 = 0.6 * mix(1.0, 0.36, pow(t1, 0.8)), s2 = 0.41 * mix(1.0, 0.45, pow(t2, 0.8));
    polished = max(polished, max(max(step(r, s1), step(r, s2)), max(step(0.655, r) * step(r, 0.7), step(0.87, r) * step(r, 0.985))));
  }
  float gloss = mix(0.42, 1.0, polished);

  // A slightly different mirror every frame: the anti-aliasing blends them into the soft
  // reflection of a honed surface rather than a wet one.
  vec2 rn = vec2(ign(gl_FragCoord.xy + uFrame * 5.588), ign(gl_FragCoord.yx + uFrame * 3.17 + 19.0)) - 0.5;
  float spread = mix(0.12, 0.04, polished);
  vec3 N = normalize(vec3(rn.x * spread, 1.0, rn.y * spread));
  vec3 R = reflect(-V, N);
  R.y = abs(R.y);
  float F = min(0.04 + 0.96 * pow(1.0 - saturate(V.y), 5.0), 0.26) * smoothstep(0.05, 0.3, V.y);

  vec3 vp = (viewMatrix * vec4(vWorld, 1.0)).xyz;
  vec3 rv = normalize((viewMatrix * vec4(R, 0.0)).xyz);
  float viewZ = -vp.z;
  float stepLen = 0.3 + viewZ * 0.028, t = 0.2 + viewZ * 0.01 + stepLen * ign(gl_FragCoord.xy + uFrame * 7.31);
  float hit = 0.0; vec2 huv = suv;
  for (int i = 0; i < 24; i++) {
    vec3 p = vp + rv * t;
    vec4 c = uProjJ * vec4(p, 1.0);
    if (c.w <= 0.0) break;
    vec2 uv = c.xy / c.w * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break;
    float sz = textureLod(uLinDepth, uv, 0.0).r, rz = -p.z;
    if (rz > sz && rz - sz < stepLen * 2.0 + 0.4) { hit = 1.0; huv = uv; break; }
    stepLen *= 1.16;
    t += stepLen;
  }
  if (hit < 0.5) discard;
  vec2 edge = smoothstep(vec2(0.0), vec2(0.07), huv) * (1.0 - smoothstep(vec2(0.93), vec2(1.0), huv));
  vec3 hc = min(textureLod(uOpaque, huv, 0.0).rgb, vec3(24.0));
  // Whatever the ray hit stands in front of the sky the floor was already reflecting there.
  vec3 skyR = sampleEnv(R, 2.4);
  float k = F * gloss * fade * edge.x * edge.y * (1.0 - smoothstep(22.0, 48.0, t));
  vec3 add = (hc - skyR * 0.6) * k;
  // Never take more away than the floor has.
  vec3 base = textureLod(uOpaque, suv, 0.0).rgb;
  gl_FragColor = vec4(max(add, -0.85 * base), 0.0);
}`,Ml=class{constructor(e,t,i){this.group=new it;let s=new Ge({vertexShader:E1,fragmentShader:T1,uniforms:{...e.sceneUniforms,...e.sky.uniforms,uFrame:e.globals.uFrame,uPlazas:i},transparent:!0,depthWrite:!1,blending:Ns,blendEquation:Bi,blendSrc:In,blendDst:In});for(let r of t){let o=r.r?new Jn(r.r,48,r.half?-Math.PI/2:0,r.half?Math.PI:Math.PI*2):new hn(r.w,r.d);o.rotateX(-Math.PI/2);let a=new De(o,s);a.position.set(r.x,r.y+.012,r.z),a.matrixAutoUpdate=!1,a.updateMatrix(),this.group.add(a)}this.group.updateMatrixWorld(!0)}};function A1(n,e=9.5,t=1.3){let s=[];for(let l=0;l<=12;l++){let c=l/12,h=Math.sin(Math.PI*c);s.push({x:(c-.5)*e,w:t*Math.pow(Math.sin(Math.PI*(.035+.93*c)),.62),draft:.12+.3*h,sy:.5+1.15*Math.pow(Math.abs(2*c-1),3)})}let r=(l,c,h,u,f)=>{let d=c[0]-l[0],p=c[1]-l[1],v=c[2]-l[2],m=u[0]-l[0],g=u[1]-l[1],x=u[2]-l[2];(p*x-v*g)*f[0]+(v*m-d*x)*f[1]+(d*g-p*m)*f[2]<0?n.quad(l,u,h,c):n.quad(l,c,h,u)},o=.36;for(let l=0;l<12;l++)for(let c of[1,-1]){let h=[s[l],s[l+1]].map(d=>({K:[d.x,-d.draft,0],B:[d.x,-d.draft*.45,c*.74*d.w],G:[d.x,d.sy,c*d.w],Gi:[d.x,d.sy,c*.84*d.w],D:[d.x,d.sy-o,c*.8*d.w],C:[d.x,d.sy-o,0]})),[u,f]=h;n.mat_(G.MARBLE),r(u.K,f.K,f.B,u.B,[0,-1,c*.6]),r(u.B,f.B,f.G,u.G,[0,-.25,c]),n.mat_(G.GOLD),r(u.G,f.G,f.Gi,u.Gi,[0,1,0]),n.mat_(G.MARBLE),r(u.Gi,f.Gi,f.D,u.D,[0,.2,-c]),n.mat_(G.DARK),r(u.D,f.D,f.C,u.C,[0,1,0])}for(let[l,c,h,u]of[[e/2-.1,1,7,.4],[-e/2+.1,-1,5,.34]]){n.push().translate(l,s[0].sy-.1,0),n.mat_(G.GOLD);for(let f=0;f<h;f++)n.rotateZ(-c*(f<2?.16:-.42)),n.box(-.05,0,-.06,.1,u,.12),n.translate(0,u*.94,0);n.lathe([[0,-.02],[.13,.06],[.16,.16],[.1,.27],[0,.32]],8),n.pop()}let a=s[12/2].sy-o;for(let l of[-1,1])for(let c of[-1,1])n.at(l*.95-.3,a,c*.6,0,h=>h.mat_(G.DARK).lathe([[.035,0],[.035,1.55]],6));n.mat_(G.MARBLE).box(-1.45,a+1.55,-.8,2.3,.08,1.6),n.at(-.3,a+1.63,0,Math.PI/4,l=>Vi(l,1,.95,{sides:4,mat:G.GOLD})),n.at(e*.33,s[9].sy-o,0,0,l=>{l.mat_(G.DARK).lathe([[.03,0],[.03,1.05]],6),l.mat_(G.GLASS).prism(.09,.12,1.05,1.3,4),l.mat_(G.GOLD).lathe([[.15,1.3],[.05,1.4],[0,1.5]],4,{smooth:!1,phase:Math.PI/4})})}var Sl=class{constructor(e,t,i){let s=[[-262,18,.5,1],[-148,-44,2.6,.9],[-36,74,-.3,1.1],[64,124,.9,1],[248,44,2.2,1],[336,-14,-.6,.9],[522,22,.3,1.15],[118,168,1.7,.9],[176,172,1.4,1],[-420,-30,.2,.9],[700,-40,2.8,1]],r=new Xt;this.count=0;for(let[a,l,c,h]of s)t.heightAt(a,l)>-1.6||(r.push().translate(a,-.04,l).rotateY(c).scale(h,h,h),A1(r),r.pop(),this.count++);if(this.group=new it,!this.count)return;let o=new De(r.build(),i);o.matrixAutoUpdate=!1,o.frustumCulled=!1,this.group.add(o),e.shadows.addCaster(o,Nn.depthMaterial(),{dynamic:!1,fixed:!0})}};async function O2(n,e={}){for(let[E,R]of Object.entries(e))E in ke||(ke[E]=R);let t=new URLSearchParams,i=new Za(n,{renderScale:Number(t.get("scale"))||1,sky:{...ji.sun},shadows:Ii?{size:3072,staticSize:[8192,2048]}:{}}),s=new xl(i.renderer),r=await Ya.load(i);i.attachWorld(),i.scene.add(r.mesh);let o=new Ka(i,r);i.sceneT.add(o.group);let a=[[[-538,-70],[-551,-100],[-562,-138],[-572,-151]],[[-447,-291],[-427,-320],[-398,-358],[-380,-378]],[[-358,-402],[-300,-424],[-232,-449],[-180,-459]],[[-110,-459],[-60,-470],[8,-488],[46,-496]],[[72,-478],[85,-420],[96,-362],[98,-344]],[[-524,-48],[-536,-30]],[[569,-414],[562,-372]],[[538,425],[572,352]],[[124,524],[92,452]],[[-388,416],[-348,356]],[[-978,-150],[-905,-98],[-878,16]]],l=[[-372,-392,-372,-392,18.7],[66,-498,66,-498,21.7],[150,-15,150,-15,39.7],[94,-336,102,-336,4.9],[-172,-459,-119,-459,5.4],[-178.5,-459,-178.5,-459,6.6],[578,-437,578,-437,23.6],[517,437,517,437,23.6],[136,546,136,546,23.6],[-405,435,-405,435,23.6],[-1005,-168,-1005,-168,35.6],[540,416.4,540,416.4,5.6],[602,-461,602,-461,4.6],[95.25,547.8,99.07,563.34,8.5]];r.bakePaths(a,l);let c=new pl(i,r,Mf());c.buildFarCities();let h=c.buildPlayable();i.scene.add(c.group),i.setLamps(h.lanterns);let u=new Ml(i,h.floors,c.material.uniforms.uPlazas);i.sceneT.add(u.group);let f=new gl(i,c.material);i.scene.add(f.group);let d=new Sl(i,r,c.material);i.scene.add(d.group);let p=new ml(i,r,c.mesas);i.sceneT.add(p.group);let v=new il(i,r),m=[...dn.map(E=>[E.x,E.z,E.r+5]),[-512,-70,34],[-540,-22,9],[-372,-392,24],[66,-498,27],[96,-590,34],[98,-336,13],[150,-15,44],[-146,-459,34],[578,-437,27],[517,437,27],[136,546,27],[-405,435,33],[-1005,-168,47],[540,416.4,9],[602,-461,8],[517,466.5,12],[97,556,25]],g=(E,R)=>a.some(C=>C.some((L,N)=>{if(N===0)return!1;let P=C[N-1],O=L[0]-P[0],H=L[1]-P[1],B=Math.max(0,Math.min(1,((E-P[0])*O+(R-P[1])*H)/(O*O+H*H)));return Math.hypot(E-P[0]-O*B,R-P[1]-H*B)<6}));v.populate((E,R)=>g(E,R)||m.some(([C,L,N])=>(E-C)*(E-C)+(R-L)*(R-L)<N*N),[{x:-531,z:-93,species:"ember",scale:1.3},{x:-533,z:-46,species:"blossom",scale:1.25},{x:-549,z:-34,species:"elder",scale:1},{x:-356,z:-420,species:"blossom",scale:1.2},{x:-392,z:-376,species:"ember",scale:1.15},{x:40,z:-520,species:"blossom",scale:1.2},{x:-582,z:-96,species:"elder",scale:1.9},{x:-604,z:-28,species:"blossom",scale:2},{x:-300,z:-452,species:"elder",scale:1.8},{x:18,z:-562,species:"blossom",scale:2},{x:192,z:22,species:"blossom",scale:1.8},{x:100,z:-30,species:"elder",scale:1.7},{x:40,z:600,species:"elder",scale:2.4},{x:-420,z:360,species:"blossom",scale:2.6},{x:-330,z:470,species:"elder",scale:2.3},{x:600,z:-400,species:"elder",scale:2.4},{x:600,z:470,species:"blossom",scale:2.6},{x:-900,z:-160,species:"elder",scale:2.6},...h.outer.flatMap(E=>Array.from({length:11},(R,C)=>{let L=C*.571+.3+E.style,N=E.r+(E.style===4?21:13)+C%3*3.5;if(Math.abs(Math.atan2(Math.sin(L-E.away),Math.cos(L-E.away)))<(E.style===2?1:.6))return null;let P=[["ember","ember","blossom"],["green","cypress","green"],["elder","elder","blossom"],["blossom","ember","blossom"],["blossom","elder","blossom"]][E.style][C%3];return{x:E.x+Math.cos(L)*N,z:E.z+Math.sin(L)*N,species:P,scale:1+.14*(C%3)+(E.style===4?.25:0)}}).filter(Boolean))]),v.addGreatTree(2750,r.heightAt(2750,1480)-6,1480),i.scene.add(v.group);let x=new sl(i,r,v.leafAtlas,v.wind,Ii?{radius:120}:{});Ii&&(x.lodBoost=1.6),i.scene.add(x.group);let M=(E,R)=>g(E,R)||m.some(([C,L,N])=>(E-C)*(E-C)+(R-L)*(R-L)<(N+4)*(N+4)),y=new _l(i,r,M);v.addShrubs(M),h.planters.forEach(([E,R,C],L)=>v.addShrubAt(E,R-.1,C,.55+.1*(L%3),1+L%2)),h.beds.forEach(([E,R,C,L])=>v.addShrubAt(E,R-.12,C,.34+.06*(L%3),1+L%2)),i.scene.add(y.group);let S=new yl(r,v,(E,R)=>M(E,R)||c.quarters.some(([C,L,N])=>(E-C)*(E-C)+(R-L)*(R-L)<N*N)||dn.some(C=>{let L=(E-C.x)*C.out[0]+(R-C.z)*C.out[1],N=Math.abs(-(E-C.x)*C.out[1]+(R-C.z)*C.out[0]);return L>0&&L<160&&N<13}));i.scene.add(S.group);let w=new vl(i,r,v);for(let[E,R]of[[-87.5,1],[-52.5,-1]]){for(let C of[-.6,.6])w.vines([-523,219.2,E+C],[-503,219.2,E+C],{drop:3.4,density:1.5});for(let C=1;C<=3;C++)w.banner(-523+5*C,215.4,E+R*.62,R>0?0:Math.PI,1.25,3.8)}for(let E of[-1,1])for(let[R,C]of[[1.3,0],[-1.3,Math.PI]])w.banner(h.gate.x+E*5.9,h.gate.y+14.6,h.gate.z+R,C,1.5,7.2);for(let[E,R,C]of h.vines??[])for(let L of[-.45,.45])w.vines([E[0],E[1],E[2]+L],[R[0],R[1],R[2]+L],C);for(let E of h.banners??[])w.banner(...E);w.finish(),i.scene.add(w.group),i.sceneT.add(w.groupT),zf(s,{pipe:i,game:{rig:{},input:{}},cover:x,gloss:u}),i.onBeforeScene.push(E=>{r.bakeStep(2),r.select(E),v.update(E),x.update(E),y.update(E),w.update(E)});let _=new it;i.scene.add(_);let b=new _r(16768427,2.4);return b.position.set(70,100,60),i.scene.add(b,new vr(15003135,6842179,1.4)),{layer:_,camera:i.camera,resize(E,R){i.setSize(E,R)},render(E){f.update(E),i.render(E)},dispose(){_.clear();let E=new Set;for(let R of[i.scene,i.sceneT])R.traverse(C=>{C.geometry&&E.add(C.geometry);for(let L of Array.isArray(C.material)?C.material:[C.material])if(L){E.add(L);for(let N of Object.values(L.uniforms??{}))N.value?.isTexture&&E.add(N.value)}});for(let R of Object.values(i))R?.isWebGLRenderTarget&&E.add(R);for(let R of E)R.dispose();i.renderer.dispose()}}}export{O2 as createVale};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
