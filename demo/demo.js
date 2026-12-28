// Hecho por demo/fuente/construir.mjs: no tocar a mano. Lleva three.js 0.184.0 (licencia MIT, https://threejs.org).
var Bd=0,Uh=1,zd=2;var Sa=1,Vd=2,fr=3,Ti=0,Ve=1,ne=2,ri=0,As=1,Nh=2,Fh=3,Oh=4,mc=5;var qi=100,kd=101,Gd=102,Hd=103,Wd=104,Ta=200,Aa=201,Xd=202,qd=203,Io=204,Po=205,jd=206,Yd=207,$d=208,Zd=209,Jd=210,Kd=211,Qd=212,tf=213,ef=214,Lo=0,Do=1,Uo=2,Ai=3,No=4,Fo=5,Oo=6,Bo=7,Bh=0,nf=1,sf=2,qn=0,zh=1,Vh=2,kh=3,Gh=4,Hh=5,Wh=6,Xh=7;var qh=300,es=301,Rs=302,gc=303,xc=304,Ea=306,bn=1e3,ti=1001,zo=1002,ze=1003,rf=1004;var wa=1005;var re=1006,_c=1007;var En=1008;var sn=1009,jh=1010,Yh=1011,pr=1012,vc=1013,un=1014,wn=1015,Ze=1016,yc=1017,Mc=1018,mr=1020,$h=35902,Ca=35899,Zh=1021,Ra=1022,mn=1023,ni=1026,ns=1027,Ri=1028,gr=1029,is=1030,bc=1031;var Sc=1033,Ia=33776,Pa=33777,La=33778,Da=33779,Tc=35840,Ac=35841,Ec=35842,wc=35843,Cc=36196,Rc=37492,Ic=37496,Pc=37488,Lc=37489,Ua=37490,Dc=37491,Uc=37808,Nc=37809,Fc=37810,Oc=37811,Bc=37812,zc=37813,Vc=37814,kc=37815,Gc=37816,Hc=37817,Wc=37818,Xc=37819,qc=37820,jc=37821,Yc=36492,$c=36494,Zc=36495,Jc=36283,Kc=36284,Na=36285,Qc=36286;var Yr=2300,Vo=2301,Co=2302,Mh=2303,bh=2400,Sh=2401,Th=2402;var af=3200;var Fa=0,of=1,Ii="",Ue="srgb",$r="srgb-linear",Zr="linear",pe="srgb";var Ss=7680;var Ah=519,cf=512,lf=513,hf=514,xr=515,uf=516,df=517,tl=518,ff=519,ko=35044,el=35048;var Jh="300 es",Hn=2e3,nr=2001;function Tm(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Am(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ir(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function pf(){let i=ir("canvas");return i.style.display="block",i}var hd={},sr=null;function Jr(...i){let t="THREE."+i.shift();sr?sr("log",t,...i):console.log(t,...i)}function mf(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ut(...i){i=mf(i);let t="THREE."+i.shift();if(sr)sr("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Ft(...i){i=mf(i);let t="THREE."+i.shift();if(sr)sr("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Go(...i){let t=i.join(" ");t in hd||(hd[t]=!0,Ut(...i))}function gf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var xf={[Lo]:Do,[Uo]:Oo,[No]:Bo,[Ai]:Fo,[Do]:Lo,[Oo]:Uo,[Bo]:No,[Fo]:Ai},ii=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ud=1234567,Wr=Math.PI/180,rr=180/Math.PI;function ei(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ke[i&255]+Ke[i>>8&255]+Ke[i>>16&255]+Ke[i>>24&255]+"-"+Ke[t&255]+Ke[t>>8&255]+"-"+Ke[t>>16&15|64]+Ke[t>>24&255]+"-"+Ke[e&63|128]+Ke[e>>8&255]+"-"+Ke[e>>16&255]+Ke[e>>24&255]+Ke[n&255]+Ke[n>>8&255]+Ke[n>>16&255]+Ke[n>>24&255]).toLowerCase()}function ee(i,t,e){return Math.max(t,Math.min(e,i))}function Kh(i,t){return(i%t+t)%t}function Em(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function wm(i,t,e){return i!==t?(e-i)/(t-i):0}function Xr(i,t,e){return(1-e)*i+e*t}function Cm(i,t,e,n){return Xr(i,t,1-Math.exp(-e*n))}function Rm(i,t=1){return t-Math.abs(Kh(i,t*2)-t)}function Im(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Pm(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Lm(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Dm(i,t){return i+Math.random()*(t-i)}function Um(i){return i*(.5-Math.random())}function Nm(i){i!==void 0&&(ud=i);let t=ud+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Fm(i){return i*Wr}function Om(i){return i*rr}function Bm(i){return(i&i-1)===0&&i!==0}function zm(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Vm(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function km(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),c=a(e/2),l=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),m=a((n-t)/2);switch(s){case"XYX":i.set(o*h,c*u,c*d,o*l);break;case"YZY":i.set(c*d,o*h,c*u,o*l);break;case"ZXZ":i.set(c*u,c*d,o*h,o*l);break;case"XZX":i.set(o*h,c*m,c*f,o*l);break;case"YXY":i.set(c*f,o*h,c*m,o*l);break;case"ZYZ":i.set(c*m,c*f,o*h,o*l);break;default:Ut("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Gn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ge(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var _r={DEG2RAD:Wr,RAD2DEG:rr,generateUUID:ei,clamp:ee,euclideanModulo:Kh,mapLinear:Em,inverseLerp:wm,lerp:Xr,damp:Cm,pingpong:Rm,smoothstep:Im,smootherstep:Pm,randInt:Lm,randFloat:Dm,randFloatSpread:Um,seededRandom:Nm,degToRad:Fm,radToDeg:Om,isPowerOfTwo:Bm,ceilPowerOfTwo:zm,floorPowerOfTwo:Vm,setQuaternionFromProperEuler:km,normalize:ge,denormalize:Gn},nt=class i{static{i.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},We=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],m=r[a+2],_=r[a+3];if(u!==_||c!==d||l!==f||h!==m){let p=c*d+l*f+h*m+u*_;p<0&&(d=-d,f=-f,m=-m,_=-_,p=-p);let g=1-o;if(p<.9995){let x=Math.acos(p),v=Math.sin(x);g=Math.sin(g*x)/v,o=Math.sin(o*x)/v,c=c*g+d*o,l=l*g+f*o,h=h*g+m*o,u=u*g+_*o}else{c=c*g+d*o,l=l*g+f*o,h=h*g+m*o,u=u*g+_*o;let x=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=x,l*=x,h*=x,u*=x}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],m=r[a+3];return t[e]=o*m+h*u+c*f-l*d,t[e+1]=c*m+h*d+l*u-o*f,t[e+2]=l*m+h*f+o*d-c*u,t[e+3]=h*m-o*u-c*d-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),u=o(r/2),d=c(n/2),f=c(s/2),m=c(r/2);switch(a){case"XYZ":this._x=d*h*u+l*f*m,this._y=l*f*u-d*h*m,this._z=l*h*m+d*f*u,this._w=l*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+l*f*m,this._y=l*f*u-d*h*m,this._z=l*h*m-d*f*u,this._w=l*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-l*f*m,this._y=l*f*u+d*h*m,this._z=l*h*m+d*f*u,this._w=l*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-l*f*m,this._y=l*f*u+d*h*m,this._z=l*h*m-d*f*u,this._w=l*h*u+d*f*m;break;case"YZX":this._x=d*h*u+l*f*m,this._y=l*f*u+d*h*m,this._z=l*h*m-d*f*u,this._w=l*h*u-d*f*m;break;case"XZY":this._x=d*h*u-l*f*m,this._y=l*f*u-d*h*m,this._z=l*h*m+d*f*u,this._w=l*h*u+d*f*m;break;default:Ut("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+l)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-l)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ee(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class i{static{i.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(dd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(dd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+c*l+a*u-o*h,this.y=n+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this.z=ee(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this.z=ee(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Zl.copy(this).projectOnVector(t),this.sub(Zl)}reflect(t){return this.sub(Zl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Zl=new P,dd=new We,Ht=class i{static{i.prototype.isMatrix3=!0}constructor(t,e,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l)}set(t,e,n,s,r,a,o,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],_=s[0],p=s[3],g=s[6],x=s[1],v=s[4],M=s[7],T=s[2],b=s[5],C=s[8];return r[0]=a*_+o*x+c*T,r[3]=a*p+o*v+c*b,r[6]=a*g+o*M+c*C,r[1]=l*_+h*x+u*T,r[4]=l*p+h*v+u*b,r[7]=l*g+h*M+u*C,r[2]=d*_+f*x+m*T,r[5]=d*p+f*v+m*b,r[8]=d*g+f*M+m*C,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=h*a-o*l,d=o*c-h*r,f=l*r-a*c,m=e*u+n*d+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/m;return t[0]=u*_,t[1]=(s*l-h*n)*_,t[2]=(o*n-s*a)*_,t[3]=d*_,t[4]=(h*e-s*c)*_,t[5]=(s*r-o*e)*_,t[6]=f*_,t[7]=(n*c-l*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Jl.makeScale(t,e)),this}rotate(t){return this.premultiply(Jl.makeRotation(-t)),this}translate(t,e){return this.premultiply(Jl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Jl=new Ht,fd=new Ht().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),pd=new Ht().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Gm(){let i={enabled:!0,workingColorSpace:$r,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===pe&&(s.r=Si(s.r),s.g=Si(s.g),s.b=Si(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===pe&&(s.r=er(s.r),s.g=er(s.g),s.b=er(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ii?Zr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Go("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Go("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[$r]:{primaries:t,whitePoint:n,transfer:Zr,toXYZ:fd,fromXYZ:pd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ue},outputColorSpaceConfig:{drawingBufferColorSpace:Ue}},[Ue]:{primaries:t,whitePoint:n,transfer:pe,toXYZ:fd,fromXYZ:pd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ue}}}),i}var ie=Gm();function Si(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function er(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Gs,Ho=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Gs===void 0&&(Gs=ir("canvas")),Gs.width=t.width,Gs.height=t.height;let s=Gs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Gs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ir("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Si(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Si(e[n]/255)*255):e[n]=Si(e[n]);return{data:e,width:t.width,height:t.height}}else return Ut("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Hm=0,ar=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Hm++}),this.uuid=ei(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Kl(s[a].image)):r.push(Kl(s[a]))}else r=Kl(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Kl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ho.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ut("Texture: Unable to serialize Texture."),{})}var Wm=0,Ql=new P,tn=class i extends ii{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ti,s=ti,r=re,a=En,o=mn,c=sn,l=i.DEFAULT_ANISOTROPY,h=Ii){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wm++}),this.uuid=ei(),this.name="",this.source=new ar(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new nt(0,0),this.repeat=new nt(1,1),this.center=new nt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ht,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Ql).x}get height(){return this.source.getSize(Ql).y}get depth(){return this.source.getSize(Ql).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ut(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ut(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==qh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case bn:t.x=t.x-Math.floor(t.x);break;case ti:t.x=t.x<0?0:1;break;case zo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case bn:t.y=t.y-Math.floor(t.y);break;case ti:t.y=t.y<0?0:1;break;case zo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};tn.DEFAULT_IMAGE=null;tn.DEFAULT_MAPPING=qh;tn.DEFAULT_ANISOTROPY=1;var ae=class i{static{i.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],m=c[9],_=c[2],p=c[6],g=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(m-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(m+p)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(l+1)/2,M=(f+1)/2,T=(g+1)/2,b=(h+d)/4,C=(u+_)/4,y=(m+p)/4;return v>M&&v>T?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=b/n,r=C/n):M>T?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=b/s,r=y/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=C/r,s=y/r),this.set(n,s,r,e),this}let x=Math.sqrt((p-m)*(p-m)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(p-m)/x,this.y=(u-_)/x,this.z=(d-h)/x,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this.z=ee(this.z,t.z,e.z),this.w=ee(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this.z=ee(this.z,t,e),this.w=ee(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Wo=class extends ii{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:re,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ae(0,0,t,e),this.scissorTest=!1,this.viewport=new ae(0,0,t,e),this.textures=[];let s={width:t,height:e,depth:n.depth},r=new tn(s),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:re,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new ar(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this.multiview=t.multiview,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ae=class extends Wo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ji=class extends tn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ze,this.minFilter=ze,this.wrapR=ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},Kr=class extends Ae{constructor(t=1,e=1,n=1,s={}){super(t,e,s),this.isWebGLArrayRenderTarget=!0,this.depth=n,this.texture=new ji(null,t,e,n),this._setTextureOptions(s),this.texture.isRenderTargetTexture=!0}},Xo=class extends tn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ze,this.minFilter=ze,this.wrapR=ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var zt=class i{static{i.prototype.isMatrix4=!0}constructor(t,e,n,s,r,a,o,c,l,h,u,d,f,m,_,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l,h,u,d,f,m,_,p)}set(t,e,n,s,r,a,o,c,l,h,u,d,f,m,_,p){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=c,g[2]=l,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=m,g[11]=_,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinant()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Hs.setFromMatrixColumn(t,0).length(),r=1/Hs.setFromMatrixColumn(t,1).length(),a=1/Hs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,m=o*h,_=o*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=f+m*l,e[5]=d-_*l,e[9]=-o*c,e[2]=_-d*l,e[6]=m+f*l,e[10]=a*c}else if(t.order==="YXZ"){let d=c*h,f=c*u,m=l*h,_=l*u;e[0]=d+_*o,e[4]=m*o-f,e[8]=a*l,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-m,e[6]=_+d*o,e[10]=a*c}else if(t.order==="ZXY"){let d=c*h,f=c*u,m=l*h,_=l*u;e[0]=d-_*o,e[4]=-a*u,e[8]=m+f*o,e[1]=f+m*o,e[5]=a*h,e[9]=_-d*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let d=a*h,f=a*u,m=o*h,_=o*u;e[0]=c*h,e[4]=m*l-f,e[8]=d*l+_,e[1]=c*u,e[5]=_*l+d,e[9]=f*l-m,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let d=a*c,f=a*l,m=o*c,_=o*l;e[0]=c*h,e[4]=_-d*u,e[8]=m*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=f*u+m,e[10]=d-_*u}else if(t.order==="XZY"){let d=a*c,f=a*l,m=o*c,_=o*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=d*u+_,e[5]=a*h,e[9]=f*u-m,e[2]=m*u-f,e[6]=o*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Xm,t,qm)}lookAt(t,e,n){let s=this.elements;return yn.subVectors(t,e),yn.lengthSq()===0&&(yn.z=1),yn.normalize(),zi.crossVectors(n,yn),zi.lengthSq()===0&&(Math.abs(n.z)===1?yn.x+=1e-4:yn.z+=1e-4,yn.normalize(),zi.crossVectors(n,yn)),zi.normalize(),ro.crossVectors(yn,zi),s[0]=zi.x,s[4]=ro.x,s[8]=yn.x,s[1]=zi.y,s[5]=ro.y,s[9]=yn.y,s[2]=zi.z,s[6]=ro.z,s[10]=yn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],_=n[6],p=n[10],g=n[14],x=n[3],v=n[7],M=n[11],T=n[15],b=s[0],C=s[4],y=s[8],E=s[12],R=s[1],I=s[5],D=s[9],B=s[13],G=s[2],N=s[6],z=s[10],V=s[14],J=s[3],tt=s[7],dt=s[11],pt=s[15];return r[0]=a*b+o*R+c*G+l*J,r[4]=a*C+o*I+c*N+l*tt,r[8]=a*y+o*D+c*z+l*dt,r[12]=a*E+o*B+c*V+l*pt,r[1]=h*b+u*R+d*G+f*J,r[5]=h*C+u*I+d*N+f*tt,r[9]=h*y+u*D+d*z+f*dt,r[13]=h*E+u*B+d*V+f*pt,r[2]=m*b+_*R+p*G+g*J,r[6]=m*C+_*I+p*N+g*tt,r[10]=m*y+_*D+p*z+g*dt,r[14]=m*E+_*B+p*V+g*pt,r[3]=x*b+v*R+M*G+T*J,r[7]=x*C+v*I+M*N+T*tt,r[11]=x*y+v*D+M*z+T*dt,r[15]=x*E+v*B+M*V+T*pt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],u=t[6],d=t[10],f=t[14],m=t[3],_=t[7],p=t[11],g=t[15],x=c*f-l*d,v=o*f-l*u,M=o*d-c*u,T=a*f-l*h,b=a*d-c*h,C=a*u-o*h;return e*(_*x-p*v+g*M)-n*(m*x-p*T+g*b)+s*(m*v-_*T+g*C)-r*(m*M-_*b+p*C)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=t[9],d=t[10],f=t[11],m=t[12],_=t[13],p=t[14],g=t[15],x=e*o-n*a,v=e*c-s*a,M=e*l-r*a,T=n*c-s*o,b=n*l-r*o,C=s*l-r*c,y=h*_-u*m,E=h*p-d*m,R=h*g-f*m,I=u*p-d*_,D=u*g-f*_,B=d*g-f*p,G=x*B-v*D+M*I+T*R-b*E+C*y;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/G;return t[0]=(o*B-c*D+l*I)*N,t[1]=(s*D-n*B-r*I)*N,t[2]=(_*C-p*b+g*T)*N,t[3]=(d*b-u*C-f*T)*N,t[4]=(c*R-a*B-l*E)*N,t[5]=(e*B-s*R+r*E)*N,t[6]=(p*M-m*C-g*v)*N,t[7]=(h*C-d*M+f*v)*N,t[8]=(a*D-o*R+l*y)*N,t[9]=(n*R-e*D-r*y)*N,t[10]=(m*b-_*M+g*x)*N,t[11]=(u*M-h*b-f*x)*N,t[12]=(o*E-a*I-c*y)*N,t[13]=(e*I-n*E+s*y)*N,t[14]=(_*v-m*T-p*x)*N,t[15]=(h*T-u*v+d*x)*N,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,h=a+a,u=o+o,d=r*l,f=r*h,m=r*u,_=a*h,p=a*u,g=o*u,x=c*l,v=c*h,M=c*u,T=n.x,b=n.y,C=n.z;return s[0]=(1-(_+g))*T,s[1]=(f+M)*T,s[2]=(m-v)*T,s[3]=0,s[4]=(f-M)*b,s[5]=(1-(d+g))*b,s[6]=(p+x)*b,s[7]=0,s[8]=(m+v)*C,s[9]=(p-x)*C,s[10]=(1-(d+_))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinant();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Hs.set(s[0],s[1],s[2]).length(),o=Hs.set(s[4],s[5],s[6]).length(),c=Hs.set(s[8],s[9],s[10]).length();r<0&&(a=-a),zn.copy(this);let l=1/a,h=1/o,u=1/c;return zn.elements[0]*=l,zn.elements[1]*=l,zn.elements[2]*=l,zn.elements[4]*=h,zn.elements[5]*=h,zn.elements[6]*=h,zn.elements[8]*=u,zn.elements[9]*=u,zn.elements[10]*=u,e.setFromRotationMatrix(zn),n.x=a,n.y=o,n.z=c,this}makePerspective(t,e,n,s,r,a,o=Hn,c=!1){let l=this.elements,h=2*r/(e-t),u=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s),m,_;if(c)m=r/(a-r),_=a*r/(a-r);else if(o===Hn)m=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===nr)m=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Hn,c=!1){let l=this.elements,h=2/(e-t),u=2/(n-s),d=-(e+t)/(e-t),f=-(n+s)/(n-s),m,_;if(c)m=1/(a-r),_=a/(a-r);else if(o===Hn)m=-2/(a-r),_=-(a+r)/(a-r);else if(o===nr)m=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=m,l[14]=_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Hs=new P,zn=new zt,Xm=new P(0,0,0),qm=new P(1,1,1),zi=new P,ro=new P,yn=new P,md=new zt,gd=new We,Wn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(ee(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ee(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ee(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ee(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(ee(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-ee(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ut("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return md.makeRotationFromQuaternion(t),this.setFromRotationMatrix(md,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return gd.setFromEuler(this),this.setFromQuaternion(gd,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Wn.DEFAULT_ORDER="XYZ";var Qr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},jm=0,xd=new P,Ws=new We,_i=new zt,ao=new P,zr=new P,Ym=new P,$m=new We,_d=new P(1,0,0),vd=new P(0,1,0),yd=new P(0,0,1),Md={type:"added"},Zm={type:"removed"},Xs={type:"childadded",child:null},th={type:"childremoved",child:null},en=class i extends ii{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:jm++}),this.uuid=ei(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new P,e=new Wn,n=new We,s=new P(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new zt},normalMatrix:{value:new Ht}}),this.matrix=new zt,this.matrixWorld=new zt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Qr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ws.setFromAxisAngle(t,e),this.quaternion.multiply(Ws),this}rotateOnWorldAxis(t,e){return Ws.setFromAxisAngle(t,e),this.quaternion.premultiply(Ws),this}rotateX(t){return this.rotateOnAxis(_d,t)}rotateY(t){return this.rotateOnAxis(vd,t)}rotateZ(t){return this.rotateOnAxis(yd,t)}translateOnAxis(t,e){return xd.copy(t).applyQuaternion(this.quaternion),this.position.add(xd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(_d,t)}translateY(t){return this.translateOnAxis(vd,t)}translateZ(t){return this.translateOnAxis(yd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(_i.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ao.copy(t):ao.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),zr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_i.lookAt(zr,ao,this.up):_i.lookAt(ao,zr,this.up),this.quaternion.setFromRotationMatrix(_i),s&&(_i.extractRotation(s.matrixWorld),Ws.setFromRotationMatrix(_i),this.quaternion.premultiply(Ws.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ft("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Md),Xs.child=t,this.dispatchEvent(Xs),Xs.child=null):Ft("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Zm),th.child=t,this.dispatchEvent(th),th.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),_i.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),_i.multiply(t.parent.matrixWorld)),t.applyMatrix4(_i),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Md),Xs.child=t,this.dispatchEvent(Xs),Xs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zr,t,Ym),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zr,$m,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),this.static!==!1&&(s.static=this.static),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};en.DEFAULT_UP=new P(0,1,0);en.DEFAULT_MATRIX_AUTO_UPDATE=!0;en.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ge=class extends en{constructor(){super(),this.isGroup=!0,this.type="Group"}},Jm={type:"move"},or=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ge,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ge,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ge,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(let _ of t.hand.values()){let p=e.getJointPose(_,n),g=this._getHandJoint(l,_);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;l.inputState.pinching&&d>f+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=f-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Jm)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ge;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},_f={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vi={h:0,s:0,l:0},oo={h:0,s:0,l:0};function eh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Mt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ue){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ie.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ie.workingColorSpace){return this.r=t,this.g=e,this.b=n,ie.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ie.workingColorSpace){if(t=Kh(t,1),e=ee(e,0,1),n=ee(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=eh(a,r,t+1/3),this.g=eh(a,r,t),this.b=eh(a,r,t-1/3)}return ie.colorSpaceToWorking(this,s),this}setStyle(t,e=Ue){function n(r){r!==void 0&&parseFloat(r)<1&&Ut("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ut("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ut("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ue){let n=_f[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ut("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Si(t.r),this.g=Si(t.g),this.b=Si(t.b),this}copyLinearToSRGB(t){return this.r=er(t.r),this.g=er(t.g),this.b=er(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ue){return ie.workingToColorSpace(Qe.copy(this),t),Math.round(ee(Qe.r*255,0,255))*65536+Math.round(ee(Qe.g*255,0,255))*256+Math.round(ee(Qe.b*255,0,255))}getHexString(t=Ue){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ie.workingColorSpace){ie.workingToColorSpace(Qe.copy(this),e);let n=Qe.r,s=Qe.g,r=Qe.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ie.workingColorSpace){return ie.workingToColorSpace(Qe.copy(this),e),t.r=Qe.r,t.g=Qe.g,t.b=Qe.b,t}getStyle(t=Ue){ie.workingToColorSpace(Qe.copy(this),t);let e=Qe.r,n=Qe.g,s=Qe.b;return t!==Ue?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Vi),this.setHSL(Vi.h+t,Vi.s+e,Vi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Vi),t.getHSL(oo);let n=Xr(Vi.h,oo.h,e),s=Xr(Vi.s,oo.s,e),r=Xr(Vi.l,oo.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Qe=new Mt;Mt.NAMES=_f;var fn=class extends en{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Wn,this.environmentIntensity=1,this.environmentRotation=new Wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},Vn=new P,vi=new P,nh=new P,yi=new P,qs=new P,js=new P,bd=new P,ih=new P,sh=new P,rh=new P,ah=new ae,oh=new ae,ch=new ae,Xi=class i{constructor(t=new P,e=new P,n=new P){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Vn.subVectors(t,e),s.cross(Vn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Vn.subVectors(s,e),vi.subVectors(n,e),nh.subVectors(t,e);let a=Vn.dot(Vn),o=Vn.dot(vi),c=Vn.dot(nh),l=vi.dot(vi),h=vi.dot(nh),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(l*c-o*h)*d,m=(a*h-o*c)*d;return r.set(1-f-m,m,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,yi)===null?!1:yi.x>=0&&yi.y>=0&&yi.x+yi.y<=1}static getInterpolation(t,e,n,s,r,a,o,c){return this.getBarycoord(t,e,n,s,yi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,yi.x),c.addScaledVector(a,yi.y),c.addScaledVector(o,yi.z),c)}static getInterpolatedAttribute(t,e,n,s,r,a){return ah.setScalar(0),oh.setScalar(0),ch.setScalar(0),ah.fromBufferAttribute(t,e),oh.fromBufferAttribute(t,n),ch.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(ah,r.x),a.addScaledVector(oh,r.y),a.addScaledVector(ch,r.z),a}static isFrontFacing(t,e,n,s){return Vn.subVectors(n,e),vi.subVectors(t,e),Vn.cross(vi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Vn.subVectors(this.c,this.b),vi.subVectors(this.a,this.b),Vn.cross(vi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;qs.subVectors(s,n),js.subVectors(r,n),ih.subVectors(t,n);let c=qs.dot(ih),l=js.dot(ih);if(c<=0&&l<=0)return e.copy(n);sh.subVectors(t,s);let h=qs.dot(sh),u=js.dot(sh);if(h>=0&&u<=h)return e.copy(s);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return a=c/(c-h),e.copy(n).addScaledVector(qs,a);rh.subVectors(t,r);let f=qs.dot(rh),m=js.dot(rh);if(m>=0&&f<=m)return e.copy(r);let _=f*l-c*m;if(_<=0&&l>=0&&m<=0)return o=l/(l-m),e.copy(n).addScaledVector(js,o);let p=h*m-f*u;if(p<=0&&u-h>=0&&f-m>=0)return bd.subVectors(r,s),o=(u-h)/(u-h+(f-m)),e.copy(s).addScaledVector(bd,o);let g=1/(p+_+d);return a=_*g,o=d*g,e.copy(n).addScaledVector(qs,a).addScaledVector(js,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ln=class{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(kn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(kn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=kn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,kn):kn.fromBufferAttribute(r,a),kn.applyMatrix4(t.matrixWorld),this.expandByPoint(kn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),co.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),co.copy(n.boundingBox)),co.applyMatrix4(t.matrixWorld),this.union(co)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,kn),kn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Vr),lo.subVectors(this.max,Vr),Ys.subVectors(t.a,Vr),$s.subVectors(t.b,Vr),Zs.subVectors(t.c,Vr),ki.subVectors($s,Ys),Gi.subVectors(Zs,$s),vs.subVectors(Ys,Zs);let e=[0,-ki.z,ki.y,0,-Gi.z,Gi.y,0,-vs.z,vs.y,ki.z,0,-ki.x,Gi.z,0,-Gi.x,vs.z,0,-vs.x,-ki.y,ki.x,0,-Gi.y,Gi.x,0,-vs.y,vs.x,0];return!lh(e,Ys,$s,Zs,lo)||(e=[1,0,0,0,1,0,0,0,1],!lh(e,Ys,$s,Zs,lo))?!1:(ho.crossVectors(ki,Gi),e=[ho.x,ho.y,ho.z],lh(e,Ys,$s,Zs,lo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,kn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(kn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Mi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Mi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Mi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Mi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Mi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Mi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Mi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Mi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Mi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Mi=[new P,new P,new P,new P,new P,new P,new P,new P],kn=new P,co=new ln,Ys=new P,$s=new P,Zs=new P,ki=new P,Gi=new P,vs=new P,Vr=new P,lo=new P,ho=new P,ys=new P;function lh(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){ys.fromArray(i,r);let o=s.x*Math.abs(ys.x)+s.y*Math.abs(ys.y)+s.z*Math.abs(ys.z),c=t.dot(ys),l=e.dot(ys),h=n.dot(ys);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var ke=new P,uo=new nt,Km=0,Ie=class extends ii{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Km++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ko,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)uo.fromBufferAttribute(this,e),uo.applyMatrix3(t),this.setXY(e,uo.x,uo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix3(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix4(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyNormalMatrix(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.transformDirection(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Gn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ge(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Gn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ge(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Gn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ge(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Gn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ge(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Gn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ge(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ge(e,this.array),n=ge(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=ge(e,this.array),n=ge(n,this.array),s=ge(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=ge(e,this.array),n=ge(n,this.array),s=ge(s,this.array),r=ge(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ko&&(t.usage=this.usage),t}dispose(){this.dispatchEvent({type:"dispose"})}};var ta=class extends Ie{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ea=class extends Ie{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Wt=class extends Ie{constructor(t,e,n){super(new Float32Array(t),e,n)}},Qm=new ln,kr=new P,hh=new P,Yi=class{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Qm.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;kr.subVectors(t,this.center);let e=kr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(kr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(hh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(kr.copy(t.center).add(hh)),this.expandByPoint(kr.copy(t.center).sub(hh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},t0=0,Ln=new zt,uh=new en,Js=new P,Mn=new ln,Gr=new ln,je=new P,Se=class i extends ii{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:t0++}),this.uuid=ei(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Tm(t)?ea:ta)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ht().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ln.makeRotationFromQuaternion(t),this.applyMatrix4(Ln),this}rotateX(t){return Ln.makeRotationX(t),this.applyMatrix4(Ln),this}rotateY(t){return Ln.makeRotationY(t),this.applyMatrix4(Ln),this}rotateZ(t){return Ln.makeRotationZ(t),this.applyMatrix4(Ln),this}translate(t,e,n){return Ln.makeTranslation(t,e,n),this.applyMatrix4(Ln),this}scale(t,e,n){return Ln.makeScale(t,e,n),this.applyMatrix4(Ln),this}lookAt(t){return uh.lookAt(t),uh.updateMatrix(),this.applyMatrix4(uh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Js).negate(),this.translate(Js.x,Js.y,Js.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Wt(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Ut("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ln);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ft("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Mn.setFromBufferAttribute(r),this.morphTargetsRelative?(je.addVectors(this.boundingBox.min,Mn.min),this.boundingBox.expandByPoint(je),je.addVectors(this.boundingBox.max,Mn.max),this.boundingBox.expandByPoint(je)):(this.boundingBox.expandByPoint(Mn.min),this.boundingBox.expandByPoint(Mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ft('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Yi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ft("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){let n=this.boundingSphere.center;if(Mn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Gr.setFromBufferAttribute(o),this.morphTargetsRelative?(je.addVectors(Mn.min,Gr.min),Mn.expandByPoint(je),je.addVectors(Mn.max,Gr.max),Mn.expandByPoint(je)):(Mn.expandByPoint(Gr.min),Mn.expandByPoint(Gr.max))}Mn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)je.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(je));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)je.fromBufferAttribute(o,l),c&&(Js.fromBufferAttribute(t,l),je.add(Js)),s=Math.max(s,n.distanceToSquared(je))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ft('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ft("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ie(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let y=0;y<n.count;y++)o[y]=new P,c[y]=new P;let l=new P,h=new P,u=new P,d=new nt,f=new nt,m=new nt,_=new P,p=new P;function g(y,E,R){l.fromBufferAttribute(n,y),h.fromBufferAttribute(n,E),u.fromBufferAttribute(n,R),d.fromBufferAttribute(r,y),f.fromBufferAttribute(r,E),m.fromBufferAttribute(r,R),h.sub(l),u.sub(l),f.sub(d),m.sub(d);let I=1/(f.x*m.y-m.x*f.y);isFinite(I)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-f.y).multiplyScalar(I),p.copy(u).multiplyScalar(f.x).addScaledVector(h,-m.x).multiplyScalar(I),o[y].add(_),o[E].add(_),o[R].add(_),c[y].add(p),c[E].add(p),c[R].add(p))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let y=0,E=x.length;y<E;++y){let R=x[y],I=R.start,D=R.count;for(let B=I,G=I+D;B<G;B+=3)g(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let v=new P,M=new P,T=new P,b=new P;function C(y){T.fromBufferAttribute(s,y),b.copy(T);let E=o[y];v.copy(E),v.sub(T.multiplyScalar(T.dot(E))).normalize(),M.crossVectors(b,E);let I=M.dot(c[y])<0?-1:1;a.setXYZW(y,v.x,v.y,v.z,I)}for(let y=0,E=x.length;y<E;++y){let R=x[y],I=R.start,D=R.count;for(let B=I,G=I+D;B<G;B+=3)C(t.getX(B+0)),C(t.getX(B+1)),C(t.getX(B+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ie(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new P,r=new P,a=new P,o=new P,c=new P,l=new P,h=new P,u=new P;if(t)for(let d=0,f=t.count;d<f;d+=3){let m=t.getX(d+0),_=t.getX(d+1),p=t.getX(d+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,p),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,m),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,p),o.add(h),c.add(h),l.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)je.fromBufferAttribute(t,e),je.normalize(),t.setXYZ(e,je.x,je.y,je.z)}toNonIndexed(){function t(o,c){let l=o.array,h=o.itemSize,u=o.normalized,d=new l.constructor(c.length*h),f=0,m=0;for(let _=0,p=c.length;_<p;_++){o.isInterleavedBufferAttribute?f=c[_]*o.data.stride+o.offset:f=c[_]*h;for(let g=0;g<h;g++)d[m++]=l[f++]}return new Ie(d,h,u)}if(this.index===null)return Ut("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=t(c,n);e.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){let d=l[h],f=t(d,n);c.push(f)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let f=l[u];h.push(f.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],u=r[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let l=0,h=a.length;l<h;l++){let u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},na=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=ko,this.updateRanges=[],this.version=0,this.uuid=ei()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ei()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ei()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},cn=new P,ia=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)cn.fromBufferAttribute(this,e),cn.applyMatrix4(t),this.setXYZ(e,cn.x,cn.y,cn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)cn.fromBufferAttribute(this,e),cn.applyNormalMatrix(t),this.setXYZ(e,cn.x,cn.y,cn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)cn.fromBufferAttribute(this,e),cn.transformDirection(t),this.setXYZ(e,cn.x,cn.y,cn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Gn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ge(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ge(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ge(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ge(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ge(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Gn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Gn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Gn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Gn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ge(e,this.array),n=ge(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ge(e,this.array),n=ge(n,this.array),s=ge(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ge(e,this.array),n=ge(n,this.array),s=ge(s,this.array),r=ge(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Jr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Ie(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Jr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},e0=0,Ei=class extends ii{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:e0++}),this.uuid=ei(),this.name="",this.type="Material",this.blending=As,this.side=Ti,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Io,this.blendDst=Po,this.blendEquation=qi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Mt(0,0,0),this.blendAlpha=0,this.depthFunc=Ai,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ah,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ss,this.stencilZFail=Ss,this.stencilZPass=Ss,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ut(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ut(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==As&&(n.blending=this.blending),this.side!==Ti&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Io&&(n.blendSrc=this.blendSrc),this.blendDst!==Po&&(n.blendDst=this.blendDst),this.blendEquation!==qi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ai&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ah&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ss&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ss&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ss&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var bi=new P,dh=new P,fo=new P,Hi=new P,fh=new P,po=new P,ph=new P,qo=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,bi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=bi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(bi.copy(this.origin).addScaledVector(this.direction,e),bi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){dh.copy(t).add(e).multiplyScalar(.5),fo.copy(e).sub(t).normalize(),Hi.copy(this.origin).sub(dh);let r=t.distanceTo(e)*.5,a=-this.direction.dot(fo),o=Hi.dot(this.direction),c=-Hi.dot(fo),l=Hi.lengthSq(),h=Math.abs(1-a*a),u,d,f,m;if(h>0)if(u=a*c-o,d=a*o-c,m=r*h,u>=0)if(d>=-m)if(d<=m){let _=1/h;u*=_,d*=_,f=u*(u+a*d+2*o)+d*(a*u+d+2*c)+l}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d<=-m?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l):d<=m?(u=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(dh).addScaledVector(fo,d),f}intersectSphere(t,e){bi.subVectors(t.center,this.origin);let n=bi.dot(this.direction),s=bi.dot(bi)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(n=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,c=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,c=(t.min.z-d.z)*u),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,bi)!==null}intersectTriangle(t,e,n,s,r){fh.subVectors(e,t),po.subVectors(n,t),ph.crossVectors(fh,po);let a=this.direction.dot(ph),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Hi.subVectors(this.origin,t);let c=o*this.direction.dot(po.crossVectors(Hi,po));if(c<0)return null;let l=o*this.direction.dot(fh.cross(Hi));if(l<0||c+l>a)return null;let h=-o*Hi.dot(ph);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},nn=class extends Ei{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Mt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.combine=Bh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Sd=new zt,Ms=new qo,mo=new Yi,Td=new P,go=new P,xo=new P,_o=new P,mh=new P,vo=new P,Ad=new P,yo=new P,Yt=class extends en{constructor(t=new Se,e=new nn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){vo.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],u=r[c];h!==0&&(mh.fromBufferAttribute(u,t),a?vo.addScaledVector(mh,h):vo.addScaledVector(mh.sub(e),h))}e.add(vo)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),mo.copy(n.boundingSphere),mo.applyMatrix4(r),Ms.copy(t.ray).recast(t.near),!(mo.containsPoint(Ms.origin)===!1&&(Ms.intersectSphere(mo,Td)===null||Ms.origin.distanceToSquared(Td)>(t.far-t.near)**2))&&(Sd.copy(r).invert(),Ms.copy(t.ray).applyMatrix4(Sd),!(n.boundingBox!==null&&Ms.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ms)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){let p=d[m],g=a[p.materialIndex],x=Math.max(p.start,f.start),v=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let M=x,T=v;M<T;M+=3){let b=o.getX(M),C=o.getX(M+1),y=o.getX(M+2);s=Mo(this,g,t,n,l,h,u,b,C,y),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let m=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let p=m,g=_;p<g;p+=3){let x=o.getX(p),v=o.getX(p+1),M=o.getX(p+2);s=Mo(this,a,t,n,l,h,u,x,v,M),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){let p=d[m],g=a[p.materialIndex],x=Math.max(p.start,f.start),v=Math.min(c.count,Math.min(p.start+p.count,f.start+f.count));for(let M=x,T=v;M<T;M+=3){let b=M,C=M+1,y=M+2;s=Mo(this,g,t,n,l,h,u,b,C,y),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let m=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let p=m,g=_;p<g;p+=3){let x=p,v=p+1,M=p+2;s=Mo(this,a,t,n,l,h,u,x,v,M),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function n0(i,t,e,n,s,r,a,o){let c;if(t.side===Ve?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,t.side===Ti,o),c===null)return null;yo.copy(o),yo.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(yo);return l<e.near||l>e.far?null:{distance:l,point:yo.clone(),object:i}}function Mo(i,t,e,n,s,r,a,o,c,l){i.getVertexPosition(o,go),i.getVertexPosition(c,xo),i.getVertexPosition(l,_o);let h=n0(i,t,e,n,go,xo,_o,Ad);if(h){let u=new P;Xi.getBarycoord(Ad,go,xo,_o,u),s&&(h.uv=Xi.getInterpolatedAttribute(s,o,c,l,u,new nt)),r&&(h.uv1=Xi.getInterpolatedAttribute(r,o,c,l,u,new nt)),a&&(h.normal=Xi.getInterpolatedAttribute(a,o,c,l,u,new P),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new P,materialIndex:0};Xi.getNormal(go,xo,_o,d.normal),h.face=d,h.barycoord=u}return h}var Xn=class extends tn{constructor(t=null,e=1,n=1,s,r,a,o,c,l=ze,h=ze,u,d){super(null,a,o,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var si=class extends Ie{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}};var gh=new P,i0=new P,s0=new Ht,Dn=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=gh.subVectors(n,e).cross(i0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(gh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||s0.getNormalMatrix(t),s=this.coplanarPoint(gh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},bs=new Yi,r0=new nt(.5,.5),bo=new P,Un=class{constructor(t=new Dn,e=new Dn,n=new Dn,s=new Dn,r=new Dn,a=new Dn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Hn,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],_=r[9],p=r[10],g=r[11],x=r[12],v=r[13],M=r[14],T=r[15];if(s[0].setComponents(l-a,f-h,g-m,T-x).normalize(),s[1].setComponents(l+a,f+h,g+m,T+x).normalize(),s[2].setComponents(l+o,f+u,g+_,T+v).normalize(),s[3].setComponents(l-o,f-u,g-_,T-v).normalize(),n)s[4].setComponents(c,d,p,M).normalize(),s[5].setComponents(l-c,f-d,g-p,T-M).normalize();else if(s[4].setComponents(l-c,f-d,g-p,T-M).normalize(),e===Hn)s[5].setComponents(l+c,f+d,g+p,T+M).normalize();else if(e===nr)s[5].setComponents(c,d,p,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),bs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),bs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(bs)}intersectsSprite(t){bs.center.set(0,0,0);let e=r0.distanceTo(t.center);return bs.radius=.7071067811865476+e,bs.applyMatrix4(t.matrixWorld),this.intersectsSphere(bs)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(bo.x=s.normal.x>0?t.max.x:t.min.x,bo.y=s.normal.y>0?t.max.y:t.min.y,bo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(bo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var sa=class extends tn{constructor(t=[],e=es,n,s,r,a,o,c,l,h){super(t,e,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},wi=class extends tn{constructor(t,e,n,s,r,a,o,c,l){super(t,e,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Sn=class extends tn{constructor(t,e,n=un,s,r,a,o=ze,c=ze,l,h=ni,u=1){if(h!==ni&&h!==ns)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ar(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},jo=class extends Sn{constructor(t,e=un,n=es,s,r,a=ze,o=ze,c,l=ni){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},ra=class extends tn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Nn=class i extends Se{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,s,a,2),m("x","z","y",1,-1,t,n,-e,s,a,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Wt(l,3)),this.setAttribute("normal",new Wt(h,3)),this.setAttribute("uv",new Wt(u,2));function m(_,p,g,x,v,M,T,b,C,y,E){let R=M/C,I=T/y,D=M/2,B=T/2,G=b/2,N=C+1,z=y+1,V=0,J=0,tt=new P;for(let dt=0;dt<z;dt++){let pt=dt*I-B;for(let Et=0;Et<N;Et++){let Xt=Et*R-D;tt[_]=Xt*x,tt[p]=pt*v,tt[g]=G,l.push(tt.x,tt.y,tt.z),tt[_]=0,tt[p]=0,tt[g]=b>0?1:-1,h.push(tt.x,tt.y,tt.z),u.push(Et/C),u.push(1-dt/y),V+=1}}for(let dt=0;dt<y;dt++)for(let pt=0;pt<C;pt++){let Et=d+pt+N*dt,Xt=d+pt+N*(dt+1),se=d+(pt+1)+N*(dt+1),Ot=d+(pt+1)+N*dt;c.push(Et,Xt,Ot),c.push(Xt,se,Ot),J+=6}o.addGroup(f,J,E),f+=J,d+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Es=class i extends Se{constructor(t=1,e=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],c=[],l=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,m=n*2+r,_=s+1,p=new P,g=new P;for(let x=0;x<=m;x++){let v=0,M=0,T=0,b=0;if(x<=n){let E=x/n,R=E*Math.PI/2;M=-h-t*Math.cos(R),T=t*Math.sin(R),b=-t*Math.cos(R),v=E*u}else if(x<=n+r){let E=(x-n)/r;M=-h+E*e,T=t,b=0,v=u+E*d}else{let E=(x-n-r)/n,R=E*Math.PI/2;M=h+t*Math.sin(R),T=t*Math.cos(R),b=t*Math.sin(R),v=u+d+E*u}let C=Math.max(0,Math.min(1,v/f)),y=0;x===0?y=.5/s:x===m&&(y=-.5/s);for(let E=0;E<=s;E++){let R=E/s,I=R*Math.PI*2,D=Math.sin(I),B=Math.cos(I);g.x=-T*B,g.y=M,g.z=T*D,o.push(g.x,g.y,g.z),p.set(-T*B,b,T*D),p.normalize(),c.push(p.x,p.y,p.z),l.push(R+y,C)}if(x>0){let E=(x-1)*_;for(let R=0;R<s;R++){let I=E+R,D=E+R+1,B=x*_+R,G=x*_+R+1;a.push(I,D,B),a.push(D,G,B)}}}this.setIndex(a),this.setAttribute("position",new Wt(o,3)),this.setAttribute("normal",new Wt(c,3)),this.setAttribute("uv",new Wt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}};var Fn=class i extends Se{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],m=0,_=[],p=n/2,g=0;x(),a===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new Wt(u,3)),this.setAttribute("normal",new Wt(d,3)),this.setAttribute("uv",new Wt(f,2));function x(){let M=new P,T=new P,b=0,C=(e-t)/n;for(let y=0;y<=r;y++){let E=[],R=y/r,I=R*(e-t)+t;for(let D=0;D<=s;D++){let B=D/s,G=B*c+o,N=Math.sin(G),z=Math.cos(G);T.x=I*N,T.y=-R*n+p,T.z=I*z,u.push(T.x,T.y,T.z),M.set(N,C,z).normalize(),d.push(M.x,M.y,M.z),f.push(B,1-R),E.push(m++)}_.push(E)}for(let y=0;y<s;y++)for(let E=0;E<r;E++){let R=_[E][y],I=_[E+1][y],D=_[E+1][y+1],B=_[E][y+1];(t>0||E!==0)&&(h.push(R,I,B),b+=3),(e>0||E!==r-1)&&(h.push(I,D,B),b+=3)}l.addGroup(g,b,0),g+=b}function v(M){let T=m,b=new nt,C=new P,y=0,E=M===!0?t:e,R=M===!0?1:-1;for(let D=1;D<=s;D++)u.push(0,p*R,0),d.push(0,R,0),f.push(.5,.5),m++;let I=m;for(let D=0;D<=s;D++){let G=D/s*c+o,N=Math.cos(G),z=Math.sin(G);C.x=E*z,C.y=p*R,C.z=E*N,u.push(C.x,C.y,C.z),d.push(0,R,0),b.x=N*.5+.5,b.y=z*.5*R+.5,f.push(b.x,b.y),m++}for(let D=0;D<s;D++){let B=T+D,G=I+D;M===!0?h.push(G,G+1,B):h.push(G+1,G,B),y+=3}l.addGroup(g,y,M===!0?1:2),g+=y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Yo=class i extends Se{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],a=[];o(s),l(n),h(),this.setAttribute("position",new Wt(r,3)),this.setAttribute("normal",new Wt(r.slice(),3)),this.setAttribute("uv",new Wt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(x){let v=new P,M=new P,T=new P;for(let b=0;b<e.length;b+=3)f(e[b+0],v),f(e[b+1],M),f(e[b+2],T),c(v,M,T,x)}function c(x,v,M,T){let b=T+1,C=[];for(let y=0;y<=b;y++){C[y]=[];let E=x.clone().lerp(M,y/b),R=v.clone().lerp(M,y/b),I=b-y;for(let D=0;D<=I;D++)D===0&&y===b?C[y][D]=E:C[y][D]=E.clone().lerp(R,D/I)}for(let y=0;y<b;y++)for(let E=0;E<2*(b-y)-1;E++){let R=Math.floor(E/2);E%2===0?(d(C[y][R+1]),d(C[y+1][R]),d(C[y][R])):(d(C[y][R+1]),d(C[y+1][R+1]),d(C[y+1][R]))}}function l(x){let v=new P;for(let M=0;M<r.length;M+=3)v.x=r[M+0],v.y=r[M+1],v.z=r[M+2],v.normalize().multiplyScalar(x),r[M+0]=v.x,r[M+1]=v.y,r[M+2]=v.z}function h(){let x=new P;for(let v=0;v<r.length;v+=3){x.x=r[v+0],x.y=r[v+1],x.z=r[v+2];let M=p(x)/2/Math.PI+.5,T=g(x)/Math.PI+.5;a.push(M,1-T)}m(),u()}function u(){for(let x=0;x<a.length;x+=6){let v=a[x+0],M=a[x+2],T=a[x+4],b=Math.max(v,M,T),C=Math.min(v,M,T);b>.9&&C<.1&&(v<.2&&(a[x+0]+=1),M<.2&&(a[x+2]+=1),T<.2&&(a[x+4]+=1))}}function d(x){r.push(x.x,x.y,x.z)}function f(x,v){let M=x*3;v.x=t[M+0],v.y=t[M+1],v.z=t[M+2]}function m(){let x=new P,v=new P,M=new P,T=new P,b=new nt,C=new nt,y=new nt;for(let E=0,R=0;E<r.length;E+=9,R+=6){x.set(r[E+0],r[E+1],r[E+2]),v.set(r[E+3],r[E+4],r[E+5]),M.set(r[E+6],r[E+7],r[E+8]),b.set(a[R+0],a[R+1]),C.set(a[R+2],a[R+3]),y.set(a[R+4],a[R+5]),T.copy(x).add(v).add(M).divideScalar(3);let I=p(T);_(b,R+0,x,I),_(C,R+2,v,I),_(y,R+4,M,I)}}function _(x,v,M,T){T<0&&x.x===1&&(a[v]=x.x-1),M.x===0&&M.z===0&&(a[v]=T/2/Math.PI+.5)}function p(x){return Math.atan2(x.z,-x.x)}function g(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var Tn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ut("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=e||(a.isVector2?new nt:new P);return c.copy(o).sub(a).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new P,s=[],r=[],a=[],o=new P,c=new zt;for(let f=0;f<=t;f++){let m=f/t;s[f]=this.getTangentAt(m,new P)}r[0]=new P,a[0]=new P;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(ee(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,m))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(ee(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let m=1;m<=t;m++)r[m].applyMatrix4(c.makeRotationAxis(s[m],f*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},cr=class extends Tn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(t,e=new nt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=c-this.aX,f=l-this.aY;c=d*h-f*u+this.aX,l=d*u+f*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},$o=class extends cr{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Qh(){let i=0,t=0,e=0,n=0;function s(r,a,o,c){i=r,t=o,e=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,u){let d=(a-r)/l-(o-r)/(l+h)+(o-a)/h,f=(o-a)/h-(c-a)/(h+u)+(c-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var Ed=new P,wd=new P,xh=new Qh,_h=new Qh,vh=new Qh,Zo=class extends Tn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new P){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=s[(o-1)%r]:(wd.subVectors(s[0],s[1]).add(s[0]),l=wd);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Ed.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ed),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(l.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),m<1e-4&&(m=_),p<1e-4&&(p=_),xh.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,m,_,p),_h.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,m,_,p),vh.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,m,_,p)}else this.curveType==="catmullrom"&&(xh.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),_h.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),vh.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(xh.calc(c),_h.calc(c),vh.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new P().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Cd(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,c=i*o;return(2*e-2*n+r+a)*c+(-3*e+3*n-2*r-a)*o+r*i+e}function a0(i,t){let e=1-i;return e*e*t}function o0(i,t){return 2*(1-i)*i*t}function c0(i,t){return i*i*t}function qr(i,t,e,n){return a0(i,t)+o0(i,e)+c0(i,n)}function l0(i,t){let e=1-i;return e*e*e*t}function h0(i,t){let e=1-i;return 3*e*e*i*t}function u0(i,t){return 3*(1-i)*i*i*t}function d0(i,t){return i*i*i*t}function jr(i,t,e,n,s){return l0(i,t)+h0(i,e)+u0(i,n)+d0(i,s)}var aa=class extends Tn{constructor(t=new nt,e=new nt,n=new nt,s=new nt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new nt){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(jr(t,s.x,r.x,a.x,o.x),jr(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Jo=class extends Tn{constructor(t=new P,e=new P,n=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new P){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(jr(t,s.x,r.x,a.x,o.x),jr(t,s.y,r.y,a.y,o.y),jr(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},oa=class extends Tn{constructor(t=new nt,e=new nt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new nt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new nt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ko=class extends Tn{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ca=class extends Tn{constructor(t=new nt,e=new nt,n=new nt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new nt){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(qr(t,s.x,r.x,a.x),qr(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Qo=class extends Tn{constructor(t=new P,e=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new P){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(qr(t,s.x,r.x,a.x),qr(t,s.y,r.y,a.y),qr(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},la=class extends Tn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new nt){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],l=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(Cd(o,c.x,l.x,h.x,u.x),Cd(o,c.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new nt().fromArray(s))}return this}},Eh=Object.freeze({__proto__:null,ArcCurve:$o,CatmullRomCurve3:Zo,CubicBezierCurve:aa,CubicBezierCurve3:Jo,EllipseCurve:cr,LineCurve:oa,LineCurve3:Ko,QuadraticBezierCurve:ca,QuadraticBezierCurve3:Qo,SplineCurve:la}),tc=class extends Tn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Eh[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,c=a.getPoints(o);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new Eh[s.type]().fromJSON(s))}return this}},ha=class extends tc{constructor(t){super(),this.type="Path",this.currentPoint=new nt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new oa(this.currentPoint.clone(),new nt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new ca(this.currentPoint.clone(),new nt(t,e),new nt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new aa(this.currentPoint.clone(),new nt(t,e),new nt(n,s),new nt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new la(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+o,e+c,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,r,a,o,c),this}absellipse(t,e,n,s,r,a,o,c){let l=new cr(t,e,n,s,r,a,o,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},lr=class extends ha{constructor(t){super(t),this.uuid=ei(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new ha().fromJSON(s))}return this}};function f0(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=vf(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,c,l;if(n&&(r=_0(i,t,r,e)),i.length>80*e){o=i[0],c=i[1];let h=o,u=c;for(let d=e;d<s;d+=e){let f=i[d],m=i[d+1];f<o&&(o=f),m<c&&(c=m),f>h&&(h=f),m>u&&(u=m)}l=Math.max(h-o,u-c),l=l!==0?32767/l:0}return ua(r,a,e,o,c,l,0),a}function vf(i,t,e,n,s){let r;if(s===R0(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=Rd(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Rd(a/n|0,i[a],i[a+1],r);return r&&hr(r,r.next)&&(fa(r),r=r.next),r}function ws(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(hr(e,e.next)||Pe(e.prev,e,e.next)===0)){if(fa(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ua(i,t,e,n,s,r,a){if(!i)return;!a&&r&&S0(i,n,s,r);let o=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?m0(i,n,s,r):p0(i)){t.push(c.i,i.i,l.i),fa(i),i=l.next,o=l.next;continue}if(i=l,i===o){a?a===1?(i=g0(ws(i),t),ua(i,t,e,n,s,r,2)):a===2&&x0(i,t,e,n,s,r):ua(ws(i),t,e,n,s,r,1);break}}}function p0(i){let t=i.prev,e=i,n=i.next;if(Pe(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,c=e.y,l=n.y,h=Math.min(s,r,a),u=Math.min(o,c,l),d=Math.max(s,r,a),f=Math.max(o,c,l),m=n.next;for(;m!==t;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&Hr(s,o,r,c,a,l,m.x,m.y)&&Pe(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function m0(i,t,e,n){let s=i.prev,r=i,a=i.next;if(Pe(s,r,a)>=0)return!1;let o=s.x,c=r.x,l=a.x,h=s.y,u=r.y,d=a.y,f=Math.min(o,c,l),m=Math.min(h,u,d),_=Math.max(o,c,l),p=Math.max(h,u,d),g=wh(f,m,t,e,n),x=wh(_,p,t,e,n),v=i.prevZ,M=i.nextZ;for(;v&&v.z>=g&&M&&M.z<=x;){if(v.x>=f&&v.x<=_&&v.y>=m&&v.y<=p&&v!==s&&v!==a&&Hr(o,h,c,u,l,d,v.x,v.y)&&Pe(v.prev,v,v.next)>=0||(v=v.prevZ,M.x>=f&&M.x<=_&&M.y>=m&&M.y<=p&&M!==s&&M!==a&&Hr(o,h,c,u,l,d,M.x,M.y)&&Pe(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=_&&v.y>=m&&v.y<=p&&v!==s&&v!==a&&Hr(o,h,c,u,l,d,v.x,v.y)&&Pe(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;M&&M.z<=x;){if(M.x>=f&&M.x<=_&&M.y>=m&&M.y<=p&&M!==s&&M!==a&&Hr(o,h,c,u,l,d,M.x,M.y)&&Pe(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function g0(i,t){let e=i;do{let n=e.prev,s=e.next.next;!hr(n,s)&&Mf(n,e,e.next,s)&&da(n,s)&&da(s,n)&&(t.push(n.i,e.i,s.i),fa(e),fa(e.next),e=i=s),e=e.next}while(e!==i);return ws(e)}function x0(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&E0(a,o)){let c=bf(a,o);a=ws(a,a.next),c=ws(c,c.next),ua(a,t,e,n,s,r,0),ua(c,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function _0(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,c=r<a-1?t[r+1]*n:i.length,l=vf(i,o,c,n,!1);l===l.next&&(l.steiner=!0),s.push(A0(l))}s.sort(v0);for(let r=0;r<s.length;r++)e=y0(s[r],e);return e}function v0(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function y0(i,t){let e=M0(i,t);if(!e)return t;let n=bf(e,i);return ws(n,n.next),ws(e,e.next)}function M0(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(hr(i,e))return e;do{if(hr(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,c=a.x,l=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=c&&n!==e.x&&yf(s<l?n:r,s,c,l,s<l?r:n,s,e.x,e.y)){let u=Math.abs(s-e.y)/(n-e.x);da(e,i)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&b0(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function b0(i,t){return Pe(i.prev,i,t.prev)<0&&Pe(t.next,i,i.next)<0}function S0(i,t,e,n){let s=i;do s.z===0&&(s.z=wh(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,T0(s)}function T0(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let l=0;l<e&&(o++,a=a.nextZ,!!a);l++);let c=e;for(;o>0||c>0&&a;)o!==0&&(c===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function wh(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function A0(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function yf(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function Hr(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&yf(i,t,e,n,s,r,a,o)}function E0(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!w0(i,t)&&(da(i,t)&&da(t,i)&&C0(i,t)&&(Pe(i.prev,i,t.prev)||Pe(i,t.prev,t))||hr(i,t)&&Pe(i.prev,i,i.next)>0&&Pe(t.prev,t,t.next)>0)}function Pe(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function hr(i,t){return i.x===t.x&&i.y===t.y}function Mf(i,t,e,n){let s=To(Pe(i,t,e)),r=To(Pe(i,t,n)),a=To(Pe(e,n,i)),o=To(Pe(e,n,t));return!!(s!==r&&a!==o||s===0&&So(i,e,t)||r===0&&So(i,n,t)||a===0&&So(e,i,n)||o===0&&So(e,t,n))}function So(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function To(i){return i>0?1:i<0?-1:0}function w0(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Mf(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function da(i,t){return Pe(i.prev,i,i.next)<0?Pe(i,t,i.next)>=0&&Pe(i,i.prev,t)>=0:Pe(i,t,i.prev)<0||Pe(i,i.next,t)<0}function C0(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function bf(i,t){let e=Ch(i.i,i.x,i.y),n=Ch(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Rd(i,t,e,n){let s=Ch(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function fa(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ch(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function R0(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Rh=class{static triangulate(t,e,n=2){return f0(t,e,n)}},Ts=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];Id(t),Pd(n,t);let a=t.length;e.forEach(Id);for(let c=0;c<e.length;c++)s.push(a),a+=e[c].length,Pd(n,e[c]);let o=Rh.triangulate(n,s);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}};function Id(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Pd(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var pa=class i extends Se{constructor(t=new lr([new nt(.5,.5),new nt(-.5,.5),new nt(-.5,-.5),new nt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let o=0,c=t.length;o<c;o++){let l=t[o];a(l)}this.setAttribute("position",new Wt(s,3)),this.setAttribute("uv",new Wt(r,2)),this.computeVertexNormals();function a(o){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:f-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,p=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,x=e.UVGenerator!==void 0?e.UVGenerator:I0,v,M=!1,T,b,C,y;if(g){v=g.getSpacedPoints(h),M=!0,d=!1;let Z=g.isCatmullRomCurve3?g.closed:!1;T=g.computeFrenetFrames(h,Z),b=new P,C=new P,y=new P}d||(p=0,f=0,m=0,_=0);let E=o.extractPoints(l),R=E.shape,I=E.holes;if(!Ts.isClockWise(R)){R=R.reverse();for(let Z=0,it=I.length;Z<it;Z++){let K=I[Z];Ts.isClockWise(K)&&(I[Z]=K.reverse())}}function B(Z){let K=10000000000000001e-36,_t=Z[0];for(let ft=1;ft<=Z.length;ft++){let kt=ft%Z.length,L=Z[kt],qt=L.x-_t.x,wt=L.y-_t.y,Gt=qt*qt+wt*wt,st=Math.max(Math.abs(L.x),Math.abs(L.y),Math.abs(_t.x),Math.abs(_t.y)),fe=K*st*st;if(Gt<=fe){Z.splice(kt,1),ft--;continue}_t=L}}B(R),I.forEach(B);let G=I.length,N=R;for(let Z=0;Z<G;Z++){let it=I[Z];R=R.concat(it)}function z(Z,it,K){return it||Ft("ExtrudeGeometry: vec does not exist"),Z.clone().addScaledVector(it,K)}let V=R.length;function J(Z,it,K){let _t,ft,kt,L=Z.x-it.x,qt=Z.y-it.y,wt=K.x-Z.x,Gt=K.y-Z.y,st=L*L+qt*qt,fe=L*Gt-qt*wt;if(Math.abs(fe)>Number.EPSILON){let w=Math.sqrt(st),S=Math.sqrt(wt*wt+Gt*Gt),O=it.x-qt/w,j=it.y+L/w,Q=K.x-Gt/S,rt=K.y+wt/S,lt=((Q-O)*Gt-(rt-j)*wt)/(L*Gt-qt*wt);_t=O+L*lt-Z.x,ft=j+qt*lt-Z.y;let X=_t*_t+ft*ft;if(X<=2)return new nt(_t,ft);kt=Math.sqrt(X/2)}else{let w=!1;L>Number.EPSILON?wt>Number.EPSILON&&(w=!0):L<-Number.EPSILON?wt<-Number.EPSILON&&(w=!0):Math.sign(qt)===Math.sign(Gt)&&(w=!0),w?(_t=-qt,ft=L,kt=Math.sqrt(st)):(_t=L,ft=qt,kt=Math.sqrt(st/2))}return new nt(_t/kt,ft/kt)}let tt=[];for(let Z=0,it=N.length,K=it-1,_t=Z+1;Z<it;Z++,K++,_t++)K===it&&(K=0),_t===it&&(_t=0),tt[Z]=J(N[Z],N[K],N[_t]);let dt=[],pt,Et=tt.concat();for(let Z=0,it=G;Z<it;Z++){let K=I[Z];pt=[];for(let _t=0,ft=K.length,kt=ft-1,L=_t+1;_t<ft;_t++,kt++,L++)kt===ft&&(kt=0),L===ft&&(L=0),pt[_t]=J(K[_t],K[kt],K[L]);dt.push(pt),Et=Et.concat(pt)}let Xt;if(p===0)Xt=Ts.triangulateShape(N,I);else{let Z=[],it=[];for(let K=0;K<p;K++){let _t=K/p,ft=f*Math.cos(_t*Math.PI/2),kt=m*Math.sin(_t*Math.PI/2)+_;for(let L=0,qt=N.length;L<qt;L++){let wt=z(N[L],tt[L],kt);It(wt.x,wt.y,-ft),_t===0&&Z.push(wt)}for(let L=0,qt=G;L<qt;L++){let wt=I[L];pt=dt[L];let Gt=[];for(let st=0,fe=wt.length;st<fe;st++){let w=z(wt[st],pt[st],kt);It(w.x,w.y,-ft),_t===0&&Gt.push(w)}_t===0&&it.push(Gt)}}Xt=Ts.triangulateShape(Z,it)}let se=Xt.length,Ot=m+_;for(let Z=0;Z<V;Z++){let it=d?z(R[Z],Et[Z],Ot):R[Z];M?(C.copy(T.normals[0]).multiplyScalar(it.x),b.copy(T.binormals[0]).multiplyScalar(it.y),y.copy(v[0]).add(C).add(b),It(y.x,y.y,y.z)):It(it.x,it.y,0)}for(let Z=1;Z<=h;Z++)for(let it=0;it<V;it++){let K=d?z(R[it],Et[it],Ot):R[it];M?(C.copy(T.normals[Z]).multiplyScalar(K.x),b.copy(T.binormals[Z]).multiplyScalar(K.y),y.copy(v[Z]).add(C).add(b),It(y.x,y.y,y.z)):It(K.x,K.y,u/h*Z)}for(let Z=p-1;Z>=0;Z--){let it=Z/p,K=f*Math.cos(it*Math.PI/2),_t=m*Math.sin(it*Math.PI/2)+_;for(let ft=0,kt=N.length;ft<kt;ft++){let L=z(N[ft],tt[ft],_t);It(L.x,L.y,u+K)}for(let ft=0,kt=I.length;ft<kt;ft++){let L=I[ft];pt=dt[ft];for(let qt=0,wt=L.length;qt<wt;qt++){let Gt=z(L[qt],pt[qt],_t);M?It(Gt.x,Gt.y+v[h-1].y,v[h-1].x+K):It(Gt.x,Gt.y,u+K)}}}$(),gt();function $(){let Z=s.length/3;if(d){let it=0,K=V*it;for(let _t=0;_t<se;_t++){let ft=Xt[_t];Bt(ft[2]+K,ft[1]+K,ft[0]+K)}it=h+p*2,K=V*it;for(let _t=0;_t<se;_t++){let ft=Xt[_t];Bt(ft[0]+K,ft[1]+K,ft[2]+K)}}else{for(let it=0;it<se;it++){let K=Xt[it];Bt(K[2],K[1],K[0])}for(let it=0;it<se;it++){let K=Xt[it];Bt(K[0]+V*h,K[1]+V*h,K[2]+V*h)}}n.addGroup(Z,s.length/3-Z,0)}function gt(){let Z=s.length/3,it=0;at(N,it),it+=N.length;for(let K=0,_t=I.length;K<_t;K++){let ft=I[K];at(ft,it),it+=ft.length}n.addGroup(Z,s.length/3-Z,1)}function at(Z,it){let K=Z.length;for(;--K>=0;){let _t=K,ft=K-1;ft<0&&(ft=Z.length-1);for(let kt=0,L=h+p*2;kt<L;kt++){let qt=V*kt,wt=V*(kt+1),Gt=it+_t+qt,st=it+ft+qt,fe=it+ft+wt,w=it+_t+wt;Nt(Gt,st,fe,w)}}}function It(Z,it,K){c.push(Z),c.push(it),c.push(K)}function Bt(Z,it,K){ce(Z),ce(it),ce(K);let _t=s.length/3,ft=x.generateTopUV(n,s,_t-3,_t-2,_t-1);Vt(ft[0]),Vt(ft[1]),Vt(ft[2])}function Nt(Z,it,K,_t){ce(Z),ce(it),ce(_t),ce(it),ce(K),ce(_t);let ft=s.length/3,kt=x.generateSideWallUV(n,s,ft-6,ft-3,ft-2,ft-1);Vt(kt[0]),Vt(kt[1]),Vt(kt[3]),Vt(kt[1]),Vt(kt[2]),Vt(kt[3])}function ce(Z){s.push(c[Z*3+0]),s.push(c[Z*3+1]),s.push(c[Z*3+2])}function Vt(Z){r.push(Z.x),r.push(Z.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return P0(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Eh[s.type]().fromJSON(s)),new i(n,t.options)}},I0={generateTopUV:function(i,t,e,n,s){let r=t[e*3],a=t[e*3+1],o=t[n*3],c=t[n*3+1],l=t[s*3],h=t[s*3+1];return[new nt(r,a),new nt(o,c),new nt(l,h)]},generateSideWallUV:function(i,t,e,n,s,r){let a=t[e*3],o=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[s*3],f=t[s*3+1],m=t[s*3+2],_=t[r*3],p=t[r*3+1],g=t[r*3+2];return Math.abs(o-h)<Math.abs(a-l)?[new nt(a,1-c),new nt(l,1-u),new nt(d,1-m),new nt(_,1-g)]:[new nt(o,1-c),new nt(h,1-u),new nt(f,1-m),new nt(p,1-g)]}};function P0(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var $i=class i extends Yo{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var pn=class i extends Se{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,u=t/o,d=e/c,f=[],m=[],_=[],p=[];for(let g=0;g<h;g++){let x=g*d-a;for(let v=0;v<l;v++){let M=v*u-r;m.push(M,-x,0),_.push(0,0,1),p.push(v/o),p.push(1-g/c)}}for(let g=0;g<c;g++)for(let x=0;x<o;x++){let v=x+l*g,M=x+l*(g+1),T=x+1+l*(g+1),b=x+1+l*g;f.push(v,M,b),f.push(M,T,b)}this.setIndex(f),this.setAttribute("position",new Wt(m,3)),this.setAttribute("normal",new Wt(_,3)),this.setAttribute("uv",new Wt(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},ma=class i extends Se{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],c=[],l=[],h=[],u=t,d=(e-t)/s,f=new P,m=new nt;for(let _=0;_<=s;_++){for(let p=0;p<=n;p++){let g=r+p/n*a;f.x=u*Math.cos(g),f.y=u*Math.sin(g),c.push(f.x,f.y,f.z),l.push(0,0,1),m.x=(f.x/e+1)/2,m.y=(f.y/e+1)/2,h.push(m.x,m.y)}u+=d}for(let _=0;_<s;_++){let p=_*(n+1);for(let g=0;g<n;g++){let x=g+p,v=x,M=x+n+1,T=x+n+2,b=x+1;o.push(v,M,b),o.push(M,T,b)}}this.setIndex(o),this.setAttribute("position",new Wt(c,3)),this.setAttribute("normal",new Wt(l,3)),this.setAttribute("uv",new Wt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Ci=class i extends Se{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],u=new P,d=new P,f=[],m=[],_=[],p=[];for(let g=0;g<=n;g++){let x=[],v=g/n,M=0;g===0&&a===0?M=.5/e:g===n&&c===Math.PI&&(M=-.5/e);for(let T=0;T<=e;T++){let b=T/e;u.x=-t*Math.cos(s+b*r)*Math.sin(a+v*o),u.y=t*Math.cos(a+v*o),u.z=t*Math.sin(s+b*r)*Math.sin(a+v*o),m.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),p.push(b+M,1-v),x.push(l++)}h.push(x)}for(let g=0;g<n;g++)for(let x=0;x<e;x++){let v=h[g][x+1],M=h[g][x],T=h[g+1][x],b=h[g+1][x+1];(g!==0||a>0)&&f.push(v,M,b),(g!==n-1||c<Math.PI)&&f.push(M,T,b)}this.setIndex(f),this.setAttribute("position",new Wt(m,3)),this.setAttribute("normal",new Wt(_,3)),this.setAttribute("uv",new Wt(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Zi=class i extends Se{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],u=[],d=new P,f=new P,m=new P;for(let _=0;_<=n;_++){let p=a+_/n*o;for(let g=0;g<=s;g++){let x=g/s*r;f.x=(t+e*Math.cos(p))*Math.cos(x),f.y=(t+e*Math.cos(p))*Math.sin(x),f.z=e*Math.sin(p),l.push(f.x,f.y,f.z),d.x=t*Math.cos(x),d.y=t*Math.sin(x),m.subVectors(f,d).normalize(),h.push(m.x,m.y,m.z),u.push(g/s),u.push(_/n)}}for(let _=1;_<=n;_++)for(let p=1;p<=s;p++){let g=(s+1)*_+p-1,x=(s+1)*(_-1)+p-1,v=(s+1)*(_-1)+p,M=(s+1)*_+p;c.push(g,x,M),c.push(x,v,M)}this.setIndex(c),this.setAttribute("position",new Wt(l,3)),this.setAttribute("normal",new Wt(h,3)),this.setAttribute("uv",new Wt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};function Is(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Ld(s))s.isRenderTargetTexture?(Ut("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Ld(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function rn(i){let t={};for(let e=0;e<i.length;e++){let n=Is(i[e]);for(let s in n)t[s]=n[s]}return t}function Ld(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function L0(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function tu(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ie.workingColorSpace}var Sf={clone:Is,merge:rn},D0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,U0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ve=class extends Ei{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=D0,this.fragmentShader=U0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Is(t.uniforms),this.uniformsGroups=L0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},ec=class extends ve{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ji=class extends Ei{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Mt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Mt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fa,this.normalScale=new nt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var ga=class extends Ei{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Mt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Mt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fa,this.normalScale=new nt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var nc=class extends Ei{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=af,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ic=class extends Ei{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ao(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}var Ki=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},sc=class extends Ki{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:bh,endingEnd:bh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Sh:r=t,o=2*e-n;break;case Th:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Sh:a=t,c=2*n-e;break;case Th:a=1,c=n+s[1]-s[0];break;default:a=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-e)/(s-e),_=m*m,p=_*m,g=-d*p+2*d*_-d*m,x=(1+d)*p+(-1.5-2*d)*_+(-.5+d)*m+1,v=(-1-f)*p+(1.5+f)*_+.5*m,M=f*p-f*_;for(let T=0;T!==o;++T)r[T]=g*a[h+T]+x*a[l+T]+v*a[c+T]+M*a[u+T];return r}},rc=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[l+d]*u+a[c+d]*h;return r}},ac=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},oc=class extends Ki{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this.settings||this.DefaultSettings_,u=h.inTangents,d=h.outTangents;if(!u||!d){let _=(n-e)/(s-e),p=1-_;for(let g=0;g!==o;++g)r[g]=a[l+g]*p+a[c+g]*_;return r}let f=o*2,m=t-1;for(let _=0;_!==o;++_){let p=a[l+_],g=a[c+_],x=m*f+_*2,v=d[x],M=d[x+1],T=t*f+_*2,b=u[T],C=u[T+1],y=(n-e)/(s-e),E,R,I,D,B;for(let G=0;G<8;G++){E=y*y,R=E*y,I=1-y,D=I*I,B=D*I;let z=B*e+3*D*y*v+3*I*E*b+R*s-n;if(Math.abs(z)<1e-10)break;let V=3*D*(v-e)+6*I*y*(b-v)+3*E*(s-b);if(Math.abs(V)<1e-10)break;y=y-z/V,y=Math.max(0,Math.min(1,y))}r[_]=B*p+3*D*y*M+3*I*E*C+R*g}return r}},An=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ao(e,this.TimeBufferType),this.values=Ao(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ao(t.times,Array),values:Ao(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ac(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new rc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new sc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new oc(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.settings=this.settings),e}setInterpolation(t){let e;switch(t){case Yr:e=this.InterpolantFactoryMethodDiscrete;break;case Vo:e=this.InterpolantFactoryMethodLinear;break;case Co:e=this.InterpolantFactoryMethodSmooth;break;case Mh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ut("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Yr;case this.InterpolantFactoryMethodLinear:return Vo;case this.InterpolantFactoryMethodSmooth:return Co;case this.InterpolantFactoryMethodBezier:return Mh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Ft("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ft("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Ft("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){Ft("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(s!==void 0&&Am(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Ft("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Co,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=t[o],h=t[o+1];if(l!==h&&(o!==1||l!==t[0]))if(s)c=!0;else{let u=o*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let _=e[u+m];if(_!==e[d+m]||_!==e[f+m]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)e[c+l]=e[o+l];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};An.prototype.ValueTypeName="";An.prototype.TimeBufferType=Float32Array;An.prototype.ValueBufferType=Float32Array;An.prototype.DefaultInterpolation=Vo;var Qi=class extends An{constructor(t,e,n){super(t,e,n)}};Qi.prototype.ValueTypeName="bool";Qi.prototype.ValueBufferType=Array;Qi.prototype.DefaultInterpolation=Yr;Qi.prototype.InterpolantFactoryMethodLinear=void 0;Qi.prototype.InterpolantFactoryMethodSmooth=void 0;var cc=class extends An{constructor(t,e,n,s){super(t,e,n,s)}};cc.prototype.ValueTypeName="color";var lc=class extends An{constructor(t,e,n,s){super(t,e,n,s)}};lc.prototype.ValueTypeName="number";var hc=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-e)/(s-e),l=t*o;for(let h=l+o;l!==h;l+=4)We.slerpFlat(r,0,a,l-o,a,l,c);return r}},xa=class extends An{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new hc(this.times,this.values,this.getValueSize(),t)}};xa.prototype.ValueTypeName="quaternion";xa.prototype.InterpolantFactoryMethodSmooth=void 0;var ts=class extends An{constructor(t,e,n){super(t,e,n)}};ts.prototype.ValueTypeName="string";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=Yr;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var uc=class extends An{constructor(t,e,n,s){super(t,e,n,s)}};uc.prototype.ValueTypeName="vector";var Ro={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(Dd(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!Dd(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Dd(i){try{let t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var dc=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let f=l[u],m=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Tf=new dc,ur=class{constructor(t){this.manager=t!==void 0?t:Tf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};ur.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ks=new WeakMap,dr=class extends ur{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=Ro.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let u=Ks.get(a);u===void 0&&(u=[],Ks.set(a,u)),u.push({onLoad:e,onError:s})}return a}let o=ir("img");function c(){h(),e&&e(this);let u=Ks.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}Ks.delete(this),r.manager.itemEnd(t)}function l(u){h(),s&&s(u),Ro.remove(`image:${t}`);let d=Ks.get(this)||[];for(let f=0;f<d.length;f++){let m=d[f];m.onError&&m.onError(u)}Ks.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Ro.add(`image:${t}`,o),r.manager.itemStart(t),o.src=t,o}};var _a=class extends ur{constructor(t){super(t)}load(t,e,n,s){let r=new tn,a=new dr(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}},va=class extends en{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Mt(t),this.intensity=e}dispose(){this.dispatchEvent({type:"dispose"})}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},ya=class extends va{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(en.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Mt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},yh=new zt,Ud=new P,Nd=new P,Ih=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new nt(512,512),this.mapType=sn,this.map=null,this.mapPass=null,this.matrix=new zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Un,this._frameExtents=new nt(1,1),this._viewportCount=1,this._viewports=[new ae(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;Ud.setFromMatrixPosition(t.matrixWorld),e.position.copy(Ud),Nd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Nd),e.updateMatrixWorld(),yh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(yh,e.coordinateSystem,e.reversedDepth),e.coordinateSystem===nr||e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(yh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Eo=new P,wo=new We,Qn=new P,Ma=class extends en{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new zt,this.projectionMatrix=new zt,this.projectionMatrixInverse=new zt,this.coordinateSystem=Hn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Eo,wo,Qn),Qn.x===1&&Qn.y===1&&Qn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Eo,wo,Qn.set(1,1,1)).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorld.decompose(Eo,wo,Qn),Qn.x===1&&Qn.y===1&&Qn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Eo,wo,Qn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Wi=new P,Fd=new nt,Od=new nt,Ye=class extends Ma{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=rr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Wr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return rr*2*Math.atan(Math.tan(Wr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Wi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Wi.x,Wi.y).multiplyScalar(-t/Wi.z),Wi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Wi.x,Wi.y).multiplyScalar(-t/Wi.z)}getViewSize(t,e){return this.getViewBounds(t,Fd,Od),e.subVectors(Od,Fd)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Wr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var hn=class extends Ma{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ph=class extends Ih{constructor(){super(new hn(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ba=class extends va{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(en.DEFAULT_UP),this.updateMatrix(),this.target=new en,this.shadow=new Ph}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Cs=class extends Se{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Qs=-90,tr=1,fc=class extends en{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ye(Qs,tr,t,e);s.layers=this.layers,this.add(s);let r=new Ye(Qs,tr,t,e);r.layers=this.layers,this.add(r);let a=new Ye(Qs,tr,t,e);a.layers=this.layers,this.add(a);let o=new Ye(Qs,tr,t,e);o.layers=this.layers,this.add(o);let c=new Ye(Qs,tr,t,e);c.layers=this.layers,this.add(c);let l=new Ye(Qs,tr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,c]=e;for(let l of e)this.remove(l);if(t===Hn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===nr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let p=!1;t.isWebGLRenderer===!0?p=t.state.buffers.depth.getReversed():p=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},pc=class extends Ye{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var eu="\\[\\]\\.:\\/",N0=new RegExp("["+eu+"]","g"),nu="[^"+eu+"]",F0="[^"+eu.replace("\\.","")+"]",O0=/((?:WC+[\/:])*)/.source.replace("WC",nu),B0=/(WCOD+)?/.source.replace("WCOD",F0),z0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",nu),V0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",nu),k0=new RegExp("^"+O0+B0+z0+V0+"$"),G0=["material","materials","bones","map"],Lh=class{constructor(t,e,n){let s=n||we.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},we=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(N0,"")}static parseTrackName(t){let e=k0.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);G0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=n(o.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ut("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){Ft("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ft("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ft("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ft("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ft("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Ft("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){Ft("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let a=t[s];if(a===void 0){let l=e.nodeName;Ft("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Ft("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ft("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};we.Composite=Lh;we.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};we.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};we.prototype.GetterByBindingType=[we.prototype._getValue_direct,we.prototype._getValue_array,we.prototype._getValue_arrayElement,we.prototype._getValue_toArray];we.prototype.SetterByBindingTypeAndVersioning=[[we.prototype._setValue_direct,we.prototype._setValue_direct_setNeedsUpdate,we.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[we.prototype._setValue_array,we.prototype._setValue_array_setNeedsUpdate,we.prototype._setValue_array_setMatrixWorldNeedsUpdate],[we.prototype._setValue_arrayElement,we.prototype._setValue_arrayElement_setNeedsUpdate,we.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[we.prototype._setValue_fromArray,we.prototype._setValue_fromArray_setNeedsUpdate,we.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var tb=new Float32Array(1);var Dh=class i{static{i.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function iu(i,t,e,n){let s=H0(n);switch(e){case Zh:return i*t;case Ri:return i*t/s.components*s.byteLength;case gr:return i*t/s.components*s.byteLength;case is:return i*t*2/s.components*s.byteLength;case bc:return i*t*2/s.components*s.byteLength;case Ra:return i*t*3/s.components*s.byteLength;case mn:return i*t*4/s.components*s.byteLength;case Sc:return i*t*4/s.components*s.byteLength;case Ia:case Pa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case La:case Da:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ac:case wc:return Math.max(i,16)*Math.max(t,8)/4;case Tc:case Ec:return Math.max(i,8)*Math.max(t,8)/2;case Cc:case Rc:case Pc:case Lc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ic:case Ua:case Dc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Uc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Nc:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Fc:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Oc:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Bc:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case zc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Vc:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case kc:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Gc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Hc:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Wc:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Xc:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case qc:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case jc:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Yc:case $c:case Zc:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Jc:case Kc:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Na:case Qc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function H0(i){switch(i){case sn:case jh:return{byteLength:1,components:1};case pr:case Yh:case Ze:return{byteLength:2,components:1};case yc:case Mc:return{byteLength:2,components:4};case un:case vc:case wn:return{byteLength:4,components:1};case $h:case Ca:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"184"}}));typeof window<"u"&&(window.__THREE__?Ut("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="184");function jf(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function X0(i){let t=new WeakMap;function e(o,c){let l=o.array,h=o.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),o.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,o),u.length===0)i.bufferSubData(l,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){let m=u[d],_=u[f];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++d,u[d]=_)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){let _=u[f];i.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(i.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var q0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,j0=`#ifdef USE_ALPHAHASH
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
#endif`,Y0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Z0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,J0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,K0=`#ifdef USE_AOMAP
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
#endif`,Q0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,tg=`#ifdef USE_BATCHING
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
#endif`,eg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ng=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ig=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,sg=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,rg=`#ifdef USE_IRIDESCENCE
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
#endif`,ag=`#ifdef USE_BUMPMAP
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
#endif`,og=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,cg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,lg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,hg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ug=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,dg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,fg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,pg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,mg=`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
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
} // validated`,gg=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,xg=`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,_g=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,vg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,yg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Mg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,bg="gl_FragColor = linearToOutputTexel( gl_FragColor );",Sg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Tg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#endif`,Ag=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Eg=`#ifdef USE_ENVMAP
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
#endif`,wg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Cg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Rg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ig=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Pg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Lg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Dg=`#ifdef USE_GRADIENTMAP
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
}`,Ug=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ng=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Fg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Og=`uniform bool receiveShadow;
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
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#include <lightprobes_pars_fragment>`,Bg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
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
#endif`,zg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Vg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,kg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Gg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Hg=`PhysicalMaterial material;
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
#endif`,Wg=`uniform sampler2D dfgLUT;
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
}`,Xg=`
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
		vec3 probeWorldNormal = inverseTransformDirection( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,qg=`#if defined( RE_IndirectDiffuse )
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
#endif`,jg=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Yg=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,$g=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Zg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Kg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ex=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,nx=`#if defined( USE_POINTS_UV )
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
#endif`,ix=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ax=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ox=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,cx=`#ifdef USE_MORPHTARGETS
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
#endif`,lx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ux=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,dx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,px=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,mx=`#ifdef USE_NORMALMAP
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
#endif`,gx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,_x=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,vx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Mx=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,bx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Sx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Tx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ax=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ex=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Cx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Rx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ix=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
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
#endif`,Px=`float getShadowMask() {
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
}`,Lx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Dx=`#ifdef USE_SKINNING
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
#endif`,Ux=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Nx=`#ifdef USE_SKINNING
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
#endif`,Fx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ox=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Bx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zx=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Vx=`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,kx=`#ifdef USE_TRANSMISSION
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
#endif`,Gx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Hx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Wx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Xx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,qx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,jx=`uniform sampler2D t2D;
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
}`,Yx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$x=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Zx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kx=`#include <common>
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
}`,Qx=`#if DEPTH_PACKING == 3200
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
}`,t_=`#define DISTANCE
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
}`,e_=`#define DISTANCE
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
void main () {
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
}`,n_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,i_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s_=`uniform float scale;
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
}`,r_=`uniform vec3 diffuse;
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
}`,a_=`#include <common>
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
}`,o_=`uniform vec3 diffuse;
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
}`,c_=`#define LAMBERT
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
}`,l_=`#define LAMBERT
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
}`,h_=`#define MATCAP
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
}`,u_=`#define MATCAP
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
}`,d_=`#define NORMAL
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
}`,f_=`#define NORMAL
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
}`,p_=`#define PHONG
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
}`,m_=`#define PHONG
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
}`,g_=`#define STANDARD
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
}`,x_=`#define STANDARD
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
}`,__=`#define TOON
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
}`,v_=`#define TOON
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
}`,y_=`uniform float size;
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
}`,M_=`uniform vec3 diffuse;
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
}`,b_=`#include <common>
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
}`,S_=`uniform vec3 color;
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
}`,T_=`uniform float rotation;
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
}`,A_=`uniform vec3 diffuse;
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
}`,Qt={alphahash_fragment:q0,alphahash_pars_fragment:j0,alphamap_fragment:Y0,alphamap_pars_fragment:$0,alphatest_fragment:Z0,alphatest_pars_fragment:J0,aomap_fragment:K0,aomap_pars_fragment:Q0,batching_pars_vertex:tg,batching_vertex:eg,begin_vertex:ng,beginnormal_vertex:ig,bsdfs:sg,iridescence_fragment:rg,bumpmap_pars_fragment:ag,clipping_planes_fragment:og,clipping_planes_pars_fragment:cg,clipping_planes_pars_vertex:lg,clipping_planes_vertex:hg,color_fragment:ug,color_pars_fragment:dg,color_pars_vertex:fg,color_vertex:pg,common:mg,cube_uv_reflection_fragment:gg,defaultnormal_vertex:xg,displacementmap_pars_vertex:_g,displacementmap_vertex:vg,emissivemap_fragment:yg,emissivemap_pars_fragment:Mg,colorspace_fragment:bg,colorspace_pars_fragment:Sg,envmap_fragment:Tg,envmap_common_pars_fragment:Ag,envmap_pars_fragment:Eg,envmap_pars_vertex:wg,envmap_physical_pars_fragment:Bg,envmap_vertex:Cg,fog_vertex:Rg,fog_pars_vertex:Ig,fog_fragment:Pg,fog_pars_fragment:Lg,gradientmap_pars_fragment:Dg,lightmap_pars_fragment:Ug,lights_lambert_fragment:Ng,lights_lambert_pars_fragment:Fg,lights_pars_begin:Og,lights_toon_fragment:zg,lights_toon_pars_fragment:Vg,lights_phong_fragment:kg,lights_phong_pars_fragment:Gg,lights_physical_fragment:Hg,lights_physical_pars_fragment:Wg,lights_fragment_begin:Xg,lights_fragment_maps:qg,lights_fragment_end:jg,lightprobes_pars_fragment:Yg,logdepthbuf_fragment:$g,logdepthbuf_pars_fragment:Zg,logdepthbuf_pars_vertex:Jg,logdepthbuf_vertex:Kg,map_fragment:Qg,map_pars_fragment:tx,map_particle_fragment:ex,map_particle_pars_fragment:nx,metalnessmap_fragment:ix,metalnessmap_pars_fragment:sx,morphinstance_vertex:rx,morphcolor_vertex:ax,morphnormal_vertex:ox,morphtarget_pars_vertex:cx,morphtarget_vertex:lx,normal_fragment_begin:hx,normal_fragment_maps:ux,normal_pars_fragment:dx,normal_pars_vertex:fx,normal_vertex:px,normalmap_pars_fragment:mx,clearcoat_normal_fragment_begin:gx,clearcoat_normal_fragment_maps:xx,clearcoat_pars_fragment:_x,iridescence_pars_fragment:vx,opaque_fragment:yx,packing:Mx,premultiplied_alpha_fragment:bx,project_vertex:Sx,dithering_fragment:Tx,dithering_pars_fragment:Ax,roughnessmap_fragment:Ex,roughnessmap_pars_fragment:wx,shadowmap_pars_fragment:Cx,shadowmap_pars_vertex:Rx,shadowmap_vertex:Ix,shadowmask_pars_fragment:Px,skinbase_vertex:Lx,skinning_pars_vertex:Dx,skinning_vertex:Ux,skinnormal_vertex:Nx,specularmap_fragment:Fx,specularmap_pars_fragment:Ox,tonemapping_fragment:Bx,tonemapping_pars_fragment:zx,transmission_fragment:Vx,transmission_pars_fragment:kx,uv_pars_fragment:Gx,uv_pars_vertex:Hx,uv_vertex:Wx,worldpos_vertex:Xx,background_vert:qx,background_frag:jx,backgroundCube_vert:Yx,backgroundCube_frag:$x,cube_vert:Zx,cube_frag:Jx,depth_vert:Kx,depth_frag:Qx,distance_vert:t_,distance_frag:e_,equirect_vert:n_,equirect_frag:i_,linedashed_vert:s_,linedashed_frag:r_,meshbasic_vert:a_,meshbasic_frag:o_,meshlambert_vert:c_,meshlambert_frag:l_,meshmatcap_vert:h_,meshmatcap_frag:u_,meshnormal_vert:d_,meshnormal_frag:f_,meshphong_vert:p_,meshphong_frag:m_,meshphysical_vert:g_,meshphysical_frag:x_,meshtoon_vert:__,meshtoon_frag:v_,points_vert:y_,points_frag:M_,shadow_vert:b_,shadow_frag:S_,sprite_vert:T_,sprite_frag:A_},mt={common:{diffuse:{value:new Mt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ht}},envmap:{envMap:{value:null},envMapRotation:{value:new Ht},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ht}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ht}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ht},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ht},normalScale:{value:new nt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ht},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ht}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ht}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ht}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Mt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new P},probesMax:{value:new P},probesResolution:{value:new P}},points:{diffuse:{value:new Mt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0},uvTransform:{value:new Ht}},sprite:{diffuse:{value:new Mt(16777215)},opacity:{value:1},center:{value:new nt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}}},oi={basic:{uniforms:rn([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.fog]),vertexShader:Qt.meshbasic_vert,fragmentShader:Qt.meshbasic_frag},lambert:{uniforms:rn([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,mt.lights,{emissive:{value:new Mt(0)},envMapIntensity:{value:1}}]),vertexShader:Qt.meshlambert_vert,fragmentShader:Qt.meshlambert_frag},phong:{uniforms:rn([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,mt.lights,{emissive:{value:new Mt(0)},specular:{value:new Mt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphong_vert,fragmentShader:Qt.meshphong_frag},standard:{uniforms:rn([mt.common,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.roughnessmap,mt.metalnessmap,mt.fog,mt.lights,{emissive:{value:new Mt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag},toon:{uniforms:rn([mt.common,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.gradientmap,mt.fog,mt.lights,{emissive:{value:new Mt(0)}}]),vertexShader:Qt.meshtoon_vert,fragmentShader:Qt.meshtoon_frag},matcap:{uniforms:rn([mt.common,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,{matcap:{value:null}}]),vertexShader:Qt.meshmatcap_vert,fragmentShader:Qt.meshmatcap_frag},points:{uniforms:rn([mt.points,mt.fog]),vertexShader:Qt.points_vert,fragmentShader:Qt.points_frag},dashed:{uniforms:rn([mt.common,mt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qt.linedashed_vert,fragmentShader:Qt.linedashed_frag},depth:{uniforms:rn([mt.common,mt.displacementmap]),vertexShader:Qt.depth_vert,fragmentShader:Qt.depth_frag},normal:{uniforms:rn([mt.common,mt.bumpmap,mt.normalmap,mt.displacementmap,{opacity:{value:1}}]),vertexShader:Qt.meshnormal_vert,fragmentShader:Qt.meshnormal_frag},sprite:{uniforms:rn([mt.sprite,mt.fog]),vertexShader:Qt.sprite_vert,fragmentShader:Qt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ht},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qt.background_vert,fragmentShader:Qt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ht}},vertexShader:Qt.backgroundCube_vert,fragmentShader:Qt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qt.cube_vert,fragmentShader:Qt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qt.equirect_vert,fragmentShader:Qt.equirect_frag},distance:{uniforms:rn([mt.common,mt.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qt.distance_vert,fragmentShader:Qt.distance_frag},shadow:{uniforms:rn([mt.lights,mt.fog,{color:{value:new Mt(0)},opacity:{value:1}}]),vertexShader:Qt.shadow_vert,fragmentShader:Qt.shadow_frag}};oi.physical={uniforms:rn([oi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ht},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ht},clearcoatNormalScale:{value:new nt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ht},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ht},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ht},sheen:{value:0},sheenColor:{value:new Mt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ht},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ht},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ht},transmissionSamplerSize:{value:new nt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ht},attenuationDistance:{value:0},attenuationColor:{value:new Mt(0)},specularColor:{value:new Mt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ht},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ht},anisotropyVector:{value:new nt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ht}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag};var nl={r:0,b:0,g:0},E_=new zt,Yf=new Ht;Yf.set(-1,0,0,0,1,0,0,0,1);function w_(i,t,e,n,s,r){let a=new Mt(0),o=s===!0?0:1,c,l,h=null,u=0,d=null;function f(x){let v=x.isScene===!0?x.background:null;if(v&&v.isTexture){let M=x.backgroundBlurriness>0;v=t.get(v,M)}return v}function m(x){let v=!1,M=f(x);M===null?p(a,o):M&&M.isColor&&(p(M,1),v=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?e.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||v)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function _(x,v){let M=f(v);M&&(M.isCubeTexture||M.mapping===Ea)?(l===void 0&&(l=new Yt(new Nn(1,1,1),new ve({name:"BackgroundCubeMaterial",uniforms:Is(oi.backgroundCube.uniforms),vertexShader:oi.backgroundCube.vertexShader,fragmentShader:oi.backgroundCube.fragmentShader,side:Ve,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(T,b,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=M,l.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(E_.makeRotationFromEuler(v.backgroundRotation)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Yf),l.material.toneMapped=ie.getTransfer(M.colorSpace)!==pe,(h!==M||u!==M.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=M,u=M.version,d=i.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new Yt(new pn(2,2),new ve({name:"BackgroundMaterial",uniforms:Is(oi.background.uniforms),vertexShader:oi.background.vertexShader,fragmentShader:oi.background.fragmentShader,side:Ti,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=ie.getTransfer(M.colorSpace)!==pe,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||u!==M.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=M,u=M.version,d=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function p(x,v){x.getRGB(nl,tu(i)),e.buffers.color.setClear(nl.r,nl.g,nl.b,v,r)}function g(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(x,v=1){a.set(x),o=v,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(x){o=x,p(a,o)},render:m,addToRenderList:_,dispose:g}}function C_(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(I,D,B,G,N){let z=!1,V=u(I,G,B,D);r!==V&&(r=V,l(r.object)),z=f(I,G,B,N),z&&m(I,G,B,N),N!==null&&t.update(N,i.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,M(I,D,B,G),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function c(){return i.createVertexArray()}function l(I){return i.bindVertexArray(I)}function h(I){return i.deleteVertexArray(I)}function u(I,D,B,G){let N=G.wireframe===!0,z=n[D.id];z===void 0&&(z={},n[D.id]=z);let V=I.isInstancedMesh===!0?I.id:0,J=z[V];J===void 0&&(J={},z[V]=J);let tt=J[B.id];tt===void 0&&(tt={},J[B.id]=tt);let dt=tt[N];return dt===void 0&&(dt=d(c()),tt[N]=dt),dt}function d(I){let D=[],B=[],G=[];for(let N=0;N<e;N++)D[N]=0,B[N]=0,G[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:B,attributeDivisors:G,object:I,attributes:{},index:null}}function f(I,D,B,G){let N=r.attributes,z=D.attributes,V=0,J=B.getAttributes();for(let tt in J)if(J[tt].location>=0){let pt=N[tt],Et=z[tt];if(Et===void 0&&(tt==="instanceMatrix"&&I.instanceMatrix&&(Et=I.instanceMatrix),tt==="instanceColor"&&I.instanceColor&&(Et=I.instanceColor)),pt===void 0||pt.attribute!==Et||Et&&pt.data!==Et.data)return!0;V++}return r.attributesNum!==V||r.index!==G}function m(I,D,B,G){let N={},z=D.attributes,V=0,J=B.getAttributes();for(let tt in J)if(J[tt].location>=0){let pt=z[tt];pt===void 0&&(tt==="instanceMatrix"&&I.instanceMatrix&&(pt=I.instanceMatrix),tt==="instanceColor"&&I.instanceColor&&(pt=I.instanceColor));let Et={};Et.attribute=pt,pt&&pt.data&&(Et.data=pt.data),N[tt]=Et,V++}r.attributes=N,r.attributesNum=V,r.index=G}function _(){let I=r.newAttributes;for(let D=0,B=I.length;D<B;D++)I[D]=0}function p(I){g(I,0)}function g(I,D){let B=r.newAttributes,G=r.enabledAttributes,N=r.attributeDivisors;B[I]=1,G[I]===0&&(i.enableVertexAttribArray(I),G[I]=1),N[I]!==D&&(i.vertexAttribDivisor(I,D),N[I]=D)}function x(){let I=r.newAttributes,D=r.enabledAttributes;for(let B=0,G=D.length;B<G;B++)D[B]!==I[B]&&(i.disableVertexAttribArray(B),D[B]=0)}function v(I,D,B,G,N,z,V){V===!0?i.vertexAttribIPointer(I,D,B,N,z):i.vertexAttribPointer(I,D,B,G,N,z)}function M(I,D,B,G){_();let N=G.attributes,z=B.getAttributes(),V=D.defaultAttributeValues;for(let J in z){let tt=z[J];if(tt.location>=0){let dt=N[J];if(dt===void 0&&(J==="instanceMatrix"&&I.instanceMatrix&&(dt=I.instanceMatrix),J==="instanceColor"&&I.instanceColor&&(dt=I.instanceColor)),dt!==void 0){let pt=dt.normalized,Et=dt.itemSize,Xt=t.get(dt);if(Xt===void 0)continue;let se=Xt.buffer,Ot=Xt.type,$=Xt.bytesPerElement,gt=Ot===i.INT||Ot===i.UNSIGNED_INT||dt.gpuType===vc;if(dt.isInterleavedBufferAttribute){let at=dt.data,It=at.stride,Bt=dt.offset;if(at.isInstancedInterleavedBuffer){for(let Nt=0;Nt<tt.locationSize;Nt++)g(tt.location+Nt,at.meshPerAttribute);I.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let Nt=0;Nt<tt.locationSize;Nt++)p(tt.location+Nt);i.bindBuffer(i.ARRAY_BUFFER,se);for(let Nt=0;Nt<tt.locationSize;Nt++)v(tt.location+Nt,Et/tt.locationSize,Ot,pt,It*$,(Bt+Et/tt.locationSize*Nt)*$,gt)}else{if(dt.isInstancedBufferAttribute){for(let at=0;at<tt.locationSize;at++)g(tt.location+at,dt.meshPerAttribute);I.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=dt.meshPerAttribute*dt.count)}else for(let at=0;at<tt.locationSize;at++)p(tt.location+at);i.bindBuffer(i.ARRAY_BUFFER,se);for(let at=0;at<tt.locationSize;at++)v(tt.location+at,Et/tt.locationSize,Ot,pt,Et*$,Et/tt.locationSize*at*$,gt)}}else if(V!==void 0){let pt=V[J];if(pt!==void 0)switch(pt.length){case 2:i.vertexAttrib2fv(tt.location,pt);break;case 3:i.vertexAttrib3fv(tt.location,pt);break;case 4:i.vertexAttrib4fv(tt.location,pt);break;default:i.vertexAttrib1fv(tt.location,pt)}}}}x()}function T(){E();for(let I in n){let D=n[I];for(let B in D){let G=D[B];for(let N in G){let z=G[N];for(let V in z)h(z[V].object),delete z[V];delete G[N]}}delete n[I]}}function b(I){if(n[I.id]===void 0)return;let D=n[I.id];for(let B in D){let G=D[B];for(let N in G){let z=G[N];for(let V in z)h(z[V].object),delete z[V];delete G[N]}}delete n[I.id]}function C(I){for(let D in n){let B=n[D];for(let G in B){let N=B[G];if(N[I.id]===void 0)continue;let z=N[I.id];for(let V in z)h(z[V].object),delete z[V];delete N[I.id]}}}function y(I){for(let D in n){let B=n[D],G=I.isInstancedMesh===!0?I.id:0,N=B[G];if(N!==void 0){for(let z in N){let V=N[z];for(let J in V)h(V[J].object),delete V[J];delete N[z]}delete B[G],Object.keys(B).length===0&&delete n[D]}}}function E(){R(),a=!0,r!==s&&(r=s,l(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:E,resetDefaultState:R,dispose:T,releaseStatesOfGeometry:b,releaseStatesOfObject:y,releaseStatesOfProgram:C,initAttributes:_,enableAttribute:p,disableUnusedAttributes:x}}function R_(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function a(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),e.update(l,n,h))}function o(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let d=0;for(let f=0;f<h;f++)d+=l[f];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function I_(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let C=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(C){return!(C!==mn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){let y=C===Ze&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==sn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==wn&&!y)}function c(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(Ut("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&d===!1&&Ut("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:x,maxVaryings:v,maxFragmentUniforms:M,maxSamples:T,samples:b}}function P_(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Dn,o=new Ht,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,_=u.clipIntersection,p=u.clipShadows,g=i.get(u);if(!s||m===null||m.length===0||r&&!p)r?h(null):l();else{let x=r?0:n,v=x*4,M=g.clippingState||null;c.value=M,M=h(m,d,v,f);for(let T=0;T!==v;++T)M[T]=e[T];g.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,m){let _=u!==null?u.length:0,p=null;if(_!==0){if(p=c.value,m!==!0||p===null){let g=f+_*4,x=d.matrixWorldInverse;o.getNormalMatrix(x),(p===null||p.length<g)&&(p=new Float32Array(g));for(let v=0,M=f;v!==_;++v,M+=4)a.copy(u[v]).applyMatrix4(x,o),a.normal.toArray(p,M),p[M+3]=a.constant}c.value=p,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,p}}var ss=4,Af=[.125,.215,.35,.446,.526,.582],Ps=20,L_=256,Oa=new hn,Ef=new Mt,su=null,ru=0,au=0,ou=!1,D_=new P,Mr=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=D_}=r;su=this._renderer.getRenderTarget(),ru=this._renderer.getActiveCubeFace(),au=this._renderer.getActiveMipmapLevel(),ou=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,s,c,o),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Rf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Cf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(su,ru,au),this._renderer.xr.enabled=ou,t.scissorTest=!1,vr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===es||t.mapping===Rs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),su=this._renderer.getRenderTarget(),ru=this._renderer.getActiveCubeFace(),au=this._renderer.getActiveMipmapLevel(),ou=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:re,minFilter:re,generateMipmaps:!1,type:Ze,format:mn,colorSpace:$r,depthBuffer:!1},s=wf(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=wf(t,e,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=U_(r)),this._blurMaterial=F_(r,t,e),this._ggxMaterial=N_(r,t,e)}return s}_compileMaterial(t){let e=new Yt(new Se,t);this._renderer.compile(e,Oa)}_sceneToCubeUV(t,e,n,s,r){let c=new Ye(90,1,e,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(Ef),u.toneMapping=qn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Yt(new Nn,new nn({name:"PMREM.Background",side:Ve,depthWrite:!1,depthTest:!1})));let _=this._backgroundBox,p=_.material,g=!1,x=t.background;x?x.isColor&&(p.color.copy(x),t.background=null,g=!0):(p.color.copy(Ef),g=!0);for(let v=0;v<6;v++){let M=v%3;M===0?(c.up.set(0,l[v],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[v],r.y,r.z)):M===1?(c.up.set(0,0,l[v]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[v],r.z)):(c.up.set(0,l[v],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[v]));let T=this._cubeSize;vr(s,M*T,v>2?T:0,T,T),u.setRenderTarget(s),g&&u.render(_,c),u.render(t,c)}u.toneMapping=f,u.autoClear=d,t.background=x}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===es||t.mapping===Rs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Rf()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Cf());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=t;let c=this._cubeSize;vr(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(a,Oa)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let c=a.uniforms,l=n/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),u=Math.sqrt(l*l-h*h),d=0+l*1.25,f=u*d,{_lodMax:m}=this,_=this._sizeLods[n],p=3*_*(n>m-ss?n-m+ss:0),g=4*(this._cubeSize-_);c.envMap.value=t.texture,c.roughness.value=f,c.mipInt.value=m-e,vr(r,p,g,3*_,2*_),s.setRenderTarget(r),s.render(o,Oa),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=m-n,vr(t,p,g,3*_,2*_),s.setRenderTarget(t),s.render(o,Oa)}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&Ft("blur direction must be either latitudinal or longitudinal!");let h=3,u=this._lodMeshes[s];u.material=l;let d=l.uniforms,f=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Ps-1),_=r/m,p=isFinite(r)?1+Math.floor(h*_):Ps;p>Ps&&Ut(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Ps}`);let g=[],x=0;for(let C=0;C<Ps;++C){let y=C/_,E=Math.exp(-y*y/2);g.push(E),C===0?x+=E:C<p&&(x+=2*E)}for(let C=0;C<g.length;C++)g[C]=g[C]/x;d.envMap.value=t.texture,d.samples.value=p,d.weights.value=g,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:v}=this;d.dTheta.value=m,d.mipInt.value=v-n;let M=this._sizeLods[s],T=3*M*(s>v-ss?s-v+ss:0),b=4*(this._cubeSize-M);vr(e,T,b,3*M,2*M),c.setRenderTarget(e),c.render(u,Oa)}};function U_(i){let t=[],e=[],n=[],s=i,r=i-ss+1+Af.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let c=1/o;a>i-ss?c=Af[a-i+ss-1]:a===0&&(c=0),e.push(c);let l=1/(o-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,m=6,_=3,p=2,g=1,x=new Float32Array(_*m*f),v=new Float32Array(p*m*f),M=new Float32Array(g*m*f);for(let b=0;b<f;b++){let C=b%3*2/3-1,y=b>2?0:-1,E=[C,y,0,C+2/3,y,0,C+2/3,y+1,0,C,y,0,C+2/3,y+1,0,C,y+1,0];x.set(E,_*m*b),v.set(d,p*m*b);let R=[b,b,b,b,b,b];M.set(R,g*m*b)}let T=new Se;T.setAttribute("position",new Ie(x,_)),T.setAttribute("uv",new Ie(v,p)),T.setAttribute("faceIndex",new Ie(M,g)),n.push(new Yt(T,null)),s>ss&&s--}return{lodMeshes:n,sizeLods:t,sigmas:e}}function wf(i,t,e){let n=new Ae(i,t,e);return n.texture.mapping=Ea,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function vr(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function N_(i,t,e){return new ve({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:L_,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:al(),fragmentShader:`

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
		`,blending:ri,depthTest:!1,depthWrite:!1})}function F_(i,t,e){let n=new Float32Array(Ps),s=new P(0,1,0);return new ve({name:"SphericalGaussianBlur",defines:{n:Ps,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:al(),fragmentShader:`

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
		`,blending:ri,depthTest:!1,depthWrite:!1})}function Cf(){return new ve({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:al(),fragmentShader:`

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
		`,blending:ri,depthTest:!1,depthWrite:!1})}function Rf(){return new ve({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:al(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ri,depthTest:!1,depthWrite:!1})}function al(){return`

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
	`}var sl=class extends Ae{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new sa(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Nn(5,5,5),r=new ve({name:"CubemapFromEquirect",uniforms:Is(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ve,blending:ri});r.uniforms.tEquirect.value=e;let a=new Yt(s,r),o=e.minFilter;return e.minFilter===En&&(e.minFilter=re),new fc(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}};function O_(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===gc||f===xc)if(t.has(d)){let m=t.get(d).texture;return o(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let _=new sl(m.height);return _.fromEquirectangularTexture(i,d),t.set(d,_),d.addEventListener("dispose",l),o(_.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture){let f=d.mapping,m=f===gc||f===xc,_=f===es||f===Rs;if(m||_){let p=e.get(d),g=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new Mr(i)),p=m?n.fromEquirectangular(d,p):n.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,e.set(d,p),p.texture;if(p!==void 0)return p.texture;{let x=d.image;return m&&x&&x.height>0||_&&x&&c(x)?(n===null&&(n=new Mr(i)),p=m?n.fromEquirectangular(d):n.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,e.set(d,p),d.addEventListener("dispose",h),p.texture):null}}}return d}function o(d,f){return f===gc?d.mapping=es:f===xc&&(d.mapping=Rs),d}function c(d){let f=0,m=6;for(let _=0;_<m;_++)d[_]!==void 0&&f++;return f===m}function l(d){let f=d.target;f.removeEventListener("dispose",l);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function B_(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Go("WebGLRenderer: "+n+" extension not supported."),s}}}function z_(i,t,e,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let m in d.attributes)t.remove(d.attributes[m]);d.removeEventListener("dispose",a),delete s[d.id];let f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,e.memory.geometries++),d}function c(u){let d=u.attributes;for(let f in d)t.update(d[f],i.ARRAY_BUFFER)}function l(u){let d=[],f=u.index,m=u.attributes.position,_=0;if(m===void 0)return;if(f!==null){let x=f.array;_=f.version;for(let v=0,M=x.length;v<M;v+=3){let T=x[v+0],b=x[v+1],C=x[v+2];d.push(T,b,b,C,C,T)}}else{let x=m.array;_=m.version;for(let v=0,M=x.length/3-1;v<M;v+=3){let T=v+0,b=v+1,C=v+2;d.push(T,b,b,C,C,T)}}let p=new(m.count>=65535?ea:ta)(d,1);p.version=_;let g=r.get(u);g&&t.remove(g),r.set(u,p)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return r.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function V_(i,t,e){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function c(u,d){i.drawElements(n,d,r,u*a),e.update(d,n,1)}function l(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,u*a,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let _=0;for(let p=0;p<f;p++)_+=d[p];e.update(_,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function k_(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:Ft("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function G_(i,t,e){let n=new WeakMap,s=new ae;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let E=function(){C.dispose(),n.delete(o),o.removeEventListener("dispose",E)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],v=0;f===!0&&(v=1),m===!0&&(v=2),_===!0&&(v=3);let M=o.attributes.position.count*v,T=1;M>t.maxTextureSize&&(T=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let b=new Float32Array(M*T*4*u),C=new ji(b,M,T,u);C.type=wn,C.needsUpdate=!0;let y=v*4;for(let R=0;R<u;R++){let I=p[R],D=g[R],B=x[R],G=M*T*4*R;for(let N=0;N<I.count;N++){let z=N*y;f===!0&&(s.fromBufferAttribute(I,N),b[G+z+0]=s.x,b[G+z+1]=s.y,b[G+z+2]=s.z,b[G+z+3]=0),m===!0&&(s.fromBufferAttribute(D,N),b[G+z+4]=s.x,b[G+z+5]=s.y,b[G+z+6]=s.z,b[G+z+7]=0),_===!0&&(s.fromBufferAttribute(B,N),b[G+z+8]=s.x,b[G+z+9]=s.y,b[G+z+10]=s.z,b[G+z+11]=B.itemSize===4?s.w:1)}}d={count:u,texture:C,size:new nt(M,T)},n.set(o,d),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let f=0;for(let _=0;_<l.length;_++)f+=l[_];let m=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function H_(i,t,e,n,s){let r=new WeakMap;function a(l){let h=s.render.frame,u=l.geometry,d=t.get(l,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let f=l.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var W_={[zh]:"LINEAR_TONE_MAPPING",[Vh]:"REINHARD_TONE_MAPPING",[kh]:"CINEON_TONE_MAPPING",[Gh]:"ACES_FILMIC_TONE_MAPPING",[Wh]:"AGX_TONE_MAPPING",[Xh]:"NEUTRAL_TONE_MAPPING",[Hh]:"CUSTOM_TONE_MAPPING"};function X_(i,t,e,n,s){let r=new Ae(t,e,{type:i,depthBuffer:n,stencilBuffer:s,depthTexture:n?new Sn(t,e):void 0}),a=new Ae(t,e,{type:Ze,depthBuffer:!1,stencilBuffer:!1}),o=new Se;o.setAttribute("position",new Wt([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new Wt([0,2,0,0,2,0],2));let c=new ec({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),l=new Yt(o,c),h=new hn(-1,1,1,-1,0,1),u=null,d=null,f=!1,m,_=null,p=[],g=!1;this.setSize=function(x,v){r.setSize(x,v),a.setSize(x,v);for(let M=0;M<p.length;M++){let T=p[M];T.setSize&&T.setSize(x,v)}},this.setEffects=function(x){p=x,g=p.length>0&&p[0].isRenderPass===!0;let v=r.width,M=r.height;for(let T=0;T<p.length;T++){let b=p[T];b.setSize&&b.setSize(v,M)}},this.begin=function(x,v){if(f||x.toneMapping===qn&&p.length===0)return!1;if(_=v,v!==null){let M=v.width,T=v.height;(r.width!==M||r.height!==T)&&this.setSize(M,T)}return g===!1&&x.setRenderTarget(r),m=x.toneMapping,x.toneMapping=qn,!0},this.hasRenderPass=function(){return g},this.end=function(x,v){x.toneMapping=m,f=!0;let M=r,T=a;for(let b=0;b<p.length;b++){let C=p[b];if(C.enabled!==!1&&(C.render(x,T,M,v),C.needsSwap!==!1)){let y=M;M=T,T=y}}if(u!==x.outputColorSpace||d!==x.toneMapping){u=x.outputColorSpace,d=x.toneMapping,c.defines={},ie.getTransfer(u)===pe&&(c.defines.SRGB_TRANSFER="");let b=W_[d];b&&(c.defines[b]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=M.texture,x.setRenderTarget(_),x.render(l,h),_=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){r.depthTexture&&r.depthTexture.dispose(),r.dispose(),a.dispose(),o.dispose(),c.dispose()}}var $f=new tn,hu=new Sn(1,1),Zf=new ji,Jf=new Xo,Kf=new sa,If=[],Pf=[],Lf=new Float32Array(16),Df=new Float32Array(9),Uf=new Float32Array(4);function br(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=If[s];if(r===void 0&&(r=new Float32Array(s),If[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Xe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function qe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function ol(i,t){let e=Pf[t];e===void 0&&(e=new Int32Array(t),Pf[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function q_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function j_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;i.uniform2fv(this.addr,t),qe(e,t)}}function Y_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Xe(e,t))return;i.uniform3fv(this.addr,t),qe(e,t)}}function $_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;i.uniform4fv(this.addr,t),qe(e,t)}}function Z_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;Uf.set(n),i.uniformMatrix2fv(this.addr,!1,Uf),qe(e,n)}}function J_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;Df.set(n),i.uniformMatrix3fv(this.addr,!1,Df),qe(e,n)}}function K_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;Lf.set(n),i.uniformMatrix4fv(this.addr,!1,Lf),qe(e,n)}}function Q_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function tv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;i.uniform2iv(this.addr,t),qe(e,t)}}function ev(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;i.uniform3iv(this.addr,t),qe(e,t)}}function nv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;i.uniform4iv(this.addr,t),qe(e,t)}}function iv(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function sv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;i.uniform2uiv(this.addr,t),qe(e,t)}}function rv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;i.uniform3uiv(this.addr,t),qe(e,t)}}function av(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;i.uniform4uiv(this.addr,t),qe(e,t)}}function ov(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(hu.compareFunction=e.isReversedDepthBuffer()?tl:xr,r=hu):r=$f,e.setTexture2D(t||r,s)}function cv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Jf,s)}function lv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Kf,s)}function hv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Zf,s)}function uv(i){switch(i){case 5126:return q_;case 35664:return j_;case 35665:return Y_;case 35666:return $_;case 35674:return Z_;case 35675:return J_;case 35676:return K_;case 5124:case 35670:return Q_;case 35667:case 35671:return tv;case 35668:case 35672:return ev;case 35669:case 35673:return nv;case 5125:return iv;case 36294:return sv;case 36295:return rv;case 36296:return av;case 35678:case 36198:case 36298:case 36306:case 35682:return ov;case 35679:case 36299:case 36307:return cv;case 35680:case 36300:case 36308:case 36293:return lv;case 36289:case 36303:case 36311:case 36292:return hv}}function dv(i,t){i.uniform1fv(this.addr,t)}function fv(i,t){let e=br(t,this.size,2);i.uniform2fv(this.addr,e)}function pv(i,t){let e=br(t,this.size,3);i.uniform3fv(this.addr,e)}function mv(i,t){let e=br(t,this.size,4);i.uniform4fv(this.addr,e)}function gv(i,t){let e=br(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function xv(i,t){let e=br(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function _v(i,t){let e=br(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function vv(i,t){i.uniform1iv(this.addr,t)}function yv(i,t){i.uniform2iv(this.addr,t)}function Mv(i,t){i.uniform3iv(this.addr,t)}function bv(i,t){i.uniform4iv(this.addr,t)}function Sv(i,t){i.uniform1uiv(this.addr,t)}function Tv(i,t){i.uniform2uiv(this.addr,t)}function Av(i,t){i.uniform3uiv(this.addr,t)}function Ev(i,t){i.uniform4uiv(this.addr,t)}function wv(i,t,e){let n=this.cache,s=t.length,r=ol(e,s);Xe(n,r)||(i.uniform1iv(this.addr,r),qe(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=hu:a=$f;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Cv(i,t,e){let n=this.cache,s=t.length,r=ol(e,s);Xe(n,r)||(i.uniform1iv(this.addr,r),qe(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Jf,r[a])}function Rv(i,t,e){let n=this.cache,s=t.length,r=ol(e,s);Xe(n,r)||(i.uniform1iv(this.addr,r),qe(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Kf,r[a])}function Iv(i,t,e){let n=this.cache,s=t.length,r=ol(e,s);Xe(n,r)||(i.uniform1iv(this.addr,r),qe(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Zf,r[a])}function Pv(i){switch(i){case 5126:return dv;case 35664:return fv;case 35665:return pv;case 35666:return mv;case 35674:return gv;case 35675:return xv;case 35676:return _v;case 5124:case 35670:return vv;case 35667:case 35671:return yv;case 35668:case 35672:return Mv;case 35669:case 35673:return bv;case 5125:return Sv;case 36294:return Tv;case 36295:return Av;case 36296:return Ev;case 35678:case 36198:case 36298:case 36306:case 35682:return wv;case 35679:case 36299:case 36307:return Cv;case 35680:case 36300:case 36308:case 36293:return Rv;case 36289:case 36303:case 36311:case 36292:return Iv}}var uu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=uv(e.type)}},du=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Pv(e.type)}},fu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},cu=/(\w+)(\])?(\[|\.)?/g;function Nf(i,t){i.seq.push(t),i.map[t.id]=t}function Lv(i,t,e){let n=i.name,s=n.length;for(cu.lastIndex=0;;){let r=cu.exec(n),a=cu.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Nf(e,l===void 0?new uu(o,i,t):new du(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new fu(o),Nf(e,u)),e=u}}}var yr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);Lv(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Ff(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Dv=37297,Uv=0;function Nv(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Of=new Ht;function Fv(i){ie._getMatrix(Of,ie.workingColorSpace,i);let t=`mat3( ${Of.elements.map(e=>e.toFixed(4))} )`;switch(ie.getTransfer(i)){case Zr:return[t,"LinearTransferOETF"];case pe:return[t,"sRGBTransferOETF"];default:return Ut("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Bf(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Nv(i.getShaderSource(t),o)}else return r}function Ov(i,t){let e=Fv(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}var Bv={[zh]:"Linear",[Vh]:"Reinhard",[kh]:"Cineon",[Gh]:"ACESFilmic",[Wh]:"AgX",[Xh]:"Neutral",[Hh]:"Custom"};function zv(i,t){let e=Bv[t];return e===void 0?(Ut("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var il=new P;function Vv(){ie.getLuminanceCoefficients(il);let i=il.x.toFixed(4),t=il.y.toFixed(4),e=il.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function kv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(za).join(`
`)}function Gv(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Hv(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function za(i){return i!==""}function zf(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Vf(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Wv=/^[ \t]*#include +<([\w\d./]+)>/gm;function pu(i){return i.replace(Wv,qv)}var Xv=new Map;function qv(i,t){let e=Qt[t];if(e===void 0){let n=Xv.get(t);if(n!==void 0)e=Qt[n],Ut('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return pu(e)}var jv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function kf(i){return i.replace(jv,Yv)}function Yv(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Gf(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var $v={[Sa]:"SHADOWMAP_TYPE_PCF",[fr]:"SHADOWMAP_TYPE_VSM"};function Zv(i){return $v[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Jv={[es]:"ENVMAP_TYPE_CUBE",[Rs]:"ENVMAP_TYPE_CUBE",[Ea]:"ENVMAP_TYPE_CUBE_UV"};function Kv(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":Jv[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var Qv={[Rs]:"ENVMAP_MODE_REFRACTION"};function ty(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Qv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var ey={[Bh]:"ENVMAP_BLENDING_MULTIPLY",[nf]:"ENVMAP_BLENDING_MIX",[sf]:"ENVMAP_BLENDING_ADD"};function ny(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":ey[i.combine]||"ENVMAP_BLENDING_NONE"}function iy(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function sy(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=Zv(e),l=Kv(e),h=ty(e),u=ny(e),d=iy(e),f=kv(e),m=Gv(r),_=s.createProgram(),p,g,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(za).join(`
`),p.length>0&&(p+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(za).join(`
`),g.length>0&&(g+=`
`)):(p=[Gf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(za).join(`
`),g=[Gf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==qn?"#define TONE_MAPPING":"",e.toneMapping!==qn?Qt.tonemapping_pars_fragment:"",e.toneMapping!==qn?zv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Qt.colorspace_pars_fragment,Ov("linearToOutputTexel",e.outputColorSpace),Vv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(za).join(`
`)),a=pu(a),a=zf(a,e),a=Vf(a,e),o=pu(o),o=zf(o,e),o=Vf(o,e),a=kf(a),o=kf(o),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,g=["#define varying in",e.glslVersion===Jh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Jh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let v=x+p+a,M=x+g+o,T=Ff(s,s.VERTEX_SHADER,v),b=Ff(s,s.FRAGMENT_SHADER,M);s.attachShader(_,T),s.attachShader(_,b),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function C(I){if(i.debug.checkShaderErrors){let D=s.getProgramInfoLog(_)||"",B=s.getShaderInfoLog(T)||"",G=s.getShaderInfoLog(b)||"",N=D.trim(),z=B.trim(),V=G.trim(),J=!0,tt=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(J=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,T,b);else{let dt=Bf(s,T,"vertex"),pt=Bf(s,b,"fragment");Ft("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+N+`
`+dt+`
`+pt)}else N!==""?Ut("WebGLProgram: Program Info Log:",N):(z===""||V==="")&&(tt=!1);tt&&(I.diagnostics={runnable:J,programLog:N,vertexShader:{log:z,prefix:p},fragmentShader:{log:V,prefix:g}})}s.deleteShader(T),s.deleteShader(b),y=new yr(s,_),E=Hv(s,_)}let y;this.getUniforms=function(){return y===void 0&&C(this),y};let E;this.getAttributes=function(){return E===void 0&&C(this),E};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(_,Dv)),R},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Uv++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=T,this.fragmentShader=b,this}var ry=0,mu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new gu(t),e.set(t,n)),n}},gu=class{constructor(t){this.id=ry++,this.code=t,this.usedTimes=0}};function ay(i){return i===is||i===Ua||i===Na}function oy(i,t,e,n,s,r){let a=new Qr,o=new mu,c=new Set,l=[],h=new Map,u=n.logarithmicDepthBuffer,d=n.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(y){return c.add(y),y===0?"uv":`uv${y}`}function _(y,E,R,I,D,B){let G=I.fog,N=D.geometry,z=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?I.environment:null,V=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,J=t.get(y.envMap||z,V),tt=J&&J.mapping===Ea?J.image.height:null,dt=f[y.type];y.precision!==null&&(d=n.getMaxPrecision(y.precision),d!==y.precision&&Ut("WebGLProgram.getParameters:",y.precision,"not supported, using",d,"instead."));let pt=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Et=pt!==void 0?pt.length:0,Xt=0;N.morphAttributes.position!==void 0&&(Xt=1),N.morphAttributes.normal!==void 0&&(Xt=2),N.morphAttributes.color!==void 0&&(Xt=3);let se,Ot,$,gt;if(dt){let Zt=oi[dt];se=Zt.vertexShader,Ot=Zt.fragmentShader}else se=y.vertexShader,Ot=y.fragmentShader,o.update(y),$=o.getVertexShaderID(y),gt=o.getFragmentShaderID(y);let at=i.getRenderTarget(),It=i.state.buffers.depth.getReversed(),Bt=D.isInstancedMesh===!0,Nt=D.isBatchedMesh===!0,ce=!!y.map,Vt=!!y.matcap,Z=!!J,it=!!y.aoMap,K=!!y.lightMap,_t=!!y.bumpMap,ft=!!y.normalMap,kt=!!y.displacementMap,L=!!y.emissiveMap,qt=!!y.metalnessMap,wt=!!y.roughnessMap,Gt=y.anisotropy>0,st=y.clearcoat>0,fe=y.dispersion>0,w=y.iridescence>0,S=y.sheen>0,O=y.transmission>0,j=Gt&&!!y.anisotropyMap,Q=st&&!!y.clearcoatMap,rt=st&&!!y.clearcoatNormalMap,lt=st&&!!y.clearcoatRoughnessMap,X=w&&!!y.iridescenceMap,Y=w&&!!y.iridescenceThicknessMap,yt=S&&!!y.sheenColorMap,Tt=S&&!!y.sheenRoughnessMap,ht=!!y.specularMap,ot=!!y.specularColorMap,jt=!!y.specularIntensityMap,Kt=O&&!!y.transmissionMap,ue=O&&!!y.thicknessMap,U=!!y.gradientMap,ct=!!y.alphaMap,q=y.alphaTest>0,bt=!!y.alphaHash,ut=!!y.extensions,et=qn;y.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(et=i.toneMapping);let Pt={shaderID:dt,shaderType:y.type,shaderName:y.name,vertexShader:se,fragmentShader:Ot,defines:y.defines,customVertexShaderID:$,customFragmentShaderID:gt,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:d,batching:Nt,batchingColor:Nt&&D._colorsTexture!==null,instancing:Bt,instancingColor:Bt&&D.instanceColor!==null,instancingMorph:Bt&&D.morphTexture!==null,outputColorSpace:at===null?i.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:ie.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:ce,matcap:Vt,envMap:Z,envMapMode:Z&&J.mapping,envMapCubeUVHeight:tt,aoMap:it,lightMap:K,bumpMap:_t,normalMap:ft,displacementMap:kt,emissiveMap:L,normalMapObjectSpace:ft&&y.normalMapType===of,normalMapTangentSpace:ft&&y.normalMapType===Fa,packedNormalMap:ft&&y.normalMapType===Fa&&ay(y.normalMap.format),metalnessMap:qt,roughnessMap:wt,anisotropy:Gt,anisotropyMap:j,clearcoat:st,clearcoatMap:Q,clearcoatNormalMap:rt,clearcoatRoughnessMap:lt,dispersion:fe,iridescence:w,iridescenceMap:X,iridescenceThicknessMap:Y,sheen:S,sheenColorMap:yt,sheenRoughnessMap:Tt,specularMap:ht,specularColorMap:ot,specularIntensityMap:jt,transmission:O,transmissionMap:Kt,thicknessMap:ue,gradientMap:U,opaque:y.transparent===!1&&y.blending===As&&y.alphaToCoverage===!1,alphaMap:ct,alphaTest:q,alphaHash:bt,combine:y.combine,mapUv:ce&&m(y.map.channel),aoMapUv:it&&m(y.aoMap.channel),lightMapUv:K&&m(y.lightMap.channel),bumpMapUv:_t&&m(y.bumpMap.channel),normalMapUv:ft&&m(y.normalMap.channel),displacementMapUv:kt&&m(y.displacementMap.channel),emissiveMapUv:L&&m(y.emissiveMap.channel),metalnessMapUv:qt&&m(y.metalnessMap.channel),roughnessMapUv:wt&&m(y.roughnessMap.channel),anisotropyMapUv:j&&m(y.anisotropyMap.channel),clearcoatMapUv:Q&&m(y.clearcoatMap.channel),clearcoatNormalMapUv:rt&&m(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:lt&&m(y.clearcoatRoughnessMap.channel),iridescenceMapUv:X&&m(y.iridescenceMap.channel),iridescenceThicknessMapUv:Y&&m(y.iridescenceThicknessMap.channel),sheenColorMapUv:yt&&m(y.sheenColorMap.channel),sheenRoughnessMapUv:Tt&&m(y.sheenRoughnessMap.channel),specularMapUv:ht&&m(y.specularMap.channel),specularColorMapUv:ot&&m(y.specularColorMap.channel),specularIntensityMapUv:jt&&m(y.specularIntensityMap.channel),transmissionMapUv:Kt&&m(y.transmissionMap.channel),thicknessMapUv:ue&&m(y.thicknessMap.channel),alphaMapUv:ct&&m(y.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(ft||Gt),vertexNormals:!!N.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!N.attributes.uv&&(ce||ct),fog:!!G,useFog:y.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||N.attributes.normal===void 0&&ft===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:It,skinning:D.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:Et,morphTextureStride:Xt,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numLightProbeGrids:B.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:et,decodeVideoTexture:ce&&y.map.isVideoTexture===!0&&ie.getTransfer(y.map.colorSpace)===pe,decodeVideoTextureEmissive:L&&y.emissiveMap.isVideoTexture===!0&&ie.getTransfer(y.emissiveMap.colorSpace)===pe,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===ne,flipSided:y.side===Ve,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:ut&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ut&&y.extensions.multiDraw===!0||Nt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Pt.vertexUv1s=c.has(1),Pt.vertexUv2s=c.has(2),Pt.vertexUv3s=c.has(3),c.clear(),Pt}function p(y){let E=[];if(y.shaderID?E.push(y.shaderID):(E.push(y.customVertexShaderID),E.push(y.customFragmentShaderID)),y.defines!==void 0)for(let R in y.defines)E.push(R),E.push(y.defines[R]);return y.isRawShaderMaterial===!1&&(g(E,y),x(E,y),E.push(i.outputColorSpace)),E.push(y.customProgramCacheKey),E.join()}function g(y,E){y.push(E.precision),y.push(E.outputColorSpace),y.push(E.envMapMode),y.push(E.envMapCubeUVHeight),y.push(E.mapUv),y.push(E.alphaMapUv),y.push(E.lightMapUv),y.push(E.aoMapUv),y.push(E.bumpMapUv),y.push(E.normalMapUv),y.push(E.displacementMapUv),y.push(E.emissiveMapUv),y.push(E.metalnessMapUv),y.push(E.roughnessMapUv),y.push(E.anisotropyMapUv),y.push(E.clearcoatMapUv),y.push(E.clearcoatNormalMapUv),y.push(E.clearcoatRoughnessMapUv),y.push(E.iridescenceMapUv),y.push(E.iridescenceThicknessMapUv),y.push(E.sheenColorMapUv),y.push(E.sheenRoughnessMapUv),y.push(E.specularMapUv),y.push(E.specularColorMapUv),y.push(E.specularIntensityMapUv),y.push(E.transmissionMapUv),y.push(E.thicknessMapUv),y.push(E.combine),y.push(E.fogExp2),y.push(E.sizeAttenuation),y.push(E.morphTargetsCount),y.push(E.morphAttributeCount),y.push(E.numDirLights),y.push(E.numPointLights),y.push(E.numSpotLights),y.push(E.numSpotLightMaps),y.push(E.numHemiLights),y.push(E.numRectAreaLights),y.push(E.numDirLightShadows),y.push(E.numPointLightShadows),y.push(E.numSpotLightShadows),y.push(E.numSpotLightShadowsWithMaps),y.push(E.numLightProbes),y.push(E.shadowMapType),y.push(E.toneMapping),y.push(E.numClippingPlanes),y.push(E.numClipIntersection),y.push(E.depthPacking)}function x(y,E){a.disableAll(),E.instancing&&a.enable(0),E.instancingColor&&a.enable(1),E.instancingMorph&&a.enable(2),E.matcap&&a.enable(3),E.envMap&&a.enable(4),E.normalMapObjectSpace&&a.enable(5),E.normalMapTangentSpace&&a.enable(6),E.clearcoat&&a.enable(7),E.iridescence&&a.enable(8),E.alphaTest&&a.enable(9),E.vertexColors&&a.enable(10),E.vertexAlphas&&a.enable(11),E.vertexUv1s&&a.enable(12),E.vertexUv2s&&a.enable(13),E.vertexUv3s&&a.enable(14),E.vertexTangents&&a.enable(15),E.anisotropy&&a.enable(16),E.alphaHash&&a.enable(17),E.batching&&a.enable(18),E.dispersion&&a.enable(19),E.batchingColor&&a.enable(20),E.gradientMap&&a.enable(21),E.packedNormalMap&&a.enable(22),E.vertexNormals&&a.enable(23),y.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reversedDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),E.numLightProbeGrids>0&&a.enable(22),y.push(a.mask)}function v(y){let E=f[y.type],R;if(E){let I=oi[E];R=Sf.clone(I.uniforms)}else R=y.uniforms;return R}function M(y,E){let R=h.get(E);return R!==void 0?++R.usedTimes:(R=new sy(i,E,y,s),l.push(R),h.set(E,R)),R}function T(y){if(--y.usedTimes===0){let E=l.indexOf(y);l[E]=l[l.length-1],l.pop(),h.delete(y.cacheKey),y.destroy()}}function b(y){o.remove(y)}function C(){o.dispose()}return{getParameters:_,getProgramCacheKey:p,getUniforms:v,acquireProgram:M,releaseProgram:T,releaseShaderCache:b,programs:l,dispose:C}}function cy(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function ly(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Hf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Wf(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,m,_,p,g){let x=i[t];return x===void 0?(x={id:d.id,object:d,geometry:f,material:m,materialVariant:a(d),groupOrder:_,renderOrder:d.renderOrder,z:p,group:g},i[t]=x):(x.id=d.id,x.object=d,x.geometry=f,x.material=m,x.materialVariant=a(d),x.groupOrder=_,x.renderOrder=d.renderOrder,x.z=p,x.group=g),t++,x}function c(d,f,m,_,p,g){let x=o(d,f,m,_,p,g);m.transmission>0?n.push(x):m.transparent===!0?s.push(x):e.push(x)}function l(d,f,m,_,p,g){let x=o(d,f,m,_,p,g);m.transmission>0?n.unshift(x):m.transparent===!0?s.unshift(x):e.unshift(x)}function h(d,f){e.length>1&&e.sort(d||ly),n.length>1&&n.sort(f||Hf),s.length>1&&s.sort(f||Hf)}function u(){for(let d=t,f=i.length;d<f;d++){let m=i[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:u,sort:h}}function hy(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Wf,i.set(n,[a])):s>=r.length?(a=new Wf,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function uy(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new P,color:new Mt};break;case"SpotLight":e={position:new P,direction:new P,color:new Mt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new Mt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new Mt,groundColor:new Mt};break;case"RectAreaLight":e={color:new Mt,position:new P,halfWidth:new P,halfHeight:new P};break}return i[t.id]=e,e}}}function dy(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new nt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var fy=0;function py(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function my(i){let t=new uy,e=dy(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new P);let s=new P,r=new zt,a=new zt;function o(l){let h=0,u=0,d=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let f=0,m=0,_=0,p=0,g=0,x=0,v=0,M=0,T=0,b=0,C=0;l.sort(py);for(let E=0,R=l.length;E<R;E++){let I=l[E],D=I.color,B=I.intensity,G=I.distance,N=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===is?N=I.shadow.map.texture:N=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=D.r*B,u+=D.g*B,d+=D.b*B;else if(I.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(I.sh.coefficients[z],B);C++}else if(I.isDirectionalLight){let z=t.get(I);if(z.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let V=I.shadow,J=e.get(I);J.shadowIntensity=V.intensity,J.shadowBias=V.bias,J.shadowNormalBias=V.normalBias,J.shadowRadius=V.radius,J.shadowMapSize=V.mapSize,n.directionalShadow[f]=J,n.directionalShadowMap[f]=N,n.directionalShadowMatrix[f]=I.shadow.matrix,x++}n.directional[f]=z,f++}else if(I.isSpotLight){let z=t.get(I);z.position.setFromMatrixPosition(I.matrixWorld),z.color.copy(D).multiplyScalar(B),z.distance=G,z.coneCos=Math.cos(I.angle),z.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),z.decay=I.decay,n.spot[_]=z;let V=I.shadow;if(I.map&&(n.spotLightMap[T]=I.map,T++,V.updateMatrices(I),I.castShadow&&b++),n.spotLightMatrix[_]=V.matrix,I.castShadow){let J=e.get(I);J.shadowIntensity=V.intensity,J.shadowBias=V.bias,J.shadowNormalBias=V.normalBias,J.shadowRadius=V.radius,J.shadowMapSize=V.mapSize,n.spotShadow[_]=J,n.spotShadowMap[_]=N,M++}_++}else if(I.isRectAreaLight){let z=t.get(I);z.color.copy(D).multiplyScalar(B),z.halfWidth.set(I.width*.5,0,0),z.halfHeight.set(0,I.height*.5,0),n.rectArea[p]=z,p++}else if(I.isPointLight){let z=t.get(I);if(z.color.copy(I.color).multiplyScalar(I.intensity),z.distance=I.distance,z.decay=I.decay,I.castShadow){let V=I.shadow,J=e.get(I);J.shadowIntensity=V.intensity,J.shadowBias=V.bias,J.shadowNormalBias=V.normalBias,J.shadowRadius=V.radius,J.shadowMapSize=V.mapSize,J.shadowCameraNear=V.camera.near,J.shadowCameraFar=V.camera.far,n.pointShadow[m]=J,n.pointShadowMap[m]=N,n.pointShadowMatrix[m]=I.shadow.matrix,v++}n.point[m]=z,m++}else if(I.isHemisphereLight){let z=t.get(I);z.skyColor.copy(I.color).multiplyScalar(B),z.groundColor.copy(I.groundColor).multiplyScalar(B),n.hemi[g]=z,g++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=mt.LTC_FLOAT_1,n.rectAreaLTC2=mt.LTC_FLOAT_2):(n.rectAreaLTC1=mt.LTC_HALF_1,n.rectAreaLTC2=mt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let y=n.hash;(y.directionalLength!==f||y.pointLength!==m||y.spotLength!==_||y.rectAreaLength!==p||y.hemiLength!==g||y.numDirectionalShadows!==x||y.numPointShadows!==v||y.numSpotShadows!==M||y.numSpotMaps!==T||y.numLightProbes!==C)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=p,n.point.length=m,n.hemi.length=g,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=M,n.spotShadowMap.length=M,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=M+T-b,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=C,y.directionalLength=f,y.pointLength=m,y.spotLength=_,y.rectAreaLength=p,y.hemiLength=g,y.numDirectionalShadows=x,y.numPointShadows=v,y.numSpotShadows=M,y.numSpotMaps=T,y.numLightProbes=C,n.version=fy++)}function c(l,h){let u=0,d=0,f=0,m=0,_=0,p=h.matrixWorldInverse;for(let g=0,x=l.length;g<x;g++){let v=l[g];if(v.isDirectionalLight){let M=n.directional[u];M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(p),u++}else if(v.isSpotLight){let M=n.spot[f];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(p),M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(p),f++}else if(v.isRectAreaLight){let M=n.rectArea[m];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(p),a.identity(),r.copy(v.matrixWorld),r.premultiply(p),a.extractRotation(r),M.halfWidth.set(v.width*.5,0,0),M.halfHeight.set(0,v.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),m++}else if(v.isPointLight){let M=n.point[d];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(p),d++}else if(v.isHemisphereLight){let M=n.hemi[_];M.direction.setFromMatrixPosition(v.matrixWorld),M.direction.transformDirection(p),_++}}}return{setup:o,setupView:c,state:n}}function Xf(i){let t=new my(i),e=[],n=[],s=[];function r(d){u.camera=d,e.length=0,n.length=0,s.length=0}function a(d){e.push(d)}function o(d){n.push(d)}function c(d){s.push(d)}function l(){t.setup(e)}function h(d){t.setupView(e,d)}let u={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:h,pushLight:a,pushShadow:o,pushLightProbeGrid:c}}function gy(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Xf(i),t.set(s,[o])):r>=a.length?(o=new Xf(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var xy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,_y=`uniform sampler2D shadow_pass;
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
}`,vy=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],yy=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],qf=new zt,Ba=new P,lu=new P;function My(i,t,e){let n=new Un,s=new nt,r=new nt,a=new ae,o=new nc,c=new ic,l={},h=e.maxTextureSize,u={[Ti]:Ve,[Ve]:Ti,[ne]:ne},d=new ve({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new nt},radius:{value:4}},vertexShader:xy,fragmentShader:_y}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new Se;m.setAttribute("position",new Ie(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Yt(m,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Sa;let g=this.type;this.render=function(b,C,y){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||b.length===0)return;this.type===Vd&&(Ut("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=Sa);let E=i.getRenderTarget(),R=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),D=i.state;D.setBlending(ri),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let B=g!==this.type;B&&C.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(N=>N.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,N=b.length;G<N;G++){let z=b[G],V=z.shadow;if(V===void 0){Ut("WebGLShadowMap:",z,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let J=V.getFrameExtents();s.multiply(J),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,V.mapSize.y=r.y));let tt=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=tt,V.map===null||B===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===fr){if(z.isPointLight){Ut("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Ae(s.x,s.y,{format:is,type:Ze,minFilter:re,magFilter:re,generateMipmaps:!1}),V.map.texture.name=z.name+".shadowMap",V.map.depthTexture=new Sn(s.x,s.y,wn),V.map.depthTexture.name=z.name+".shadowMapDepth",V.map.depthTexture.format=ni,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=ze,V.map.depthTexture.magFilter=ze}else z.isPointLight?(V.map=new sl(s.x),V.map.depthTexture=new jo(s.x,un)):(V.map=new Ae(s.x,s.y),V.map.depthTexture=new Sn(s.x,s.y,un)),V.map.depthTexture.name=z.name+".shadowMap",V.map.depthTexture.format=ni,this.type===Sa?(V.map.depthTexture.compareFunction=tt?tl:xr,V.map.depthTexture.minFilter=re,V.map.depthTexture.magFilter=re):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=ze,V.map.depthTexture.magFilter=ze);V.camera.updateProjectionMatrix()}let dt=V.map.isWebGLCubeRenderTarget?6:1;for(let pt=0;pt<dt;pt++){if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,pt),i.clear();else{pt===0&&(i.setRenderTarget(V.map),i.clear());let Et=V.getViewport(pt);a.set(r.x*Et.x,r.y*Et.y,r.x*Et.z,r.y*Et.w),D.viewport(a)}if(z.isPointLight){let Et=V.camera,Xt=V.matrix,se=z.distance||Et.far;se!==Et.far&&(Et.far=se,Et.updateProjectionMatrix()),Ba.setFromMatrixPosition(z.matrixWorld),Et.position.copy(Ba),lu.copy(Et.position),lu.add(vy[pt]),Et.up.copy(yy[pt]),Et.lookAt(lu),Et.updateMatrixWorld(),Xt.makeTranslation(-Ba.x,-Ba.y,-Ba.z),qf.multiplyMatrices(Et.projectionMatrix,Et.matrixWorldInverse),V._frustum.setFromProjectionMatrix(qf,Et.coordinateSystem,Et.reversedDepth)}else V.updateMatrices(z);n=V.getFrustum(),M(C,y,V.camera,z,this.type)}V.isPointLightShadow!==!0&&this.type===fr&&x(V,y),V.needsUpdate=!1}g=this.type,p.needsUpdate=!1,i.setRenderTarget(E,R,I)};function x(b,C){let y=t.update(_);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new Ae(s.x,s.y,{format:is,type:Ze})),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value=b.mapSize,d.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(C,null,y,d,_,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(C,null,y,f,_,null)}function v(b,C,y,E){let R=null,I=y.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(I!==void 0)R=I;else if(R=y.isPointLight===!0?c:o,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let D=R.uuid,B=C.uuid,G=l[D];G===void 0&&(G={},l[D]=G);let N=G[B];N===void 0&&(N=R.clone(),G[B]=N,C.addEventListener("dispose",T)),R=N}if(R.visible=C.visible,R.wireframe=C.wireframe,E===fr?R.side=C.shadowSide!==null?C.shadowSide:C.side:R.side=C.shadowSide!==null?C.shadowSide:u[C.side],R.alphaMap=C.alphaMap,R.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,R.map=C.map,R.clipShadows=C.clipShadows,R.clippingPlanes=C.clippingPlanes,R.clipIntersection=C.clipIntersection,R.displacementMap=C.displacementMap,R.displacementScale=C.displacementScale,R.displacementBias=C.displacementBias,R.wireframeLinewidth=C.wireframeLinewidth,R.linewidth=C.linewidth,y.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let D=i.properties.get(R);D.light=y}return R}function M(b,C,y,E,R){if(b.visible===!1)return;if(b.layers.test(C.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&R===fr)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,b.matrixWorld);let B=t.update(b),G=b.material;if(Array.isArray(G)){let N=B.groups;for(let z=0,V=N.length;z<V;z++){let J=N[z],tt=G[J.materialIndex];if(tt&&tt.visible){let dt=v(b,tt,E,R);b.onBeforeShadow(i,b,C,y,B,dt,J),i.renderBufferDirect(y,null,B,dt,b,J),b.onAfterShadow(i,b,C,y,B,dt,J)}}}else if(G.visible){let N=v(b,G,E,R);b.onBeforeShadow(i,b,C,y,B,N,null),i.renderBufferDirect(y,null,B,N,b,null),b.onAfterShadow(i,b,C,y,B,N,null)}}let D=b.children;for(let B=0,G=D.length;B<G;B++)M(D[B],C,y,E,R)}function T(b){b.target.removeEventListener("dispose",T);for(let y in l){let E=l[y],R=b.target.uuid;R in E&&(E[R].dispose(),delete E[R])}}}function by(i,t){function e(){let U=!1,ct=new ae,q=null,bt=new ae(0,0,0,0);return{setMask:function(ut){q!==ut&&!U&&(i.colorMask(ut,ut,ut,ut),q=ut)},setLocked:function(ut){U=ut},setClear:function(ut,et,Pt,Zt,Fe){Fe===!0&&(ut*=Zt,et*=Zt,Pt*=Zt),ct.set(ut,et,Pt,Zt),bt.equals(ct)===!1&&(i.clearColor(ut,et,Pt,Zt),bt.copy(ct))},reset:function(){U=!1,q=null,bt.set(-1,0,0,0)}}}function n(){let U=!1,ct=!1,q=null,bt=null,ut=null;return{setReversed:function(et){if(ct!==et){let Pt=t.get("EXT_clip_control");et?Pt.clipControlEXT(Pt.LOWER_LEFT_EXT,Pt.ZERO_TO_ONE_EXT):Pt.clipControlEXT(Pt.LOWER_LEFT_EXT,Pt.NEGATIVE_ONE_TO_ONE_EXT),ct=et;let Zt=ut;ut=null,this.setClear(Zt)}},getReversed:function(){return ct},setTest:function(et){et?at(i.DEPTH_TEST):It(i.DEPTH_TEST)},setMask:function(et){q!==et&&!U&&(i.depthMask(et),q=et)},setFunc:function(et){if(ct&&(et=xf[et]),bt!==et){switch(et){case Lo:i.depthFunc(i.NEVER);break;case Do:i.depthFunc(i.ALWAYS);break;case Uo:i.depthFunc(i.LESS);break;case Ai:i.depthFunc(i.LEQUAL);break;case No:i.depthFunc(i.EQUAL);break;case Fo:i.depthFunc(i.GEQUAL);break;case Oo:i.depthFunc(i.GREATER);break;case Bo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}bt=et}},setLocked:function(et){U=et},setClear:function(et){ut!==et&&(ut=et,ct&&(et=1-et),i.clearDepth(et))},reset:function(){U=!1,q=null,bt=null,ut=null,ct=!1}}}function s(){let U=!1,ct=null,q=null,bt=null,ut=null,et=null,Pt=null,Zt=null,Fe=null;return{setTest:function(xe){U||(xe?at(i.STENCIL_TEST):It(i.STENCIL_TEST))},setMask:function(xe){ct!==xe&&!U&&(i.stencilMask(xe),ct=xe)},setFunc:function(xe,xi,Jn){(q!==xe||bt!==xi||ut!==Jn)&&(i.stencilFunc(xe,xi,Jn),q=xe,bt=xi,ut=Jn)},setOp:function(xe,xi,Jn){(et!==xe||Pt!==xi||Zt!==Jn)&&(i.stencilOp(xe,xi,Jn),et=xe,Pt=xi,Zt=Jn)},setLocked:function(xe){U=xe},setClear:function(xe){Fe!==xe&&(i.clearStencil(xe),Fe=xe)},reset:function(){U=!1,ct=null,q=null,bt=null,ut=null,et=null,Pt=null,Zt=null,Fe=null}}}let r=new e,a=new n,o=new s,c=new WeakMap,l=new WeakMap,h={},u={},d={},f=new WeakMap,m=[],_=null,p=!1,g=null,x=null,v=null,M=null,T=null,b=null,C=null,y=new Mt(0,0,0),E=0,R=!1,I=null,D=null,B=null,G=null,N=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,J=0,tt=i.getParameter(i.VERSION);tt.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(tt)[1]),V=J>=1):tt.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(tt)[1]),V=J>=2);let dt=null,pt={},Et=i.getParameter(i.SCISSOR_BOX),Xt=i.getParameter(i.VIEWPORT),se=new ae().fromArray(Et),Ot=new ae().fromArray(Xt);function $(U,ct,q,bt){let ut=new Uint8Array(4),et=i.createTexture();i.bindTexture(U,et),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Pt=0;Pt<q;Pt++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(ct,0,i.RGBA,1,1,bt,0,i.RGBA,i.UNSIGNED_BYTE,ut):i.texImage2D(ct+Pt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ut);return et}let gt={};gt[i.TEXTURE_2D]=$(i.TEXTURE_2D,i.TEXTURE_2D,1),gt[i.TEXTURE_CUBE_MAP]=$(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),gt[i.TEXTURE_2D_ARRAY]=$(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),gt[i.TEXTURE_3D]=$(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),at(i.DEPTH_TEST),a.setFunc(Ai),_t(!1),ft(Uh),at(i.CULL_FACE),it(ri);function at(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function It(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function Bt(U,ct){return d[U]!==ct?(i.bindFramebuffer(U,ct),d[U]=ct,U===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=ct),U===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=ct),!0):!1}function Nt(U,ct){let q=m,bt=!1;if(U){q=f.get(ct),q===void 0&&(q=[],f.set(ct,q));let ut=U.textures;if(q.length!==ut.length||q[0]!==i.COLOR_ATTACHMENT0){for(let et=0,Pt=ut.length;et<Pt;et++)q[et]=i.COLOR_ATTACHMENT0+et;q.length=ut.length,bt=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,bt=!0);bt&&i.drawBuffers(q)}function ce(U){return _!==U?(i.useProgram(U),_=U,!0):!1}let Vt={[qi]:i.FUNC_ADD,[kd]:i.FUNC_SUBTRACT,[Gd]:i.FUNC_REVERSE_SUBTRACT};Vt[Hd]=i.MIN,Vt[Wd]=i.MAX;let Z={[Ta]:i.ZERO,[Aa]:i.ONE,[Xd]:i.SRC_COLOR,[Io]:i.SRC_ALPHA,[Jd]:i.SRC_ALPHA_SATURATE,[$d]:i.DST_COLOR,[jd]:i.DST_ALPHA,[qd]:i.ONE_MINUS_SRC_COLOR,[Po]:i.ONE_MINUS_SRC_ALPHA,[Zd]:i.ONE_MINUS_DST_COLOR,[Yd]:i.ONE_MINUS_DST_ALPHA,[Kd]:i.CONSTANT_COLOR,[Qd]:i.ONE_MINUS_CONSTANT_COLOR,[tf]:i.CONSTANT_ALPHA,[ef]:i.ONE_MINUS_CONSTANT_ALPHA};function it(U,ct,q,bt,ut,et,Pt,Zt,Fe,xe){if(U===ri){p===!0&&(It(i.BLEND),p=!1);return}if(p===!1&&(at(i.BLEND),p=!0),U!==mc){if(U!==g||xe!==R){if((x!==qi||T!==qi)&&(i.blendEquation(i.FUNC_ADD),x=qi,T=qi),xe)switch(U){case As:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Nh:i.blendFunc(i.ONE,i.ONE);break;case Fh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Oh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ft("WebGLState: Invalid blending: ",U);break}else switch(U){case As:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Nh:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Fh:Ft("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Oh:Ft("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ft("WebGLState: Invalid blending: ",U);break}v=null,M=null,b=null,C=null,y.set(0,0,0),E=0,g=U,R=xe}return}ut=ut||ct,et=et||q,Pt=Pt||bt,(ct!==x||ut!==T)&&(i.blendEquationSeparate(Vt[ct],Vt[ut]),x=ct,T=ut),(q!==v||bt!==M||et!==b||Pt!==C)&&(i.blendFuncSeparate(Z[q],Z[bt],Z[et],Z[Pt]),v=q,M=bt,b=et,C=Pt),(Zt.equals(y)===!1||Fe!==E)&&(i.blendColor(Zt.r,Zt.g,Zt.b,Fe),y.copy(Zt),E=Fe),g=U,R=!1}function K(U,ct){U.side===ne?It(i.CULL_FACE):at(i.CULL_FACE);let q=U.side===Ve;ct&&(q=!q),_t(q),U.blending===As&&U.transparent===!1?it(ri):it(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),r.setMask(U.colorWrite);let bt=U.stencilWrite;o.setTest(bt),bt&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),L(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?at(i.SAMPLE_ALPHA_TO_COVERAGE):It(i.SAMPLE_ALPHA_TO_COVERAGE)}function _t(U){I!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),I=U)}function ft(U){U!==Bd?(at(i.CULL_FACE),U!==D&&(U===Uh?i.cullFace(i.BACK):U===zd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):It(i.CULL_FACE),D=U}function kt(U){U!==B&&(V&&i.lineWidth(U),B=U)}function L(U,ct,q){U?(at(i.POLYGON_OFFSET_FILL),(G!==ct||N!==q)&&(G=ct,N=q,a.getReversed()&&(ct=-ct),i.polygonOffset(ct,q))):It(i.POLYGON_OFFSET_FILL)}function qt(U){U?at(i.SCISSOR_TEST):It(i.SCISSOR_TEST)}function wt(U){U===void 0&&(U=i.TEXTURE0+z-1),dt!==U&&(i.activeTexture(U),dt=U)}function Gt(U,ct,q){q===void 0&&(dt===null?q=i.TEXTURE0+z-1:q=dt);let bt=pt[q];bt===void 0&&(bt={type:void 0,texture:void 0},pt[q]=bt),(bt.type!==U||bt.texture!==ct)&&(dt!==q&&(i.activeTexture(q),dt=q),i.bindTexture(U,ct||gt[U]),bt.type=U,bt.texture=ct)}function st(){let U=pt[dt];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function fe(){try{i.compressedTexImage2D(...arguments)}catch(U){Ft("WebGLState:",U)}}function w(){try{i.compressedTexImage3D(...arguments)}catch(U){Ft("WebGLState:",U)}}function S(){try{i.texSubImage2D(...arguments)}catch(U){Ft("WebGLState:",U)}}function O(){try{i.texSubImage3D(...arguments)}catch(U){Ft("WebGLState:",U)}}function j(){try{i.compressedTexSubImage2D(...arguments)}catch(U){Ft("WebGLState:",U)}}function Q(){try{i.compressedTexSubImage3D(...arguments)}catch(U){Ft("WebGLState:",U)}}function rt(){try{i.texStorage2D(...arguments)}catch(U){Ft("WebGLState:",U)}}function lt(){try{i.texStorage3D(...arguments)}catch(U){Ft("WebGLState:",U)}}function X(){try{i.texImage2D(...arguments)}catch(U){Ft("WebGLState:",U)}}function Y(){try{i.texImage3D(...arguments)}catch(U){Ft("WebGLState:",U)}}function yt(U){return u[U]!==void 0?u[U]:i.getParameter(U)}function Tt(U,ct){u[U]!==ct&&(i.pixelStorei(U,ct),u[U]=ct)}function ht(U){se.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),se.copy(U))}function ot(U){Ot.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),Ot.copy(U))}function jt(U,ct){let q=l.get(ct);q===void 0&&(q=new WeakMap,l.set(ct,q));let bt=q.get(U);bt===void 0&&(bt=i.getUniformBlockIndex(ct,U.name),q.set(U,bt))}function Kt(U,ct){let bt=l.get(ct).get(U);c.get(ct)!==bt&&(i.uniformBlockBinding(ct,bt,U.__bindingPointIndex),c.set(ct,bt))}function ue(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},dt=null,pt={},d={},f=new WeakMap,m=[],_=null,p=!1,g=null,x=null,v=null,M=null,T=null,b=null,C=null,y=new Mt(0,0,0),E=0,R=!1,I=null,D=null,B=null,G=null,N=null,se.set(0,0,i.canvas.width,i.canvas.height),Ot.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:at,disable:It,bindFramebuffer:Bt,drawBuffers:Nt,useProgram:ce,setBlending:it,setMaterial:K,setFlipSided:_t,setCullFace:ft,setLineWidth:kt,setPolygonOffset:L,setScissorTest:qt,activeTexture:wt,bindTexture:Gt,unbindTexture:st,compressedTexImage2D:fe,compressedTexImage3D:w,texImage2D:X,texImage3D:Y,pixelStorei:Tt,getParameter:yt,updateUBOMapping:jt,uniformBlockBinding:Kt,texStorage2D:rt,texStorage3D:lt,texSubImage2D:S,texSubImage3D:O,compressedTexSubImage2D:j,compressedTexSubImage3D:Q,scissor:ht,viewport:ot,reset:ue}}function Sy(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new nt,h=new WeakMap,u=new Set,d,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(w,S){return m?new OffscreenCanvas(w,S):ir("canvas")}function p(w,S,O){let j=1,Q=fe(w);if((Q.width>O||Q.height>O)&&(j=O/Math.max(Q.width,Q.height)),j<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){let rt=Math.floor(j*Q.width),lt=Math.floor(j*Q.height);d===void 0&&(d=_(rt,lt));let X=S?_(rt,lt):d;return X.width=rt,X.height=lt,X.getContext("2d").drawImage(w,0,0,rt,lt),Ut("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+rt+"x"+lt+")."),X}else return"data"in w&&Ut("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),w;return w}function g(w){return w.generateMipmaps}function x(w){i.generateMipmap(w)}function v(w){return w.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?i.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(w,S,O,j,Q,rt=!1){if(w!==null){if(i[w]!==void 0)return i[w];Ut("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let lt;j&&(lt=t.get("EXT_texture_norm16"),lt||Ut("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let X=S;if(S===i.RED&&(O===i.FLOAT&&(X=i.R32F),O===i.HALF_FLOAT&&(X=i.R16F),O===i.UNSIGNED_BYTE&&(X=i.R8),O===i.UNSIGNED_SHORT&&lt&&(X=lt.R16_EXT),O===i.SHORT&&lt&&(X=lt.R16_SNORM_EXT)),S===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&(X=i.R8UI),O===i.UNSIGNED_SHORT&&(X=i.R16UI),O===i.UNSIGNED_INT&&(X=i.R32UI),O===i.BYTE&&(X=i.R8I),O===i.SHORT&&(X=i.R16I),O===i.INT&&(X=i.R32I)),S===i.RG&&(O===i.FLOAT&&(X=i.RG32F),O===i.HALF_FLOAT&&(X=i.RG16F),O===i.UNSIGNED_BYTE&&(X=i.RG8),O===i.UNSIGNED_SHORT&&lt&&(X=lt.RG16_EXT),O===i.SHORT&&lt&&(X=lt.RG16_SNORM_EXT)),S===i.RG_INTEGER&&(O===i.UNSIGNED_BYTE&&(X=i.RG8UI),O===i.UNSIGNED_SHORT&&(X=i.RG16UI),O===i.UNSIGNED_INT&&(X=i.RG32UI),O===i.BYTE&&(X=i.RG8I),O===i.SHORT&&(X=i.RG16I),O===i.INT&&(X=i.RG32I)),S===i.RGB_INTEGER&&(O===i.UNSIGNED_BYTE&&(X=i.RGB8UI),O===i.UNSIGNED_SHORT&&(X=i.RGB16UI),O===i.UNSIGNED_INT&&(X=i.RGB32UI),O===i.BYTE&&(X=i.RGB8I),O===i.SHORT&&(X=i.RGB16I),O===i.INT&&(X=i.RGB32I)),S===i.RGBA_INTEGER&&(O===i.UNSIGNED_BYTE&&(X=i.RGBA8UI),O===i.UNSIGNED_SHORT&&(X=i.RGBA16UI),O===i.UNSIGNED_INT&&(X=i.RGBA32UI),O===i.BYTE&&(X=i.RGBA8I),O===i.SHORT&&(X=i.RGBA16I),O===i.INT&&(X=i.RGBA32I)),S===i.RGB&&(O===i.UNSIGNED_SHORT&&lt&&(X=lt.RGB16_EXT),O===i.SHORT&&lt&&(X=lt.RGB16_SNORM_EXT),O===i.UNSIGNED_INT_5_9_9_9_REV&&(X=i.RGB9_E5),O===i.UNSIGNED_INT_10F_11F_11F_REV&&(X=i.R11F_G11F_B10F)),S===i.RGBA){let Y=rt?Zr:ie.getTransfer(Q);O===i.FLOAT&&(X=i.RGBA32F),O===i.HALF_FLOAT&&(X=i.RGBA16F),O===i.UNSIGNED_BYTE&&(X=Y===pe?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT&&lt&&(X=lt.RGBA16_EXT),O===i.SHORT&&lt&&(X=lt.RGBA16_SNORM_EXT),O===i.UNSIGNED_SHORT_4_4_4_4&&(X=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&(X=i.RGB5_A1)}return(X===i.R16F||X===i.R32F||X===i.RG16F||X===i.RG32F||X===i.RGBA16F||X===i.RGBA32F)&&t.get("EXT_color_buffer_float"),X}function T(w,S){let O;return w?S===null||S===un||S===mr?O=i.DEPTH24_STENCIL8:S===wn?O=i.DEPTH32F_STENCIL8:S===pr&&(O=i.DEPTH24_STENCIL8,Ut("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===un||S===mr?O=i.DEPTH_COMPONENT24:S===wn?O=i.DEPTH_COMPONENT32F:S===pr&&(O=i.DEPTH_COMPONENT16),O}function b(w,S){return g(w)===!0||w.isFramebufferTexture&&w.minFilter!==ze&&w.minFilter!==re?Math.log2(Math.max(S.width,S.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?S.mipmaps.length:1}function C(w){let S=w.target;S.removeEventListener("dispose",C),E(S),S.isVideoTexture&&h.delete(S),S.isHTMLTexture&&u.delete(S)}function y(w){let S=w.target;S.removeEventListener("dispose",y),I(S)}function E(w){let S=n.get(w);if(S.__webglInit===void 0)return;let O=w.source,j=f.get(O);if(j){let Q=j[S.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&R(w),Object.keys(j).length===0&&f.delete(O)}n.remove(w)}function R(w){let S=n.get(w);i.deleteTexture(S.__webglTexture);let O=w.source,j=f.get(O);delete j[S.__cacheKey],a.memory.textures--}function I(w){let S=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(S.__webglFramebuffer[j]))for(let Q=0;Q<S.__webglFramebuffer[j].length;Q++)i.deleteFramebuffer(S.__webglFramebuffer[j][Q]);else i.deleteFramebuffer(S.__webglFramebuffer[j]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[j])}else{if(Array.isArray(S.__webglFramebuffer))for(let j=0;j<S.__webglFramebuffer.length;j++)i.deleteFramebuffer(S.__webglFramebuffer[j]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let j=0;j<S.__webglColorRenderbuffer.length;j++)S.__webglColorRenderbuffer[j]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[j]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let O=w.textures;for(let j=0,Q=O.length;j<Q;j++){let rt=n.get(O[j]);rt.__webglTexture&&(i.deleteTexture(rt.__webglTexture),a.memory.textures--),n.remove(O[j])}n.remove(w)}let D=0;function B(){D=0}function G(){return D}function N(w){D=w}function z(){let w=D;return w>=s.maxTextures&&Ut("WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+s.maxTextures),D+=1,w}function V(w){let S=[];return S.push(w.wrapS),S.push(w.wrapT),S.push(w.wrapR||0),S.push(w.magFilter),S.push(w.minFilter),S.push(w.anisotropy),S.push(w.internalFormat),S.push(w.format),S.push(w.type),S.push(w.generateMipmaps),S.push(w.premultiplyAlpha),S.push(w.flipY),S.push(w.unpackAlignment),S.push(w.colorSpace),S.join()}function J(w,S){let O=n.get(w);if(w.isVideoTexture&&Gt(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&O.__version!==w.version){let j=w.image;if(j===null)Ut("WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)Ut("WebGLRenderer: Texture marked for update but image is incomplete");else{It(O,w,S);return}}else w.isExternalTexture&&(O.__webglTexture=w.sourceTexture?w.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+S)}function tt(w,S){let O=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&O.__version!==w.version){It(O,w,S);return}else w.isExternalTexture&&(O.__webglTexture=w.sourceTexture?w.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+S)}function dt(w,S){let O=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&O.__version!==w.version){It(O,w,S);return}e.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+S)}function pt(w,S){let O=n.get(w);if(w.isCubeDepthTexture!==!0&&w.version>0&&O.__version!==w.version){Bt(O,w,S);return}e.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+S)}let Et={[bn]:i.REPEAT,[ti]:i.CLAMP_TO_EDGE,[zo]:i.MIRRORED_REPEAT},Xt={[ze]:i.NEAREST,[rf]:i.NEAREST_MIPMAP_NEAREST,[wa]:i.NEAREST_MIPMAP_LINEAR,[re]:i.LINEAR,[_c]:i.LINEAR_MIPMAP_NEAREST,[En]:i.LINEAR_MIPMAP_LINEAR},se={[cf]:i.NEVER,[ff]:i.ALWAYS,[lf]:i.LESS,[xr]:i.LEQUAL,[hf]:i.EQUAL,[tl]:i.GEQUAL,[uf]:i.GREATER,[df]:i.NOTEQUAL};function Ot(w,S){if(S.type===wn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===re||S.magFilter===_c||S.magFilter===wa||S.magFilter===En||S.minFilter===re||S.minFilter===_c||S.minFilter===wa||S.minFilter===En)&&Ut("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(w,i.TEXTURE_WRAP_S,Et[S.wrapS]),i.texParameteri(w,i.TEXTURE_WRAP_T,Et[S.wrapT]),(w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY)&&i.texParameteri(w,i.TEXTURE_WRAP_R,Et[S.wrapR]),i.texParameteri(w,i.TEXTURE_MAG_FILTER,Xt[S.magFilter]),i.texParameteri(w,i.TEXTURE_MIN_FILTER,Xt[S.minFilter]),S.compareFunction&&(i.texParameteri(w,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(w,i.TEXTURE_COMPARE_FUNC,se[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===ze||S.minFilter!==wa&&S.minFilter!==En||S.type===wn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let O=t.get("EXT_texture_filter_anisotropic");i.texParameterf(w,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function $(w,S){let O=!1;w.__webglInit===void 0&&(w.__webglInit=!0,S.addEventListener("dispose",C));let j=S.source,Q=f.get(j);Q===void 0&&(Q={},f.set(j,Q));let rt=V(S);if(rt!==w.__cacheKey){Q[rt]===void 0&&(Q[rt]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,O=!0),Q[rt].usedTimes++;let lt=Q[w.__cacheKey];lt!==void 0&&(Q[w.__cacheKey].usedTimes--,lt.usedTimes===0&&R(S)),w.__cacheKey=rt,w.__webglTexture=Q[rt].texture}return O}function gt(w,S,O){return Math.floor(Math.floor(w/O)/S)}function at(w,S,O,j){let rt=w.updateRanges;if(rt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,O,j,S.data);else{rt.sort((Tt,ht)=>Tt.start-ht.start);let lt=0;for(let Tt=1;Tt<rt.length;Tt++){let ht=rt[lt],ot=rt[Tt],jt=ht.start+ht.count,Kt=gt(ot.start,S.width,4),ue=gt(ht.start,S.width,4);ot.start<=jt+1&&Kt===ue&&gt(ot.start+ot.count-1,S.width,4)===Kt?ht.count=Math.max(ht.count,ot.start+ot.count-ht.start):(++lt,rt[lt]=ot)}rt.length=lt+1;let X=e.getParameter(i.UNPACK_ROW_LENGTH),Y=e.getParameter(i.UNPACK_SKIP_PIXELS),yt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let Tt=0,ht=rt.length;Tt<ht;Tt++){let ot=rt[Tt],jt=Math.floor(ot.start/4),Kt=Math.ceil(ot.count/4),ue=jt%S.width,U=Math.floor(jt/S.width),ct=Kt,q=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,ue),e.pixelStorei(i.UNPACK_SKIP_ROWS,U),e.texSubImage2D(i.TEXTURE_2D,0,ue,U,ct,q,O,j,S.data)}w.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,X),e.pixelStorei(i.UNPACK_SKIP_PIXELS,Y),e.pixelStorei(i.UNPACK_SKIP_ROWS,yt)}}function It(w,S,O){let j=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(j=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(j=i.TEXTURE_3D);let Q=$(w,S),rt=S.source;e.bindTexture(j,w.__webglTexture,i.TEXTURE0+O);let lt=n.get(rt);if(rt.version!==lt.__version||Q===!0){if(e.activeTexture(i.TEXTURE0+O),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let q=ie.getPrimaries(ie.workingColorSpace),bt=S.colorSpace===Ii?null:ie.getPrimaries(S.colorSpace),ut=S.colorSpace===Ii||q===bt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ut)}e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment);let Y=p(S.image,!1,s.maxTextureSize);Y=st(S,Y);let yt=r.convert(S.format,S.colorSpace),Tt=r.convert(S.type),ht=M(S.internalFormat,yt,Tt,S.normalized,S.colorSpace,S.isVideoTexture);Ot(j,S);let ot,jt=S.mipmaps,Kt=S.isVideoTexture!==!0,ue=lt.__version===void 0||Q===!0,U=rt.dataReady,ct=b(S,Y);if(S.isDepthTexture)ht=T(S.format===ns,S.type),ue&&(Kt?e.texStorage2D(i.TEXTURE_2D,1,ht,Y.width,Y.height):e.texImage2D(i.TEXTURE_2D,0,ht,Y.width,Y.height,0,yt,Tt,null));else if(S.isDataTexture)if(jt.length>0){Kt&&ue&&e.texStorage2D(i.TEXTURE_2D,ct,ht,jt[0].width,jt[0].height);for(let q=0,bt=jt.length;q<bt;q++)ot=jt[q],Kt?U&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,ot.width,ot.height,yt,Tt,ot.data):e.texImage2D(i.TEXTURE_2D,q,ht,ot.width,ot.height,0,yt,Tt,ot.data);S.generateMipmaps=!1}else Kt?(ue&&e.texStorage2D(i.TEXTURE_2D,ct,ht,Y.width,Y.height),U&&at(S,Y,yt,Tt)):e.texImage2D(i.TEXTURE_2D,0,ht,Y.width,Y.height,0,yt,Tt,Y.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Kt&&ue&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ct,ht,jt[0].width,jt[0].height,Y.depth);for(let q=0,bt=jt.length;q<bt;q++)if(ot=jt[q],S.format!==mn)if(yt!==null)if(Kt){if(U)if(S.layerUpdates.size>0){let ut=iu(ot.width,ot.height,S.format,S.type);for(let et of S.layerUpdates){let Pt=ot.data.subarray(et*ut/ot.data.BYTES_PER_ELEMENT,(et+1)*ut/ot.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,et,ot.width,ot.height,1,yt,Pt)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,ot.width,ot.height,Y.depth,yt,ot.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,ht,ot.width,ot.height,Y.depth,0,ot.data,0,0);else Ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Kt?U&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,ot.width,ot.height,Y.depth,yt,Tt,ot.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,ht,ot.width,ot.height,Y.depth,0,yt,Tt,ot.data)}else{Kt&&ue&&e.texStorage2D(i.TEXTURE_2D,ct,ht,jt[0].width,jt[0].height);for(let q=0,bt=jt.length;q<bt;q++)ot=jt[q],S.format!==mn?yt!==null?Kt?U&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,ot.width,ot.height,yt,ot.data):e.compressedTexImage2D(i.TEXTURE_2D,q,ht,ot.width,ot.height,0,ot.data):Ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Kt?U&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,ot.width,ot.height,yt,Tt,ot.data):e.texImage2D(i.TEXTURE_2D,q,ht,ot.width,ot.height,0,yt,Tt,ot.data)}else if(S.isDataArrayTexture)if(Kt){if(ue&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ct,ht,Y.width,Y.height,Y.depth),U)if(S.layerUpdates.size>0){let q=iu(Y.width,Y.height,S.format,S.type);for(let bt of S.layerUpdates){let ut=Y.data.subarray(bt*q/Y.data.BYTES_PER_ELEMENT,(bt+1)*q/Y.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,bt,Y.width,Y.height,1,yt,Tt,ut)}S.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Y.width,Y.height,Y.depth,yt,Tt,Y.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,ht,Y.width,Y.height,Y.depth,0,yt,Tt,Y.data);else if(S.isData3DTexture)Kt?(ue&&e.texStorage3D(i.TEXTURE_3D,ct,ht,Y.width,Y.height,Y.depth),U&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Y.width,Y.height,Y.depth,yt,Tt,Y.data)):e.texImage3D(i.TEXTURE_3D,0,ht,Y.width,Y.height,Y.depth,0,yt,Tt,Y.data);else if(S.isFramebufferTexture){if(ue)if(Kt)e.texStorage2D(i.TEXTURE_2D,ct,ht,Y.width,Y.height);else{let q=Y.width,bt=Y.height;for(let ut=0;ut<ct;ut++)e.texImage2D(i.TEXTURE_2D,ut,ht,q,bt,0,yt,Tt,null),q>>=1,bt>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in i){let q=i.canvas;if(q.hasAttribute("layoutsubtree")||q.setAttribute("layoutsubtree","true"),Y.parentNode!==q){q.appendChild(Y),u.add(S),q.onpaint=Zt=>{let Fe=Zt.changedElements;for(let xe of u)Fe.includes(xe.image)&&(xe.needsUpdate=!0)},q.requestPaint();return}let bt=0,ut=i.RGBA,et=i.RGBA,Pt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,bt,ut,et,Pt,Y),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(jt.length>0){if(Kt&&ue){let q=fe(jt[0]);e.texStorage2D(i.TEXTURE_2D,ct,ht,q.width,q.height)}for(let q=0,bt=jt.length;q<bt;q++)ot=jt[q],Kt?U&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,yt,Tt,ot):e.texImage2D(i.TEXTURE_2D,q,ht,yt,Tt,ot);S.generateMipmaps=!1}else if(Kt){if(ue){let q=fe(Y);e.texStorage2D(i.TEXTURE_2D,ct,ht,q.width,q.height)}U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,yt,Tt,Y)}else e.texImage2D(i.TEXTURE_2D,0,ht,yt,Tt,Y);g(S)&&x(j),lt.__version=rt.version,S.onUpdate&&S.onUpdate(S)}w.__version=S.version}function Bt(w,S,O){if(S.image.length!==6)return;let j=$(w,S),Q=S.source;e.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+O);let rt=n.get(Q);if(Q.version!==rt.__version||j===!0){e.activeTexture(i.TEXTURE0+O);let lt=ie.getPrimaries(ie.workingColorSpace),X=S.colorSpace===Ii?null:ie.getPrimaries(S.colorSpace),Y=S.colorSpace===Ii||lt===X?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Y);let yt=S.isCompressedTexture||S.image[0].isCompressedTexture,Tt=S.image[0]&&S.image[0].isDataTexture,ht=[];for(let et=0;et<6;et++)!yt&&!Tt?ht[et]=p(S.image[et],!0,s.maxCubemapSize):ht[et]=Tt?S.image[et].image:S.image[et],ht[et]=st(S,ht[et]);let ot=ht[0],jt=r.convert(S.format,S.colorSpace),Kt=r.convert(S.type),ue=M(S.internalFormat,jt,Kt,S.normalized,S.colorSpace),U=S.isVideoTexture!==!0,ct=rt.__version===void 0||j===!0,q=Q.dataReady,bt=b(S,ot);Ot(i.TEXTURE_CUBE_MAP,S);let ut;if(yt){U&&ct&&e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,ue,ot.width,ot.height);for(let et=0;et<6;et++){ut=ht[et].mipmaps;for(let Pt=0;Pt<ut.length;Pt++){let Zt=ut[Pt];S.format!==mn?jt!==null?U?q&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Pt,0,0,Zt.width,Zt.height,jt,Zt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Pt,ue,Zt.width,Zt.height,0,Zt.data):Ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):U?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Pt,0,0,Zt.width,Zt.height,jt,Kt,Zt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Pt,ue,Zt.width,Zt.height,0,jt,Kt,Zt.data)}}}else{if(ut=S.mipmaps,U&&ct){ut.length>0&&bt++;let et=fe(ht[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,ue,et.width,et.height)}for(let et=0;et<6;et++)if(Tt){U?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,ht[et].width,ht[et].height,jt,Kt,ht[et].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,ue,ht[et].width,ht[et].height,0,jt,Kt,ht[et].data);for(let Pt=0;Pt<ut.length;Pt++){let Fe=ut[Pt].image[et].image;U?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Pt+1,0,0,Fe.width,Fe.height,jt,Kt,Fe.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Pt+1,ue,Fe.width,Fe.height,0,jt,Kt,Fe.data)}}else{U?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,jt,Kt,ht[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,ue,jt,Kt,ht[et]);for(let Pt=0;Pt<ut.length;Pt++){let Zt=ut[Pt];U?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Pt+1,0,0,jt,Kt,Zt.image[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Pt+1,ue,jt,Kt,Zt.image[et])}}}g(S)&&x(i.TEXTURE_CUBE_MAP),rt.__version=Q.version,S.onUpdate&&S.onUpdate(S)}w.__version=S.version}function Nt(w,S,O,j,Q,rt){let lt=r.convert(O.format,O.colorSpace),X=r.convert(O.type),Y=M(O.internalFormat,lt,X,O.normalized,O.colorSpace),yt=n.get(S),Tt=n.get(O);if(Tt.__renderTarget=S,!yt.__hasExternalTextures){let ht=Math.max(1,S.width>>rt),ot=Math.max(1,S.height>>rt);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,rt,Y,ht,ot,S.depth,0,lt,X,null):e.texImage2D(Q,rt,Y,ht,ot,0,lt,X,null)}e.bindFramebuffer(i.FRAMEBUFFER,w),wt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,j,Q,Tt.__webglTexture,0,qt(S)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,j,Q,Tt.__webglTexture,rt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ce(w,S,O){if(i.bindRenderbuffer(i.RENDERBUFFER,w),S.depthBuffer){let j=S.depthTexture,Q=j&&j.isDepthTexture?j.type:null,rt=T(S.stencilBuffer,Q),lt=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;wt(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,qt(S),rt,S.width,S.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,qt(S),rt,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,rt,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,lt,i.RENDERBUFFER,w)}else{let j=S.textures;for(let Q=0;Q<j.length;Q++){let rt=j[Q],lt=r.convert(rt.format,rt.colorSpace),X=r.convert(rt.type),Y=M(rt.internalFormat,lt,X,rt.normalized,rt.colorSpace);wt(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,qt(S),Y,S.width,S.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,qt(S),Y,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,Y,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Vt(w,S,O){let j=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,w),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Q=n.get(S.depthTexture);if(Q.__renderTarget=S,(!Q.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),j){if(Q.__webglInit===void 0&&(Q.__webglInit=!0,S.depthTexture.addEventListener("dispose",C)),Q.__webglTexture===void 0){Q.__webglTexture=i.createTexture(),e.bindTexture(i.TEXTURE_CUBE_MAP,Q.__webglTexture),Ot(i.TEXTURE_CUBE_MAP,S.depthTexture);let yt=r.convert(S.depthTexture.format),Tt=r.convert(S.depthTexture.type),ht;S.depthTexture.format===ni?ht=i.DEPTH_COMPONENT24:S.depthTexture.format===ns&&(ht=i.DEPTH24_STENCIL8);for(let ot=0;ot<6;ot++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0,ht,S.width,S.height,0,yt,Tt,null)}}else J(S.depthTexture,0);let rt=Q.__webglTexture,lt=qt(S),X=j?i.TEXTURE_CUBE_MAP_POSITIVE_X+O:i.TEXTURE_2D,Y=S.depthTexture.format===ns?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(S.depthTexture.format===ni)wt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,X,rt,0,lt):i.framebufferTexture2D(i.FRAMEBUFFER,Y,X,rt,0);else if(S.depthTexture.format===ns)wt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,X,rt,0,lt):i.framebufferTexture2D(i.FRAMEBUFFER,Y,X,rt,0);else throw new Error("Unknown depthTexture format")}function Z(w){let S=n.get(w),O=w.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==w.depthTexture){let j=w.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),j){let Q=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,j.removeEventListener("dispose",Q)};j.addEventListener("dispose",Q),S.__depthDisposeCallback=Q}S.__boundDepthTexture=j}if(w.depthTexture&&!S.__autoAllocateDepthBuffer)if(O)for(let j=0;j<6;j++)Vt(S.__webglFramebuffer[j],w,j);else{let j=w.texture.mipmaps;j&&j.length>0?Vt(S.__webglFramebuffer[0],w,0):Vt(S.__webglFramebuffer,w,0)}else if(O){S.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[j]),S.__webglDepthbuffer[j]===void 0)S.__webglDepthbuffer[j]=i.createRenderbuffer(),ce(S.__webglDepthbuffer[j],w,!1);else{let Q=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,rt=S.__webglDepthbuffer[j];i.bindRenderbuffer(i.RENDERBUFFER,rt),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,rt)}}else{let j=w.texture.mipmaps;if(j&&j.length>0?e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),ce(S.__webglDepthbuffer,w,!1);else{let Q=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,rt=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,rt),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,rt)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function it(w,S,O){let j=n.get(w);S!==void 0&&Nt(j.__webglFramebuffer,w,w.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&Z(w)}function K(w){let S=w.texture,O=n.get(w),j=n.get(S);w.addEventListener("dispose",y);let Q=w.textures,rt=w.isWebGLCubeRenderTarget===!0,lt=Q.length>1;if(lt||(j.__webglTexture===void 0&&(j.__webglTexture=i.createTexture()),j.__version=S.version,a.memory.textures++),rt){O.__webglFramebuffer=[];for(let X=0;X<6;X++)if(S.mipmaps&&S.mipmaps.length>0){O.__webglFramebuffer[X]=[];for(let Y=0;Y<S.mipmaps.length;Y++)O.__webglFramebuffer[X][Y]=i.createFramebuffer()}else O.__webglFramebuffer[X]=i.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){O.__webglFramebuffer=[];for(let X=0;X<S.mipmaps.length;X++)O.__webglFramebuffer[X]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(lt)for(let X=0,Y=Q.length;X<Y;X++){let yt=n.get(Q[X]);yt.__webglTexture===void 0&&(yt.__webglTexture=i.createTexture(),a.memory.textures++)}if(w.samples>0&&wt(w)===!1){O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let X=0;X<Q.length;X++){let Y=Q[X];O.__webglColorRenderbuffer[X]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[X]);let yt=r.convert(Y.format,Y.colorSpace),Tt=r.convert(Y.type),ht=M(Y.internalFormat,yt,Tt,Y.normalized,Y.colorSpace,w.isXRRenderTarget===!0),ot=qt(w);i.renderbufferStorageMultisample(i.RENDERBUFFER,ot,ht,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+X,i.RENDERBUFFER,O.__webglColorRenderbuffer[X])}i.bindRenderbuffer(i.RENDERBUFFER,null),w.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),ce(O.__webglDepthRenderbuffer,w,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(rt){e.bindTexture(i.TEXTURE_CUBE_MAP,j.__webglTexture),Ot(i.TEXTURE_CUBE_MAP,S);for(let X=0;X<6;X++)if(S.mipmaps&&S.mipmaps.length>0)for(let Y=0;Y<S.mipmaps.length;Y++)Nt(O.__webglFramebuffer[X][Y],w,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Y);else Nt(O.__webglFramebuffer[X],w,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0);g(S)&&x(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(lt){for(let X=0,Y=Q.length;X<Y;X++){let yt=Q[X],Tt=n.get(yt),ht=i.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(ht=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ht,Tt.__webglTexture),Ot(ht,yt),Nt(O.__webglFramebuffer,w,yt,i.COLOR_ATTACHMENT0+X,ht,0),g(yt)&&x(ht)}e.unbindTexture()}else{let X=i.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(X=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(X,j.__webglTexture),Ot(X,S),S.mipmaps&&S.mipmaps.length>0)for(let Y=0;Y<S.mipmaps.length;Y++)Nt(O.__webglFramebuffer[Y],w,S,i.COLOR_ATTACHMENT0,X,Y);else Nt(O.__webglFramebuffer,w,S,i.COLOR_ATTACHMENT0,X,0);g(S)&&x(X),e.unbindTexture()}w.depthBuffer&&Z(w)}function _t(w){let S=w.textures;for(let O=0,j=S.length;O<j;O++){let Q=S[O];if(g(Q)){let rt=v(w),lt=n.get(Q).__webglTexture;e.bindTexture(rt,lt),x(rt),e.unbindTexture()}}}let ft=[],kt=[];function L(w){if(w.samples>0){if(wt(w)===!1){let S=w.textures,O=w.width,j=w.height,Q=i.COLOR_BUFFER_BIT,rt=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,lt=n.get(w),X=S.length>1;if(X)for(let yt=0;yt<S.length;yt++)e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,lt.__webglMultisampledFramebuffer);let Y=w.texture.mipmaps;Y&&Y.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,lt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,lt.__webglFramebuffer);for(let yt=0;yt<S.length;yt++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),X){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,lt.__webglColorRenderbuffer[yt]);let Tt=n.get(S[yt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Tt,0)}i.blitFramebuffer(0,0,O,j,0,0,O,j,Q,i.NEAREST),c===!0&&(ft.length=0,kt.length=0,ft.push(i.COLOR_ATTACHMENT0+yt),w.depthBuffer&&w.resolveDepthBuffer===!1&&(ft.push(rt),kt.push(rt),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,kt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ft))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),X)for(let yt=0;yt<S.length;yt++){e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.RENDERBUFFER,lt.__webglColorRenderbuffer[yt]);let Tt=n.get(S[yt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.TEXTURE_2D,Tt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,lt.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&c){let S=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function qt(w){return Math.min(s.maxSamples,w.samples)}function wt(w){let S=n.get(w);return w.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Gt(w){let S=a.render.frame;h.get(w)!==S&&(h.set(w,S),w.update())}function st(w,S){let O=w.colorSpace,j=w.format,Q=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||O!==$r&&O!==Ii&&(ie.getTransfer(O)===pe?(j!==mn||Q!==sn)&&Ut("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ft("WebGLTextures: Unsupported texture color space:",O)),S}function fe(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(l.width=w.naturalWidth||w.width,l.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(l.width=w.displayWidth,l.height=w.displayHeight):(l.width=w.width,l.height=w.height),l}this.allocateTextureUnit=z,this.resetTextureUnits=B,this.getTextureUnits=G,this.setTextureUnits=N,this.setTexture2D=J,this.setTexture2DArray=tt,this.setTexture3D=dt,this.setTextureCube=pt,this.rebindTextures=it,this.setupRenderTarget=K,this.updateRenderTargetMipmap=_t,this.updateMultisampleRenderTarget=L,this.setupDepthRenderbuffer=Z,this.setupFrameBufferTexture=Nt,this.useMultisampledRTT=wt,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function Ty(i,t){function e(n,s=Ii){let r,a=ie.getTransfer(s);if(n===sn)return i.UNSIGNED_BYTE;if(n===yc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Mc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===$h)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ca)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===jh)return i.BYTE;if(n===Yh)return i.SHORT;if(n===pr)return i.UNSIGNED_SHORT;if(n===vc)return i.INT;if(n===un)return i.UNSIGNED_INT;if(n===wn)return i.FLOAT;if(n===Ze)return i.HALF_FLOAT;if(n===Zh)return i.ALPHA;if(n===Ra)return i.RGB;if(n===mn)return i.RGBA;if(n===ni)return i.DEPTH_COMPONENT;if(n===ns)return i.DEPTH_STENCIL;if(n===Ri)return i.RED;if(n===gr)return i.RED_INTEGER;if(n===is)return i.RG;if(n===bc)return i.RG_INTEGER;if(n===Sc)return i.RGBA_INTEGER;if(n===Ia||n===Pa||n===La||n===Da)if(a===pe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ia)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===La)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Da)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ia)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===La)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Da)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Tc||n===Ac||n===Ec||n===wc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Tc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ac)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ec)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===wc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Cc||n===Rc||n===Ic||n===Pc||n===Lc||n===Ua||n===Dc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Cc||n===Rc)return a===pe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ic)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Pc)return r.COMPRESSED_R11_EAC;if(n===Lc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ua)return r.COMPRESSED_RG11_EAC;if(n===Dc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Uc||n===Nc||n===Fc||n===Oc||n===Bc||n===zc||n===Vc||n===kc||n===Gc||n===Hc||n===Wc||n===Xc||n===qc||n===jc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Uc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Nc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Fc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Oc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Bc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===zc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Vc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===kc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Gc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Hc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Wc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Xc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===qc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===jc)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Yc||n===$c||n===Zc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Yc)return a===pe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===$c)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Zc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Jc||n===Kc||n===Na||n===Qc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Jc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Kc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Na)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Qc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===mr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Ay=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ey=`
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

}`,xu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new ra(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new ve({vertexShader:Ay,fragmentShader:Ey,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Yt(new pn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},_u=class extends ii{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,m=null,_=typeof XRWebGLBinding<"u",p=new xu,g={},x=e.getContextAttributes(),v=null,M=null,T=[],b=[],C=new nt,y=null,E=new Ye;E.viewport=new ae;let R=new Ye;R.viewport=new ae;let I=[E,R],D=new pc,B=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let gt=T[$];return gt===void 0&&(gt=new or,T[$]=gt),gt.getTargetRaySpace()},this.getControllerGrip=function($){let gt=T[$];return gt===void 0&&(gt=new or,T[$]=gt),gt.getGripSpace()},this.getHand=function($){let gt=T[$];return gt===void 0&&(gt=new or,T[$]=gt),gt.getHandSpace()};function N($){let gt=b.indexOf($.inputSource);if(gt===-1)return;let at=T[gt];at!==void 0&&(at.update($.inputSource,$.frame,l||a),at.dispatchEvent({type:$.type,data:$.inputSource}))}function z(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",V);for(let $=0;$<T.length;$++){let gt=b[$];gt!==null&&(b[$]=null,T[$].disconnect(gt))}B=null,G=null,p.reset();for(let $ in g)delete g[$];t.setRenderTarget(v),f=null,d=null,u=null,s=null,M=null,Ot.stop(),n.isPresenting=!1,t.setPixelRatio(y),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&Ut("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,n.isPresenting===!0&&Ut("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function($){l=$},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(v=t.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",z),s.addEventListener("inputsourceschange",V),x.xrCompatible!==!0&&await e.makeXRCompatible(),y=t.getPixelRatio(),t.getSize(C),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let at=null,It=null,Bt=null;x.depth&&(Bt=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,at=x.stencil?ns:ni,It=x.stencil?mr:un);let Nt={colorFormat:e.RGBA8,depthFormat:Bt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Nt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),M=new Ae(d.textureWidth,d.textureHeight,{format:mn,type:sn,depthTexture:new Sn(d.textureWidth,d.textureHeight,It,void 0,void 0,void 0,void 0,void 0,void 0,at),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let at={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,at),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new Ae(f.framebufferWidth,f.framebufferHeight,{format:mn,type:sn,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Ot.setContext(s),Ot.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function V($){for(let gt=0;gt<$.removed.length;gt++){let at=$.removed[gt],It=b.indexOf(at);It>=0&&(b[It]=null,T[It].disconnect(at))}for(let gt=0;gt<$.added.length;gt++){let at=$.added[gt],It=b.indexOf(at);if(It===-1){for(let Nt=0;Nt<T.length;Nt++)if(Nt>=b.length){b.push(at),It=Nt;break}else if(b[Nt]===null){b[Nt]=at,It=Nt;break}if(It===-1)break}let Bt=T[It];Bt&&Bt.connect(at)}}let J=new P,tt=new P;function dt($,gt,at){J.setFromMatrixPosition(gt.matrixWorld),tt.setFromMatrixPosition(at.matrixWorld);let It=J.distanceTo(tt),Bt=gt.projectionMatrix.elements,Nt=at.projectionMatrix.elements,ce=Bt[14]/(Bt[10]-1),Vt=Bt[14]/(Bt[10]+1),Z=(Bt[9]+1)/Bt[5],it=(Bt[9]-1)/Bt[5],K=(Bt[8]-1)/Bt[0],_t=(Nt[8]+1)/Nt[0],ft=ce*K,kt=ce*_t,L=It/(-K+_t),qt=L*-K;if(gt.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(qt),$.translateZ(L),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Bt[10]===-1)$.projectionMatrix.copy(gt.projectionMatrix),$.projectionMatrixInverse.copy(gt.projectionMatrixInverse);else{let wt=ce+L,Gt=Vt+L,st=ft-qt,fe=kt+(It-qt),w=Z*Vt/Gt*wt,S=it*Vt/Gt*wt;$.projectionMatrix.makePerspective(st,fe,w,S,wt,Gt),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function pt($,gt){gt===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(gt.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let gt=$.near,at=$.far;p.texture!==null&&(p.depthNear>0&&(gt=p.depthNear),p.depthFar>0&&(at=p.depthFar)),D.near=R.near=E.near=gt,D.far=R.far=E.far=at,(B!==D.near||G!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),B=D.near,G=D.far),D.layers.mask=$.layers.mask|6,E.layers.mask=D.layers.mask&-5,R.layers.mask=D.layers.mask&-3;let It=$.parent,Bt=D.cameras;pt(D,It);for(let Nt=0;Nt<Bt.length;Nt++)pt(Bt[Nt],It);Bt.length===2?dt(D,E,R):D.projectionMatrix.copy(E.projectionMatrix),Et($,D,It)};function Et($,gt,at){at===null?$.matrix.copy(gt.matrixWorld):($.matrix.copy(at.matrixWorld),$.matrix.invert(),$.matrix.multiply(gt.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(gt.projectionMatrix),$.projectionMatrixInverse.copy(gt.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=rr*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function($){c=$,d!==null&&(d.fixedFoveation=$),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=$)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(D)},this.getCameraTexture=function($){return g[$]};let Xt=null;function se($,gt){if(h=gt.getViewerPose(l||a),m=gt,h!==null){let at=h.views;f!==null&&(t.setRenderTargetFramebuffer(M,f.framebuffer),t.setRenderTarget(M));let It=!1;at.length!==D.cameras.length&&(D.cameras.length=0,It=!0);for(let Vt=0;Vt<at.length;Vt++){let Z=at[Vt],it=null;if(f!==null)it=f.getViewport(Z);else{let _t=u.getViewSubImage(d,Z);it=_t.viewport,Vt===0&&(t.setRenderTargetTextures(M,_t.colorTexture,_t.depthStencilTexture),t.setRenderTarget(M))}let K=I[Vt];K===void 0&&(K=new Ye,K.layers.enable(Vt),K.viewport=new ae,I[Vt]=K),K.matrix.fromArray(Z.transform.matrix),K.matrix.decompose(K.position,K.quaternion,K.scale),K.projectionMatrix.fromArray(Z.projectionMatrix),K.projectionMatrixInverse.copy(K.projectionMatrix).invert(),K.viewport.set(it.x,it.y,it.width,it.height),Vt===0&&(D.matrix.copy(K.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),It===!0&&D.cameras.push(K)}let Bt=s.enabledFeatures;if(Bt&&Bt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){u=n.getBinding();let Vt=u.getDepthInformation(at[0]);Vt&&Vt.isValid&&Vt.texture&&p.init(Vt,s.renderState)}if(Bt&&Bt.includes("camera-access")&&_){t.state.unbindTexture(),u=n.getBinding();for(let Vt=0;Vt<at.length;Vt++){let Z=at[Vt].camera;if(Z){let it=g[Z];it||(it=new ra,g[Z]=it);let K=u.getCameraImage(Z);it.sourceTexture=K}}}}for(let at=0;at<T.length;at++){let It=b[at],Bt=T[at];It!==null&&Bt!==void 0&&Bt.update(It,gt,l||a)}Xt&&Xt($,gt),gt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:gt}),m=null}let Ot=new jf;Ot.setAnimationLoop(se),this.setAnimationLoop=function($){Xt=$},this.dispose=function(){}}},wy=new zt,Qf=new Ht;Qf.set(-1,0,0,0,1,0,0,0,1);function Cy(i,t){function e(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,tu(i)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,x,v,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),u(p,g)):g.isMeshPhongMaterial?(r(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),d(p,g),g.isMeshPhysicalMaterial&&f(p,g,M)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),_(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?c(p,g,x,v):g.isSpriteMaterial?l(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,e(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===Ve&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,e(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===Ve&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,e(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,e(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let x=t.get(g),v=x.envMap,M=x.envMapRotation;v&&(p.envMap.value=v,p.envMapRotation.value.setFromMatrix4(wy.makeRotationFromEuler(M)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Qf),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function c(p,g,x,v){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*x,p.scale.value=v*.5,g.map&&(p.map.value=g.map,e(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function l(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function u(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function d(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function f(p,g,x){p.ior.value=g.ior,g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Ve&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=x.texture,p.transmissionSamplerSize.value.set(x.width,x.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function _(p,g){let x=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(x.matrixWorld),p.nearDistance.value=x.shadow.camera.near,p.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Ry(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(x,v){let M=v.program;n.uniformBlockBinding(x,M)}function l(x,v){let M=s[x.id];M===void 0&&(m(x),M=h(x),s[x.id]=M,x.addEventListener("dispose",p));let T=v.program;n.updateUBOMapping(x,T);let b=t.render.frame;r[x.id]!==b&&(d(x),r[x.id]=b)}function h(x){let v=u();x.__bindingPointIndex=v;let M=i.createBuffer(),T=x.__size,b=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,T,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,M),M}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return Ft("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){let v=s[x.id],M=x.uniforms,T=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let b=0,C=M.length;b<C;b++){let y=Array.isArray(M[b])?M[b]:[M[b]];for(let E=0,R=y.length;E<R;E++){let I=y[E];if(f(I,b,E,T)===!0){let D=I.__offset,B=Array.isArray(I.value)?I.value:[I.value],G=0;for(let N=0;N<B.length;N++){let z=B[N],V=_(z);typeof z=="number"||typeof z=="boolean"?(I.__data[0]=z,i.bufferSubData(i.UNIFORM_BUFFER,D+G,I.__data)):z.isMatrix3?(I.__data[0]=z.elements[0],I.__data[1]=z.elements[1],I.__data[2]=z.elements[2],I.__data[3]=0,I.__data[4]=z.elements[3],I.__data[5]=z.elements[4],I.__data[6]=z.elements[5],I.__data[7]=0,I.__data[8]=z.elements[6],I.__data[9]=z.elements[7],I.__data[10]=z.elements[8],I.__data[11]=0):ArrayBuffer.isView(z)?I.__data.set(new z.constructor(z.buffer,z.byteOffset,I.__data.length)):(z.toArray(I.__data,G),G+=V.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,D,I.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(x,v,M,T){let b=x.value,C=v+"_"+M;if(T[C]===void 0)return typeof b=="number"||typeof b=="boolean"?T[C]=b:ArrayBuffer.isView(b)?T[C]=b.slice():T[C]=b.clone(),!0;{let y=T[C];if(typeof b=="number"||typeof b=="boolean"){if(y!==b)return T[C]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(y.equals(b)===!1)return y.copy(b),!0}}return!1}function m(x){let v=x.uniforms,M=0,T=16;for(let C=0,y=v.length;C<y;C++){let E=Array.isArray(v[C])?v[C]:[v[C]];for(let R=0,I=E.length;R<I;R++){let D=E[R],B=Array.isArray(D.value)?D.value:[D.value];for(let G=0,N=B.length;G<N;G++){let z=B[G],V=_(z),J=M%T,tt=J%V.boundary,dt=J+tt;M+=tt,dt!==0&&T-dt<V.storage&&(M+=T-dt),D.__data=new Float32Array(V.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=M,M+=V.storage}}}let b=M%T;return b>0&&(M+=T-b),x.__size=M,x.__cache={},this}function _(x){let v={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(v.boundary=4,v.storage=4):x.isVector2?(v.boundary=8,v.storage=8):x.isVector3||x.isColor?(v.boundary=16,v.storage=12):x.isVector4?(v.boundary=16,v.storage=16):x.isMatrix3?(v.boundary=48,v.storage=48):x.isMatrix4?(v.boundary=64,v.storage=64):x.isTexture?Ut("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(v.boundary=16,v.storage=x.byteLength):Ut("WebGLRenderer: Unsupported uniform value type.",x),v}function p(x){let v=x.target;v.removeEventListener("dispose",p);let M=a.indexOf(v.__bindingPointIndex);a.splice(M,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function g(){for(let x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:c,update:l,dispose:g}}var Iy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ai=null;function Py(){return ai===null&&(ai=new Xn(Iy,16,16,is,Ze),ai.name="DFG_LUT",ai.minFilter=re,ai.magFilter=re,ai.wrapS=ti,ai.wrapT=ti,ai.generateMipmaps=!1,ai.needsUpdate=!0),ai}var rl=class{constructor(t={}){let{canvas:e=pf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=sn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let _=f,p=new Set([Sc,bc,gr]),g=new Set([sn,un,pr,mr,yc,Mc]),x=new Uint32Array(4),v=new Int32Array(4),M=new P,T=null,b=null,C=[],y=[],E=null;this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=qn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,I=!1,D=null;this._outputColorSpace=Ue;let B=0,G=0,N=null,z=-1,V=null,J=new ae,tt=new ae,dt=null,pt=new Mt(0),Et=0,Xt=e.width,se=e.height,Ot=1,$=null,gt=null,at=new ae(0,0,Xt,se),It=new ae(0,0,Xt,se),Bt=!1,Nt=new Un,ce=!1,Vt=!1,Z=new zt,it=new P,K=new ae,_t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ft=!1;function kt(){return N===null?Ot:1}let L=n;function qt(A,F){return e.getContext(A,F)}try{let A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"184"}`),e.addEventListener("webglcontextlost",et,!1),e.addEventListener("webglcontextrestored",Pt,!1),e.addEventListener("webglcontextcreationerror",Zt,!1),L===null){let F="webgl2";if(L=qt(F,A),L===null)throw qt(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw Ft("WebGLRenderer: "+A.message),A}let wt,Gt,st,fe,w,S,O,j,Q,rt,lt,X,Y,yt,Tt,ht,ot,jt,Kt,ue,U,ct,q;function bt(){wt=new B_(L),wt.init(),U=new Ty(L,wt),Gt=new I_(L,wt,t,U),st=new by(L,wt),Gt.reversedDepthBuffer&&d&&st.buffers.depth.setReversed(!0),fe=new k_(L),w=new cy,S=new Sy(L,wt,st,w,Gt,U,fe),O=new O_(R),j=new X0(L),ct=new C_(L,j),Q=new z_(L,j,fe,ct),rt=new H_(L,Q,j,ct,fe),jt=new G_(L,Gt,S),Tt=new P_(w),lt=new oy(R,O,wt,Gt,ct,Tt),X=new Cy(R,w),Y=new hy,yt=new gy(wt),ot=new w_(R,O,st,rt,m,c),ht=new My(R,rt,Gt),q=new Ry(L,fe,Gt,st),Kt=new R_(L,wt,fe),ue=new V_(L,wt,fe),fe.programs=lt.programs,R.capabilities=Gt,R.extensions=wt,R.properties=w,R.renderLists=Y,R.shadowMap=ht,R.state=st,R.info=fe}bt(),_!==sn&&(E=new X_(_,e.width,e.height,s,r));let ut=new _u(R,L);this.xr=ut,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let A=wt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=wt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return Ot},this.setPixelRatio=function(A){A!==void 0&&(Ot=A,this.setSize(Xt,se,!1))},this.getSize=function(A){return A.set(Xt,se)},this.setSize=function(A,F,W=!0){if(ut.isPresenting){Ut("WebGLRenderer: Can't change size while VR device is presenting.");return}Xt=A,se=F,e.width=Math.floor(A*Ot),e.height=Math.floor(F*Ot),W===!0&&(e.style.width=A+"px",e.style.height=F+"px"),E!==null&&E.setSize(e.width,e.height),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(Xt*Ot,se*Ot).floor()},this.setDrawingBufferSize=function(A,F,W){Xt=A,se=F,Ot=W,e.width=Math.floor(A*W),e.height=Math.floor(F*W),this.setViewport(0,0,A,F)},this.setEffects=function(A){if(_===sn){Ft("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let F=0;F<A.length;F++)if(A[F].isOutputPass===!0){Ut("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(J)},this.getViewport=function(A){return A.copy(at)},this.setViewport=function(A,F,W,k){A.isVector4?at.set(A.x,A.y,A.z,A.w):at.set(A,F,W,k),st.viewport(J.copy(at).multiplyScalar(Ot).round())},this.getScissor=function(A){return A.copy(It)},this.setScissor=function(A,F,W,k){A.isVector4?It.set(A.x,A.y,A.z,A.w):It.set(A,F,W,k),st.scissor(tt.copy(It).multiplyScalar(Ot).round())},this.getScissorTest=function(){return Bt},this.setScissorTest=function(A){st.setScissorTest(Bt=A)},this.setOpaqueSort=function(A){$=A},this.setTransparentSort=function(A){gt=A},this.getClearColor=function(A){return A.copy(ot.getClearColor())},this.setClearColor=function(){ot.setClearColor(...arguments)},this.getClearAlpha=function(){return ot.getClearAlpha()},this.setClearAlpha=function(){ot.setClearAlpha(...arguments)},this.clear=function(A=!0,F=!0,W=!0){let k=0;if(A){let H=!1;if(N!==null){let vt=N.texture.format;H=p.has(vt)}if(H){let vt=N.texture.type,At=g.has(vt),xt=ot.getClearColor(),Ct=ot.getClearAlpha(),Lt=xt.r,Jt=xt.g,te=xt.b;At?(x[0]=Lt,x[1]=Jt,x[2]=te,x[3]=Ct,L.clearBufferuiv(L.COLOR,0,x)):(v[0]=Lt,v[1]=Jt,v[2]=te,v[3]=Ct,L.clearBufferiv(L.COLOR,0,v))}else k|=L.COLOR_BUFFER_BIT}F&&(k|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(k|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&L.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),D=A},this.dispose=function(){e.removeEventListener("webglcontextlost",et,!1),e.removeEventListener("webglcontextrestored",Pt,!1),e.removeEventListener("webglcontextcreationerror",Zt,!1),ot.dispose(),Y.dispose(),yt.dispose(),w.dispose(),O.dispose(),rt.dispose(),ct.dispose(),q.dispose(),lt.dispose(),ut.dispose(),ut.removeEventListener("sessionstart",nd),ut.removeEventListener("sessionend",id),_s.stop()};function et(A){A.preventDefault(),Jr("WebGLRenderer: Context Lost."),I=!0}function Pt(){Jr("WebGLRenderer: Context Restored."),I=!1;let A=fe.autoReset,F=ht.enabled,W=ht.autoUpdate,k=ht.needsUpdate,H=ht.type;bt(),fe.autoReset=A,ht.enabled=F,ht.autoUpdate=W,ht.needsUpdate=k,ht.type=H}function Zt(A){Ft("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Fe(A){let F=A.target;F.removeEventListener("dispose",Fe),xe(F)}function xe(A){xi(A),w.remove(A)}function xi(A){let F=w.get(A).programs;F!==void 0&&(F.forEach(function(W){lt.releaseProgram(W)}),A.isShaderMaterial&&lt.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,W,k,H,vt){F===null&&(F=_t);let At=H.isMesh&&H.matrixWorld.determinant()<0,xt=_m(A,F,W,k,H);st.setMaterial(k,At);let Ct=W.index,Lt=1;if(k.wireframe===!0){if(Ct=Q.getWireframeAttribute(W),Ct===void 0)return;Lt=2}let Jt=W.drawRange,te=W.attributes.position,Dt=Jt.start*Lt,_e=(Jt.start+Jt.count)*Lt;vt!==null&&(Dt=Math.max(Dt,vt.start*Lt),_e=Math.min(_e,(vt.start+vt.count)*Lt)),Ct!==null?(Dt=Math.max(Dt,0),_e=Math.min(_e,Ct.count)):te!=null&&(Dt=Math.max(Dt,0),_e=Math.min(_e,te.count));let Oe=_e-Dt;if(Oe<0||Oe===1/0)return;ct.setup(H,k,xt,W,Ct);let De,Me=Kt;if(Ct!==null&&(De=j.get(Ct),Me=ue,Me.setIndex(De)),H.isMesh)k.wireframe===!0?(st.setLineWidth(k.wireframeLinewidth*kt()),Me.setMode(L.LINES)):Me.setMode(L.TRIANGLES);else if(H.isLine){let Je=k.linewidth;Je===void 0&&(Je=1),st.setLineWidth(Je*kt()),H.isLineSegments?Me.setMode(L.LINES):H.isLineLoop?Me.setMode(L.LINE_LOOP):Me.setMode(L.LINE_STRIP)}else H.isPoints?Me.setMode(L.POINTS):H.isSprite&&Me.setMode(L.TRIANGLES);if(H.isBatchedMesh)if(wt.get("WEBGL_multi_draw"))Me.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Je=H._multiDrawStarts,St=H._multiDrawCounts,vn=H._multiDrawCount,le=Ct?j.get(Ct).bytesPerElement:1,Pn=w.get(k).currentProgram.getUniforms();for(let Kn=0;Kn<vn;Kn++)Pn.setValue(L,"_gl_DrawID",Kn),Me.render(Je[Kn]/le,St[Kn])}else if(H.isInstancedMesh)Me.renderInstances(Dt,Oe,H.count);else if(W.isInstancedBufferGeometry){let Je=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,St=Math.min(W.instanceCount,Je);Me.renderInstances(Dt,Oe,St)}else Me.render(Dt,Oe)};function Jn(A,F,W){A.transparent===!0&&A.side===ne&&A.forceSinglePass===!1?(A.side=Ve,A.needsUpdate=!0,so(A,F,W),A.side=Ti,A.needsUpdate=!0,so(A,F,W),A.side=ne):so(A,F,W)}this.compile=function(A,F,W=null){W===null&&(W=A),b=yt.get(W),b.init(F),y.push(b),W.traverseVisible(function(H){H.isLight&&H.layers.test(F.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),A!==W&&A.traverseVisible(function(H){H.isLight&&H.layers.test(F.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),b.setupLights();let k=new Set;return A.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let vt=H.material;if(vt)if(Array.isArray(vt))for(let At=0;At<vt.length;At++){let xt=vt[At];Jn(xt,W,H),k.add(xt)}else Jn(vt,W,H),k.add(vt)}),b=y.pop(),k},this.compileAsync=function(A,F,W=null){let k=this.compile(A,F,W);return new Promise(H=>{function vt(){if(k.forEach(function(At){w.get(At).currentProgram.isReady()&&k.delete(At)}),k.size===0){H(A);return}setTimeout(vt,10)}wt.get("KHR_parallel_shader_compile")!==null?vt():setTimeout(vt,10)})};let Yl=null;function gm(A){Yl&&Yl(A)}function nd(){_s.stop()}function id(){_s.start()}let _s=new jf;_s.setAnimationLoop(gm),typeof self<"u"&&_s.setContext(self),this.setAnimationLoop=function(A){Yl=A,ut.setAnimationLoop(A),A===null?_s.stop():_s.start()},ut.addEventListener("sessionstart",nd),ut.addEventListener("sessionend",id),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){Ft("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;D!==null&&D.renderStart(A,F);let W=ut.enabled===!0&&ut.isPresenting===!0,k=E!==null&&(N===null||W)&&E.begin(R,N);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),ut.enabled===!0&&ut.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(ut.cameraAutoUpdate===!0&&ut.updateCamera(F),F=ut.getCamera()),A.isScene===!0&&A.onBeforeRender(R,A,F,N),b=yt.get(A,y.length),b.init(F),b.state.textureUnits=S.getTextureUnits(),y.push(b),Z.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Nt.setFromProjectionMatrix(Z,Hn,F.reversedDepth),Vt=this.localClippingEnabled,ce=Tt.init(this.clippingPlanes,Vt),T=Y.get(A,C.length),T.init(),C.push(T),ut.enabled===!0&&ut.isPresenting===!0){let At=R.xr.getDepthSensingMesh();At!==null&&$l(At,F,-1/0,R.sortObjects)}$l(A,F,0,R.sortObjects),T.finish(),R.sortObjects===!0&&T.sort($,gt),ft=ut.enabled===!1||ut.isPresenting===!1||ut.hasDepthSensing()===!1,ft&&ot.addToRenderList(T,A),this.info.render.frame++,ce===!0&&Tt.beginShadows();let H=b.state.shadowsArray;if(ht.render(H,A,F),ce===!0&&Tt.endShadows(),this.info.autoReset===!0&&this.info.reset(),(k&&E.hasRenderPass())===!1){let At=T.opaque,xt=T.transmissive;if(b.setupLights(),F.isArrayCamera){let Ct=F.cameras;if(xt.length>0)for(let Lt=0,Jt=Ct.length;Lt<Jt;Lt++){let te=Ct[Lt];rd(At,xt,A,te)}ft&&ot.render(A);for(let Lt=0,Jt=Ct.length;Lt<Jt;Lt++){let te=Ct[Lt];sd(T,A,te,te.viewport)}}else xt.length>0&&rd(At,xt,A,F),ft&&ot.render(A),sd(T,A,F)}N!==null&&G===0&&(S.updateMultisampleRenderTarget(N),S.updateRenderTargetMipmap(N)),k&&E.end(R),A.isScene===!0&&A.onAfterRender(R,A,F),ct.resetDefaultState(),z=-1,V=null,y.pop(),y.length>0?(b=y[y.length-1],S.setTextureUnits(b.state.textureUnits),ce===!0&&Tt.setGlobalState(R.clippingPlanes,b.state.camera)):b=null,C.pop(),C.length>0?T=C[C.length-1]:T=null,D!==null&&D.renderEnd()};function $l(A,F,W,k){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)W=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLightProbeGrid)b.pushLightProbeGrid(A);else if(A.isLight)b.pushLight(A),A.castShadow&&b.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||Nt.intersectsSprite(A)){k&&K.setFromMatrixPosition(A.matrixWorld).applyMatrix4(Z);let At=rt.update(A),xt=A.material;xt.visible&&T.push(A,At,xt,W,K.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||Nt.intersectsObject(A))){let At=rt.update(A),xt=A.material;if(k&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),K.copy(A.boundingSphere.center)):(At.boundingSphere===null&&At.computeBoundingSphere(),K.copy(At.boundingSphere.center)),K.applyMatrix4(A.matrixWorld).applyMatrix4(Z)),Array.isArray(xt)){let Ct=At.groups;for(let Lt=0,Jt=Ct.length;Lt<Jt;Lt++){let te=Ct[Lt],Dt=xt[te.materialIndex];Dt&&Dt.visible&&T.push(A,At,Dt,W,K.z,te)}}else xt.visible&&T.push(A,At,xt,W,K.z,null)}}let vt=A.children;for(let At=0,xt=vt.length;At<xt;At++)$l(vt[At],F,W,k)}function sd(A,F,W,k){let{opaque:H,transmissive:vt,transparent:At}=A;b.setupLightsView(W),ce===!0&&Tt.setGlobalState(R.clippingPlanes,W),k&&st.viewport(J.copy(k)),H.length>0&&io(H,F,W),vt.length>0&&io(vt,F,W),At.length>0&&io(At,F,W),st.buffers.depth.setTest(!0),st.buffers.depth.setMask(!0),st.buffers.color.setMask(!0),st.setPolygonOffset(!1)}function rd(A,F,W,k){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[k.id]===void 0){let Dt=wt.has("EXT_color_buffer_half_float")||wt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[k.id]=new Ae(1,1,{generateMipmaps:!0,type:Dt?Ze:sn,minFilter:En,samples:Math.max(4,Gt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ie.workingColorSpace})}let vt=b.state.transmissionRenderTarget[k.id],At=k.viewport||J;vt.setSize(At.z*R.transmissionResolutionScale,At.w*R.transmissionResolutionScale);let xt=R.getRenderTarget(),Ct=R.getActiveCubeFace(),Lt=R.getActiveMipmapLevel();R.setRenderTarget(vt),R.getClearColor(pt),Et=R.getClearAlpha(),Et<1&&R.setClearColor(16777215,.5),R.clear(),ft&&ot.render(W);let Jt=R.toneMapping;R.toneMapping=qn;let te=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),b.setupLightsView(k),ce===!0&&Tt.setGlobalState(R.clippingPlanes,k),io(A,W,k),S.updateMultisampleRenderTarget(vt),S.updateRenderTargetMipmap(vt),wt.has("WEBGL_multisampled_render_to_texture")===!1){let Dt=!1;for(let _e=0,Oe=F.length;_e<Oe;_e++){let De=F[_e],{object:Me,geometry:Je,material:St,group:vn}=De;if(St.side===ne&&Me.layers.test(k.layers)){let le=St.side;St.side=Ve,St.needsUpdate=!0,ad(Me,W,k,Je,St,vn),St.side=le,St.needsUpdate=!0,Dt=!0}}Dt===!0&&(S.updateMultisampleRenderTarget(vt),S.updateRenderTargetMipmap(vt))}R.setRenderTarget(xt,Ct,Lt),R.setClearColor(pt,Et),te!==void 0&&(k.viewport=te),R.toneMapping=Jt}function io(A,F,W){let k=F.isScene===!0?F.overrideMaterial:null;for(let H=0,vt=A.length;H<vt;H++){let At=A[H],{object:xt,geometry:Ct,group:Lt}=At,Jt=At.material;Jt.allowOverride===!0&&k!==null&&(Jt=k),xt.layers.test(W.layers)&&ad(xt,F,W,Ct,Jt,Lt)}}function ad(A,F,W,k,H,vt){A.onBeforeRender(R,F,W,k,H,vt),A.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),H.onBeforeRender(R,F,W,k,A,vt),H.transparent===!0&&H.side===ne&&H.forceSinglePass===!1?(H.side=Ve,H.needsUpdate=!0,R.renderBufferDirect(W,F,k,H,A,vt),H.side=Ti,H.needsUpdate=!0,R.renderBufferDirect(W,F,k,H,A,vt),H.side=ne):R.renderBufferDirect(W,F,k,H,A,vt),A.onAfterRender(R,F,W,k,H,vt)}function so(A,F,W){F.isScene!==!0&&(F=_t);let k=w.get(A),H=b.state.lights,vt=b.state.shadowsArray,At=H.state.version,xt=lt.getParameters(A,H.state,vt,F,W,b.state.lightProbeGridArray),Ct=lt.getProgramCacheKey(xt),Lt=k.programs;k.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?F.environment:null,k.fog=F.fog;let Jt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;k.envMap=O.get(A.envMap||k.environment,Jt),k.envMapRotation=k.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,Lt===void 0&&(A.addEventListener("dispose",Fe),Lt=new Map,k.programs=Lt);let te=Lt.get(Ct);if(te!==void 0){if(k.currentProgram===te&&k.lightsStateVersion===At)return cd(A,xt),te}else xt.uniforms=lt.getUniforms(A),D!==null&&A.isNodeMaterial&&D.build(A,W,xt),A.onBeforeCompile(xt,R),te=lt.acquireProgram(xt,Ct),Lt.set(Ct,te),k.uniforms=xt.uniforms;let Dt=k.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Dt.clippingPlanes=Tt.uniform),cd(A,xt),k.needsLights=ym(A),k.lightsStateVersion=At,k.needsLights&&(Dt.ambientLightColor.value=H.state.ambient,Dt.lightProbe.value=H.state.probe,Dt.directionalLights.value=H.state.directional,Dt.directionalLightShadows.value=H.state.directionalShadow,Dt.spotLights.value=H.state.spot,Dt.spotLightShadows.value=H.state.spotShadow,Dt.rectAreaLights.value=H.state.rectArea,Dt.ltc_1.value=H.state.rectAreaLTC1,Dt.ltc_2.value=H.state.rectAreaLTC2,Dt.pointLights.value=H.state.point,Dt.pointLightShadows.value=H.state.pointShadow,Dt.hemisphereLights.value=H.state.hemi,Dt.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Dt.spotLightMatrix.value=H.state.spotLightMatrix,Dt.spotLightMap.value=H.state.spotLightMap,Dt.pointShadowMatrix.value=H.state.pointShadowMatrix),k.lightProbeGrid=b.state.lightProbeGridArray.length>0,k.currentProgram=te,k.uniformsList=null,te}function od(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=yr.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function cd(A,F){let W=w.get(A);W.outputColorSpace=F.outputColorSpace,W.batching=F.batching,W.batchingColor=F.batchingColor,W.instancing=F.instancing,W.instancingColor=F.instancingColor,W.instancingMorph=F.instancingMorph,W.skinning=F.skinning,W.morphTargets=F.morphTargets,W.morphNormals=F.morphNormals,W.morphColors=F.morphColors,W.morphTargetsCount=F.morphTargetsCount,W.numClippingPlanes=F.numClippingPlanes,W.numIntersection=F.numClipIntersection,W.vertexAlphas=F.vertexAlphas,W.vertexTangents=F.vertexTangents,W.toneMapping=F.toneMapping}function xm(A,F){if(A.length===0)return null;if(A.length===1)return A[0].texture!==null?A[0]:null;M.setFromMatrixPosition(F.matrixWorld);for(let W=0,k=A.length;W<k;W++){let H=A[W];if(H.texture!==null&&H.boundingBox.containsPoint(M))return H}return null}function _m(A,F,W,k,H){F.isScene!==!0&&(F=_t),S.resetTextureUnits();let vt=F.fog,At=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?F.environment:null,xt=N===null?R.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:ie.workingColorSpace,Ct=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Lt=O.get(k.envMap||At,Ct),Jt=k.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,te=!!W.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Dt=!!W.morphAttributes.position,_e=!!W.morphAttributes.normal,Oe=!!W.morphAttributes.color,De=qn;k.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(De=R.toneMapping);let Me=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Je=Me!==void 0?Me.length:0,St=w.get(k),vn=b.state.lights;if(ce===!0&&(Vt===!0||A!==V)){let Te=A===V&&k.id===z;Tt.setState(k,A,Te)}let le=!1;k.version===St.__version?(St.needsLights&&St.lightsStateVersion!==vn.state.version||St.outputColorSpace!==xt||H.isBatchedMesh&&St.batching===!1||!H.isBatchedMesh&&St.batching===!0||H.isBatchedMesh&&St.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&St.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&St.instancing===!1||!H.isInstancedMesh&&St.instancing===!0||H.isSkinnedMesh&&St.skinning===!1||!H.isSkinnedMesh&&St.skinning===!0||H.isInstancedMesh&&St.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&St.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&St.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&St.instancingMorph===!1&&H.morphTexture!==null||St.envMap!==Lt||k.fog===!0&&St.fog!==vt||St.numClippingPlanes!==void 0&&(St.numClippingPlanes!==Tt.numPlanes||St.numIntersection!==Tt.numIntersection)||St.vertexAlphas!==Jt||St.vertexTangents!==te||St.morphTargets!==Dt||St.morphNormals!==_e||St.morphColors!==Oe||St.toneMapping!==De||St.morphTargetsCount!==Je||!!St.lightProbeGrid!=b.state.lightProbeGridArray.length>0)&&(le=!0):(le=!0,St.__version=k.version);let Pn=St.currentProgram;le===!0&&(Pn=so(k,F,H),D&&k.isNodeMaterial&&D.onUpdateProgram(k,Pn,St));let Kn=!1,Fi=!1,Vs=!1,be=Pn.getUniforms(),Be=St.uniforms;if(st.useProgram(Pn.program)&&(Kn=!0,Fi=!0,Vs=!0),k.id!==z&&(z=k.id,Fi=!0),St.needsLights){let Te=xm(b.state.lightProbeGridArray,H);St.lightProbeGrid!==Te&&(St.lightProbeGrid=Te,Fi=!0)}if(Kn||V!==A){st.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),be.setValue(L,"projectionMatrix",A.projectionMatrix),be.setValue(L,"viewMatrix",A.matrixWorldInverse);let Bi=be.map.cameraPosition;Bi!==void 0&&Bi.setValue(L,it.setFromMatrixPosition(A.matrixWorld)),Gt.logarithmicDepthBuffer&&be.setValue(L,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&be.setValue(L,"isOrthographic",A.isOrthographicCamera===!0),V!==A&&(V=A,Fi=!0,Vs=!0)}if(St.needsLights&&(vn.state.directionalShadowMap.length>0&&be.setValue(L,"directionalShadowMap",vn.state.directionalShadowMap,S),vn.state.spotShadowMap.length>0&&be.setValue(L,"spotShadowMap",vn.state.spotShadowMap,S),vn.state.pointShadowMap.length>0&&be.setValue(L,"pointShadowMap",vn.state.pointShadowMap,S)),H.isSkinnedMesh){be.setOptional(L,H,"bindMatrix"),be.setOptional(L,H,"bindMatrixInverse");let Te=H.skeleton;Te&&(Te.boneTexture===null&&Te.computeBoneTexture(),be.setValue(L,"boneTexture",Te.boneTexture,S))}H.isBatchedMesh&&(be.setOptional(L,H,"batchingTexture"),be.setValue(L,"batchingTexture",H._matricesTexture,S),be.setOptional(L,H,"batchingIdTexture"),be.setValue(L,"batchingIdTexture",H._indirectTexture,S),be.setOptional(L,H,"batchingColorTexture"),H._colorsTexture!==null&&be.setValue(L,"batchingColorTexture",H._colorsTexture,S));let Oi=W.morphAttributes;if((Oi.position!==void 0||Oi.normal!==void 0||Oi.color!==void 0)&&jt.update(H,W,Pn),(Fi||St.receiveShadow!==H.receiveShadow)&&(St.receiveShadow=H.receiveShadow,be.setValue(L,"receiveShadow",H.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&F.environment!==null&&(Be.envMapIntensity.value=F.environmentIntensity),Be.dfgLUT!==void 0&&(Be.dfgLUT.value=Py()),Fi){if(be.setValue(L,"toneMappingExposure",R.toneMappingExposure),St.needsLights&&vm(Be,Vs),vt&&k.fog===!0&&X.refreshFogUniforms(Be,vt),X.refreshMaterialUniforms(Be,k,Ot,se,b.state.transmissionRenderTarget[A.id]),St.needsLights&&St.lightProbeGrid){let Te=St.lightProbeGrid;Be.probesSH.value=Te.texture,Be.probesMin.value.copy(Te.boundingBox.min),Be.probesMax.value.copy(Te.boundingBox.max),Be.probesResolution.value.copy(Te.resolution)}yr.upload(L,od(St),Be,S)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(yr.upload(L,od(St),Be,S),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&be.setValue(L,"center",H.center),be.setValue(L,"modelViewMatrix",H.modelViewMatrix),be.setValue(L,"normalMatrix",H.normalMatrix),be.setValue(L,"modelMatrix",H.matrixWorld),k.uniformsGroups!==void 0){let Te=k.uniformsGroups;for(let Bi=0,ks=Te.length;Bi<ks;Bi++){let ld=Te[Bi];q.update(ld,Pn),q.bind(ld,Pn)}}return Pn}function vm(A,F){A.ambientLightColor.needsUpdate=F,A.lightProbe.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function ym(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(A,F,W){let k=w.get(A);k.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),w.get(A.texture).__webglTexture=F,w.get(A.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:W,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,F){let W=w.get(A);W.__webglFramebuffer=F,W.__useDefaultFramebuffer=F===void 0};let Mm=L.createFramebuffer();this.setRenderTarget=function(A,F=0,W=0){N=A,B=F,G=W;let k=null,H=!1,vt=!1;if(A){let xt=w.get(A);if(xt.__useDefaultFramebuffer!==void 0){st.bindFramebuffer(L.FRAMEBUFFER,xt.__webglFramebuffer),J.copy(A.viewport),tt.copy(A.scissor),dt=A.scissorTest,st.viewport(J),st.scissor(tt),st.setScissorTest(dt),z=-1;return}else if(xt.__webglFramebuffer===void 0)S.setupRenderTarget(A);else if(xt.__hasExternalTextures)S.rebindTextures(A,w.get(A.texture).__webglTexture,w.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Jt=A.depthTexture;if(xt.__boundDepthTexture!==Jt){if(Jt!==null&&w.has(Jt)&&(A.width!==Jt.image.width||A.height!==Jt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");S.setupDepthRenderbuffer(A)}}let Ct=A.texture;(Ct.isData3DTexture||Ct.isDataArrayTexture||Ct.isCompressedArrayTexture)&&(vt=!0);let Lt=w.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Lt[F])?k=Lt[F][W]:k=Lt[F],H=!0):A.samples>0&&S.useMultisampledRTT(A)===!1?k=w.get(A).__webglMultisampledFramebuffer:Array.isArray(Lt)?k=Lt[W]:k=Lt,J.copy(A.viewport),tt.copy(A.scissor),dt=A.scissorTest}else J.copy(at).multiplyScalar(Ot).floor(),tt.copy(It).multiplyScalar(Ot).floor(),dt=Bt;if(W!==0&&(k=Mm),st.bindFramebuffer(L.FRAMEBUFFER,k)&&st.drawBuffers(A,k),st.viewport(J),st.scissor(tt),st.setScissorTest(dt),H){let xt=w.get(A.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+F,xt.__webglTexture,W)}else if(vt){let xt=F;for(let Ct=0;Ct<A.textures.length;Ct++){let Lt=w.get(A.textures[Ct]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Ct,Lt.__webglTexture,W,xt)}}else if(A!==null&&W!==0){let xt=w.get(A.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,xt.__webglTexture,W)}z=-1},this.readRenderTargetPixels=function(A,F,W,k,H,vt,At,xt=0){if(!(A&&A.isWebGLRenderTarget)){Ft("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=w.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&At!==void 0&&(Ct=Ct[At]),Ct){st.bindFramebuffer(L.FRAMEBUFFER,Ct);try{let Lt=A.textures[xt],Jt=Lt.format,te=Lt.type;if(A.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+xt),!Gt.textureFormatReadable(Jt)){Ft("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Gt.textureTypeReadable(te)){Ft("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-k&&W>=0&&W<=A.height-H&&L.readPixels(F,W,k,H,U.convert(Jt),U.convert(te),vt)}finally{let Lt=N!==null?w.get(N).__webglFramebuffer:null;st.bindFramebuffer(L.FRAMEBUFFER,Lt)}}},this.readRenderTargetPixelsAsync=async function(A,F,W,k,H,vt,At,xt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ct=w.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&At!==void 0&&(Ct=Ct[At]),Ct)if(F>=0&&F<=A.width-k&&W>=0&&W<=A.height-H){st.bindFramebuffer(L.FRAMEBUFFER,Ct);let Lt=A.textures[xt],Jt=Lt.format,te=Lt.type;if(A.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+xt),!Gt.textureFormatReadable(Jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Gt.textureTypeReadable(te))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Dt=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Dt),L.bufferData(L.PIXEL_PACK_BUFFER,vt.byteLength,L.STREAM_READ),L.readPixels(F,W,k,H,U.convert(Jt),U.convert(te),0);let _e=N!==null?w.get(N).__webglFramebuffer:null;st.bindFramebuffer(L.FRAMEBUFFER,_e);let Oe=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await gf(L,Oe,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Dt),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,vt),L.deleteBuffer(Dt),L.deleteSync(Oe),vt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,F=null,W=0){let k=Math.pow(2,-W),H=Math.floor(A.image.width*k),vt=Math.floor(A.image.height*k),At=F!==null?F.x:0,xt=F!==null?F.y:0;S.setTexture2D(A,0),L.copyTexSubImage2D(L.TEXTURE_2D,W,0,0,At,xt,H,vt),st.unbindTexture()};let bm=L.createFramebuffer(),Sm=L.createFramebuffer();this.copyTextureToTexture=function(A,F,W=null,k=null,H=0,vt=0){let At,xt,Ct,Lt,Jt,te,Dt,_e,Oe,De=A.isCompressedTexture?A.mipmaps[vt]:A.image;if(W!==null)At=W.max.x-W.min.x,xt=W.max.y-W.min.y,Ct=W.isBox3?W.max.z-W.min.z:1,Lt=W.min.x,Jt=W.min.y,te=W.isBox3?W.min.z:0;else{let Be=Math.pow(2,-H);At=Math.floor(De.width*Be),xt=Math.floor(De.height*Be),A.isDataArrayTexture?Ct=De.depth:A.isData3DTexture?Ct=Math.floor(De.depth*Be):Ct=1,Lt=0,Jt=0,te=0}k!==null?(Dt=k.x,_e=k.y,Oe=k.z):(Dt=0,_e=0,Oe=0);let Me=U.convert(F.format),Je=U.convert(F.type),St;F.isData3DTexture?(S.setTexture3D(F,0),St=L.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(S.setTexture2DArray(F,0),St=L.TEXTURE_2D_ARRAY):(S.setTexture2D(F,0),St=L.TEXTURE_2D),st.activeTexture(L.TEXTURE0),st.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,F.flipY),st.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),st.pixelStorei(L.UNPACK_ALIGNMENT,F.unpackAlignment);let vn=st.getParameter(L.UNPACK_ROW_LENGTH),le=st.getParameter(L.UNPACK_IMAGE_HEIGHT),Pn=st.getParameter(L.UNPACK_SKIP_PIXELS),Kn=st.getParameter(L.UNPACK_SKIP_ROWS),Fi=st.getParameter(L.UNPACK_SKIP_IMAGES);st.pixelStorei(L.UNPACK_ROW_LENGTH,De.width),st.pixelStorei(L.UNPACK_IMAGE_HEIGHT,De.height),st.pixelStorei(L.UNPACK_SKIP_PIXELS,Lt),st.pixelStorei(L.UNPACK_SKIP_ROWS,Jt),st.pixelStorei(L.UNPACK_SKIP_IMAGES,te);let Vs=A.isDataArrayTexture||A.isData3DTexture,be=F.isDataArrayTexture||F.isData3DTexture;if(A.isDepthTexture){let Be=w.get(A),Oi=w.get(F),Te=w.get(Be.__renderTarget),Bi=w.get(Oi.__renderTarget);st.bindFramebuffer(L.READ_FRAMEBUFFER,Te.__webglFramebuffer),st.bindFramebuffer(L.DRAW_FRAMEBUFFER,Bi.__webglFramebuffer);for(let ks=0;ks<Ct;ks++)Vs&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,w.get(A).__webglTexture,H,te+ks),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,w.get(F).__webglTexture,vt,Oe+ks)),L.blitFramebuffer(Lt,Jt,At,xt,Dt,_e,At,xt,L.DEPTH_BUFFER_BIT,L.NEAREST);st.bindFramebuffer(L.READ_FRAMEBUFFER,null),st.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(H!==0||A.isRenderTargetTexture||w.has(A)){let Be=w.get(A),Oi=w.get(F);st.bindFramebuffer(L.READ_FRAMEBUFFER,bm),st.bindFramebuffer(L.DRAW_FRAMEBUFFER,Sm);for(let Te=0;Te<Ct;Te++)Vs?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Be.__webglTexture,H,te+Te):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Be.__webglTexture,H),be?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Oi.__webglTexture,vt,Oe+Te):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Oi.__webglTexture,vt),H!==0?L.blitFramebuffer(Lt,Jt,At,xt,Dt,_e,At,xt,L.COLOR_BUFFER_BIT,L.NEAREST):be?L.copyTexSubImage3D(St,vt,Dt,_e,Oe+Te,Lt,Jt,At,xt):L.copyTexSubImage2D(St,vt,Dt,_e,Lt,Jt,At,xt);st.bindFramebuffer(L.READ_FRAMEBUFFER,null),st.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else be?A.isDataTexture||A.isData3DTexture?L.texSubImage3D(St,vt,Dt,_e,Oe,At,xt,Ct,Me,Je,De.data):F.isCompressedArrayTexture?L.compressedTexSubImage3D(St,vt,Dt,_e,Oe,At,xt,Ct,Me,De.data):L.texSubImage3D(St,vt,Dt,_e,Oe,At,xt,Ct,Me,Je,De):A.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,vt,Dt,_e,At,xt,Me,Je,De.data):A.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,vt,Dt,_e,De.width,De.height,Me,De.data):L.texSubImage2D(L.TEXTURE_2D,vt,Dt,_e,At,xt,Me,Je,De);st.pixelStorei(L.UNPACK_ROW_LENGTH,vn),st.pixelStorei(L.UNPACK_IMAGE_HEIGHT,le),st.pixelStorei(L.UNPACK_SKIP_PIXELS,Pn),st.pixelStorei(L.UNPACK_SKIP_ROWS,Kn),st.pixelStorei(L.UNPACK_SKIP_IMAGES,Fi),vt===0&&F.generateMipmaps&&L.generateMipmap(St),st.unbindTexture()},this.initRenderTarget=function(A){w.get(A).__webglFramebuffer===void 0&&S.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?S.setTextureCube(A,0):A.isData3DTexture?S.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?S.setTexture2DArray(A,0):S.setTexture2D(A,0),st.unbindTexture()},this.resetState=function(){B=0,G=0,N=null,st.reset(),ct.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Hn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=ie._getUnpackColorSpace()}};var Ly="#17324d";function he(i=0,t=0,e=0,{gx:n=0,gy:s=0,gz:r=0,sx:a=1,sy:o=1,sz:c=1}={}){return new zt().compose(new P(i,t,e),new We().setFromEuler(new Wn(n,s,r)),new P(a,o,c))}var Dy=new P(0,1,0);function cl(i,t,e=1,n=e){let s=new P(...i),r=new P(...t),a=r.clone().sub(s);return new zt().compose(s.add(r).multiplyScalar(.5),new We().setFromUnitVectors(Dy,a.normalize()),new P(e,1,n))}function Le(i,t,e,n,s=10){let r=Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2]);return[new Es(e,r,3,s),n,cl(i,t)]}var Va=(i,t,e,n=14)=>[new Ci(i,n,Math.ceil(n*.7)),t,e],vu=(i,t,e,n,s)=>[new Nn(i,t,e),n,s];function gn(i,t,e,n,s){let[r,,a]=Le(i,t,n,s);return[r,s,a.scale(new P(e/n,1,1))]}function tp(i){let t=[],e=[],n=[],s=new Mt;for(let[r,a,o]of i){let c=r.index?r.toNonIndexed():r.clone(),{position:l}=c.attributes;for(let h=0;h<l.count;h+=1)s.set(typeof a=="function"?a(l.getX(h),l.getY(h),l.getZ(h),Math.floor(h/3)):a),n.push(s.r,s.g,s.b);o&&c.applyMatrix4(o);for(let h of c.attributes.position.array)t.push(h);for(let h of c.attributes.normal.array)e.push(h)}return Uy(t,e,n)}function Uy(i,t,e){let n=new Se;return n.setAttribute("position",new Wt(i,3)),n.setAttribute("normal",new Wt(t,3)),n.setAttribute("color",new Wt(e,3)),n}var ll=new Xn(new Uint8Array([90,190,255].flatMap(i=>[i,i,i,255])),3,1);ll.minFilter=ze;ll.magFilter=ze;ll.needsUpdate=!0;var ep=new ga({vertexColors:!0,gradientMap:ll});function np(i,t=Ly){let e=new nn({color:t,side:Ve});return e.onBeforeCompile=n=>{n.vertexShader=n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 transformed += normalize(normal) * ${i.toFixed(4)};`)},e.customProgramCacheKey=()=>`contorno${i}`,e}function hl(i,t,e){let n=tp(i),s=new Yt(n,ep);return t&&s.add(new Yt(n,t)),e&&s.add(new Yt(tp(e),ep)),s}function Ls(i,t,e){let n=document.createElement("canvas");n.width=i,n.height=t,e(n.getContext("2d"),i,t);let s=new wi(n);return s.colorSpace=Ue,s.anisotropy=4,s}var Ds='"Trebuchet MS", "Segoe UI", system-ui, sans-serif';var On=.34,Us=[0,On,-.43],ka=[0,On,.6],He=[0,.29,0],Mu="#2b303a",Sr="#3c434f",jn="#15181d",rs="#c3ccd6",Ny="#fffdf6",Tr=[0,.9,.43],Pi=[0,.73,.49],Bn=[0,.8,-.155],yu=new nn({alphaTest:.5});yu.onBeforeCompile=i=>{i.fragmentShader=i.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
    diffuseColor.rgb = 0.74 + 0.3 * cos(6.283 * (vMapUv.x * 0.9 + gl_FragCoord.x * 0.0011 + gl_FragCoord.y * 0.0017 + vec3(0.0, 0.33, 0.67)));`)};function Ar(i,t,e,n,s,r,a=null){let o=new P(...t),c=new P(...e),l=o.distanceTo(c),h=a?new nn({alphaTest:.5,color:a}):yu.clone();a||(h.onBeforeCompile=yu.onBeforeCompile),h.map=Ls(512,96,(d,f,m)=>{d.clearRect(0,0,f,m),d.fillStyle="#fff",d.font=`900 98px ${Ds}`,d.textAlign="center",d.textBaseline="middle";let _=d.measureText(i).width;d.setTransform(f/_,0,0,1.2,f/2,m/2+6),d.fillText(i,0,0)});let u=new Ge;for(let d of[-1,1]){let f=new P(d,0,0),m=c.clone().sub(o).normalize();d>0&&!r&&m.negate();let _=new Yt(new pn(l,s),h);_.quaternion.setFromRotationMatrix(new zt().makeBasis(m,f.clone().cross(m),f)),_.position.copy(o).add(c).multiplyScalar(.5),_.position.x=n*d,u.add(_)}return u}var an=(i,t,e)=>i.map((n,s)=>n+(t[s]-n)*e),Fy=()=>[Ar("FACTOR",an(He,Pi,.16),an(He,Pi,.86),.0265,.07),Ar("OSTRO",an(Bn,He,.32),an(Bn,He,.6),.0235,.036,!0)],Oy=()=>[Le([0,.41,.042],[0,.545,.001],.036,"#2f8f4e"),Le([0,.565,-.005],[0,.63,-.025],.017,"#2f8f4e"),Le([0,.64,-.028],[0,.655,-.033],.019,"#c98a4b")];function bu(i,{tubos:t=Mu,manillar:e=t,tija:n=Sr,sillin:s=jn,bidon:r=Oy,adornos:a,letras:o}={letras:Fy}){let c=[gn(Pi,He,.024,.046,t),gn(Tr,Bn,.02,.025,t),gn(Bn,He,.021,.034,t),gn(Tr,Pi,.026,.042,t),gn(Bn,[0,.87,-.19],.015,.028,n),Va(.1,s,he(0,.893,-.265,{sx:.82,sy:.3,sz:.85})),Le([0,.9,-.22],[0,.893,-.04],.026,s),gn(Tr,[0,.985,.445],.022,.03,e),gn([0,.99,.44],[0,.995,.54],.024,.018,e),[new Es(.02,.34,3,10),e,he(0,.995,.545,{gz:Math.PI/2,sx:.75,sz:1.3})],vu(.055,.018,.085,jn,he(0,1.012,.625,{gx:.25})),vu(.042,.006,.06,"#bfe6f5",he(0,1.024,.627,{gx:.25})),...r(),Le([-.06,He[1]+.082,0],[-.055,On+.042,Us[2]],.006,rs,5),Le([-.06,He[1]-.082,0],[-.055,.225,-.4],.006,rs,5),Le([-.055,.225,-.4],[-.055,.3,-.385],.006,rs,5),gn([-.062,.31,-.43],[-.062,.23,-.4],.014,.02,Sr),Va(.024,rs,he(-.058,.225,-.4,{sx:.4}))];for(let h of[-1,1])c.push(gn([.055*h,On,Us[2]],[.035*h,He[1]+.005,-.05],.012,.018,t),gn([.055*h,On,Us[2]],[.03*h,.645,-.13],.01,.015,t),gn([.04*h,.72,.495],[.05*h,On,ka[2]],.015,.03,t),Le([.17*h,.995,.545],[.2*h,.995,.585],.018,jn),Le([.2*h,.995,.585],[.2*h,.96,.645],.018,jn),Le([.2*h,.96,.645],[.2*h,.895,.645],.018,jn),Le([.2*h,.895,.645],[.2*h,.855,.595],.018,jn),Le([.2*h,.855,.595],[.2*h,.85,.52],.018,jn),Le([.2*h,.995,.6],[.2*h,1.015,.7],.0185,jn),Le([.2*h,1.018,.7],[.2*h,1.06,.722],.017,jn),gn([.2*h,1.02,.722],[.212*h,.9,.7],.006,.01,Sr));let l=hl(c,i,a?.());return o&&l.add(...o()),l}function Su(i,t,e=null){let n=(a=1)=>he(0,0,0,{gy:Math.PI/2,sz:a}),s=[[new Zi(On-.018,.018,8,40),jn,n()],[new Zi(.277,.043,8,40),Sr,n(.4)],Le([-.05,0,0],[.05,0,0],.02,Mu),[new Zi(.066,.009,5,24),rs,he(.036,0,0,{gy:Math.PI/2,sz:.4})]];for(let a=0;a<20;a+=1){let o=a*Math.PI/10;s.push([new Fn(.0022,.0022,.23,4),rs,he(0,Math.cos(o)*.125,Math.sin(o)*.125,{gx:o})])}for(let a of e?[]:[.3,.3+Math.PI])s.push([new Zi(.28,.012,5,10,.55),Ny,n(1.62).multiply(he(0,0,0,{gz:a}))]);t&&s.push([new Fn(.03,.052,.035,16),rs,he(-.04,0,0,{gz:-Math.PI/2})]);let r=hl(s,i);return e&&r.add(...e()),r}function ip(i){let e=(s,r,a,o)=>[new Fn(s,s,r,24),a,he(o,0,0,{gz:Math.PI/2})],n=[e(.09,.012,rs,-.06),e(.062,.016,jn,-.06),e(.03,.03,Sr,-.066)];for(let s of[-1,1]){let r=-.17*s;n.push(gn([.078*s,0,0],[.084*s,r,0],.012,.02,Mu),Le([.09*s,r,0],[.15*s,r,0],.018,Sr))}return hl(n,i)}var xn=(i,t,e)=>Math.min(e,Math.max(t,i)),de=(i,t,e)=>i+(t-i)*e,Ee=(i,t,e)=>{let n=xn((e-i)/(t-i),0,1);return n*n*(3-2*n)},as=(i,t,e)=>Math.sqrt(xn(1-(1-xn(i/t,0,1))**2,0,1))*Math.sqrt(xn(1-(1-xn((1-i)/e,0,1))**2,0,1));function ul(i,t,e){let n=[],s=[],r=[];for(let h=0;h<=e;h++){let u=.5-.5*Math.cos(h/e*Math.PI);for(let d=0;d<=t;d++){if(n.push(...i(d/t,u)),s.push(d/t,u),h===e||d===t)continue;let f=h*(t+1)+d,m=f+t+1;r.push(f,m,f+1,m,m+1,f+1)}}let a=new Se;a.setAttribute("position",new Wt(n,3)),a.setAttribute("uv",new Wt(s,2)),a.setIndex(r),a.userData.rejilla={vueltas:t,anillos:e},a.computeVertexNormals();let o=a.attributes.normal,c=new P,l=new P;for(let h=0;h<=e;h++){let u=h*(t+1);c.fromBufferAttribute(o,u).add(l.fromBufferAttribute(o,u+t)).normalize(),o.setXYZ(u,...c),o.setXYZ(u+t,...c)}return a}function os(i,t,e,{vueltas:n=28,anillos:s=26}={}){return ul((r,a)=>{let o=e(a),[c,l]=Array.isArray(o)?o:[o,o],h=r*Math.PI*2;return[Math.cos(h)*c,de(i,t,a),Math.sin(h)*l]},n,s)}var ci=(i,t=i,e=i,n=28,s=18)=>ul((r,a)=>{let o=r*Math.PI*2,c=(a-.5)*Math.PI;return[Math.cos(o)*Math.cos(c)*i,Math.sin(c)*t,Math.sin(o)*Math.cos(c)*e]},n,s),sp=(i,t,e)=>{let n=Math.sin(i*127.1+t*311.7+e*74.7)*43758.5453;return n-Math.floor(n)};function By(i,t,e){let[n,s,r]=[i,t,e].map(Math.floor),[a,o,c]=[i-n,t-s,e-r].map(h=>h*h*(3-2*h)),l=(h,u)=>de(sp(n,s+h,r+u),sp(n+1,s+h,r+u),a);return de(de(l(0,0),l(1,0),o),de(l(0,1),l(1,1),o),c)}function Tu(i,t,e){let n=i*Math.PI*2;return .1+.5*(.5+.5*Math.sin(By(Math.cos(n)*2.2+e*3,t*1.4+e,Math.sin(n)*2.2)*46))**3}function cs(i,t){let e=document.createElement("canvas");return e.width=i,e.height=t,e}function Ns(i){let t=new wi(i);return t.colorSpace=Ue,t.wrapS=bn,t.anisotropy=8,t}function dl(i,t,e){let n=cs(i,t),s=n.getContext("2d"),r=s.createImageData(i,t),a=new Mt;for(let o=0;o<t;o++)for(let c=0;c<i;c++)a.copy(e(c/(i-1),1-o/(t-1))).convertLinearToSRGB(),r.data.set([a.r*255,a.g*255,a.b*255,255],(o*i+c)*4);return s.putImageData(r,0,0),Ns(n)}var oe=(i,t,e)=>new P(i,t,e),Iu=oe(1,0,0),rp=.17,zy=.125,Vy=oe(0,.134,-.13),Au=oe(.208,1.082,.57),hi={tronco:.43,muslo:.44,pierna:.42,brazo:.3,antebrazo:.305},Eu=oe(.091,-.009,.008),wu=oe(.196,.361,.004),Cu={sitio:oe(0,hi.tronco+.169,-.06),tamano:1.6},fl={sentado:{cadera:oe(0,1,-.235),inclinacion:.74},dePie:{cadera:oe(0,1.055,0),inclinacion:.64}},_n=i=>new Mt(i),Cr={haya:_n("#e2b27c"),vetaHaya:_n("#b77f49"),negro:_n("#1b1e24"),culote:_n("#20242b"),turquesa:_n("#74dccb"),blanco:_n("#f6f3ec"),barba:_n("#6e452b"),pelo:_n("#4a3020"),guante:_n("#22262d"),suela:_n("#15181d"),mejilla:_n("#c26c48"),boca:_n("#b8433c")},{haya:Yn,negro:wr,culote:ap,turquesa:ky,blanco:Ru}=Cr;async function up(i="modelos/"){let[t,e,n]=await Promise.all([Gy(i,"casco"),new _a().loadAsync(`${i}casco.jpg`),new dr().loadAsync(`${i}trigijon.png`)]);return e.colorSpace=Ue,e.anisotropy=8,{mallas:t,dibujo:e,logo:n}}async function op(i){let t=await fetch(i);if(!t.ok)throw new Error(`No se pudo descargar ${i} (${t.status})`);return t}async function Gy(i,t){let[e,n]=await Promise.all([op(`${i}${t}.json`).then(s=>s.json()),op(`${i}${t}.bin`).then(s=>s.arrayBuffer())]);return Object.fromEntries(Object.entries(e).map(([s,r])=>{let a=new Se;return a.setAttribute("position",new Ie(new Float32Array(n,...r.pos),3)),a.setAttribute("normal",new Ie(new Int16Array(n,...r.nor),3,!0)),r.uv&&a.setAttribute("uv",new Ie(new Float32Array(n,...r.uv),2)),r.color&&a.setAttribute("color",Hy(new Uint8Array(n,...r.color))),a.setIndex(new Ie(new Uint16Array(n,...r.tri),1)),[s,a]}))}function Hy(i){let t=new Ie(new Float32Array(i.length),3),e=new Mt;for(let n=0;n<t.count;n++)e.setRGB(i[n*3]/255,i[n*3+1]/255,i[n*3+2]/255,Ue),t.setXYZ(n,e.r,e.g,e.b);return t}var li=i=>new Ji({roughness:.3,...i}),cp=_n("#000");function dp(i,t,e,n){let s=Tu(t,e,n);return i===Yn?cp.copy(Yn).lerp(Cr.vetaHaya,s):cp.copy(i).multiplyScalar(1-.14*s)}var fp=0;function Cn(i){let t=fp+=1;return li({map:dl(128,256,(e,n)=>dp((i.find(([s])=>n<=s)??i.at(-1))[1],e,n,t))})}function Ce(i,t,e,n){let s=new Yt(t,e);return s.castShadow=s.receiveShadow=!0,n&&s.position.copy(n),i.add(s),s}var pl=(i,t,e,n,s,r,a=1)=>os(i,t,o=>as(o,...r)*de(e,n,o)*(1+s*Math.sin(xn(o*a,0,1)*3.1)));function Wy(i){let[t,e]=[2048,1024],n=cs(t,e),s=n.getContext("2d"),[r,a]=["#1b1e24","#74dccb"];s.fillStyle=a,s.fillRect(0,0,t,e);let[o,c,l]=[e*.42,e*.72,34];s.fillStyle=r,s.fillRect(0,0,t,(o+c)/2);for(let d=o,f=0;d<=c;d+=l/2,f+=1){let m=(d-o)/(c-o),_=l*.37*Math.sqrt(m<.5?m*2:(1-m)*2);s.fillStyle=m<.5?a:r;for(let p=f%2?l/2:0;p<=t;p+=l)s.beginPath(),s.arc(p,d,_,0,7),s.fill()}let h=t*.29;for(let[d,f]of[[.25,.24],[.75,.19]])s.save(),s.translate(t*d,0),s.scale(-1,1),s.drawImage(i,-h/2,e*f,h,h*i.height/i.width),s.restore();let u=t*.75;s.strokeStyle="#49b5a5",s.lineWidth=5,s.strokeRect(u-t*.13,e*.8,t*.26,e*.15),s.beginPath();for(let d of[-.043,.043])s.moveTo(u+d*t,e*.8),s.lineTo(u+d*t,e*.95);return s.stroke(),s.fillStyle="#0c0d10",s.fillRect(t*.25-3,0,6,e),s.fillStyle=r,s.fillRect(0,e*.965,t,e),n}function pp(i,t,e){let s=(Math.abs(i)**2.2+Math.abs(t)**2.2+Math.abs(e)**2.2)**-.45454545454545453;return[i*s*.097,t*s*(t<0?.12:.08),e*s*(e>0?.095:.098)]}var mp=(i,t)=>{let e=i*Math.PI*2,n=(t-.5)*Math.PI;return[Math.cos(e)*Math.cos(n),Math.sin(n),Math.sin(e)*Math.cos(n)]};function Xy(i,{pelo:t=Cr.pelo,correas:e=wr}={}){let n=fp+=1,s=[];for(let l=0;l<=12;l++){let h=l/12;s.push([de(1.3,1.28,h),de(.02,-.028,h)],[de(1.86,1.28,h),de(.01,-.028,h)])}for(let l=0;l<=40;l++)s.push([1.28*(1-(l/40)**1.6),de(-.028,-.115,Math.sin(l/40*Math.PI/2))]);let{barba:r,mejilla:a,boca:o}=Cr,c=_n("#000");return dl(768,512,(l,h)=>{let[u,d,f]=pp(...mp(l,h)),m=Math.abs(Math.atan2(u,f)),_=Math.hypot(u,f);c.copy(dp(Yn,l,h,n)),c.lerp(a,.35*Math.exp(-(((m-.66)/.25)**2+((d+.026)/.022)**2)));let p=.003*(Tu(l*9,h*40,7)-.3),g=-.079+.03*Ee(.3,.95,m)+.07*Ee(.95,1.2,m)+p,x=(1-Ee(g-.0025,g+.0025,d))*(1-Ee(1.36,1.42,m)),v=-.0535-9*u*u,M=f>0?(1-Ee(.0038,.0058,Math.abs(d-v)+p))*(1-Ee(.034,.038,Math.abs(u))):0,T=f>0&&d<-.058?1-Ee(.0035,.0055,Math.abs(Math.abs(u)-.0365)+p):0;i&&c.lerp(r,.9*Math.max(x,M,T*(1-Ee(-.06,-.057,d)))),c.lerp(t,Ee(1.62,1.7,m)*Ee(-.04,-.035,d));let b=-.0705+.008*(u/.026)**2;f>0&&c.lerp(o,(1-Ee(.0024,.0038,Math.abs(d-b)))*(1-Ee(.0235,.0255,Math.abs(u))));let C=1;if(m<2&&d<.03)for(let[y,E]of s)C=Math.min(C,Math.hypot((m-y)*_,d-E));return c.lerp(e,1-Ee(.0036,.0048,C))})}function qy(i,t,e){let{muslo:n,pierna:s,pie:r,brazo:a,antebrazo:o,mano:c}=i;Ce(n,pl(0,hi.muslo-.045,.083,.059,.05,[.14,.07]),e.muslo),Ce(s,ci(.058),e.bola),Ce(s,pl(.045,hi.pierna-.036,.062,.041,.12,[.1,.06],1.5),e.pierna),Ce(r,ci(.042),e.bola);let l=os(-.055,.245,u=>{let d=as(u,.14,.22);return[.058*d*(1+.1*Math.sin(u*3.1)),.046*d*de(1.12,.8,Ee(.4,1,u))]}).rotateX(Math.PI/2);Ce(r,l,e.zapatilla,oe(0,-.084,0)),Ce(a,ci(.065),e.hombro),Ce(a,pl(.03,hi.brazo-.034,.051,.04,0,[.1,.08]),e.brazo),Ce(o,ci(.043),e.bola),Ce(o,pl(.034,hi.antebrazo-.02,.042,.032,.1,[.1,.08],1.5),e.antebrazo);let h=-.008*t;Ce(c,ci(.052),e.guante,oe(h,-.015,.048));for(let u of[1,-1]){let d=os(0,.056,f=>[.014*as(f,.2,.25),.024*as(f,.2,.25)],{vueltas:16,anillos:10});Ce(c,d.rotateX(Math.PI),e.guante,oe(h+.036*u,-.02,.066))}}var Er=oe(0,0,0),lp=oe(0,0,0);function hp(i,t,e,n,s){Er.subVectors(t,i);let r=xn(Er.length(),Math.abs(e-n)+.001,e+n-.001);Er.normalize();let a=(e**2-n**2+r**2)/(2*r),o=Math.sqrt(Math.max(0,e**2-a**2));return lp.copy(s).addScaledVector(Er,-s.dot(Er)).normalize(),lp.multiplyScalar(o).addScaledVector(Er,a).add(i).clone()}function ml(i,t,e){let n=oe(0,0,0).subVectors(e,t).normalize(),s=Iu.clone().addScaledVector(n,-Iu.dot(n)).normalize();i.position.copy(t),i.quaternion.setFromRotationMatrix(new zt().makeBasis(s,n,oe(0,0,0).crossVectors(s,n)))}var jy=["muslo","pierna","pie","brazo","antebrazo","mano"];function Yy({mallas:i,dibujo:t}){let e=new Ge;Ce(e,i.casco,new Ji({map:t,roughness:.45,side:ne})),Ce(e,i.interior,li({vertexColors:!0,roughness:.9,side:ne}));for(let n of e.children)n.scale.set(1.09,1.01,1.03),n.position.y=.004;return e}var Ga=class i{grupo=new Ge;estado=i.quieto();#t;static quieto(t=0){return{fase:t,cadencia:0,esfuerzo:0,levantado:0,reloj:t,rodado:0}}constructor(t,e=null){this.traje=e,this.bici=new Ge;let n=np(.009,"#0a1018");this.trasera=Su(n,!0,e?.bici?.llantas),this.trasera.position.set(...Us),this.delantera=Su(n,!1,e?.bici?.llantas),this.delantera.position.set(...ka),this.bielas=ip(n),this.bielas.position.set(...He);let s=e?bu(n,e.bici??{tubos:"#ffffff"}):bu(n);s.userData.tinte="bici",this.bici.add(s,this.trasera,this.delantera,this.bielas),this.bici.traverse(o=>{o.isMesh&&o.material.isMeshToonMaterial&&(o.castShadow=!0)}),this.cuerpo=new Ge,this.cuerpo.rotation.order="YXZ";let r=()=>{let o=new Ge;return o.rotation.order="YXZ",this.cuerpo.add(o),o},a={bola:Cn([[1,Yn]]),hombro:Cn([[1,wr]]),guante:Cn([[1,Cr.guante]]),muslo:Cn([[.76,ap],[1,Yn]]),pierna:Cn([[.55,Yn],[.62,Ru],[.68,wr],[1,Ru]]),brazo:Cn([[.28,wr],[.8,ky],[1,Yn]]),antebrazo:Cn([[1,Yn]]),zapatilla:li({map:dl(256,256,(o,c)=>Math.sin(o*Math.PI*2)>.62?Cr.suela:Math.abs(c-.6)<.022||Math.abs(c-.72)<.022?wr:Ru)})};e&&(a.hombro=e.mangas?.hombro??li({}),a.brazo=e.mangas?.brazo??li({})),this.#t=[a.hombro,a.brazo],this.lados=[1,-1].map(o=>{let c=Object.fromEntries(jy.map(l=>[l,r()]));return qy(c,o,a),{lado:o,...c}}),e&&this.cuerpo.traverse(o=>{this.#t.includes(o.material)&&(o.userData.tinte="maillot")}),this.#n(r,t),this.#e(r,t),this.grupo.add(this.bici,this.cuerpo),this.mover(0,{})}#n(t,{logo:e}){this.pelvis=t(),Ce(this.pelvis,ci(.165,.108,.138,40,26),Cn([[1,ap]])),this.tronco=t();let n=os(-.02,hi.tronco,r=>{let a=as(r,.16,.3)*(1-.1*Math.exp(-(((r-.16)/.14)**2)));return[.165*a*de(.96,1.04,r),.135*a]},{vueltas:48,anillos:40});Ce(this.tronco,n,this.traje?.maillot??li({map:Ns(Wy(e))}));let s=os(0,.13,()=>.06,{vueltas:24,anillos:6}).rotateX(-.27);Ce(this.tronco,s,Cn([[.4,wr],[1,Yn]]),oe(0,.4,0))}#e(t,{mallas:e,dibujo:n}){let{traje:s}=this;this.cabeza=t(),this.cabeza.scale.setScalar(Cu.tamano),Ce(this.cabeza,ul((h,u)=>pp(...mp(h,u)),64,48),li({map:Xy(!s,s?.cara)})),Ce(this.cabeza,ci(.015),Cn([[1,Yn]]),oe(0,-.024,.099));for(let h of[1,-1])Ce(this.cabeza,ci(.011,.021,.015),Cn([[1,Yn]]),oe(.098*h,-.016,-.004));let{casco:r,lente:a,plastico:o}=s?.mallas??e;if(s?.mallas){let h=Ce(this.cabeza,r,li({vertexColors:!0,roughness:.45,side:ne}),oe(0,.004,0));h.scale.set(1.09,1.01,1.03),h.userData.tinte="casco"}else this.cabeza.add(Yy({mallas:e,dibujo:s?.casco??n}));s?.coleta&&this.#i(s.coleta);let c=Ce(this.cabeza,a,li({vertexColors:!0,roughness:.12,side:ne})),l=Ce(this.cabeza,o,li({vertexColors:!0,roughness:.4,side:ne}));for(let h of[c,l])h.scale.set(1.24,1.24,1.02),h.position.set(0,.022,.005)}#i({pelo:t,goma:e}){let n=Cn([[1,t]]),s=new Ge;s.position.set(0,-.052,-.098);let r=new Ge;r.position.y=.062,Ce(s,ci(.021,.016,.021),Cn([[1,e]])),Ce(s,os(.004,.085,a=>as(a,.3,.35)*de(.025,.037,a)),n),Ce(r,os(-.018,.105,a=>as(a,.3,.12)*de(.038,.009,a**1.5)),n),s.add(r),this.cabeza.add(s),this.coleta={raiz:s,punta:r,vuelo:0}}#s(t,e,n,s){let{raiz:r,punta:a}=this.coleta,o=t>0?xn(e/t/14,0,1):0;this.coleta.vuelo=de(o,this.coleta.vuelo,Math.exp(-t/.6));let{vuelo:c}=this.coleta;r.rotation.set(-de(2.3,1.85,c)+s*.07,0,n*.3),a.rotation.set(-de(.4,.3,c)-s*.1,0,n*.35)}verDesdeDentro(t){let e=new Set(this.#t);for(let n of[this.cabeza,this.tronco])n.traverse(({material:s})=>s&&e.add(s));for(let n of e)n.colorWrite=n.depthWrite=!t;this.bici.scale.x=t?1.55:1}barnizar(t,e=.42){this.cuerpo.traverse(({material:n})=>{n&&(n.envMap=t,n.envMapIntensity=e)})}mover(t,{metros:e=0,cadencia:n=0,vatios:s=0,dePie:r=!1,giro:a=0,mareo:o=0}){let c=this.estado;for(let T of[this.bici,this.cuerpo])T.position.set(0,0,0),T.rotation.set(0,0,0);c.reloj+=t;let l=(T,b,C)=>de(b,T,Math.exp(-t/C));c.cadencia=l(c.cadencia,n,.35),c.esfuerzo=l(c.esfuerzo,xn(s/350,0,1.3),.8),c.levantado=xn(c.levantado+(r?t:-t)/.9,0,1);let h=Ee(0,1,c.levantado),{esfuerzo:u}=c;if(c.rodado+=e/On,this.trasera.rotation.x=this.delantera.rotation.x=c.rodado,c.cadencia>3)c.fase+=c.cadencia/60*Math.PI*2*t;else{let T=Math.PI/2+Math.round((c.fase-Math.PI/2)/Math.PI)*Math.PI;c.fase=l(c.fase,T,.4)}let{fase:d}=c;this.bielas.rotation.x=d;let f=xn(c.cadencia/60,0,1),m=Math.sin(d),_=f*de(.006+.01*u,.13+.05*u,h);this.bici.rotation.z=-_*m,this.bici.updateMatrix();let p=Math.cos(2*d-.5)*f,g=Math.sin(c.reloj*de(1.6,3.2,xn(u,0,1))),x=fl.sentado.cadera.clone().lerp(fl.dePie.cadera,h);x.x+=-m*f*.028*h,x.y+=p*.018*h+Math.sin(h*Math.PI)*.02;let v=de(fl.sentado.inclinacion,fl.dePie.inclinacion,h)+.1*xn(u-.45,0,.8)*(1-h)+p*.02*h+g*.006+.14*o,M=m*f*de(.012+.02*u,.05,h);this.pelvis.position.copy(x),this.pelvis.rotation.set(v*.7,0,M*.8),this.tronco.position.copy(x),this.tronco.rotation.set(v,M*.5,-M*.5),this.pelvis.updateMatrix(),this.tronco.updateMatrix(),this.cabeza.position.copy(Cu.sitio).applyMatrix4(this.tronco.matrix),this.cabeza.rotation.set(.07+p*(.012+.02*h)+o*(.3+.12*Math.sin(c.reloj*1.9)),a*.28+o*.3*Math.sin(c.reloj*1.3),a*.14+o*.34*Math.sin(c.reloj*1.7)),this.coleta&&this.#s(t,e,Math.sin(d-.7)*f*de(.45,1,h),p);for(let T of this.lados)this.#o(T,d,f,h,u)}posar({sitio:t,mira:e,cadera:n,inclinacion:s=0,ladeo:r=0,cabeza:a=[0,0,0],pies:o,manos:c,tumbado:l=0},h){let u=(_,p)=>_.lerp(oe(...p),h),d=(_,...p)=>{for(let[g,x]of["x","y","z"].entries())_.rotation[x]=de(_.rotation[x],p[g],h)};this.cuerpo.position.set(...t).multiplyScalar(h),this.cuerpo.rotation.set(-l*h*Math.PI/2,e*h,0),u(this.pelvis.position,n),d(this.pelvis,s*.5,0,r),this.tronco.position.copy(this.pelvis.position),d(this.tronco,s,0,-r*.5),this.pelvis.updateMatrix(),this.tronco.updateMatrix(),this.cabeza.position.copy(Cu.sitio).applyMatrix4(this.tronco.matrix),d(this.cabeza,...a);let[f,m]=[new We,oe(0,0,1)];this.lados.forEach((_,p)=>{u(_.pie.position,o[p]),_.pie.quaternion.slerp(f.setFromAxisAngle(oe(0,1,0),.2*_.lado),h),u(_.mano.position,c[p]),this.#r(_,oe(.06*_.lado,de(.25,0,h),1),oe(de(.42,.75,h)*_.lado,-.9,de(-.25,-.5,h)));let g=oe(0,0,0).subVectors(_.mano.position,_.antebrazo.position).normalize();_.mano.quaternion.slerp(f.setFromUnitVectors(m,g),h)})}soltarMano(t,e,n){let s=this.lados[t],{lado:r,mano:a,antebrazo:o}=s;a.position.lerp(oe(...e),n),this.#a(s,oe(de(.42,.9,n)*r,de(-.9,-.5,n),-.25));let c=oe(0,0,0).subVectors(a.position,o.position).normalize();a.quaternion.slerp(new We().setFromUnitVectors(oe(0,0,1),c),n)}#r(t,e,n){let{lado:s,muslo:r,pierna:a,pie:o}=t,c=oe(Eu.x*s,Eu.y,Eu.z).applyMatrix4(this.pelvis.matrix),l=hp(c,o.position,hi.muslo,hi.pierna,e);ml(r,c,l),ml(a,l,o.position),this.#a(t,n)}#a({lado:t,brazo:e,antebrazo:n,mano:s},r){let a=oe(wu.x*t,wu.y,wu.z).applyMatrix4(this.tronco.matrix),o=hp(a,s.position,hi.brazo,hi.antebrazo,r);ml(e,a,o),ml(n,o,s.position)}#o(t,e,n,s,r){let{lado:a,pie:o,mano:c}=t,l=a<0?e:e+Math.PI,h=de(.2,.2-.26*Math.sin(l-.35),n)+.12*s;o.quaternion.setFromAxisAngle(Iu,h),o.position.copy(Vy).applyQuaternion(o.quaternion).add(oe(zy*a,He[1]+Math.cos(l)*rp,Math.sin(l)*rp)).applyMatrix4(this.bici.matrix),o.quaternion.premultiply(this.bici.quaternion),c.position.set(Au.x*a,Au.y,Au.z).applyMatrix4(this.bici.matrix),c.quaternion.copy(this.bici.quaternion),this.#r(t,oe(.06*a,.25,1),oe((.42+.4*s)*a,-.9,-.25-.1*r))}};var gl=class{#t=new Map;constructor({nombre:t,p:e}){Object.assign(this,{nombre:t,p:e}),e.forEach(([n,s,r],a)=>{let o=r/2+45+60;for(let c=Math.floor((n-o)/60);c<=(n+o)/60;c+=1)for(let l=Math.floor((s-o)/60);l<=(s+o)/60;l+=1){let h=c*100003+l;this.#t.has(h)||this.#t.set(h,[]),this.#t.get(h).push(a)}})}mirar(t,e){let n=null;for(let s of this.#t.get(Math.floor(t/60)*100003+Math.floor(e/60))??[]){let[r,a]=[this.p[s],this.p[Math.min(s+1,this.p.length-1)]],[o,c]=[a[0]-r[0],a[1]-r[1]],l=Math.min(1,Math.max(0,((t-r[0])*o+(e-r[1])*c)/(o*o+c*c||1))),h=Math.hypot(r[0]+o*l-t,r[1]+c*l-e)-(r[2]+(a[2]-r[2])*l)/2;(!n||h<n.d)&&(n={d:h,y:r[3]+(a[3]-r[3])*l,i:s})}return n&&n.d<45?{...n,corta:!0,rio:this}:null}rumbo(t){let[e,n]=[this.p[Math.max(0,t-1)],this.p[Math.min(this.p.length-1,t+1)]];return Math.atan2(n[0]-e[0],n[1]-e[1])}junto(t,e){let[n,s,,r]=this.p[t],a=this.rumbo(t);return[n-Math.cos(a)*e,r,s+Math.sin(a)*e]}};function gp(i,{x:t,z:e},n){let s=[];for(let r of i){let a=null;for(let o=0;o<t.length;o+=1){let c=(r.mirar(t[o],e[o])?.d??1/0)<1;c&&!a?s.push(a=[o*n,o*n,r]):c?a[1]=o*n:a&&o*n-a[1]>30&&(a=null)}}return s.map(([r,a,o])=>[r-12,a+12,o])}var Lu=(i,t,e)=>Math.min(e,Math.max(t,i)),$y=(i,t,e)=>{let n=Lu((e-i)/(t-i),0,1);return n*n*(3-2*n)},Pu=(i,t,e)=>i+(t-i)*e,Zy={"Escalera 1":[[9,-21],[24,-43],[41,-61],[49,-76],[43,-92],[24,-103]],"Cangas de Onís":[[30,1.6],[60,3],[82,5],[111,9.4],[135,12.5],[160,14],[186,15.5],[231,19.5],[270,20.5],[305,20]],Colunga:[[-22,-34],[-50,-60],[-92,-72],[-140,-66],[-190,-38],[-240,6],[-285,50],[-318,92],[-326,122]]},xp=.09;function Jy(i){let t=[];for(let e=1;e<i.length-2;e+=1){let[n,s,r,a]=i.slice(e-1,e+3),o=Math.ceil(Math.hypot(r[0]-s[0],r[1]-s[1])*2);for(let c=0;c<o;c+=1){let l=c/o;t.push([0,1].map(h=>s[h]+.5*l*(r[h]-n[h]+l*(2*n[h]-5*s[h]+4*r[h]-a[h]+l*(3*(s[h]-r[h])+a[h]-n[h])))))}}return[...t,i.at(-2)]}var Du=class{constructor(t,{x:e,y:n,z:s},r,a){let o=t.map(([T,b])=>[e[0]+T,s[0]+b]),[c,l]=o.slice(-2),h=Jy([[e[4],s[4]],[e[0],s[0]],...o,[2*l[0]-c[0],2*l[1]-c[1]]]),u=[0];for(let T=1;T<h.length;T+=1)u.push(u[T-1]+Math.hypot(h[T][0]-h[T-1][0],h[T][1]-h[T-1][1]));this.largo=u.at(-1);let d=Math.round(this.largo/r);this.paso=this.largo/d;let f=0,m=Array.from({length:d+1},(T,b)=>{let C=Math.min(b*this.paso,this.largo);for(;f<u.length-2&&u[f+1]<C;)f+=1;let y=(C-u[f])/(u[f+1]-u[f]);return[0,1].map(E=>Pu(h[f][E],h[f+1][E],y))}),_=[n[0]],p=(n[0]-n[1])/r;for(let T=1;T<=d;T+=1){let b=m.slice(Math.max(0,T-6),T+7),C=b.reduce((E,R)=>E+a(...R),0)/b.length,y=Pu(n[0]+p*T*this.paso,C,$y(0,70,T*this.paso));_.push(Lu(y,_[T-1]-xp*this.paso,_[T-1]+xp*this.paso))}let g=_.map((T,b)=>{let[C,y]=[Math.max(0,b-3),Math.min(d,b+3)],E=Math.min(b-C,y-b),R=_.slice(b-E,b+E+1);return R.reduce((I,D)=>I+D)/R.length});this.x=m.map(T=>T[0]).reverse(),this.z=m.map(T=>T[1]).reverse(),this.y=g.reverse();let[x,v]=[[...this.x,e[1],e[2]],[...this.z,s[1],s[2]]];Object.assign(this,{n:d,xs:x,zs:v}),this.rumbo=this.x.map((T,b)=>Math.atan2(x[b+1]-x[Math.max(0,b-1)],v[b+1]-v[Math.max(0,b-1)]));let M=Math.atan2(e[1]-e[0],s[1]-s[0]);this.rumbo[d]=M;for(let T=d-1;T>=0;T-=1)this.rumbo[T]=this.rumbo[T+1]+Math.atan2(Math.sin(this.rumbo[T]-this.rumbo[T+1]),Math.cos(this.rumbo[T]-this.rumbo[T+1]))}punto(t){let{xs:e,zs:n,n:s,paso:r}=this,a=Lu(s+t/r,0,s-1e-4),o=Math.floor(a),c=a-o,l=u=>{let[d,f,m,_]=[u[Math.max(0,o-1)],u[o],u[o+1],u[o+2]];return f+.5*c*(m-d+c*(2*d-5*f+4*m-_+c*(3*(f-m)+_-d)))},h=u=>Pu(u[o],u[o+1],c);return{x:l(e),y:h(this.y),z:l(n),rumbo:h(this.rumbo),curvatura:(this.rumbo[o+1]-this.rumbo[o])/r,pendiente:(this.y[o+1]-this.y[o])/r*100}}};function _p(i,t,e){let n=Zy[i.sitios[0][0]];return n?new Du(n,i,t,e):null}var Ky={"La Villa":[-316,864],Avilés:[1013,-32],"La Pola":[-977,236],Langreo:[29,904],Arriondas:[-9,966],"Pola de Lena":[152,-825]},Qy={"La Villa":{nombre:"Ría de Villaviciosa",desde:40,hasta:470,cerca:76,lejos:125,y:4},Avilés:{nombre:"Ría de Avilés",desde:-60,hasta:800,cerca:17,lejos:95,y:2},Arriondas:{nombre:"El Sella",desde:-120,hasta:850,cerca:17,lejos:52,y:30.5}};function tM(i,t){let[e,n]=Ky[t];for(let s of i.rotondas.filter(r=>r.nombre===t)){let{d:r,i:a}=i.linea.mirar(s.x+e,s.z+n,30,i.alturas);if(r>30||a>=i.ficha.x.length)continue;let o=a*i.paso,c=[...s.s,i.largo].find(h=>Math.abs(Math.abs(h-o)-1e3)<150);if(c===void 0)continue;let l=Math.sign(c-o);return{junto:(h,u,d=0)=>i.junto(o+l*h,l*u,d),rumbo:h=>i.punto(o+l*h).rumbo+(l<0?Math.PI:0)}}return null}function vp(i){return Object.entries(Qy).flatMap(([t,{nombre:e,desde:n,hasta:s,cerca:r,lejos:a,y:o}])=>{let c=tM(i,t);if(!c)return[];let l=f=>{let[m,_]=[[],[]];for(let p=n-f;p<=s+f;p+=24){let g=Math.max(.01,Math.min(1,(p-n+f)/90,(s+f-p)/90)),x=Math.sqrt(Math.max(0,1-(1-g)**2)),[v,M]=[(r+a)/2,((a-r)/2+f)*x],T=b=>{let[C,,y]=c.junto(p,b);return[C,y]};m.push(T(v-M)),_.push(T(v+M))}return[...m,..._.reverse()]},h=l(0),[u,d]=[0,1].map(f=>h.map(m=>m[f]));return[{nombre:e,y:o,corta:!0,orilla:h,lamina:l(3),x0:Math.min(...u),x1:Math.max(...u),z0:Math.min(...d),z1:Math.max(...d)}]})}var eM=[[-4656.6,7503.8],[5121.2,17623.6],[5114.2,17648.6]];function yp(i,t=2,e=[]){let n=e.find(({nombre:s})=>s==="El Molinón");if(n)for(let[s,r]of eM)for(let a=0;a<i.length;a+=6)Math.hypot(i[a]/t-n.x-s,i[a+1]/t-n.z-r)<3&&i.fill(0,a+3,a+6)}var xl=(i,t,e)=>Math.min(e,Math.max(t,i)),ls=(i,t,e)=>{let n=xl((e-i)/(t-i),0,1);return n*n*(3-2*n)},ui=(i,t,e)=>i+(t-i)*e,Fs=3.6,$n=8,hs=.38,Ha=class{#t=new Map;constructor(t,e,n=40){Object.assign(this,{xs:t,zs:e,celda:n});for(let s=0;s<t.length;s+=1)this.#n(s)}#n(t){let e=this.#e(Math.floor(this.xs[t]/this.celda),Math.floor(this.zs[t]/this.celda));this.#t.has(e)||this.#t.set(e,[]),this.#t.get(e).push(t)}anadir(t,e){this.#n(this.xs.push(t)-1,this.zs.push(e))}#e(t,e){return t*100003+e}recorrer(t,e,n,s){let{celda:r,xs:a,zs:o}=this;for(let c=Math.floor((t-n)/r);c<=Math.floor((t+n)/r);c+=1)for(let l=Math.floor((e-n)/r);l<=Math.floor((e+n)/r);l+=1)for(let h of this.#t.get(this.#e(c,l))??[])s(h,Math.hypot(a[h]-t,o[h]-e))}mirar(t,e,n,s){let r=1/0,a=-1,o=0,c=0;return this.recorrer(t,e,n,(l,h)=>{h<r&&(r=h,a=l);let u=1/(h**4+1);o+=s[l]*u,c+=u}),{d:r,i:a,y:c?o/c:0}}debajo(t,e,n,s){let r=1/0;return this.recorrer(t,e,15,(a,o)=>{o<15&&s[a]<s[n]-1.1&&(r=Math.min(r,s[a]))}),r}};async function Mp(i,t="carreteras/"){let e=async s=>{let r=await fetch(t+s);if(!r.ok)throw new Error(`No se pudo descargar ${s} (${r.status})`);return r},n=await(await e(`${i}.json`)).json();return new Uu(n,await(await e(n.bruto)).arrayBuffer())}var Uu=class{#t=new Map;#n=[];constructor(t,e){this.ficha=t;let n={int16:Int16Array,uint8:Uint8Array};this.datos=Object.fromEntries(Object.entries(t.trozos).map(([x,[v,M,T]])=>[x,new n[M](e,v,T)]));let{x:s,z:r,y:a}=t;this.largo=t.largo,this.paso=t.largo/(s.length-1);let o=s.length,{salto:c,ramal:l}=t;this.saltos=[c,l?.salto].filter(x=>x!==void 0);let h=x=>this.saltos.filter(v=>x>v).length,u=(x,v)=>h(x)===h(v);this.saltoEn=c===void 0?null:(c+1)*this.paso,this.rotondas=t.rotondas??[],yp(this.datos.casas,t.porMetro,this.rotondas),this.lagos=(t.lagos??[]).map(x=>{let[v,M]=[0,1].map(T=>x.orilla.map(b=>b[T]));return{...x,x0:Math.min(...v),x1:Math.max(...v),z0:Math.min(...M),z1:Math.max(...M)}});for(let x of this.rotondas)x.y=a[Math.round(x.s[0]/this.paso)],a.forEach((v,M)=>{if(!u(M,Math.round(x.s[0]/this.paso)))return;let T=Math.max(x.s[0]-M*this.paso,M*this.paso-x.s[1],0);T<160&&(a[M]=ui(x.y,v,ls(0,M*this.paso<x.s[0]?40:160,T)))});let d=new Float64Array(o);for(let x=0;x<o;x+=1){let[v,M]=[Math.max(0,x-1),Math.min(o-1,x+1)],T=Math.atan2(this.#e(s,M,x)-this.#e(s,v,x),this.#e(r,M,x)-this.#e(r,v,x));d[x]=x?d[x-1]+Math.atan2(Math.sin(T-d[x-1]),Math.cos(T-d[x-1])):T}let f=(x,v,M)=>{let[T,b]=[Math.max(0,v-M),Math.min(o-1,v+M)];for(;!u(T,v);)T+=1;for(;!u(b,v);)b-=1;return(x[b]-x[T])/((b-T)*this.paso)};this.rumbo=d,this.curvatura=d.map((x,v)=>f(d,v,2)),this.pendiente=d.map((x,v)=>f(a,v,2)*100);let[m,_,p]=[[],[],[]];for(let{x,z:v,y:M,rumbo:T,hasta:b}of this.tuneles)for(let C=-b;C<=b;C+=4)m.push(x+Math.sin(T)*C),_.push(v+Math.cos(T)*C),p.push(M);if(this.detras=_p(t,this.paso,(x,v)=>this.monte(x,v)),this.detras){let{n:x}=this.detras;m.push(...this.detras.x.slice(0,x)),_.push(...this.detras.z.slice(0,x)),p.push(...this.detras.y.slice(0,x))}this.alturas=[...a,...p],this.linea=new Ha([...s,...m],[...r,..._]),this.corredor=new Set;let g=(x,v)=>{for(let M=Math.floor((x-210)/30);M<=(x+210)/30;M+=1)for(let T=Math.floor((v-210)/30);T<=(v+210)/30;T+=1)this.corredor.add(M*100003+T)};for(let x=0;x<o;x+=8)g(s[x],r[x]);for(let x=0;x<this.detras?.n;x+=8)g(this.detras.x[x],this.detras.z[x]);this.autovias=t.autovia.map(x=>{let v=this.punto(x.s);return{...x,cruce:v,linea:new Ha(x.x,x.z)}}),this.lagos.push(...vp(this)),this.rios=(t.rios??[]).map(x=>new gl(x)),this.puentesRio=gp(this.rios,t,this.paso),this.puentes=[];for(let{s:x}of this.autovias.filter(v=>!v.sobre).sort((v,M)=>v.s-M.s)){let v=this.puentes.at(-1);v&&x-32<v[1]?v[1]=x+32:this.puentes.push([x-32,x+32])}}#e(t,e,n){let s=this.saltos.find(r=>e<=r!=n<=r);return s===void 0?t[e]:e>s?t[s]+(t[s]-t[s-1])*(e-s):t[s+1]-(t[s+2]-t[s+1])*(s+1-e)}get tuneles(){let{ficha:t}=this,e=[...t.tunelesMudos??[]];if(t.salto!==void 0){let n=(s,r)=>{let[a,o]=r?[s-1,s]:[s,s+1],c=Math.atan2(t.x[o]-t.x[a],t.z[o]-t.z[a]),l=r?this.paso:0;return{x:t.x[s]+Math.sin(c)*l,z:t.z[s]+Math.cos(c)*l,y:t.y[s],rumbo:c,hasta:t.tunel,tapado:r?1:-1}};e.push(n(t.salto,!0),n(t.salto+1,!1))}return e}enTunel({x:t,z:e},n=0){return this.tuneles.some(s=>{let[r,a]=[t-s.x,e-s.z];return Math.abs(r*Math.sin(s.rumbo)+a*Math.cos(s.rumbo))<s.hasta+n&&Math.abs(r*Math.cos(s.rumbo)-a*Math.sin(s.rumbo))<12})}enPuente(t,e=0){return[...this.puentes,...this.puentesRio].some(([n,s])=>t>n-e&&t<s+e)}get desde(){return this.detras?-this.detras.largo:0}punto(t){if(t<0&&this.detras)return this.detras.punto(t);let{x:e,y:n,z:s}=this.ficha,r=xl(t/this.paso,0,e.length-1.0001),a=Math.floor(r),o=r-a,c=h=>ui(h[a],this.#e(h,a+1,a),o),l=h=>{let[u,d,f,m]=[this.#e(h,Math.max(0,a-1),a),h[a],this.#e(h,a+1,a),this.#e(h,Math.min(h.length-1,a+2),a)];return d+.5*o*(f-u+o*(2*u-5*d+4*f-m+o*(3*(d-f)+m-u)))};return{x:l(e),y:c(n),z:l(s),rumbo:c(this.rumbo),curvatura:c(this.curvatura),pendiente:c(this.pendiente)}}junto(t,e,n=0){let s=this.punto(t);return[s.x-Math.cos(s.rumbo)*e,s.y+n,s.z+Math.sin(s.rumbo)*e]}#i(t,e,n){let{x:s,z:r,paso:a,nx:o,nz:c}=this.ficha[t],l=xl((e-s)/a,0,o-1.001),h=xl((n-r)/a,0,c-1.001),[u,d]=[Math.floor(l),Math.floor(h)],f=(m,_)=>this.datos[t][(d+_)*o+u+m];return ui(ui(f(0,0),f(1,0),l-u),ui(f(0,1),f(1,1),l-u),h-d)}monte(t,e){return this.#i("cerca",t,e)/10}lejania(t,e){return this.#i("lejos",t,e)}uso(t,e){let{x:n,z:s,paso:r,nx:a,nz:o}=this.ficha.usos,[c,l]=[Math.round((t-n)/r),Math.round((e-s)/r)];return c<0||l<0||c>=a||l>=o?0:this.datos.usos[l*a+c]}enCorredor(t,e){return this.corredor.has(Math.floor(t/30)*100003+Math.floor(e/30))}pavimentar(t){this.pisado=new Ha(t.map(e=>e.x),t.map(e=>e.z))}explanar(t){this.#n=[],this.#t.clear();let e=t.map(({x:n,z:s,giro:r,ancho:a,fondo:o,baja:c=0})=>{let[l,h]=[Math.cos(r),Math.sin(r)],u=[-.5,0,.5].flatMap(d=>[-.5,0,.5].map(f=>this.suelo(n+d*a*l+f*o*h,s-d*a*h+f*o*l)));return{x:n,z:s,c:l,s:h,a:a/2+6,b:o/2+6,y:u.reduce((d,f)=>d+f)/u.length-c}});return this.#n=e,this.#t.clear(),e.map(({y:n})=>n)}distancia(t,e,n=90){let{d:s}=this.linea.mirar(t,e,n,this.alturas);for(let r of this.rotondas)s=Math.min(s,Math.max(0,Math.hypot(t-r.x,e-r.z)-r.radio-r.fuera+Fs));return s}libre(t,e,n){let s=this.distancia(t,e,n);return this.pisado?.recorrer(t,e,8,(r,a)=>{s=Math.min(s,a)}),this.orilla(t,e)===null&&!(this.lagoCerca(t,e)?.d<3)?s:0}lagoCerca(t,e){let n=this.#s(t,e);return this.rios.reduce((s,r)=>{let a=r.mirar(t,e);return a&&!(s?.d<=a.d)?a:s},n)}#s(t,e){let n=this.lagos.find(({x0:a,x1:o,z0:c,z1:l})=>t>a-40&&t<o+40&&e>c-40&&e<l+40);if(!n)return null;let[s,r]=[!1,1/0];return n.orilla.forEach(([a,o],c)=>{let[l,h]=n.orilla.at(c-1);o>e!=h>e&&t<(l-a)*(e-o)/(h-o)+a&&(s=!s);let u=Math.min(1,Math.max(0,((t-l)*(a-l)+(e-h)*(o-h))/((a-l)**2+(o-h)**2)));r=Math.min(r,Math.hypot(l+(a-l)*u-t,h+(o-h)*u-e))}),{y:n.y,d:s?-r:r,corta:n.corta}}orilla(t,e){let{orilla:n}=this.ficha;if(!n)return null;let[s,r]=[Math.round(t/$n)-n.x,Math.round(e/$n)-n.z];if(s<0||r<0||s>=n.nx||r>=n.nz)return null;let a=this.datos.orilla[r*n.nx+s];return a<-29e3?null:a/100}esMirador(t,e){if(!this.ficha.vistas)return!1;let{d:n,i:s}=this.linea.mirar(t,e,230,this.alturas);if(n>230||s>=this.rumbo.length)return!1;let r=Math.sign((this.ficha.z[s]-e)*-Math.sin(this.rumbo[s])+(this.ficha.x[s]-t)*Math.cos(this.rumbo[s]));return this.ficha.vistas.some(([a,o,c])=>s*this.paso>a&&s*this.paso<o&&r===c)}distanciaAutovia(t,e){let n=1/0;for(let s of this.autovias)n=Math.min(n,s.linea.mirar(t,e,60,s.y).d);return n}#r(t,e){let n=this.monte(t,e);for(let a of this.rotondas){let o=Math.hypot(t-a.x,e-a.z)-a.radio;o<60&&(n=ui(a.y-hs,n,ls(12,60,o)))}let s=this.linea.mirar(t,e,80,this.alturas);s.d<16&&(s.y=ui(this.alturas[s.i],s.y,ls(8,16,s.d))),s.d<72&&(n=ui(s.y-hs,n,ls(10,72,s.d)));for(let a of this.autovias){let o=a.linea.mirar(t,e,50,a.y);if(o.d>40)continue;let c=1-ls(12,a.sobre?40:24,o.d);a.sobre&&(c*=ls(16,46,Math.hypot(t-a.cruce.x,e-a.cruce.z))),n=ui(n,o.y-hs,c)}s.d<15&&(n=Math.min(n,this.linea.debajo(t,e,s.i,this.alturas)-hs)),s.d<40&&(n=Math.min(n,s.y-hs+Math.max(0,s.d-12)*.6));let r=this.lagoCerca(t,e);if(r?.rio){let a=s.d<40&&this.puentesRio.some(([c,l])=>s.i*this.paso>c+6&&s.i*this.paso<l-6),o=r.y+(r.d<0?Math.max(-2.4,r.d*.3):.35+r.d*.12);if(a)return o;r.d>0&&(n=Math.max(n,Math.min(o,s.d<40?s.y-hs:1/0))),r.d<14&&s.d>6&&(n=Math.min(n,Math.max(o,s.d<40?s.y-hs-(s.d-6)*.9:-1/0)))}else r&&r.d<25&&s.d>8&&(n=Math.min(n,Math.max(r.y+Math.max(-15,r.d)*.3,s.d<40?s.y-hs-(s.d-8)*.8:-1/0)));return n}esquina(t,e){let n=t*100003+e,s=this.#t.get(n);if(s===void 0){this.#t.size>5e5&&this.#t.clear();let[r,a]=[t*$n,e*$n];s=this.orilla(r,a)??this.#r(r,a);for(let o of this.#n){let[c,l]=[r-o.x,a-o.z],h=Math.max(Math.abs(c*o.c-l*o.s)-o.a,Math.abs(c*o.s+l*o.c)-o.b);h<14&&(s=ui(s,o.y,(1-ls(0,14,h))*ls(9,13,this.linea.mirar(r,a,20,this.alturas).d)))}this.#t.set(n,s)}return s}suelo(t,e){let[n,s]=[t/$n,e/$n],[r,a]=[Math.floor(n),Math.floor(s)],[o,c]=[n-r,s-a],[l,h,u,d]=[this.esquina(r,a),this.esquina(r+1,a),this.esquina(r,a+1),this.esquina(r+1,a+1)];return o+c<1?l+(h-l)*o+(u-l)*c:d+(u-d)*(1-o)+(h-d)*(1-c)}};var _l=class{lista=[];#t=new Map;constructor(t,e=2){for(let n=0;n<t.length;n+=6){if(!t[n+3])continue;let s={x:t[n]/e,z:t[n+1]/e,giro:t[n+2]/1e3,largo:t[n+3]/10,ancho:t[n+4]/10,alto:t[n+5]/10,numero:n/6};this.lista.push(s);let r=`${Math.floor(s.x/50)},${Math.floor(s.z/50)}`;this.#t.has(r)||this.#t.set(r,[]),this.#t.get(r).push(s)}}tocan(t,e,n){let[s,r]=[Math.floor(t/50),Math.floor(e/50)];for(let a=s-1;a<=s+1;a+=1)for(let o=r-1;o<=r+1;o+=1)for(let c of this.#t.get(`${a},${o}`)??[]){let[l,h]=[t-c.x,e-c.z],u=l*Math.sin(c.giro)+h*Math.cos(c.giro),d=l*Math.cos(c.giro)-h*Math.sin(c.giro);if(Math.abs(u)<c.largo/2+n&&Math.abs(d)<c.ancho/2+n)return!0}return!1}};function bp({x:i,z:t,largo:e,ancho:n},s){let r=Math.min(n,e)/2;return s.distancia(i,t,40)>=r+3.9&&s.libre(i,t,40)>=r+2.3&&s.distanciaAutovia(i,t)>=14}function Sp({x:i,z:t,giro:e,largo:n,ancho:s},r){let[a,o]=[n/2,s/2],c=[[a,o],[a,-o],[-a,o],[-a,-o]].map(([h,u])=>r.suelo(i+h*Math.sin(e)+u*Math.cos(e),t+h*Math.cos(e)-u*Math.sin(e))),l=(Math.max(...c)+Math.min(...c))/2+.1;return{suelo:l,fondo:l-Math.min(...c)+1.5}}var Tp=({ancho:i,alto:t})=>({azotea:t>11||i>24,cumbre:Math.min(i*.28,3.2),vuelo:.45});function vl(i,t,e=!1){let[n,s,r]=i.junto(t,e?-1.9:1.9),a=i.punto(t);return e?{x:n,y:s,z:r,rumbo:a.rumbo+Math.PI,curvatura:-a.curvatura,pendiente:-a.pendiente}:{...a,x:n,y:s,z:r}}function Zn(i){let t=i|0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var on=(i,t,e=0)=>Zn(Math.imul(i,73856093)^Math.imul(t,19349663)^Math.imul(e,83492791))();var us=`
uniform highp sampler2DArray horno, tinteSuelo, alturas; uniform sampler2D plano; uniform vec4 rejilla; uniform vec2 rejillaN;
/** xy: sitio dentro de la capa; z: qué capa, o -1; w: altura de la que parte. */
vec4 enCapa(vec2 p) {
  vec2 q = (p - rejilla.xy) / rejilla.z; vec2 c = floor(q);
  if (c.x < 0.0 || c.y < 0.0 || c.x >= rejillaN.x || c.y >= rejillaN.y) return vec4(0.0, 0.0, -1.0, 0.0);
  vec2 d = texelFetch(plano, ivec2(c), 0).rg; return vec4(q - c, d);
}
vec2 alBorde(vec2 u, float n) { return (u * (n - 1.0) + 0.5) / n; }
/** Sol duro, sol suave, hueco (oclusión) y alto de la hierba. */
vec4 mirarHorno(vec4 q) { return q.z < 0.0 ? vec4(1.0, 1.0, 1.0, 0.0) : textureLod(horno, vec3(alBorde(q.xy, 512.0), q.z), 0.0); }
float mirarAltura(vec4 q) { return q.w + textureLod(alturas, vec3(alBorde(q.xy, 128.0), q.z), 0.0).r; }
#ifdef SUAVE
  #define SOL_HORNEADO(h) (h).g
#else
  #define SOL_HORNEADO(h) (h).r
#endif
`,Rr=`
uniform highp sampler2DShadow viva; uniform mat4 aViva; uniform float vivaPaso;
float sombraViva(vec3 p) {
  #ifdef HOJA_HORNO
    return 1.0;
  #endif
  vec3 c = (aViva * vec4(p, 1.0)).xyz;
  if (min(c.x, c.y) < 0.004 || max(c.x, c.y) > 0.996 || c.z > 1.0) return 1.0;
  #ifdef SUAVE
    float s = 0.0;
    for (int i = 0; i < 9; i++) { float a = float(i) * 2.4; s += texture(viva, vec3(c.xy + vec2(cos(a), sin(a)) * sqrt(float(i) + 0.4) * vivaPaso * 0.75, c.z)); }
    return s / 9.0;
  #else
    return texture(viva, c);
  #endif
}
`,Li=`
uniform vec3 solDir, solColor, cieloLuz, sueloLuz, nieblaColor; uniform float nieblaFuerza, reloj;
vec3 enNiebla(vec3 c, float d) { float f = d * nieblaFuerza; return mix(nieblaColor, c, exp(-f * f)); }
vec3 ambiente(float y) { return mix(sueloLuz, cieloLuz, y * 0.5 + 0.5); }
`,Ap=`
/** alb: color; sol: cuánto le da, de 0 a 1; hueco: oclusión; rug: rugosidad; hoja: cuánta luz deja pasar. */
vec3 iluminar(vec3 alb, vec3 n, vec3 v, float sol, float hueco, float rug, float hoja) {
  float nl = max(dot(n, solDir), 0.0);
  vec3 c = alb * (ambiente(n.y) * hueco + solColor * nl * sol);
  #ifdef RUGOSO
    vec3 h = normalize(solDir + v); float nh = max(dot(n, h), 0.0), nv = max(dot(n, v), 0.0); float a = rug * rug; float a2 = a * a;
    float d = nh * nh * (a2 - 1.0) + 1.0; float lh = max(dot(solDir, h), 0.1);
    float f = 0.04 + 0.96 * pow(1.0 - nv, 5.0);
    c += solColor * sol * nl * 0.04 * a2 / (d * d * lh * lh * (rug * 4.0 + 2.0)) + cieloLuz * f * (1.0 - rug) * hueco;
  #endif
  #ifdef TRANSLUZ
    if (hoja > 0.0) c += alb * vec3(1.25, 1.15, 0.45) * solColor * sol * hoja * (0.22 + 0.9 * pow(max(dot(-v, solDir), 0.0), 3.0)) * (0.35 + 0.65 * hueco);
  #endif
  return c;
}
#ifdef BORDE
vec3 filo(vec3 c, vec3 n, vec3 v, float hueco, vec3 tinte) {
  float b = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
  return c + (cieloLuz * 0.35 + solColor * 0.55 * pow(max(dot(-v, solDir), 0.0), 2.0)) * b * hueco * 0.55 * tinte;
}
#else
  #define filo(c, n, v, hueco, tinte) (c)
#endif
`,Ep=`
uniform sampler2D manchas;
float mancha(vec2 p, float tam) { return texture2D(manchas, p / (tam * 32.0)).r; }
`;var yl={giro:.42,alto:.56},Wa={cerca:[28,40],medio:[84,110]},Rn=1.5,Ml=(i,t=1)=>{let e=new Mt(i);return new P(e.r*t,e.g*t,e.b*t)};function nM(){let i=Math.cos(yl.alto),t=e=>({value:e});return{solDir:t(new P(Math.sin(yl.giro)*i,Math.sin(yl.alto),Math.cos(yl.giro)*i)),solColor:t(Ml("#ffdfae",4.3/Math.PI)),cieloLuz:t(Ml("#d3e8ff",1.75/Math.PI)),sueloLuz:t(Ml("#a4b676",1.5/Math.PI)),nieblaColor:t(Ml("#cfe4ea")),nieblaFuerza:t(75e-6),reloj:t(0),horno:t(null),tinteSuelo:t(null),alturas:t(null),plano:t(null),rejilla:t(new ae),rejillaN:t(new nt),viva:t(null),aViva:t(new zt),vivaPaso:t(.001),laminas:t(null),manchas:t(null),panorama:t(null),espejo:t(null),aEspejo:t(new zt),hayEspejo:t(0),nivel:t(0),atlas:t(null)}}var wp=`
  #ifdef FUNDE
    float lejania = distance(a0.xyz, cameraPosition); float queda = 1.0 - (a1.w < 2.5 ? smoothstep(${Wa.cerca.map(i=>i.toFixed(1)).join()}, lejania) : smoothstep(${Wa.medio.map(i=>i.toFixed(1)).join()}, lejania));
    funde = a1.w < 0.5 ? 2.0 : mod(a1.w, 2.0) > 0.5 ? queda : 10.0 + queda;
  #endif`,iM=`
attribute vec4 nor; attribute vec4 tinte;
#ifdef LOTE
  attribute vec4 a0; attribute vec4 a1; attribute vec4 a2;
#endif
varying vec3 P; varying vec3 N; varying vec4 C; varying vec2 uvM; varying float hueco;
#ifdef FUNDE
  varying float funde;
#endif
void main() {
  vec4 p = modelMatrix * vec4(position, 1.0); vec3 n = nor.xyz; C = vec4(tinte.rgb * tinte.rgb * ${Rn}, tinte.a); hueco = nor.w; uvM = uv;
  #ifdef LOTE
    float s = sin(a0.w), c = cos(a0.w); vec3 t = a1.xyx;
    p.xyz *= t; n /= t; p.xyz = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x) + a0.xyz; n = vec3(c * n.x + s * n.z, n.y, c * n.z - s * n.x);
    C.rgb *= a2.rgb * a2.rgb * ${Rn};
  #endif
  P = p.xyz; N = n; gl_Position = projectionMatrix * viewMatrix * p;
  ${wp}
}`,sM=`
varying vec3 P; varying vec3 N; varying vec4 C; varying vec2 uvM; varying float hueco;
#ifdef FUNDE
  varying float funde;
#endif
uniform highp sampler2DArray laminas; uniform sampler2D dibujo, atlas;
${us}${Rr}${Li}${Ep}${Ap}
float rug = 0.92;
/** Pega una lámina: relieve en los ejes U y V, rugosidad y tono. */
vec3 pegar(float capa, vec2 p, vec3 U, vec3 V, float fuerza, float tono, inout vec3 alb) {
  vec4 q = texture(laminas, vec3(p, capa)); rug = q.b; alb *= mix(1.0, q.a * 2.0, tono);
  #ifdef RELIEVE
    vec2 g = (q.rg * 2.0 - 1.0) * fuerza; return U * g.x + V * g.y;
  #else
    return vec3(0.0);
  #endif
}
#if defined(RELIEVE) || defined(RUGOSO) || defined(RUIDOSO)
  #define CON_LAMINAS
#endif
const vec3 X = vec3(1, 0, 0), Y = vec3(0, 1, 0), Z = vec3(0, 0, 1);
`,rM={SUELO:`
    vec4 q = enCapa(P.xz); vec4 h = mirarHorno(q); vec3 alb = C.rgb; float nieve = C.a;
    #ifdef CERCANO
      if (q.z >= 0.0) { alb = texture(tinteSuelo, vec3(alBorde(q.xy, 256.0), q.z)).rgb; alb *= alb; }
    #endif
    alb *= texture2D(dibujo, uvM).rgb;
    float lejos = distance(P, cameraPosition);
    #ifdef RUIDOSO
      float m = mancha(P.xz, 9.0) * 0.55 + mancha(P.zx, 41.0) * 0.45; alb *= 0.6 + 0.8 * m; alb = mix(alb, alb * vec3(1.18, 1.02, 0.7), smoothstep(0.52, 0.8, mancha(P.xz + 70.0, 23.0)) * 0.7);
    #endif
    #ifdef CON_LAMINAS
      if (lejos < 260.0) n = normalize(n + pegar(2.0, P.xz / 3.1, X, Z, 0.8, 0.4, alb) * smoothstep(260.0, 60.0, lejos));
      rug = 0.96;
    #endif
    float hue = 1.0;
    #ifdef HUECOS
      hue = h.b;
    #endif
    float sol = sombraViva(P);
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif
    alb = mix(alb, vec3(5.5), nieve);
    c = iluminar(alb, n, v, sol, hue, rug, 0.0);`,ASFALTO:`
    vec4 h = mirarHorno(enCapa(P.xz)); vec3 alb = texture2D(dibujo, uvM).rgb;
    float pinta = smoothstep(0.55, 0.8, alb.g);
    #ifdef RUIDOSO
      alb *= mix(vec3(1.0), vec3(0.72, 0.705, 0.68) + 0.5 * mancha(P.xz, 5.0) , 1.0 - pinta * 0.7);
    #endif
    #ifdef CON_LAMINAS
      float lejos = distance(P, cameraPosition);
      n = normalize(n + pegar(0.0, P.xz / 0.85, X, Z, mix(1.25, 0.4, pinta) * smoothstep(90.0, 20.0, lejos), mix(0.6, 0.15, pinta), alb)); rug = mix(rug * 0.9, 0.55, pinta);
    #endif
    float hue = 1.0;
    #ifdef HUECOS
      hue = h.b;
    #endif
    float sol = sombraViva(P);
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif
    c = iluminar(alb, n, v, sol, hue, rug, 0.0);`,ARCEN:`
    vec4 h = mirarHorno(enCapa(P.xz)); vec3 alb = C.rgb; float verde = C.a;
    #ifdef CON_LAMINAS
      vec3 g = alb; vec3 r = pegar(1.0, P.xz / 1.7, X, Z, 1.0, 1.0, g); alb = mix(g * 1.05, alb * texture2D(dibujo, uvM).rgb, verde); n = normalize(n + r * (1.0 - verde));
    #else
      alb *= texture2D(dibujo, uvM).rgb;
    #endif
    #ifdef RUIDOSO
      alb *= 0.78 + 0.44 * mancha(P.xz, 3.0);
    #endif
    float hue = 1.0;
    #ifdef HUECOS
      hue = h.b;
    #endif
    float sol = sombraViva(P);
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif
    c = iluminar(alb, n, v, sol, hue, rug, 0.0);`,SOLIDO:`
    vec3 alb = C.rgb; int de = int(C.a * 255.0 / 40.0 + 0.5); float hoja = 0.0; float hue = 1.0;
    #ifdef HUECOS
      hue = hueco;
    #endif
    if (de == 2) { hoja = 1.0; rug = 0.75; }
    #ifdef CON_LAMINAS
      else if (de == 1) { vec3 U = normalize(cross(Y, n) + 1e-4); alb *= vec3(0.9, 0.82, 0.75); n = normalize(n + pegar(3.0, vec2(dot(P, U) * 0.9, P.y * 0.5), U, Y, 1.3, 1.0, alb)); }
      else if (de >= 3) {
        vec3 U = abs(n.y) > 0.98 ? X : normalize(cross(Y, n)); vec3 V = cross(n, U); vec2 p = vec2(dot(P, U), dot(P, V));
        if (de == 5) rug = 0.12;
        else if (de == 4) n = normalize(n + pegar(5.0, vec2(p.x, -p.y * 0.8) / 1.3, U, -V, 1.1, 1.0, alb));
        else n = normalize(n + pegar(4.0, p / 2.6, U, V, 0.6, 0.75, alb));
      }
    #endif
    c = iluminar(alb, n, v, sombraViva(P), hue, rug, hoja);
    c = filo(c, n, v, hue, hoja > 0.0 ? alb * 1.6 : vec3(1.0));`,AGUA:`
    float lejos = distance(P, cameraPosition); vec3 alb = C.rgb * texture2D(dibujo, uvM - vec2(0.0, reloj * 0.075)).rgb;
    float sol = sombraViva(P); vec4 q = enCapa(P.xz); vec4 h = mirarHorno(q);
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif
    vec2 r = vec2(0.0);
    #ifdef RELIEVE
      r = (texture(laminas, vec3(uvM * vec2(3.1, 1.6) - vec2(0.0, reloj * 0.11), 2.0)).rg + texture(laminas, vec3(uvM.yx * vec2(2.3, 4.7) + vec2(reloj * 0.07, 0.0), 2.0)).rg - 1.0);
      n = normalize(vec3(r.x * 0.16, 1.0, r.y * 0.16));
    #endif
    c = alb * (ambiente(n.y) + solColor * max(dot(n, solDir), 0.0) * sol);
    #if defined(CAUSTICAS) || defined(REFLEJO)
      // Lo que se ve dentro del agua: verde oscuro en lo hondo
      c = mix(c, vec3(0.018, 0.085, 0.082) * (0.5 + 0.8 * sol), 0.72);
    #endif
    #ifdef CAUSTICAS
      float hondo = q.z < 0.0 ? 9.0 : P.y - mirarAltura(q);
      if (hondo < 2.2 && lejos < 220.0) {
        // El fondo, con la red de luz que dibuja el sol al pasar por las olas
        vec2 f = P.xz + r * 0.25 - v.xz / max(v.y, 0.25) * max(hondo, 0.0) * 0.6; vec4 g = texture(laminas, vec3(f / 2.1, 1.0));
        vec2 e = f * 0.55; float t = reloj * 0.55; float red = 1.0;
        for (int i = 0; i < 2; i++) { e += vec2(sin(e.y * 1.7 + t), cos(e.x * 1.5 - t * 0.8)) * 0.6; float w = abs(sin(e.x * 2.1 + t * 0.7) + cos(e.y * 2.3 - t * 0.6)); red *= smoothstep(0.0, 0.75, w); }
        vec3 fondo = vec3(0.34, 0.29, 0.19) * (0.4 + 1.2 * g.a);
        fondo *= cieloLuz * 0.6 + solColor * sol * (0.42 + 1.7 * (1.0 - red) * smoothstep(0.0, 0.25, hondo));
        c = mix(c, fondo * vec3(0.72, 1.0, 0.86), exp(-max(hondo, 0.0) * 1.5));
      }
    #endif
    #ifdef REFLEJO
      float nv = max(dot(n, v), 0.0); float F = 0.03 + 0.97 * pow(1.0 - nv, 4.0);
      vec3 refl = cieloLuz * 1.1;
      if (hayEspejo > 0.5) { vec4 e = aEspejo * vec4(P.x, nivel, P.z, 1.0); refl = texture2D(espejo, clamp(e.xy / e.w + r * vec2(0.014, 0.04) * min(1.0, 30.0 / lejos), 0.002, 0.998)).rgb; }
      c = mix(c, refl, F);
    #endif
    #ifdef RUGOSO
      vec3 hh = normalize(solDir + v); vec2 br = texture(laminas, vec3(uvM * vec2(9.0, 5.0) + vec2(reloj * 0.05, -reloj * 0.2), 2.0)).rg - 0.5;
      vec3 nb = normalize(vec3(br.x * 0.5 + r.x * 0.1, 1.0, br.y * 0.5 + r.y * 0.1)); c += solColor * sol * pow(max(dot(nb, hh), 0.0), 420.0) * 7.0;
    #endif`,CHAPA:`
    vec4 t = texture2D(atlas, uvM); c = iluminar(t.rgb * t.rgb * 2.0, n, v, sombraViva(P), 1.0, 0.5, 0.0) + t.rgb * t.rgb * 0.3;`,IMPOSTOR:`
    vec4 t = texture2D(atlas, uvM); if (t.a < 0.42) discard; t.rgb /= t.a;
    c = t.rgb * t.rgb * 2.0 * C.rgb;`},aM=i=>`${i==="AGUA"?"uniform sampler2D espejo; uniform mat4 aEspejo; uniform float hayEspejo, nivel;":""}${sM}
void main() {
  #ifdef FUNDE
    float salta = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (funde > 5.0 ? salta < funde - 10.0 : salta >= funde) discard;
  #endif
  vec3 n = normalize(N), v = normalize(cameraPosition - P), c;
  ${rM[i]}
  #ifdef HOJA_HORNO
    gl_FragColor = vec4(sqrt(clamp(c * 0.5, 0.0, 1.0)), 1.0);
  #else
    gl_FragColor = vec4(enNiebla(c, distance(P, cameraPosition)), 1.0);
  #endif
}`,oM=`
attribute vec4 a0; attribute vec4 a1; attribute vec4 a2; uniform vec4 fichas[4]; uniform float vistas;
varying vec3 P; varying vec3 N; varying vec4 C; varying vec2 uvM; varying float hueco;
#ifdef FUNDE
  varying float funde;
#endif
void main() {
  vec4 f = fichas[int(a1.z + 0.5)]; vec2 mira = a0.xz - cameraPosition.xz; float a = atan(mira.x, mira.y); vec2 lado = normalize(vec2(mira.y, -mira.x) + 1e-5);
  // Ancho, alto y pie de la foto, en metros
  vec3 p = a0.xyz + vec3(-lado.x, 0.0, -lado.y) * position.x * f.x * a1.x + vec3(0.0, (position.y * f.y + f.z) * a1.y, 0.0);
  float cual = mod(floor(a / 6.2831853 * vistas + 0.5) + vistas, vistas);
  uvM = vec2((cual + position.x + 0.5) / vistas, (f.w + position.y) / 4.0);
  P = p; N = vec3(0, 1, 0); C = vec4(a2.rgb * a2.rgb * ${Rn}, 0.0); hueco = 1.0; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  ${wp}
}`,bl=class{todos=new Set;#t={};constructor(){this.u=nM()}crear(t,{dibujo:e=null,defines:n={},vertice:s=t==="IMPOSTOR"?oM:iM,uniforms:r={},...a}={}){return this.apuntar(new ve({uniforms:{...this.u,dibujo:{value:e},...r},vertexShader:s,fragmentShader:aM(t),defines:n,...a}))}apuntar(t){return t.userData.propios={...t.defines},t.defines={...t.userData.propios,...this.#t},this.todos.add(t),t}poner(t){this.#t=t;for(let e of this.todos)e.defines={...e.userData.propios,...t},e.needsUpdate=!0}};var Ir=0,Cp=1,Fu=2,Sl=3,Rp=4,Ip=5,Di={ahora:0,sinEncoger:0},ds={si:!0},Nu=new Mt,Ne=class{p=[];n=[];c=[];uv=[];i=[];get puntos(){return this.p.length/3}punto(t,e,n,s=Ir,r=1,a=null){return this.p.push(t[0],t[1],t[2]),this.n.push(e[0],e[1],e[2],r),this.c.push(Math.sqrt(Math.min(1,n.r/Rn)),Math.sqrt(Math.min(1,n.g/Rn)),Math.sqrt(Math.min(1,n.b/Rn)),s*40/255),a&&this.uv.push(a[0],a[1]),this.puntos-1}meter(t,e,n,s=Ir,r=1){let a=t.index?t:new Se().copy(t),[{position:o,normal:c},l]=[a.attributes,this.puntos],[h,u,d]=[new P,new P,n&&new Ht().getNormalMatrix(n)];for(let f=0;f<o.count;f+=1){h.fromBufferAttribute(o,f),u.fromBufferAttribute(c,f),Nu.set(typeof e=="function"?e(h.x,h.y,h.z):e);let m=typeof r=="function"?r(h.x,h.y,h.z):r;n&&(h.applyMatrix4(n),u.applyMatrix3(d).normalize()),this.punto([h.x,h.y,h.z],[u.x,u.y,u.z],Nu,s,m)}if(a.index)for(let f of a.index.array)this.i.push(l+f);else for(let f=0;f<o.count;f+=1)this.i.push(l+f);return this}tira(t){let e=t[0].length,n=this.puntos,[s,r,a]=[new P,new P,new P],o=(c,l)=>t[Math.min(t.length-1,Math.max(0,c))][Math.min(e-1,Math.max(0,l))].p;t.forEach((c,l)=>c.forEach(({p:h,color:u,clase:d,hueco:f,uv:m,normal:_},p)=>{_?a.set(..._):(s.set(...o(l,p+1)).sub(r.set(...o(l,p-1))),r.set(...o(l+1,p)).sub(a.set(...o(l-1,p))),a.crossVectors(s,r).normalize()),this.punto(h,[a.x,a.y,a.z],Nu.set(u??"#ffffff"),d,f,m)}));for(let c=0;c<t.length-1;c+=1)for(let l=0;l<e-1;l+=1){let h=n+c*e+l;this.i.push(h,h+1,h+e,h+1,h+e+1,h+e)}return this}cerrar(t=new Se){let e=this.puntos,[n,s]=[[1/0,1/0,1/0],[-1/0,-1/0,-1/0]];for(let h=0;h<this.p.length;h+=1)n[h%3]=Math.min(n[h%3],this.p[h]),s[h%3]=Math.max(s[h%3],this.p[h]);let r=new zt,a=(h,u,d,f)=>t.setAttribute(h,new Ie(u,d,f));if(ds.si){let[h,u]=[n.map((m,_)=>(m+s[_])/2),n.map((m,_)=>Math.max(.001,(s[_]-m)/2))];r.makeScale(...u).setPosition(...h);let d=new Int16Array(e*4);for(let m=0;m<e;m+=1)for(let _=0;_<3;_+=1)d[m*4+_]=Math.round((this.p[m*3+_]-h[_])/u[_]*32767);let f=new na(d,4);t.setAttribute("position",new ia(f,3,0,!0)),a("nor",Int8Array.from(this.n,m=>Math.round(Math.max(-1,Math.min(1,m))*127)),4,!0),a("tinte",Uint8Array.from(this.c,m=>Math.round(m*255)),4,!0),Di.ahora+=d.byteLength}else a("position",new Float32Array(this.p),3),a("nor",new Float32Array(this.n),4),a("tinte",new Float32Array(this.c),4),Di.ahora+=this.p.length*4;this.uv.length&&a("uv",new Float32Array(this.uv),2),t.setIndex(new Ie(ds.si&&e<65536?new Uint16Array(this.i):new Uint32Array(this.i),1));for(let h of["nor","tinte","uv"])Di.ahora+=t.attributes[h]?.array.byteLength??0;Di.ahora+=t.index.array.byteLength,Di.sinEncoger+=(this.p.length+this.n.length+this.c.length+this.uv.length+this.i.length)*4;let[o,c]=[new P(...n),new P(...s)],l=new ln(o,c);return t.boundingSphere=l.clone().applyMatrix4(r.clone().invert()).getBoundingSphere(new Yi),{geometria:t,matriz:r,caja:l}}pieza(t){let{geometria:e,matriz:n,caja:s}=this.cerrar(),r=new Yt(e,t);return r.matrixAutoUpdate=!1,r.matrix.copy(n),r.matrixWorld.copy(n),r.userData.caja=s,r}},di=class i extends Yt{cuantas=0;isLote=!0;constructor(t,e,n){let s=new Cs,{matriz:r}=t.cerrar(s);super(s,e),this.matrixAutoUpdate=!1,this.matrix.copy(r),this.matrixWorld.copy(r),this.frustumCulled=!1,this.reservar(n)}reservar(t){this.cabida=t;let e=n=>new si(new Float32Array(t*n),n).setUsage(el);[this.a0,this.a1]=[e(4),e(4)],this.a2=new si(new Uint8Array(t*4),4,!0).setUsage(el);for(let n of["a0","a1","a2"])this.geometry.setAttribute(n,this[n])}vaciar(){this.cuantas=0}meter({a0:t,a1:e,a2:n},s,r=0){if(this.cuantas>=this.cabida)return;let[a,o]=[this.cuantas*4,s*4];for(let c=0;c<4;c+=1)this.a0.array[a+c]=t[o+c],this.a1.array[a+c]=e[o+c],this.a2.array[a+c]=n[o+c];this.a1.array[a+3]=r,this.cuantas+=1}subir(){if(this.geometry.instanceCount=this.sueltas?Math.min(1,this.cuantas):this.cuantas,this.visible=this.cuantas>0,!!this.cuantas)for(let t of[this.a0,this.a1,this.a2])t.clearUpdateRanges(),t.addUpdateRange(0,this.cuantas*4),t.needsUpdate=!0}static unaAUna(t,e,n,s){let r=this,a=t.getContext(),o=s.index.array instanceof Uint16Array?a.UNSIGNED_SHORT:a.UNSIGNED_INT,c=a.getParameter(a.CURRENT_PROGRAM),l=["a0","a1","a2"].map(u=>a.getAttribLocation(c,u)).map((u,d)=>({donde:u,corto:d===2,bufer:u<0?null:a.getVertexAttrib(u,a.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)})).filter(u=>u.bufer),h=u=>{for(let{donde:d,corto:f,bufer:m}of l)a.bindBuffer(a.ARRAY_BUFFER,m),a.vertexAttribPointer(d,4,f?a.UNSIGNED_BYTE:a.FLOAT,f,0,u*(f?4:16))};for(let u=1;u<r.cuantas;u+=1)h(u),a.drawElementsInstanced(a.TRIANGLES,s.index.count,o,0,1);h(0)}juntas(t){this.sueltas=!t,this.onAfterRender=t?()=>{}:i.unaAUna}};var Lr=i=>new Mt(i),Ou=["#5fa838","#4f9a35","#77b540","#8fbf45","#3f8a3a","#b8b03c"].map(Lr),cM=["#6f9f5f","#7fae68","#5f9156"].map(Lr),fs=["carbayu","ocalito","mato"],Np={carbayu:[[2.3,0,4.4,0,.9],[1.6,1.5,3.7,.5,.9],[1.5,-1.3,3.9,-.7,.9]],ocalito:[[1.35,0,8.6,0,1.9],[.95,.75,6.9,.3,1.3],[.8,-.65,7.7,-.3,1.4]],mato:[[1.05,0,.6,0,.9],[.8,.9,.45,.2,.9]]},Pp={carbayu:[2.6,.32,"#8a6242"],ocalito:[8,.2,"#cdbfa6"]},Xa={carbayu:[7.4,7.4,0],ocalito:[4.6,11.8,0],mato:[4.2,2.4,-.4]},qa=(i,t,e)=>{let n=Math.min(1,Math.max(0,(e-i)/(t-i)));return n*n*(3-2*n)},lM=Lr("#ffffff");function Fp(i,t,e){if(!Pp[t])return;let[n,s,r]=Pp[t];i.meter(new Fn(s*.7,s,n,e,1,!0),r,he(0,n/2,0),Cp,(a,o)=>.45+.5*qa(n/2,-n/2+.4,o))}function Bu(i,t){let e=new Ne;Fp(e,i,6);let[n,s,r]=[lM,Lr("#9fb39a"),Lr("#000")];return Np[i].slice(0,t?3:1).forEach(([a,o,c,l,h],u)=>e.meter(new $i(t?a:a*1.15,t&&!u?2:1),(d,f)=>r.copy(s).lerp(n,qa(-a*.8,a*.9,f)),he(o,c,l,{sy:h}),Ir,(d,f)=>.55+.45*qa(-a,a*.6,f))),e}function Lp(i,t,e,n){let s=new Ne;Fp(s,i,n>2?8:5);let r=Zn(41+i.length),[a,o,c,l,h,u,d]=[new P(0,1,0),new P,new We,new We,new P,new P,Lr("#000")],f=Np[i];return f.forEach(([m,_,p,g,x],v)=>{s.meter(new $i(m*.88,n>2&&!v?2:1),"#a3b596",he(_,p,g,{sy:x}),Fu,(T,b)=>.42+.35*qa(-m,m,b));let M=Math.round(m*m*x*t)+6;for(let T=0;T<M;T+=1){let b=1-2*(T+.5)/M;if(b<-.8)continue;let C=T*2.39996+r()*.7,y=Math.sqrt(1-b*b),E=.94+.14*r(),R=new P(_+Math.cos(C)*y*m*E,p+b*m*x*E,g+Math.sin(C)*y*m*E);if(f.some(([G,N,z,V,J],tt)=>tt!==v&&Math.hypot(R.x-N,(R.y-z)/J,R.z-V)<G*.86)){r(),r(),r();continue}u.set(Math.cos(C)*y,b/x,Math.sin(C)*y).normalize(),o.copy(u).add(h.set(r()-.5,r()-.5,r()-.5).multiplyScalar(1.15)).normalize(),c.setFromUnitVectors(a,o).multiply(l.setFromAxisAngle(a,r()*6.28));let I=e*(.75+.55*r())*(i==="mato"?.72:1),D=.5+.5*qa(-.75,.5,b),B=.86+.3*r();for(let G=0;G<n;G+=1){let N=G*6.2832/n+.4*r(),[z,V,J]=[Math.sin(N),Math.cos(N),.14+.24*r()],[tt,dt]=[.62,n>2?.26:.36],pt=s.puntos;[[-.05,0,0,.84],[tt*.5,-dt,J*.75,1],[tt*.5,dt,J*.75,1],[tt,0,J,1.16]].forEach(([Et,Xt,se,Ot])=>{h.set(V*Et-z*Xt,se,z*Et+V*Xt).multiplyScalar(I).applyQuaternion(c).add(R),o.copy(u).multiplyScalar(.75).add(a.clone().applyQuaternion(c).multiplyScalar(.45)).normalize(),s.punto([h.x,h.y,h.z],[o.x,o.y,o.z],d.setRGB(Ot*B,Ot*B,Ot*B*.94),Fu,D)}),s.i.push(pt,pt+1,pt+2,pt+1,pt+3,pt+2)}}}),s}var zu=i=>({hojas:[Lp(i,62,.5,4),Lp(i,27,.8,2)],lisas:[Bu(i,1),Bu(i,1)],lejos:Bu(i,0)}),Pr=9,Dp=32;function Op(i,t,e){let n=[],s=[],r=[],a=[],{x:o,z:c}=i.ficha,[l,h,u,d]=[Math.min(...o)-210,Math.max(...o)+210,Math.min(...c)-210,Math.max(...c)+210],f=(p,g,x,v,M,T)=>{let b=v*(.85+.3*on(Math.round(g),Math.round(x),9));n.push(g,i.suelo(g,x)-.15,x,M),s.push(v,b,p,0),r.push(...[T.r,T.g,T.b].map(C=>Math.round(Math.sqrt(Math.min(1,C/Rn))*255)),255),a.push(p)};for(let p=Math.ceil(l/Pr);p<h/Pr;p+=1)for(let g=Math.ceil(u/Pr);g<d/Pr;g+=1){let[x,v]=[(p+on(p,g,4))*Pr,(g+on(p,g,5))*Pr];if(!i.enCorredor(x,v))continue;let M=i.uso(x,v),{linde:T}=e(x,v),b=on(p,g,6),C=M===1,y=!C&&M!==2&&T<5;if(b>(C||y?.62:M===2?.07:M===3?.05:.018))continue;let E=i.libre(x,v,90);if(E<(C?8.5:9.5)||t.tocan(x,v,4)||C&&E>120&&b>.34)continue;let[R,I]=[on(p,g,7)*6.28,on(p,g,8)];if(y&&I<.72){f(2,x,v,.8+I*1.1,R,Ou[Math.floor(I*60)%5]);continue}let D=.85+.75*on(p,g,10);C&&on(Math.floor(x/90),Math.floor(v/90),11)>.62?f(1,x,v,D*1.15,R,cM[Math.floor(I*3)]):f(0,x,v,D,R,Ou[Math.floor(I*Ou.length)])}let m={a0:new Float32Array(n),a1:new Float32Array(s),a2:new Uint8Array(r),clase:new Uint8Array(a),cuantos:a.length},_=new Map;for(let p=0;p<a.length;p+=1){let[g,x,v]=[n[p*4],n[p*4+1],n[p*4+2]],M=`${Math.floor(g/Dp)},${Math.floor(v/Dp)}`;_.has(M)||_.set(M,{caja:new ln,arboles:[]});let T=_.get(M),[b,C]=[Xa[fs[a[p]]][0]*.5*s[p*4],Xa[fs[a[p]]][1]*s[p*4+1]];T.caja.expandByPoint(new P(g-b,x-.5,v-b)).expandByPoint(new P(g+b,x+C,v+b)),T.arboles.push(p)}return{...m,celdas:[..._.values()]}}var Up=[900,1500],Tl=class{#t=null;#n=new Un;#e=new ln;#i=new zt;pintados=0;constructor(t,e,n){this.lista=t;let s=e.crear("SOLIDO",{defines:{LOTE:1,FUNDE:1},side:ne});this.lotes=fs.map(r=>{let{hojas:a,lisas:o,lejos:c}=zu(r),l=(h,u)=>{let d=new di(h,s,u);return n.add(d),d};return{hojas:a.map((h,u)=>l(h,Up[u])),lisas:o.map((h,u)=>l(h,Up[u])),lejos:l(c,t.cuantos)}}),this.todos=this.lotes.flatMap(r=>[...r.hojas,...r.lisas,r.lejos])}ponerImpostores(t){this.impostores=t,this.todos.push(t)}repartir(t,e,n=!1){let{position:s,quaternion:r}=t,a=this.#t;if(!n&&a&&a.p.distanceToSquared(s)<1&&Math.abs(a.q.dot(r))>.99997&&a.fov===t.fov&&a.vista===this.oclusion?.vuelta)return!1;if(this.#t=e.reserva&&a?Object.assign(a,{fov:t.fov,vista:this.oclusion?.vuelta}):{p:s.clone(),q:r.clone(),fov:t.fov,vista:this.oclusion?.vuelta},this.#t.p.copy(s),this.#t.q.copy(r),this.#n.setFromProjectionMatrix(this.#i.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse)),!e.reserva)for(let h of this.todos)h.cuantas&&(h.geometry.dispose(),h.reservar(h.cabida));for(let h of this.todos)h.vaciar();let{lista:o}=this,{a0:c,clase:l}=o;this.pintados=0;for(let h of o.celdas)if(!(e.camara&&!this.#n.intersectsBox(this.#e.copy(h.caja).expandByScalar(2.5)))&&!(e.oclusion&&h.tapada))for(let u of h.arboles){let d=Math.hypot(c[u*4]-s.x,c[u*4+1]-s.y,c[u*4+2]-s.z),f=this.lotes[l[u]],m=e.frondosos?f.hojas:f.lisas,_=e.impostores?this.impostores:f.lejos,[p,g]=Wa.cerca,[x,v]=Wa.medio;e.niveles?d<p-1.5?m[0].meter(o,u):d<g+1.5?(m[0].meter(o,u,1),m[1].meter(o,u,2)):d<x-1.5?m[1].meter(o,u):d<v+1.5?(m[1].meter(o,u,3),_.meter(o,u,4)):_.meter(o,u):(d<170&&m[0].cuantas<m[0].cabida?m[0]:_).meter(o,u),this.pintados+=1}for(let h of this.todos)h.subir();return!0}};var[ps,In,Os,fi,pi,ku]=["#fbf8f2","#f2529f","#cf3f9d","#7a3ab8","#33207c","#1b1e24"],zp=i=>new Ji({roughness:.3,map:Ns(i)});function hM(){let[i,t]=[2048,1024],e=cs(i,t),n=e.getContext("2d");n.fillStyle=ps,n.fillRect(0,0,i,t);let[s,r]=[t*.36,t*.6];n.fillStyle=fi,n.fillRect(0,0,i,s),n.fillStyle=In,n.fillRect(0,s,i,r-s),n.fillStyle=fi;let a=i/48;for(let c=-4;c<52;c+=1){let l=(r-s)*[.55,.85,.35,.7][(c+8)%4];n.beginPath(),n.moveTo(c*a,s-2),n.lineTo((c+.55)*a,s-2),n.lineTo((c+.55)*a+l*.45,s+l),n.lineTo((c+.35)*a+l*.45,s+l),n.fill()}n.fillStyle=pi,n.fillRect(0,r+t*.025,i,t*.012),n.fillRect(0,t*.965,i,t),n.fillStyle=ps,n.font=`900 ${t*.17}px ${Ds}`,n.textAlign="center";for(let[c,l]of[[.25,.41],[.75,.57]])n.save(),n.translate(i*c,t*l),n.scale(-1.25,1),n.fillText("LIV",0,0),n.restore();let o=i*.75;n.strokeStyle="#cfc3dc",n.lineWidth=5,n.strokeRect(o-i*.13,t*.8,i*.26,t*.15);for(let c of[-.043,.043])n.strokeRect(o+c*i,t*.8,.1,t*.15);return n.fillStyle=pi,n.fillRect(i*.25-3,t*.44,6,t),zp(e)}function Bp(i){let[t,e]=[32,256],n=cs(t,e),s=n.getContext("2d"),r=0;for(let[a,o]of i)s.fillStyle=o,s.fillRect(0,e-a*e,t,(a-r)*e+1),r=a;return zp(n)}function Vu(i,t,e,n,s,r,a,o=a){let[c,l]=[an(i,t,e),an(i,t,n)],h=Math.hypot(...c.map((u,d)=>u-l[d]));return[new Fn(1,1,h,20,1,!0),(u,d)=>d<0?a:o,cl(c,l,s+.0012,r+.0012)]}var ja=(i,t,e,n,s,r)=>n.slice(1).map(([a,o],c)=>Vu(i,t,c?n[c][0]:e,a,s,r,n[c][1],o)),uM=[0,.87,-.19],Ya=i=>[-1,1].flatMap(i);function dM(){return[...ja(Pi,He,.2,[[.2,In],[.32,In],[.46,fi],[.6,pi],[.76,fi],[.88,Os]],.024,.046),...ja(Bn,He,.1,[[.1,pi],[.15,Os],[.21,In]],.021,.034),...ja(Bn,uM,.1,[[.1,pi],[.5,fi],[.8,Os]],.015,.028),...Ya(i=>ja([.04*i,.72,.495],[.05*i,On,ka[2]],.28,[[.28,In],[.4,In],[.55,fi],[.7,pi],[.86,fi],[.97,Os]],.015,.03)),...Ya(i=>ja([.055*i,On,Us[2]],[.03*i,.645,-.13],.12,[[.12,In],[.3,In],[.5,fi],[.8,pi]],.01,.015)),...Ya(i=>[[new Fn(.001,.006,.46,8),In,cl([.019*i,.879,.38],[.019*i,.818,-.06],.4,1)]]),Va(.1,ku,he(0,.9,-.262,{sx:.6,sy:.27,sz:.74}))]}function fM(){let[i,t]=[[0,.41,.042],[0,.59,-.013]],e=(n,s,r)=>an(He,Pi,n).map((a,o)=>a+[.03*s,.05*r,-.055*r][o]);return[Le(i,t,.036,ku),Vu(i,t,.98,1.06,.0365,.0365,Os),Vu(i,t,.42,.52,.0375,.0375,Os),...Ya(n=>[Le(an(i,t,0).map((s,r)=>s+(r?0:.034*n)),an(i,t,.5).map((s,r)=>s+(r?0:.036*n)),.006,In,6)]),...Ya(n=>[Le(e(.42,n*.5,.45),e(.5,n,1.15),.006,In,6),Le(e(.5,n,1.15),e(.72,n*.5,.45),.006,In,6)])]}function pM(){let t=cs(1024,1024),e=t.getContext("2d");e.translate(1024/2,1024/2),e.font=`900 104px ${Ds}`,e.textAlign="center",e.textBaseline="middle";let n=.277/.32*(1024/2);for(let[r,a,o]of[["CAMPAGNOLO",-.35,"#c9ced4"],["BORA",1.75,"#c9ced4"],["ULTRA",2.85,"#e2382f"]]){e.fillStyle=o;let c=[...r].map(h=>e.measureText(h).width+8),l=-c.reduce((h,u)=>h+u,0)/2;[...r].forEach((h,u)=>{e.save(),e.rotate(a+(l+c[u]/2)/n),e.fillText(h,0,-n),e.restore(),l+=c[u]})}let s=new nn({map:Ns(t),alphaTest:.5});return()=>[-1,1].map(r=>{let a=new Yt(new ma(.235,.318,48),s),{uv:o,position:c}=a.geometry.attributes;for(let l=0;l<o.count;l+=1)o.setXY(l,.5+c.getX(l)/.64,.5+c.getY(l)/.64);return a.rotation.y=r*Math.PI/2,a.position.x=r*.0205,a})}var mM=()=>({tubos:ps,manillar:ku,tija:ps,sillin:ps,bidon:fM,adornos:dM,llantas:pM(),letras:()=>[Ar("LIV",an(He,Pi,.2),an(He,Pi,.5),.0268,.075,!1,ps),Ar("LIV",an(Bn,He,.26),an(Bn,He,.44),.0235,.046,!0,pi),Ar("ENVIE",an(Tr,Bn,.36),an(Tr,Bn,.1),.0215,.026,!1,pi)]});function gM(i){let{width:t,height:e}=i,n=cs(t,e),s=n.getContext("2d");s.drawImage(i,0,0);let r=s.getImageData(0,0,t,e),[a,o,c]=[ps,"#6a35b5","#e8388f"].map(m=>new Mt(m).convertLinearToSRGB()),[l,h]=[new Mt,new Mt],u=[0,.016,.03,.046,.061,.074,.084,.093,.095,.104,.104],d=[.099,.098,.095,.093,.087,.077,.061,.048,.03,.015,.002],f=(m,_)=>{let p=Math.min(9,Math.floor(_*10));return m[p]+(m[p+1]-m[p])*(_*10-p)};for(let m=0;m<e;m+=1){let _=1-m/(e-1),[p,g]=[f(u,_),f(d,_)];for(let x=0;x<t;x+=1){let v=(x/(t-1)-.5)*Math.PI*2,[M,T]=[Math.abs(Math.sin(v))*p,Math.cos(v)*p],b=Math.atan2(M,Math.max(.001,g+.012))*(180/Math.PI),C=Math.max(Ee(13,14.5,b)*(1-Ee(33,34.5,b)),Ee(41,42.5,b)*(1-Ee(63,64.5,b))),y=.5+.5*Math.sin((T*.75+b*.0011)*700),E=Ee(.015,-.12,T);h.copy(o).lerp(c,Ee(.44,.56,E*1.35-.12+(y-.5)*.8*Ee(0,.2,E)*(1-Ee(.7,.95,E)))),l.copy(a).lerp(h,C);let R=(m*t+x)*4,I=(r.data[R]+r.data[R+1]+r.data[R+2])/765,D=Ee(.32,.5,I);[l.r,l.g,l.b].forEach((B,G)=>{r.data[R+G]=r.data[R+G]*(1-D)+B*255*D})}}return s.putImageData(r,0,0),Ns(n)}function Vp(i,t=1){if(t!==2)return new Ga(i);let e=new Mt("#1c1719");return new Ga(i,{maillot:hM(),mangas:{hombro:Bp([[1,fi]]),brazo:Bp([[.45,fi],[.68,In],[.74,pi],[1,ps]])},bici:mM(),casco:gM(i.dibujo.image),cara:{pelo:e,correas:new Mt("#8f9196")},coleta:{pelo:e,goma:new Mt(Os)}})}var Ui=i=>new Mt(i),Xp=(i,t,e)=>Math.min(e,Math.max(t,i)),kp=(i,t,e)=>{let n=Xp((e-i)/(t-i),0,1);return n*n*(3-2*n)},Ur=["#7fbf3f","#8cc63f","#74b43c","#97c94a","#6cab3a","#a5cd55"].map(Ui),Ni={bosque:Ui("#4f8f3a"),pueblo:Ui("#93bf62"),matorral:Ui("#83b148"),cultivo:Ui("#c3b45c")},Bs=62,Re=128,mi=Re/$n,Al=224;function Hu(i,t){let[e,n]=[Math.floor(i/Bs),Math.floor(t/Bs)],[s,r,a]=[1/0,1/0,0];for(let o=e-1;o<=e+1;o+=1)for(let c=n-1;c<=n+1;c+=1){let l=Math.hypot((o+.15+.7*on(o,c,1))*Bs-i,(c+.15+.7*on(o,c,2))*Bs-t);l<s?(r=s,s=l,a=Math.floor(on(o,c,3)*Ur.length)):l<r&&(r=l)}return{cual:a,linde:r-s}}var Dr=Ui("#000");function qp(i,t,e){let n=i.uso(t,e);return Dr.copy(Ur[Hu(t,e).cual]),n===1?Dr.lerp(Ni.bosque,.8):n===2?Dr.lerp(Ni.pueblo,.6):n===3?Dr.lerp(Ni.matorral,.35):n===4&&Dr.lerp(Ni.cultivo,.6),Dr}var El=(i,t=8)=>(i.wrapS=i.wrapT=bn,i.anisotropy=t,i);function xM(){return El(Ls(256,256,(i,t,e)=>{i.fillStyle="#e9e9e9",i.fillRect(0,0,t,e);let n=Zn(3);for(let s=0;s<1500;s+=1){let[r,a,o]=[n()*t,n()*e,4+n()*9];i.strokeStyle=n()<.5?"rgba(255,255,255,.55)":"rgba(120,140,110,.32)",i.lineWidth=1.4,i.beginPath(),i.moveTo(r,a),i.lineTo(r+(n()-.5)*5,a-o),i.stroke()}}),4)}var Gu=3;function _M(i,t,e,n){let s=t/(2*Fs);for(let r=0;r<420;r+=1)i.fillStyle=n()<.6?"rgba(30,36,52,.12)":"rgba(255,255,255,.10)",i.beginPath(),i.ellipse(n()*t,n()*e,(.06+n()*.22)*s,(.06+n()*.3)*s,n()*3,0,7),i.fill();for(let r=0;r<5;r+=1){let[a,o,c,l]=[(.08+n()*.7)*t,(r+n()*.7)*(e/5),(.6+n()*.9)*s,(.9+n()*1.6)*s];i.fillStyle="rgba(36,42,58,.20)",i.fillRect(a,o,c,l),i.strokeStyle="rgba(30,34,46,.26)",i.lineWidth=.05*s,i.strokeRect(a,o,c,l)}i.strokeStyle="rgba(34,38,50,.55)",i.lineCap="round";for(let r=0;r<16;r+=1){let[a,o]=[n()*t*.8,(r+n())*(e/16)],c=n()<.25;i.lineWidth=(.035+n()*.03)*s,i.beginPath(),i.moveTo(a,o);for(let l=3+n()*6;l>0;l-=1)a+=(c?n()-.5:.25+n()*.35)*s*.8,o+=(c?.4+n()*.4:n()-.5)*s*.6,i.lineTo(a,o);i.stroke()}}function Gp(i){let t=i?Gu:1;return El(Ls(512,1024*t,(e,n,s)=>{e.fillStyle="#7d8290",e.fillRect(0,0,n,s);let r=Zn(i?9:10);i&&_M(e,n,s,r);for(let a=0;a<9e3*t;a+=1)e.fillStyle=r()<.5?"rgba(255,255,255,.13)":"rgba(20,28,48,.16)",e.fillRect(r()*n,r()*s,2,2+r()*3);for(let a of[.17,.35,.65,.83])e.fillStyle="rgba(255,255,255,.045)",e.fillRect((a-.045)*n,0,.09*n,s);if(i){e.fillStyle="#fbf8ee",e.fillRect(.045*n,0,.018*n,s),e.fillRect(.937*n,0,.018*n,s);for(let a=0;a<t;a+=1)e.fillRect(.491*n,a*s/t,.018*n,.36*s/t)}}),16)}function vM(){return El(Ls(512,512,(i,t,e)=>{i.fillStyle="#e9e9e9",i.fillRect(0,0,t,e);let n=Zn(23);for(let s=0;s<3200;s+=1){let r=1.2+n()**3*4.5;i.fillStyle=n()<.55?`rgba(60,60,60,${.16+n()*.2})`:`rgba(255,255,255,${.35+n()*.4})`,i.beginPath(),i.ellipse(n()*t,n()*e,r,r*(.5+n()*.5),n()*3,0,7),i.fill()}}),16)}function yM(){return El(Ls(256,256,(i,t,e)=>{i.fillStyle="#f2f7fa",i.fillRect(0,0,t,e);let n=7,s=()=>(n=(n*9301+49297)%233280,n/233280);i.lineCap="round";for(let r=0;r<120;r+=1){let[a,o,c]=[s()*t,s()*e,14+s()*44];i.strokeStyle=s()<.4?"rgba(255,255,255,.95)":"rgba(120,170,200,.35)",i.lineWidth=1.5+s()*2.5;for(let[l,h]of[[0,0],[t,0],[-t,0],[0,e],[0,-e]])i.beginPath(),i.moveTo(a+l,o+h),i.quadraticCurveTo(a+l+(s()-.5)*10,o+h+c/2,a+l,o+h+c),i.stroke()}}),4)}function*MM(i,t,e,n){let s=new Set,{x:r,z:a}=i.ficha;for(let c=0;c<r.length;c+=6)for(let l=Math.floor((r[c]-Al)/Re);l<=Math.floor((r[c]+Al)/Re);l+=1)for(let h=Math.floor((a[c]-Al)/Re);h<=Math.floor((a[c]+Al)/Re);h+=1)s.add(`${l},${h}`);let o=new P;for(let c of s){let[l,h]=c.split(",").map(Number),u=new Ne;for(let f=0;f<=mi;f+=1)for(let m=0;m<=mi;m+=1){let[_,p]=[l*mi+m,h*mi+f],[g,x]=[_*$n,p*$n];if(o.set(i.esquina(_-1,p)-i.esquina(_+1,p),2*$n,i.esquina(_,p-1)-i.esquina(_,p+1)).normalize(),u.punto([g,i.esquina(_,p),x],[o.x,o.y,o.z],qp(i,g,x),0,1,[(g-l*Re)/5+l*Re/5%1,(x-h*Re)/5+h*Re/5%1]),m<mi&&f<mi){let v=f*(mi+1)+m;u.i.push(v,v+mi+1,v+1,v+1,v+mi+1,v+mi+2)}}let d=u.pieza(t);d.userData.trozo=[l,h],n(d,"suelo"),yield}yield*bM(i,e,n,(c,l)=>s.has(`${Math.floor(c/Re)},${Math.floor(l/Re)}`))}function*bM(i,t,e,n){let{cerca:s,lejos:r}=i.ficha,a=s.paso,o=new P,c=1150,l=(x,v,M)=>kp(c-60,c+160,M+90*Math.sin(x/230)*Math.sin(v/310)),h=(x,v,M,T)=>{let b=new Ne;for(let C=0;C<v;C+=1)for(let y=0;y<x;y+=1){let{p:E,normal:R,tono:I,blanco:D}=M(y,C);if(b.punto(E,R,I,0,1,[E[0]/T,E[2]/T]),b.c[b.c.length-1]=D,y<x-1&&C<v-1){let B=C*x+y;b.i.push(B,B+x,B+1,B+1,B+x,B+x+1)}}return b.pieza(t)},u=35;for(let x=0;x*u<s.nx-1;x+=1)for(let v=0;v*u<s.nz-1;v+=1){let[M,T]=[Math.min(u,s.nx-1-x*u)+1,Math.min(u,s.nz-1-v*u)+1];e(h(M,T,(b,C)=>{let[y,E]=[s.x+(x*u+b)*a,s.z+(v*u+C)*a],R=i.monte(y,E);o.set(i.monte(y-a,E)-i.monte(y+a,E),2*a,i.monte(y,E-a)-i.monte(y,E+a)).normalize();let I=[[0,0],[a,0],[-a,0],[0,a],[0,-a]].every(([D,B])=>n(y+D,E+B));return{p:[y,R<=.6?-4:R-(I?200:.4),E],normal:[o.x,o.y,o.z],tono:qp(i,y,E),blanco:l(y,E,R)}},9),"monte"),yield}let[d,f,m]=[Ui("#6fa54a"),Ui("#8a9a80"),Ui("#000")],_=[s.x+500,s.x+(s.nx-1)*a-500,s.z+500,s.z+(s.nz-1)*a-500],p=(x,v)=>{if(x>_[0]&&x<_[1]&&v>_[2]&&v<_[3]){let T=1/0;for(let b=-r.paso;b<=r.paso;b+=2*a)for(let C=-r.paso;C<=r.paso;C+=2*a)T=Math.min(T,i.monte(x+b,v+C));return T-40}let M=i.lejania(x,v);return M<=1?-8:M-3},g=r.paso;e(h(r.nx,r.nz,(x,v)=>{let[M,T]=[r.x+x*g,r.z+v*g],b=p(M,T);return o.set(i.lejania(M-g,T)-i.lejania(M+g,T),2*g,i.lejania(M,T-g)-i.lejania(M,T+g)).normalize(),{p:[M,b,T],normal:[o.x,o.y,o.z],tono:m.copy(d).lerp(f,kp(500,1500,b)),blanco:l(M,T,b)}},200),"monte"),yield}function*SM(i,t,e){for(let s=0;s<i.largo-.5;s+=160){let r=Math.min(i.largo,s+160),a=Array.from({length:Math.ceil((r-s)/2)+1},(c,l)=>Math.min(r,s+l*2)),o=Math.floor(s/(12*Gu));e(new Ne().tira(a.map(c=>[-Fs,Fs].map((l,h)=>({p:i.junto(c,l),uv:[h,c/(12*Gu)-o]})))).pieza(t.asfalto),"asfalto");for(let c of[-1,1]){let l=Fs+.1,h=[[Fs-.05,-.01,"#b7ad95",0],[l+.5,-.05,"#a9a583",0],[l+1.4,-.14,"#86ba45",.9],[8.6,-.75,"#79b03e",1]],u=m=>c>0?m:m.reverse(),d=new Ne;d.tira(a.map(m=>u(h.map(([_,p,g])=>({p:i.junto(m,_*c,p),color:g,uv:[_/6,(m-s)/6+s/6%1]})))));let f=u(h.map(m=>m[3]));for(let m=0;m<d.puntos;m+=1)d.c[m*4+3]=f[m%4];e(d.pieza(t.arcen),"arcen")}yield}for(let[s,...r]of i.ficha.otras){let a=[];for(let c=0;c<r.length-2;c+=2){let[l,h,u,d]=r.slice(c,c+4),f=Math.max(1,Math.ceil(Math.hypot(u-l,d-h)/4));for(let m=c?1:0;m<=f;m+=1)a.push([l+(u-l)*m/f,h+(d-h)*m/f])}if(a.length<3||a.some(([c,l])=>(i.lagoCerca(c,l)?.d??99)<7))continue;let o=0;e(new Ne().tira(a.map(([c,l],h)=>{let[u,d]=[a[Math.max(0,h-1)],a[Math.min(a.length-1,h+1)]],f=Math.hypot(d[0]-u[0],d[1]-u[1])||1;return h&&(o+=Math.hypot(c-a[h-1][0],l-a[h-1][1])),[-1,0,1].map(m=>{let[_,p]=[c-(d[1]-u[1])/f*s*m/2,l+(d[0]-u[0])/f*s*m/2];return{p:[_,i.suelo(_,p)+(i.distancia(_,p,12)<12?.3:.14),p],uv:[(m+1)/2,o/12]}})})).pieza(t.calle),"asfalto"),yield}}var Hp=["#fffaf0","#f8ecd2","#fbe3bd","#f5d6c0","#f3e9dd","#e9d3a5","#dfe9ee","#f0c79b","#fffdf6"],Wp=["#d8623c","#c95433","#e0744a","#b94f34"],ms=(i,t,e)=>new Nn(i,t,e);function TM(i,t,e,n){let{x:s,z:r,giro:a,largo:o,ancho:c,alto:l}=t,[h,u]=[o/2,c/2],{suelo:d,fondo:f}=Sp(t,n),m=he(s,d,r,{gy:a}),_=Hp[Math.floor(on(e,1)*Hp.length)],p=Math.min(1.2,l*.4);i.meter(ms(c,p+f,o),_,m.clone().multiply(he(0,(p-f)/2,0)),Sl,(C,y)=>y<0?.35:.85),i.meter(ms(c,l-p,o),_,m.clone().multiply(he(0,(l+p)/2,0)),Sl,(C,y)=>y<0?.85:.8);let{azotea:g,cumbre:x,vuelo:v}=Tp(t);if(g)i.meter(ms(c+.5,.5,o+.5),"#c8b8a2",m.clone().multiply(he(0,l+.2,0)),Sl);else{let C=new pa(new lr([[-u-v,0],[u+v,0],[0,x]].map(([y,E])=>new nt(y,E))),{depth:o+v*2,bevelEnabled:!1});i.meter(C,Wp[Math.floor(on(e,2)*Wp.length)],m.clone().multiply(he(0,l-.05,-h-v)),Rp)}if(c*o<45)return;let M=Xp(Math.round(l/3),1,8),T=on(e,3)<.5?"#3d5f7d":"#4a6b5a",b=new pn(1,1.35);for(let[C,y,E]of[[0,c,h],[Math.PI,c,h],[Math.PI/2,o,u],[-Math.PI/2,o,u]]){let R=Math.min(9,Math.floor((y-1)/2.9));for(let I=0;I<M;I+=1)for(let D=0;D<R;D+=1){let B=m.clone().multiply(he(0,0,0,{gy:C})).multiply(he((D-(R-1)/2)*2.9,1.55+I*2.9,E+.03));I===0&&D===0&&C===Math.PI/2?i.meter(new pn(1.05,2.1),"#8a5a34",B.multiply(he(0,-.45,0)),Ir):i.meter(b,T,B,Ip)}}}function*AM(i,t,e,n){let s=new Map;for(let c of t.lista){if(!bp(c,i))continue;let l=`${Math.floor(c.x/200)},${Math.floor(c.z/200)}`;s.has(l)||s.set(l,[]),s.get(l).push(c)}for(let c of s.values()){let l=new Ne;for(let h of c)TM(l,h,h.numero,i);n(l.pieza(e.solido),"casa"),yield}let r=new Ne,a=0,o=()=>{r.puntos&&n(r.pieza(e.solido),"hito"),r=new Ne};for(let c=0;c<i.largo;c+=25){let{curvatura:l,rumbo:h}=i.punto(c);if(c-a>=300&&(o(),a=c),!(c%50&&Math.abs(l)<.004))for(let u of[-4.6,4.6]){let[d,f,m]=i.junto(c,u);if(i.libre(d,m,24)<=4.5||t.tocan(d,m,.6))continue;let _=p=>he(d,f-.2+p,m,{gy:h});r.meter(ms(.13,1,.09),"#fbfaf4",_(.3)).meter(ms(.135,.2,.095),"#23262e",_(.64)).meter(ms(.05,.12,.105),"#ffc21a",_(.64))}}o(),yield}function*EM(i,t,e,n){let s=[...i.ficha.carteles.map(a=>[...a,1]),...i.ficha.cartelesVuelta.map(a=>[...a,-1])],r=[...new Set(s.map(([a])=>a))];for(let[a,o,c]of s){let[l,,h]=i.junto(o,6.2*c),u=i.punto(o),[d,f]=[2.4,.76],m=he(l,Math.max(u.y-.5,i.suelo(l,h)),h,{gy:u.rumbo+(c>0?Math.PI:0)}),_=new Ne;for(let g of[-1,1])_.meter(ms(.07,3.2,.05),"#9aa3ac",m.clone().multiply(he(g*d*.4,.75,0)));_.meter(ms(d,f,.02),"#aab2ba",m.clone().multiply(he(0,1.95,.03))),e(_.pieza(t.solido),"hito");let p=new Ne().tira([-1,1].map(g=>[-1,1].map(x=>({p:new P(x*d/2,1.95+g*f/2,.05).applyMatrix4(m).toArray(),uv:n(r.indexOf(a),(x+1)/2,(g+1)/2),normal:[Math.sin(u.rumbo)*-c,0,Math.cos(u.rumbo)*-c]}))));e(p.pieza(t.chapa),"chapa")}return yield,r}var jp=i=>[...new Set([...i.ficha.carteles,...i.ficha.cartelesVuelta].map(([t])=>t))];function*wM(i,t,e){for(let n of i.rios){let s=0,r=n.p.map(([a,o],c)=>s+=c?Math.hypot(a-n.p[c-1][0],o-n.p[c-1][1]):0);for(let a=0;a<n.p.length-1;a+=12){let o=Array.from({length:Math.min(12,n.p.length-1-a)+1},(l,h)=>a+h),c=Math.floor(r[a]/15);e(new Ne().tira(o.map(l=>[-1,0,1].map(h=>({p:n.junto(l,h*(n.p[l][2]/2+3)),uv:[h*n.p[l][2]/30,c-r[l]/15],color:"#3b93c4",normal:[0,1,0]})))).pieza(t.agua),"agua"),yield}}}function*Yp(i,t,e,n,s){let r={asfalto:e.crear("ASFALTO",{dibujo:Gp(!0),side:ne}),calle:e.crear("ASFALTO",{dibujo:Gp(!1),side:ne}),arcen:e.crear("ARCEN",{dibujo:vM(),side:ne}),solido:e.crear("SOLIDO",{side:ne}),agua:e.crear("AGUA",{dibujo:yM(),side:ne}),chapa:e.crear("CHAPA",{side:ne})},a=xM();yield*MM(i,e.crear("SUELO",{dibujo:a,defines:{CERCANO:1}}),e.crear("SUELO",{dibujo:a}),n),yield*SM(i,r,n),yield*AM(i,t,r,n),yield*EM(i,r,n,s),yield*wM(i,r,n)}var[CM,RM,IM]=[512,256,128],wl=100,Wu=.6,$a=i=>`vec3(${[i.r,i.g,i.b].map(t=>t.toFixed(5)).join()})`,Zp=`
attribute vec4 nor; attribute vec4 tinte;
#ifdef LOTE
  attribute vec4 a0; attribute vec4 a1; attribute vec4 a2;
#endif
varying vec3 P; varying vec4 C;
void main() {
  vec4 p = modelMatrix * vec4(position, 1.0); C = vec4(tinte.rgb * tinte.rgb * ${Rn}, tinte.a);
  #ifdef LOTE
    float s = sin(a0.w), c = cos(a0.w); p.xyz *= a1.xyx; p.xyz = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x) + a0.xyz;
  #endif
  P = p.xyz;`,Za=i=>new ve({side:ne,defines:i?{LOTE:1}:{},vertexShader:`${Zp} gl_Position = projectionMatrix * viewMatrix * p; }`,fragmentShader:"void main() { gl_FragColor = vec4(1.0); }"});function Rl(i){let t=new Sn(i,i,un);return Object.assign(t,{compareFunction:xr,minFilter:re,magFilter:re}),new Ae(i,i,{format:Ri,depthTexture:t})}var Xu=(i,t,e=new zt)=>e.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5-t,0,0,0,1).multiply(i.projectionMatrix).multiply(i.matrixWorldInverse),$p=`${Zp} gl_Position = vec4((P.xz - centro) / medio, (base - P.y) / 900.0, 1.0); }`,PM=`
uniform highp usampler2D usos; uniform vec4 deUsos; uniform sampler2D manchas;
float dado(int i, int j, int k) { uint n = (uint(i) * 73856093u) ^ (uint(j) * 19349663u) ^ (uint(k) * 83492791u); n += 0x6d2b79f5u; uint t = (n ^ (n >> 15)) * (1u | n); t = (t + (t ^ (t >> 7)) * (61u | t)) ^ t; return float(t ^ (t >> 14)) / 4294967296.0; }
float mancha(vec2 p, float tam) { return textureLod(manchas, p / (tam * 32.0), 0.0).r; }
int uso(vec2 p) { vec2 q = p + (vec2(mancha(p, 7.0), mancha(p.yx + 31.0, 7.0)) - 0.5) * 34.0; return int(texelFetch(usos, clamp(ivec2(floor((q - deUsos.xy) / deUsos.z + 0.5)), ivec2(0), textureSize(usos, 0) - 1), 0).r); }
/** Cuál es la finca y lo cerca que queda la linde. */
vec2 finca(vec2 p) {
  ivec2 a = ivec2(floor(p / ${Bs}.0)); float d1 = 1e9, d2 = 1e9, cual = 0.0;
  for (int i = a.x - 1; i <= a.x + 1; i++) for (int j = a.y - 1; j <= a.y + 1; j++) {
    float d = distance((vec2(i, j) + 0.15 + 0.7 * vec2(dado(i, j, 1), dado(i, j, 2))) * ${Bs}.0, p);
    if (d < d1) { d2 = d1; d1 = d; cual = floor(dado(i, j, 3) * 6.0); } else if (d < d2) d2 = d;
  }
  return vec2(cual, d2 - d1);
}
const vec3 PRAOS[6] = vec3[6](${Ur.map($a).join()});
`,LM=`
varying vec3 P; varying vec4 C; uniform int modo; uniform float base, medio; uniform vec2 centro;
uniform highp sampler2DShadow solar; uniform mat4 aSolar; uniform sampler2D copas;
${PM}
float sol(vec3 p, float radio) {
  float s = 0.0; for (int i = 0; i < 28; i++) { float a = float(i) * 2.39996; vec3 q = p + vec3(cos(a), 0.0, sin(a)) * sqrt((float(i) + 0.5) / 28.0) * radio; s += texture(solar, (aSolar * vec4(q, 1.0)).xyz); } return s / 28.0;
}
float hueco(vec3 p) {
  float t = 0.0; for (int i = 0; i < 24; i++) {
    float a = float(i) * 2.39996, r = sqrt((float(i) + 0.3) / 24.0) * 5.0; vec2 q = p.xz + vec2(cos(a), sin(a)) * r;
    float alto = textureLod(copas, (q - centro) / (2.0 * 72.0) + 0.5, 0.0).r + base - p.y - 0.35; t += clamp(alto / (r + 1.6), 0.0, 1.0);
  } return 1.0 - 0.66 * t / 24.0;
}
void main() {
  if (modo == 2) { gl_FragColor = vec4(P.y - base); return; }
  float alto = 0.0, clase = 0.0; vec3 c = vec3(0.2);
  #if DE == 0
    int u = uso(P.xz); vec2 f = finca(P.xz); c = PRAOS[int(f.x)]; float linde = smoothstep(3.5, 0.5, f.y);
    // La siega va por fincas; en las lindes y bajo los árboles nadie corta
    float siega[6] = float[6](0.16, 0.32, 0.18, 0.38, 0.21, 0.27); alto = siega[int(f.x)]; clase = 0.25;
    if (u == 1) { c = mix(c, ${$a(Ni.bosque)}, 0.8); alto = 0.2; clase = 0.75; } else if (u == 2) { c = mix(c, ${$a(Ni.pueblo)}, 0.6); alto = 0.1; }
    else if (u == 3) { c = mix(c, ${$a(Ni.matorral)}, 0.35); alto = 0.42; } else if (u == 4) { c = mix(c, ${$a(Ni.cultivo)}, 0.6); alto = 0.24; }
    if (u != 1 && linde > 0.3) { alto = max(alto, 0.5 * linde); clase = 0.5; c *= 1.0 - 0.14 * linde; }
  #elif DE == 2
    c = C.rgb; float verde = C.a; alto = smoothstep(0.25, 0.8, verde) * 0.36; clase = alto > 0.05 ? 1.0 : 0.0;
  #elif DE == 1
    c = vec3(0.21, 0.22, 0.25);
  #endif
  if (modo == 1) { gl_FragColor = vec4(sqrt(min(c, vec3(1.0))), clase); return; }
  gl_FragColor = vec4(sol(P, 0.12), sol(P, 0.55), hueco(P), alto / ${Wu});
}`,Cl=class{constructor(t,e,[n,s]){this.u=e;let r=new Map;for(let v=n;v<=s;v+=20){let M=t.punto(v);for(let T of[-wl,-50,0,50,wl])for(let b of[-wl,-50,0,50,wl]){let[C,y]=[Math.floor((M.x+T)/Re),Math.floor((M.z+b)/Re)];r.has(`${C},${y}`)||r.set(`${C},${y}`,{a:C,b:y})}}this.capas=[...r.values()];let[a,o]=[Math.min(...this.capas.map(v=>v.a)),Math.min(...this.capas.map(v=>v.b))],[c,l]=[Math.max(...this.capas.map(v=>v.a))-a+1,Math.max(...this.capas.map(v=>v.b))-o+1],h=new Float32Array(c*l*4).fill(-1);this.capas.forEach((v,M)=>{let[T,b]=[1/0,-1/0];for(let C=0;C<=16;C+=1)for(let y=0;y<=16;y+=1){let E=t.esquina(v.a*16+C,v.b*16+y);T=Math.min(T,E),b=Math.max(b,E)}Object.assign(v,{min:T,max:b,x:(v.a+.5)*Re,z:(v.b+.5)*Re}),h.set([M,T,0,0],((v.b-o)*c+v.a-a)*4)}),e.plano.value=Object.assign(new Xn(h,c,l,mn,wn),{needsUpdate:!0}),e.rejilla.value.set(a*Re,o*Re,Re,0),e.rejillaN.value.set(c,l);let u=this.capas.length,d=(v,M)=>new Kr(v,v,u,{minFilter:re,magFilter:re,generateMipmaps:!1,...M});this.papeles=[d(CM),d(RM),d(IM,{format:Ri,type:Ze})],[e.horno.value,e.tinteSuelo.value,e.alturas.value]=this.papeles.map(v=>v.texture);let{usos:f}=t.ficha,m=Object.assign(new Xn(t.datos.usos,f.nx,f.nz,gr,sn),{internalFormat:"R8UI",needsUpdate:!0,unpackAlignment:1});this.solar=Rl(2048),this.copas=new Ae(384,384,{format:Ri,type:Ze,minFilter:re,magFilter:re});let _={modo:{value:0},base:{value:0},medio:{value:1},centro:{value:new nt},solar:{value:this.solar.depthTexture},aSolar:{value:new zt},copas:{value:this.copas.texture},usos:{value:m},deUsos:{value:new ae(f.x,f.z,f.paso,0)},manchas:e.manchas};this.comunes=_;let p=`uniform float base, medio; uniform vec2 centro;
`,g=(v,M)=>new ve({uniforms:_,defines:{DE:v},side:ne,vertexShader:p+$p,fragmentShader:LM,...M});this.pinturas={suelo:g(0),asfalto:g(1),arcen:g(2),agua:g(3),casa:g(3,{depthTest:!1,transparent:!0,blending:mc,blendSrc:Ta,blendDst:Aa,blendSrcAlpha:Aa,blendDstAlpha:Ta})};let x=v=>new ve({uniforms:_,defines:v?{LOTE:1}:{},side:ne,vertexShader:p+$p,fragmentShader:"varying vec3 P; uniform float base; void main() { gl_FragColor = vec4(P.y - base); }"});this.cenital=[x(!1),x(!0)],this.fondo=new fn,this.fondo.matrixWorldAutoUpdate=!1,this.camara=new hn(-1,1,1,-1,1,900)}apuntar(t,e){let n={suelo:"suelo",asfalto:"asfalto",arcen:"arcen",agua:"agua",casa:"casa"}[e];if(!n)return;let s=new Yt(t.geometry,this.pinturas[n]);s.matrixAutoUpdate=!1,s.matrixWorld=t.matrixWorld,s.frustumCulled=!1,Object.assign(s.userData,{de:n,caja:t.userData.caja}),this.fondo.add(s)}*cocer(t,e,n){let{u:s,comunes:r,camara:a}=this,o=t.getClearColor(new Mt),c=t.getClearAlpha(),l=s.solDir.value;for(let[h,u]of this.capas.entries()){let[d,f,m,_]=[u.x-Re/2,u.x+Re/2,u.z-Re/2,u.z+Re/2],[p,g]=[l.x*110,l.z*110];e.elegir(d-30+Math.min(0,p),f+30+Math.max(0,p),m-30+Math.min(0,g),_+30+Math.max(0,g));let x=Re*.76;Object.assign(a,{left:-x,right:x,top:x,bottom:-x}),a.updateProjectionMatrix();let v=(u.min+u.max)/2;a.position.set(u.x,v,u.z).addScaledVector(l,450),a.lookAt(u.x,v,u.z),a.updateMatrixWorld(),t.setClearColor("#000000",0),t.setRenderTarget(this.solar),t.clear(),t.render(e.escena,a),Xu(a,35e-5,r.aSolar.value),Object.assign(r.base,{value:u.min}),r.centro.value.set(u.x,u.z),r.medio.value=72;let M=[];for(let b of e.escena.children)M.push([b,b.material,b.frustumCulled]),b.material=this.cenital[b.isLote?1:0],b.frustumCulled=!1;let T=e.escena.children.filter(b=>b.visible&&b.userData.caja&&(b.userData.caja.min.x>f+8||b.userData.caja.max.x<d-8||b.userData.caja.min.z>_+8||b.userData.caja.max.z<m-8));for(let b of T)b.visible=!1;t.setRenderTarget(this.copas),t.clear(),t.render(e.escena,a);for(let[b,C,y]of M)Object.assign(b,{material:C,frustumCulled:y});for(let b of T)b.visible=!0;for(let b of this.fondo.children){let{min:C,max:y}=b.userData.caja;b.userData.toca=y.x>d-1&&C.x<f+1&&y.z>m-1&&C.z<_+1}for(let[b,C]of this.papeles.entries()){r.modo.value=b,r.medio.value=Re/2*(C.width/(C.width-1));for(let y of this.fondo.children)y.visible=y.userData.toca&&(b===0||y.userData.de!=="agua"&&y.userData.de!=="casa");t.setRenderTarget(C,h),t.clear(),t.render(this.fondo,a)}t.setRenderTarget(null),t.setClearColor(o,c),n?.(),yield(h+1)/this.capas.length}this.solar.dispose(),this.copas.dispose(),this.fondo.clear();for(let h of[...Object.values(this.pinturas),...this.cenital])h.dispose()}};function DM(i){let t=new fn,e=new Ci(10,24,16),[n,s,r]=[new Mt("#a9cfee"),new Mt("#5d7a35"),[]],{position:a}=e.attributes;for(let l=0;l<a.count;l+=1)r.push(...s.clone().lerp(n,_r.smoothstep(a.getY(l),-2,2)));e.setAttribute("color",new Wt(r,3)),t.add(new Yt(e,new nn({vertexColors:!0,side:Ve})));let o=new Mr(i),{texture:c}=o.fromScene(t,.03);return o.dispose(),c}function Jp(i,t,e){let n=Vp(i,1);n.barnizar(DM(t)),n.grupo.rotation.order="YXZ";let{u:s}=e,r={value:0},a=h=>{Object.assign(h.uniforms,s,{pie:r}),h.vertexShader=`varying vec3 enMundo;
${h.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
enMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;`)}`,h.fragmentShader=`varying vec3 enMundo; uniform float pie;
${us}${Rr}${Li}${h.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
        float solAqui = sombraViva(enMundo + solDir * 0.015);
        #ifdef HORNEADA
          solAqui *= SOL_HORNEADO(mirarHorno(enCapa(enMundo.xz - solDir.xz * max(enMundo.y - pie, 0.0) / solDir.y)));
        #endif
        reflectedLight.directDiffuse *= solAqui; reflectedLight.directSpecular *= solAqui;`).replace("#include <opaque_fragment>",`
        #ifdef BORDE
          { vec3 mira = normalize(cameraPosition - enMundo); float b = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
            outgoingLight += (cieloLuz * 0.4 + solColor * solAqui * pow(max(dot(-mira, solDir), 0.0), 2.0) * 0.8) * b * 0.8; }
        #endif
        #include <opaque_fragment>`)}`},o=new Set,c=[],l=Za(!1);return n.grupo.updateMatrixWorld(!0),n.grupo.traverse(h=>{if(!h.isMesh)return;for(let d of[h.material].flat())o.has(d)||!(d.isMeshStandardMaterial||d.isMeshLambertMaterial||d.isMeshToonMaterial)||(o.add(d),d.onBeforeCompile=a,e.apuntar(d));if(!h.castShadow)return;let u=new Yt(h.geometry,l);u.matrixAutoUpdate=!1,u.matrixWorldAutoUpdate=!1,u.matrixWorld=h.matrixWorld,u.frustumCulled=!1,c.push(u)}),{ciclista:n,sombras:c,pie:r}}var Kp=`
float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
float nubes(vec2 p){ return ruido(p)*0.5 + ruido(p*2.1)*0.27 + ruido(p*4.3)*0.15 + ruido(p*8.7)*0.08; }
vec3 cielo(vec3 d) {
  float h = clamp(d.y, 0.0, 1.0);
  vec3 c = mix(vec3(0.83, 0.92, 0.95), vec3(0.42, 0.72, 0.90), smoothstep(0.0, 0.28, h));
  c = mix(c, vec3(0.20, 0.50, 0.80), smoothstep(0.25, 0.9, h));
  vec2 p = d.xz / (h + 0.22) * 1.7;
  float n = smoothstep(0.52, 0.74, nubes(p)) * smoothstep(0.03, 0.2, h);
  c = mix(c, mix(vec3(0.90, 0.92, 0.95), vec3(1.0, 0.985, 0.95), smoothstep(0.55, 0.85, nubes(p + 0.12))), n * 0.92);
  // El resplandor del aire alrededor del sol
  float s = max(dot(d, solDir), 0.0); return c + vec3(1.0, 0.8, 0.5) * (0.10 * pow(s, 6.0) + 0.25 * pow(s, 60.0) + 14.0 * smoothstep(0.99965, 0.9999, s));
}`;function Qp(i){let t="varying vec3 v; void main() { v = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }",e=i.apuntar(new ve({uniforms:i.u,side:Ve,depthWrite:!1,depthFunc:Ai,vertexShader:t,fragmentShader:`varying vec3 v; uniform vec3 solDir; uniform sampler2D panorama; ${Kp}
    void main() {
      vec3 d = normalize(v);
      #ifdef HORNEADA
        vec3 c = d.y < 0.0 ? cielo(vec3(d.x, 0.0, d.z)) : textureLod(panorama, d.xz / (1.0 + d.y) * 0.5 + 0.5, 0.0).rgb;
      #else
        vec3 c = cielo(d);
      #endif
      // Un pelín de grano, que el papel guarda pocos tonos y saldrían escalones
      gl_FragColor = vec4(c * (1.0 + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 48.0), 1.0);
    }`})),n=new Yt(new Ci(1,24,16),e);return n.renderOrder=5,n.frustumCulled=!1,n}function tm(i,t,e){let n=new Ae(2048,2048,{type:Ze,depthBuffer:!1,minFilter:re,magFilter:re}),s=new ve({uniforms:e,depthTest:!1,depthWrite:!1,vertexShader:t.VERTICE,fragmentShader:`varying vec2 u; uniform vec3 solDir; ${Kp}
    void main() { vec2 q = u * 2.0 - 1.0; float r = min(dot(q, q), 1.0); gl_FragColor = vec4(cielo(vec3(q * 2.0, 1.0 - r).xzy / (1.0 + r)), 1.0); }`});t.pasar(s,n),s.dispose(),e.panorama.value=n.texture}function qu(i,t,e,n,s){let[r,a,o]=[[],[],Zn(s)];for(let c=0;c<i;c+=1){let l=c*2.4+o(),[h,u]=[Math.sin(l),Math.cos(l)],[d,f,m]=[.03+.12*o(),.62+.38*o(),n*(.5+o())],_=(T,b,C)=>(r.push(u*(d+T)-h*C,b,h*(d+T)+u*C),r.length/3-1),[p,g]=[_(0,0,-e),_(0,0,e)];if(t===1){a.push(p,g,_(m,f,0));continue}let[x,v,M]=[_(m*.3,f*.58,-e*.75),_(m*.3,f*.58,e*.75),_(m,f,0)];a.push(p,g,x,x,g,v,x,v,M)}return{p:r,i:a}}function UM(i){let[t,e]=[[],[]];for(let[n,s,r]of[[0,0,1],[.17,.09,.86],[-.12,.13,.78]]){let a=t.length/3;t.push(n-.006,0,s,n+.006,0,s,n,r,s),e.push(a,a+1,a+2);let o=t.length/3;t.push(n,r+.02,s);let c=l=>l*2*Math.PI/i;for(let l=0;l<i;l+=1)t.push(n+Math.cos(c(l))*.055,r+.02+.05*Math.sin(c(l)),s+Math.sin(c(l))*.055);for(let l=0;l<i;l+=1)e.push(o,o+1+l,o+1+(l+1)%i)}return{p:t,i:e}}function NM(i){let[t,e,n]=[[],[],Zn(5)];for(let s=0;s<7;s+=1){let r=s*.9+.3*n(),[a,o,c]=[Math.sin(r),Math.cos(r),.55+.25*n()];for(let l=0;l<i;l+=1){let[h,u]=[.14+l*.85/i,.14+(l*.85+.8)/i],[d,f,m]=[Math.sin(h*2.3),Math.sin(Math.min(1.25,u)*2.3),.24*(1-h)+.03];for(let _ of[-1,1]){let p=t.length/3;t.push(o*c*h,d,a*c*h,o*c*u,f,a*c*u,o*(c*u+.05)-a*m*_,f-.08,a*(c*u+.05)+o*m*_),e.push(p,p+1,p+2)}}}return{p:t,i:e}}var FM=[{nombre:"cerca",clase:0,forma:()=>qu(4,2,.02,.26,3),paso:.33,lado:8,de:0,a:17,sale:8,gorda:1.2},{nombre:"media",clase:0,forma:()=>qu(4,1,.04,.34,4),paso:.72,lado:16,de:8,a:48,entra:8,sale:16,gorda:1.9},{nombre:"lejos",clase:0,forma:()=>qu(3,1,.1,.42,5),paso:1.7,lado:32,de:32,a:95,entra:16,sale:35,gorda:2.9},{nombre:"flores",clase:1,forma:()=>UM(5),puntos:9,paso:1.1,lado:16,de:0,a:36,sale:14,gorda:1.1},{nombre:"helechos",clase:2,forma:()=>NM(3),paso:1.9,lado:16,de:0,a:36,sale:14,gorda:1.25}],OM=`
attribute vec2 sitio; uniform vec2 origen; uniform vec4 anillo; uniform float gorda; uniform vec2 cambio;
varying vec3 luz; varying float lejos;
${us}${Rr}${Li}
uniform sampler2D manchas;
float az(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 g = sitio + origen; vec2 p = (g + vec2(az(g), az(g + 71.0))) * anillo.x; vec4 q = enCapa(p); gl_Position = vec4(0.0, 0.0, 2.0, 1.0); luz = vec3(0.0); lejos = 0.0;
  if (q.z < 0.0) return;
  float d = distance(p, cameraPosition.xz); float t = az(g + 13.0); if (d > anillo.z || d < anillo.y) return;
  // Cada mata crece y mengua a su aire, dentro de los metros del cambio
  float crece = smoothstep(0.0, 0.6, (anillo.z - d) / cambio.y - t * 0.4) * smoothstep(0.0, 0.6, (d - anillo.y) / cambio.x - t * 0.4 + step(anillo.y, 0.01));
  if (crece < 0.02) return;
  vec4 h = mirarHorno(q); float alto = h.a * ${Wu.toFixed(2)}; vec4 c = textureLod(tinteSuelo, vec3(alBorde(q.xy, 256.0), q.z), 0.0); c.rgb *= c.rgb; float bosque = step(0.65, c.a) * step(c.a, 0.85);
  if (alto < 0.05) return;
  float m = textureLod(manchas, p / 160.0, 0.0).r, m2 = textureLod(manchas, p.yx / 380.0, 0.0).r; float ancho = gorda; vec3 tono;
  float y = position.y;
  #if CLASE == 0
    if (bosque > 0.5 && t > 0.55) return;
    alto *= (0.55 + 0.9 * m) * (0.75 + 0.5 * az(g + 5.0)) * mix(1.0, 1.25, smoothstep(35.0, 60.0, d)); ancho *= 0.8 + 0.5 * az(g + 3.0); tono = c.rgb * (0.99 + 0.1 * t) * mix(vec3(0.58, 0.66, 0.55), vec3(1.16, 1.14, 0.95), y);
    #ifdef RUIDOSO
      tono *= 0.62 + 0.76 * m2; tono = mix(tono, tono * vec3(1.35, 1.1, 0.62), smoothstep(0.55, 0.85, m) * 0.7);
    #endif
  #elif CLASE == 1
    float corro = textureLod(manchas, p / 230.0 + 0.4, 0.0).r; if (corro < 0.58 || t > (corro - 0.52) * 2.2 || bosque > 0.5) return;
    alto = 0.26 + 0.2 * az(g + 5.0); int k = int(textureLod(manchas, p / 420.0 + 0.7, 0.0).r * 4.99);
    vec3 petalo = k == 0 ? vec3(1.0, 0.7, 0.04) : k == 1 ? vec3(0.95, 0.94, 0.86) : k == 2 ? vec3(1.0, 0.7, 0.04) : k == 3 ? vec3(0.9, 0.32, 0.52) : vec3(0.47, 0.32, 0.86);
    tono = gl_VertexID % POR_FLOR < 3 ? vec3(0.13, 0.3, 0.05) : petalo; ancho *= 1.0 + d / 45.0;
  #else
    float quiere = bosque > 0.5 ? 0.12 + 0.5 * m : step(0.4, c.a) * step(c.a, 0.6) * 0.4; if (t > quiere) return;
    alto = 0.32 + 0.26 * az(g + 5.0); ancho *= 0.95 + 0.6 * az(g + 3.0); tono = mix(vec3(0.07, 0.29, 0.05), vec3(0.2, 0.4, 0.06), az(g + 9.0)) * (0.65 + 0.5 * y);
  #endif
  alto *= crece; ancho *= 0.4 + 0.6 * crece;
  float a = az(g + 21.0) * 6.2832; vec2 k2 = vec2(cos(a), sin(a)); vec2 e = vec2(k2.x * position.x + k2.y * position.z, k2.x * position.z - k2.y * position.x) * ancho;
  // Una brisa, que mueve más la punta que el pie
  float brisa = sin(reloj * 1.7 + p.x * 0.21 + p.y * 0.13) * 0.6 + sin(reloj * 3.1 + p.x * 0.9) * 0.25; e += vec2(0.8, 0.45) * brisa * 0.16 * alto * y * y * step(d, 70.0);
  vec3 P = vec3(p.x + e.x, mirarAltura(q) - 0.03 + y * alto, p.y + e.y);
  float hue = 1.0;
  #ifdef HUECOS
    hue = h.b * mix(0.5, 1.0, y);
  #endif
  float sol = sombraViva(P);
  #ifdef HORNEADA
    sol *= SOL_HORNEADO(h);
  #endif
  vec3 v = normalize(cameraPosition - P); luz = tono * (ambiente(0.9) * hue + solColor * solDir.y * sol * mix(0.75, 1.1, y));
  #ifdef TRANSLUZ
    luz += tono * vec3(1.25, 1.15, 0.45) * solColor * sol * y * (0.1 + 0.75 * pow(max(dot(-v, solDir), 0.0), 3.0));
  #endif
  lejos = distance(P, cameraPosition); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}`,BM=`varying vec3 luz; varying float lejos; ${Li} void main() { gl_FragColor = vec4(enNiebla(luz, lejos), 1.0); }`,Pl=class{grupo=new Ge;#t;#n=new Un;#e=new zt;#i=new ln;constructor(t,e){this.via=e,this.#t=FM.map(n=>{let{p:s,i:r}=n.forma(),a=Math.round(n.lado/n.paso),o=n.lado/a,c=new Cs;c.setAttribute("position",new Wt(s,3)),c.setIndex(r),c.setAttribute("sitio",new si(Uint8Array.from({length:a*a*2},(d,f)=>f%2?Math.floor(f/2/a):Math.floor(f/2)%a),2)),c.instanceCount=a*a;let l=t.apuntar(new ve({side:ne,defines:{CLASE:n.clase,POR_FLOR:n.puntos??1},uniforms:{...t.u,origen:{value:new nt},anillo:{value:new ae(o,n.de,n.a,0)},gorda:{value:n.gorda},cambio:{value:new nt(n.entra??1,n.sale)}},vertexShader:OM,fragmentShader:BM})),h=[],u=this.grupo;return{...n,n:a,material:l,cuadros:h,pedir(d){if(!h[d]){let f=new Yt(c,l);Object.assign(f,{frustumCulled:!1,matrixAutoUpdate:!1,onBeforeRender:()=>{l.uniforms.origen.value.copy(f.userData.origen),l.uniformsNeedUpdate=!0}}),f.userData.origen=new nt,f.layers.set(1),u.add(f),h[d]=f}return h[d]}}})}mover(t,{camara:e,niveles:n},s){this.#n.setFromProjectionMatrix(this.#e.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse));let{x:r,z:a}=t.position;for(let o of this.#t){let c=!n&&!o.de?48:o.a;o.material.uniforms.anillo.value.z=c;let l=!n&&o.nombre==="media",h=0;if(!l){let u=Math.ceil(c/o.lado),[d,f]=[Math.floor(r/o.lado),Math.floor(a/o.lado)];for(let m=d-u;m<=d+u;m+=1)for(let _=f-u;_<=f+u;_+=1){let[p,g]=[m*o.lado,_*o.lado],x=Math.hypot(Math.max(p-r,0,r-p-o.lado),Math.max(g-a,0,a-g-o.lado)),v=Math.hypot(Math.max(Math.abs(p-r),Math.abs(p+o.lado-r)),Math.max(Math.abs(g-a),Math.abs(g+o.lado-a)));if(x>c||v<o.de-2||(this.#i.min.set(p-1,s-30,g-1),this.#i.max.set(p+o.lado+1,s+45,g+o.lado+1),e&&!this.#n.intersectsBox(this.#i)))continue;let M=o.pedir(h);h+=1,M.visible=!0,M.userData.origen.set(m*o.n,_*o.n)}}for(;h<o.cuadros.length;h+=1)o.cuadros[h].visible=!1}}},Il=96,zM=["#ffd23f","#ffd23f","#fffdf6","#f08fb0"].map(i=>new Mt(i));function*em(i,t,e,n,[s,r]){let a=new Ne,[o,c]=[new Mt(.62,.68,.55),new Mt(1.15,1.15,1)];for(let d=0;d<6;d+=1){let f=d*1.05,[m,_,p,g]=[Math.cos(f)*.1,Math.sin(f)*.1,-Math.sin(f)*.035,Math.cos(f)*.035],x=a.puntos;a.punto([m-p,0,_-g],[0,1,0],o),a.punto([m+p,0,_+g],[0,1,0],o),a.punto([m*2.6,.26+.12*(d%3),_*2.6],[0,1,0],c),a.i.push(x,x+1,x+2)}let l=new Ne().meter(new $i(.06,0),"#ffffff",he(0,.34,0)),h=new Ge,u=d=>[d.r,d.g,d.b].map(f=>Math.round(Math.sqrt(f/Rn)*255));for(let d=s;d<r;d+=Il){let f=Zn(d+17),[m,_]=[[],[]],p=(x,v,M,T,b,C,y)=>x.push([[v,M,T,f()*6],[b,C,0,0],[...u(y),255]]);for(let x=0;x<1150;x+=1){let v=x>=950,M=v?d+((x-950>>1)+f())*(Il/100):d+f()*Il,T=(v?4.35+.8*f():5+13*f()**1.9)*(f()<.5?-1:1),[b,C,y]=i.junto(Math.min(M,i.largo),T),E=i.libre(b,y,24);if(E<(v?4.25:4.9)||t.tocan(b,y,.3))continue;let R=v?C-.1:Math.max(i.suelo(b,y),E<8.6?C-.14-(E-5.1)/3.5*.61:-99)-.03;v||f()<.86?p(m,b,R,y,.7+f()*.6,v?.35+f()*.45:.55+f()*.7,n[Math.floor(f()*n.length)]):p(_,b,R,y,1,.7+f()*.5,zM[Math.floor(f()*4)])}let g=new P(...i.junto(Math.min(d+Il/2,i.largo),0));for(let[x,v]of[[a,m],[l,_]]){if(!v.length)continue;let M=new di(x,e,v.length),T={a0:v.flatMap(b=>b[0]),a1:v.flatMap(b=>b[1]),a2:v.flatMap(b=>b[2])};for(let b=0;b<v.length;b+=1)M.meter(T,b);M.subir(),M.layers.set(1),M.userData.centro=g,h.add(M)}yield}return h}var Ja=8,zs=4,nm=(i,t,e)=>[(i+.02+t*.96)/4,(3+.04+e*.6)/zs];function VM(i){let t=document.createElement("canvas");[t.width,t.height]=[2048,256];let e=t.getContext("2d");e.fillStyle="#ffffff",e.fillRect(0,0,2048,256),i.forEach((s,r)=>{let[a,o,c,l]=[(r+.02)*512,92.16,491.52,153.6];e.strokeStyle="#d3222a",e.lineWidth=12,e.beginPath(),e.roundRect(a+11,o+11,c-22,l-22,20),e.stroke(),e.fillStyle="#15181d",e.font=`800 76px ${Ds}`,e.textAlign="center",e.textBaseline="middle",e.fillText(s.toUpperCase(),a+c/2,o+l/2+4,c-70)});let n=new wi(t);return n.colorSpace=Ue,n}var Ll=class{constructor(t,e,n){this.arboleda=e,this.papel=new Ae(2048,1024,{samples:4,generateMipmaps:!0,minFilter:En,magFilter:re,anisotropy:4}),t.u.atlas.value=this.papel.texture;let s=[...fs.map((c,l)=>new ae(...Xa[c],l)),new ae],r=new Ne().tira([0,1].map(c=>[-.5,.5].map(l=>({p:[l,c,0],uv:[0,0],normal:[0,1,0]})))),a=t.crear("IMPOSTOR",{defines:{FUNDE:1},side:ne,uniforms:{fichas:{value:s},vistas:{value:Ja}}});this.lote=new di(r,a,e.lista.cuantos),this.lote.geometry.setAttribute("position",new Wt([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3)),this.retrato=t.crear("SOLIDO",{side:ne,defines:{LOTE:1,HOJA_HORNO:1}}),this.chapas=new nn({map:VM(n),depthTest:!1}),this.chapas.onBeforeCompile=c=>{c.fragmentShader=c.fragmentShader.replace("#include <colorspace_fragment>","gl_FragColor.rgb = sqrt(gl_FragColor.rgb * 0.5);")}}retratar(t,e){let n=new fn,s=new hn,{width:r,height:a}=this.papel,o=t.getClearColor(new Mt),c=t.getClearAlpha();t.setClearColor("#000000",0),this.papel.scissorTest=!1,this.papel.viewport.set(0,0,r,a),t.setRenderTarget(this.papel),t.clear(),this.papel.scissorTest=!0;let l={a0:[0,0,0,0],a1:[1,1,0,0],a2:[208,208,208,255]};fs.forEach((u,d)=>{let{hojas:f,lisas:m}=this.arboleda.lotes[d],_=(e?f:m)[0],p=new Yt(_.geometry.clone(),this.retrato);Object.assign(p,{frustumCulled:!1,matrixAutoUpdate:!1}),p.matrix.copy(_.matrix);for(let M of["a0","a1","a2"])p.geometry.setAttribute(M,new si(M==="a2"?new Uint8Array(l[M]):new Float32Array(l[M]),4,M==="a2"));p.geometry.instanceCount=1,n.add(p);let[g,x,v]=Xa[u];Object.assign(s,{left:-g/2,right:g/2,bottom:0,top:x,near:1,far:100}),s.updateProjectionMatrix();for(let M=0;M<Ja;M+=1){let T=M/Ja*Math.PI*2;s.position.set(-Math.sin(T)*50,v,-Math.cos(T)*50),s.lookAt(0,v,0),s.updateMatrixWorld();let b=[M*r/Ja,d*a/zs,r/Ja,a/zs];this.papel.viewport.set(...b),this.papel.scissor.set(...b),t.setRenderTarget(this.papel),t.render(n,s)}n.clear(),p.geometry.dispose()});let h=new Yt(new pn(2,2),this.chapas);h.frustumCulled=!1,n.add(h),this.papel.viewport.set(0,3*a/zs,r,a/zs),this.papel.scissor.set(0,3*a/zs,r,a/zs),t.setRenderTarget(this.papel),t.render(n,new hn(-1,1,1,-1,-1,1)),t.setRenderTarget(null),t.setClearColor(o,c)}};var im="varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",ju={format:Ra,type:Ca,minFilter:re,magFilter:re},kM=4,Dl=class{VERTICE=im;#t=new Yt(new pn(2,2));#n=new fn;#e=new hn(-1,1,1,-1,0,1);constructor(t){this.pintor=t,this.#t.frustumCulled=!1,this.#n.add(this.#t)}crear(t,e,n={}){return new ve({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:t,defines:n,vertexShader:im,fragmentShader:`varying vec2 u;
${e}`})}pasar(t,e){this.#t.material=t,this.pintor.setRenderTarget(e),this.pintor.render(this.#n,this.#e)}},Ul=class{#t=new nt;#n=new zt;#e=null;#i=null;constructor(t,e,n){Object.assign(this,{pintor:t,pase:e,u:n.u});let s=r=>({value:r});this.capas=Array.from({length:kM},()=>[0,1].map(()=>new Ae(2,2,{...ju,depthBuffer:!1}))),this.aire=[0,1].map(()=>new Ae(2,2,{type:Ze,depthBuffer:!1})),this.papelEspejo=new Ae(4,4,ju),this.u.espejo.value=this.papelEspejo.texture,this.encoger=e.crear({t:s(null),p:s(new nt),umbral:s(0)},`uniform sampler2D t; uniform vec2 p; uniform float umbral;
      void main() {
        vec3 c = (min(texture2D(t, u + p * vec2(-1, -1)).rgb, 16.0) + min(texture2D(t, u + p * vec2(1, -1)).rgb, 16.0) + min(texture2D(t, u + p * vec2(-1, 1)).rgb, 16.0) + min(texture2D(t, u + p).rgb, 16.0)) * 0.25;
        if (umbral > 0.0) c *= smoothstep(umbral, umbral * 2.2, max(c.r, max(c.g, c.b)));
        gl_FragColor = vec4(c, 1.0);
      }`),this.difuminar=e.crear({t:s(null),d:s(new nt)},`uniform sampler2D t; uniform vec2 d;
      void main() {
        gl_FragColor = texture2D(t, u) * 0.227 + (texture2D(t, u + d * 1.385) + texture2D(t, u - d * 1.385)) * 0.316 + (texture2D(t, u + d * 3.231) + texture2D(t, u - d * 3.231)) * 0.0703;
      }`),this.andar=e.crear({...this.u,fondo:s(null),deVista:s(new zt),ojo:s(new P)},`
      uniform sampler2D fondo, manchas; uniform mat4 deVista; uniform vec3 ojo; uniform float nivel; ${us}${Li}
      void main() {
        vec4 q = deVista * vec4(vec3(u, texture2D(fondo, u).r) * 2.0 - 1.0, 1.0); vec3 fin = q.xyz / q.w - ojo; float largo = length(fin); vec3 d = fin / largo; float tope = min(largo, 420.0);
        float a = dot(d, solDir); float fase = 0.55 + 1.9 * pow(max(a, 0.0), 5.0); float salta = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        float pasa = 1.0; vec3 luz = vec3(0.0); float antes = 0.0;
        for (int i = 0; i < 14; i++) {
          // Los pasos, cortos de cerca y largos de lejos
          float t = tope * pow((float(i) + salta) / 14.0, 1.7); float paso = t - antes; antes = t; vec3 p = ojo + d * t;
          float alto = max(p.y - nivel, 0.0); float jirones = texture2D(manchas, p.xz / 900.0 + vec2(reloj * 0.0011, 0.0)).r * 0.65 + texture2D(manchas, (p.xz + p.y * 2.0) / 260.0 - vec2(0.0, reloj * 0.004)).r * 0.35;
          float densa = 0.005 * exp(-alto * 0.105) * smoothstep(0.3, 0.75, jirones) + 0.0003 * exp(-alto * 0.02);
          // Si el rayo de sol que pasa por aquí acaba en una sombra del suelo, es que algo lo tapa
          vec4 c = enCapa(p.xz); float sol = 1.0;
          if (c.z >= 0.0) { float h = max(p.y - mirarAltura(c), 0.0); if (h < 14.0) { vec4 e = enCapa(p.xz - solDir.xz * h / solDir.y); sol = mix(mirarHorno(e).g, 1.0, smoothstep(9.0, 14.0, h)); } }
          float queda = exp(-densa * paso); luz += pasa * (1.0 - queda) * (cieloLuz * 0.95 + solColor * sol * fase * 0.42); pasa *= queda;
        }
        gl_FragColor = vec4(luz, pasa);
      }`),this.final=e.crear({t:s(null),aire:s(null),b0:s(null),b1:s(null),b2:s(null),b3:s(null),px:s(new nt)},`
      uniform sampler2D t, aire, b0, b1, b2, b3; uniform vec2 px;
      vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      vec3 aPantalla(vec3 c) { return mix(1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, c * 12.92, step(c, vec3(0.0031308))); }
      void main() {
        vec3 c = texture2D(t, u).rgb;
        #ifdef CON_AIRE
          vec4 a = texture2D(aire, u); c = c * a.a + a.rgb;
        #endif
        #ifdef CON_BRILLO
          c += (texture2D(b0, u).rgb + texture2D(b1, u).rgb + texture2D(b2, u).rgb + texture2D(b3, u).rgb) * 0.14;
        #endif
        #ifdef CON_ACES
          c = aces(c * 0.86);
          c = aPantalla(c); c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 1.08);
        #else
          c = aPantalla(c);
        #endif
        gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0, 1.0);
      }`)}poner(t){this.pone=t,this.final.defines={...t.niebla&&{CON_AIRE:1},...t.brillo&&{CON_BRILLO:1},...t.aces&&{CON_ACES:1}},this.final.needsUpdate=!0,this.#s()}medir(t){this.pintor.getDrawingBufferSize(this.#t);let[e,n]=[Math.max(8,Math.round(this.#t.x*t)),Math.max(8,Math.round(this.#t.y*t))];if(!(this.w===e&&this.h===n)){Object.assign(this,{w:e,h:n}),this.#s(),this.capas.forEach((s,r)=>{for(let a of s)a.setSize(Math.max(2,e>>r+2),Math.max(2,n>>r+2))});for(let s of this.aire)s.setSize(Math.max(2,e>>2),Math.max(2,n>>2));this.papelEspejo.setSize(Math.max(2,e>>1),Math.max(2,n>>1))}}#s(){if(!this.w||!this.pone)return;let t=!!this.pone.niebla;if(this.#e&&this.#i===t){this.#e.setSize(this.w,this.h);return}this.#e?.dispose(),this.#e=new Ae(this.w,this.h,{...ju,samples:4,...t&&{depthTexture:new Sn(this.w,this.h,un)}}),this.#i=t}reflejar(t,e,n){let{pintor:s,u:r}=this;this.camara??=new Ye;let a=this.camara,o=e.matrixWorld,c=(f,m=0)=>f.setY(2*m-f.y);a.position.copy(c(new P().setFromMatrixPosition(o),n)),a.up.copy(c(new P(0,1,0).transformDirection(o))),a.lookAt(c(new P(0,0,-1).transformDirection(o)).add(a.position)),a.updateMatrixWorld(),a.projectionMatrix.copy(e.projectionMatrix),r.nivel.value=n,r.aEspejo.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(a.projectionMatrix).multiply(a.matrixWorldInverse);let l=new Dn(new P(0,1,0),-n).applyMatrix4(a.matrixWorldInverse),h=new ae(l.normal.x,l.normal.y,l.normal.z,l.constant),u=a.projectionMatrix.elements,d=new ae((Math.sign(h.x)+u[8])/u[0],(Math.sign(h.y)+u[9])/u[5],-1,(1+u[10])/u[14]);h.multiplyScalar(2/h.dot(d)),[u[2],u[6],u[10],u[14]]=[h.x,h.y,h.z+.997,h.w],a.projectionMatrixInverse.copy(a.projectionMatrix).invert(),a.layers.set(0),s.setRenderTarget(this.papelEspejo),s.render(t,a),r.hayEspejo.value=1}pintar(t,e){let{pintor:n,pase:s,pone:r,final:a,capas:o}=this;n.setRenderTarget(this.#e),n.render(t,e),this.cuentas={triangulos:n.info.render.triangles,llamadas:n.info.render.calls};let c=a.uniforms;if(c.t.value=this.#e.texture,r.niebla){let l=this.andar.uniforms;l.fondo.value=this.#e.depthTexture,l.deVista.value.copy(e.matrixWorld).multiply(this.#n.copy(e.projectionMatrix).invert()),l.ojo.value.setFromMatrixPosition(e.matrixWorld),s.pasar(this.andar,this.aire[0]),this.#r(this.aire),c.aire.value=this.aire[0].texture}if(r.brillo){let l=this.#e;o.forEach((h,u)=>{let d=this.encoger.uniforms;d.t.value=l.texture,d.p.value.set(.5/l.width,.5/l.height).multiplyScalar(u?1:2),d.umbral.value=u?0:1.7,s.pasar(this.encoger,h[0]),this.#r(h),c[`b${u}`].value=h[0].texture,[l]=h})}s.pasar(a,null)}#r([t,e]){let{t:n,d:s}=this.difuminar.uniforms;n.value=t.texture,s.value.set(1/t.width,0),this.pase.pasar(this.difuminar,e),n.value=e.texture,s.value.set(0,1/t.height),this.pase.pasar(this.difuminar,t)}};var $t=512,gs=(i,t)=>{let e=Math.sin(i*127.1+t*311.7)*43758.5453;return e-Math.floor(e)},sm=i=>i*i*(3-2*i);function gi(i,t,e,n=$t){let s=Float32Array.from({length:i*t},(a,o)=>gs(o+1,e)),r=new Float32Array(n*n);for(let a=0;a<n;a+=1){let o=a/n*t,[c,l]=[Math.floor(o),sm(o%1)],[h,u]=[c%t*i,(c+1)%t*i];for(let d=0;d<n;d+=1){let f=d/n*i,[m,_]=[Math.floor(f),sm(f%1)],p=(m+1)%i;r[a*n+d]=(s[h+m]*(1-_)+s[h+p]*_)*(1-l)+(s[u+m]*(1-_)+s[u+p]*_)*l}}return r}function rm(i,t,e,n){let[s,r]=[new Float32Array($t*$t),new Float32Array($t*$t).fill(-1)];for(let a=0;a<i;a+=1){let[o,c,l,h,u,d]=[gs(a,n)*$t,gs(a,n+1)*$t,t+(e-t)*gs(a,n+2)**2,.6+.4*gs(a,n+3),gs(a,n+4)*3.1,gs(a,n+5)],[f,m]=[Math.sin(u),Math.cos(u)];for(let _=-Math.ceil(l);_<=l;_+=1)for(let p=-Math.ceil(l);p<=l;p+=1){let g=Math.hypot((p*m+_*f)/l,(_*m-p*f)/(l*h));if(g>=1)continue;let x=(Math.floor(c+_)+$t)%$t*$t+(Math.floor(o+p)+$t)%$t,v=Math.sqrt(1-g**3)*(.5+.5*l/e);v>s[x]&&(s[x]=v,r[x]=d)}}return{h:s,c:r}}function Nr(i,t,e,n){let s=new Float32Array($t*$t),r=i.subarray(t*$t*$t*4,(t+1)*$t*$t*4);for(let o=0;o<$t*$t;o+=1){let[c,l,h]=n(o,o%$t,Math.floor(o/$t));s[o]=c,r[o*4+2]=l*255,r[o*4+3]=Math.min(1,h)*255}let a=o=>Math.max(0,Math.min(255,127.5+o*e*127.5));for(let o=0;o<$t;o+=1){let[c,l]=[(o+$t-1)%$t*$t,(o+1)%$t*$t];for(let h=0;h<$t;h+=1){let u=o*$t+h;r[u*4]=a(s[o*$t+(h+$t-1)%$t]-s[o*$t+(h+1)%$t]),r[u*4+1]=a(s[c+h]-s[l+h])}}}function*am(){let i=new Uint8Array($t*$t*4*6),[t,e,n,s]=[gi(8,8,1),gi(32,32,2),gi(128,128,3),gi(256,256,4)];yield;let r=rm(9e3,2,6.5,10);yield,Nr(i,0,1.1,p=>[r.h[p]*.85+s[p]*.15,.95-.28*r.h[p],.26+.34*r.h[p]+.4*Math.max(0,r.c[p])**3]);let a=rm(1500,4,19,20);yield,Nr(i,1,2.6,p=>[a.h[p]*.8+n[p]*.12,.95-.2*a.h[p],a.c[p]<0?.25+.15*n[p]:.42+.55*a.c[p]]),yield,Nr(i,2,3,p=>{let g=t[p]*.45+e[p]*.35+n[p]*.2;return[g,.95,.25+.5*g+.1*s[p]]});let[o,c,l]=[gi(14,3,5),gi(30,6,6),gi(90,20,7)];Nr(i,3,3.4,p=>{let g=Math.min(1,Math.abs(o[p]*.55+c[p]*.3+l[p]*.15-.5)*6.4);return[g*.85+n[p]*.15,.95-.15*g,.12+.6*g+.15*n[p]]}),yield,Nr(i,4,1.5,p=>{let g=e[p]*.3+n[p]*.45+s[p]*.25;return[g,.9,.36+.2*t[p]+.12*g]}),Nr(i,5,5,(p,g,x)=>{let[v,M]=[g/$t*4%1,x/$t*4%1],T=Math.sqrt(Math.max(0,1-((v-.5)*2.05)**2)),b=gs(Math.floor(g/$t*4)+Math.floor(x/$t*4)*7,8);return[T*.75+(1-M)*.2,.72+.2*n[p],.08+.42*T*(.55+.45*Math.min(1,(1-M)*7))+.22*b+.08*e[p]]}),yield;let h=new ji(i,$t,$t,6);Object.assign(h,{wrapS:bn,wrapT:bn,magFilter:re,minFilter:En,generateMipmaps:!0,anisotropy:8,needsUpdate:!0});let u=256,[d,f,m]=[gi(32,32,30,u),gi(64,64,31,u),gi(128,128,32,u)],_=new Xn(Uint8Array.from(d,(p,g)=>Math.max(0,Math.min(1,(p*.6+f[g]*.27+m[g]*.13-.5)*1.5+.5))*255),u,u,Ri);return Object.assign(_,{wrapS:bn,wrapT:bn,magFilter:re,minFilter:En,generateMipmaps:!0,needsUpdate:!0}),{laminas:h,manchas:_}}var Fr=[{id:"camara",nombre:"Descarte por cámara",texto:"No pinta lo que queda detrás o fuera de la pantalla.",como:"vivo",hoy:!0},{id:"oclusion",nombre:"Descarte por oclusión",texto:"No pinta lo que tapa un monte o una casa.",como:"vivo",hoy:!1},{id:"lotes",nombre:"Dibujado por lotes",texto:"Pide todos los árboles iguales de una vez, no uno a uno.",como:"vivo",hoy:!0},{id:"niveles",nombre:"Nivel de detalle",texto:"De cerca, árbol y hierba con todo; de lejos, más sencillos.",como:"vivo",hoy:!0},{id:"impostores",nombre:"Impostores planos",texto:"El árbol lejano es una foto plana que te mira siempre.",como:"vivo",hoy:!1},{id:"horneada",nombre:"Luz horneada",texto:"Sombras y cielo calculados una vez al cargar. Apagada, la sombra solo llega a 35 metros y se recalcula en cada imagen.",como:"vivo",pon:"HORNEADA",hoy:!1},{id:"reserva",nombre:"Reserva de objetos",texto:"Reutiliza la memoria en vez de pedirla y tirarla. Quita tirones, no sube los FPS.",como:"vivo",hoy:!0},{id:"encoger",nombre:"Cuantización de mallas",texto:"Las formas ocupan menos memoria.",como:"cargar",hoy:!1},{id:"hoja",nombre:"Hoja de texturas",texto:"Fotos de árboles y carteles en una sola lámina.",como:"siempre"},{id:"sacudida",nombre:"Sacudida de árbol",texto:"Quita del programa el código que no se usa. Se nota al cargar, no rodando.",como:"siempre"},{id:"audio",nombre:"Síntesis de audio",texto:"Viento, río y rueda libre hechos por cuentas, sin archivos. No da FPS.",como:"sonido"},{id:"genera",nombre:"Generación procedural",texto:"Hierba, flores, helechos y hojas que nacen de una regla. Llena el campo, pero pesa: apagada, vuelve el de hoy.",como:"vivo",hoy:!1}],Ka=[{id:"ruido",nombre:"Ruido procedural",texto:"Manchas en praos y asfalto, para que no se repita el dibujo.",pon:"RUIDOSO"},{id:"normales",nombre:"Mapa de normales",texto:"Relieve en asfalto, grava, corteza, tejas y agua.",pon:"RELIEVE"},{id:"rugosidad",nombre:"Mapa de rugosidad",texto:"Unas cosas brillan y otras no: mira la pintura de la carretera y el río a contraluz.",pon:"RUGOSO"},{id:"hueco",nombre:"Oclusión ambiental",texto:"Oscurece los rincones: bajo los árboles y al pie de las casas.",pon:"HUECOS"},{id:"suaves",nombre:"Sombras direccionales suaves",texto:"El borde de las sombras, difuminado.",pon:"SUAVE"},{id:"translucida",nombre:"Dispersión subsuperficial",texto:"La luz atraviesa hojas y hierba a contraluz. Al muñeco no, que es de madera.",pon:"TRANSLUZ"},{id:"reflejo",nombre:"Reflejo planar",texto:"La orilla se refleja en el Sella.",pon:"REFLEJO"},{id:"causticas",nombre:"Cáusticas de agua",texto:"La red de luz en el fondo, en la orilla del río.",pon:"CAUSTICAS"},{id:"filo",nombre:"Luz de borde Fresnel",texto:"Un filo de luz en el contorno del ciclista y los árboles.",pon:"BORDE"},{id:"niebla",nombre:"Niebla volumétrica",texto:"Bruma sobre el río, con los rayos de sol entre los árboles."},{id:"brillo",nombre:"Resplandor emisivo",texto:"Halo en lo que más brilla. De día, solo los destellos del agua."},{id:"aces",nombre:"Mapeo de tonos ACES",texto:"El color de cine: ni blancos quemados ni negros planos."}].map(i=>({...i,como:"vivo",hoy:!1})),Nl=[...Fr,...Ka],Yu=i=>Object.fromEntries(Nl.filter(t=>t.como==="vivo").map(t=>[t.id,i(t)])),Or={todo:{nombre:"Todo",texto:"Las dos listas",pone:Yu(()=>!0)},fps:{nombre:"Ligero",texto:"Lo que ahorra trabajo, sin maquillaje ni campo lleno",pone:Yu(i=>Fr.includes(i)&&i.id!=="genera")},hoy:{nombre:"Como hoy",texto:"Parecido al juego 0.46",pone:Yu(i=>!!i.hoy)}},om=i=>Object.fromEntries(Nl.filter(t=>t.pon&&i[t.id]).map(t=>[t.pon,1]));var GM=45,HM=45,$u=3,Fl=class{vuelta=0;tapadas=0;#t=[];#n=[];#e=0;constructor(t,e){this.gl=t.getContext(),this.cosas=e;for(let s of e)s.tapada=!1;let n=new ve({transparent:!0,depthWrite:!1,colorWrite:!1,side:ne,uniforms:{centro:{value:new P},medio:{value:new P}},vertexShader:"uniform vec3 centro, medio; void main() { gl_Position = projectionMatrix * viewMatrix * vec4(position * medio + centro, 1.0); }",fragmentShader:"void main() { gl_FragColor = vec4(1.0); }"});this.malla=new Yt(new Nn(2,2,2),n),Object.assign(this.malla,{frustumCulled:!1,renderOrder:99}),this.malla.layers.set(2),this.malla.onAfterRender=(s,r,a)=>this.#i(a)}#i(t){let{gl:e,cosas:n}=this,s=e.getParameter(e.CURRENT_PROGRAM);s!==this.programa&&Object.assign(this,{programa:s,donde:["centro","medio"].map(a=>e.getUniformLocation(s,a))});let r=0;for(let a=0;a<n.length&&r<GM;a+=1){this.#e=(this.#e+1)%n.length;let o=n[this.#e];if(o.preguntada)continue;if(!this.tronco.intersectsBox(o.caja)){this.#s(o,!1);continue}if(o.caja.distanceToPoint(t.position)<HM){this.#s(o,!1);continue}let{min:c,max:l}=o.caja;e.uniform3f(this.donde[0],(c.x+l.x)/2,(c.y+l.y)/2,(c.z+l.z)/2),e.uniform3f(this.donde[1],(l.x-c.x)/2+$u,(l.y-c.y)/2+$u,(l.z-c.z)/2+$u);let h=this.#t.pop()??e.createQuery();e.beginQuery(e.ANY_SAMPLES_PASSED_CONSERVATIVE,h),e.drawElements(e.TRIANGLES,36,e.UNSIGNED_SHORT,0),e.endQuery(e.ANY_SAMPLES_PASSED_CONSERVATIVE),o.preguntada=!0,this.#n.push([h,o]),r+=1}this.malla.material.uniformsNeedUpdate=!0}#s(t,e){t.tapada!==e&&(t.tapada=e,this.tapadas+=e?1:-1,this.vuelta+=1)}recoger(t){let{gl:e}=this;for(this.tronco=t;this.#n.length&&e.getQueryParameter(this.#n[0][0],e.QUERY_RESULT_AVAILABLE);){let[n,s]=this.#n.shift(),r=e.getQueryParameter(n,e.QUERY_RESULT)||!t.intersectsBox(s.caja);this.#s(s,!r),s.preguntada=!1,this.#t.push(n)}}olvidar(){for(let t of this.cosas)this.#s(t,!1)}};var[Qa,to]=[400,2650],Bl=["detrás","en tus ojos","mirando al río","dron"],WM={asfalto:1,arcen:1,suelo:2,agua:3,monte:4},[XM,qM]=[2.6,35];async function Ol(i,t=()=>{},e=24){for(;;){let n=performance.now()+e,s;do s=i.next();while(!s.done&&performance.now()<n);if(s.done)return s.value;typeof s.value=="number"&&t(s.value),await new Promise(r=>{setTimeout(r)})}}var zl=class{camara=0;s=Qa;#t=new Un;#n=new zt;#e=new P;#i=!0;#s=0;#r=!0;constructor(t){let e=new rl({canvas:t,antialias:!1,depth:!1,stencil:!1,alpha:!1,powerPreference:"high-performance"});e.info.autoReset=!1,e.setPixelRatio(1),this.pintor=e,this.materiales=new bl,this.escena=new fn,this.escena.matrixWorldAutoUpdate=!1,this.ojo=new Ye(60,1,.25,65e3),this.ojo.layers.enable(1),this.sombras=new fn,this.sombras.matrixWorldAutoUpdate=!1,this.camaraSol=new hn(-1,1,1,-1,1,160),this.papeles=[Rl(1024),Rl(2048)],this.piezas=[]}async montar(t){let{pintor:e,materiales:n,escena:s,sombras:r}=this,{u:a}=n,o={},c=performance.now(),l=R=>{o[R]=Math.round(performance.now()-c),c=performance.now()},[h,u]=await Promise.all([Mp("sella",""),up("../modelos/"),document.fonts.load('40px "Lilita One"')]);this.via=h,l("descarga");let{laminas:d,manchas:f}=await Ol(am());a.laminas.value=d,a.manchas.value=f,l("texturas"),t(.12,"Pintando texturas");let m=new _l(h.datos.casas,h.ficha.porMetro),[_,p]=[Za(!1),Za(!0)];this.horno=new Cl(h,a,[Qa-60,to+260]);let g=n.crear("SOLIDO",{side:ne,defines:{LOTE:1}});await Ol(Yp(h,m,n,(R,I)=>{if(R.userData.clase=I,R.renderOrder=WM[I]??0,s.add(R),this.piezas.push(R),this.horno.apuntar(R,I),!["suelo","monte","casa","hito"].includes(I))return;let D=new Yt(R.geometry,_);D.matrixAutoUpdate=!1,D.matrixWorld=R.matrixWorld,Object.assign(D.userData,{caja:R.userData.caja,clase:I}),r.add(D)},nm)),l("mundo"),t(.3,"Levantando el monte"),this.arboleda=new Tl(Op(h,m,Hu),n,s),this.lotesDeSombra=fs.map(R=>{let{hojas:I,lisas:D}=zu(R);return[I[1],D[1]].map(B=>{let G=new di(B,p,900);return r.add(G),G})}),this.impostores=new Ll(n,this.arboleda,jp(h)),s.add(this.impostores.lote),this.arboleda.ponerImpostores(this.impostores.lote),l("arboles"),this.hierba=new Pl(n,h),s.add(this.hierba.grupo),this.cunetas=await Ol(em(h,m,g,Ur,[Qa-96,to+200])),s.add(this.cunetas),l("hierba"),t(.4,"Horneando la luz"),this.pase=new Dl(e),this.imagen=new Ul(e,this.pase,n),tm(e,this.pase,a);let v=(R,I,D,B)=>this.#a(!0,(G,N)=>G>R&&G<I&&N>D&&N<B);await Ol(this.horno.cocer(e,{escena:r,elegir:v}),R=>t(.4+.5*R,"Horneando la luz"),40),l("horno"),this.cielo=Qp(n),s.add(this.cielo);let{ciclista:M,sombras:T,pie:b}=Jp(u,e,n);Object.assign(this,{ciclista:M,pie:b,suyas:T}),r.add(...T),s.add(M.grupo);let C=new ya("#d3e8ff",new Mt("#a4b676").multiplyScalar(1.5/1.75),1.75),y=new ba("#ffdfae",4.3);y.position.copy(a.solDir.value),s.add(C,y,y.target),s.updateMatrixWorld(!0);let{celdas:E}=this.arboleda.lista;this.tapables=this.piezas.filter(R=>["suelo","casa","agua","arcen","asfalto"].includes(R.userData.clase)).map(R=>({caja:R.userData.caja,pieza:R})),this.oclusion=new Fl(e,[...E,...this.tapables],n),this.arboleda.oclusion=this.oclusion,s.add(this.oclusion.malla),this.aguas=this.piezas.filter(R=>R.userData.clase==="agua"),l("ciclista"),this.tiempos=o}poner(t){let e=this.pone??{};this.pone={...t};let{materiales:n,imagen:s,oclusion:r,arboleda:a,ojo:o}=this;n.poner(om(t)),s.poner(t);for(let c of[...a.todos,...this.cunetas.children])c.juntas(t.lotes);for(let c of this.cunetas.children)c.subir();this.hierba.grupo.visible=t.genera,this.cunetas.visible=!t.genera,t.oclusion?o.layers.enable(2):(o.layers.disable(2),r.olvidar());for(let c of this.piezas)c.frustumCulled=t.camara;["normales","ruido","rugosidad","hueco","translucida","filo","genera"].some(c=>e[c]!==t[c])&&this.impostores.retratar(this.pintor,t.genera),this.materiales.u.hayEspejo.value=0,this.#r=!0}medir(t,e){this.pintor.setSize(t,e,!1),this.ojo.aspect=t/e,this.#r=!0}saltar(t){this.s=t,this.#i=!0,this.oclusion.olvidar()}#a(t,e){let{lista:n}=this.arboleda;for(let s of this.lotesDeSombra.flat())s.vaciar();for(let s=0;s<n.cuantos;s+=1)e(n.a0[s*4],n.a0[s*4+2])&&this.lotesDeSombra[n.clase[s]][t?0:1].meter(n,s);for(let s of this.lotesDeSombra.flat())s.subir()}mover(t,{velocidad:e,pedalea:n}){let{via:s,ciclista:r,ojo:a,materiales:{u:o}}=this,c=e*t;this.s+=c;let l=vl(s,this.s);this.p=l,o.reloj.value=(o.reloj.value+t)%3600;let h=_r.clamp(Math.atan(e**2*l.curvatura/9.81),-.5,.5);this.#s+=(h-this.#s)*Math.min(1,t*4),r.grupo.position.set(l.x,l.y,l.z),r.grupo.rotation.set(-Math.atan(l.pendiente/100),l.rumbo,-this.#s),r.mover(t,{metros:c,cadencia:n?60+Math.min(35,e*4):0,vatios:n?180:0,giro:_r.clamp(l.curvatura*21,-1,1)}),r.grupo.updateMatrixWorld(!0),this.pie.value=l.y,this.#o(t,l),this.aguaCerca=s.lagoCerca(l.x,l.z)}cambiarCamara(t=(this.camara+1)%Bl.length){return this.camara=t,this.ciclista.verDesdeDentro(t===1),this.#i=!0,this.oclusion.olvidar(),Bl[t]}#o(t,e){let{via:n,ojo:s,s:r}=this,[a,o,c]=[Math.sin(e.rumbo),Math.cos(e.rumbo),e.pendiente/100],[l,h,u]=[null,null,60];if(this.camara===0)l=[e.x-a*4.2,e.y+2.5-c*4.2,e.z-o*4.2],h=[e.x+a*4,e.y+.87+c*4,e.z+o*4];else if(this.camara===1){l=[e.x+a*.04,e.y+1.55,e.z+o*.04];let f=vl(n,r+14);h=[f.x,f.y+.2,f.z],u=80}else if(this.camara===2){let[f,m]=[Math.cos(e.rumbo),-Math.sin(e.rumbo)];l=[e.x+f*4.4-a*2.5,e.y+3.3,e.z+m*4.4-o*2.5],h=[e.x-f*2+a*1.5,e.y+.8,e.z-m*2+o*1.5]}else{l=[e.x-a*26,e.y+17,e.z-o*26];let f=vl(n,r+26);h=[f.x,f.y,f.z],u=52}s.position.set(...l),s.position.y=Math.max(s.position.y,n.suelo(l[0],l[2])+.5);let d=new P(...h).sub(new P(e.x,e.y,e.z));this.#i?this.#e.copy(d):this.#e.lerp(d,1-Math.exp(-t*12)),this.#i=!1,s.lookAt(this.#e.x+e.x,this.#e.y+e.y,this.#e.z+e.z),s.fov=s.aspect<1?u+10:u,s.updateProjectionMatrix(),s.updateMatrixWorld()}#c(){let{pintor:t,camaraSol:e,sombras:n,pone:s,p:r,materiales:{u:a}}=this,o=!s.horneada,c=o?qM:XM,l=this.papeles[o?1:0];Object.assign(e,{left:-c,right:c,top:c,bottom:-c}),e.updateProjectionMatrix();let h=new P(r.x,r.y+(o?0:.8),r.z);if(e.position.copy(h).addScaledVector(a.solDir.value,80),e.lookAt(h),e.updateMatrixWorld(),o){let u=h.clone().applyMatrix4(this.#n.copy(e.matrixWorld).setPosition(0,0,0).invert()),d=2*c/l.width,f=new P(u.x%d,u.y%d,0).applyMatrix4(this.#n.copy(e.matrixWorld).setPosition(0,0,0));e.position.sub(f),e.updateMatrixWorld(),this.#a(s.genera,(m,_)=>Math.hypot(m-r.x,_-r.z)<c*1.45)}for(let u of n.children)this.suyas.includes(u)||(u.visible=o&&(u.isLote?u.cuantas>0:u.userData.clase!=="monte"));t.setRenderTarget(l),t.render(n,e),a.viva.value=l.depthTexture,Xu(e,o?9e-4:2e-4,a.aViva.value),a.vivaPaso.value=(o?.14:.02)/(2*c)}pintar(){let{pintor:t,ojo:e,escena:n,pone:s,oclusion:r,arboleda:a,p:o}=this;t.info.reset(),this.#t.setFromProjectionMatrix(this.#n.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse)),s.oclusion&&r.recoger(this.#t);for(let{pieza:l,tapada:h}of this.tapables)l.visible=!h;if(a.repartir(e,{...s,frondosos:s.genera},this.#r),this.#r=!1,s.genera)this.hierba.mover(e,s,o.y);else for(let l of this.cunetas.children)l.visible=!s.camara||l.userData.centro.distanceTo(e.position)<145;this.#c();let c=this.aguaCerca??this.via.lagoCerca(e.position.x,e.position.z);if(c&&(this.nivel=c.y),this.materiales.u.nivel.value=this.nivel??o.y-4,s.reflejo){let l=this.aguas.some(h=>h.visible&&h.userData.caja.distanceToPoint(e.position)<500&&this.#t.intersectsBox(h.userData.caja));if(l){let h=this.aguas.filter(u=>u.visible);for(let u of h)u.visible=!1;this.imagen.reflejar(n,e,this.nivel??o.y-4);for(let u of h)u.visible=!0}this.seRefleja=l}this.imagen.pintar(n,e),this.cuentas={triangulos:t.info.render.triangles,llamadas:t.info.render.calls}}};function cm(i){let t=i.getExtension("WEBGL_debug_renderer_info"),e=String(i.getParameter(t?t.UNMASKED_RENDERER_WEBGL:i.RENDERER));return{nombre:/^ANGLE \([^,]+, (.+?)(?: Direct3D.*| \(0x.*|, .*)?\)$/.exec(e)?.[1]??e,larga:e,porCuentas:/swiftshader|llvmpipe|basic render/i.test(e)}}var Vl=class{#t=[];#n=[];constructor(t){this.gl=t,this.pieza=t.getExtension("EXT_disjoint_timer_query_webgl2")}empezar(){this.pieza&&(this.#e=this.#t.pop()??this.gl.createQuery(),this.gl.beginQuery(this.pieza.TIME_ELAPSED_EXT,this.#e))}#e=null;acabar(){this.#e&&(this.gl.endQuery(this.pieza.TIME_ELAPSED_EXT),this.#n.push(this.#e),this.#e=null)}leer(){let{gl:t,pieza:e}=this,n=null;for(;this.#n.length&&t.getQueryParameter(this.#n[0],t.QUERY_RESULT_AVAILABLE);){let s=this.#n.shift();t.getParameter(e.GPU_DISJOINT_EXT)||(n=t.getQueryParameter(s,t.QUERY_RESULT)/1e6),this.#t.push(s)}return n}},jM=i=>[...i].sort((t,e)=>t-e)[Math.floor(i.length/2)],Zu=i=>i.reduce((t,e)=>t+e,0)/i.length,YM=[620,1400,2300];async function Ku(i,{sitios:t=YM,cuantas:e=7,avisar:n=()=>{},sigue:s=()=>!0,solo:r=null}={}){let a=i.pintor.getContext(),o=new Uint8Array(4),c=()=>{let m=performance.now();return i.mover(1/60,{velocidad:8,pedalea:!0}),i.pintar(),a.readPixels(0,0,1,1,a.RGBA,a.UNSIGNED_BYTE,o),performance.now()-m},l=async(m,_)=>{i.poner(m),i.saltar(_),c(),c(),c();let p=[];for(let g=0;p.length<3||p.length<e&&g<500;g+=p.at(-1))p.push(c());return await new Promise(g=>{setTimeout(g)}),jM(p)},{todo:h}=Or,u=[...Fr,...Ka].filter(m=>m.como==="vivo"&&(!r||r.includes(m.id)));i.imagen.medir(1);let d=Object.entries(Or).map(([m,_])=>({id:m,nombre:_.nombre,pone:_.pone,tiempos:[],triangulos:0,llamadas:0}));for(let m of[0,1,2])for(let _ of d){if(!s())return null;n(0,_.nombre);for(let p of t){let g=await l(_.pone,p);m&&(_.tiempos.push(g),_.triangulos+=i.cuentas.triangulos/t.length/2,_.llamadas+=i.cuentas.llamadas/t.length/2)}}let f=[];for(let[m,_]of u.entries()){let[p,g]=[[],[]];n(m/u.length,_.nombre);for(let x of t){if(!s())return null;let v={...h.pone,[_.id]:!1},[M,T,b,C]=[await l(h.pone,x),await l(v,x),await l(v,x),await l(h.pone,x)];p.push((M-T+C-b)/2),g.push((Math.abs(M-C)+Math.abs(T-b))/2)}f.push({id:_.id,nombre:_.nombre,cuesta:Zu(p),baile:Zu(g)})}return{conjuntos:d.map(m=>({...m,ms:Zu(m.tiempos)})),mejoras:f}}var Ju=i=>i.toFixed(1).replace(".",",");function lm({conjuntos:i,mejoras:t},{nombre:e,larga:n},s,r){let a=o=>`${o.nombre}: ${Math.abs(o.cuesta)<=o.baile?"no se nota":o.cuesta>0?"cuesta":"ahorra"} (${o.cuesta>0?"+":""}${Ju(o.cuesta)} ms, baila ${Ju(o.baile)})`;return["Demo del Sella, segunda versión, medida",`Tarjeta: ${e} (${n})`,`Pantalla: ${s} x ${r}`,"",...i.map(o=>`${o.nombre}: ${Ju(o.ms)} ms por imagen (${Math.round(1e3/o.ms)} FPS), ${Math.round(o.triangulos/1e3)} mil triángulos, ${Math.round(o.llamadas)} pedidos`),"",...t.map(a)].join(`
`)}var[hm,Qu]=[.5,1],$M=8,kl=class{escala=1;tope=60;imagenes=0;#t=[];#n=[];#e=0;#i=0;#s=0;#r=1;#a=!1;#o=!1;constructor(t="auto"){this.pedir(t)}pedir(t){Object.assign(this,{pedido:t,tope:t===30?30:60,escala:1}),this.olvidar(),this.#r=1}olvidar(){this.#t=[],this.#n=[],[this.#e,this.#i,this.#s]=[0,0,0],this.#a=!1}toca(t){return t>=1e3/this.tope-3}imagen(t,e=null){let n=t>400,s=n&&!this.#o;if(this.#o=n,s||(this.#t.push(t),e!==null&&this.#n.push(e),this.#e+=t,this.#e<700))return!1;let r=l=>l.sort((h,u)=>h-u),a=r(this.#t)[Math.floor(this.#t.length*.7)];this.imagenes=Math.round(1e3*this.#t.length/this.#e);let o=this.#n.length?r(this.#n)[Math.floor(this.#n.length*.7)]:null;[this.#t,this.#n,this.#e]=[[],[],0];let c=1e3/this.tope;return a>c*1.18+1?this.#c(a/c):(this.#i=0,this.#s+=1,this.#s>12&&(this.#r=1),o!==null?this.escala<Qu?o<c*.62&&this.#s>=2&&this.#l():this.pedido==="auto"&&this.tope===30&&o<11&&this.#s>=8&&this.#h(60,.8):this.escala<Qu&&this.#s>=$M*this.#r&&this.#l())}#c(t){return this.#a&&(this.#r=Math.min(16,this.#r*2)),this.#a=!1,this.#s=0,this.#i+=1,this.escala>hm?(this.escala=Math.max(hm,Math.round(this.escala*Math.max(.8,1/Math.sqrt(t))*20-.4)/20),!0):this.pedido==="auto"&&this.tope===60&&this.#i>=2&&this.#h(30,.8)}#l(){return this.escala=Math.min(Qu,Math.round((this.escala+.05)*20)/20),this.#s=0,this.#a=!0,!0}#h(t,e){return Object.assign(this,{tope:t,escala:e}),this.olvidar(),!0}};var Gl=class{#t=null;#n;encender(){if(this.#t){this.#t.resume();return}let t=new AudioContext,e=t.createBuffer(1,t.sampleRate*3,t.sampleRate),n=e.getChannelData(0),s=0;for(let l=0;l<n.length;l+=1)s=s*.6+(Math.random()*2-1)*.4,n[l]=s;let r=(l,h,u)=>{let[d,f,m]=[t.createBufferSource(),t.createBiquadFilter(),t.createGain()];return Object.assign(d,{buffer:e,loop:!0}),f.type=l,f.frequency.value=h,f.Q.value=u,m.gain.value=0,d.connect(f).connect(m).connect(t.destination),d.start(0,Math.random()*2),{filtro:f,fuerza:m}},a=t.createOscillator(),[o,c]=[t.createBiquadFilter(),t.createGain()];a.type="sawtooth",o.type="highpass",o.frequency.value=1800,c.gain.value=0,a.connect(o).connect(c).connect(t.destination),a.start(),this.#n={viento:r("bandpass",400,.6),rio:r("bandpass",900,.35),libre:{zumbido:a,fuerza:c}},this.#t=t}callar(){this.#t?.suspend()}mover({velocidad:t,pedalea:e,rio:n}){if(this.#t?.state!=="running")return;let s=this.#t.currentTime,{viento:r,rio:a,libre:o}=this.#n;r.fuerza.gain.setTargetAtTime(Math.min(.22,(t/14)**2*.16),s,.3),r.filtro.frequency.setTargetAtTime(260+t*45,s,.3),a.fuerza.gain.setTargetAtTime(.09/(1+Math.max(0,n)/12),s,.5),o.zumbido.frequency.setTargetAtTime(Math.max(1,t/2.1*36),s,.05),o.fuerza.gain.setTargetAtTime(e||t<.6?0:.02,s,.05)}};var Rt=i=>document.getElementById(i),td=new URLSearchParams(location.search),ed=new Set((td.get("sin")??"").split(",").filter(Boolean)),xs=Object.fromEntries(Nl.filter(i=>i.como==="vivo").map(i=>[i.id,!ed.has(i.id)])),Xl=(i,t=1)=>i.toFixed(t).replace(".",","),dn=new kl(["60","30"].includes(td.get("fps"))?Number(td.get("fps")):"auto"),Br=new Gl,ye,Wl,eo,me={rueda:!1,pausa:!1,midiendo:!1,velocidad:0,quiere:28/3.6,suena:!ed.has("audio")};function ql(){let i=Object.keys(xs).filter(e=>!xs[e]);me.suena||i.push("audio"),ds.si||i.push("encoger");let t=new URLSearchParams;i.length&&t.set("sin",i.join(",")),dn.pedido!=="auto"&&t.set("fps",dn.pedido),history.replaceState(null,"",`${location.pathname}${t.size?`?${t}`:""}`)}function fm(){let i=Rt("lienzo"),t=Math.min(devicePixelRatio||1,1.5);ye.medir(Math.max(8,Math.round(i.clientWidth*t)),Math.max(8,Math.round(i.clientHeight*t))),ye.imagen.medir(dn.escala)}function no(){ye.poner(xs),dn.olvidar();for(let[t,e]of Object.entries(xs))Rt(`m-${t}`).checked=e;let i=t=>Object.entries(t.pone).every(([e,n])=>xs[e]===n);for(let[t,e]of Object.entries(Or))Rt(`c-${t}`).setAttribute("aria-pressed",String(i(e)));ql()}function um(i){let t=document.createElement("li"),e=document.createElement("label"),n=document.createElement("span"),[s,r]=[document.createElement("b"),document.createElement("small")];if(s.textContent=i.nombre,r.textContent=i.texto,n.append(s,r),i.como==="siempre"){let a=document.createElement("i");a.textContent="Va dentro",e.append(n,a)}else{let a=document.createElement("input");Object.assign(a,{type:"checkbox",id:`m-${i.id}`}),a.setAttribute("role","switch"),a.addEventListener("change",()=>{i.como==="vivo"&&(xs[i.id]=a.checked,no()),i.como==="sonido"&&(me.suena=a.checked,me.suena&&me.rueda?Br.encender():Br.callar(),ql()),i.como==="cargar"&&(ds.si=a.checked,ql(),location.reload())}),e.append(n,a)}return t.append(e),t}function ZM(){Rt("lista-fps").append(...Fr.map(um)),Rt("lista-graficas").append(...Ka.map(um)),Rt("m-audio").checked=me.suena,Rt("m-encoger").checked=ds.si;for(let[i,t]of Object.entries(Or)){let e=document.createElement("button");Object.assign(e,{type:"button",id:`c-${i}`,textContent:t.nombre,title:t.texto}),e.addEventListener("click",()=>{Object.assign(xs,t.pone),no()}),Rt("conjuntos").append(e)}Rt("camara").addEventListener("click",()=>{Rt("camara").textContent=`Cámara: ${ye.cambiarCamara()&&Bl[ye.camara]}`}),Rt("pausa").addEventListener("click",()=>{me.pausa=!me.pausa,Rt("pausa").textContent=me.pausa?"Seguir":"Pausar"}),Rt("velocidad").addEventListener("input",()=>{me.quiere=Number(Rt("velocidad").value)/3.6,Rt("cuanto").textContent=`${Rt("velocidad").value} km/h`}),Rt("tope").value=String(dn.pedido),Rt("tope").addEventListener("change",()=>{dn.pedir(Rt("tope").value==="auto"?"auto":Number(Rt("tope").value)),ye.imagen.medir(dn.escala),ql()}),Rt("abrir").addEventListener("click",()=>{let i=document.body.classList.toggle("con-panel");Rt("abrir").textContent=i?"Ocultar mejoras":"Ver mejoras",Rt("abrir").setAttribute("aria-expanded",String(i))}),Rt("entera").addEventListener("click",()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()}),Rt("medir").addEventListener("click",JM),Rt("dejar").addEventListener("click",()=>{me.midiendo=!1}),Rt("cerrar").addEventListener("click",()=>Rt("informe").close()),Rt("copiar").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(Rt("texto").value),Rt("copiar").textContent="Copiado"}catch{Rt("texto").select(),Rt("copiar").textContent="Pulsa Ctrl+C"}}),addEventListener("resize",fm)}async function JM(){if(me.midiendo)return;me.midiendo=!0,document.body.classList.add("midiendo"),Br.callar();let[i,t]=[ye.s,ye.camara];ye.cambiarCamara(0);let e=Rt("lienzo"),n=await Ku(ye,{sigue:()=>me.midiendo,avisar:(a,o)=>{Rt("midiendo").textContent=`Midiendo: ${o} (${Math.round(a*100)} %)`}}),[s,r]=[e.width,e.height];me.midiendo=!1,document.body.classList.remove("midiendo"),ye.cambiarCamara(t),ye.saltar(i),ye.imagen.medir(dn.escala),no(),me.suena&&Br.encender(),jl=performance.now(),n&&(Rt("texto").value=lm(n,eo,s,r),Rt("copiar").textContent="Copiar",Rt("informe").showModal())}var jl=0,dm=0,Hl=null;function KM(i){let t=me.pausa?0:me.quiere;me.velocidad+=Math.max(-i*2.5,Math.min(i*2,t-me.velocidad));let e=!me.pausa&&me.velocidad>.2;ye.mover(i,{velocidad:me.velocidad,pedalea:e}),Br.mover({velocidad:me.velocidad,pedalea:e,rio:ye.aguaCerca?.d??200}),Rt("telon").classList.toggle("echado",ye.s>to-me.velocidad*.6),ye.s>to&&ye.saltar(Qa)}function pm(i){if(requestAnimationFrame(pm),me.midiendo||!me.rueda)return;let t=i-jl;if(!dn.toca(t))return;jl=i,KM(Math.min(.1,t/1e3)),Wl.empezar(),ye.pintar(),Wl.acabar();let e=Wl.leer();Hl=e??Hl,dn.imagen(t,e)&&ye.imagen.medir(dn.escala),i-dm>500&&(dm=i,Rt("fps").textContent=dn.imagenes||"…",Rt("detalle").textContent=[`Tope ${dn.tope}`,`puntos al ${Math.round(dn.escala*100)} %`,Hl!==null&&`gráfica ${Xl(Hl)} ms`].filter(Boolean).join(" · "),Rt("cuentas").textContent=`${Xl(ye.cuentas.triangulos/1e6,2)} millones de triángulos · ${ye.cuentas.llamadas} pedidos`)}async function QM(){ds.si=!ed.has("encoger"),ye=new zl(Rt("lienzo"));let i=ye.pintor.getContext();eo=cm(i),Rt("tarjeta").textContent=eo.nombre,Rt("tarjeta").title=eo.larga,Rt("aviso").hidden=!eo.porCuentas,Wl=new Vl(i),Rt("lienzo").addEventListener("webglcontextlost",()=>mm("La tarjeta gráfica ha dicho basta. Recarga la página y prueba con «Ligero».")),await ye.montar((t,e)=>{Rt("barra").value=t,Rt("que").textContent=e}),ZM(),Rt("peso").textContent=`Formas: ${Xl(Di.ahora/1048576)} MB${ds.si?`, en vez de ${Xl(Di.sinEncoger/1048576)}`:""}`,fm(),no(),Rt("que").textContent="Preparando la primera imagen",ye.mover(0,{velocidad:0,pedalea:!1}),ye.pintar(),globalThis.demo={escena:ye,ritmo:dn,estado:me,pone:xs,aplicar:no,medirTodo:Ku,peso:Di},Rt("barra").hidden=!0,Rt("que").textContent="Listo. Rueda sola, sin rodillo.",Rt("rodar").hidden=!1,Rt("rodar").focus(),Rt("rodar").addEventListener("click",()=>{document.body.classList.remove("de-entrada"),matchMedia("(min-width: 900px)").matches&&Rt("abrir").click(),me.suena&&Br.encender(),me.rueda=!0,jl=performance.now(),requestAnimationFrame(pm)})}function mm(i){document.body.classList.add("de-entrada"),me.rueda=!1,Rt("rodar").hidden=!0,Rt("barra").hidden=!0,Rt("que").textContent=i}QM().catch(i=>{console.error(i),mm(`No arranca: ${i.message}`)});
