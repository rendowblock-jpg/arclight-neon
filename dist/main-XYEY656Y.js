var rg=0,of=1,sg=2;var vp=1,og=2,nr=3,qr=0,_n=1,At=2,kr=0,Or=1,Vt=2,af=3,cf=4,ag=5,ds=100,cg=101,lg=102,ug=103,hg=104,dg=200,fg=201,pg=202,mg=203,_u=204,Mu=205,gg=206,vg=207,yg=208,xg=209,bg=210,_g=211,Mg=212,Rg=213,Ig=214,Ru=0,Iu=1,Au=2,uo=3,Tu=4,Su=5,Eu=6,wu=7,Oh=0,Ag=1,Tg=2,Vr=0,Sg=1,Eg=2,wg=3,Vh=4,Fg=5,Pg=6,Ug=7;var yp=300,ho=301,fo=302,Fu=303,Pu=304,Jc=306,gs=1e3,ms=1001,Uu=1002,si=1003,Ng=1004;var Ja=1005;var In=1006,Ll=1007;var rr=1008;var Ri=1009,xp=1010,bp=1011,ca=1012,qh=1013,vs=1014,Oi=1015,Xr=1016,Ch=1017,Dh=1018,po=1020,_p=35902,Mp=1021,Rp=1022,ri=1023,Ip=1024,Ap=1025,ao=1026,mo=1027,Bh=1028,Xh=1029,Tp=1030,Yh=1031;var Lh=1033,Mc=33776,Rc=33777,Ic=33778,Ac=33779,Nu=35840,Hu=35841,$u=35842,ku=35843,Ou=36196,Vu=37492,qu=37496,Cu=37808,Du=37809,Bu=37810,Xu=37811,Yu=37812,Lu=37813,Gu=37814,zu=37815,Wu=37816,Ju=37817,ju=37818,Zu=37819,Ku=37820,Qu=37821,Tc=36492,eh=36494,th=36495,Sp=36283,nh=36284,ih=36285,rh=36286;var Sc=2300,sh=2301,Gl=2302,lf=2400,uf=2401,hf=2402;var Hg=3200,$g=3201;var Gh=0,kg=1,$r="",bn="srgb",_o="srgb-linear",jc="linear",St="srgb";var Ys=7680;var df=519,Og=512,Vg=513,qg=514,Ep=515,Cg=516,Dg=517,Bg=518,Xg=519,ff=35044,Lt=35048;var pf="300 es",sr=2e3,Ec=2001,Cr=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let r=this._listeners[e];if(r!==void 0){let s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let r=n.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,e);e.target=null}}},wn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],mf=1234567,sa=Math.PI/180,la=180/Math.PI;function Mo(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(wn[i&255]+wn[i>>8&255]+wn[i>>16&255]+wn[i>>24&255]+"-"+wn[e&255]+wn[e>>8&255]+"-"+wn[e>>16&15|64]+wn[e>>24&255]+"-"+wn[t&63|128]+wn[t>>8&255]+"-"+wn[t>>16&255]+wn[t>>24&255]+wn[n&255]+wn[n>>8&255]+wn[n>>16&255]+wn[n>>24&255]).toLowerCase()}function $n(i,e,t){return Math.max(e,Math.min(t,i))}function zh(i,e){return(i%e+e)%e}function Yg(i,e,t,n,r){return n+(i-e)*(r-n)/(t-e)}function Lg(i,e,t){return i!==e?(t-i)/(e-i):0}function oa(i,e,t){return(1-t)*i+t*e}function Gg(i,e,t,n){return oa(i,e,1-Math.exp(-t*n))}function zg(i,e=1){return e-Math.abs(zh(i,e*2)-e)}function Wg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Jg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function jg(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Zg(i,e){return i+Math.random()*(e-i)}function Kg(i){return i*(.5-Math.random())}function Qg(i){i!==void 0&&(mf=i);let e=mf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function ev(i){return i*sa}function tv(i){return i*la}function nv(i){return(i&i-1)===0&&i!==0}function iv(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function rv(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function sv(i,e,t,n,r){let s=Math.cos,o=Math.sin,a=s(t/2),c=o(t/2),l=s((e+n)/2),h=o((e+n)/2),u=s((e-n)/2),d=o((e-n)/2),m=s((n-e)/2),v=o((n-e)/2);switch(r){case"XYX":i.set(a*h,c*u,c*d,a*l);break;case"YZY":i.set(c*d,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*d,a*h,a*l);break;case"XZX":i.set(a*h,c*v,c*m,a*l);break;case"YXY":i.set(c*m,a*h,c*v,a*l);break;case"ZYZ":i.set(c*v,c*m,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function so(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Nn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var mt={DEG2RAD:sa,RAD2DEG:la,generateUUID:Mo,clamp:$n,euclideanModulo:zh,mapLinear:Yg,inverseLerp:Lg,lerp:oa,damp:Gg,pingpong:zg,smoothstep:Wg,smootherstep:Jg,randInt:jg,randFloat:Zg,randFloatSpread:Kg,seededRandom:Qg,degToRad:ev,radToDeg:tv,isPowerOfTwo:nv,ceilPowerOfTwo:iv,floorPowerOfTwo:rv,setQuaternionFromProperEuler:sv,normalize:Nn,denormalize:so},ot=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($n(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*n-o*r+e.x,this.y=s*r+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},it=class i{constructor(e,t,n,r,s,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,o,a,c,l)}set(e,t,n,r,s,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=r,h[2]=a,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],m=n[5],v=n[8],y=r[0],f=r[3],p=r[6],_=r[1],M=r[4],b=r[7],A=r[2],R=r[5],I=r[8];return s[0]=o*y+a*_+c*A,s[3]=o*f+a*M+c*R,s[6]=o*p+a*b+c*I,s[1]=l*y+h*_+u*A,s[4]=l*f+h*M+u*R,s[7]=l*p+h*b+u*I,s[2]=d*y+m*_+v*A,s[5]=d*f+m*M+v*R,s[8]=d*p+m*b+v*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*s*h+n*a*c+r*s*l-r*o*c}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*o-a*l,d=a*c-h*s,m=l*s-o*c,v=t*u+n*d+r*m;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/v;return e[0]=u*y,e[1]=(r*l-h*n)*y,e[2]=(a*n-r*o)*y,e[3]=d*y,e[4]=(h*t-r*c)*y,e[5]=(r*s-a*t)*y,e[6]=m*y,e[7]=(n*c-l*t)*y,e[8]=(o*t-n*s)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,s,o,a){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-r*l,r*c,-r*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(zl.makeScale(e,t)),this}rotate(e){return this.premultiply(zl.makeRotation(-e)),this}translate(e,t){return this.premultiply(zl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<9;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},zl=new it;function wp(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function ua(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function ov(){let i=ua("canvas");return i.style.display="block",i}var gf={};function ia(i){i in gf||(gf[i]=!0,console.warn(i))}function av(i,e,t){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}function cv(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function lv(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var dt={enabled:!0,workingColorSpace:_o,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===St&&(i.r=or(i.r),i.g=or(i.g),i.b=or(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===St&&(i.r=co(i.r),i.g=co(i.g),i.b=co(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===$r?jc:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function or(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function co(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var vf=[.64,.33,.3,.6,.15,.06],yf=[.2126,.7152,.0722],xf=[.3127,.329],bf=new it().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_f=new it().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);dt.define({[_o]:{primaries:vf,whitePoint:xf,transfer:jc,toXYZ:bf,fromXYZ:_f,luminanceCoefficients:yf,workingColorSpaceConfig:{unpackColorSpace:bn},outputColorSpaceConfig:{drawingBufferColorSpace:bn}},[bn]:{primaries:vf,whitePoint:xf,transfer:St,toXYZ:bf,fromXYZ:_f,luminanceCoefficients:yf,outputColorSpaceConfig:{drawingBufferColorSpace:bn}}});var Ls,oh=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Ls===void 0&&(Ls=ua("canvas")),Ls.width=e.width,Ls.height=e.height;let n=Ls.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Ls}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ua("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=or(s[o]/255)*255;return n.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(or(t[n]/255)*255):t[n]=or(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},uv=0,wc=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:uv++}),this.uuid=Mo(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(Wl(r[o].image)):s.push(Wl(r[o]))}else s=Wl(r);n.url=s}return t||(e.images[this.uuid]=n),n}};function Wl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?oh.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var hv=0,On=class i extends Cr{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=ms,r=ms,s=In,o=rr,a=ri,c=Ri,l=i.DEFAULT_ANISOTROPY,h=$r){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hv++}),this.uuid=Mo(),this.name="",this.source=new wc(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new ot(0,0),this.repeat=new ot(1,1),this.center=new ot(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new it,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==yp)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case gs:e.x=e.x-Math.floor(e.x);break;case ms:e.x=e.x<0?0:1;break;case Uu:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case gs:e.y=e.y-Math.floor(e.y);break;case ms:e.y=e.y<0?0:1;break;case Uu:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};On.DEFAULT_IMAGE=null;On.DEFAULT_MAPPING=yp;On.DEFAULT_ANISOTROPY=1;var Tt=class i{constructor(e=0,t=0,n=0,r=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*r+o[12]*s,this.y=o[1]*t+o[5]*n+o[9]*r+o[13]*s,this.z=o[2]*t+o[6]*n+o[10]*r+o[14]*s,this.w=o[3]*t+o[7]*n+o[11]*r+o[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,s,c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],m=c[5],v=c[9],y=c[2],f=c[6],p=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(v-f)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(v+f)<.1&&Math.abs(l+m+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(l+1)/2,b=(m+1)/2,A=(p+1)/2,R=(h+d)/4,I=(u+y)/4,T=(v+f)/4;return M>b&&M>A?M<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(M),r=R/n,s=I/n):b>A?b<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(b),n=R/r,s=T/r):A<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(A),n=I/s,r=T/s),this.set(n,r,s,t),this}let _=Math.sqrt((f-v)*(f-v)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(_)<.001&&(_=1),this.x=(f-v)/_,this.y=(u-y)/_,this.z=(d-h)/_,this.w=Math.acos((l+m+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ah=class extends Cr{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Tt(0,0,e,t),this.scissorTest=!1,this.viewport=new Tt(0,0,e,t);let r={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:In,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let s=new On(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);s.flipY=!1,s.generateMipmaps=n.generateMipmaps,s.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,r=e.textures.length;n<r;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new wc(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ii=class extends ah{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Fc=class extends On{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=si,this.minFilter=si,this.wrapR=ms,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ch=class extends On{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=si,this.minFilter=si,this.wrapR=ms,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ft=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,s,o,a){let c=n[r+0],l=n[r+1],h=n[r+2],u=n[r+3],d=s[o+0],m=s[o+1],v=s[o+2],y=s[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=d,e[t+1]=m,e[t+2]=v,e[t+3]=y;return}if(u!==y||c!==d||l!==m||h!==v){let f=1-a,p=c*d+l*m+h*v+u*y,_=p>=0?1:-1,M=1-p*p;if(M>Number.EPSILON){let A=Math.sqrt(M),R=Math.atan2(A,p*_);f=Math.sin(f*R)/A,a=Math.sin(a*R)/A}let b=a*_;if(c=c*f+d*b,l=l*f+m*b,h=h*f+v*b,u=u*f+y*b,f===1-a){let A=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=A,l*=A,h*=A,u*=A}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,s,o){let a=n[r],c=n[r+1],l=n[r+2],h=n[r+3],u=s[o],d=s[o+1],m=s[o+2],v=s[o+3];return e[t]=a*v+h*u+c*m-l*d,e[t+1]=c*v+h*d+l*u-a*m,e[t+2]=l*v+h*m+a*d-c*u,e[t+3]=h*v-a*u-c*d-l*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,s=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(r/2),u=a(s/2),d=c(n/2),m=c(r/2),v=c(s/2);switch(o){case"XYZ":this._x=d*h*u+l*m*v,this._y=l*m*u-d*h*v,this._z=l*h*v+d*m*u,this._w=l*h*u-d*m*v;break;case"YXZ":this._x=d*h*u+l*m*v,this._y=l*m*u-d*h*v,this._z=l*h*v-d*m*u,this._w=l*h*u+d*m*v;break;case"ZXY":this._x=d*h*u-l*m*v,this._y=l*m*u+d*h*v,this._z=l*h*v+d*m*u,this._w=l*h*u-d*m*v;break;case"ZYX":this._x=d*h*u-l*m*v,this._y=l*m*u+d*h*v,this._z=l*h*v-d*m*u,this._w=l*h*u+d*m*v;break;case"YZX":this._x=d*h*u+l*m*v,this._y=l*m*u+d*h*v,this._z=l*h*v-d*m*u,this._w=l*h*u-d*m*v;break;case"XZY":this._x=d*h*u-l*m*v,this._y=l*m*u-d*h*v,this._z=l*h*v+d*m*u,this._w=l*h*u+d*m*v;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],s=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=n+a+u;if(d>0){let m=.5/Math.sqrt(d+1);this._w=.25/m,this._x=(h-c)*m,this._y=(s-l)*m,this._z=(o-r)*m}else if(n>a&&n>u){let m=2*Math.sqrt(1+n-a-u);this._w=(h-c)/m,this._x=.25*m,this._y=(r+o)/m,this._z=(s+l)/m}else if(a>u){let m=2*Math.sqrt(1+a-n-u);this._w=(s-l)/m,this._x=(r+o)/m,this._y=.25*m,this._z=(c+h)/m}else{let m=2*Math.sqrt(1+u-n-a);this._w=(o-r)/m,this._x=(s+l)/m,this._y=(c+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($n(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,s=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+r*l-s*c,this._y=r*h+o*c+s*a-n*l,this._z=s*h+o*l+n*c-r*a,this._w=o*h-n*a-r*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,s=this._z,o=this._w,a=o*e._w+n*e._x+r*e._y+s*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=r,this._z=s,this;let c=1-a*a;if(c<=Number.EPSILON){let m=1-t;return this._w=m*o+t*this._w,this._x=m*n+t*this._x,this._y=m*r+t*this._y,this._z=m*s+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-t)*h)/l,d=Math.sin(t*h)/l;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},E=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Mf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Mf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*r,this.y=s[1]*t+s[4]*n+s[7]*r,this.z=s[2]*t+s[5]*n+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=e.elements,o=1/(s[3]*t+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*r+s[12])*o,this.y=(s[1]*t+s[5]*n+s[9]*r+s[13])*o,this.z=(s[2]*t+s[6]*n+s[10]*r+s[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,s=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*r-a*n),h=2*(a*t-s*r),u=2*(s*n-o*t);return this.x=t+c*l+o*u-a*h,this.y=n+c*h+a*l-s*u,this.z=r+c*u+s*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*r,this.y=s[1]*t+s[5]*n+s[9]*r,this.z=s[2]*t+s[6]*n+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,s=e.z,o=t.x,a=t.y,c=t.z;return this.x=r*c-s*a,this.y=s*o-n*c,this.z=n*a-r*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Jl.copy(this).projectOnVector(e),this.sub(Jl)}reflect(e){return this.sub(Jl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($n(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Jl=new E,Mf=new ft,ar=class{constructor(e=new E(1/0,1/0,1/0),t=new E(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(bi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(bi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=bi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,bi):bi.fromBufferAttribute(s,o),bi.applyMatrix4(e.matrixWorld),this.expandByPoint(bi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ja.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ja.copy(n.boundingBox)),ja.applyMatrix4(e.matrixWorld),this.union(ja)}let r=e.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,bi),bi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(jo),Za.subVectors(this.max,jo),Gs.subVectors(e.a,jo),zs.subVectors(e.b,jo),Ws.subVectors(e.c,jo),wr.subVectors(zs,Gs),Fr.subVectors(Ws,zs),ss.subVectors(Gs,Ws);let t=[0,-wr.z,wr.y,0,-Fr.z,Fr.y,0,-ss.z,ss.y,wr.z,0,-wr.x,Fr.z,0,-Fr.x,ss.z,0,-ss.x,-wr.y,wr.x,0,-Fr.y,Fr.x,0,-ss.y,ss.x,0];return!jl(t,Gs,zs,Ws,Za)||(t=[1,0,0,0,1,0,0,0,1],!jl(t,Gs,zs,Ws,Za))?!1:(Ka.crossVectors(wr,Fr),t=[Ka.x,Ka.y,Ka.z],jl(t,Gs,zs,Ws,Za))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,bi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(bi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Zi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Zi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Zi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Zi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Zi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Zi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Zi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Zi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Zi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Zi=[new E,new E,new E,new E,new E,new E,new E,new E],bi=new E,ja=new ar,Gs=new E,zs=new E,Ws=new E,wr=new E,Fr=new E,ss=new E,jo=new E,Za=new E,Ka=new E,os=new E;function jl(i,e,t,n,r){for(let s=0,o=i.length-3;s<=o;s+=3){os.fromArray(i,s);let a=r.x*Math.abs(os.x)+r.y*Math.abs(os.y)+r.z*Math.abs(os.z),c=e.dot(os),l=t.dot(os),h=n.dot(os);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var dv=new ar,Zo=new E,Zl=new E,cr=class{constructor(e=new E,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):dv.setFromPoints(e).getCenter(n);let r=0;for(let s=0,o=e.length;s<o;s++)r=Math.max(r,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Zo.subVectors(e,this.center);let t=Zo.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),r=(n-this.radius)*.5;this.center.addScaledVector(Zo,r/n),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Zl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Zo.copy(e.center).add(Zl)),this.expandByPoint(Zo.copy(e.center).sub(Zl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Ki=new E,Kl=new E,Qa=new E,Pr=new E,Ql=new E,ec=new E,eu=new E,ha=class{constructor(e=new E,t=new E(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ki)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ki.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ki.copy(this.origin).addScaledVector(this.direction,t),Ki.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Kl.copy(e).add(t).multiplyScalar(.5),Qa.copy(t).sub(e).normalize(),Pr.copy(this.origin).sub(Kl);let s=e.distanceTo(t)*.5,o=-this.direction.dot(Qa),a=Pr.dot(this.direction),c=-Pr.dot(Qa),l=Pr.lengthSq(),h=Math.abs(1-o*o),u,d,m,v;if(h>0)if(u=o*c-a,d=o*a-c,v=s*h,u>=0)if(d>=-v)if(d<=v){let y=1/h;u*=y,d*=y,m=u*(u+o*d+2*a)+d*(o*u+d+2*c)+l}else d=s,u=Math.max(0,-(o*d+a)),m=-u*u+d*(d+2*c)+l;else d=-s,u=Math.max(0,-(o*d+a)),m=-u*u+d*(d+2*c)+l;else d<=-v?(u=Math.max(0,-(-o*s+a)),d=u>0?-s:Math.min(Math.max(-s,-c),s),m=-u*u+d*(d+2*c)+l):d<=v?(u=0,d=Math.min(Math.max(-s,-c),s),m=d*(d+2*c)+l):(u=Math.max(0,-(o*s+a)),d=u>0?s:Math.min(Math.max(-s,-c),s),m=-u*u+d*(d+2*c)+l);else d=o>0?-s:s,u=Math.max(0,-(o*d+a)),m=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Kl).addScaledVector(Qa,d),m}intersectSphere(e,t){Ki.subVectors(e.center,this.origin);let n=Ki.dot(this.direction),r=Ki.dot(Ki)-n*n,s=e.radius*e.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,s,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,r=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,r=(e.min.x-d.x)*l),h>=0?(s=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),n>o||s>r||((s>n||isNaN(n))&&(n=s),(o<r||isNaN(r))&&(r=o),u>=0?(a=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),n>c||a>r)||((a>n||n!==n)&&(n=a),(c<r||r!==r)&&(r=c),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Ki)!==null}intersectTriangle(e,t,n,r,s){Ql.subVectors(t,e),ec.subVectors(n,e),eu.crossVectors(Ql,ec);let o=this.direction.dot(eu),a;if(o>0){if(r)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Pr.subVectors(this.origin,e);let c=a*this.direction.dot(ec.crossVectors(Pr,ec));if(c<0)return null;let l=a*this.direction.dot(Ql.cross(Pr));if(l<0||c+l>o)return null;let h=-a*Pr.dot(eu);return h<0?null:this.at(h/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},bt=class i{constructor(e,t,n,r,s,o,a,c,l,h,u,d,m,v,y,f){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,o,a,c,l,h,u,d,m,v,y,f)}set(e,t,n,r,s,o,a,c,l,h,u,d,m,v,y,f){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=r,p[1]=s,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=d,p[3]=m,p[7]=v,p[11]=y,p[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/Js.setFromMatrixColumn(e,0).length(),s=1/Js.setFromMatrixColumn(e,1).length(),o=1/Js.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,s=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(r),l=Math.sin(r),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let d=o*h,m=o*u,v=a*h,y=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=m+v*l,t[5]=d-y*l,t[9]=-a*c,t[2]=y-d*l,t[6]=v+m*l,t[10]=o*c}else if(e.order==="YXZ"){let d=c*h,m=c*u,v=l*h,y=l*u;t[0]=d+y*a,t[4]=v*a-m,t[8]=o*l,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=m*a-v,t[6]=y+d*a,t[10]=o*c}else if(e.order==="ZXY"){let d=c*h,m=c*u,v=l*h,y=l*u;t[0]=d-y*a,t[4]=-o*u,t[8]=v+m*a,t[1]=m+v*a,t[5]=o*h,t[9]=y-d*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let d=o*h,m=o*u,v=a*h,y=a*u;t[0]=c*h,t[4]=v*l-m,t[8]=d*l+y,t[1]=c*u,t[5]=y*l+d,t[9]=m*l-v,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let d=o*c,m=o*l,v=a*c,y=a*l;t[0]=c*h,t[4]=y-d*u,t[8]=v*u+m,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=m*u+v,t[10]=d-y*u}else if(e.order==="XZY"){let d=o*c,m=o*l,v=a*c,y=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+y,t[5]=o*h,t[9]=m*u-v,t[2]=v*u-m,t[6]=a*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(fv,e,pv)}lookAt(e,t,n){let r=this.elements;return ni.subVectors(e,t),ni.lengthSq()===0&&(ni.z=1),ni.normalize(),Ur.crossVectors(n,ni),Ur.lengthSq()===0&&(Math.abs(n.z)===1?ni.x+=1e-4:ni.z+=1e-4,ni.normalize(),Ur.crossVectors(n,ni)),Ur.normalize(),tc.crossVectors(ni,Ur),r[0]=Ur.x,r[4]=tc.x,r[8]=ni.x,r[1]=Ur.y,r[5]=tc.y,r[9]=ni.y,r[2]=Ur.z,r[6]=tc.z,r[10]=ni.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],m=n[13],v=n[2],y=n[6],f=n[10],p=n[14],_=n[3],M=n[7],b=n[11],A=n[15],R=r[0],I=r[4],T=r[8],g=r[12],x=r[1],S=r[5],w=r[9],H=r[13],O=r[2],k=r[6],N=r[10],$=r[14],q=r[3],L=r[7],j=r[11],F=r[15];return s[0]=o*R+a*x+c*O+l*q,s[4]=o*I+a*S+c*k+l*L,s[8]=o*T+a*w+c*N+l*j,s[12]=o*g+a*H+c*$+l*F,s[1]=h*R+u*x+d*O+m*q,s[5]=h*I+u*S+d*k+m*L,s[9]=h*T+u*w+d*N+m*j,s[13]=h*g+u*H+d*$+m*F,s[2]=v*R+y*x+f*O+p*q,s[6]=v*I+y*S+f*k+p*L,s[10]=v*T+y*w+f*N+p*j,s[14]=v*g+y*H+f*$+p*F,s[3]=_*R+M*x+b*O+A*q,s[7]=_*I+M*S+b*k+A*L,s[11]=_*T+M*w+b*N+A*j,s[15]=_*g+M*H+b*$+A*F,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],s=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],m=e[14],v=e[3],y=e[7],f=e[11],p=e[15];return v*(+s*c*u-r*l*u-s*a*d+n*l*d+r*a*m-n*c*m)+y*(+t*c*m-t*l*d+s*o*d-r*o*m+r*l*h-s*c*h)+f*(+t*l*u-t*a*m-s*o*u+n*o*m+s*a*h-n*l*h)+p*(-r*a*h-t*c*u+t*a*d+r*o*u-n*o*d+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],m=e[11],v=e[12],y=e[13],f=e[14],p=e[15],_=u*f*l-y*d*l+y*c*m-a*f*m-u*c*p+a*d*p,M=v*d*l-h*f*l-v*c*m+o*f*m+h*c*p-o*d*p,b=h*y*l-v*u*l+v*a*m-o*y*m-h*a*p+o*u*p,A=v*u*c-h*y*c-v*a*d+o*y*d+h*a*f-o*u*f,R=t*_+n*M+r*b+s*A;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let I=1/R;return e[0]=_*I,e[1]=(y*d*s-u*f*s-y*r*m+n*f*m+u*r*p-n*d*p)*I,e[2]=(a*f*s-y*c*s+y*r*l-n*f*l-a*r*p+n*c*p)*I,e[3]=(u*c*s-a*d*s-u*r*l+n*d*l+a*r*m-n*c*m)*I,e[4]=M*I,e[5]=(h*f*s-v*d*s+v*r*m-t*f*m-h*r*p+t*d*p)*I,e[6]=(v*c*s-o*f*s-v*r*l+t*f*l+o*r*p-t*c*p)*I,e[7]=(o*d*s-h*c*s+h*r*l-t*d*l-o*r*m+t*c*m)*I,e[8]=b*I,e[9]=(v*u*s-h*y*s-v*n*m+t*y*m+h*n*p-t*u*p)*I,e[10]=(o*y*s-v*a*s+v*n*l-t*y*l-o*n*p+t*a*p)*I,e[11]=(h*a*s-o*u*s-h*n*l+t*u*l+o*n*m-t*a*m)*I,e[12]=A*I,e[13]=(h*y*r-v*u*r+v*n*d-t*y*d-h*n*f+t*u*f)*I,e[14]=(v*a*r-o*y*r-v*n*c+t*y*c+o*n*f-t*a*f)*I,e[15]=(o*u*r-h*a*r+h*n*c-t*u*c-o*n*d+t*a*d)*I,this}scale(e){let t=this.elements,n=e.x,r=e.y,s=e.z;return t[0]*=n,t[4]*=r,t[8]*=s,t[1]*=n,t[5]*=r,t[9]*=s,t[2]*=n,t[6]*=r,t[10]*=s,t[3]*=n,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),s=1-n,o=e.x,a=e.y,c=e.z,l=s*o,h=s*a;return this.set(l*o+n,l*a-r*c,l*c+r*a,0,l*a+r*c,h*a+n,h*c-r*o,0,l*c-r*a,h*c+r*o,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,s,o){return this.set(1,n,s,0,e,1,o,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,s=t._x,o=t._y,a=t._z,c=t._w,l=s+s,h=o+o,u=a+a,d=s*l,m=s*h,v=s*u,y=o*h,f=o*u,p=a*u,_=c*l,M=c*h,b=c*u,A=n.x,R=n.y,I=n.z;return r[0]=(1-(y+p))*A,r[1]=(m+b)*A,r[2]=(v-M)*A,r[3]=0,r[4]=(m-b)*R,r[5]=(1-(d+p))*R,r[6]=(f+_)*R,r[7]=0,r[8]=(v+M)*I,r[9]=(f-_)*I,r[10]=(1-(d+y))*I,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,s=Js.set(r[0],r[1],r[2]).length(),o=Js.set(r[4],r[5],r[6]).length(),a=Js.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],_i.copy(this);let l=1/s,h=1/o,u=1/a;return _i.elements[0]*=l,_i.elements[1]*=l,_i.elements[2]*=l,_i.elements[4]*=h,_i.elements[5]*=h,_i.elements[6]*=h,_i.elements[8]*=u,_i.elements[9]*=u,_i.elements[10]*=u,t.setFromRotationMatrix(_i),n.x=s,n.y=o,n.z=a,this}makePerspective(e,t,n,r,s,o,a=sr){let c=this.elements,l=2*s/(t-e),h=2*s/(n-r),u=(t+e)/(t-e),d=(n+r)/(n-r),m,v;if(a===sr)m=-(o+s)/(o-s),v=-2*o*s/(o-s);else if(a===Ec)m=-o/(o-s),v=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,s,o,a=sr){let c=this.elements,l=1/(t-e),h=1/(n-r),u=1/(o-s),d=(t+e)*l,m=(n+r)*h,v,y;if(a===sr)v=(o+s)*u,y=-2*u;else if(a===Ec)v=s*u,y=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-d,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-m,c[2]=0,c[6]=0,c[10]=y,c[14]=-v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<16;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Js=new E,_i=new bt,fv=new E(0,0,0),pv=new E(1,1,1),Ur=new E,tc=new E,ni=new E,Rf=new bt,If=new ft,pn=class i{constructor(e=0,t=0,n=0,r=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,s=r[0],o=r[4],a=r[8],c=r[1],l=r[5],h=r[9],u=r[2],d=r[6],m=r[10];switch(t){case"XYZ":this._y=Math.asin($n(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-$n(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin($n(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-$n(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,m),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin($n(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-$n(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Rf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Rf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return If.setFromEuler(this),this.setFromQuaternion(If,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};pn.DEFAULT_ORDER="XYZ";var Pc=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},mv=0,Af=new E,js=new ft,Qi=new bt,nc=new E,Ko=new E,gv=new E,vv=new ft,Tf=new E(1,0,0),Sf=new E(0,1,0),Ef=new E(0,0,1),wf={type:"added"},yv={type:"removed"},Zs={type:"childadded",child:null},tu={type:"childremoved",child:null},qt=class i extends Cr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mv++}),this.uuid=Mo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new E,t=new pn,n=new ft,r=new E(1,1,1);function s(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new bt},normalMatrix:{value:new it}}),this.matrix=new bt,this.matrixWorld=new bt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Pc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return js.setFromAxisAngle(e,t),this.quaternion.multiply(js),this}rotateOnWorldAxis(e,t){return js.setFromAxisAngle(e,t),this.quaternion.premultiply(js),this}rotateX(e){return this.rotateOnAxis(Tf,e)}rotateY(e){return this.rotateOnAxis(Sf,e)}rotateZ(e){return this.rotateOnAxis(Ef,e)}translateOnAxis(e,t){return Af.copy(e).applyQuaternion(this.quaternion),this.position.add(Af.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Tf,e)}translateY(e){return this.translateOnAxis(Sf,e)}translateZ(e){return this.translateOnAxis(Ef,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Qi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?nc.copy(e):nc.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Ko.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Qi.lookAt(Ko,nc,this.up):Qi.lookAt(nc,Ko,this.up),this.quaternion.setFromRotationMatrix(Qi),r&&(Qi.extractRotation(r.matrixWorld),js.setFromRotationMatrix(Qi),this.quaternion.premultiply(js.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(wf),Zs.child=e,this.dispatchEvent(Zs),Zs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(yv),tu.child=e,this.dispatchEvent(tu),tu.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Qi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Qi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Qi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(wf),Zs.child=e,this.dispatchEvent(Zs),Zs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ko,e,gv),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ko,vv,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];s(e.shapes,u)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(e.materials,this.material[c]));r.material=a}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];r.animations.push(s(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),m=o(e.animations),v=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),m.length>0&&(n.animations=m),v.length>0&&(n.nodes=v)}return n.object=r,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let r=e.children[n];this.add(r.clone())}return this}};qt.DEFAULT_UP=new E(0,1,0);qt.DEFAULT_MATRIX_AUTO_UPDATE=!0;qt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Mi=new E,er=new E,nu=new E,tr=new E,Ks=new E,Qs=new E,Ff=new E,iu=new E,ru=new E,su=new E,ou=new Tt,au=new Tt,cu=new Tt,fs=class i{constructor(e=new E,t=new E,n=new E){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Mi.subVectors(e,t),r.cross(Mi);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,n,r,s){Mi.subVectors(r,t),er.subVectors(n,t),nu.subVectors(e,t);let o=Mi.dot(Mi),a=Mi.dot(er),c=Mi.dot(nu),l=er.dot(er),h=er.dot(nu),u=o*l-a*a;if(u===0)return s.set(0,0,0),null;let d=1/u,m=(l*c-a*h)*d,v=(o*h-a*c)*d;return s.set(1-m-v,v,m)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,tr)===null?!1:tr.x>=0&&tr.y>=0&&tr.x+tr.y<=1}static getInterpolation(e,t,n,r,s,o,a,c){return this.getBarycoord(e,t,n,r,tr)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,tr.x),c.addScaledVector(o,tr.y),c.addScaledVector(a,tr.z),c)}static getInterpolatedAttribute(e,t,n,r,s,o){return ou.setScalar(0),au.setScalar(0),cu.setScalar(0),ou.fromBufferAttribute(e,t),au.fromBufferAttribute(e,n),cu.fromBufferAttribute(e,r),o.setScalar(0),o.addScaledVector(ou,s.x),o.addScaledVector(au,s.y),o.addScaledVector(cu,s.z),o}static isFrontFacing(e,t,n,r){return Mi.subVectors(n,t),er.subVectors(e,t),Mi.cross(er).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Mi.subVectors(this.c,this.b),er.subVectors(this.a,this.b),Mi.cross(er).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,r,s){return i.getInterpolation(e,this.a,this.b,this.c,t,n,r,s)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,s=this.c,o,a;Ks.subVectors(r,n),Qs.subVectors(s,n),iu.subVectors(e,n);let c=Ks.dot(iu),l=Qs.dot(iu);if(c<=0&&l<=0)return t.copy(n);ru.subVectors(e,r);let h=Ks.dot(ru),u=Qs.dot(ru);if(h>=0&&u<=h)return t.copy(r);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(Ks,o);su.subVectors(e,s);let m=Ks.dot(su),v=Qs.dot(su);if(v>=0&&m<=v)return t.copy(s);let y=m*l-c*v;if(y<=0&&l>=0&&v<=0)return a=l/(l-v),t.copy(n).addScaledVector(Qs,a);let f=h*v-m*u;if(f<=0&&u-h>=0&&m-v>=0)return Ff.subVectors(s,r),a=(u-h)/(u-h+(m-v)),t.copy(r).addScaledVector(Ff,a);let p=1/(f+y+d);return o=y*p,a=d*p,t.copy(n).addScaledVector(Ks,o).addScaledVector(Qs,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Fp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Nr={h:0,s:0,l:0},ic={h:0,s:0,l:0};function lu(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var ke=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=bn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,dt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=dt.workingColorSpace){return this.r=e,this.g=t,this.b=n,dt.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=dt.workingColorSpace){if(e=zh(e,1),t=$n(t,0,1),n=$n(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,o=2*n-s;this.r=lu(o,s,e+1/3),this.g=lu(o,s,e),this.b=lu(o,s,e-1/3)}return dt.toWorkingColorSpace(this,r),this}setStyle(e,t=bn){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=bn){let n=Fp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=or(e.r),this.g=or(e.g),this.b=or(e.b),this}copyLinearToSRGB(e){return this.r=co(e.r),this.g=co(e.g),this.b=co(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=bn){return dt.fromWorkingColorSpace(Fn.copy(this),e),Math.round($n(Fn.r*255,0,255))*65536+Math.round($n(Fn.g*255,0,255))*256+Math.round($n(Fn.b*255,0,255))}getHexString(e=bn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=dt.workingColorSpace){dt.fromWorkingColorSpace(Fn.copy(this),t);let n=Fn.r,r=Fn.g,s=Fn.b,o=Math.max(n,r,s),a=Math.min(n,r,s),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(r-s)/u+(r<s?6:0);break;case r:c=(s-n)/u+2;break;case s:c=(n-r)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=dt.workingColorSpace){return dt.fromWorkingColorSpace(Fn.copy(this),t),e.r=Fn.r,e.g=Fn.g,e.b=Fn.b,e}getStyle(e=bn){dt.fromWorkingColorSpace(Fn.copy(this),e);let t=Fn.r,n=Fn.g,r=Fn.b;return e!==bn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(e,t,n){return this.getHSL(Nr),this.setHSL(Nr.h+e,Nr.s+t,Nr.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Nr),e.getHSL(ic);let n=oa(Nr.h,ic.h,t),r=oa(Nr.s,ic.s,t),s=oa(Nr.l,ic.l,t);return this.setHSL(n,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*r,this.g=s[1]*t+s[4]*n+s[7]*r,this.b=s[2]*t+s[5]*n+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Fn=new ke;ke.NAMES=Fp;var xv=0,Vi=class extends Cr{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xv++}),this.uuid=Mo(),this.name="",this.blending=Or,this.side=qr,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=_u,this.blendDst=Mu,this.blendEquation=ds,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ke(0,0,0),this.blendAlpha=0,this.depthFunc=uo,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=df,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ys,this.stencilZFail=Ys,this.stencilZPass=Ys,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Or&&(n.blending=this.blending),this.side!==qr&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==_u&&(n.blendSrc=this.blendSrc),this.blendDst!==Mu&&(n.blendDst=this.blendDst),this.blendEquation!==ds&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==uo&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==df&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ys&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ys&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ys&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){let o=[];for(let a in s){let c=s[a];delete c.metadata,o.push(c)}return o}if(t){let s=r(e.textures),o=r(e.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let r=t.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},zn=class extends Vi{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.combine=Oh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var cn=new E,rc=new ot,rt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ff,this.updateRanges=[],this.gpuType=Oi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)rc.fromBufferAttribute(this,t),rc.applyMatrix3(e),this.setXY(t,rc.x,rc.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.applyMatrix3(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.applyMatrix4(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.applyNormalMatrix(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.transformDirection(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=so(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Nn(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=so(t,this.array)),t}setX(e,t){return this.normalized&&(t=Nn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=so(t,this.array)),t}setY(e,t){return this.normalized&&(t=Nn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=so(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Nn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=so(t,this.array)),t}setW(e,t){return this.normalized&&(t=Nn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Nn(t,this.array),n=Nn(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=Nn(t,this.array),n=Nn(n,this.array),r=Nn(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e*=this.itemSize,this.normalized&&(t=Nn(t,this.array),n=Nn(n,this.array),r=Nn(r,this.array),s=Nn(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ff&&(e.usage=this.usage),e}};var Uc=class extends rt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Nc=class extends rt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var He=class extends rt{constructor(e,t,n){super(new Float32Array(e),t,n)}},bv=0,mi=new bt,uu=new qt,eo=new E,ii=new ar,Qo=new ar,xn=new E,et=class i extends Cr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:bv++}),this.uuid=Mo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(wp(e)?Nc:Uc)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new it().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return mi.makeRotationFromQuaternion(e),this.applyMatrix4(mi),this}rotateX(e){return mi.makeRotationX(e),this.applyMatrix4(mi),this}rotateY(e){return mi.makeRotationY(e),this.applyMatrix4(mi),this}rotateZ(e){return mi.makeRotationZ(e),this.applyMatrix4(mi),this}translate(e,t,n){return mi.makeTranslation(e,t,n),this.applyMatrix4(mi),this}scale(e,t,n){return mi.makeScale(e,t,n),this.applyMatrix4(mi),this}lookAt(e){return uu.lookAt(e),uu.updateMatrix(),this.applyMatrix4(uu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(eo).negate(),this.translate(eo.x,eo.y,eo.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let r=0,s=e.length;r<s;r++){let o=e[r];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new He(n,3))}else{for(let n=0,r=t.count;n<r;n++){let s=e[n];t.setXYZ(n,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ar);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new E(-1/0,-1/0,-1/0),new E(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){let s=t[n];ii.setFromBufferAttribute(s),this.morphTargetsRelative?(xn.addVectors(this.boundingBox.min,ii.min),this.boundingBox.expandByPoint(xn),xn.addVectors(this.boundingBox.max,ii.max),this.boundingBox.expandByPoint(xn)):(this.boundingBox.expandByPoint(ii.min),this.boundingBox.expandByPoint(ii.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new cr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new E,1/0);return}if(e){let n=this.boundingSphere.center;if(ii.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){let a=t[s];Qo.setFromBufferAttribute(a),this.morphTargetsRelative?(xn.addVectors(ii.min,Qo.min),ii.expandByPoint(xn),xn.addVectors(ii.max,Qo.max),ii.expandByPoint(xn)):(ii.expandByPoint(Qo.min),ii.expandByPoint(Qo.max))}ii.getCenter(n);let r=0;for(let s=0,o=e.count;s<o;s++)xn.fromBufferAttribute(e,s),r=Math.max(r,n.distanceToSquared(xn));if(t)for(let s=0,o=t.length;s<o;s++){let a=t[s],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)xn.fromBufferAttribute(a,l),c&&(eo.fromBufferAttribute(e,l),xn.add(eo)),r=Math.max(r,n.distanceToSquared(xn))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new rt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let T=0;T<n.count;T++)a[T]=new E,c[T]=new E;let l=new E,h=new E,u=new E,d=new ot,m=new ot,v=new ot,y=new E,f=new E;function p(T,g,x){l.fromBufferAttribute(n,T),h.fromBufferAttribute(n,g),u.fromBufferAttribute(n,x),d.fromBufferAttribute(s,T),m.fromBufferAttribute(s,g),v.fromBufferAttribute(s,x),h.sub(l),u.sub(l),m.sub(d),v.sub(d);let S=1/(m.x*v.y-v.x*m.y);isFinite(S)&&(y.copy(h).multiplyScalar(v.y).addScaledVector(u,-m.y).multiplyScalar(S),f.copy(u).multiplyScalar(m.x).addScaledVector(h,-v.x).multiplyScalar(S),a[T].add(y),a[g].add(y),a[x].add(y),c[T].add(f),c[g].add(f),c[x].add(f))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let T=0,g=_.length;T<g;++T){let x=_[T],S=x.start,w=x.count;for(let H=S,O=S+w;H<O;H+=3)p(e.getX(H+0),e.getX(H+1),e.getX(H+2))}let M=new E,b=new E,A=new E,R=new E;function I(T){A.fromBufferAttribute(r,T),R.copy(A);let g=a[T];M.copy(g),M.sub(A.multiplyScalar(A.dot(g))).normalize(),b.crossVectors(R,g);let S=b.dot(c[T])<0?-1:1;o.setXYZW(T,M.x,M.y,M.z,S)}for(let T=0,g=_.length;T<g;++T){let x=_[T],S=x.start,w=x.count;for(let H=S,O=S+w;H<O;H+=3)I(e.getX(H+0)),I(e.getX(H+1)),I(e.getX(H+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new rt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,m=n.count;d<m;d++)n.setXYZ(d,0,0,0);let r=new E,s=new E,o=new E,a=new E,c=new E,l=new E,h=new E,u=new E;if(e)for(let d=0,m=e.count;d<m;d+=3){let v=e.getX(d+0),y=e.getX(d+1),f=e.getX(d+2);r.fromBufferAttribute(t,v),s.fromBufferAttribute(t,y),o.fromBufferAttribute(t,f),h.subVectors(o,s),u.subVectors(r,s),h.cross(u),a.fromBufferAttribute(n,v),c.fromBufferAttribute(n,y),l.fromBufferAttribute(n,f),a.add(h),c.add(h),l.add(h),n.setXYZ(v,a.x,a.y,a.z),n.setXYZ(y,c.x,c.y,c.z),n.setXYZ(f,l.x,l.y,l.z)}else for(let d=0,m=t.count;d<m;d+=3)r.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,s),u.subVectors(r,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)xn.fromBufferAttribute(e,t),xn.normalize(),e.setXYZ(t,xn.x,xn.y,xn.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,u=a.normalized,d=new l.constructor(c.length*h),m=0,v=0;for(let y=0,f=c.length;y<f;y++){a.isInterleavedBufferAttribute?m=c[y]*a.data.stride+a.offset:m=c[y]*h;for(let p=0;p<h;p++)d[v++]=l[m++]}return new rt(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,r=this.attributes;for(let a in r){let c=r[a],l=e(c,n);t.setAttribute(a,l)}let s=this.morphAttributes;for(let a in s){let c=[],l=s[a];for(let h=0,u=l.length;h<u;h++){let d=l[h],m=e(d,n);c.push(m)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let r={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let m=l[u];h.push(m.toJSON(e.data))}h.length>0&&(r[c]=h,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let l in r){let h=r[l];this.setAttribute(l,h.clone(t))}let s=e.morphAttributes;for(let l in s){let h=[],u=s[l];for(let d=0,m=u.length;d<m;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Pf=new bt,as=new ha,sc=new cr,Uf=new E,oc=new E,ac=new E,cc=new E,hu=new E,lc=new E,Nf=new E,uc=new E,Ge=class extends qt{constructor(e=new et,t=new zn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let a=this.morphTargetInfluences;if(s&&a){lc.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let h=a[c],u=s[c];h!==0&&(hu.fromBufferAttribute(u,e),o?lc.addScaledVector(hu,h):lc.addScaledVector(hu.sub(t),h))}t.add(lc)}return t}raycast(e,t){let n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),sc.copy(n.boundingSphere),sc.applyMatrix4(s),as.copy(e.ray).recast(e.near),!(sc.containsPoint(as.origin)===!1&&(as.intersectSphere(sc,Uf)===null||as.origin.distanceToSquared(Uf)>(e.far-e.near)**2))&&(Pf.copy(s).invert(),as.copy(e.ray).applyMatrix4(Pf),!(n.boundingBox!==null&&as.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,as)))}_computeIntersections(e,t,n){let r,s=this.geometry,o=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,m=s.drawRange;if(a!==null)if(Array.isArray(o))for(let v=0,y=d.length;v<y;v++){let f=d[v],p=o[f.materialIndex],_=Math.max(f.start,m.start),M=Math.min(a.count,Math.min(f.start+f.count,m.start+m.count));for(let b=_,A=M;b<A;b+=3){let R=a.getX(b),I=a.getX(b+1),T=a.getX(b+2);r=hc(this,p,e,n,l,h,u,R,I,T),r&&(r.faceIndex=Math.floor(b/3),r.face.materialIndex=f.materialIndex,t.push(r))}}else{let v=Math.max(0,m.start),y=Math.min(a.count,m.start+m.count);for(let f=v,p=y;f<p;f+=3){let _=a.getX(f),M=a.getX(f+1),b=a.getX(f+2);r=hc(this,o,e,n,l,h,u,_,M,b),r&&(r.faceIndex=Math.floor(f/3),t.push(r))}}else if(c!==void 0)if(Array.isArray(o))for(let v=0,y=d.length;v<y;v++){let f=d[v],p=o[f.materialIndex],_=Math.max(f.start,m.start),M=Math.min(c.count,Math.min(f.start+f.count,m.start+m.count));for(let b=_,A=M;b<A;b+=3){let R=b,I=b+1,T=b+2;r=hc(this,p,e,n,l,h,u,R,I,T),r&&(r.faceIndex=Math.floor(b/3),r.face.materialIndex=f.materialIndex,t.push(r))}}else{let v=Math.max(0,m.start),y=Math.min(c.count,m.start+m.count);for(let f=v,p=y;f<p;f+=3){let _=f,M=f+1,b=f+2;r=hc(this,o,e,n,l,h,u,_,M,b),r&&(r.faceIndex=Math.floor(f/3),t.push(r))}}}};function _v(i,e,t,n,r,s,o,a){let c;if(e.side===_n?c=n.intersectTriangle(o,s,r,!0,a):c=n.intersectTriangle(r,s,o,e.side===qr,a),c===null)return null;uc.copy(a),uc.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(uc);return l<t.near||l>t.far?null:{distance:l,point:uc.clone(),object:i}}function hc(i,e,t,n,r,s,o,a,c,l){i.getVertexPosition(a,oc),i.getVertexPosition(c,ac),i.getVertexPosition(l,cc);let h=_v(i,e,t,n,oc,ac,cc,Nf);if(h){let u=new E;fs.getBarycoord(Nf,oc,ac,cc,u),r&&(h.uv=fs.getInterpolatedAttribute(r,a,c,l,u,new ot)),s&&(h.uv1=fs.getInterpolatedAttribute(s,a,c,l,u,new ot)),o&&(h.normal=fs.getInterpolatedAttribute(o,a,c,l,u,new E),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:c,c:l,normal:new E,materialIndex:0};fs.getNormal(oc,ac,cc,d.normal),h.face=d,h.barycoord=u}return h}var da=class i extends et{constructor(e=1,t=1,n=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let c=[],l=[],h=[],u=[],d=0,m=0;v("z","y","x",-1,-1,n,t,e,o,s,0),v("z","y","x",1,-1,n,t,-e,o,s,1),v("x","z","y",1,1,e,n,t,r,o,2),v("x","z","y",1,-1,e,n,-t,r,o,3),v("x","y","z",1,-1,e,t,n,r,s,4),v("x","y","z",-1,-1,e,t,-n,r,s,5),this.setIndex(c),this.setAttribute("position",new He(l,3)),this.setAttribute("normal",new He(h,3)),this.setAttribute("uv",new He(u,2));function v(y,f,p,_,M,b,A,R,I,T,g){let x=b/I,S=A/T,w=b/2,H=A/2,O=R/2,k=I+1,N=T+1,$=0,q=0,L=new E;for(let j=0;j<N;j++){let F=j*S-H;for(let ce=0;ce<k;ce++){let fe=ce*x-w;L[y]=fe*_,L[f]=F*M,L[p]=O,l.push(L.x,L.y,L.z),L[y]=0,L[f]=0,L[p]=R>0?1:-1,h.push(L.x,L.y,L.z),u.push(ce/I),u.push(1-j/T),$+=1}}for(let j=0;j<T;j++)for(let F=0;F<I;F++){let ce=d+F+k*j,fe=d+F+k*(j+1),Z=d+(F+1)+k*(j+1),te=d+(F+1)+k*j;c.push(ce,fe,te),c.push(fe,Z,te),q+=6}a.addGroup(m,q,g),m+=q,d+=$}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function go(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let r=i[t][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=r.clone():Array.isArray(r)?e[t][n]=r.slice():e[t][n]=r}}return e}function Hn(i){let e={};for(let t=0;t<i.length;t++){let n=go(i[t]);for(let r in n)e[r]=n[r]}return e}function Mv(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Pp(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:dt.workingColorSpace}var Rv={clone:go,merge:Hn},Iv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Av=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ke=class extends Vi{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Iv,this.fragmentShader=Av,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=go(e.uniforms),this.uniformsGroups=Mv(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?t.uniforms[r]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[r]={type:"m4",value:o.toArray()}:t.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Hc=class extends qt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new bt,this.projectionMatrix=new bt,this.projectionMatrixInverse=new bt,this.coordinateSystem=sr}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Hr=new E,Hf=new ot,$f=new ot,kn=class extends Hc{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=la*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(sa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return la*2*Math.atan(Math.tan(sa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Hr.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Hr.x,Hr.y).multiplyScalar(-e/Hr.z),Hr.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Hr.x,Hr.y).multiplyScalar(-e/Hr.z)}getViewSize(e,t){return this.getViewBounds(e,Hf,$f),t.subVectors($f,Hf)}setViewOffset(e,t,n,r,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(sa*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;s+=o.offsetX*r/c,t-=o.offsetY*n/l,r*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},to=-90,no=1,lh=class extends qt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new kn(to,no,e,t);r.layers=this.layers,this.add(r);let s=new kn(to,no,e,t);s.layers=this.layers,this.add(s);let o=new kn(to,no,e,t);o.layers=this.layers,this.add(o);let a=new kn(to,no,e,t);a.layers=this.layers,this.add(a);let c=new kn(to,no,e,t);c.layers=this.layers,this.add(c);let l=new kn(to,no,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,s,o,a,c]=t;for(let l of t)this.remove(l);if(e===sr)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Ec)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,c,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,s),e.setRenderTarget(n,1,r),e.render(t,o),e.setRenderTarget(n,2,r),e.render(t,a),e.setRenderTarget(n,3,r),e.render(t,c),e.setRenderTarget(n,4,r),e.render(t,l),n.texture.generateMipmaps=y,e.setRenderTarget(n,5,r),e.render(t,h),e.setRenderTarget(u,d,m),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},$c=class extends On{constructor(e,t,n,r,s,o,a,c,l,h){e=e!==void 0?e:[],t=t!==void 0?t:ho,super(e,t,n,r,s,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},uh=class extends Ii{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new $c(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:In}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new da(5,5,5),s=new Ke({name:"CubemapFromEquirect",uniforms:go(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:_n,blending:kr});s.uniforms.tEquirect.value=t;let o=new Ge(r,s),a=t.minFilter;return t.minFilter===rr&&(t.minFilter=In),new lh(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,r){let s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,r);e.setRenderTarget(s)}},du=new E,Tv=new E,Sv=new it,ir=class{constructor(e=new E(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=du.subVectors(n,t).cross(Tv.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(du),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Sv.getNormalMatrix(e),r=this.coplanarPoint(du).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},cs=new cr,dc=new E,fa=class{constructor(e=new ir,t=new ir,n=new ir,r=new ir,s=new ir,o=new ir){this.planes=[e,t,n,r,s,o]}set(e,t,n,r,s,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=sr){let n=this.planes,r=e.elements,s=r[0],o=r[1],a=r[2],c=r[3],l=r[4],h=r[5],u=r[6],d=r[7],m=r[8],v=r[9],y=r[10],f=r[11],p=r[12],_=r[13],M=r[14],b=r[15];if(n[0].setComponents(c-s,d-l,f-m,b-p).normalize(),n[1].setComponents(c+s,d+l,f+m,b+p).normalize(),n[2].setComponents(c+o,d+h,f+v,b+_).normalize(),n[3].setComponents(c-o,d-h,f-v,b-_).normalize(),n[4].setComponents(c-a,d-u,f-y,b-M).normalize(),t===sr)n[5].setComponents(c+a,d+u,f+y,b+M).normalize();else if(t===Ec)n[5].setComponents(a,u,y,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),cs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),cs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(cs)}intersectsSprite(e){return cs.center.set(0,0,0),cs.radius=.7071067811865476,cs.applyMatrix4(e.matrixWorld),this.intersectsSphere(cs)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(dc.x=r.normal.x>0?e.max.x:e.min.x,dc.y=r.normal.y>0?e.max.y:e.min.y,dc.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(dc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Up(){let i=null,e=!1,t=null,n=null;function r(s,o){t(s,o),n=i.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(r),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function Ev(i){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),a.onUploadCallback();let m;if(l instanceof Float32Array)m=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)m=i.SHORT;else if(l instanceof Uint32Array)m=i.UNSIGNED_INT;else if(l instanceof Int32Array)m=i.INT;else if(l instanceof Int8Array)m=i.BYTE;else if(l instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:m,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((m,v)=>m.start-v.start);let d=0;for(let m=1;m<u.length;m++){let v=u[d],y=u[m];y.start<=v.start+v.count+1?v.count=Math.max(v.count,y.start+y.count-v.start):(++d,u[d]=y)}u.length=d+1;for(let m=0,v=u.length;m<v;m++){let y=u[m];i.bufferSubData(l,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}c.clearUpdateRanges()}c.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:r,remove:s,update:o}}var Dr=class i extends et{constructor(e=1,t=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let s=e/2,o=t/2,a=Math.floor(n),c=Math.floor(r),l=a+1,h=c+1,u=e/a,d=t/c,m=[],v=[],y=[],f=[];for(let p=0;p<h;p++){let _=p*d-o;for(let M=0;M<l;M++){let b=M*u-s;v.push(b,-_,0),y.push(0,0,1),f.push(M/a),f.push(1-p/c)}}for(let p=0;p<c;p++)for(let _=0;_<a;_++){let M=_+l*p,b=_+l*(p+1),A=_+1+l*(p+1),R=_+1+l*p;m.push(M,b,R),m.push(b,A,R)}this.setIndex(m),this.setAttribute("position",new He(v,3)),this.setAttribute("normal",new He(y,3)),this.setAttribute("uv",new He(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},wv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Fv=`#ifdef USE_ALPHAHASH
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
#endif`,Pv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Uv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Nv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Hv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$v=`#ifdef USE_AOMAP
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
#endif`,kv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ov=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Vv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,qv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Cv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Dv=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Bv=`#ifdef USE_IRIDESCENCE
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
#endif`,Xv=`#ifdef USE_BUMPMAP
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
#endif`,Yv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Lv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Gv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,zv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Wv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Jv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,jv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Zv=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Kv=`#define PI 3.141592653589793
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
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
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
} // validated`,Qv=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,ey=`vec3 transformedNormal = objectNormal;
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
#endif`,ty=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ny=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,iy=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ry=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,sy="gl_FragColor = linearToOutputTexel( gl_FragColor );",oy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ay=`#ifdef USE_ENVMAP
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
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,cy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ly=`#ifdef USE_ENVMAP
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
#endif`,uy=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,hy=`#ifdef USE_ENVMAP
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
#endif`,dy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,py=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,my=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gy=`#ifdef USE_GRADIENTMAP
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
}`,vy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,yy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,xy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,by=`uniform bool receiveShadow;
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
#endif`,_y=`#ifdef USE_ENVMAP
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
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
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
#endif`,My=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ry=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Iy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ay=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ty=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,Sy=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
	vec3 f0 = material.specularColor;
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Ey=`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,wy=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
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
#endif`,Fy=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Py=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Uy=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ny=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hy=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$y=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ky=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Oy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Vy=`#if defined( USE_POINTS_UV )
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
#endif`,qy=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Cy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Dy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,By=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yy=`#ifdef USE_MORPHTARGETS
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
#endif`,Ly=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,zy=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Wy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Zy=`#ifdef USE_NORMALMAP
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
#endif`,Ky=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Qy=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,e1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,t1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,n1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,i1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,r1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,s1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,o1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,a1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,c1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,l1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,u1=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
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
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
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
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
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
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,h1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,d1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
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
#endif`,f1=`float getShadowMask() {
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,p1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,m1=`#ifdef USE_SKINNING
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
#endif`,g1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,v1=`#ifdef USE_SKINNING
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
#endif`,y1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,x1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,b1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,_1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,M1=`#ifdef USE_TRANSMISSION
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
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,R1=`#ifdef USE_TRANSMISSION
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
#endif`,I1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,A1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,T1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,S1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,E1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,w1=`uniform sampler2D t2D;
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
}`,F1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,P1=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,U1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,N1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,H1=`#include <common>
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
}`,$1=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,k1=`#define DISTANCE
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
}`,O1=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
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
	gl_FragColor = packDepthToRGBA( dist );
}`,V1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,q1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,C1=`uniform float scale;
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
}`,D1=`uniform vec3 diffuse;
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
}`,B1=`#include <common>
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
}`,X1=`uniform vec3 diffuse;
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
}`,Y1=`#define LAMBERT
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
}`,L1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,G1=`#define MATCAP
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
}`,z1=`#define MATCAP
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
}`,W1=`#define NORMAL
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
}`,J1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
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
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,j1=`#define PHONG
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
}`,Z1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
}`,K1=`#define STANDARD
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
}`,Q1=`#define STANDARD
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
#include <packing>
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,ex=`#define TOON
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
}`,tx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,nx=`uniform float size;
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
}`,ix=`uniform vec3 diffuse;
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
}`,rx=`#include <common>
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
}`,sx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,ox=`uniform float rotation;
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
}`,ax=`uniform vec3 diffuse;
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
}`,st={alphahash_fragment:wv,alphahash_pars_fragment:Fv,alphamap_fragment:Pv,alphamap_pars_fragment:Uv,alphatest_fragment:Nv,alphatest_pars_fragment:Hv,aomap_fragment:$v,aomap_pars_fragment:kv,batching_pars_vertex:Ov,batching_vertex:Vv,begin_vertex:qv,beginnormal_vertex:Cv,bsdfs:Dv,iridescence_fragment:Bv,bumpmap_pars_fragment:Xv,clipping_planes_fragment:Yv,clipping_planes_pars_fragment:Lv,clipping_planes_pars_vertex:Gv,clipping_planes_vertex:zv,color_fragment:Wv,color_pars_fragment:Jv,color_pars_vertex:jv,color_vertex:Zv,common:Kv,cube_uv_reflection_fragment:Qv,defaultnormal_vertex:ey,displacementmap_pars_vertex:ty,displacementmap_vertex:ny,emissivemap_fragment:iy,emissivemap_pars_fragment:ry,colorspace_fragment:sy,colorspace_pars_fragment:oy,envmap_fragment:ay,envmap_common_pars_fragment:cy,envmap_pars_fragment:ly,envmap_pars_vertex:uy,envmap_physical_pars_fragment:_y,envmap_vertex:hy,fog_vertex:dy,fog_pars_vertex:fy,fog_fragment:py,fog_pars_fragment:my,gradientmap_pars_fragment:gy,lightmap_pars_fragment:vy,lights_lambert_fragment:yy,lights_lambert_pars_fragment:xy,lights_pars_begin:by,lights_toon_fragment:My,lights_toon_pars_fragment:Ry,lights_phong_fragment:Iy,lights_phong_pars_fragment:Ay,lights_physical_fragment:Ty,lights_physical_pars_fragment:Sy,lights_fragment_begin:Ey,lights_fragment_maps:wy,lights_fragment_end:Fy,logdepthbuf_fragment:Py,logdepthbuf_pars_fragment:Uy,logdepthbuf_pars_vertex:Ny,logdepthbuf_vertex:Hy,map_fragment:$y,map_pars_fragment:ky,map_particle_fragment:Oy,map_particle_pars_fragment:Vy,metalnessmap_fragment:qy,metalnessmap_pars_fragment:Cy,morphinstance_vertex:Dy,morphcolor_vertex:By,morphnormal_vertex:Xy,morphtarget_pars_vertex:Yy,morphtarget_vertex:Ly,normal_fragment_begin:Gy,normal_fragment_maps:zy,normal_pars_fragment:Wy,normal_pars_vertex:Jy,normal_vertex:jy,normalmap_pars_fragment:Zy,clearcoat_normal_fragment_begin:Ky,clearcoat_normal_fragment_maps:Qy,clearcoat_pars_fragment:e1,iridescence_pars_fragment:t1,opaque_fragment:n1,packing:i1,premultiplied_alpha_fragment:r1,project_vertex:s1,dithering_fragment:o1,dithering_pars_fragment:a1,roughnessmap_fragment:c1,roughnessmap_pars_fragment:l1,shadowmap_pars_fragment:u1,shadowmap_pars_vertex:h1,shadowmap_vertex:d1,shadowmask_pars_fragment:f1,skinbase_vertex:p1,skinning_pars_vertex:m1,skinning_vertex:g1,skinnormal_vertex:v1,specularmap_fragment:y1,specularmap_pars_fragment:x1,tonemapping_fragment:b1,tonemapping_pars_fragment:_1,transmission_fragment:M1,transmission_pars_fragment:R1,uv_pars_fragment:I1,uv_pars_vertex:A1,uv_vertex:T1,worldpos_vertex:S1,background_vert:E1,background_frag:w1,backgroundCube_vert:F1,backgroundCube_frag:P1,cube_vert:U1,cube_frag:N1,depth_vert:H1,depth_frag:$1,distanceRGBA_vert:k1,distanceRGBA_frag:O1,equirect_vert:V1,equirect_frag:q1,linedashed_vert:C1,linedashed_frag:D1,meshbasic_vert:B1,meshbasic_frag:X1,meshlambert_vert:Y1,meshlambert_frag:L1,meshmatcap_vert:G1,meshmatcap_frag:z1,meshnormal_vert:W1,meshnormal_frag:J1,meshphong_vert:j1,meshphong_frag:Z1,meshphysical_vert:K1,meshphysical_frag:Q1,meshtoon_vert:ex,meshtoon_frag:tx,points_vert:nx,points_frag:ix,shadow_vert:rx,shadow_frag:sx,sprite_vert:ox,sprite_frag:ax},Se={common:{diffuse:{value:new ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new it},alphaMap:{value:null},alphaMapTransform:{value:new it},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new it}},envmap:{envMap:{value:null},envMapRotation:{value:new it},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new it}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new it}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new it},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new it},normalScale:{value:new ot(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new it},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new it}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new it}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new it}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ke(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new it},alphaTest:{value:0},uvTransform:{value:new it}},sprite:{diffuse:{value:new ke(16777215)},opacity:{value:1},center:{value:new ot(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new it},alphaMap:{value:null},alphaMapTransform:{value:new it},alphaTest:{value:0}}},ki={basic:{uniforms:Hn([Se.common,Se.specularmap,Se.envmap,Se.aomap,Se.lightmap,Se.fog]),vertexShader:st.meshbasic_vert,fragmentShader:st.meshbasic_frag},lambert:{uniforms:Hn([Se.common,Se.specularmap,Se.envmap,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.fog,Se.lights,{emissive:{value:new ke(0)}}]),vertexShader:st.meshlambert_vert,fragmentShader:st.meshlambert_frag},phong:{uniforms:Hn([Se.common,Se.specularmap,Se.envmap,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.fog,Se.lights,{emissive:{value:new ke(0)},specular:{value:new ke(1118481)},shininess:{value:30}}]),vertexShader:st.meshphong_vert,fragmentShader:st.meshphong_frag},standard:{uniforms:Hn([Se.common,Se.envmap,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.roughnessmap,Se.metalnessmap,Se.fog,Se.lights,{emissive:{value:new ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag},toon:{uniforms:Hn([Se.common,Se.aomap,Se.lightmap,Se.emissivemap,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.gradientmap,Se.fog,Se.lights,{emissive:{value:new ke(0)}}]),vertexShader:st.meshtoon_vert,fragmentShader:st.meshtoon_frag},matcap:{uniforms:Hn([Se.common,Se.bumpmap,Se.normalmap,Se.displacementmap,Se.fog,{matcap:{value:null}}]),vertexShader:st.meshmatcap_vert,fragmentShader:st.meshmatcap_frag},points:{uniforms:Hn([Se.points,Se.fog]),vertexShader:st.points_vert,fragmentShader:st.points_frag},dashed:{uniforms:Hn([Se.common,Se.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:st.linedashed_vert,fragmentShader:st.linedashed_frag},depth:{uniforms:Hn([Se.common,Se.displacementmap]),vertexShader:st.depth_vert,fragmentShader:st.depth_frag},normal:{uniforms:Hn([Se.common,Se.bumpmap,Se.normalmap,Se.displacementmap,{opacity:{value:1}}]),vertexShader:st.meshnormal_vert,fragmentShader:st.meshnormal_frag},sprite:{uniforms:Hn([Se.sprite,Se.fog]),vertexShader:st.sprite_vert,fragmentShader:st.sprite_frag},background:{uniforms:{uvTransform:{value:new it},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:st.background_vert,fragmentShader:st.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new it}},vertexShader:st.backgroundCube_vert,fragmentShader:st.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:st.cube_vert,fragmentShader:st.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:st.equirect_vert,fragmentShader:st.equirect_frag},distanceRGBA:{uniforms:Hn([Se.common,Se.displacementmap,{referencePosition:{value:new E},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:st.distanceRGBA_vert,fragmentShader:st.distanceRGBA_frag},shadow:{uniforms:Hn([Se.lights,Se.fog,{color:{value:new ke(0)},opacity:{value:1}}]),vertexShader:st.shadow_vert,fragmentShader:st.shadow_frag}};ki.physical={uniforms:Hn([ki.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new it},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new it},clearcoatNormalScale:{value:new ot(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new it},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new it},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new it},sheen:{value:0},sheenColor:{value:new ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new it},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new it},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new it},transmissionSamplerSize:{value:new ot},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new it},attenuationDistance:{value:0},attenuationColor:{value:new ke(0)},specularColor:{value:new ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new it},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new it},anisotropyVector:{value:new ot},anisotropyMap:{value:null},anisotropyMapTransform:{value:new it}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag};var fc={r:0,b:0,g:0},ls=new pn,cx=new bt;function lx(i,e,t,n,r,s,o){let a=new ke(0),c=s===!0?0:1,l,h,u=null,d=0,m=null;function v(_){let M=_.isScene===!0?_.background:null;return M&&M.isTexture&&(M=(_.backgroundBlurriness>0?t:e).get(M)),M}function y(_){let M=!1,b=v(_);b===null?p(a,c):b&&b.isColor&&(p(b,1),M=!0);let A=i.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,o):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function f(_,M){let b=v(M);b&&(b.isCubeTexture||b.mapping===Jc)?(h===void 0&&(h=new Ge(new da(1,1,1),new Ke({name:"BackgroundCubeMaterial",uniforms:go(ki.backgroundCube.uniforms),vertexShader:ki.backgroundCube.vertexShader,fragmentShader:ki.backgroundCube.fragmentShader,side:_n,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,R,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),ls.copy(M.backgroundRotation),ls.x*=-1,ls.y*=-1,ls.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(ls.y*=-1,ls.z*=-1),h.material.uniforms.envMap.value=b,h.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(cx.makeRotationFromEuler(ls)),h.material.toneMapped=dt.getTransfer(b.colorSpace)!==St,(u!==b||d!==b.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,u=b,d=b.version,m=i.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new Ge(new Dr(2,2),new Ke({name:"BackgroundMaterial",uniforms:go(ki.background.uniforms),vertexShader:ki.background.vertexShader,fragmentShader:ki.background.fragmentShader,side:qr,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=dt.getTransfer(b.colorSpace)!==St,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||d!==b.version||m!==i.toneMapping)&&(l.material.needsUpdate=!0,u=b,d=b.version,m=i.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function p(_,M){_.getRGB(fc,Pp(i)),n.buffers.color.setClear(fc.r,fc.g,fc.b,M,o)}return{getClearColor:function(){return a},setClearColor:function(_,M=1){a.set(_),c=M,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(_){c=_,p(a,c)},render:y,addToRenderList:f}}function ux(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=d(null),s=r,o=!1;function a(x,S,w,H,O){let k=!1,N=u(H,w,S);s!==N&&(s=N,l(s.object)),k=m(x,H,w,O),k&&v(x,H,w,O),O!==null&&e.update(O,i.ELEMENT_ARRAY_BUFFER),(k||o)&&(o=!1,b(x,S,w,H),O!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(O).buffer))}function c(){return i.createVertexArray()}function l(x){return i.bindVertexArray(x)}function h(x){return i.deleteVertexArray(x)}function u(x,S,w){let H=w.wireframe===!0,O=n[x.id];O===void 0&&(O={},n[x.id]=O);let k=O[S.id];k===void 0&&(k={},O[S.id]=k);let N=k[H];return N===void 0&&(N=d(c()),k[H]=N),N}function d(x){let S=[],w=[],H=[];for(let O=0;O<t;O++)S[O]=0,w[O]=0,H[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:S,enabledAttributes:w,attributeDivisors:H,object:x,attributes:{},index:null}}function m(x,S,w,H){let O=s.attributes,k=S.attributes,N=0,$=w.getAttributes();for(let q in $)if($[q].location>=0){let j=O[q],F=k[q];if(F===void 0&&(q==="instanceMatrix"&&x.instanceMatrix&&(F=x.instanceMatrix),q==="instanceColor"&&x.instanceColor&&(F=x.instanceColor)),j===void 0||j.attribute!==F||F&&j.data!==F.data)return!0;N++}return s.attributesNum!==N||s.index!==H}function v(x,S,w,H){let O={},k=S.attributes,N=0,$=w.getAttributes();for(let q in $)if($[q].location>=0){let j=k[q];j===void 0&&(q==="instanceMatrix"&&x.instanceMatrix&&(j=x.instanceMatrix),q==="instanceColor"&&x.instanceColor&&(j=x.instanceColor));let F={};F.attribute=j,j&&j.data&&(F.data=j.data),O[q]=F,N++}s.attributes=O,s.attributesNum=N,s.index=H}function y(){let x=s.newAttributes;for(let S=0,w=x.length;S<w;S++)x[S]=0}function f(x){p(x,0)}function p(x,S){let w=s.newAttributes,H=s.enabledAttributes,O=s.attributeDivisors;w[x]=1,H[x]===0&&(i.enableVertexAttribArray(x),H[x]=1),O[x]!==S&&(i.vertexAttribDivisor(x,S),O[x]=S)}function _(){let x=s.newAttributes,S=s.enabledAttributes;for(let w=0,H=S.length;w<H;w++)S[w]!==x[w]&&(i.disableVertexAttribArray(w),S[w]=0)}function M(x,S,w,H,O,k,N){N===!0?i.vertexAttribIPointer(x,S,w,O,k):i.vertexAttribPointer(x,S,w,H,O,k)}function b(x,S,w,H){y();let O=H.attributes,k=w.getAttributes(),N=S.defaultAttributeValues;for(let $ in k){let q=k[$];if(q.location>=0){let L=O[$];if(L===void 0&&($==="instanceMatrix"&&x.instanceMatrix&&(L=x.instanceMatrix),$==="instanceColor"&&x.instanceColor&&(L=x.instanceColor)),L!==void 0){let j=L.normalized,F=L.itemSize,ce=e.get(L);if(ce===void 0)continue;let fe=ce.buffer,Z=ce.type,te=ce.bytesPerElement,pe=Z===i.INT||Z===i.UNSIGNED_INT||L.gpuType===qh;if(L.isInterleavedBufferAttribute){let ae=L.data,ye=ae.stride,Re=L.offset;if(ae.isInstancedInterleavedBuffer){for(let me=0;me<q.locationSize;me++)p(q.location+me,ae.meshPerAttribute);x.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let me=0;me<q.locationSize;me++)f(q.location+me);i.bindBuffer(i.ARRAY_BUFFER,fe);for(let me=0;me<q.locationSize;me++)M(q.location+me,F/q.locationSize,Z,j,ye*te,(Re+F/q.locationSize*me)*te,pe)}else{if(L.isInstancedBufferAttribute){for(let ae=0;ae<q.locationSize;ae++)p(q.location+ae,L.meshPerAttribute);x.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=L.meshPerAttribute*L.count)}else for(let ae=0;ae<q.locationSize;ae++)f(q.location+ae);i.bindBuffer(i.ARRAY_BUFFER,fe);for(let ae=0;ae<q.locationSize;ae++)M(q.location+ae,F/q.locationSize,Z,j,F*te,F/q.locationSize*ae*te,pe)}}else if(N!==void 0){let j=N[$];if(j!==void 0)switch(j.length){case 2:i.vertexAttrib2fv(q.location,j);break;case 3:i.vertexAttrib3fv(q.location,j);break;case 4:i.vertexAttrib4fv(q.location,j);break;default:i.vertexAttrib1fv(q.location,j)}}}}_()}function A(){T();for(let x in n){let S=n[x];for(let w in S){let H=S[w];for(let O in H)h(H[O].object),delete H[O];delete S[w]}delete n[x]}}function R(x){if(n[x.id]===void 0)return;let S=n[x.id];for(let w in S){let H=S[w];for(let O in H)h(H[O].object),delete H[O];delete S[w]}delete n[x.id]}function I(x){for(let S in n){let w=n[S];if(w[x.id]===void 0)continue;let H=w[x.id];for(let O in H)h(H[O].object),delete H[O];delete w[x.id]}}function T(){g(),o=!0,s!==r&&(s=r,l(s.object))}function g(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:T,resetDefaultState:g,dispose:A,releaseStatesOfGeometry:R,releaseStatesOfProgram:I,initAttributes:y,enableAttribute:f,disableUnusedAttributes:_}}function hx(i,e,t){let n;function r(l){n=l}function s(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function a(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let m=0;for(let v=0;v<u;v++)m+=h[v];t.update(m,n,1)}function c(l,h,u,d){if(u===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let v=0;v<l.length;v++)o(l[v],h[v],d[v]);else{m.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let v=0;for(let y=0;y<u;y++)v+=h[y]*d[y];t.update(v,n,1)}}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function dx(i,e,t,n){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){let I=e.get("EXT_texture_filter_anisotropic");r=i.getParameter(I.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(I){return!(I!==ri&&n.convert(I)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(I){let T=I===Xr&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(I!==Ri&&n.convert(I)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&I!==Oi&&!T)}function c(I){if(I==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";I="mediump"}return I==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),f=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=v>0,R=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:m,maxVertexTextures:v,maxTextureSize:y,maxCubemapSize:f,maxAttributes:p,maxVertexUniforms:_,maxVaryings:M,maxFragmentUniforms:b,vertexTextures:A,maxSamples:R}}function fx(i){let e=this,t=null,n=0,r=!1,s=!1,o=new ir,a=new it,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let m=u.length!==0||d||n!==0||r;return r=d,n=u.length,m},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,m){let v=u.clippingPlanes,y=u.clipIntersection,f=u.clipShadows,p=i.get(u);if(!r||v===null||v.length===0||s&&!f)s?h(null):l();else{let _=s?0:n,M=_*4,b=p.clippingState||null;c.value=b,b=h(v,d,M,m);for(let A=0;A!==M;++A)b[A]=t[A];p.clippingState=b,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,m,v){let y=u!==null?u.length:0,f=null;if(y!==0){if(f=c.value,v!==!0||f===null){let p=m+y*4,_=d.matrixWorldInverse;a.getNormalMatrix(_),(f===null||f.length<p)&&(f=new Float32Array(p));for(let M=0,b=m;M!==y;++M,b+=4)o.copy(u[M]).applyMatrix4(_,a),o.normal.toArray(f,b),f[b+3]=o.constant}c.value=f,c.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,f}}function px(i){let e=new WeakMap;function t(o,a){return a===Fu?o.mapping=ho:a===Pu&&(o.mapping=fo),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Fu||a===Pu)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new uh(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",r),t(l.texture,o.mapping)}else return null}}return o}function r(o){let a=o.target;a.removeEventListener("dispose",r);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}var vo=class extends Hc{constructor(e=-1,t=1,n=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=n-e,o=n+e,a=r+t,c=r-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,o=s+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},oo=4,kf=[.125,.215,.35,.446,.526,.582],ps=20,fu=new vo,Of=new ke,pu=null,mu=0,gu=0,vu=!1,hs=(1+Math.sqrt(5))/2,io=1/hs,Vf=[new E(-hs,io,0),new E(hs,io,0),new E(-io,0,hs),new E(io,0,hs),new E(0,hs,-io),new E(0,hs,io),new E(-1,1,-1),new E(1,1,-1),new E(-1,1,1),new E(1,1,1)],yo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100){pu=this._renderer.getRenderTarget(),mu=this._renderer.getActiveCubeFace(),gu=this._renderer.getActiveMipmapLevel(),vu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Df(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Cf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(pu,mu,gu),this._renderer.xr.enabled=vu,e.scissorTest=!1,pc(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ho||e.mapping===fo?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),pu=this._renderer.getRenderTarget(),mu=this._renderer.getActiveCubeFace(),gu=this._renderer.getActiveMipmapLevel(),vu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:In,minFilter:In,generateMipmaps:!1,type:Xr,format:ri,colorSpace:_o,depthBuffer:!1},r=qf(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=qf(e,t,n);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=mx(s)),this._blurMaterial=gx(s,e,t)}return r}_compileMaterial(e){let t=new Ge(this._lodPlanes[0],e);this._renderer.compile(t,fu)}_sceneToCubeUV(e,t,n,r){let a=new kn(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Of),h.toneMapping=Vr,h.autoClear=!1;let m=new zn({name:"PMREM.Background",side:_n,depthWrite:!1,depthTest:!1}),v=new Ge(new da,m),y=!1,f=e.background;f?f.isColor&&(m.color.copy(f),e.background=null,y=!0):(m.color.copy(Of),y=!0);for(let p=0;p<6;p++){let _=p%3;_===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):_===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));let M=this._cubeSize;pc(r,_*M,p>2?M:0,M,M),h.setRenderTarget(r),y&&h.render(v,a),h.render(e,a)}v.geometry.dispose(),v.material.dispose(),h.toneMapping=d,h.autoClear=u,e.background=f}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===ho||e.mapping===fo;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Df()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Cf());let s=r?this._cubemapMaterial:this._equirectMaterial,o=new Ge(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=e;let c=this._cubeSize;pc(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,fu)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let s=1;s<r;s++){let o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Vf[(r-s-1)%Vf.length];this._blur(e,s-1,s,o,a)}t.autoClear=n}_blur(e,t,n,r,s){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,r,"latitudinal",s),this._halfBlur(o,e,n,n,r,"longitudinal",s)}_halfBlur(e,t,n,r,s,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Ge(this._lodPlanes[r],l),d=l.uniforms,m=this._sizeLods[n]-1,v=isFinite(s)?Math.PI/(2*m):2*Math.PI/(2*ps-1),y=s/v,f=isFinite(s)?1+Math.floor(h*y):ps;f>ps&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${f} samples when the maximum is set to ${ps}`);let p=[],_=0;for(let I=0;I<ps;++I){let T=I/y,g=Math.exp(-T*T/2);p.push(g),I===0?_+=g:I<f&&(_+=2*g)}for(let I=0;I<p.length;I++)p[I]=p[I]/_;d.envMap.value=e.texture,d.samples.value=f,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:M}=this;d.dTheta.value=v,d.mipInt.value=M-n;let b=this._sizeLods[r],A=3*b*(r>M-oo?r-M+oo:0),R=4*(this._cubeSize-b);pc(t,A,R,3*b,2*b),c.setRenderTarget(t),c.render(u,fu)}};function mx(i){let e=[],t=[],n=[],r=i,s=i-oo+1+kf.length;for(let o=0;o<s;o++){let a=Math.pow(2,r);t.push(a);let c=1/a;o>i-oo?c=kf[o-i+oo-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],m=6,v=6,y=3,f=2,p=1,_=new Float32Array(y*v*m),M=new Float32Array(f*v*m),b=new Float32Array(p*v*m);for(let R=0;R<m;R++){let I=R%3*2/3-1,T=R>2?0:-1,g=[I,T,0,I+2/3,T,0,I+2/3,T+1,0,I,T,0,I+2/3,T+1,0,I,T+1,0];_.set(g,y*v*R),M.set(d,f*v*R);let x=[R,R,R,R,R,R];b.set(x,p*v*R)}let A=new et;A.setAttribute("position",new rt(_,y)),A.setAttribute("uv",new rt(M,f)),A.setAttribute("faceIndex",new rt(b,p)),e.push(A),r>oo&&r--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function qf(i,e,t){let n=new Ii(i,e,t);return n.texture.mapping=Jc,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function pc(i,e,t,n,r){i.viewport.set(e,t,n,r),i.scissor.set(e,t,n,r)}function gx(i,e,t){let n=new Float32Array(ps),r=new E(0,1,0);return new Ke({name:"SphericalGaussianBlur",defines:{n:ps,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Wh(),fragmentShader:`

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
		`,blending:kr,depthTest:!1,depthWrite:!1})}function Cf(){return new Ke({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Wh(),fragmentShader:`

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
		`,blending:kr,depthTest:!1,depthWrite:!1})}function Df(){return new Ke({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Wh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:kr,depthTest:!1,depthWrite:!1})}function Wh(){return`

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
	`}function vx(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Fu||c===Pu,h=c===ho||c===fo;if(l||h){let u=e.get(a),d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new yo(i)),u=l?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let m=a.image;return l&&m&&m.height>0||h&&m&&r(m)?(t===null&&(t=new yo(i)),u=l?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",s),u.texture):null}}}return a}function r(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function s(a){let c=a.target;c.removeEventListener("dispose",s);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function yx(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return e[n]=r,r}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let r=t(n);return r===null&&ia("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function xx(i,e,t,n){let r={},s=new WeakMap;function o(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let v in d.attributes)e.remove(d.attributes[v]);for(let v in d.morphAttributes){let y=d.morphAttributes[v];for(let f=0,p=y.length;f<p;f++)e.remove(y[f])}d.removeEventListener("dispose",o),delete r[d.id];let m=s.get(d);m&&(e.remove(m),s.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(u,d){return r[d.id]===!0||(d.addEventListener("dispose",o),r[d.id]=!0,t.memory.geometries++),d}function c(u){let d=u.attributes;for(let v in d)e.update(d[v],i.ARRAY_BUFFER);let m=u.morphAttributes;for(let v in m){let y=m[v];for(let f=0,p=y.length;f<p;f++)e.update(y[f],i.ARRAY_BUFFER)}}function l(u){let d=[],m=u.index,v=u.attributes.position,y=0;if(m!==null){let _=m.array;y=m.version;for(let M=0,b=_.length;M<b;M+=3){let A=_[M+0],R=_[M+1],I=_[M+2];d.push(A,R,R,I,I,A)}}else if(v!==void 0){let _=v.array;y=v.version;for(let M=0,b=_.length/3-1;M<b;M+=3){let A=M+0,R=M+1,I=M+2;d.push(A,R,R,I,I,A)}}else return;let f=new(wp(d)?Nc:Uc)(d,1);f.version=y;let p=s.get(u);p&&e.remove(p),s.set(u,f)}function h(u){let d=s.get(u);if(d){let m=u.index;m!==null&&d.version<m.version&&l(u)}else l(u);return s.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function bx(i,e,t){let n;function r(d){n=d}let s,o;function a(d){s=d.type,o=d.bytesPerElement}function c(d,m){i.drawElements(n,m,s,d*o),t.update(m,n,1)}function l(d,m,v){v!==0&&(i.drawElementsInstanced(n,m,s,d*o,v),t.update(m,n,v))}function h(d,m,v){if(v===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,m,0,s,d,0,v);let f=0;for(let p=0;p<v;p++)f+=m[p];t.update(f,n,1)}function u(d,m,v,y){if(v===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let p=0;p<d.length;p++)l(d[p]/o,m[p],y[p]);else{f.multiDrawElementsInstancedWEBGL(n,m,0,s,d,0,y,0,v);let p=0;for(let _=0;_<v;_++)p+=m[_]*y[_];t.update(p,n,1)}}this.setMode=r,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function _x(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(s/3);break;case i.LINES:t.lines+=a*(s/2);break;case i.LINE_STRIP:t.lines+=a*(s-1);break;case i.LINE_LOOP:t.lines+=a*s;break;case i.POINTS:t.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:n}}function Mx(i,e,t){let n=new WeakMap,r=new Tt;function s(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let g=function(){I.dispose(),n.delete(a),a.removeEventListener("dispose",g)};d!==void 0&&d.texture.dispose();let m=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,f=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],M=0;m===!0&&(M=1),v===!0&&(M=2),y===!0&&(M=3);let b=a.attributes.position.count*M,A=1;b>e.maxTextureSize&&(A=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let R=new Float32Array(b*A*4*u),I=new Fc(R,b,A,u);I.type=Oi,I.needsUpdate=!0;let T=M*4;for(let x=0;x<u;x++){let S=f[x],w=p[x],H=_[x],O=b*A*4*x;for(let k=0;k<S.count;k++){let N=k*T;m===!0&&(r.fromBufferAttribute(S,k),R[O+N+0]=r.x,R[O+N+1]=r.y,R[O+N+2]=r.z,R[O+N+3]=0),v===!0&&(r.fromBufferAttribute(w,k),R[O+N+4]=r.x,R[O+N+5]=r.y,R[O+N+6]=r.z,R[O+N+7]=0),y===!0&&(r.fromBufferAttribute(H,k),R[O+N+8]=r.x,R[O+N+9]=r.y,R[O+N+10]=r.z,R[O+N+11]=H.itemSize===4?r.w:1)}}d={count:u,texture:I,size:new ot(b,A)},n.set(a,d),a.addEventListener("dispose",g)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let m=0;for(let y=0;y<l.length;y++)m+=l[y];let v=a.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:s}}function Rx(i,e,t,n){let r=new WeakMap;function s(c){let l=n.render.frame,h=c.geometry,u=e.get(c,h);if(r.get(u)!==l&&(e.update(u),r.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),r.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==l&&(d.update(),r.set(d,l))}return u}function o(){r=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:o}}var kc=class extends On{constructor(e,t,n,r,s,o,a,c,l,h=ao){if(h!==ao&&h!==mo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===ao&&(n=vs),n===void 0&&h===mo&&(n=po),super(null,r,s,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:si,this.minFilter=c!==void 0?c:si,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Np=new On,Bf=new kc(1,1),Hp=new Fc,$p=new ch,kp=new $c,Xf=[],Yf=[],Lf=new Float32Array(16),Gf=new Float32Array(9),zf=new Float32Array(4);function Ro(i,e,t){let n=i[0];if(n<=0||n>0)return i;let r=e*t,s=Xf[r];if(s===void 0&&(s=new Float32Array(r),Xf[r]=s),e!==0){n.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(s,a)}return s}function mn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function gn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Zc(i,e){let t=Yf[e];t===void 0&&(t=new Int32Array(e),Yf[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Ix(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Ax(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(mn(t,e))return;i.uniform2fv(this.addr,e),gn(t,e)}}function Tx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(mn(t,e))return;i.uniform3fv(this.addr,e),gn(t,e)}}function Sx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(mn(t,e))return;i.uniform4fv(this.addr,e),gn(t,e)}}function Ex(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(mn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),gn(t,e)}else{if(mn(t,n))return;zf.set(n),i.uniformMatrix2fv(this.addr,!1,zf),gn(t,n)}}function wx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(mn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),gn(t,e)}else{if(mn(t,n))return;Gf.set(n),i.uniformMatrix3fv(this.addr,!1,Gf),gn(t,n)}}function Fx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(mn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),gn(t,e)}else{if(mn(t,n))return;Lf.set(n),i.uniformMatrix4fv(this.addr,!1,Lf),gn(t,n)}}function Px(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Ux(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(mn(t,e))return;i.uniform2iv(this.addr,e),gn(t,e)}}function Nx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(mn(t,e))return;i.uniform3iv(this.addr,e),gn(t,e)}}function Hx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(mn(t,e))return;i.uniform4iv(this.addr,e),gn(t,e)}}function $x(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function kx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(mn(t,e))return;i.uniform2uiv(this.addr,e),gn(t,e)}}function Ox(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(mn(t,e))return;i.uniform3uiv(this.addr,e),gn(t,e)}}function Vx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(mn(t,e))return;i.uniform4uiv(this.addr,e),gn(t,e)}}function qx(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?(Bf.compareFunction=Ep,s=Bf):s=Np,t.setTexture2D(e||s,r)}function Cx(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture3D(e||$p,r)}function Dx(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTextureCube(e||kp,r)}function Bx(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture2DArray(e||Hp,r)}function Xx(i){switch(i){case 5126:return Ix;case 35664:return Ax;case 35665:return Tx;case 35666:return Sx;case 35674:return Ex;case 35675:return wx;case 35676:return Fx;case 5124:case 35670:return Px;case 35667:case 35671:return Ux;case 35668:case 35672:return Nx;case 35669:case 35673:return Hx;case 5125:return $x;case 36294:return kx;case 36295:return Ox;case 36296:return Vx;case 35678:case 36198:case 36298:case 36306:case 35682:return qx;case 35679:case 36299:case 36307:return Cx;case 35680:case 36300:case 36308:case 36293:return Dx;case 36289:case 36303:case 36311:case 36292:return Bx}}function Yx(i,e){i.uniform1fv(this.addr,e)}function Lx(i,e){let t=Ro(e,this.size,2);i.uniform2fv(this.addr,t)}function Gx(i,e){let t=Ro(e,this.size,3);i.uniform3fv(this.addr,t)}function zx(i,e){let t=Ro(e,this.size,4);i.uniform4fv(this.addr,t)}function Wx(i,e){let t=Ro(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Jx(i,e){let t=Ro(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function jx(i,e){let t=Ro(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Zx(i,e){i.uniform1iv(this.addr,e)}function Kx(i,e){i.uniform2iv(this.addr,e)}function Qx(i,e){i.uniform3iv(this.addr,e)}function eb(i,e){i.uniform4iv(this.addr,e)}function tb(i,e){i.uniform1uiv(this.addr,e)}function nb(i,e){i.uniform2uiv(this.addr,e)}function ib(i,e){i.uniform3uiv(this.addr,e)}function rb(i,e){i.uniform4uiv(this.addr,e)}function sb(i,e,t){let n=this.cache,r=e.length,s=Zc(t,r);mn(n,s)||(i.uniform1iv(this.addr,s),gn(n,s));for(let o=0;o!==r;++o)t.setTexture2D(e[o]||Np,s[o])}function ob(i,e,t){let n=this.cache,r=e.length,s=Zc(t,r);mn(n,s)||(i.uniform1iv(this.addr,s),gn(n,s));for(let o=0;o!==r;++o)t.setTexture3D(e[o]||$p,s[o])}function ab(i,e,t){let n=this.cache,r=e.length,s=Zc(t,r);mn(n,s)||(i.uniform1iv(this.addr,s),gn(n,s));for(let o=0;o!==r;++o)t.setTextureCube(e[o]||kp,s[o])}function cb(i,e,t){let n=this.cache,r=e.length,s=Zc(t,r);mn(n,s)||(i.uniform1iv(this.addr,s),gn(n,s));for(let o=0;o!==r;++o)t.setTexture2DArray(e[o]||Hp,s[o])}function lb(i){switch(i){case 5126:return Yx;case 35664:return Lx;case 35665:return Gx;case 35666:return zx;case 35674:return Wx;case 35675:return Jx;case 35676:return jx;case 5124:case 35670:return Zx;case 35667:case 35671:return Kx;case 35668:case 35672:return Qx;case 35669:case 35673:return eb;case 5125:return tb;case 36294:return nb;case 36295:return ib;case 36296:return rb;case 35678:case 36198:case 36298:case 36306:case 35682:return sb;case 35679:case 36299:case 36307:return ob;case 35680:case 36300:case 36308:case 36293:return ab;case 36289:case 36303:case 36311:case 36292:return cb}}var hh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Xx(t.type)}},dh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=lb(t.type)}},fh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(e,t[a.id],n)}}},yu=/(\w+)(\])?(\[|\.)?/g;function Wf(i,e){i.seq.push(e),i.map[e.id]=e}function ub(i,e,t){let n=i.name,r=n.length;for(yu.lastIndex=0;;){let s=yu.exec(n),o=yu.lastIndex,a=s[1],c=s[2]==="]",l=s[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===r){Wf(t,l===void 0?new hh(a,i,e):new dh(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new fh(a),Wf(t,u)),t=u}}}var lo=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let s=e.getActiveUniform(t,r),o=e.getUniformLocation(t,s.name);ub(s,o,this)}}setValue(e,t,n,r){let s=this.map[t];s!==void 0&&s.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let s=0,o=t.length;s!==o;++s){let a=t[s],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,s=e.length;r!==s;++r){let o=e[r];o.id in t&&n.push(o)}return n}};function Jf(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var hb=37297,db=0;function fb(i,e){let t=i.split(`
`),n=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=r;o<s;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var jf=new it;function pb(i){dt._getMatrix(jf,dt.workingColorSpace,i);let e=`mat3( ${jf.elements.map(t=>t.toFixed(4))} )`;switch(dt.getTransfer(i)){case jc:return[e,"LinearTransferOETF"];case St:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Zf(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=i.getShaderInfoLog(e).trim();if(n&&r==="")return"";let s=/ERROR: 0:(\d+)/.exec(r);if(s){let o=parseInt(s[1]);return t.toUpperCase()+`

`+r+`

`+fb(i.getShaderSource(e),o)}else return r}function mb(i,e){let t=pb(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function gb(i,e){let t;switch(e){case Sg:t="Linear";break;case Eg:t="Reinhard";break;case wg:t="Cineon";break;case Vh:t="ACESFilmic";break;case Pg:t="AgX";break;case Ug:t="Neutral";break;case Fg:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var mc=new E;function vb(){dt.getLuminanceCoefficients(mc);let i=mc.x.toFixed(4),e=mc.y.toFixed(4),t=mc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function yb(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ra).join(`
`)}function xb(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function bb(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){let s=i.getActiveAttrib(e,r),o=s.name,a=1;s.type===i.FLOAT_MAT2&&(a=2),s.type===i.FLOAT_MAT3&&(a=3),s.type===i.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function ra(i){return i!==""}function Kf(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Qf(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var _b=/^[ \t]*#include +<([\w\d./]+)>/gm;function ph(i){return i.replace(_b,Rb)}var Mb=new Map;function Rb(i,e){let t=st[e];if(t===void 0){let n=Mb.get(e);if(n!==void 0)t=st[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return ph(t)}var Ib=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ep(i){return i.replace(Ib,Ab)}function Ab(i,e,t,n){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function tp(i){let e=`precision ${i.precision} float;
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
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Tb(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===vp?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===og?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===nr&&(e="SHADOWMAP_TYPE_VSM"),e}function Sb(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ho:case fo:e="ENVMAP_TYPE_CUBE";break;case Jc:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Eb(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case fo:e="ENVMAP_MODE_REFRACTION";break}return e}function wb(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Oh:e="ENVMAP_BLENDING_MULTIPLY";break;case Ag:e="ENVMAP_BLENDING_MIX";break;case Tg:e="ENVMAP_BLENDING_ADD";break}return e}function Fb(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Pb(i,e,t,n){let r=i.getContext(),s=t.defines,o=t.vertexShader,a=t.fragmentShader,c=Tb(t),l=Sb(t),h=Eb(t),u=wb(t),d=Fb(t),m=yb(t),v=xb(s),y=r.createProgram(),f,p,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(ra).join(`
`),f.length>0&&(f+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(ra).join(`
`),p.length>0&&(p+=`
`)):(f=[tp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ra).join(`
`),p=[tp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Vr?"#define TONE_MAPPING":"",t.toneMapping!==Vr?st.tonemapping_pars_fragment:"",t.toneMapping!==Vr?gb("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",st.colorspace_pars_fragment,mb("linearToOutputTexel",t.outputColorSpace),vb(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ra).join(`
`)),o=ph(o),o=Kf(o,t),o=Qf(o,t),a=ph(a),a=Kf(a,t),a=Qf(a,t),o=ep(o),a=ep(a),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,f=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,p=["#define varying in",t.glslVersion===pf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===pf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let M=_+f+o,b=_+p+a,A=Jf(r,r.VERTEX_SHADER,M),R=Jf(r,r.FRAGMENT_SHADER,b);r.attachShader(y,A),r.attachShader(y,R),t.index0AttributeName!==void 0?r.bindAttribLocation(y,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(y,0,"position"),r.linkProgram(y);function I(S){if(i.debug.checkShaderErrors){let w=r.getProgramInfoLog(y).trim(),H=r.getShaderInfoLog(A).trim(),O=r.getShaderInfoLog(R).trim(),k=!0,N=!0;if(r.getProgramParameter(y,r.LINK_STATUS)===!1)if(k=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,y,A,R);else{let $=Zf(r,A,"vertex"),q=Zf(r,R,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(y,r.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+w+`
`+$+`
`+q)}else w!==""?console.warn("THREE.WebGLProgram: Program Info Log:",w):(H===""||O==="")&&(N=!1);N&&(S.diagnostics={runnable:k,programLog:w,vertexShader:{log:H,prefix:f},fragmentShader:{log:O,prefix:p}})}r.deleteShader(A),r.deleteShader(R),T=new lo(r,y),g=bb(r,y)}let T;this.getUniforms=function(){return T===void 0&&I(this),T};let g;this.getAttributes=function(){return g===void 0&&I(this),g};let x=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=r.getProgramParameter(y,hb)),x},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(y),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=db++,this.cacheKey=e,this.usedTimes=1,this.program=y,this.vertexShader=A,this.fragmentShader=R,this}var Ub=0,mh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new gh(e),t.set(e,n)),n}},gh=class{constructor(e){this.id=Ub++,this.code=e,this.usedTimes=0}};function Nb(i,e,t,n,r,s,o){let a=new Pc,c=new mh,l=new Set,h=[],u=r.logarithmicDepthBuffer,d=r.vertexTextures,m=r.precision,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(g){return l.add(g),g===0?"uv":`uv${g}`}function f(g,x,S,w,H){let O=w.fog,k=H.geometry,N=g.isMeshStandardMaterial?w.environment:null,$=(g.isMeshStandardMaterial?t:e).get(g.envMap||N),q=$&&$.mapping===Jc?$.image.height:null,L=v[g.type];g.precision!==null&&(m=r.getMaxPrecision(g.precision),m!==g.precision&&console.warn("THREE.WebGLProgram.getParameters:",g.precision,"not supported, using",m,"instead."));let j=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,F=j!==void 0?j.length:0,ce=0;k.morphAttributes.position!==void 0&&(ce=1),k.morphAttributes.normal!==void 0&&(ce=2),k.morphAttributes.color!==void 0&&(ce=3);let fe,Z,te,pe;if(L){let Ze=ki[L];fe=Ze.vertexShader,Z=Ze.fragmentShader}else fe=g.vertexShader,Z=g.fragmentShader,c.update(g),te=c.getVertexShaderID(g),pe=c.getFragmentShaderID(g);let ae=i.getRenderTarget(),ye=i.state.buffers.depth.getReversed(),Re=H.isInstancedMesh===!0,me=H.isBatchedMesh===!0,qe=!!g.map,Be=!!g.matcap,at=!!$,z=!!g.aoMap,vt=!!g.lightMap,Pe=!!g.bumpMap,xe=!!g.normalMap,he=!!g.displacementMap,Oe=!!g.emissiveMap,ie=!!g.metalnessMap,V=!!g.roughnessMap,U=g.anisotropy>0,B=g.clearcoat>0,ne=g.dispersion>0,se=g.iridescence>0,K=g.sheen>0,we=g.transmission>0,ve=U&&!!g.anisotropyMap,ge=B&&!!g.clearcoatMap,Ce=B&&!!g.clearcoatNormalMap,re=B&&!!g.clearcoatRoughnessMap,Fe=se&&!!g.iridescenceMap,Le=se&&!!g.iridescenceThicknessMap,ze=K&&!!g.sheenColorMap,be=K&&!!g.sheenRoughnessMap,Ve=!!g.specularMap,Ue=!!g.specularColorMap,je=!!g.specularIntensityMap,Y=we&&!!g.transmissionMap,Te=we&&!!g.thicknessMap,ee=!!g.gradientMap,oe=!!g.alphaMap,_e=g.alphaTest>0,Me=!!g.alphaHash,Xe=!!g.extensions,tt=Vr;g.toneMapped&&(ae===null||ae.isXRRenderTarget===!0)&&(tt=i.toneMapping);let Et={shaderID:L,shaderType:g.type,shaderName:g.name,vertexShader:fe,fragmentShader:Z,defines:g.defines,customVertexShaderID:te,customFragmentShaderID:pe,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:m,batching:me,batchingColor:me&&H._colorsTexture!==null,instancing:Re,instancingColor:Re&&H.instanceColor!==null,instancingMorph:Re&&H.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ae===null?i.outputColorSpace:ae.isXRRenderTarget===!0?ae.texture.colorSpace:_o,alphaToCoverage:!!g.alphaToCoverage,map:qe,matcap:Be,envMap:at,envMapMode:at&&$.mapping,envMapCubeUVHeight:q,aoMap:z,lightMap:vt,bumpMap:Pe,normalMap:xe,displacementMap:d&&he,emissiveMap:Oe,normalMapObjectSpace:xe&&g.normalMapType===kg,normalMapTangentSpace:xe&&g.normalMapType===Gh,metalnessMap:ie,roughnessMap:V,anisotropy:U,anisotropyMap:ve,clearcoat:B,clearcoatMap:ge,clearcoatNormalMap:Ce,clearcoatRoughnessMap:re,dispersion:ne,iridescence:se,iridescenceMap:Fe,iridescenceThicknessMap:Le,sheen:K,sheenColorMap:ze,sheenRoughnessMap:be,specularMap:Ve,specularColorMap:Ue,specularIntensityMap:je,transmission:we,transmissionMap:Y,thicknessMap:Te,gradientMap:ee,opaque:g.transparent===!1&&g.blending===Or&&g.alphaToCoverage===!1,alphaMap:oe,alphaTest:_e,alphaHash:Me,combine:g.combine,mapUv:qe&&y(g.map.channel),aoMapUv:z&&y(g.aoMap.channel),lightMapUv:vt&&y(g.lightMap.channel),bumpMapUv:Pe&&y(g.bumpMap.channel),normalMapUv:xe&&y(g.normalMap.channel),displacementMapUv:he&&y(g.displacementMap.channel),emissiveMapUv:Oe&&y(g.emissiveMap.channel),metalnessMapUv:ie&&y(g.metalnessMap.channel),roughnessMapUv:V&&y(g.roughnessMap.channel),anisotropyMapUv:ve&&y(g.anisotropyMap.channel),clearcoatMapUv:ge&&y(g.clearcoatMap.channel),clearcoatNormalMapUv:Ce&&y(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:re&&y(g.clearcoatRoughnessMap.channel),iridescenceMapUv:Fe&&y(g.iridescenceMap.channel),iridescenceThicknessMapUv:Le&&y(g.iridescenceThicknessMap.channel),sheenColorMapUv:ze&&y(g.sheenColorMap.channel),sheenRoughnessMapUv:be&&y(g.sheenRoughnessMap.channel),specularMapUv:Ve&&y(g.specularMap.channel),specularColorMapUv:Ue&&y(g.specularColorMap.channel),specularIntensityMapUv:je&&y(g.specularIntensityMap.channel),transmissionMapUv:Y&&y(g.transmissionMap.channel),thicknessMapUv:Te&&y(g.thicknessMap.channel),alphaMapUv:oe&&y(g.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(xe||U),vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!k.attributes.uv&&(qe||oe),fog:!!O,useFog:g.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:g.flatShading===!0,sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:ye,skinning:H.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:F,morphTextureStride:ce,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:g.dithering,shadowMapEnabled:i.shadowMap.enabled&&S.length>0,shadowMapType:i.shadowMap.type,toneMapping:tt,decodeVideoTexture:qe&&g.map.isVideoTexture===!0&&dt.getTransfer(g.map.colorSpace)===St,decodeVideoTextureEmissive:Oe&&g.emissiveMap.isVideoTexture===!0&&dt.getTransfer(g.emissiveMap.colorSpace)===St,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===At,flipSided:g.side===_n,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Xe&&g.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xe&&g.extensions.multiDraw===!0||me)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Et.vertexUv1s=l.has(1),Et.vertexUv2s=l.has(2),Et.vertexUv3s=l.has(3),l.clear(),Et}function p(g){let x=[];if(g.shaderID?x.push(g.shaderID):(x.push(g.customVertexShaderID),x.push(g.customFragmentShaderID)),g.defines!==void 0)for(let S in g.defines)x.push(S),x.push(g.defines[S]);return g.isRawShaderMaterial===!1&&(_(x,g),M(x,g),x.push(i.outputColorSpace)),x.push(g.customProgramCacheKey),x.join()}function _(g,x){g.push(x.precision),g.push(x.outputColorSpace),g.push(x.envMapMode),g.push(x.envMapCubeUVHeight),g.push(x.mapUv),g.push(x.alphaMapUv),g.push(x.lightMapUv),g.push(x.aoMapUv),g.push(x.bumpMapUv),g.push(x.normalMapUv),g.push(x.displacementMapUv),g.push(x.emissiveMapUv),g.push(x.metalnessMapUv),g.push(x.roughnessMapUv),g.push(x.anisotropyMapUv),g.push(x.clearcoatMapUv),g.push(x.clearcoatNormalMapUv),g.push(x.clearcoatRoughnessMapUv),g.push(x.iridescenceMapUv),g.push(x.iridescenceThicknessMapUv),g.push(x.sheenColorMapUv),g.push(x.sheenRoughnessMapUv),g.push(x.specularMapUv),g.push(x.specularColorMapUv),g.push(x.specularIntensityMapUv),g.push(x.transmissionMapUv),g.push(x.thicknessMapUv),g.push(x.combine),g.push(x.fogExp2),g.push(x.sizeAttenuation),g.push(x.morphTargetsCount),g.push(x.morphAttributeCount),g.push(x.numDirLights),g.push(x.numPointLights),g.push(x.numSpotLights),g.push(x.numSpotLightMaps),g.push(x.numHemiLights),g.push(x.numRectAreaLights),g.push(x.numDirLightShadows),g.push(x.numPointLightShadows),g.push(x.numSpotLightShadows),g.push(x.numSpotLightShadowsWithMaps),g.push(x.numLightProbes),g.push(x.shadowMapType),g.push(x.toneMapping),g.push(x.numClippingPlanes),g.push(x.numClipIntersection),g.push(x.depthPacking)}function M(g,x){a.disableAll(),x.supportsVertexTextures&&a.enable(0),x.instancing&&a.enable(1),x.instancingColor&&a.enable(2),x.instancingMorph&&a.enable(3),x.matcap&&a.enable(4),x.envMap&&a.enable(5),x.normalMapObjectSpace&&a.enable(6),x.normalMapTangentSpace&&a.enable(7),x.clearcoat&&a.enable(8),x.iridescence&&a.enable(9),x.alphaTest&&a.enable(10),x.vertexColors&&a.enable(11),x.vertexAlphas&&a.enable(12),x.vertexUv1s&&a.enable(13),x.vertexUv2s&&a.enable(14),x.vertexUv3s&&a.enable(15),x.vertexTangents&&a.enable(16),x.anisotropy&&a.enable(17),x.alphaHash&&a.enable(18),x.batching&&a.enable(19),x.dispersion&&a.enable(20),x.batchingColor&&a.enable(21),g.push(a.mask),a.disableAll(),x.fog&&a.enable(0),x.useFog&&a.enable(1),x.flatShading&&a.enable(2),x.logarithmicDepthBuffer&&a.enable(3),x.reverseDepthBuffer&&a.enable(4),x.skinning&&a.enable(5),x.morphTargets&&a.enable(6),x.morphNormals&&a.enable(7),x.morphColors&&a.enable(8),x.premultipliedAlpha&&a.enable(9),x.shadowMapEnabled&&a.enable(10),x.doubleSided&&a.enable(11),x.flipSided&&a.enable(12),x.useDepthPacking&&a.enable(13),x.dithering&&a.enable(14),x.transmission&&a.enable(15),x.sheen&&a.enable(16),x.opaque&&a.enable(17),x.pointsUvs&&a.enable(18),x.decodeVideoTexture&&a.enable(19),x.decodeVideoTextureEmissive&&a.enable(20),x.alphaToCoverage&&a.enable(21),g.push(a.mask)}function b(g){let x=v[g.type],S;if(x){let w=ki[x];S=Rv.clone(w.uniforms)}else S=g.uniforms;return S}function A(g,x){let S;for(let w=0,H=h.length;w<H;w++){let O=h[w];if(O.cacheKey===x){S=O,++S.usedTimes;break}}return S===void 0&&(S=new Pb(i,x,g,s),h.push(S)),S}function R(g){if(--g.usedTimes===0){let x=h.indexOf(g);h[x]=h[h.length-1],h.pop(),g.destroy()}}function I(g){c.remove(g)}function T(){c.dispose()}return{getParameters:f,getProgramCacheKey:p,getUniforms:b,acquireProgram:A,releaseProgram:R,releaseShaderCache:I,programs:h,dispose:T}}function Hb(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function r(o,a,c){i.get(o)[a]=c}function s(){i=new WeakMap}return{has:e,get:t,remove:n,update:r,dispose:s}}function $b(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function np(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function ip(){let i=[],e=0,t=[],n=[],r=[];function s(){e=0,t.length=0,n.length=0,r.length=0}function o(u,d,m,v,y,f){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:m,groupOrder:v,renderOrder:u.renderOrder,z:y,group:f},i[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=m,p.groupOrder=v,p.renderOrder=u.renderOrder,p.z=y,p.group=f),e++,p}function a(u,d,m,v,y,f){let p=o(u,d,m,v,y,f);m.transmission>0?n.push(p):m.transparent===!0?r.push(p):t.push(p)}function c(u,d,m,v,y,f){let p=o(u,d,m,v,y,f);m.transmission>0?n.unshift(p):m.transparent===!0?r.unshift(p):t.unshift(p)}function l(u,d){t.length>1&&t.sort(u||$b),n.length>1&&n.sort(d||np),r.length>1&&r.sort(d||np)}function h(){for(let u=e,d=i.length;u<d;u++){let m=i[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:r,init:s,push:a,unshift:c,finish:h,sort:l}}function kb(){let i=new WeakMap;function e(n,r){let s=i.get(n),o;return s===void 0?(o=new ip,i.set(n,[o])):r>=s.length?(o=new ip,s.push(o)):o=s[r],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Ob(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new E,color:new ke};break;case"SpotLight":t={position:new E,direction:new E,color:new ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new E,color:new ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new E,skyColor:new ke,groundColor:new ke};break;case"RectAreaLight":t={color:new ke,position:new E,halfWidth:new E,halfHeight:new E};break}return i[e.id]=t,t}}}function Vb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var qb=0;function Cb(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Db(i){let e=new Ob,t=Vb(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new E);let r=new E,s=new bt,o=new bt;function a(l){let h=0,u=0,d=0;for(let g=0;g<9;g++)n.probe[g].set(0,0,0);let m=0,v=0,y=0,f=0,p=0,_=0,M=0,b=0,A=0,R=0,I=0;l.sort(Cb);for(let g=0,x=l.length;g<x;g++){let S=l[g],w=S.color,H=S.intensity,O=S.distance,k=S.shadow&&S.shadow.map?S.shadow.map.texture:null;if(S.isAmbientLight)h+=w.r*H,u+=w.g*H,d+=w.b*H;else if(S.isLightProbe){for(let N=0;N<9;N++)n.probe[N].addScaledVector(S.sh.coefficients[N],H);I++}else if(S.isDirectionalLight){let N=e.get(S);if(N.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let $=S.shadow,q=t.get(S);q.shadowIntensity=$.intensity,q.shadowBias=$.bias,q.shadowNormalBias=$.normalBias,q.shadowRadius=$.radius,q.shadowMapSize=$.mapSize,n.directionalShadow[m]=q,n.directionalShadowMap[m]=k,n.directionalShadowMatrix[m]=S.shadow.matrix,_++}n.directional[m]=N,m++}else if(S.isSpotLight){let N=e.get(S);N.position.setFromMatrixPosition(S.matrixWorld),N.color.copy(w).multiplyScalar(H),N.distance=O,N.coneCos=Math.cos(S.angle),N.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),N.decay=S.decay,n.spot[y]=N;let $=S.shadow;if(S.map&&(n.spotLightMap[A]=S.map,A++,$.updateMatrices(S),S.castShadow&&R++),n.spotLightMatrix[y]=$.matrix,S.castShadow){let q=t.get(S);q.shadowIntensity=$.intensity,q.shadowBias=$.bias,q.shadowNormalBias=$.normalBias,q.shadowRadius=$.radius,q.shadowMapSize=$.mapSize,n.spotShadow[y]=q,n.spotShadowMap[y]=k,b++}y++}else if(S.isRectAreaLight){let N=e.get(S);N.color.copy(w).multiplyScalar(H),N.halfWidth.set(S.width*.5,0,0),N.halfHeight.set(0,S.height*.5,0),n.rectArea[f]=N,f++}else if(S.isPointLight){let N=e.get(S);if(N.color.copy(S.color).multiplyScalar(S.intensity),N.distance=S.distance,N.decay=S.decay,S.castShadow){let $=S.shadow,q=t.get(S);q.shadowIntensity=$.intensity,q.shadowBias=$.bias,q.shadowNormalBias=$.normalBias,q.shadowRadius=$.radius,q.shadowMapSize=$.mapSize,q.shadowCameraNear=$.camera.near,q.shadowCameraFar=$.camera.far,n.pointShadow[v]=q,n.pointShadowMap[v]=k,n.pointShadowMatrix[v]=S.shadow.matrix,M++}n.point[v]=N,v++}else if(S.isHemisphereLight){let N=e.get(S);N.skyColor.copy(S.color).multiplyScalar(H),N.groundColor.copy(S.groundColor).multiplyScalar(H),n.hemi[p]=N,p++}}f>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Se.LTC_FLOAT_1,n.rectAreaLTC2=Se.LTC_FLOAT_2):(n.rectAreaLTC1=Se.LTC_HALF_1,n.rectAreaLTC2=Se.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let T=n.hash;(T.directionalLength!==m||T.pointLength!==v||T.spotLength!==y||T.rectAreaLength!==f||T.hemiLength!==p||T.numDirectionalShadows!==_||T.numPointShadows!==M||T.numSpotShadows!==b||T.numSpotMaps!==A||T.numLightProbes!==I)&&(n.directional.length=m,n.spot.length=y,n.rectArea.length=f,n.point.length=v,n.hemi.length=p,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=b,n.spotShadowMap.length=b,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=b+A-R,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=R,n.numLightProbes=I,T.directionalLength=m,T.pointLength=v,T.spotLength=y,T.rectAreaLength=f,T.hemiLength=p,T.numDirectionalShadows=_,T.numPointShadows=M,T.numSpotShadows=b,T.numSpotMaps=A,T.numLightProbes=I,n.version=qb++)}function c(l,h){let u=0,d=0,m=0,v=0,y=0,f=h.matrixWorldInverse;for(let p=0,_=l.length;p<_;p++){let M=l[p];if(M.isDirectionalLight){let b=n.directional[u];b.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(r),b.direction.transformDirection(f),u++}else if(M.isSpotLight){let b=n.spot[m];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(f),b.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(r),b.direction.transformDirection(f),m++}else if(M.isRectAreaLight){let b=n.rectArea[v];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(f),o.identity(),s.copy(M.matrixWorld),s.premultiply(f),o.extractRotation(s),b.halfWidth.set(M.width*.5,0,0),b.halfHeight.set(0,M.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),v++}else if(M.isPointLight){let b=n.point[d];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(f),d++}else if(M.isHemisphereLight){let b=n.hemi[y];b.direction.setFromMatrixPosition(M.matrixWorld),b.direction.transformDirection(f),y++}}}return{setup:a,setupView:c,state:n}}function rp(i){let e=new Db(i),t=[],n=[];function r(h){l.camera=h,t.length=0,n.length=0}function s(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:l,setupLights:a,setupLightsView:c,pushLight:s,pushShadow:o}}function Bb(i){let e=new WeakMap;function t(r,s=0){let o=e.get(r),a;return o===void 0?(a=new rp(i),e.set(r,[a])):s>=o.length?(a=new rp(i),o.push(a)):a=o[s],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var vh=class extends Vi{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Hg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},yh=class extends Vi{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Xb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Yb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Lb(i,e,t){let n=new fa,r=new ot,s=new ot,o=new Tt,a=new vh({depthPacking:$g}),c=new yh,l={},h=t.maxTextureSize,u={[qr]:_n,[_n]:qr,[At]:At},d=new Ke({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ot},radius:{value:4}},vertexShader:Xb,fragmentShader:Yb}),m=d.clone();m.defines.HORIZONTAL_PASS=1;let v=new et;v.setAttribute("position",new rt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Ge(v,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vp;let p=this.type;this.render=function(R,I,T){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||R.length===0)return;let g=i.getRenderTarget(),x=i.getActiveCubeFace(),S=i.getActiveMipmapLevel(),w=i.state;w.setBlending(kr),w.buffers.color.setClear(1,1,1,1),w.buffers.depth.setTest(!0),w.setScissorTest(!1);let H=p!==nr&&this.type===nr,O=p===nr&&this.type!==nr;for(let k=0,N=R.length;k<N;k++){let $=R[k],q=$.shadow;if(q===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;r.copy(q.mapSize);let L=q.getFrameExtents();if(r.multiply(L),s.copy(q.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/L.x),r.x=s.x*L.x,q.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/L.y),r.y=s.y*L.y,q.mapSize.y=s.y)),q.map===null||H===!0||O===!0){let F=this.type!==nr?{minFilter:si,magFilter:si}:{};q.map!==null&&q.map.dispose(),q.map=new Ii(r.x,r.y,F),q.map.texture.name=$.name+".shadowMap",q.camera.updateProjectionMatrix()}i.setRenderTarget(q.map),i.clear();let j=q.getViewportCount();for(let F=0;F<j;F++){let ce=q.getViewport(F);o.set(s.x*ce.x,s.y*ce.y,s.x*ce.z,s.y*ce.w),w.viewport(o),q.updateMatrices($,F),n=q.getFrustum(),b(I,T,q.camera,$,this.type)}q.isPointLightShadow!==!0&&this.type===nr&&_(q,T),q.needsUpdate=!1}p=this.type,f.needsUpdate=!1,i.setRenderTarget(g,x,S)};function _(R,I){let T=e.update(y);d.defines.VSM_SAMPLES!==R.blurSamples&&(d.defines.VSM_SAMPLES=R.blurSamples,m.defines.VSM_SAMPLES=R.blurSamples,d.needsUpdate=!0,m.needsUpdate=!0),R.mapPass===null&&(R.mapPass=new Ii(r.x,r.y)),d.uniforms.shadow_pass.value=R.map.texture,d.uniforms.resolution.value=R.mapSize,d.uniforms.radius.value=R.radius,i.setRenderTarget(R.mapPass),i.clear(),i.renderBufferDirect(I,null,T,d,y,null),m.uniforms.shadow_pass.value=R.mapPass.texture,m.uniforms.resolution.value=R.mapSize,m.uniforms.radius.value=R.radius,i.setRenderTarget(R.map),i.clear(),i.renderBufferDirect(I,null,T,m,y,null)}function M(R,I,T,g){let x=null,S=T.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(S!==void 0)x=S;else if(x=T.isPointLight===!0?c:a,i.localClippingEnabled&&I.clipShadows===!0&&Array.isArray(I.clippingPlanes)&&I.clippingPlanes.length!==0||I.displacementMap&&I.displacementScale!==0||I.alphaMap&&I.alphaTest>0||I.map&&I.alphaTest>0){let w=x.uuid,H=I.uuid,O=l[w];O===void 0&&(O={},l[w]=O);let k=O[H];k===void 0&&(k=x.clone(),O[H]=k,I.addEventListener("dispose",A)),x=k}if(x.visible=I.visible,x.wireframe=I.wireframe,g===nr?x.side=I.shadowSide!==null?I.shadowSide:I.side:x.side=I.shadowSide!==null?I.shadowSide:u[I.side],x.alphaMap=I.alphaMap,x.alphaTest=I.alphaTest,x.map=I.map,x.clipShadows=I.clipShadows,x.clippingPlanes=I.clippingPlanes,x.clipIntersection=I.clipIntersection,x.displacementMap=I.displacementMap,x.displacementScale=I.displacementScale,x.displacementBias=I.displacementBias,x.wireframeLinewidth=I.wireframeLinewidth,x.linewidth=I.linewidth,T.isPointLight===!0&&x.isMeshDistanceMaterial===!0){let w=i.properties.get(x);w.light=T}return x}function b(R,I,T,g,x){if(R.visible===!1)return;if(R.layers.test(I.layers)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&x===nr)&&(!R.frustumCulled||n.intersectsObject(R))){R.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,R.matrixWorld);let H=e.update(R),O=R.material;if(Array.isArray(O)){let k=H.groups;for(let N=0,$=k.length;N<$;N++){let q=k[N],L=O[q.materialIndex];if(L&&L.visible){let j=M(R,L,g,x);R.onBeforeShadow(i,R,I,T,H,j,q),i.renderBufferDirect(T,null,H,j,R,q),R.onAfterShadow(i,R,I,T,H,j,q)}}}else if(O.visible){let k=M(R,O,g,x);R.onBeforeShadow(i,R,I,T,H,k,null),i.renderBufferDirect(T,null,H,k,R,null),R.onAfterShadow(i,R,I,T,H,k,null)}}let w=R.children;for(let H=0,O=w.length;H<O;H++)b(w[H],I,T,g,x)}function A(R){R.target.removeEventListener("dispose",A);for(let T in l){let g=l[T],x=R.target.uuid;x in g&&(g[x].dispose(),delete g[x])}}}var Gb={[Ru]:Iu,[Au]:Eu,[Tu]:wu,[uo]:Su,[Iu]:Ru,[Eu]:Au,[wu]:Tu,[Su]:uo};function zb(i,e){function t(){let Y=!1,Te=new Tt,ee=null,oe=new Tt(0,0,0,0);return{setMask:function(_e){ee!==_e&&!Y&&(i.colorMask(_e,_e,_e,_e),ee=_e)},setLocked:function(_e){Y=_e},setClear:function(_e,Me,Xe,tt,Et){Et===!0&&(_e*=tt,Me*=tt,Xe*=tt),Te.set(_e,Me,Xe,tt),oe.equals(Te)===!1&&(i.clearColor(_e,Me,Xe,tt),oe.copy(Te))},reset:function(){Y=!1,ee=null,oe.set(-1,0,0,0)}}}function n(){let Y=!1,Te=!1,ee=null,oe=null,_e=null;return{setReversed:function(Me){if(Te!==Me){let Xe=e.get("EXT_clip_control");Te?Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.ZERO_TO_ONE_EXT):Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.NEGATIVE_ONE_TO_ONE_EXT);let tt=_e;_e=null,this.setClear(tt)}Te=Me},getReversed:function(){return Te},setTest:function(Me){Me?ae(i.DEPTH_TEST):ye(i.DEPTH_TEST)},setMask:function(Me){ee!==Me&&!Y&&(i.depthMask(Me),ee=Me)},setFunc:function(Me){if(Te&&(Me=Gb[Me]),oe!==Me){switch(Me){case Ru:i.depthFunc(i.NEVER);break;case Iu:i.depthFunc(i.ALWAYS);break;case Au:i.depthFunc(i.LESS);break;case uo:i.depthFunc(i.LEQUAL);break;case Tu:i.depthFunc(i.EQUAL);break;case Su:i.depthFunc(i.GEQUAL);break;case Eu:i.depthFunc(i.GREATER);break;case wu:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}oe=Me}},setLocked:function(Me){Y=Me},setClear:function(Me){_e!==Me&&(Te&&(Me=1-Me),i.clearDepth(Me),_e=Me)},reset:function(){Y=!1,ee=null,oe=null,_e=null,Te=!1}}}function r(){let Y=!1,Te=null,ee=null,oe=null,_e=null,Me=null,Xe=null,tt=null,Et=null;return{setTest:function(Ze){Y||(Ze?ae(i.STENCIL_TEST):ye(i.STENCIL_TEST))},setMask:function(Ze){Te!==Ze&&!Y&&(i.stencilMask(Ze),Te=Ze)},setFunc:function(Ze,Ht,an){(ee!==Ze||oe!==Ht||_e!==an)&&(i.stencilFunc(Ze,Ht,an),ee=Ze,oe=Ht,_e=an)},setOp:function(Ze,Ht,an){(Me!==Ze||Xe!==Ht||tt!==an)&&(i.stencilOp(Ze,Ht,an),Me=Ze,Xe=Ht,tt=an)},setLocked:function(Ze){Y=Ze},setClear:function(Ze){Et!==Ze&&(i.clearStencil(Ze),Et=Ze)},reset:function(){Y=!1,Te=null,ee=null,oe=null,_e=null,Me=null,Xe=null,tt=null,Et=null}}}let s=new t,o=new n,a=new r,c=new WeakMap,l=new WeakMap,h={},u={},d=new WeakMap,m=[],v=null,y=!1,f=null,p=null,_=null,M=null,b=null,A=null,R=null,I=new ke(0,0,0),T=0,g=!1,x=null,S=null,w=null,H=null,O=null,k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,$=0,q=i.getParameter(i.VERSION);q.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(q)[1]),N=$>=1):q.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),N=$>=2);let L=null,j={},F=i.getParameter(i.SCISSOR_BOX),ce=i.getParameter(i.VIEWPORT),fe=new Tt().fromArray(F),Z=new Tt().fromArray(ce);function te(Y,Te,ee,oe){let _e=new Uint8Array(4),Me=i.createTexture();i.bindTexture(Y,Me),i.texParameteri(Y,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(Y,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Xe=0;Xe<ee;Xe++)Y===i.TEXTURE_3D||Y===i.TEXTURE_2D_ARRAY?i.texImage3D(Te,0,i.RGBA,1,1,oe,0,i.RGBA,i.UNSIGNED_BYTE,_e):i.texImage2D(Te+Xe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,_e);return Me}let pe={};pe[i.TEXTURE_2D]=te(i.TEXTURE_2D,i.TEXTURE_2D,1),pe[i.TEXTURE_CUBE_MAP]=te(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),pe[i.TEXTURE_2D_ARRAY]=te(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),pe[i.TEXTURE_3D]=te(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ae(i.DEPTH_TEST),o.setFunc(uo),Pe(!1),xe(of),ae(i.CULL_FACE),z(kr);function ae(Y){h[Y]!==!0&&(i.enable(Y),h[Y]=!0)}function ye(Y){h[Y]!==!1&&(i.disable(Y),h[Y]=!1)}function Re(Y,Te){return u[Y]!==Te?(i.bindFramebuffer(Y,Te),u[Y]=Te,Y===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Te),Y===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Te),!0):!1}function me(Y,Te){let ee=m,oe=!1;if(Y){ee=d.get(Te),ee===void 0&&(ee=[],d.set(Te,ee));let _e=Y.textures;if(ee.length!==_e.length||ee[0]!==i.COLOR_ATTACHMENT0){for(let Me=0,Xe=_e.length;Me<Xe;Me++)ee[Me]=i.COLOR_ATTACHMENT0+Me;ee.length=_e.length,oe=!0}}else ee[0]!==i.BACK&&(ee[0]=i.BACK,oe=!0);oe&&i.drawBuffers(ee)}function qe(Y){return v!==Y?(i.useProgram(Y),v=Y,!0):!1}let Be={[ds]:i.FUNC_ADD,[cg]:i.FUNC_SUBTRACT,[lg]:i.FUNC_REVERSE_SUBTRACT};Be[ug]=i.MIN,Be[hg]=i.MAX;let at={[dg]:i.ZERO,[fg]:i.ONE,[pg]:i.SRC_COLOR,[_u]:i.SRC_ALPHA,[bg]:i.SRC_ALPHA_SATURATE,[yg]:i.DST_COLOR,[gg]:i.DST_ALPHA,[mg]:i.ONE_MINUS_SRC_COLOR,[Mu]:i.ONE_MINUS_SRC_ALPHA,[xg]:i.ONE_MINUS_DST_COLOR,[vg]:i.ONE_MINUS_DST_ALPHA,[_g]:i.CONSTANT_COLOR,[Mg]:i.ONE_MINUS_CONSTANT_COLOR,[Rg]:i.CONSTANT_ALPHA,[Ig]:i.ONE_MINUS_CONSTANT_ALPHA};function z(Y,Te,ee,oe,_e,Me,Xe,tt,Et,Ze){if(Y===kr){y===!0&&(ye(i.BLEND),y=!1);return}if(y===!1&&(ae(i.BLEND),y=!0),Y!==ag){if(Y!==f||Ze!==g){if((p!==ds||b!==ds)&&(i.blendEquation(i.FUNC_ADD),p=ds,b=ds),Ze)switch(Y){case Or:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Vt:i.blendFunc(i.ONE,i.ONE);break;case af:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case cf:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",Y);break}else switch(Y){case Or:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Vt:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case af:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case cf:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",Y);break}_=null,M=null,A=null,R=null,I.set(0,0,0),T=0,f=Y,g=Ze}return}_e=_e||Te,Me=Me||ee,Xe=Xe||oe,(Te!==p||_e!==b)&&(i.blendEquationSeparate(Be[Te],Be[_e]),p=Te,b=_e),(ee!==_||oe!==M||Me!==A||Xe!==R)&&(i.blendFuncSeparate(at[ee],at[oe],at[Me],at[Xe]),_=ee,M=oe,A=Me,R=Xe),(tt.equals(I)===!1||Et!==T)&&(i.blendColor(tt.r,tt.g,tt.b,Et),I.copy(tt),T=Et),f=Y,g=!1}function vt(Y,Te){Y.side===At?ye(i.CULL_FACE):ae(i.CULL_FACE);let ee=Y.side===_n;Te&&(ee=!ee),Pe(ee),Y.blending===Or&&Y.transparent===!1?z(kr):z(Y.blending,Y.blendEquation,Y.blendSrc,Y.blendDst,Y.blendEquationAlpha,Y.blendSrcAlpha,Y.blendDstAlpha,Y.blendColor,Y.blendAlpha,Y.premultipliedAlpha),o.setFunc(Y.depthFunc),o.setTest(Y.depthTest),o.setMask(Y.depthWrite),s.setMask(Y.colorWrite);let oe=Y.stencilWrite;a.setTest(oe),oe&&(a.setMask(Y.stencilWriteMask),a.setFunc(Y.stencilFunc,Y.stencilRef,Y.stencilFuncMask),a.setOp(Y.stencilFail,Y.stencilZFail,Y.stencilZPass)),Oe(Y.polygonOffset,Y.polygonOffsetFactor,Y.polygonOffsetUnits),Y.alphaToCoverage===!0?ae(i.SAMPLE_ALPHA_TO_COVERAGE):ye(i.SAMPLE_ALPHA_TO_COVERAGE)}function Pe(Y){x!==Y&&(Y?i.frontFace(i.CW):i.frontFace(i.CCW),x=Y)}function xe(Y){Y!==rg?(ae(i.CULL_FACE),Y!==S&&(Y===of?i.cullFace(i.BACK):Y===sg?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ye(i.CULL_FACE),S=Y}function he(Y){Y!==w&&(N&&i.lineWidth(Y),w=Y)}function Oe(Y,Te,ee){Y?(ae(i.POLYGON_OFFSET_FILL),(H!==Te||O!==ee)&&(i.polygonOffset(Te,ee),H=Te,O=ee)):ye(i.POLYGON_OFFSET_FILL)}function ie(Y){Y?ae(i.SCISSOR_TEST):ye(i.SCISSOR_TEST)}function V(Y){Y===void 0&&(Y=i.TEXTURE0+k-1),L!==Y&&(i.activeTexture(Y),L=Y)}function U(Y,Te,ee){ee===void 0&&(L===null?ee=i.TEXTURE0+k-1:ee=L);let oe=j[ee];oe===void 0&&(oe={type:void 0,texture:void 0},j[ee]=oe),(oe.type!==Y||oe.texture!==Te)&&(L!==ee&&(i.activeTexture(ee),L=ee),i.bindTexture(Y,Te||pe[Y]),oe.type=Y,oe.texture=Te)}function B(){let Y=j[L];Y!==void 0&&Y.type!==void 0&&(i.bindTexture(Y.type,null),Y.type=void 0,Y.texture=void 0)}function ne(){try{i.compressedTexImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function se(){try{i.compressedTexImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function K(){try{i.texSubImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function we(){try{i.texSubImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function ve(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function ge(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Ce(){try{i.texStorage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function re(){try{i.texStorage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Fe(){try{i.texImage2D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function Le(){try{i.texImage3D.apply(i,arguments)}catch(Y){console.error("THREE.WebGLState:",Y)}}function ze(Y){fe.equals(Y)===!1&&(i.scissor(Y.x,Y.y,Y.z,Y.w),fe.copy(Y))}function be(Y){Z.equals(Y)===!1&&(i.viewport(Y.x,Y.y,Y.z,Y.w),Z.copy(Y))}function Ve(Y,Te){let ee=l.get(Te);ee===void 0&&(ee=new WeakMap,l.set(Te,ee));let oe=ee.get(Y);oe===void 0&&(oe=i.getUniformBlockIndex(Te,Y.name),ee.set(Y,oe))}function Ue(Y,Te){let oe=l.get(Te).get(Y);c.get(Te)!==oe&&(i.uniformBlockBinding(Te,oe,Y.__bindingPointIndex),c.set(Te,oe))}function je(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},L=null,j={},u={},d=new WeakMap,m=[],v=null,y=!1,f=null,p=null,_=null,M=null,b=null,A=null,R=null,I=new ke(0,0,0),T=0,g=!1,x=null,S=null,w=null,H=null,O=null,fe.set(0,0,i.canvas.width,i.canvas.height),Z.set(0,0,i.canvas.width,i.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:ae,disable:ye,bindFramebuffer:Re,drawBuffers:me,useProgram:qe,setBlending:z,setMaterial:vt,setFlipSided:Pe,setCullFace:xe,setLineWidth:he,setPolygonOffset:Oe,setScissorTest:ie,activeTexture:V,bindTexture:U,unbindTexture:B,compressedTexImage2D:ne,compressedTexImage3D:se,texImage2D:Fe,texImage3D:Le,updateUBOMapping:Ve,uniformBlockBinding:Ue,texStorage2D:Ce,texStorage3D:re,texSubImage2D:K,texSubImage3D:we,compressedTexSubImage2D:ve,compressedTexSubImage3D:ge,scissor:ze,viewport:be,reset:je}}function sp(i,e,t,n){let r=Wb(n);switch(t){case Mp:return i*e;case Ip:return i*e;case Ap:return i*e*2;case Bh:return i*e/r.components*r.byteLength;case Xh:return i*e/r.components*r.byteLength;case Tp:return i*e*2/r.components*r.byteLength;case Yh:return i*e*2/r.components*r.byteLength;case Rp:return i*e*3/r.components*r.byteLength;case ri:return i*e*4/r.components*r.byteLength;case Lh:return i*e*4/r.components*r.byteLength;case Mc:case Rc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ic:case Ac:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Hu:case ku:return Math.max(i,16)*Math.max(e,8)/4;case Nu:case $u:return Math.max(i,8)*Math.max(e,8)/2;case Ou:case Vu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case qu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Cu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Du:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Bu:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Xu:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Yu:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Lu:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Gu:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case zu:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Wu:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ju:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ju:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Zu:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Ku:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Qu:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Tc:case eh:case th:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Sp:case nh:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ih:case rh:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Wb(i){switch(i){case Ri:case xp:return{byteLength:1,components:1};case ca:case bp:case Xr:return{byteLength:2,components:1};case Ch:case Dh:return{byteLength:2,components:4};case vs:case qh:case Oi:return{byteLength:4,components:1};case _p:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Jb(i,e,t,n,r,s,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new ot,h=new WeakMap,u,d=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(V,U){return m?new OffscreenCanvas(V,U):ua("canvas")}function y(V,U,B){let ne=1,se=ie(V);if((se.width>B||se.height>B)&&(ne=B/Math.max(se.width,se.height)),ne<1)if(typeof HTMLImageElement<"u"&&V instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&V instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&V instanceof ImageBitmap||typeof VideoFrame<"u"&&V instanceof VideoFrame){let K=Math.floor(ne*se.width),we=Math.floor(ne*se.height);u===void 0&&(u=v(K,we));let ve=U?v(K,we):u;return ve.width=K,ve.height=we,ve.getContext("2d").drawImage(V,0,0,K,we),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+K+"x"+we+")."),ve}else return"data"in V&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),V;return V}function f(V){return V.generateMipmaps}function p(V){i.generateMipmap(V)}function _(V){return V.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:V.isWebGL3DRenderTarget?i.TEXTURE_3D:V.isWebGLArrayRenderTarget||V.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(V,U,B,ne,se=!1){if(V!==null){if(i[V]!==void 0)return i[V];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+V+"'")}let K=U;if(U===i.RED&&(B===i.FLOAT&&(K=i.R32F),B===i.HALF_FLOAT&&(K=i.R16F),B===i.UNSIGNED_BYTE&&(K=i.R8)),U===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(K=i.R8UI),B===i.UNSIGNED_SHORT&&(K=i.R16UI),B===i.UNSIGNED_INT&&(K=i.R32UI),B===i.BYTE&&(K=i.R8I),B===i.SHORT&&(K=i.R16I),B===i.INT&&(K=i.R32I)),U===i.RG&&(B===i.FLOAT&&(K=i.RG32F),B===i.HALF_FLOAT&&(K=i.RG16F),B===i.UNSIGNED_BYTE&&(K=i.RG8)),U===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(K=i.RG8UI),B===i.UNSIGNED_SHORT&&(K=i.RG16UI),B===i.UNSIGNED_INT&&(K=i.RG32UI),B===i.BYTE&&(K=i.RG8I),B===i.SHORT&&(K=i.RG16I),B===i.INT&&(K=i.RG32I)),U===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(K=i.RGB8UI),B===i.UNSIGNED_SHORT&&(K=i.RGB16UI),B===i.UNSIGNED_INT&&(K=i.RGB32UI),B===i.BYTE&&(K=i.RGB8I),B===i.SHORT&&(K=i.RGB16I),B===i.INT&&(K=i.RGB32I)),U===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(K=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(K=i.RGBA16UI),B===i.UNSIGNED_INT&&(K=i.RGBA32UI),B===i.BYTE&&(K=i.RGBA8I),B===i.SHORT&&(K=i.RGBA16I),B===i.INT&&(K=i.RGBA32I)),U===i.RGB&&B===i.UNSIGNED_INT_5_9_9_9_REV&&(K=i.RGB9_E5),U===i.RGBA){let we=se?jc:dt.getTransfer(ne);B===i.FLOAT&&(K=i.RGBA32F),B===i.HALF_FLOAT&&(K=i.RGBA16F),B===i.UNSIGNED_BYTE&&(K=we===St?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(K=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(K=i.RGB5_A1)}return(K===i.R16F||K===i.R32F||K===i.RG16F||K===i.RG32F||K===i.RGBA16F||K===i.RGBA32F)&&e.get("EXT_color_buffer_float"),K}function b(V,U){let B;return V?U===null||U===vs||U===po?B=i.DEPTH24_STENCIL8:U===Oi?B=i.DEPTH32F_STENCIL8:U===ca&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):U===null||U===vs||U===po?B=i.DEPTH_COMPONENT24:U===Oi?B=i.DEPTH_COMPONENT32F:U===ca&&(B=i.DEPTH_COMPONENT16),B}function A(V,U){return f(V)===!0||V.isFramebufferTexture&&V.minFilter!==si&&V.minFilter!==In?Math.log2(Math.max(U.width,U.height))+1:V.mipmaps!==void 0&&V.mipmaps.length>0?V.mipmaps.length:V.isCompressedTexture&&Array.isArray(V.image)?U.mipmaps.length:1}function R(V){let U=V.target;U.removeEventListener("dispose",R),T(U),U.isVideoTexture&&h.delete(U)}function I(V){let U=V.target;U.removeEventListener("dispose",I),x(U)}function T(V){let U=n.get(V);if(U.__webglInit===void 0)return;let B=V.source,ne=d.get(B);if(ne){let se=ne[U.__cacheKey];se.usedTimes--,se.usedTimes===0&&g(V),Object.keys(ne).length===0&&d.delete(B)}n.remove(V)}function g(V){let U=n.get(V);i.deleteTexture(U.__webglTexture);let B=V.source,ne=d.get(B);delete ne[U.__cacheKey],o.memory.textures--}function x(V){let U=n.get(V);if(V.depthTexture&&(V.depthTexture.dispose(),n.remove(V.depthTexture)),V.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(U.__webglFramebuffer[ne]))for(let se=0;se<U.__webglFramebuffer[ne].length;se++)i.deleteFramebuffer(U.__webglFramebuffer[ne][se]);else i.deleteFramebuffer(U.__webglFramebuffer[ne]);U.__webglDepthbuffer&&i.deleteRenderbuffer(U.__webglDepthbuffer[ne])}else{if(Array.isArray(U.__webglFramebuffer))for(let ne=0;ne<U.__webglFramebuffer.length;ne++)i.deleteFramebuffer(U.__webglFramebuffer[ne]);else i.deleteFramebuffer(U.__webglFramebuffer);if(U.__webglDepthbuffer&&i.deleteRenderbuffer(U.__webglDepthbuffer),U.__webglMultisampledFramebuffer&&i.deleteFramebuffer(U.__webglMultisampledFramebuffer),U.__webglColorRenderbuffer)for(let ne=0;ne<U.__webglColorRenderbuffer.length;ne++)U.__webglColorRenderbuffer[ne]&&i.deleteRenderbuffer(U.__webglColorRenderbuffer[ne]);U.__webglDepthRenderbuffer&&i.deleteRenderbuffer(U.__webglDepthRenderbuffer)}let B=V.textures;for(let ne=0,se=B.length;ne<se;ne++){let K=n.get(B[ne]);K.__webglTexture&&(i.deleteTexture(K.__webglTexture),o.memory.textures--),n.remove(B[ne])}n.remove(V)}let S=0;function w(){S=0}function H(){let V=S;return V>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+V+" texture units while this GPU supports only "+r.maxTextures),S+=1,V}function O(V){let U=[];return U.push(V.wrapS),U.push(V.wrapT),U.push(V.wrapR||0),U.push(V.magFilter),U.push(V.minFilter),U.push(V.anisotropy),U.push(V.internalFormat),U.push(V.format),U.push(V.type),U.push(V.generateMipmaps),U.push(V.premultiplyAlpha),U.push(V.flipY),U.push(V.unpackAlignment),U.push(V.colorSpace),U.join()}function k(V,U){let B=n.get(V);if(V.isVideoTexture&&he(V),V.isRenderTargetTexture===!1&&V.version>0&&B.__version!==V.version){let ne=V.image;if(ne===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Z(B,V,U);return}}t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+U)}function N(V,U){let B=n.get(V);if(V.version>0&&B.__version!==V.version){Z(B,V,U);return}t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+U)}function $(V,U){let B=n.get(V);if(V.version>0&&B.__version!==V.version){Z(B,V,U);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+U)}function q(V,U){let B=n.get(V);if(V.version>0&&B.__version!==V.version){te(B,V,U);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+U)}let L={[gs]:i.REPEAT,[ms]:i.CLAMP_TO_EDGE,[Uu]:i.MIRRORED_REPEAT},j={[si]:i.NEAREST,[Ng]:i.NEAREST_MIPMAP_NEAREST,[Ja]:i.NEAREST_MIPMAP_LINEAR,[In]:i.LINEAR,[Ll]:i.LINEAR_MIPMAP_NEAREST,[rr]:i.LINEAR_MIPMAP_LINEAR},F={[Og]:i.NEVER,[Xg]:i.ALWAYS,[Vg]:i.LESS,[Ep]:i.LEQUAL,[qg]:i.EQUAL,[Bg]:i.GEQUAL,[Cg]:i.GREATER,[Dg]:i.NOTEQUAL};function ce(V,U){if(U.type===Oi&&e.has("OES_texture_float_linear")===!1&&(U.magFilter===In||U.magFilter===Ll||U.magFilter===Ja||U.magFilter===rr||U.minFilter===In||U.minFilter===Ll||U.minFilter===Ja||U.minFilter===rr)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(V,i.TEXTURE_WRAP_S,L[U.wrapS]),i.texParameteri(V,i.TEXTURE_WRAP_T,L[U.wrapT]),(V===i.TEXTURE_3D||V===i.TEXTURE_2D_ARRAY)&&i.texParameteri(V,i.TEXTURE_WRAP_R,L[U.wrapR]),i.texParameteri(V,i.TEXTURE_MAG_FILTER,j[U.magFilter]),i.texParameteri(V,i.TEXTURE_MIN_FILTER,j[U.minFilter]),U.compareFunction&&(i.texParameteri(V,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(V,i.TEXTURE_COMPARE_FUNC,F[U.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(U.magFilter===si||U.minFilter!==Ja&&U.minFilter!==rr||U.type===Oi&&e.has("OES_texture_float_linear")===!1)return;if(U.anisotropy>1||n.get(U).__currentAnisotropy){let B=e.get("EXT_texture_filter_anisotropic");i.texParameterf(V,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(U.anisotropy,r.getMaxAnisotropy())),n.get(U).__currentAnisotropy=U.anisotropy}}}function fe(V,U){let B=!1;V.__webglInit===void 0&&(V.__webglInit=!0,U.addEventListener("dispose",R));let ne=U.source,se=d.get(ne);se===void 0&&(se={},d.set(ne,se));let K=O(U);if(K!==V.__cacheKey){se[K]===void 0&&(se[K]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,B=!0),se[K].usedTimes++;let we=se[V.__cacheKey];we!==void 0&&(se[V.__cacheKey].usedTimes--,we.usedTimes===0&&g(U)),V.__cacheKey=K,V.__webglTexture=se[K].texture}return B}function Z(V,U,B){let ne=i.TEXTURE_2D;(U.isDataArrayTexture||U.isCompressedArrayTexture)&&(ne=i.TEXTURE_2D_ARRAY),U.isData3DTexture&&(ne=i.TEXTURE_3D);let se=fe(V,U),K=U.source;t.bindTexture(ne,V.__webglTexture,i.TEXTURE0+B);let we=n.get(K);if(K.version!==we.__version||se===!0){t.activeTexture(i.TEXTURE0+B);let ve=dt.getPrimaries(dt.workingColorSpace),ge=U.colorSpace===$r?null:dt.getPrimaries(U.colorSpace),Ce=U.colorSpace===$r||ve===ge?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,U.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,U.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ce);let re=y(U.image,!1,r.maxTextureSize);re=Oe(U,re);let Fe=s.convert(U.format,U.colorSpace),Le=s.convert(U.type),ze=M(U.internalFormat,Fe,Le,U.colorSpace,U.isVideoTexture);ce(ne,U);let be,Ve=U.mipmaps,Ue=U.isVideoTexture!==!0,je=we.__version===void 0||se===!0,Y=K.dataReady,Te=A(U,re);if(U.isDepthTexture)ze=b(U.format===mo,U.type),je&&(Ue?t.texStorage2D(i.TEXTURE_2D,1,ze,re.width,re.height):t.texImage2D(i.TEXTURE_2D,0,ze,re.width,re.height,0,Fe,Le,null));else if(U.isDataTexture)if(Ve.length>0){Ue&&je&&t.texStorage2D(i.TEXTURE_2D,Te,ze,Ve[0].width,Ve[0].height);for(let ee=0,oe=Ve.length;ee<oe;ee++)be=Ve[ee],Ue?Y&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,be.width,be.height,Fe,Le,be.data):t.texImage2D(i.TEXTURE_2D,ee,ze,be.width,be.height,0,Fe,Le,be.data);U.generateMipmaps=!1}else Ue?(je&&t.texStorage2D(i.TEXTURE_2D,Te,ze,re.width,re.height),Y&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,re.width,re.height,Fe,Le,re.data)):t.texImage2D(i.TEXTURE_2D,0,ze,re.width,re.height,0,Fe,Le,re.data);else if(U.isCompressedTexture)if(U.isCompressedArrayTexture){Ue&&je&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Te,ze,Ve[0].width,Ve[0].height,re.depth);for(let ee=0,oe=Ve.length;ee<oe;ee++)if(be=Ve[ee],U.format!==ri)if(Fe!==null)if(Ue){if(Y)if(U.layerUpdates.size>0){let _e=sp(be.width,be.height,U.format,U.type);for(let Me of U.layerUpdates){let Xe=be.data.subarray(Me*_e/be.data.BYTES_PER_ELEMENT,(Me+1)*_e/be.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,Me,be.width,be.height,1,Fe,Xe)}U.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,0,be.width,be.height,re.depth,Fe,be.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ee,ze,be.width,be.height,re.depth,0,be.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ue?Y&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ee,0,0,0,be.width,be.height,re.depth,Fe,Le,be.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ee,ze,be.width,be.height,re.depth,0,Fe,Le,be.data)}else{Ue&&je&&t.texStorage2D(i.TEXTURE_2D,Te,ze,Ve[0].width,Ve[0].height);for(let ee=0,oe=Ve.length;ee<oe;ee++)be=Ve[ee],U.format!==ri?Fe!==null?Ue?Y&&t.compressedTexSubImage2D(i.TEXTURE_2D,ee,0,0,be.width,be.height,Fe,be.data):t.compressedTexImage2D(i.TEXTURE_2D,ee,ze,be.width,be.height,0,be.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ue?Y&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,be.width,be.height,Fe,Le,be.data):t.texImage2D(i.TEXTURE_2D,ee,ze,be.width,be.height,0,Fe,Le,be.data)}else if(U.isDataArrayTexture)if(Ue){if(je&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Te,ze,re.width,re.height,re.depth),Y)if(U.layerUpdates.size>0){let ee=sp(re.width,re.height,U.format,U.type);for(let oe of U.layerUpdates){let _e=re.data.subarray(oe*ee/re.data.BYTES_PER_ELEMENT,(oe+1)*ee/re.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,oe,re.width,re.height,1,Fe,Le,_e)}U.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,Fe,Le,re.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,ze,re.width,re.height,re.depth,0,Fe,Le,re.data);else if(U.isData3DTexture)Ue?(je&&t.texStorage3D(i.TEXTURE_3D,Te,ze,re.width,re.height,re.depth),Y&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,Fe,Le,re.data)):t.texImage3D(i.TEXTURE_3D,0,ze,re.width,re.height,re.depth,0,Fe,Le,re.data);else if(U.isFramebufferTexture){if(je)if(Ue)t.texStorage2D(i.TEXTURE_2D,Te,ze,re.width,re.height);else{let ee=re.width,oe=re.height;for(let _e=0;_e<Te;_e++)t.texImage2D(i.TEXTURE_2D,_e,ze,ee,oe,0,Fe,Le,null),ee>>=1,oe>>=1}}else if(Ve.length>0){if(Ue&&je){let ee=ie(Ve[0]);t.texStorage2D(i.TEXTURE_2D,Te,ze,ee.width,ee.height)}for(let ee=0,oe=Ve.length;ee<oe;ee++)be=Ve[ee],Ue?Y&&t.texSubImage2D(i.TEXTURE_2D,ee,0,0,Fe,Le,be):t.texImage2D(i.TEXTURE_2D,ee,ze,Fe,Le,be);U.generateMipmaps=!1}else if(Ue){if(je){let ee=ie(re);t.texStorage2D(i.TEXTURE_2D,Te,ze,ee.width,ee.height)}Y&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Fe,Le,re)}else t.texImage2D(i.TEXTURE_2D,0,ze,Fe,Le,re);f(U)&&p(ne),we.__version=K.version,U.onUpdate&&U.onUpdate(U)}V.__version=U.version}function te(V,U,B){if(U.image.length!==6)return;let ne=fe(V,U),se=U.source;t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+B);let K=n.get(se);if(se.version!==K.__version||ne===!0){t.activeTexture(i.TEXTURE0+B);let we=dt.getPrimaries(dt.workingColorSpace),ve=U.colorSpace===$r?null:dt.getPrimaries(U.colorSpace),ge=U.colorSpace===$r||we===ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,U.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,U.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ge);let Ce=U.isCompressedTexture||U.image[0].isCompressedTexture,re=U.image[0]&&U.image[0].isDataTexture,Fe=[];for(let oe=0;oe<6;oe++)!Ce&&!re?Fe[oe]=y(U.image[oe],!0,r.maxCubemapSize):Fe[oe]=re?U.image[oe].image:U.image[oe],Fe[oe]=Oe(U,Fe[oe]);let Le=Fe[0],ze=s.convert(U.format,U.colorSpace),be=s.convert(U.type),Ve=M(U.internalFormat,ze,be,U.colorSpace),Ue=U.isVideoTexture!==!0,je=K.__version===void 0||ne===!0,Y=se.dataReady,Te=A(U,Le);ce(i.TEXTURE_CUBE_MAP,U);let ee;if(Ce){Ue&&je&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Te,Ve,Le.width,Le.height);for(let oe=0;oe<6;oe++){ee=Fe[oe].mipmaps;for(let _e=0;_e<ee.length;_e++){let Me=ee[_e];U.format!==ri?ze!==null?Ue?Y&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,_e,0,0,Me.width,Me.height,ze,Me.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,_e,Ve,Me.width,Me.height,0,Me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ue?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,_e,0,0,Me.width,Me.height,ze,be,Me.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,_e,Ve,Me.width,Me.height,0,ze,be,Me.data)}}}else{if(ee=U.mipmaps,Ue&&je){ee.length>0&&Te++;let oe=ie(Fe[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Te,Ve,oe.width,oe.height)}for(let oe=0;oe<6;oe++)if(re){Ue?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,0,0,Fe[oe].width,Fe[oe].height,ze,be,Fe[oe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,Ve,Fe[oe].width,Fe[oe].height,0,ze,be,Fe[oe].data);for(let _e=0;_e<ee.length;_e++){let Xe=ee[_e].image[oe].image;Ue?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,_e+1,0,0,Xe.width,Xe.height,ze,be,Xe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,_e+1,Ve,Xe.width,Xe.height,0,ze,be,Xe.data)}}else{Ue?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,0,0,ze,be,Fe[oe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,Ve,ze,be,Fe[oe]);for(let _e=0;_e<ee.length;_e++){let Me=ee[_e];Ue?Y&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,_e+1,0,0,ze,be,Me.image[oe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+oe,_e+1,Ve,ze,be,Me.image[oe])}}}f(U)&&p(i.TEXTURE_CUBE_MAP),K.__version=se.version,U.onUpdate&&U.onUpdate(U)}V.__version=U.version}function pe(V,U,B,ne,se,K){let we=s.convert(B.format,B.colorSpace),ve=s.convert(B.type),ge=M(B.internalFormat,we,ve,B.colorSpace),Ce=n.get(U),re=n.get(B);if(re.__renderTarget=U,!Ce.__hasExternalTextures){let Fe=Math.max(1,U.width>>K),Le=Math.max(1,U.height>>K);se===i.TEXTURE_3D||se===i.TEXTURE_2D_ARRAY?t.texImage3D(se,K,ge,Fe,Le,U.depth,0,we,ve,null):t.texImage2D(se,K,ge,Fe,Le,0,we,ve,null)}t.bindFramebuffer(i.FRAMEBUFFER,V),xe(U)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ne,se,re.__webglTexture,0,Pe(U)):(se===i.TEXTURE_2D||se>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ne,se,re.__webglTexture,K),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ae(V,U,B){if(i.bindRenderbuffer(i.RENDERBUFFER,V),U.depthBuffer){let ne=U.depthTexture,se=ne&&ne.isDepthTexture?ne.type:null,K=b(U.stencilBuffer,se),we=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ve=Pe(U);xe(U)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ve,K,U.width,U.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,ve,K,U.width,U.height):i.renderbufferStorage(i.RENDERBUFFER,K,U.width,U.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,we,i.RENDERBUFFER,V)}else{let ne=U.textures;for(let se=0;se<ne.length;se++){let K=ne[se],we=s.convert(K.format,K.colorSpace),ve=s.convert(K.type),ge=M(K.internalFormat,we,ve,K.colorSpace),Ce=Pe(U);B&&xe(U)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ce,ge,U.width,U.height):xe(U)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ce,ge,U.width,U.height):i.renderbufferStorage(i.RENDERBUFFER,ge,U.width,U.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ye(V,U){if(U&&U.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,V),!(U.depthTexture&&U.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ne=n.get(U.depthTexture);ne.__renderTarget=U,(!ne.__webglTexture||U.depthTexture.image.width!==U.width||U.depthTexture.image.height!==U.height)&&(U.depthTexture.image.width=U.width,U.depthTexture.image.height=U.height,U.depthTexture.needsUpdate=!0),k(U.depthTexture,0);let se=ne.__webglTexture,K=Pe(U);if(U.depthTexture.format===ao)xe(U)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,se,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,se,0);else if(U.depthTexture.format===mo)xe(U)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,se,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,se,0);else throw new Error("Unknown depthTexture format")}function Re(V){let U=n.get(V),B=V.isWebGLCubeRenderTarget===!0;if(U.__boundDepthTexture!==V.depthTexture){let ne=V.depthTexture;if(U.__depthDisposeCallback&&U.__depthDisposeCallback(),ne){let se=()=>{delete U.__boundDepthTexture,delete U.__depthDisposeCallback,ne.removeEventListener("dispose",se)};ne.addEventListener("dispose",se),U.__depthDisposeCallback=se}U.__boundDepthTexture=ne}if(V.depthTexture&&!U.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");ye(U.__webglFramebuffer,V)}else if(B){U.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(i.FRAMEBUFFER,U.__webglFramebuffer[ne]),U.__webglDepthbuffer[ne]===void 0)U.__webglDepthbuffer[ne]=i.createRenderbuffer(),ae(U.__webglDepthbuffer[ne],V,!1);else{let se=V.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,K=U.__webglDepthbuffer[ne];i.bindRenderbuffer(i.RENDERBUFFER,K),i.framebufferRenderbuffer(i.FRAMEBUFFER,se,i.RENDERBUFFER,K)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,U.__webglFramebuffer),U.__webglDepthbuffer===void 0)U.__webglDepthbuffer=i.createRenderbuffer(),ae(U.__webglDepthbuffer,V,!1);else{let ne=V.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,se=U.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,se),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,se)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function me(V,U,B){let ne=n.get(V);U!==void 0&&pe(ne.__webglFramebuffer,V,V.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&Re(V)}function qe(V){let U=V.texture,B=n.get(V),ne=n.get(U);V.addEventListener("dispose",I);let se=V.textures,K=V.isWebGLCubeRenderTarget===!0,we=se.length>1;if(we||(ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture()),ne.__version=U.version,o.memory.textures++),K){B.__webglFramebuffer=[];for(let ve=0;ve<6;ve++)if(U.mipmaps&&U.mipmaps.length>0){B.__webglFramebuffer[ve]=[];for(let ge=0;ge<U.mipmaps.length;ge++)B.__webglFramebuffer[ve][ge]=i.createFramebuffer()}else B.__webglFramebuffer[ve]=i.createFramebuffer()}else{if(U.mipmaps&&U.mipmaps.length>0){B.__webglFramebuffer=[];for(let ve=0;ve<U.mipmaps.length;ve++)B.__webglFramebuffer[ve]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(we)for(let ve=0,ge=se.length;ve<ge;ve++){let Ce=n.get(se[ve]);Ce.__webglTexture===void 0&&(Ce.__webglTexture=i.createTexture(),o.memory.textures++)}if(V.samples>0&&xe(V)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let ve=0;ve<se.length;ve++){let ge=se[ve];B.__webglColorRenderbuffer[ve]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[ve]);let Ce=s.convert(ge.format,ge.colorSpace),re=s.convert(ge.type),Fe=M(ge.internalFormat,Ce,re,ge.colorSpace,V.isXRRenderTarget===!0),Le=Pe(V);i.renderbufferStorageMultisample(i.RENDERBUFFER,Le,Fe,V.width,V.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ve,i.RENDERBUFFER,B.__webglColorRenderbuffer[ve])}i.bindRenderbuffer(i.RENDERBUFFER,null),V.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),ae(B.__webglDepthRenderbuffer,V,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(K){t.bindTexture(i.TEXTURE_CUBE_MAP,ne.__webglTexture),ce(i.TEXTURE_CUBE_MAP,U);for(let ve=0;ve<6;ve++)if(U.mipmaps&&U.mipmaps.length>0)for(let ge=0;ge<U.mipmaps.length;ge++)pe(B.__webglFramebuffer[ve][ge],V,U,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ge);else pe(B.__webglFramebuffer[ve],V,U,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0);f(U)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(we){for(let ve=0,ge=se.length;ve<ge;ve++){let Ce=se[ve],re=n.get(Ce);t.bindTexture(i.TEXTURE_2D,re.__webglTexture),ce(i.TEXTURE_2D,Ce),pe(B.__webglFramebuffer,V,Ce,i.COLOR_ATTACHMENT0+ve,i.TEXTURE_2D,0),f(Ce)&&p(i.TEXTURE_2D)}t.unbindTexture()}else{let ve=i.TEXTURE_2D;if((V.isWebGL3DRenderTarget||V.isWebGLArrayRenderTarget)&&(ve=V.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ve,ne.__webglTexture),ce(ve,U),U.mipmaps&&U.mipmaps.length>0)for(let ge=0;ge<U.mipmaps.length;ge++)pe(B.__webglFramebuffer[ge],V,U,i.COLOR_ATTACHMENT0,ve,ge);else pe(B.__webglFramebuffer,V,U,i.COLOR_ATTACHMENT0,ve,0);f(U)&&p(ve),t.unbindTexture()}V.depthBuffer&&Re(V)}function Be(V){let U=V.textures;for(let B=0,ne=U.length;B<ne;B++){let se=U[B];if(f(se)){let K=_(V),we=n.get(se).__webglTexture;t.bindTexture(K,we),p(K),t.unbindTexture()}}}let at=[],z=[];function vt(V){if(V.samples>0){if(xe(V)===!1){let U=V.textures,B=V.width,ne=V.height,se=i.COLOR_BUFFER_BIT,K=V.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,we=n.get(V),ve=U.length>1;if(ve)for(let ge=0;ge<U.length;ge++)t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,we.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let ge=0;ge<U.length;ge++){if(V.resolveDepthBuffer&&(V.depthBuffer&&(se|=i.DEPTH_BUFFER_BIT),V.stencilBuffer&&V.resolveStencilBuffer&&(se|=i.STENCIL_BUFFER_BIT)),ve){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,we.__webglColorRenderbuffer[ge]);let Ce=n.get(U[ge]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ce,0)}i.blitFramebuffer(0,0,B,ne,0,0,B,ne,se,i.NEAREST),c===!0&&(at.length=0,z.length=0,at.push(i.COLOR_ATTACHMENT0+ge),V.depthBuffer&&V.resolveDepthBuffer===!1&&(at.push(K),z.push(K),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,z)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,at))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ve)for(let ge=0;ge<U.length;ge++){t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,we.__webglColorRenderbuffer[ge]);let Ce=n.get(U[ge]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,Ce,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglMultisampledFramebuffer)}else if(V.depthBuffer&&V.resolveDepthBuffer===!1&&c){let U=V.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[U])}}}function Pe(V){return Math.min(r.maxSamples,V.samples)}function xe(V){let U=n.get(V);return V.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&U.__useRenderToTexture!==!1}function he(V){let U=o.render.frame;h.get(V)!==U&&(h.set(V,U),V.update())}function Oe(V,U){let B=V.colorSpace,ne=V.format,se=V.type;return V.isCompressedTexture===!0||V.isVideoTexture===!0||B!==_o&&B!==$r&&(dt.getTransfer(B)===St?(ne!==ri||se!==Ri)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),U}function ie(V){return typeof HTMLImageElement<"u"&&V instanceof HTMLImageElement?(l.width=V.naturalWidth||V.width,l.height=V.naturalHeight||V.height):typeof VideoFrame<"u"&&V instanceof VideoFrame?(l.width=V.displayWidth,l.height=V.displayHeight):(l.width=V.width,l.height=V.height),l}this.allocateTextureUnit=H,this.resetTextureUnits=w,this.setTexture2D=k,this.setTexture2DArray=N,this.setTexture3D=$,this.setTextureCube=q,this.rebindTextures=me,this.setupRenderTarget=qe,this.updateRenderTargetMipmap=Be,this.updateMultisampleRenderTarget=vt,this.setupDepthRenderbuffer=Re,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=xe}function jb(i,e){function t(n,r=$r){let s,o=dt.getTransfer(r);if(n===Ri)return i.UNSIGNED_BYTE;if(n===Ch)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Dh)return i.UNSIGNED_SHORT_5_5_5_1;if(n===_p)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===xp)return i.BYTE;if(n===bp)return i.SHORT;if(n===ca)return i.UNSIGNED_SHORT;if(n===qh)return i.INT;if(n===vs)return i.UNSIGNED_INT;if(n===Oi)return i.FLOAT;if(n===Xr)return i.HALF_FLOAT;if(n===Mp)return i.ALPHA;if(n===Rp)return i.RGB;if(n===ri)return i.RGBA;if(n===Ip)return i.LUMINANCE;if(n===Ap)return i.LUMINANCE_ALPHA;if(n===ao)return i.DEPTH_COMPONENT;if(n===mo)return i.DEPTH_STENCIL;if(n===Bh)return i.RED;if(n===Xh)return i.RED_INTEGER;if(n===Tp)return i.RG;if(n===Yh)return i.RG_INTEGER;if(n===Lh)return i.RGBA_INTEGER;if(n===Mc||n===Rc||n===Ic||n===Ac)if(o===St)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===Mc)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Rc)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ic)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ac)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===Mc)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Rc)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ic)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ac)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Nu||n===Hu||n===$u||n===ku)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===Nu)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Hu)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===$u)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ku)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ou||n===Vu||n===qu)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===Ou||n===Vu)return o===St?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===qu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Cu||n===Du||n===Bu||n===Xu||n===Yu||n===Lu||n===Gu||n===zu||n===Wu||n===Ju||n===ju||n===Zu||n===Ku||n===Qu)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Cu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Du)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Bu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Xu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Yu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Lu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Gu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===zu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Wu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ju)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ju)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Zu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ku)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Qu)return o===St?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Tc||n===eh||n===th)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===Tc)return o===St?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===eh)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===th)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Sp||n===nh||n===ih||n===rh)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===Tc)return s.COMPRESSED_RED_RGTC1_EXT;if(n===nh)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ih)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===rh)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===po?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var xh=class extends kn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},Ot=class extends qt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Zb={type:"move"},aa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ot,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ot,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new E,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new E),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ot,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new E,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new E),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,s=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let y of e.hand.values()){let f=t.getJointPose(y,n),p=this._getHandJoint(l,y);f!==null&&(p.matrix.fromArray(f.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=f.radius),p.visible=f!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),m=.02,v=.005;l.inputState.pinching&&d>m+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=m-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Zb)))}return a!==null&&(a.visible=r!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ot;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Kb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Qb=`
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

}`,bh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let r=new On,s=e.properties.get(r);s.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ke({vertexShader:Kb,fragmentShader:Qb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ge(new Dr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},_h=class extends Cr{constructor(e,t){super();let n=this,r=null,s=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,d=null,m=null,v=null,y=new bh,f=t.getContextAttributes(),p=null,_=null,M=[],b=[],A=new ot,R=null,I=new kn;I.viewport=new Tt;let T=new kn;T.viewport=new Tt;let g=[I,T],x=new xh,S=null,w=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let te=M[Z];return te===void 0&&(te=new aa,M[Z]=te),te.getTargetRaySpace()},this.getControllerGrip=function(Z){let te=M[Z];return te===void 0&&(te=new aa,M[Z]=te),te.getGripSpace()},this.getHand=function(Z){let te=M[Z];return te===void 0&&(te=new aa,M[Z]=te),te.getHandSpace()};function H(Z){let te=b.indexOf(Z.inputSource);if(te===-1)return;let pe=M[te];pe!==void 0&&(pe.update(Z.inputSource,Z.frame,l||o),pe.dispatchEvent({type:Z.type,data:Z.inputSource}))}function O(){r.removeEventListener("select",H),r.removeEventListener("selectstart",H),r.removeEventListener("selectend",H),r.removeEventListener("squeeze",H),r.removeEventListener("squeezestart",H),r.removeEventListener("squeezeend",H),r.removeEventListener("end",O),r.removeEventListener("inputsourceschange",k);for(let Z=0;Z<M.length;Z++){let te=b[Z];te!==null&&(b[Z]=null,M[Z].disconnect(te))}S=null,w=null,y.reset(),e.setRenderTarget(p),m=null,d=null,u=null,r=null,_=null,fe.stop(),n.isPresenting=!1,e.setPixelRatio(R),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){s=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return d!==null?d:m},this.getBinding=function(){return u},this.getFrame=function(){return v},this.getSession=function(){return r},this.setSession=async function(Z){if(r=Z,r!==null){if(p=e.getRenderTarget(),r.addEventListener("select",H),r.addEventListener("selectstart",H),r.addEventListener("selectend",H),r.addEventListener("squeeze",H),r.addEventListener("squeezestart",H),r.addEventListener("squeezeend",H),r.addEventListener("end",O),r.addEventListener("inputsourceschange",k),f.xrCompatible!==!0&&await t.makeXRCompatible(),R=e.getPixelRatio(),e.getSize(A),r.renderState.layers===void 0){let te={antialias:f.antialias,alpha:!0,depth:f.depth,stencil:f.stencil,framebufferScaleFactor:s};m=new XRWebGLLayer(r,t,te),r.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),_=new Ii(m.framebufferWidth,m.framebufferHeight,{format:ri,type:Ri,colorSpace:e.outputColorSpace,stencilBuffer:f.stencil})}else{let te=null,pe=null,ae=null;f.depth&&(ae=f.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,te=f.stencil?mo:ao,pe=f.stencil?po:vs);let ye={colorFormat:t.RGBA8,depthFormat:ae,scaleFactor:s};u=new XRWebGLBinding(r,t),d=u.createProjectionLayer(ye),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),_=new Ii(d.textureWidth,d.textureHeight,{format:ri,type:Ri,depthTexture:new kc(d.textureWidth,d.textureHeight,pe,void 0,void 0,void 0,void 0,void 0,void 0,te),stencilBuffer:f.stencil,colorSpace:e.outputColorSpace,samples:f.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await r.requestReferenceSpace(a),fe.setContext(r),fe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return y.getDepthTexture()};function k(Z){for(let te=0;te<Z.removed.length;te++){let pe=Z.removed[te],ae=b.indexOf(pe);ae>=0&&(b[ae]=null,M[ae].disconnect(pe))}for(let te=0;te<Z.added.length;te++){let pe=Z.added[te],ae=b.indexOf(pe);if(ae===-1){for(let Re=0;Re<M.length;Re++)if(Re>=b.length){b.push(pe),ae=Re;break}else if(b[Re]===null){b[Re]=pe,ae=Re;break}if(ae===-1)break}let ye=M[ae];ye&&ye.connect(pe)}}let N=new E,$=new E;function q(Z,te,pe){N.setFromMatrixPosition(te.matrixWorld),$.setFromMatrixPosition(pe.matrixWorld);let ae=N.distanceTo($),ye=te.projectionMatrix.elements,Re=pe.projectionMatrix.elements,me=ye[14]/(ye[10]-1),qe=ye[14]/(ye[10]+1),Be=(ye[9]+1)/ye[5],at=(ye[9]-1)/ye[5],z=(ye[8]-1)/ye[0],vt=(Re[8]+1)/Re[0],Pe=me*z,xe=me*vt,he=ae/(-z+vt),Oe=he*-z;if(te.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(Oe),Z.translateZ(he),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert(),ye[10]===-1)Z.projectionMatrix.copy(te.projectionMatrix),Z.projectionMatrixInverse.copy(te.projectionMatrixInverse);else{let ie=me+he,V=qe+he,U=Pe-Oe,B=xe+(ae-Oe),ne=Be*qe/V*ie,se=at*qe/V*ie;Z.projectionMatrix.makePerspective(U,B,ne,se,ie,V),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}}function L(Z,te){te===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(te.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(r===null)return;let te=Z.near,pe=Z.far;y.texture!==null&&(y.depthNear>0&&(te=y.depthNear),y.depthFar>0&&(pe=y.depthFar)),x.near=T.near=I.near=te,x.far=T.far=I.far=pe,(S!==x.near||w!==x.far)&&(r.updateRenderState({depthNear:x.near,depthFar:x.far}),S=x.near,w=x.far),I.layers.mask=Z.layers.mask|2,T.layers.mask=Z.layers.mask|4,x.layers.mask=I.layers.mask|T.layers.mask;let ae=Z.parent,ye=x.cameras;L(x,ae);for(let Re=0;Re<ye.length;Re++)L(ye[Re],ae);ye.length===2?q(x,I,T):x.projectionMatrix.copy(I.projectionMatrix),j(Z,x,ae)};function j(Z,te,pe){pe===null?Z.matrix.copy(te.matrixWorld):(Z.matrix.copy(pe.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(te.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(te.projectionMatrix),Z.projectionMatrixInverse.copy(te.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=la*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(d===null&&m===null))return c},this.setFoveation=function(Z){c=Z,d!==null&&(d.fixedFoveation=Z),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=Z)},this.hasDepthSensing=function(){return y.texture!==null},this.getDepthSensingMesh=function(){return y.getMesh(x)};let F=null;function ce(Z,te){if(h=te.getViewerPose(l||o),v=te,h!==null){let pe=h.views;m!==null&&(e.setRenderTargetFramebuffer(_,m.framebuffer),e.setRenderTarget(_));let ae=!1;pe.length!==x.cameras.length&&(x.cameras.length=0,ae=!0);for(let Re=0;Re<pe.length;Re++){let me=pe[Re],qe=null;if(m!==null)qe=m.getViewport(me);else{let at=u.getViewSubImage(d,me);qe=at.viewport,Re===0&&(e.setRenderTargetTextures(_,at.colorTexture,d.ignoreDepthValues?void 0:at.depthStencilTexture),e.setRenderTarget(_))}let Be=g[Re];Be===void 0&&(Be=new kn,Be.layers.enable(Re),Be.viewport=new Tt,g[Re]=Be),Be.matrix.fromArray(me.transform.matrix),Be.matrix.decompose(Be.position,Be.quaternion,Be.scale),Be.projectionMatrix.fromArray(me.projectionMatrix),Be.projectionMatrixInverse.copy(Be.projectionMatrix).invert(),Be.viewport.set(qe.x,qe.y,qe.width,qe.height),Re===0&&(x.matrix.copy(Be.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),ae===!0&&x.cameras.push(Be)}let ye=r.enabledFeatures;if(ye&&ye.includes("depth-sensing")){let Re=u.getDepthInformation(pe[0]);Re&&Re.isValid&&Re.texture&&y.init(e,Re,r.renderState)}}for(let pe=0;pe<M.length;pe++){let ae=b[pe],ye=M[pe];ae!==null&&ye!==void 0&&ye.update(ae,te,l||o)}F&&F(Z,te),te.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:te}),v=null}let fe=new Up;fe.setAnimationLoop(ce),this.setAnimationLoop=function(Z){F=Z},this.dispose=function(){}}},us=new pn,e_=new bt;function t_(i,e){function t(f,p){f.matrixAutoUpdate===!0&&f.updateMatrix(),p.value.copy(f.matrix)}function n(f,p){p.color.getRGB(f.fogColor.value,Pp(i)),p.isFog?(f.fogNear.value=p.near,f.fogFar.value=p.far):p.isFogExp2&&(f.fogDensity.value=p.density)}function r(f,p,_,M,b){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(f,p):p.isMeshToonMaterial?(s(f,p),u(f,p)):p.isMeshPhongMaterial?(s(f,p),h(f,p)):p.isMeshStandardMaterial?(s(f,p),d(f,p),p.isMeshPhysicalMaterial&&m(f,p,b)):p.isMeshMatcapMaterial?(s(f,p),v(f,p)):p.isMeshDepthMaterial?s(f,p):p.isMeshDistanceMaterial?(s(f,p),y(f,p)):p.isMeshNormalMaterial?s(f,p):p.isLineBasicMaterial?(o(f,p),p.isLineDashedMaterial&&a(f,p)):p.isPointsMaterial?c(f,p,_,M):p.isSpriteMaterial?l(f,p):p.isShadowMaterial?(f.color.value.copy(p.color),f.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(f,p){f.opacity.value=p.opacity,p.color&&f.diffuse.value.copy(p.color),p.emissive&&f.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(f.map.value=p.map,t(p.map,f.mapTransform)),p.alphaMap&&(f.alphaMap.value=p.alphaMap,t(p.alphaMap,f.alphaMapTransform)),p.bumpMap&&(f.bumpMap.value=p.bumpMap,t(p.bumpMap,f.bumpMapTransform),f.bumpScale.value=p.bumpScale,p.side===_n&&(f.bumpScale.value*=-1)),p.normalMap&&(f.normalMap.value=p.normalMap,t(p.normalMap,f.normalMapTransform),f.normalScale.value.copy(p.normalScale),p.side===_n&&f.normalScale.value.negate()),p.displacementMap&&(f.displacementMap.value=p.displacementMap,t(p.displacementMap,f.displacementMapTransform),f.displacementScale.value=p.displacementScale,f.displacementBias.value=p.displacementBias),p.emissiveMap&&(f.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,f.emissiveMapTransform)),p.specularMap&&(f.specularMap.value=p.specularMap,t(p.specularMap,f.specularMapTransform)),p.alphaTest>0&&(f.alphaTest.value=p.alphaTest);let _=e.get(p),M=_.envMap,b=_.envMapRotation;M&&(f.envMap.value=M,us.copy(b),us.x*=-1,us.y*=-1,us.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(us.y*=-1,us.z*=-1),f.envMapRotation.value.setFromMatrix4(e_.makeRotationFromEuler(us)),f.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,f.reflectivity.value=p.reflectivity,f.ior.value=p.ior,f.refractionRatio.value=p.refractionRatio),p.lightMap&&(f.lightMap.value=p.lightMap,f.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,f.lightMapTransform)),p.aoMap&&(f.aoMap.value=p.aoMap,f.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,f.aoMapTransform))}function o(f,p){f.diffuse.value.copy(p.color),f.opacity.value=p.opacity,p.map&&(f.map.value=p.map,t(p.map,f.mapTransform))}function a(f,p){f.dashSize.value=p.dashSize,f.totalSize.value=p.dashSize+p.gapSize,f.scale.value=p.scale}function c(f,p,_,M){f.diffuse.value.copy(p.color),f.opacity.value=p.opacity,f.size.value=p.size*_,f.scale.value=M*.5,p.map&&(f.map.value=p.map,t(p.map,f.uvTransform)),p.alphaMap&&(f.alphaMap.value=p.alphaMap,t(p.alphaMap,f.alphaMapTransform)),p.alphaTest>0&&(f.alphaTest.value=p.alphaTest)}function l(f,p){f.diffuse.value.copy(p.color),f.opacity.value=p.opacity,f.rotation.value=p.rotation,p.map&&(f.map.value=p.map,t(p.map,f.mapTransform)),p.alphaMap&&(f.alphaMap.value=p.alphaMap,t(p.alphaMap,f.alphaMapTransform)),p.alphaTest>0&&(f.alphaTest.value=p.alphaTest)}function h(f,p){f.specular.value.copy(p.specular),f.shininess.value=Math.max(p.shininess,1e-4)}function u(f,p){p.gradientMap&&(f.gradientMap.value=p.gradientMap)}function d(f,p){f.metalness.value=p.metalness,p.metalnessMap&&(f.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,f.metalnessMapTransform)),f.roughness.value=p.roughness,p.roughnessMap&&(f.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,f.roughnessMapTransform)),p.envMap&&(f.envMapIntensity.value=p.envMapIntensity)}function m(f,p,_){f.ior.value=p.ior,p.sheen>0&&(f.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),f.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(f.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,f.sheenColorMapTransform)),p.sheenRoughnessMap&&(f.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,f.sheenRoughnessMapTransform))),p.clearcoat>0&&(f.clearcoat.value=p.clearcoat,f.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(f.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,f.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(f.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===_n&&f.clearcoatNormalScale.value.negate())),p.dispersion>0&&(f.dispersion.value=p.dispersion),p.iridescence>0&&(f.iridescence.value=p.iridescence,f.iridescenceIOR.value=p.iridescenceIOR,f.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],f.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(f.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,f.iridescenceMapTransform)),p.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),p.transmission>0&&(f.transmission.value=p.transmission,f.transmissionSamplerMap.value=_.texture,f.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(f.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,f.transmissionMapTransform)),f.thickness.value=p.thickness,p.thicknessMap&&(f.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=p.attenuationDistance,f.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(f.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(f.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=p.specularIntensity,f.specularColor.value.copy(p.specularColor),p.specularColorMap&&(f.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,f.specularColorMapTransform)),p.specularIntensityMap&&(f.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,f.specularIntensityMapTransform))}function v(f,p){p.matcap&&(f.matcap.value=p.matcap)}function y(f,p){let _=e.get(p).light;f.referencePosition.value.setFromMatrixPosition(_.matrixWorld),f.nearDistance.value=_.shadow.camera.near,f.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function n_(i,e,t,n){let r={},s={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,M){let b=M.program;n.uniformBlockBinding(_,b)}function l(_,M){let b=r[_.id];b===void 0&&(v(_),b=h(_),r[_.id]=b,_.addEventListener("dispose",f));let A=M.program;n.updateUBOMapping(_,A);let R=e.render.frame;s[_.id]!==R&&(d(_),s[_.id]=R)}function h(_){let M=u();_.__bindingPointIndex=M;let b=i.createBuffer(),A=_.__size,R=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,A,R),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,b),b}function u(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(_){let M=r[_.id],b=_.uniforms,A=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let R=0,I=b.length;R<I;R++){let T=Array.isArray(b[R])?b[R]:[b[R]];for(let g=0,x=T.length;g<x;g++){let S=T[g];if(m(S,R,g,A)===!0){let w=S.__offset,H=Array.isArray(S.value)?S.value:[S.value],O=0;for(let k=0;k<H.length;k++){let N=H[k],$=y(N);typeof N=="number"||typeof N=="boolean"?(S.__data[0]=N,i.bufferSubData(i.UNIFORM_BUFFER,w+O,S.__data)):N.isMatrix3?(S.__data[0]=N.elements[0],S.__data[1]=N.elements[1],S.__data[2]=N.elements[2],S.__data[3]=0,S.__data[4]=N.elements[3],S.__data[5]=N.elements[4],S.__data[6]=N.elements[5],S.__data[7]=0,S.__data[8]=N.elements[6],S.__data[9]=N.elements[7],S.__data[10]=N.elements[8],S.__data[11]=0):(N.toArray(S.__data,O),O+=$.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,w,S.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(_,M,b,A){let R=_.value,I=M+"_"+b;if(A[I]===void 0)return typeof R=="number"||typeof R=="boolean"?A[I]=R:A[I]=R.clone(),!0;{let T=A[I];if(typeof R=="number"||typeof R=="boolean"){if(T!==R)return A[I]=R,!0}else if(T.equals(R)===!1)return T.copy(R),!0}return!1}function v(_){let M=_.uniforms,b=0,A=16;for(let I=0,T=M.length;I<T;I++){let g=Array.isArray(M[I])?M[I]:[M[I]];for(let x=0,S=g.length;x<S;x++){let w=g[x],H=Array.isArray(w.value)?w.value:[w.value];for(let O=0,k=H.length;O<k;O++){let N=H[O],$=y(N),q=b%A,L=q%$.boundary,j=q+L;b+=L,j!==0&&A-j<$.storage&&(b+=A-j),w.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),w.__offset=b,b+=$.storage}}}let R=b%A;return R>0&&(b+=A-R),_.__size=b,_.__cache={},this}function y(_){let M={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(M.boundary=4,M.storage=4):_.isVector2?(M.boundary=8,M.storage=8):_.isVector3||_.isColor?(M.boundary=16,M.storage=12):_.isVector4?(M.boundary=16,M.storage=16):_.isMatrix3?(M.boundary=48,M.storage=48):_.isMatrix4?(M.boundary=64,M.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),M}function f(_){let M=_.target;M.removeEventListener("dispose",f);let b=o.indexOf(M.__bindingPointIndex);o.splice(b,1),i.deleteBuffer(r[M.id]),delete r[M.id],delete s[M.id]}function p(){for(let _ in r)i.deleteBuffer(r[_]);o=[],r={},s={}}return{bind:c,update:l,dispose:p}}var Oc=class{constructor(e={}){let{canvas:t=ov(),context:n=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;let v=new Uint32Array(4),y=new Int32Array(4),f=null,p=null,_=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=bn,this.toneMapping=Vr,this.toneMappingExposure=1;let b=this,A=!1,R=0,I=0,T=null,g=-1,x=null,S=new Tt,w=new Tt,H=null,O=new ke(0),k=0,N=t.width,$=t.height,q=1,L=null,j=null,F=new Tt(0,0,N,$),ce=new Tt(0,0,N,$),fe=!1,Z=new fa,te=!1,pe=!1,ae=new bt,ye=new bt,Re=new E,me=new Tt,qe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Be=!1;function at(){return T===null?q:1}let z=n;function vt(P,C){return t.getContext(P,C)}try{let P={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r170"),t.addEventListener("webglcontextlost",oe,!1),t.addEventListener("webglcontextrestored",_e,!1),t.addEventListener("webglcontextcreationerror",Me,!1),z===null){let C="webgl2";if(z=vt(C,P),z===null)throw vt(C)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let Pe,xe,he,Oe,ie,V,U,B,ne,se,K,we,ve,ge,Ce,re,Fe,Le,ze,be,Ve,Ue,je,Y;function Te(){Pe=new yx(z),Pe.init(),Ue=new jb(z,Pe),xe=new dx(z,Pe,e,Ue),he=new zb(z,Pe),xe.reverseDepthBuffer&&d&&he.buffers.depth.setReversed(!0),Oe=new _x(z),ie=new Hb,V=new Jb(z,Pe,he,ie,xe,Ue,Oe),U=new px(b),B=new vx(b),ne=new Ev(z),je=new ux(z,ne),se=new xx(z,ne,Oe,je),K=new Rx(z,se,ne,Oe),ze=new Mx(z,xe,V),re=new fx(ie),we=new Nb(b,U,B,Pe,xe,je,re),ve=new t_(b,ie),ge=new kb,Ce=new Bb(Pe),Le=new lx(b,U,B,he,K,m,c),Fe=new Lb(b,K,xe),Y=new n_(z,Oe,xe,he),be=new hx(z,Pe,Oe),Ve=new bx(z,Pe,Oe),Oe.programs=we.programs,b.capabilities=xe,b.extensions=Pe,b.properties=ie,b.renderLists=ge,b.shadowMap=Fe,b.state=he,b.info=Oe}Te();let ee=new _h(b,z);this.xr=ee,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let P=Pe.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){let P=Pe.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return q},this.setPixelRatio=function(P){P!==void 0&&(q=P,this.setSize(N,$,!1))},this.getSize=function(P){return P.set(N,$)},this.setSize=function(P,C,J=!0){if(ee.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=P,$=C,t.width=Math.floor(P*q),t.height=Math.floor(C*q),J===!0&&(t.style.width=P+"px",t.style.height=C+"px"),this.setViewport(0,0,P,C)},this.getDrawingBufferSize=function(P){return P.set(N*q,$*q).floor()},this.setDrawingBufferSize=function(P,C,J){N=P,$=C,q=J,t.width=Math.floor(P*J),t.height=Math.floor(C*J),this.setViewport(0,0,P,C)},this.getCurrentViewport=function(P){return P.copy(S)},this.getViewport=function(P){return P.copy(F)},this.setViewport=function(P,C,J,W){P.isVector4?F.set(P.x,P.y,P.z,P.w):F.set(P,C,J,W),he.viewport(S.copy(F).multiplyScalar(q).round())},this.getScissor=function(P){return P.copy(ce)},this.setScissor=function(P,C,J,W){P.isVector4?ce.set(P.x,P.y,P.z,P.w):ce.set(P,C,J,W),he.scissor(w.copy(ce).multiplyScalar(q).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(P){he.setScissorTest(fe=P)},this.setOpaqueSort=function(P){L=P},this.setTransparentSort=function(P){j=P},this.getClearColor=function(P){return P.copy(Le.getClearColor())},this.setClearColor=function(){Le.setClearColor.apply(Le,arguments)},this.getClearAlpha=function(){return Le.getClearAlpha()},this.setClearAlpha=function(){Le.setClearAlpha.apply(Le,arguments)},this.clear=function(P=!0,C=!0,J=!0){let W=0;if(P){let D=!1;if(T!==null){let de=T.texture.format;D=de===Lh||de===Yh||de===Xh}if(D){let de=T.texture.type,Ie=de===Ri||de===vs||de===ca||de===po||de===Ch||de===Dh,Ne=Le.getClearColor(),$e=Le.getClearAlpha(),Qe=Ne.r,nt=Ne.g,Ye=Ne.b;Ie?(v[0]=Qe,v[1]=nt,v[2]=Ye,v[3]=$e,z.clearBufferuiv(z.COLOR,0,v)):(y[0]=Qe,y[1]=nt,y[2]=Ye,y[3]=$e,z.clearBufferiv(z.COLOR,0,y))}else W|=z.COLOR_BUFFER_BIT}C&&(W|=z.DEPTH_BUFFER_BIT),J&&(W|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",oe,!1),t.removeEventListener("webglcontextrestored",_e,!1),t.removeEventListener("webglcontextcreationerror",Me,!1),ge.dispose(),Ce.dispose(),ie.dispose(),U.dispose(),B.dispose(),K.dispose(),je.dispose(),Y.dispose(),we.dispose(),ee.dispose(),ee.removeEventListener("sessionstart",yn),ee.removeEventListener("sessionend",Sn),en.stop()};function oe(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function _e(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;let P=Oe.autoReset,C=Fe.enabled,J=Fe.autoUpdate,W=Fe.needsUpdate,D=Fe.type;Te(),Oe.autoReset=P,Fe.enabled=C,Fe.autoUpdate=J,Fe.needsUpdate=W,Fe.type=D}function Me(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function Xe(P){let C=P.target;C.removeEventListener("dispose",Xe),tt(C)}function tt(P){Et(P),ie.remove(P)}function Et(P){let C=ie.get(P).programs;C!==void 0&&(C.forEach(function(J){we.releaseProgram(J)}),P.isShaderMaterial&&we.releaseShaderCache(P))}this.renderBufferDirect=function(P,C,J,W,D,de){C===null&&(C=qe);let Ie=D.isMesh&&D.matrixWorld.determinant()<0,Ne=Q(P,C,J,W,D);he.setMaterial(W,Ie);let $e=J.index,Qe=1;if(W.wireframe===!0){if($e=se.getWireframeAttribute(J),$e===void 0)return;Qe=2}let nt=J.drawRange,Ye=J.attributes.position,pt=nt.start*Qe,Pt=(nt.start+nt.count)*Qe;de!==null&&(pt=Math.max(pt,de.start*Qe),Pt=Math.min(Pt,(de.start+de.count)*Qe)),$e!==null?(pt=Math.max(pt,0),Pt=Math.min(Pt,$e.count)):Ye!=null&&(pt=Math.max(pt,0),Pt=Math.min(Pt,Ye.count));let $t=Pt-pt;if($t<0||$t===1/0)return;je.setup(D,W,Ne,J,$e);let Gn,yt=be;if($e!==null&&(Gn=ne.get($e),yt=Ve,yt.setIndex(Gn)),D.isMesh)W.wireframe===!0?(he.setLineWidth(W.wireframeLinewidth*at()),yt.setMode(z.LINES)):yt.setMode(z.TRIANGLES);else if(D.isLine){let We=W.linewidth;We===void 0&&(We=1),he.setLineWidth(We*at()),D.isLineSegments?yt.setMode(z.LINES):D.isLineLoop?yt.setMode(z.LINE_LOOP):yt.setMode(z.LINE_STRIP)}else D.isPoints?yt.setMode(z.POINTS):D.isSprite&&yt.setMode(z.TRIANGLES);if(D.isBatchedMesh)if(D._multiDrawInstances!==null)yt.renderMultiDrawInstances(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount,D._multiDrawInstances);else if(Pe.get("WEBGL_multi_draw"))yt.renderMultiDraw(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount);else{let We=D._multiDrawStarts,ji=D._multiDrawCounts,xt=D._multiDrawCount,xi=$e?ne.get($e).bytesPerElement:1,Xs=ie.get(W).currentProgram.getUniforms();for(let ti=0;ti<xt;ti++)Xs.setValue(z,"_gl_DrawID",ti),yt.render(We[ti]/xi,ji[ti])}else if(D.isInstancedMesh)yt.renderInstances(pt,$t,D.count);else if(J.isInstancedBufferGeometry){let We=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,ji=Math.min(J.instanceCount,We);yt.renderInstances(pt,$t,ji)}else yt.render(pt,$t)};function Ze(P,C,J){P.transparent===!0&&P.side===At&&P.forceSinglePass===!1?(P.side=_n,P.needsUpdate=!0,Bs(P,C,J),P.side=qr,P.needsUpdate=!0,Bs(P,C,J),P.side=At):Bs(P,C,J)}this.compile=function(P,C,J=null){J===null&&(J=P),p=Ce.get(J),p.init(C),M.push(p),J.traverseVisible(function(D){D.isLight&&D.layers.test(C.layers)&&(p.pushLight(D),D.castShadow&&p.pushShadow(D))}),P!==J&&P.traverseVisible(function(D){D.isLight&&D.layers.test(C.layers)&&(p.pushLight(D),D.castShadow&&p.pushShadow(D))}),p.setupLights();let W=new Set;return P.traverse(function(D){if(!(D.isMesh||D.isPoints||D.isLine||D.isSprite))return;let de=D.material;if(de)if(Array.isArray(de))for(let Ie=0;Ie<de.length;Ie++){let Ne=de[Ie];Ze(Ne,J,D),W.add(Ne)}else Ze(de,J,D),W.add(de)}),M.pop(),p=null,W},this.compileAsync=function(P,C,J=null){let W=this.compile(P,C,J);return new Promise(D=>{function de(){if(W.forEach(function(Ie){ie.get(Ie).currentProgram.isReady()&&W.delete(Ie)}),W.size===0){D(P);return}setTimeout(de,10)}Pe.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let Ht=null;function an(P){Ht&&Ht(P)}function yn(){en.stop()}function Sn(){en.start()}let en=new Up;en.setAnimationLoop(an),typeof self<"u"&&en.setContext(self),this.setAnimationLoop=function(P){Ht=P,ee.setAnimationLoop(P),P===null?en.stop():en.start()},ee.addEventListener("sessionstart",yn),ee.addEventListener("sessionend",Sn),this.render=function(P,C){if(C!==void 0&&C.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),C.parent===null&&C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),ee.enabled===!0&&ee.isPresenting===!0&&(ee.cameraAutoUpdate===!0&&ee.updateCamera(C),C=ee.getCamera()),P.isScene===!0&&P.onBeforeRender(b,P,C,T),p=Ce.get(P,M.length),p.init(C),M.push(p),ye.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse),Z.setFromProjectionMatrix(ye),pe=this.localClippingEnabled,te=re.init(this.clippingPlanes,pe),f=ge.get(P,_.length),f.init(),_.push(f),ee.enabled===!0&&ee.isPresenting===!0){let de=b.xr.getDepthSensingMesh();de!==null&&Rn(de,C,-1/0,b.sortObjects)}Rn(P,C,0,b.sortObjects),f.finish(),b.sortObjects===!0&&f.sort(L,j),Be=ee.enabled===!1||ee.isPresenting===!1||ee.hasDepthSensing()===!1,Be&&Le.addToRenderList(f,P),this.info.render.frame++,te===!0&&re.beginShadows();let J=p.state.shadowsArray;Fe.render(J,P,C),te===!0&&re.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=f.opaque,D=f.transmissive;if(p.setupLights(),C.isArrayCamera){let de=C.cameras;if(D.length>0)for(let Ie=0,Ne=de.length;Ie<Ne;Ie++){let $e=de[Ie];ei(W,D,P,$e)}Be&&Le.render(P);for(let Ie=0,Ne=de.length;Ie<Ne;Ie++){let $e=de[Ie];En(f,P,$e,$e.viewport)}}else D.length>0&&ei(W,D,P,C),Be&&Le.render(P),En(f,P,C);T!==null&&(V.updateMultisampleRenderTarget(T),V.updateRenderTargetMipmap(T)),P.isScene===!0&&P.onAfterRender(b,P,C),je.resetDefaultState(),g=-1,x=null,M.pop(),M.length>0?(p=M[M.length-1],te===!0&&re.setGlobalState(b.clippingPlanes,p.state.camera)):p=null,_.pop(),_.length>0?f=_[_.length-1]:f=null};function Rn(P,C,J,W){if(P.visible===!1)return;if(P.layers.test(C.layers)){if(P.isGroup)J=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(C);else if(P.isLight)p.pushLight(P),P.castShadow&&p.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||Z.intersectsSprite(P)){W&&me.setFromMatrixPosition(P.matrixWorld).applyMatrix4(ye);let Ie=K.update(P),Ne=P.material;Ne.visible&&f.push(P,Ie,Ne,J,me.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||Z.intersectsObject(P))){let Ie=K.update(P),Ne=P.material;if(W&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),me.copy(P.boundingSphere.center)):(Ie.boundingSphere===null&&Ie.computeBoundingSphere(),me.copy(Ie.boundingSphere.center)),me.applyMatrix4(P.matrixWorld).applyMatrix4(ye)),Array.isArray(Ne)){let $e=Ie.groups;for(let Qe=0,nt=$e.length;Qe<nt;Qe++){let Ye=$e[Qe],pt=Ne[Ye.materialIndex];pt&&pt.visible&&f.push(P,Ie,pt,J,me.z,Ye)}}else Ne.visible&&f.push(P,Ie,Ne,J,me.z,null)}}let de=P.children;for(let Ie=0,Ne=de.length;Ie<Ne;Ie++)Rn(de[Ie],C,J,W)}function En(P,C,J,W){let D=P.opaque,de=P.transmissive,Ie=P.transparent;p.setupLightsView(J),te===!0&&re.setGlobalState(b.clippingPlanes,J),W&&he.viewport(S.copy(W)),D.length>0&&Ji(D,C,J),de.length>0&&Ji(de,C,J),Ie.length>0&&Ji(Ie,C,J),he.buffers.depth.setTest(!0),he.buffers.depth.setMask(!0),he.buffers.color.setMask(!0),he.setPolygonOffset(!1)}function ei(P,C,J,W){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[W.id]===void 0&&(p.state.transmissionRenderTarget[W.id]=new Ii(1,1,{generateMipmaps:!0,type:Pe.has("EXT_color_buffer_half_float")||Pe.has("EXT_color_buffer_float")?Xr:Ri,minFilter:rr,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:dt.workingColorSpace}));let de=p.state.transmissionRenderTarget[W.id],Ie=W.viewport||S;de.setSize(Ie.z,Ie.w);let Ne=b.getRenderTarget();b.setRenderTarget(de),b.getClearColor(O),k=b.getClearAlpha(),k<1&&b.setClearColor(16777215,.5),b.clear(),Be&&Le.render(J);let $e=b.toneMapping;b.toneMapping=Vr;let Qe=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),p.setupLightsView(W),te===!0&&re.setGlobalState(b.clippingPlanes,W),Ji(P,J,W),V.updateMultisampleRenderTarget(de),V.updateRenderTargetMipmap(de),Pe.has("WEBGL_multisampled_render_to_texture")===!1){let nt=!1;for(let Ye=0,pt=C.length;Ye<pt;Ye++){let Pt=C[Ye],$t=Pt.object,Gn=Pt.geometry,yt=Pt.material,We=Pt.group;if(yt.side===At&&$t.layers.test(W.layers)){let ji=yt.side;yt.side=_n,yt.needsUpdate=!0,Wa($t,J,W,Gn,yt,We),yt.side=ji,yt.needsUpdate=!0,nt=!0}}nt===!0&&(V.updateMultisampleRenderTarget(de),V.updateRenderTargetMipmap(de))}b.setRenderTarget(Ne),b.setClearColor(O,k),Qe!==void 0&&(W.viewport=Qe),b.toneMapping=$e}function Ji(P,C,J){let W=C.isScene===!0?C.overrideMaterial:null;for(let D=0,de=P.length;D<de;D++){let Ie=P[D],Ne=Ie.object,$e=Ie.geometry,Qe=W===null?Ie.material:W,nt=Ie.group;Ne.layers.test(J.layers)&&Wa(Ne,C,J,$e,Qe,nt)}}function Wa(P,C,J,W,D,de){P.onBeforeRender(b,C,J,W,D,de),P.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),D.onBeforeRender(b,C,J,W,P,de),D.transparent===!0&&D.side===At&&D.forceSinglePass===!1?(D.side=_n,D.needsUpdate=!0,b.renderBufferDirect(J,C,W,D,P,de),D.side=qr,D.needsUpdate=!0,b.renderBufferDirect(J,C,W,D,P,de),D.side=At):b.renderBufferDirect(J,C,W,D,P,de),P.onAfterRender(b,C,J,W,D,de)}function Bs(P,C,J){C.isScene!==!0&&(C=qe);let W=ie.get(P),D=p.state.lights,de=p.state.shadowsArray,Ie=D.state.version,Ne=we.getParameters(P,D.state,de,C,J),$e=we.getProgramCacheKey(Ne),Qe=W.programs;W.environment=P.isMeshStandardMaterial?C.environment:null,W.fog=C.fog,W.envMap=(P.isMeshStandardMaterial?B:U).get(P.envMap||W.environment),W.envMapRotation=W.environment!==null&&P.envMap===null?C.environmentRotation:P.envMapRotation,Qe===void 0&&(P.addEventListener("dispose",Xe),Qe=new Map,W.programs=Qe);let nt=Qe.get($e);if(nt!==void 0){if(W.currentProgram===nt&&W.lightsStateVersion===Ie)return G(P,Ne),nt}else Ne.uniforms=we.getUniforms(P),P.onBeforeCompile(Ne,b),nt=we.acquireProgram(Ne,$e),Qe.set($e,nt),W.uniforms=Ne.uniforms;let Ye=W.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Ye.clippingPlanes=re.uniform),G(P,Ne),W.needsLights=le(P),W.lightsStateVersion=Ie,W.needsLights&&(Ye.ambientLightColor.value=D.state.ambient,Ye.lightProbe.value=D.state.probe,Ye.directionalLights.value=D.state.directional,Ye.directionalLightShadows.value=D.state.directionalShadow,Ye.spotLights.value=D.state.spot,Ye.spotLightShadows.value=D.state.spotShadow,Ye.rectAreaLights.value=D.state.rectArea,Ye.ltc_1.value=D.state.rectAreaLTC1,Ye.ltc_2.value=D.state.rectAreaLTC2,Ye.pointLights.value=D.state.point,Ye.pointLightShadows.value=D.state.pointShadow,Ye.hemisphereLights.value=D.state.hemi,Ye.directionalShadowMap.value=D.state.directionalShadowMap,Ye.directionalShadowMatrix.value=D.state.directionalShadowMatrix,Ye.spotShadowMap.value=D.state.spotShadowMap,Ye.spotLightMatrix.value=D.state.spotLightMatrix,Ye.spotLightMap.value=D.state.spotLightMap,Ye.pointShadowMap.value=D.state.pointShadowMap,Ye.pointShadowMatrix.value=D.state.pointShadowMatrix),W.currentProgram=nt,W.uniformsList=null,nt}function X(P){if(P.uniformsList===null){let C=P.currentProgram.getUniforms();P.uniformsList=lo.seqWithValue(C.seq,P.uniforms)}return P.uniformsList}function G(P,C){let J=ie.get(P);J.outputColorSpace=C.outputColorSpace,J.batching=C.batching,J.batchingColor=C.batchingColor,J.instancing=C.instancing,J.instancingColor=C.instancingColor,J.instancingMorph=C.instancingMorph,J.skinning=C.skinning,J.morphTargets=C.morphTargets,J.morphNormals=C.morphNormals,J.morphColors=C.morphColors,J.morphTargetsCount=C.morphTargetsCount,J.numClippingPlanes=C.numClippingPlanes,J.numIntersection=C.numClipIntersection,J.vertexAlphas=C.vertexAlphas,J.vertexTangents=C.vertexTangents,J.toneMapping=C.toneMapping}function Q(P,C,J,W,D){C.isScene!==!0&&(C=qe),V.resetTextureUnits();let de=C.fog,Ie=W.isMeshStandardMaterial?C.environment:null,Ne=T===null?b.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:_o,$e=(W.isMeshStandardMaterial?B:U).get(W.envMap||Ie),Qe=W.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,nt=!!J.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Ye=!!J.morphAttributes.position,pt=!!J.morphAttributes.normal,Pt=!!J.morphAttributes.color,$t=Vr;W.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&($t=b.toneMapping);let Gn=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,yt=Gn!==void 0?Gn.length:0,We=ie.get(W),ji=p.state.lights;if(te===!0&&(pe===!0||P!==x)){let pi=P===x&&W.id===g;re.setState(W,P,pi)}let xt=!1;W.version===We.__version?(We.needsLights&&We.lightsStateVersion!==ji.state.version||We.outputColorSpace!==Ne||D.isBatchedMesh&&We.batching===!1||!D.isBatchedMesh&&We.batching===!0||D.isBatchedMesh&&We.batchingColor===!0&&D.colorTexture===null||D.isBatchedMesh&&We.batchingColor===!1&&D.colorTexture!==null||D.isInstancedMesh&&We.instancing===!1||!D.isInstancedMesh&&We.instancing===!0||D.isSkinnedMesh&&We.skinning===!1||!D.isSkinnedMesh&&We.skinning===!0||D.isInstancedMesh&&We.instancingColor===!0&&D.instanceColor===null||D.isInstancedMesh&&We.instancingColor===!1&&D.instanceColor!==null||D.isInstancedMesh&&We.instancingMorph===!0&&D.morphTexture===null||D.isInstancedMesh&&We.instancingMorph===!1&&D.morphTexture!==null||We.envMap!==$e||W.fog===!0&&We.fog!==de||We.numClippingPlanes!==void 0&&(We.numClippingPlanes!==re.numPlanes||We.numIntersection!==re.numIntersection)||We.vertexAlphas!==Qe||We.vertexTangents!==nt||We.morphTargets!==Ye||We.morphNormals!==pt||We.morphColors!==Pt||We.toneMapping!==$t||We.morphTargetsCount!==yt)&&(xt=!0):(xt=!0,We.__version=W.version);let xi=We.currentProgram;xt===!0&&(xi=Bs(W,C,D));let Xs=!1,ti=!1,Wo=!1,kt=xi.getUniforms(),$i=We.uniforms;if(he.useProgram(xi.program)&&(Xs=!0,ti=!0,Wo=!0),W.id!==g&&(g=W.id,ti=!0),Xs||x!==P){he.buffers.depth.getReversed()?(ae.copy(P.projectionMatrix),cv(ae),lv(ae),kt.setValue(z,"projectionMatrix",ae)):kt.setValue(z,"projectionMatrix",P.projectionMatrix),kt.setValue(z,"viewMatrix",P.matrixWorldInverse);let Sr=kt.map.cameraPosition;Sr!==void 0&&Sr.setValue(z,Re.setFromMatrixPosition(P.matrixWorld)),xe.logarithmicDepthBuffer&&kt.setValue(z,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&kt.setValue(z,"isOrthographic",P.isOrthographicCamera===!0),x!==P&&(x=P,ti=!0,Wo=!0)}if(D.isSkinnedMesh){kt.setOptional(z,D,"bindMatrix"),kt.setOptional(z,D,"bindMatrixInverse");let pi=D.skeleton;pi&&(pi.boneTexture===null&&pi.computeBoneTexture(),kt.setValue(z,"boneTexture",pi.boneTexture,V))}D.isBatchedMesh&&(kt.setOptional(z,D,"batchingTexture"),kt.setValue(z,"batchingTexture",D._matricesTexture,V),kt.setOptional(z,D,"batchingIdTexture"),kt.setValue(z,"batchingIdTexture",D._indirectTexture,V),kt.setOptional(z,D,"batchingColorTexture"),D._colorsTexture!==null&&kt.setValue(z,"batchingColorTexture",D._colorsTexture,V));let Jo=J.morphAttributes;if((Jo.position!==void 0||Jo.normal!==void 0||Jo.color!==void 0)&&ze.update(D,J,xi),(ti||We.receiveShadow!==D.receiveShadow)&&(We.receiveShadow=D.receiveShadow,kt.setValue(z,"receiveShadow",D.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&($i.envMap.value=$e,$i.flipEnvMap.value=$e.isCubeTexture&&$e.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&C.environment!==null&&($i.envMapIntensity.value=C.environmentIntensity),ti&&(kt.setValue(z,"toneMappingExposure",b.toneMappingExposure),We.needsLights&&ue($i,Wo),de&&W.fog===!0&&ve.refreshFogUniforms($i,de),ve.refreshMaterialUniforms($i,W,q,$,p.state.transmissionRenderTarget[P.id]),lo.upload(z,X(We),$i,V)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(lo.upload(z,X(We),$i,V),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&kt.setValue(z,"center",D.center),kt.setValue(z,"modelViewMatrix",D.modelViewMatrix),kt.setValue(z,"normalMatrix",D.normalMatrix),kt.setValue(z,"modelMatrix",D.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let pi=W.uniformsGroups;for(let Sr=0,Er=pi.length;Sr<Er;Sr++){let sf=pi[Sr];Y.update(sf,xi),Y.bind(sf,xi)}}return xi}function ue(P,C){P.ambientLightColor.needsUpdate=C,P.lightProbe.needsUpdate=C,P.directionalLights.needsUpdate=C,P.directionalLightShadows.needsUpdate=C,P.pointLights.needsUpdate=C,P.pointLightShadows.needsUpdate=C,P.spotLights.needsUpdate=C,P.spotLightShadows.needsUpdate=C,P.rectAreaLights.needsUpdate=C,P.hemisphereLights.needsUpdate=C}function le(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return I},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(P,C,J){ie.get(P.texture).__webglTexture=C,ie.get(P.depthTexture).__webglTexture=J;let W=ie.get(P);W.__hasExternalTextures=!0,W.__autoAllocateDepthBuffer=J===void 0,W.__autoAllocateDepthBuffer||Pe.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(P,C){let J=ie.get(P);J.__webglFramebuffer=C,J.__useDefaultFramebuffer=C===void 0},this.setRenderTarget=function(P,C=0,J=0){T=P,R=C,I=J;let W=!0,D=null,de=!1,Ie=!1;if(P){let $e=ie.get(P);if($e.__useDefaultFramebuffer!==void 0)he.bindFramebuffer(z.FRAMEBUFFER,null),W=!1;else if($e.__webglFramebuffer===void 0)V.setupRenderTarget(P);else if($e.__hasExternalTextures)V.rebindTextures(P,ie.get(P.texture).__webglTexture,ie.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){let Ye=P.depthTexture;if($e.__boundDepthTexture!==Ye){if(Ye!==null&&ie.has(Ye)&&(P.width!==Ye.image.width||P.height!==Ye.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");V.setupDepthRenderbuffer(P)}}let Qe=P.texture;(Qe.isData3DTexture||Qe.isDataArrayTexture||Qe.isCompressedArrayTexture)&&(Ie=!0);let nt=ie.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(nt[C])?D=nt[C][J]:D=nt[C],de=!0):P.samples>0&&V.useMultisampledRTT(P)===!1?D=ie.get(P).__webglMultisampledFramebuffer:Array.isArray(nt)?D=nt[J]:D=nt,S.copy(P.viewport),w.copy(P.scissor),H=P.scissorTest}else S.copy(F).multiplyScalar(q).floor(),w.copy(ce).multiplyScalar(q).floor(),H=fe;if(he.bindFramebuffer(z.FRAMEBUFFER,D)&&W&&he.drawBuffers(P,D),he.viewport(S),he.scissor(w),he.setScissorTest(H),de){let $e=ie.get(P.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+C,$e.__webglTexture,J)}else if(Ie){let $e=ie.get(P.texture),Qe=C||0;z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,$e.__webglTexture,J||0,Qe)}g=-1},this.readRenderTargetPixels=function(P,C,J,W,D,de,Ie){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ne=ie.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ie!==void 0&&(Ne=Ne[Ie]),Ne){he.bindFramebuffer(z.FRAMEBUFFER,Ne);try{let $e=P.texture,Qe=$e.format,nt=$e.type;if(!xe.textureFormatReadable(Qe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!xe.textureTypeReadable(nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}C>=0&&C<=P.width-W&&J>=0&&J<=P.height-D&&z.readPixels(C,J,W,D,Ue.convert(Qe),Ue.convert(nt),de)}finally{let $e=T!==null?ie.get(T).__webglFramebuffer:null;he.bindFramebuffer(z.FRAMEBUFFER,$e)}}},this.readRenderTargetPixelsAsync=async function(P,C,J,W,D,de,Ie){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ne=ie.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ie!==void 0&&(Ne=Ne[Ie]),Ne){let $e=P.texture,Qe=$e.format,nt=$e.type;if(!xe.textureFormatReadable(Qe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!xe.textureTypeReadable(nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(C>=0&&C<=P.width-W&&J>=0&&J<=P.height-D){he.bindFramebuffer(z.FRAMEBUFFER,Ne);let Ye=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Ye),z.bufferData(z.PIXEL_PACK_BUFFER,de.byteLength,z.STREAM_READ),z.readPixels(C,J,W,D,Ue.convert(Qe),Ue.convert(nt),0);let pt=T!==null?ie.get(T).__webglFramebuffer:null;he.bindFramebuffer(z.FRAMEBUFFER,pt);let Pt=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await av(z,Pt,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Ye),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,de),z.deleteBuffer(Ye),z.deleteSync(Pt),de}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(P,C=null,J=0){P.isTexture!==!0&&(ia("WebGLRenderer: copyFramebufferToTexture function signature has changed."),C=arguments[0]||null,P=arguments[1]);let W=Math.pow(2,-J),D=Math.floor(P.image.width*W),de=Math.floor(P.image.height*W),Ie=C!==null?C.x:0,Ne=C!==null?C.y:0;V.setTexture2D(P,0),z.copyTexSubImage2D(z.TEXTURE_2D,J,0,0,Ie,Ne,D,de),he.unbindTexture()},this.copyTextureToTexture=function(P,C,J=null,W=null,D=0){P.isTexture!==!0&&(ia("WebGLRenderer: copyTextureToTexture function signature has changed."),W=arguments[0]||null,P=arguments[1],C=arguments[2],D=arguments[3]||0,J=null);let de,Ie,Ne,$e,Qe,nt,Ye,pt,Pt,$t=P.isCompressedTexture?P.mipmaps[D]:P.image;J!==null?(de=J.max.x-J.min.x,Ie=J.max.y-J.min.y,Ne=J.isBox3?J.max.z-J.min.z:1,$e=J.min.x,Qe=J.min.y,nt=J.isBox3?J.min.z:0):(de=$t.width,Ie=$t.height,Ne=$t.depth||1,$e=0,Qe=0,nt=0),W!==null?(Ye=W.x,pt=W.y,Pt=W.z):(Ye=0,pt=0,Pt=0);let Gn=Ue.convert(C.format),yt=Ue.convert(C.type),We;C.isData3DTexture?(V.setTexture3D(C,0),We=z.TEXTURE_3D):C.isDataArrayTexture||C.isCompressedArrayTexture?(V.setTexture2DArray(C,0),We=z.TEXTURE_2D_ARRAY):(V.setTexture2D(C,0),We=z.TEXTURE_2D),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,C.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,C.unpackAlignment);let ji=z.getParameter(z.UNPACK_ROW_LENGTH),xt=z.getParameter(z.UNPACK_IMAGE_HEIGHT),xi=z.getParameter(z.UNPACK_SKIP_PIXELS),Xs=z.getParameter(z.UNPACK_SKIP_ROWS),ti=z.getParameter(z.UNPACK_SKIP_IMAGES);z.pixelStorei(z.UNPACK_ROW_LENGTH,$t.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,$t.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,$e),z.pixelStorei(z.UNPACK_SKIP_ROWS,Qe),z.pixelStorei(z.UNPACK_SKIP_IMAGES,nt);let Wo=P.isDataArrayTexture||P.isData3DTexture,kt=C.isDataArrayTexture||C.isData3DTexture;if(P.isRenderTargetTexture||P.isDepthTexture){let $i=ie.get(P),Jo=ie.get(C),pi=ie.get($i.__renderTarget),Sr=ie.get(Jo.__renderTarget);he.bindFramebuffer(z.READ_FRAMEBUFFER,pi.__webglFramebuffer),he.bindFramebuffer(z.DRAW_FRAMEBUFFER,Sr.__webglFramebuffer);for(let Er=0;Er<Ne;Er++)Wo&&z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,ie.get(P).__webglTexture,D,nt+Er),P.isDepthTexture?(kt&&z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,ie.get(C).__webglTexture,D,Pt+Er),z.blitFramebuffer($e,Qe,de,Ie,Ye,pt,de,Ie,z.DEPTH_BUFFER_BIT,z.NEAREST)):kt?z.copyTexSubImage3D(We,D,Ye,pt,Pt+Er,$e,Qe,de,Ie):z.copyTexSubImage2D(We,D,Ye,pt,Pt+Er,$e,Qe,de,Ie);he.bindFramebuffer(z.READ_FRAMEBUFFER,null),he.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else kt?P.isDataTexture||P.isData3DTexture?z.texSubImage3D(We,D,Ye,pt,Pt,de,Ie,Ne,Gn,yt,$t.data):C.isCompressedArrayTexture?z.compressedTexSubImage3D(We,D,Ye,pt,Pt,de,Ie,Ne,Gn,$t.data):z.texSubImage3D(We,D,Ye,pt,Pt,de,Ie,Ne,Gn,yt,$t):P.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,D,Ye,pt,de,Ie,Gn,yt,$t.data):P.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,D,Ye,pt,$t.width,$t.height,Gn,$t.data):z.texSubImage2D(z.TEXTURE_2D,D,Ye,pt,de,Ie,Gn,yt,$t);z.pixelStorei(z.UNPACK_ROW_LENGTH,ji),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,xt),z.pixelStorei(z.UNPACK_SKIP_PIXELS,xi),z.pixelStorei(z.UNPACK_SKIP_ROWS,Xs),z.pixelStorei(z.UNPACK_SKIP_IMAGES,ti),D===0&&C.generateMipmaps&&z.generateMipmap(We),he.unbindTexture()},this.copyTextureToTexture3D=function(P,C,J=null,W=null,D=0){return P.isTexture!==!0&&(ia("WebGLRenderer: copyTextureToTexture3D function signature has changed."),J=arguments[0]||null,W=arguments[1]||null,P=arguments[2],C=arguments[3],D=arguments[4]||0),ia('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(P,C,J,W,D)},this.initRenderTarget=function(P){ie.get(P).__webglFramebuffer===void 0&&V.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?V.setTextureCube(P,0):P.isData3DTexture?V.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?V.setTexture2DArray(P,0):V.setTexture2D(P,0),he.unbindTexture()},this.resetState=function(){R=0,I=0,T=null,he.reset(),je.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return sr}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=dt._getDrawingBufferColorSpace(e),t.unpackColorSpace=dt._getUnpackColorSpace()}};var Br=class extends qt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new pn,this.environmentIntensity=1,this.environmentRotation=new pn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var pa=class extends On{constructor(e=null,t=1,n=1,r,s,o,a,c,l=si,h=si,u,d){super(null,o,a,c,l,h,r,s,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Vc=class extends rt{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ro=new bt,op=new bt,gc=[],ap=new ar,i_=new bt,ea=new Ge,ta=new cr,oi=class extends Ge{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Vc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<n;r++)this.setMatrixAt(r,i_)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ar),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ro),ap.copy(e.boundingBox).applyMatrix4(ro),this.boundingBox.union(ap)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new cr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ro),ta.copy(e.boundingSphere).applyMatrix4(ro),this.boundingSphere.union(ta)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,s=n.length+1,o=e*s+1;for(let a=0;a<n.length;a++)n[a]=r[o+a]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(ea.geometry=this.geometry,ea.material=this.material,ea.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ta.copy(this.boundingSphere),ta.applyMatrix4(n),e.ray.intersectsSphere(ta)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,ro),op.multiplyMatrices(n,ro),ea.matrixWorld=op,ea.raycast(e,gc);for(let o=0,a=gc.length;o<a;o++){let c=gc[o];c.instanceId=s,c.object=this,t.push(c)}gc.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Vc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new pa(new Float32Array(r*this.count),r,this.count,Bh,Oi));let s=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=r*e;s[c]=a,s.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var ma=class extends Vi{static get type(){return"LineBasicMaterial"}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new ke(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},qc=new E,Cc=new E,cp=new bt,na=new ha,vc=new cr,xu=new E,lp=new E,Mh=class extends qt{constructor(e=new et,t=new ma){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let r=1,s=t.count;r<s;r++)qc.fromBufferAttribute(t,r-1),Cc.fromBufferAttribute(t,r),n[r]=n[r-1],n[r]+=qc.distanceTo(Cc);e.setAttribute("lineDistance",new He(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,s=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),vc.copy(n.boundingSphere),vc.applyMatrix4(r),vc.radius+=s,e.ray.intersectsSphere(vc)===!1)return;cp.copy(r).invert(),na.copy(e.ray).applyMatrix4(cp);let a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let m=Math.max(0,o.start),v=Math.min(h.count,o.start+o.count);for(let y=m,f=v-1;y<f;y+=l){let p=h.getX(y),_=h.getX(y+1),M=yc(this,e,na,c,p,_);M&&t.push(M)}if(this.isLineLoop){let y=h.getX(v-1),f=h.getX(m),p=yc(this,e,na,c,y,f);p&&t.push(p)}}else{let m=Math.max(0,o.start),v=Math.min(d.count,o.start+o.count);for(let y=m,f=v-1;y<f;y+=l){let p=yc(this,e,na,c,y,y+1);p&&t.push(p)}if(this.isLineLoop){let y=yc(this,e,na,c,v-1,m);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function yc(i,e,t,n,r,s){let o=i.geometry.attributes.position;if(qc.fromBufferAttribute(o,r),Cc.fromBufferAttribute(o,s),t.distanceSqToSegment(qc,Cc,xu,lp)>n)return;xu.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(xu);if(!(c<e.near||c>e.far))return{distance:c,point:lp.clone().applyMatrix4(i.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:i}}var up=new E,hp=new E,ys=class extends Mh{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let r=0,s=t.count;r<s;r+=2)up.fromBufferAttribute(t,r),hp.fromBufferAttribute(t,r+1),n[r]=r===0?0:n[r-1],n[r+1]=n[r]+up.distanceTo(hp);e.setAttribute("lineDistance",new He(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Rh=class extends Vi{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new ke(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},dp=new bt,Ih=new ha,xc=new cr,bc=new E,xo=class extends qt{constructor(e=new et,t=new Rh){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,s=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xc.copy(n.boundingSphere),xc.applyMatrix4(r),xc.radius+=s,e.ray.intersectsSphere(xc)===!1)return;dp.copy(r).invert(),Ih.copy(e.ray).applyMatrix4(dp);let a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){let d=Math.max(0,o.start),m=Math.min(l.count,o.start+o.count);for(let v=d,y=m;v<y;v++){let f=l.getX(v);bc.fromBufferAttribute(u,f),fp(bc,f,c,r,e,t,this)}}else{let d=Math.max(0,o.start),m=Math.min(u.count,o.start+o.count);for(let v=d,y=m;v<y;v++)bc.fromBufferAttribute(u,v),fp(bc,v,c,r,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function fp(i,e,t,n,r,s,o){let a=Ih.distanceSqToPoint(i);if(a<t){let c=new E;Ih.closestPointToPoint(i,c),c.applyMatrix4(n);let l=r.ray.origin.distanceTo(c);if(l<r.near||l>r.far)return;s.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Dc=class extends On{constructor(e,t,n,r,s,o,a,c,l){super(e,t,n,r,s,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var xs=class i extends et{constructor(e=1,t=1,n=1,r=32,s=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:c};let l=this;r=Math.floor(r),s=Math.floor(s);let h=[],u=[],d=[],m=[],v=0,y=[],f=n/2,p=0;_(),o===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new He(u,3)),this.setAttribute("normal",new He(d,3)),this.setAttribute("uv",new He(m,2));function _(){let b=new E,A=new E,R=0,I=(t-e)/n;for(let T=0;T<=s;T++){let g=[],x=T/s,S=x*(t-e)+e;for(let w=0;w<=r;w++){let H=w/r,O=H*c+a,k=Math.sin(O),N=Math.cos(O);A.x=S*k,A.y=-x*n+f,A.z=S*N,u.push(A.x,A.y,A.z),b.set(k,I,N).normalize(),d.push(b.x,b.y,b.z),m.push(H,1-x),g.push(v++)}y.push(g)}for(let T=0;T<r;T++)for(let g=0;g<s;g++){let x=y[g][T],S=y[g+1][T],w=y[g+1][T+1],H=y[g][T+1];(e>0||g!==0)&&(h.push(x,S,H),R+=3),(t>0||g!==s-1)&&(h.push(S,w,H),R+=3)}l.addGroup(p,R,0),p+=R}function M(b){let A=v,R=new ot,I=new E,T=0,g=b===!0?e:t,x=b===!0?1:-1;for(let w=1;w<=r;w++)u.push(0,f*x,0),d.push(0,x,0),m.push(.5,.5),v++;let S=v;for(let w=0;w<=r;w++){let O=w/r*c+a,k=Math.cos(O),N=Math.sin(O);I.x=g*N,I.y=f*x,I.z=g*k,u.push(I.x,I.y,I.z),d.push(0,x,0),R.x=k*.5+.5,R.y=N*.5*x+.5,m.push(R.x,R.y),v++}for(let w=0;w<r;w++){let H=A+w,O=S+w;b===!0?h.push(O,O+1,H):h.push(O+1,O,H),T+=3}l.addGroup(p,T,b===!0?1:2),p+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Bc=class i extends et{constructor(e=[],t=[],n=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:r};let s=[],o=[];a(r),l(n),h(),this.setAttribute("position",new He(s,3)),this.setAttribute("normal",new He(s.slice(),3)),this.setAttribute("uv",new He(o,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function a(_){let M=new E,b=new E,A=new E;for(let R=0;R<t.length;R+=3)m(t[R+0],M),m(t[R+1],b),m(t[R+2],A),c(M,b,A,_)}function c(_,M,b,A){let R=A+1,I=[];for(let T=0;T<=R;T++){I[T]=[];let g=_.clone().lerp(b,T/R),x=M.clone().lerp(b,T/R),S=R-T;for(let w=0;w<=S;w++)w===0&&T===R?I[T][w]=g:I[T][w]=g.clone().lerp(x,w/S)}for(let T=0;T<R;T++)for(let g=0;g<2*(R-T)-1;g++){let x=Math.floor(g/2);g%2===0?(d(I[T][x+1]),d(I[T+1][x]),d(I[T][x])):(d(I[T][x+1]),d(I[T+1][x+1]),d(I[T+1][x]))}}function l(_){let M=new E;for(let b=0;b<s.length;b+=3)M.x=s[b+0],M.y=s[b+1],M.z=s[b+2],M.normalize().multiplyScalar(_),s[b+0]=M.x,s[b+1]=M.y,s[b+2]=M.z}function h(){let _=new E;for(let M=0;M<s.length;M+=3){_.x=s[M+0],_.y=s[M+1],_.z=s[M+2];let b=f(_)/2/Math.PI+.5,A=p(_)/Math.PI+.5;o.push(b,1-A)}v(),u()}function u(){for(let _=0;_<o.length;_+=6){let M=o[_+0],b=o[_+2],A=o[_+4],R=Math.max(M,b,A),I=Math.min(M,b,A);R>.9&&I<.1&&(M<.2&&(o[_+0]+=1),b<.2&&(o[_+2]+=1),A<.2&&(o[_+4]+=1))}}function d(_){s.push(_.x,_.y,_.z)}function m(_,M){let b=_*3;M.x=e[b+0],M.y=e[b+1],M.z=e[b+2]}function v(){let _=new E,M=new E,b=new E,A=new E,R=new ot,I=new ot,T=new ot;for(let g=0,x=0;g<s.length;g+=9,x+=6){_.set(s[g+0],s[g+1],s[g+2]),M.set(s[g+3],s[g+4],s[g+5]),b.set(s[g+6],s[g+7],s[g+8]),R.set(o[x+0],o[x+1]),I.set(o[x+2],o[x+3]),T.set(o[x+4],o[x+5]),A.copy(_).add(M).add(b).divideScalar(3);let S=f(A);y(R,x+0,_,S),y(I,x+2,M,S),y(T,x+4,b,S)}}function y(_,M,b,A){A<0&&_.x===1&&(o[M]=_.x-1),b.x===0&&b.z===0&&(o[M]=A/2/Math.PI+.5)}function f(_){return Math.atan2(_.z,-_.x)}function p(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}};var lr=class i extends Bc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(r,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Xc=class i extends Bc{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],r=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,r,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Yc=class i extends et{constructor(e=1,t=32,n=16,r=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:s,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new E,d=new E,m=[],v=[],y=[],f=[];for(let p=0;p<=n;p++){let _=[],M=p/n,b=0;p===0&&o===0?b=.5/t:p===n&&c===Math.PI&&(b=-.5/t);for(let A=0;A<=t;A++){let R=A/t;u.x=-e*Math.cos(r+R*s)*Math.sin(o+M*a),u.y=e*Math.cos(o+M*a),u.z=e*Math.sin(r+R*s)*Math.sin(o+M*a),v.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),f.push(R+b,1-M),_.push(l++)}h.push(_)}for(let p=0;p<n;p++)for(let _=0;_<t;_++){let M=h[p][_+1],b=h[p][_],A=h[p+1][_],R=h[p+1][_+1];(p!==0||o>0)&&m.push(M,b,R),(p!==n-1||c<Math.PI)&&m.push(b,A,R)}this.setIndex(m),this.setAttribute("position",new He(v,3)),this.setAttribute("normal",new He(y,3)),this.setAttribute("uv",new He(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var bs=class extends Vi{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new ke(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Gh,this.normalScale=new ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Ai=class extends Vi{static get type(){return"MeshPhongMaterial"}constructor(e){super(),this.isMeshPhongMaterial=!0,this.color=new ke(16777215),this.specular=new ke(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Gh,this.normalScale=new ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.combine=Oh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function _c(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function r_(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var bo=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],s=t[n-1];n:{e:{let o;t:{i:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=r,r=t[++n],e<r)break e}o=t.length;break t}if(!(e>=s)){let a=t[1];e<a&&(n=2,s=a);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(r=s,s=t[--n-1],e>=s)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(r=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,r)}return this.interpolate_(n,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=e*r;for(let o=0;o!==r;++o)t[o]=n[s+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ah=class extends bo{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:lf,endingEnd:lf}}intervalChanged_(e,t,n){let r=this.parameterPositions,s=e-2,o=e+1,a=r[s],c=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case uf:s=e,a=2*t-n;break;case hf:s=r.length-2,a=t+r[s]-r[s+1];break;default:s=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case uf:o=e,c=2*n-t;break;case hf:o=1,c=n+r[1]-r[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=o*h}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,m=this._weightNext,v=(n-t)/(r-t),y=v*v,f=y*v,p=-d*f+2*d*y-d*v,_=(1+d)*f+(-1.5-2*d)*y+(-.5+d)*v+1,M=(-1-m)*f+(1.5+m)*y+.5*v,b=m*f-m*y;for(let A=0;A!==a;++A)s[A]=p*o[h+A]+_*o[l+A]+M*o[c+A]+b*o[u+A];return s}},Th=class extends bo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(r-t),u=1-h;for(let d=0;d!==a;++d)s[d]=o[l+d]*u+o[c+d]*h;return s}},Sh=class extends bo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Ti=class{constructor(e,t,n,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=_c(t,this.TimeBufferType),this.values=_c(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:_c(e.times,Array),values:_c(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(n.interpolation=r)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Sh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Th(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ah(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Sc:t=this.InterpolantFactoryMethodDiscrete;break;case sh:t=this.InterpolantFactoryMethodLinear;break;case Gl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Sc;case this.InterpolantFactoryMethodLinear:return sh;case this.InterpolantFactoryMethodSmooth:return Gl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,s=0,o=r-1;for(;s!==r&&n[s]<e;)++s;for(;o!==-1&&n[o]>t;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,r=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(r!==void 0&&r_(r))for(let a=0,c=r.length;a!==c;++a){let l=r[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Gl,s=e.length-1,o=1;for(let a=1;a<s;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(r)c=!0;else{let u=a*n,d=u-n,m=u+n;for(let v=0;v!==n;++v){let y=t[u+v];if(y!==t[d+v]||y!==t[m+v]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let u=a*n,d=o*n;for(let m=0;m!==n;++m)t[d+m]=t[u+m]}++o}}if(s>0){e[o]=e[s];for(let a=s*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};Ti.prototype.TimeBufferType=Float32Array;Ti.prototype.ValueBufferType=Float32Array;Ti.prototype.DefaultInterpolation=sh;var _s=class extends Ti{constructor(e,t,n){super(e,t,n)}};_s.prototype.ValueTypeName="bool";_s.prototype.ValueBufferType=Array;_s.prototype.DefaultInterpolation=Sc;_s.prototype.InterpolantFactoryMethodLinear=void 0;_s.prototype.InterpolantFactoryMethodSmooth=void 0;var Eh=class extends Ti{};Eh.prototype.ValueTypeName="color";var wh=class extends Ti{};wh.prototype.ValueTypeName="number";var Fh=class extends bo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(r-t),l=e*a;for(let h=l+a;l!==h;l+=4)ft.slerpFlat(s,0,o,l-a,o,l,c);return s}},Lc=class extends Ti{InterpolantFactoryMethodLinear(e){return new Fh(this.times,this.values,this.getValueSize(),e)}};Lc.prototype.ValueTypeName="quaternion";Lc.prototype.InterpolantFactoryMethodSmooth=void 0;var Ms=class extends Ti{constructor(e,t,n){super(e,t,n)}};Ms.prototype.ValueTypeName="string";Ms.prototype.ValueBufferType=Array;Ms.prototype.DefaultInterpolation=Sc;Ms.prototype.InterpolantFactoryMethodLinear=void 0;Ms.prototype.InterpolantFactoryMethodSmooth=void 0;var Ph=class extends Ti{};Ph.prototype.ValueTypeName="vector";var pp={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},Uh=class{constructor(e,t,n){let r=this,s=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){a++,s===!1&&r.onStart!==void 0&&r.onStart(h,o,a),s=!0},this.itemEnd=function(h){o++,r.onProgress!==void 0&&r.onProgress(h,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(h){r.onError!==void 0&&r.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let m=l[u],v=l[u+1];if(m.global&&(m.lastIndex=0),m.test(h))return v}return null}}},s_=new Uh,ga=class{constructor(e){this.manager=e!==void 0?e:s_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,s){n.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};ga.DEFAULT_MATERIAL_NAME="__DEFAULT";var Nh=class extends ga{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,o=pp.get(e);if(o!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(o),s.manager.itemEnd(e)},0),o;let a=ua("img");function c(){h(),pp.add(e,this),t&&t(this),s.manager.itemEnd(e)}function l(u){h(),r&&r(u),s.manager.itemError(e),s.manager.itemEnd(e)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),s.manager.itemStart(e),a.src=e,a}};var Gc=class extends ga{constructor(e){super(e)}load(e,t,n,r){let s=new On,o=new Nh(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){s.image=a,s.needsUpdate=!0,t!==void 0&&t(s)},n,r),s}},zc=class extends qt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ke(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Wc=class extends zc{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(qt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ke(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},bu=new bt,mp=new E,gp=new E,Hh=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ot(512,512),this.map=null,this.mapPass=null,this.matrix=new bt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fa,this._frameExtents=new ot(1,1),this._viewportCount=1,this._viewports=[new Tt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;mp.setFromMatrixPosition(e.matrixWorld),t.position.copy(mp),gp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(gp),t.updateMatrixWorld(),bu.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(bu),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(bu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var $h=class extends Hh{constructor(){super(new vo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},va=class extends zc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(qt.DEFAULT_UP),this.updateMatrix(),this.target=new qt,this.shadow=new $h}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Jh="\\[\\]\\.:\\/",o_=new RegExp("["+Jh+"]","g"),jh="[^"+Jh+"]",a_="[^"+Jh.replace("\\.","")+"]",c_=/((?:WC+[\/:])*)/.source.replace("WC",jh),l_=/(WCOD+)?/.source.replace("WCOD",a_),u_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",jh),h_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",jh),d_=new RegExp("^"+c_+l_+u_+h_+"$"),f_=["material","materials","bones","map"],kh=class{constructor(e,t,n){let r=n||Bt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=n.length;r!==s;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Bt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(o_,"")}static parseTrackName(e){let t=d_.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=n.nodeName.substring(r+1);f_.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[r];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+r+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Bt.Composite=kh;Bt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Bt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Bt.prototype.GetterByBindingType=[Bt.prototype._getValue_direct,Bt.prototype._getValue_array,Bt.prototype._getValue_arrayElement,Bt.prototype._getValue_toArray];Bt.prototype.SetterByBindingTypeAndVersioning=[[Bt.prototype._setValue_direct,Bt.prototype._setValue_direct_setNeedsUpdate,Bt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Bt.prototype._setValue_array,Bt.prototype._setValue_array_setNeedsUpdate,Bt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Bt.prototype._setValue_arrayElement,Bt.prototype._setValue_arrayElement_setNeedsUpdate,Bt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Bt.prototype._setValue_fromArray,Bt.prototype._setValue_fromArray_setNeedsUpdate,Bt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var KM=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var p_=new E(0,1,0),m_=new E(0,0,1),Zh=[{id:"kepler",name:"Kepler Reach",gate:"Kepler",type:"Ocean world",color:"#70cfff",code:"KR\u201301",safeSpawn:[0,0,0],celestial:{sunDir:[-.351,.085,-1],keyDir:[-.85,.56,-.72],keyColor:16769726,hemiSky:12377343,hemiGround:3890565,planetBounce:2388930},gates:[{id:"k-v",to:"vesper",pos:[2040,490,-7130],yaw:-.73,scale:11},{id:"k-u",to:"umbra",pos:[-7900,1140,3840],yaw:1.62,scale:10}]},{id:"vesper",name:"Vesper Drift",gate:"Vesper",type:"Ringed giant",color:"#ffc17f",code:"VD\u201302",safeSpawn:[0,0,0],celestial:{sunDir:[.61,.21,-1],keyDir:[.85,.56,-.72],keyColor:16768167,hemiSky:12568284,hemiGround:7032888,planetBounce:14256700},gates:[{id:"v-u",to:"umbra",pos:[1870,-530,-8610],yaw:.34,scale:12},{id:"v-k",to:"kepler",pos:[6240,-890,3830],yaw:-1.62,scale:10}]},{id:"umbra",name:"Umbra Expanse",gate:"Umbra",type:"Iron desert",color:"#ef8b88",code:"UE\u201303",safeSpawn:[0,0,0],celestial:{sunDir:[-.59,-.044,-1],keyDir:[-.85,.56,-.72],keyColor:16761258,hemiSky:14994175,hemiGround:7221561,planetBounce:12075064},gates:[{id:"u-k",to:"kepler",pos:[-2150,-580,-6240],yaw:.82,scale:9},{id:"u-v",to:"vesper",pos:[-5420,1350,7320],yaw:2.92,scale:11}]}];function Op(i,e){if(!Array.isArray(i)||i.length!==3||!i.every(Number.isFinite))throw new Error(`Invalid vec3 for ${e}`)}function g_(i=Zh){if(!Array.isArray(i)||i.length===0)throw new Error("Route graph requires at least one sector");let e=new Map,t=new Map,n=new Set;i.forEach((u,d)=>{if(!u||typeof u.id!="string"||!u.id.trim())throw new Error(`Sector at index ${d} requires a non-empty string id`);if(e.has(u.id))throw new Error(`Duplicate sector id: ${u.id}`);let m=u.safeSpawn||[0,0,0];if(Op(m,`sector ${u.id}.safeSpawn`),!Array.isArray(u.gates)||u.gates.length===0)throw new Error(`Sector ${u.id} must define at least one outbound gate`);t.set(u.id,d),e.set(u.id,u)});let r=i.map((u,d)=>{let m=u.gates.map((v,y)=>{if(!v||typeof v.id!="string"||!v.id.trim())throw new Error(`Gate ${y} in sector ${u.id} requires a non-empty string id`);if(n.has(v.id))throw new Error(`Duplicate gate id: ${v.id}`);if(n.add(v.id),!t.has(v.to))throw new Error(`Gate ${v.id} references unknown destination sector: ${v.to}`);if(v.to===u.id)throw new Error(`Gate ${v.id} cannot target its own sector (${u.id})`);if(Op(v.pos,`gate ${v.id}.pos`),!Number.isFinite(v.yaw))throw new Error(`Gate ${v.id} requires finite yaw`);if(!Number.isFinite(v.scale)||v.scale<=0)throw new Error(`Gate ${v.id} requires positive finite scale`);let f=new E(v.pos[0],v.pos[1],v.pos[2]),p=m_.clone().applyAxisAngle(p_,v.yaw).normalize(),_=t.get(v.to);return Object.freeze({id:v.id,from:u.id,fromIndex:d,to:v.to,toIndex:_,pos:f,yaw:v.yaw,scale:v.scale,axis:p,apertureRadius:73*v.scale,rimOuterRadius:102*v.scale,rimHalfDepth:16*v.scale})});return Object.freeze({index:d,id:u.id,name:u.name||u.id,gate:u.gate||u.name||u.id,type:u.type||"Sector",color:u.color||"#70cfff",code:u.code||`SC\u20130${d+1}`,safeSpawn:new E(...u.safeSpawn||[0,0,0]),celestial:u.celestial||Zh[0].celestial,gates:Object.freeze(m)})}),s=new Set([0]),o=[0];for(;o.length;){let u=o.shift();for(let d of r[u].gates)s.has(d.toIndex)||(s.add(d.toIndex),o.push(d.toIndex))}if(s.size!==r.length){let u=r.filter((d,m)=>!s.has(m)).map(d=>d.id);throw new Error(`Unreachable sectors in route graph: ${u.join(", ")}`)}let a=new Map(r.map(u=>[u.id,u])),c=r.map(u=>({id:u.id,name:u.name,gate:u.gate,type:u.type,color:u.color,code:u.code})),l=r.map(u=>u.gates),h=l[0];return Object.freeze({sectors:Object.freeze(r),sectorById:a,indexById:t,worlds:c,routes:l,stops:h,getSector(u){return typeof u=="string"?a.get(u)||null:r[u]||null},resolveDestination(u,d){let m=r[u];if(!m)throw new RangeError(`Invalid sector index: ${u}`);let v=m.gates[d];if(!v)throw new RangeError(`Invalid gate index ${d} for sector ${m.id}`);return v.toIndex}})}var Ut=g_(Zh);function ur(i){let e=i>>>0;return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}var v_=i=>Math.max(0,Math.min(1,i)),y_=new E(0,0,1),gi=512,Vp=761,Kc=1.05,Qc=10;function qp(i,e,t){return`${i},${e},${t}`}function x_(i){let e=new Map;for(let r=0;r<i.length;r++){let s=i[r],o=s.r*Kc+Qc+20,a=Math.floor((s.pos.x-o)/gi),c=Math.floor((s.pos.x+o)/gi),l=Math.floor((s.pos.y-o)/gi),h=Math.floor((s.pos.y+o)/gi),u=Math.floor((s.pos.z-o)/gi),d=Math.floor((s.pos.z+o)/gi);for(let m=a;m<=c;m++)for(let v=l;v<=h;v++)for(let y=u;y<=d;y++){let f=qp(m,v,y),p=e.get(f);p||(p=[],e.set(f,p)),p.push(s)}}let t=new Set,n=[];return function(s,o,a=0){t.clear(),n.length=0;let c=Math.floor((Math.min(s.x,o.x)-a)/gi),l=Math.floor((Math.max(s.x,o.x)+a)/gi),h=Math.floor((Math.min(s.y,o.y)-a)/gi),u=Math.floor((Math.max(s.y,o.y)+a)/gi),d=Math.floor((Math.min(s.z,o.z)-a)/gi),m=Math.floor((Math.max(s.z,o.z)+a)/gi);for(let v=c;v<=l;v++)for(let y=h;y<=u;y++)for(let f=d;f<=m;f++){let p=e.get(qp(v,y,f));if(p)for(let _=0;_<p.length;_++){let M=p[_];t.has(M.index)||(t.add(M.index),n.push(M))}}return n.length>1&&n.sort((v,y)=>v.index-y.index),n}}function Kh(i=Ut){let e=ur(Vp),t=i.stops,n=(a,c,l,h)=>({basePos:new E(a,c,l),r:h,spin:(e()-.5)*.085,angles:[e()*6,e()*6,e()*6]}),r=[n(1160,-255,-1530,90),n(880,-386,-2080,53),n(-870,-119,-1420,36),n(-1744,60,-3710,51),n(2480,820,-3370,102),n(980,-178,-1580,19)];for(let a=0;a<85;a++){let c=e(),l=1600+e()*8e3,h=.32+.76*c,u=-.29+c*.29+(e()-.44)*.26;r.push(n(h*l,u*l,-l,(9e-4+.012*e()**4)*l))}for(let a=0;a<290;a++){let c=e()*6.283,l=1200+e()*11200,h=Math.cos(c)*l,u=Math.sin(c)*l,d=(e()-.5)*l*.64;u<0&&h>u*.91&&h<-u*.91||t.some(m=>Math.hypot(m.pos.x-h,m.pos.z-u)<1800)||r.push(n(h,d,u,7+e()**3*135))}let s=[0,2.45,.95],o=i.sectors.map((a,c)=>{let l=c<s.length?s[c]:c*1.17%(Math.PI*2),h=r.map((u,d)=>{let m=u.basePos.clone().applyAxisAngle(y_,l);c>0&&(m.x*=1.1,m.y*=.85,c===2&&d<6&&(m.y*=-.57));for(let v of a.gates){let y=v.pos.lengthSq();y>0&&(v.pos.clone().multiplyScalar(v_(m.dot(v.pos)/y)).distanceTo(m)<u.r+220||m.distanceTo(v.pos)<1400)&&(m.y+=2300)}return Object.freeze({id:`${a.id}.rock.${String(d).padStart(3,"0")}`,index:d,pos:Object.freeze(m),r:u.r,collisionRadius:u.r*Kc+Qc,spin:u.spin,angles:Object.freeze([...u.angles])})});return Object.freeze({sectorId:a.id,rocks:Object.freeze(h),querySegment:x_(h)})});return Object.freeze({seed:Vp,count:r.length,bySector:Object.freeze(o),forSector(a){return o[a]||o[0]}})}var Yr=Kh(Ut);var ya=1e-6,b_=1e-9,el=new E,Rs=new E,Io=new E,tl=new E,Si=new E;function Qh(i,e,t,n){el.subVectors(i,t),Rs.subVectors(e,i);let r=Rs.lengthSq(),s=n*n,o=el.lengthSq(),a=o-s;if(a<=ya*Math.max(1,s)){let m=Math.sqrt(o);return m<ya?(r>1e-12?Si.copy(Rs).normalize().negate():Si.set(0,0,1),{t:0,normal:Si.clone(),overlap:!0}):(Si.copy(el).divideScalar(m),r>1e-12&&Rs.dot(Si)>ya?null:{t:0,normal:Si.clone(),overlap:!0})}if(r<=1e-12)return null;let c=el.dot(Rs);if(c>=0)return null;let l=c*c-r*a;if(l<-b_*r)return null;let h=Math.sqrt(Math.max(0,l)),u=(-c-h)/r;if(u<0||u>1)return null;Io.copy(i).addScaledVector(Rs,u),Si.subVectors(Io,t);let d=Si.length();return d<ya?Si.copy(Rs).normalize().negate():Si.divideScalar(d),{t:u,normal:Si.clone(),overlap:!1}}function __(i,e,t,n){let r=tl.subVectors(i,t.pos).dot(t.axis),s=tl.subVectors(e,t.pos).dot(t.axis),o=t.rimHalfDepth??16*t.scale,a=23*t.scale;if(Math.abs(r)>a&&Math.abs(s)>a&&r*s>0)return null;if(r*s<=0&&r!==s){let y=r/(r-s);if(y>=0&&y<=1){Io.lerpVectors(i,e,y);let f=Io.distanceTo(t.pos)/t.scale;if(f<73)return{kind:"gate-jump",t:y,gateIndex:n,id:t.id||`gate.${n}`,normal:t.axis.clone().multiplyScalar(r<0?-1:1)};if(f<102){let p=s-r,_=r<0?-1:1;return{kind:"gate-rim",t:Math.abs(r)<=o?0:Math.max(0,Math.min(1,(_*o-r)/p)),gateIndex:n,id:t.id||`gate.${n}`,sideSign:_,normal:t.axis.clone().multiplyScalar(_)}}}}let c=s-r,l=0,h=1;if(Math.abs(c)<1e-12){if(Math.abs(r)>=o)return null}else{let y=(-o-r)/c,f=(o-r)/c;if(l=Math.max(0,Math.min(y,f)),h=Math.min(1,Math.max(y,f)),l>h)return null}let u=y=>{Io.lerpVectors(i,e,y);let f=tl.subVectors(Io,t.pos).dot(t.axis);return tl.addScaledVector(t.axis,-f).length()/t.scale},d=r<0?-1:1,m=u(l);if(m>=73&&m<102&&!(l===0&&d*c>ya))return{kind:"gate-rim",t:l,gateIndex:n,id:t.id||`gate.${n}`,sideSign:d,normal:t.axis.clone().multiplyScalar(d)};let v=u(h);if(v>=73&&v<102){let y=l,f=h;for(let p=0;p<10;p++){let _=(y+f)*.5,M=u(_);M>=73&&M<102?f=_:y=_}return{kind:"gate-rim",t:f,gateIndex:n,id:t.id||`gate.${n}`,sideSign:d,normal:t.axis.clone().multiplyScalar(d)}}return null}function Cp(i,e,t,n,r={}){let s=r.radiusFactor??Kc,o=r.shipMargin??Qc,a=null,c=l=>{if(l){if(!a||l.t<a.t-1e-9){a=l;return}Math.abs(l.t-a.t)<=1e-9&&String(l.id)<String(a.id)&&(a=l)}};if(t)for(let l=0;l<t.length;l++){let h=t[l],u=h.collisionRadius??h.r*s+o,d=Qh(i,e,h.pos,u);d&&c({kind:"rock",t:d.t,id:h.id||`rock.${l}`,normal:d.normal,overlap:d.overlap,rock:h,radius:u})}if(n)for(let l=0;l<n.length;l++){let h=__(i,e,n[l],l);h&&c(h)}return a}var ed=new E,Ao=new E,xa=new E,ba=new E,td=new ft,nd=new pn(0,0,0,"YXZ"),_a=180/Math.PI;function qi(i,e=Ut){let t=e.sectors[i.sector]||e.sectors[0],n=t.gates[i.targetIndex]||t.gates[0],r=e.sectors[n.toIndex]||e.sectors[0];ed.set(0,0,-1).applyQuaternion(i.q),td.copy(i.q).invert(),nd.setFromQuaternion(i.q,"YXZ"),Ao.subVectors(n.pos,i.pos);let s=Ao.length(),o=0;s>1e-6&&(o=i.vel.dot(Ao)/s);let a=o>1?s/o:null,c=(Math.atan2(ed.x,-ed.z)*_a+360)%360,l=(Math.atan2(Ao.x,-Ao.z)*_a+360)%360;xa.copy(Ao),s>1e-6&&xa.divideScalar(s),xa.applyQuaternion(td);let h=Math.atan2(xa.x,-xa.z)*_a,u=i.vel.length();u>.5?ba.copy(i.vel).divideScalar(u).applyQuaternion(td):ba.set(0,0,-1);let d=i.jump>0?"jump":i.auto?"auto":i.assist?"coupled":"decoupled";return{tick:i.tickIndex||0,sectorIndex:i.sector,sectorId:t.id,sectorName:t.name,targetIndex:i.targetIndex,targetId:n.id,targetKind:"gate",targetName:r.gate+" Gate",targetGateLabel:r.gate,destSectorIndex:n.toIndex,destSectorId:r.id,targetPos:[n.pos.x,n.pos.y,n.pos.z],targetScale:n.scale,rangeM:s,closureMps:o,etaSec:a,headingDeg:c,bearingDeg:l,pitchDeg:nd.x*_a,rollDeg:(nd.z+i.bank)*_a,relativeBearingDeg:h,speedMps:u,progradeLocal:[ba.x,ba.y,ba.z],flightMode:d,assist:i.assist!==!1,blockedReason:i.blockedReason||null}}var Dp=120,Bp=1/Dp,M_=.1,R_=12,Ci=(i,e,t)=>i+(e-i)*t;function Ma(i){return{tick:i.tickIndex,sector:i.sector,targetIndex:i.targetIndex,pos:i.pos.clone(),vel:i.vel.clone(),q:i.q.clone(),rate:i.rate.clone(),throttle:i.throttle,speed:i.speed,boost:i.boost,charge:i.charge,bank:i.bank,shake:i.shake,jump:i.jump,warp:i.warp,airbrake:i.airbrake,auto:i.auto,assist:i.assist,jumps:i.jumps,nearestRockDist:i.nearestRockDist,rcs:{...i.rcs},nav:i.nav}}function id(i,e,t,n){let r=i&&i.sector===e.sector&&i.jumps===e.jumps,s=r?Math.max(0,Math.min(1,t)):1;return n||(n={pos:new E,vel:new E,q:new ft,rate:new E,rcs:{pitch:0,yaw:0,roll:0,strafeX:0,strafeY:0,brake:0}}),n.tick=e.tick,n.sector=e.sector,n.targetIndex=e.targetIndex,r?(n.pos.lerpVectors(i.pos,e.pos,s),n.vel.lerpVectors(i.vel,e.vel,s),n.q.slerpQuaternions(i.q,e.q,s),n.rate.lerpVectors(i.rate,e.rate,s),n.throttle=Ci(i.throttle,e.throttle,s),n.speed=Ci(i.speed,e.speed,s),n.boost=Ci(i.boost,e.boost,s),n.charge=Ci(i.charge,e.charge,s),n.bank=Ci(i.bank,e.bank,s),n.shake=Ci(i.shake,e.shake,s),n.jump=Ci(i.jump,e.jump,s),n.warp=Ci(i.warp,e.warp,s),n.airbrake=Ci(i.airbrake,e.airbrake,s),n.nearestRockDist=Ci(i.nearestRockDist,e.nearestRockDist,s)):(n.pos.copy(e.pos),n.vel.copy(e.vel),n.q.copy(e.q),n.rate.copy(e.rate),n.throttle=e.throttle,n.speed=e.speed,n.boost=e.boost,n.charge=e.charge,n.bank=e.bank,n.shake=e.shake,n.jump=e.jump,n.warp=e.warp,n.airbrake=e.airbrake,n.nearestRockDist=e.nearestRockDist),n.auto=e.auto,n.assist=e.assist,n.jumps=e.jumps,n.rcs.pitch=e.rcs.pitch,n.rcs.yaw=e.rcs.yaw,n.rcs.roll=e.rcs.roll,n.rcs.strafeX=e.rcs.strafeX,n.rcs.strafeY=e.rcs.strafeY,n.rcs.brake=e.rcs.brake,n.nav=e.nav,n}var nl=class{constructor(e,t={}){this.flight=e,this.dt=t.dt||Bp,this.maxFrameDt=t.maxFrameDt||M_,this.maxSteps=t.maxSteps||R_,this.accumulator=0,this.simTime=0,this.totalTicks=0,this.droppedSeconds=0,this.cappedFrames=0,this.prev=Ma(e),this.curr=Ma(e),this.renderPose=id(this.prev,this.curr,1)}snap(){this.accumulator=0,this.prev=Ma(this.flight),this.curr=Ma(this.flight),id(this.prev,this.curr,1,this.renderPose)}advance(e,t,n=null){let r=Number.isFinite(e)&&e>0?e:0;r>this.maxFrameDt&&(this.droppedSeconds+=r-this.maxFrameDt);let s=Math.min(this.maxFrameDt,r);this.accumulator+=s;let o=0;for(;this.accumulator+1e-9>=this.dt&&o<this.maxSteps;){this.prev=this.curr;let c=typeof t=="function"?t(this.totalTicks):t;this.flight.tick(this.dt,c),this.simTime+=this.dt,n&&n(this.dt,this.simTime,c,this.totalTicks),this.curr=Ma(this.flight),this.accumulator=Math.max(0,this.accumulator-this.dt),this.totalTicks++,o++}o===this.maxSteps&&this.accumulator>this.dt&&(this.droppedSeconds+=this.accumulator-this.dt,this.accumulator=0,this.cappedFrames++);let a=this.accumulator/this.dt;return id(this.prev,this.curr,a,this.renderPose),{steps:o,alpha:a,simTime:this.simTime+this.accumulator,pose:this.renderPose}}};var Ei=Ut.worlds,xR=Ut.routes,bR=Ut.stops,ht=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),Wt=(i,e,t,n)=>mt.damp(i,e,t,n),I_=new E(1,0,0),Xp=new E(0,1,0),A_=new E(0,0,1),T_=new E,Ra=new E,rd=new E,sd=new E,To=new E,il=new E,Vn=new E,S_=new E,Lr=new E,Ia=new ft,Yp=new ft,E_=new bt,w_=i=>i<0?-1:1,Lp=680,rl=1650,sl=2.65,Gp=140,F_=320,P_=780,zp=95,U_=.002,Wp=4;function Di(i){return i>=1e3?(i/1e3).toFixed(i>99999?1:2)+" km":Math.round(i)+" m"}var ol=class{constructor(e=()=>{},t={}){this.cue=typeof e=="function"?e:()=>{},this.onEvent=typeof t.onEvent=="function"?t.onEvent:null,this.graph=t.graph||Ut,this.rockCatalog=t.rockCatalog||(t.graph?Kh(this.graph):Yr),this.runId=t.runId||"voyage-1",this.tickIndex=0,this.eventSeq=0,this.contactBudgetExhausted=0,this.pos=new E,this.vel=new E,this.q=new ft,this.rate=new E,this.rcs={pitch:0,yaw:0,roll:0,strafeX:0,strafeY:0,brake:0},this.jumps=0,this.assist=!0,this.reset(0)}emit(e,t=null,n=null){this.eventSeq++,this.onEvent&&this.onEvent({runId:this.runId,tick:this.tickIndex,seq:this.eventSeq,kind:e,subjectId:t,version:1,payload:n}),this.cue(e)}reset(e=this.sector){let t=e>=0&&e<this.graph.sectors.length?e:0;this.sector=t;let n=this.graph.sectors[t].safeSpawn;this.pos.copy(n),this.vel.set(0,0,0),this.q.identity(),this.rate.set(0,0,0),this.throttle=this.speed=this.boost=this.bank=this.shake=this.airbrake=0,this.charge=1,this.depleted=this.auto=this.close=!1,this.stage=null,this.blockedReason=null,this.jump=0,this.targetIndex=0,this.warp=0,this.nearestRockDist=9999,this.lastImpact=null,this.rcs.pitch=this.rcs.yaw=this.rcs.roll=this.rcs.strafeX=this.rcs.strafeY=this.rcs.brake=0,this.nav=qi(this,this.graph)}cloneState(){return{sector:this.sector,pos:this.pos.toArray(),vel:this.vel.toArray(),q:this.q.toArray(),rate:this.rate.toArray(),throttle:this.throttle,speed:this.speed,boost:this.boost,charge:this.charge,bank:this.bank,shake:this.shake,airbrake:this.airbrake,depleted:this.depleted,auto:this.auto,assist:this.assist,close:this.close,stage:this.stage?this.stage.toArray():null,blockedReason:this.blockedReason,jump:this.jump,targetIndex:this.targetIndex,warp:this.warp,jumps:this.jumps,tickIndex:this.tickIndex}}restoreState(e){this.sector=e.sector,this.pos.fromArray(e.pos),this.vel.fromArray(e.vel),this.q.fromArray(e.q).normalize(),this.rate.fromArray(e.rate),this.throttle=e.throttle,this.speed=e.speed,this.boost=e.boost,this.charge=e.charge,this.bank=e.bank,this.shake=e.shake,this.airbrake=e.airbrake||0,this.depleted=e.depleted,this.auto=e.auto,this.assist=e.assist!==!1,this.close=e.close,this.stage=e.stage?new E().fromArray(e.stage):null,this.blockedReason=e.blockedReason||null,this.jump=e.jump,this.targetIndex=e.targetIndex,this.warp=e.warp,this.jumps=e.jumps,this.tickIndex=e.tickIndex??this.tickIndex,this.nav=qi(this,this.graph)}get gates(){return this.graph.routes[this.sector]}get gate(){return this.gates[this.targetIndex]}get distance(){return this.pos.distanceTo(this.gate.pos)}get sectorInfo(){return this.graph.sectors[this.sector]}dest(e=this.targetIndex){return this.graph.resolveDestination(this.sector,e)}setAssist(e){let t=!!e;this.assist!==t&&(this.assist=t,this.emit("select",t?"flight-assist-on":"flight-assist-off"),this.nav=qi(this,this.graph))}select(e){this.jump||e<0||e>=this.gates.length||(this.targetIndex=e,this.close=!1,this.stage=null,this.blockedReason=null,this.emit("select",this.gate.id),this.auto&&this.autopilot(!0),this.nav=qi(this,this.graph))}autopilot(e){if(!this.jump){if(this.auto=!!e,this.stage=null,this.blockedReason=null,this.auto){let t=this.gate,n=Vn.subVectors(this.pos,t.pos),r=n.dot(t.axis);Math.abs(r)<Math.min(2200,n.length()*.52)&&(this.stage=t.pos.clone().addScaledVector(t.axis,w_(r)*1800))}this.emit(this.auto?"engage":"disengage",this.gate.id),this.nav=qi(this,this.graph)}}_avoidanceBias(e,t){let n=this.rockCatalog.forSector(this.sector),r=this.pos.distanceTo(e),s=Math.min(1800,Math.max(0,r-260));if(s<80)return null;Lr.copy(this.pos).addScaledVector(t,s);let o=n.querySegment(this.pos,Lr,180),a=1/0,c=null;for(let h=0;h<o.length;h++){let u=o[h];Vn.subVectors(u.pos,this.pos);let d=Vn.dot(t);if(d<=0||d>=s)continue;let m=Vn.lengthSq()-d*d,v=u.collisionRadius+38;m<v*v&&d<a&&(a=d,c=u)}if(!c)return null;Vn.subVectors(this.pos,c.pos),Vn.addScaledVector(t,-Vn.dot(t)),Vn.lengthSq()<1e-4?Vn.set(0,1,0):Vn.normalize();let l=ht(1-a/s,.2,1);return S_.copy(t).addScaledVector(Vn,.65*l).normalize()}tick(e,t={}){if(this.tickIndex++,this.jump){let _=this.jump;if(this.jump+=e,this.warp=Math.sin(Math.PI*ht(this.jump/sl)),_<sl*.5&&this.jump>=sl*.5){let M=this.jump,b=this.dest(),A=this.assist;this.reset(b),this.assist=A,this.jump=M,this.warp=1,this.jumps++,this.emit("arrive",this.graph.sectors[b].id)}this.jump>=sl&&(this.jump=this.warp=0),this.nav=qi(this,this.graph);return}let{yaw:n=0,pitch:r=0,roll:s=0,thrust:o=0,strafeX:a=0,strafeY:c=0,boost:l=!1,brake:h=!1,matchVel:u=!1}=t,d=!!(n||r||s||o||a||c||l||h||u);if(this.auto&&d&&this.autopilot(!1),this.shake=Wt(this.shake,0,5,e),this.airbrake=Wt(this.airbrake,h?1:0,10,e),this.auto){if(this.distance<.001){this.jump=.001,this.auto=!1,this.emit("jump",this.gate.id),this.nav=qi(this,this.graph);return}this.stage&&this.pos.distanceTo(this.stage)<240&&(this.stage=null);let _=this.stage||this.gate.pos;To.subVectors(_,this.pos).normalize();let M=this._avoidanceBias(_,To);M&&To.copy(M),Ia.setFromRotationMatrix(E_.lookAt(T_,To,Xp));let b=ht((Ra.set(0,0,-1).applyQuaternion(this.q).dot(To)-.55)/.45);Yp.copy(this.q).invert();let A=Vn.copy(To).applyQuaternion(Yp).x;this.q.rotateTowards(Ia,1.5*e),this.rate.set(0,0,0),this.bank=Wt(this.bank,-A*.47,4,e),this.throttle=b*(this.stage?.68:1),this.rcs.pitch=this.rcs.yaw=this.rcs.roll=this.rcs.strafeX=this.rcs.strafeY=this.rcs.brake=0}else this.rate.x=Wt(this.rate.x,r*1.05,7,e),this.rate.y=Wt(this.rate.y,-n*1.18,7,e),this.rate.z=Wt(this.rate.z,s*1.55,8,e),this.q.multiply(Ia.setFromAxisAngle(I_,this.rate.x*e)).multiply(Ia.setFromAxisAngle(Xp,this.rate.y*e)).multiply(Ia.setFromAxisAngle(A_,this.rate.z*e)).normalize(),this.bank=Wt(this.bank,this.rate.y*.43,5,e),this.throttle=ht(this.throttle+o*e*.58,-.32,1),this.rcs.pitch=r,this.rcs.yaw=n,this.rcs.roll=s,this.rcs.strafeX=a,this.rcs.strafeY=c,this.rcs.brake=h||u?1:0;let m=!!(h||u);m&&(this.throttle=0),!l&&this.charge>.15&&(this.depleted=!1);let v=!!(l&&!this.depleted&&!m);if(this.charge=ht(this.charge+e*(v?-.216:.1)),this.charge===0&&(this.depleted=!0),this.boost=Wt(this.boost,+v,m?10:4.5,e),Ra.set(0,0,-1).applyQuaternion(this.q),rd.set(1,0,0).applyQuaternion(this.q),sd.set(0,1,0).applyQuaternion(this.q),this.assist||this.auto){let _=mt.lerp(this.throttle*Lp,rl,this.boost);il.copy(Ra).multiplyScalar(_),!this.auto&&(a||c)&&(il.addScaledVector(rd,a*Gp),il.addScaledVector(sd,c*Gp)),this.vel.lerp(il,1-Math.exp(-e*(m?6:this.auto?4:2.7))),!_&&!a&&!c&&this.vel.lengthSq()<.1&&this.vel.set(0,0,0)}else if(m)this.vel.multiplyScalar(Math.exp(-e*6)),this.vel.lengthSq()<.1&&this.vel.set(0,0,0);else{this.throttle&&this.vel.addScaledVector(Ra,this.throttle*F_*e),this.boost>.01&&this.vel.addScaledVector(Ra,this.boost*P_*e),a&&this.vel.addScaledVector(rd,a*zp*e),c&&this.vel.addScaledVector(sd,c*zp*e);let _=mt.lerp(Lp,rl,this.boost),M=this.vel.length();M>_&&(this.throttle||this.boost>.01||a||c)&&M>rl&&this.vel.multiplyScalar(rl/M)}this.speed=this.vel.length(),this.distance<2600&&!this.close&&(this.close=!0,this.emit("approach",this.gate.id));let y=this.rockCatalog.forSector(this.sector),f=e,p=9999;for(let _=0;_<Wp&&f>1e-7;_++){Lr.copy(this.pos).addScaledVector(this.vel,f);let M=y.querySegment(this.pos,Lr,140);for(let A=0;A<M.length;A++){let R=this.pos.distanceTo(M[A].pos)-M[A].r;R<p&&(p=R)}let b=Cp(this.pos,Lr,M,this.gates);if(!b){this.pos.copy(Lr),f=0;break}if(b.kind==="gate-jump"){this.pos.lerpVectors(this.pos,Lr,b.t),this.targetIndex=b.gateIndex,this.jump=.001,this.auto=!1,this.emit("jump",b.id),this.nav=qi(this,this.graph);return}if(b.kind==="rock"){let{rock:A,normal:R,radius:I}=b;if(this.pos.copy(A.pos).addScaledVector(R,I+U_),R.dot(this.vel)<0&&this.vel.reflect(R).multiplyScalar(.42),this.speed=this.vel.length(),this.auto){let g=Vn.copy(R).cross(this.gate.axis);g.lengthSq()<1e-5&&g.set(0,1,0),this.stage=this.pos.clone().addScaledVector(g.normalize(),I*2+130)}this.shake<.2&&this.emit("alert",b.id),this.shake=.66,this.boost=0,this.throttle=0,this.lastImpact={kind:"rock",id:b.id,tick:this.tickIndex},f=b.overlap?0:f*Math.max(0,1-b.t),_===Wp-1&&f>1e-5&&this.contactBudgetExhausted++;continue}if(b.kind==="gate-rim"){let A=this.gates[b.gateIndex],R=Vn.subVectors(this.pos,A.pos).dot(A.axis);this.pos.lerpVectors(this.pos,Lr,b.t);let I=Vn.subVectors(this.pos,A.pos).dot(A.axis);this.pos.addScaledVector(A.axis,b.sideSign*A.scale*18-I),(A.axis.dot(this.vel)*b.sideSign<0||Math.abs(R)<A.scale*16)&&this.vel.reflect(A.axis).multiplyScalar(.2),this.speed=this.vel.length(),this.throttle=0,this.boost=0,this.depleted=!0,this.shake=1,this.lastImpact={kind:"gate-rim",id:b.id,tick:this.tickIndex},this.emit("alert",b.id),this.auto&&this.autopilot(!0),f=0;break}}this.nearestRockDist=p,this.distance<2600&&!this.close&&(this.close=!0,this.emit("approach",this.gate.id)),this.distance>3100&&(this.close=!1),this.nav=qi(this,this.graph)}};var Kp="umbra",ci=2,_t=Object.freeze(new E(-4200,1450,-9600)),Mt=1600,Jt=.0014,dr=1800,Aa=1.62,As=14,wi=new E(.32,.72,.616).normalize(),hr=new E(-.36,.34,.869).normalize(),Jp=[{dir:new E(.18,.62,.763).normalize(),rad:.24,depth:82,rim:22},{dir:new E(-.48,.55,.683).normalize(),rad:.19,depth:64,rim:18},{dir:new E(.64,.36,.678).normalize(),rad:.21,depth:70,rim:19},{dir:new E(-.15,-.58,.801).normalize(),rad:.28,depth:95,rim:26},{dir:new E(.76,-.22,-.611).normalize(),rad:.26,depth:86,rim:24},{dir:new E(-.72,.14,-.68).normalize(),rad:.22,depth:72,rim:20},{dir:new E(.05,.94,.337).normalize(),rad:.15,depth:48,rim:14},{dir:new E(.45,-.45,.771).normalize(),rad:.14,depth:44,rim:13}],N_=i=>i<0?0:i>1?1:i,al=(i,e,t)=>{let n=N_((t-i)/(e-i));return n*n*(3-2*n)};function Gr(i,e,t){let n=Math.imul(i,374761393)+Math.imul(e,668265263)+Math.imul(t,2147483647);return n=(n^n>>>13)>>>0,n=Math.imul(n,1274126177)>>>0,((n^n>>>16)>>>0)/4294967296}function Qp(i,e,t){let n=Math.floor(i),r=Math.floor(e),s=Math.floor(t),o=i-n,a=e-r,c=t-s,l=o*o*(3-2*o),h=a*a*(3-2*a),u=c*c*(3-2*c),d=Gr(n,r,s),m=Gr(n+1,r,s),v=Gr(n,r+1,s),y=Gr(n+1,r+1,s),f=Gr(n,r,s+1),p=Gr(n+1,r,s+1),_=Gr(n,r+1,s+1),M=Gr(n+1,r+1,s+1),b=d+(m-d)*l,A=v+(y-v)*l,R=f+(p-f)*l,I=_+(M-_)*l,T=b+(A-b)*h,g=R+(I-R)*h;return(T+(g-T)*u)*2-1}function H_(i,e,t){let n=0,r=.55,s=2.6;for(let o=0;o<4;o++)n+=Qp(i*s,e*s,t*s)*r,s*=2.07,r*=.48;return n}function $_(i,e,t){let n=0,r=.5,s=3.2;for(let o=0;o<3;o++){let a=1-Math.abs(Qp(i*s+11.3,e*s-4.7,t*s+7.1));n+=a*a*r,s*=2.15,r*=.46}return n}function Is(i,e,t){let n=H_(i,e,t)*58+$_(i,e,t)*44-16;for(let c=0;c<Jp.length;c++){let l=Jp[c],h=Math.max(-1,Math.min(1,i*l.dir.x+e*l.dir.y+t*l.dir.z)),u=Math.acos(h);if(u<l.rad*1.45){let d=u/l.rad;d<1&&(n-=l.depth*(1-d*d)*(1-d*d));let m=Math.exp(-Math.pow((d-1.02)/.16,2));n+=l.rim*m}}let r=Math.max(-1,Math.min(1,i*hr.x+e*hr.y+t*hr.z)),s=Math.acos(r);if(s<.22){let c=1-al(.032,.13,s),l=al(.09,.16,s)*(1-al(.16,.22,s));n=n*(1-c)+-112*c+l*34}let o=Math.max(-1,Math.min(1,i*wi.x+e*wi.y+t*wi.z)),a=Math.acos(o);if(a<.11){let c=1-al(.036,.088,a);n=n*(1-c)+42*c}return n}var So=new E,cl=new E,od=new E,jp=new E,Zp=new E;function fr(i){let e=i.length()||1,t=i.x/e,n=i.y/e,r=i.z/e,s=Is(t,n,r),o=Mt+s;Math.abs(n)<.9?So.set(-r,0,t).normalize():So.set(1,0,0),cl.crossVectors(new E(t,n,r),So).normalize();let a=8e-4,c=t+So.x*a,l=n+So.y*a,h=r+So.z*a,u=Math.hypot(c,l,h),d=Mt+Is(c/u,l/u,h/u),m=t+cl.x*a,v=n+cl.y*a,y=r+cl.z*a,f=Math.hypot(m,v,y),p=Mt+Is(m/f,v/f,y/f);od.set(t*o,n*o,r*o),jp.set(c/u*d,l/u*d,h/u*d),Zp.set(m/f*p,v/f*p,y/f*p);let _=new E().subVectors(jp,od).cross(new E().subVectors(Zp,od)).normalize();_.x*t+_.y*n+_.z*r<0&&_.negate();let M=Math.max(-1,Math.min(1,_.x*t+_.y*n+_.z*r)),b=Math.acos(M)*(180/Math.PI),A=Math.acos(Math.max(-1,Math.min(1,t*wi.x+n*wi.y+r*wi.z))),R=Math.acos(Math.max(-1,Math.min(1,t*hr.x+n*hr.y+r*hr.z))),I="regolith",T=null;return A<.045?(I="rim-pad",T="rim-pad"):R<.08&&(I="shadow-basin",T=R<.036?"shadow-basin":null),{heightM:s,radiusM:o,normal:_,slopeDeg:b,biome:I,padId:T}}function ln(i,e,t=new E){let n=e*Jt,r=Math.cos(n),s=Math.sin(n),o=i.x*r+i.z*s,a=-i.x*s+i.z*r;return t.set(_t.x+o,_t.y+i.y,_t.z+a)}function pr(i,e,t=new E){let n=i.x-_t.x,r=i.y-_t.y,s=i.z-_t.z,o=-e*Jt,a=Math.cos(o),c=Math.sin(o);return t.set(n*a+s*c,r,-n*c+s*a)}var ad=fr(wi),cd=fr(hr),Pn=Object.freeze({"rim-pad":Object.freeze({id:"rim-pad",name:"Rim Observatory Pad",unitDir:wi.clone(),localPos:wi.clone().multiplyScalar(ad.radiusM),radiusM:ad.radiusM,slopeDeg:ad.slopeDeg,padRadiusM:48}),"shadow-basin":Object.freeze({id:"shadow-basin",name:"Shadow Basin Floor",unitDir:hr.clone(),localPos:hr.clone().multiplyScalar(cd.radiusM),radiusM:cd.radiusM,slopeDeg:cd.slopeDeg,padRadiusM:44}),"orbital-depot":Object.freeze({id:"orbital-depot",name:"Cairn Descent Depot",unitDir:wi.clone(),localPos:wi.clone().multiplyScalar(Mt+1350),radiusM:Mt+1350,slopeDeg:0,padRadiusM:80})});var nm=new E(0,1,0),k_=new E(0,0,-1),O_=new E(0,0,1),V_=new E(1,0,0),q_=new E(0,1,0),em=new ft,im=Object.freeze({schema:1,contentId:"kr-slice.1",units:"metres, seconds, radians. +Y up, forward -Z.",sectors:[{id:"kepler",name:"Kepler Reach",station:{id:"kepler.meridian",name:"Meridian",frame:"kepler",positionM:[-3920,560,-8200],berthYawRad:.44,wingEnvelopeM:15,bayLengthM:48,stagingDistM:420,clearanceRangeM:4500,ringSpinRadPerSec:.08},sites:[{id:"kepler.silent-relay",name:"Silent Relay",frame:"kepler",positionM:[2400,360,-3900],action:"Resolve two bearings and inspect the split timestamps",effect:"repair-relay",main:!0,commitId:"kepler.silent-relay.v1",rewardHint:"vesper.shepherd-gap",dockId:"kepler.meridian"},{id:"kepler.mirror-orchard",name:"Mirror Orchard",frame:"kepler",positionM:[-15610,-3220,3800],action:"Match drift and identify which moving mirror creates the false return",effect:"open-mirror-lane",main:!1,commitId:"kepler.mirror-orchard.v1",rewardHint:"kepler.nightline",dockId:"kepler.meridian"},{id:"kepler.nightline",name:"Nightline Array",frame:"kepler",positionM:[3100,1700,22e3],action:"Revisit the array from behind the station shadow",effect:"unlock-night-record",main:!1,commitId:"kepler.nightline.v1",rewardHint:null,dockId:"kepler.meridian"}]},{id:"vesper",name:"Vesper Drift",station:{id:"vesper.spindle",name:"Spindle",frame:"vesper",positionM:[-6400,-920,-10200],berthYawRad:.56,wingEnvelopeM:15,bayLengthM:48,stagingDistM:420,clearanceRangeM:4500,ringSpinRadPerSec:.05},sites:[{id:"vesper.shepherd-gap",name:"Shepherd Gap",frame:"vesper",positionM:[-7e3,1400,-23800],action:"Use two clearances to time a passage through the ice",effect:"predict-gaps",main:!0,commitId:"vesper.shepherd-gap.v1",rewardHint:"umbra.rim",dockId:"vesper.spindle"},{id:"vesper.glass-wake",name:"Glass Wake",frame:"vesper",positionM:[5400,1500,16700],action:"Follow a tender through a field of reflected trails",effect:"unlock-tender-line",main:!1,commitId:"vesper.glass-wake.v1",rewardHint:"vesper.long-shadow",dockId:"vesper.spindle"},{id:"vesper.long-shadow",name:"Long Shadow",frame:"vesper",positionM:[13210,3700,-12090],action:"Find a quiet receiver in the lee of a rotating slab",effect:"reveal-shadow-track",main:!1,commitId:"vesper.long-shadow.v1",rewardHint:null,dockId:"vesper.spindle"}]},{id:"umbra",name:"Umbra Expanse",station:{id:"umbra.cairn",name:"Cairn",frame:"nacre",anchor:"orbital-depot",berthYawRad:0,wingEnvelopeM:15,bayLengthM:48,stagingDistM:420,clearanceRangeM:4500,ringSpinRadPerSec:.06},sites:[{id:"umbra.dust-choir",name:"Dust Choir",frame:"umbra",positionM:[13700,4250,-15680],action:"Separate a drifting dust echo from the ground return",effect:"reveal-slope-preview",main:!1,commitId:"umbra.dust-choir.v1",rewardHint:"umbra.basin",dockId:"umbra.cairn"},{id:"umbra.rim",name:"Rim Observatory",frame:"nacre",anchor:"rim-pad",action:"Land, observe the original return from ground level and transmit",effect:"activate-surface-guide",main:!0,commitId:"umbra.rim.v1",rewardHint:"kepler.meridian",dockId:"umbra.cairn"},{id:"umbra.basin",name:"Shadow Basin",frame:"nacre",anchor:"shadow-basin",action:"Fly the canyon below the receiver horizon and triangulate by reflection",effect:"record-basin-return",main:!1,commitId:"umbra.basin.v1",rewardHint:null,dockId:"umbra.cairn"}]}],firstExpedition:{id:"kepler.missing-return",source:"kepler.silent-relay",dock:"kepler.meridian",samplesM:[[0,0,0],[1700,300,680]],minimumBaselineM:350,minimumAngleDeg:12,maximumAngleDeg:155,holdTicks:240,coneDeg:6,inspectDistanceM:180,inspectSpeedMps:12,commitId:"kepler.silent-relay.v1",reward:"vesper.shepherd-gap"},finale:{dock:"kepler.meridian",needs:["kepler.silent-relay","vesper.shepherd-gap","umbra.rim"],alternateCount:9}});function C_(i,e){if(!Array.isArray(i)||i.length!==3||!i.every(Number.isFinite))throw new Error(`Invalid vec3 for ${e}`)}function Bi(i,e){if(typeof i!="string"||!i.trim())throw new Error(`Expected non-empty string for ${e}`)}function tm(i,e,t){if(i.frame==="nacre"){Bi(i.anchor,`${t}.anchor`);let r=e[i.anchor];if(!r||!r.localPos)throw new Error(`Unresolved Nacre anchor "${i.anchor}" for ${t}`);let s=r.localPos.clone(),o=ln(s,0,new E);return{anchor:i.anchor,anchorData:r,localPos:Object.freeze(s),pos:Object.freeze(o),positionM:Object.freeze([o.x,o.y,o.z])}}C_(i.positionM,`${t}.positionM`);let n=new E(i.positionM[0],i.positionM[1],i.positionM[2]);return{anchor:null,anchorData:null,localPos:Object.freeze(n.clone()),pos:Object.freeze(n),positionM:Object.freeze([n.x,n.y,n.z])}}function D_(i=im,e=Pn,t=Ut){if(!i||!Array.isArray(i.sectors)||i.sectors.length===0)throw new Error("Expedition catalog requires at least one sector");let n=new Set,r=new Set,s=new Set,o=[],a=[],c=new Map,l=new Map,h=new Map,u=i.sectors.map((y,f)=>{if(Bi(y?.id,`sectors[${f}].id`),n.has(y.id))throw new Error(`Duplicate expedition sector id: ${y.id}`);n.add(y.id);let p=t.getSector(y.id);if(!p)throw new Error(`Expedition sector "${y.id}" is missing from WORLD_GRAPH`);let _=p.index,M=y.station;if(!M)throw new Error(`Expedition sector "${y.id}" requires a dockable station`);if(Bi(M.id,`sector ${y.id}.station.id`),Bi(M.name,`station ${M.id}.name`),Bi(M.frame,`station ${M.id}.frame`),r.has(M.id))throw new Error(`Duplicate station id: ${M.id}`);r.add(M.id);let b=tm(M,e,`station ${M.id}`),A=Number.isFinite(M.berthYawRad)?M.berthYawRad:0,R=new ft().setFromAxisAngle(nm,A),I=Object.freeze({kind:"station",id:M.id,name:M.name,sectorId:y.id,sectorIndex:_,frame:M.frame,anchor:b.anchor,anchorData:b.anchorData,localPos:b.localPos,pos:b.pos,positionM:b.positionM,berthYawRad:A,localBerthQ:Object.freeze(R),wingEnvelopeM:M.wingEnvelopeM??15,bayLengthM:M.bayLengthM??48,stagingDistM:M.stagingDistM??420,clearanceRangeM:M.clearanceRangeM??4500,ringSpinRadPerSec:M.ringSpinRadPerSec??.06});if(o.push(I),c.set(I.id,I),!Array.isArray(y.sites)||y.sites.length===0)throw new Error(`Expedition sector "${y.id}" must define explorable sites`);let T=y.sites.map((x,S)=>{if(Bi(x?.id,`sector ${y.id}.sites[${S}].id`),Bi(x.name,`site ${x.id}.name`),Bi(x.frame,`site ${x.id}.frame`),Bi(x.action,`site ${x.id}.action`),Bi(x.effect,`site ${x.id}.effect`),s.has(x.id))throw new Error(`Duplicate site id: ${x.id}`);s.add(x.id);let w=tm(x,e,`site ${x.id}`),H=!!x.main,O=Object.freeze({kind:"site",id:x.id,name:x.name,sectorId:y.id,sectorIndex:_,frame:x.frame,anchor:w.anchor,anchorData:w.anchorData,localPos:w.localPos,pos:w.pos,positionM:w.positionM,action:x.action,effect:x.effect,main:H,optional:!H,commitId:x.commitId||`${x.id}.v1`,rewardHint:x.rewardHint??null,dockId:x.dockId||I.id});return a.push(O),l.set(O.id,O),O}),g=Object.freeze({index:_,id:y.id,name:y.name||p.name,station:I,sites:Object.freeze(T)});return h.set(y.id,g),g}),d=i.firstExpedition;if(!d||!l.has(d.source))throw new Error(`firstExpedition.source references unknown site: ${d?.source}`);if(!c.has(d.dock))throw new Error(`firstExpedition.dock references unknown station: ${d?.dock}`);if(d.reward&&!l.has(d.reward))throw new Error(`firstExpedition.reward references unknown site: ${d.reward}`);let m=i.finale;if(!m||!c.has(m.dock))throw new Error(`finale.dock references unknown station: ${m?.dock}`);if(!Array.isArray(m.needs)||m.needs.length===0)throw new Error("finale.needs must list required critical site IDs");for(let y of m.needs)if(!l.has(y))throw new Error(`finale.needs references unknown site: ${y}`);if(m.alternateCount!==a.length)throw new Error(`finale.alternateCount (${m.alternateCount}) does not match compiled site count (${a.length})`);for(let y of a){if(!c.has(y.dockId))throw new Error(`Site "${y.id}" references unknown dock station: ${y.dockId}`);if(y.rewardHint&&!l.has(y.rewardHint)&&!c.has(y.rewardHint))throw new Error(`Site "${y.id}" references unknown rewardHint target: ${y.rewardHint}`)}let v=[];for(let y of u)v[y.index]=y;return Object.freeze({schema:i.schema??1,contentId:i.contentId||"kr-slice.1",units:i.units||"metres, seconds, radians. +Y up, forward -Z.",sectors:Object.freeze(v),stations:Object.freeze(o),sites:Object.freeze(a),sectorById:h,stationById:c,siteById:l,firstExpedition:Object.freeze({...d,samplesM:Object.freeze(d.samplesM.map(y=>Object.freeze([...y])))}),finale:Object.freeze({...m,needs:Object.freeze([...m.needs])})})}var Rt=D_(im);function Xi(i){return typeof i=="string"?Rt.sectorById.get(i)?.station||null:Rt.sectors[i]?.station||null}function li(i){return typeof i!="string"?null:Rt.stationById.get(i)||null}function ll(i){return typeof i=="string"?Rt.sectorById.get(i)?.sites||Object.freeze([]):Rt.sectors[i]?.sites||Object.freeze([])}function qn(i){return typeof i!="string"?null:Rt.siteById.get(i)||null}function jt(i,e=0,t=new E){let n=typeof i=="string"?qn(i)||li(i):i;if(!n)return null;let r=Number.isFinite(e)?e:0;if(n.frame==="nacre"){let s=n.localPos||(n.anchor?Pn[n.anchor]?.localPos:null);if(!s)throw new Error(`Unable to resolve Nacre anchor position for entity "${n.id||"unknown"}"`);return ln(s,r,t)}if(n.pos&&Number.isFinite(n.pos.x))return t.copy(n.pos);if(Array.isArray(n.positionM)&&n.positionM.length===3)return t.set(n.positionM[0],n.positionM[1],n.positionM[2]);throw new Error(`Entity "${n.id||"unknown"}" lacks a valid position`)}function ld(i,e=0,t=new E){let n=typeof i=="string"?qn(i)||li(i):i;if(!n||n.frame!=="nacre")return t.set(0,0,0);let r=jt(n,e,new E),s=r.x-_t.x,o=r.z-_t.z;return t.set(Jt*o,0,-Jt*s)}function vi(i,e=0){let t=typeof i=="string"?li(i):i;if(!t)return null;let n=Number.isFinite(e)?e:0,r=jt(t,n,new E),s=ld(t,n,new E),o=new ft;return t.frame==="nacre"?(em.setFromAxisAngle(nm,n*Jt),o.copy(em).multiply(t.localBerthQ)):o.copy(t.localBerthQ),o.normalize(),{station:t,pos:r,vel:s,q:o,forward:k_.clone().applyQuaternion(o).normalize(),approachAxis:O_.clone().applyQuaternion(o).normalize(),right:V_.clone().applyQuaternion(o).normalize(),up:q_.clone().applyQuaternion(o).normalize()}}var Ta=180/Math.PI,B_=Math.PI/180,X_=new E(0,1,0),Y_=new E(0,0,-1),L_=240,G_=6,z_=350,W_=12,J_=155,j_=180,Z_=12,K_=Math.PI/4,Q_=5,e2=1/Q_,t2=600,rm="arclight.voyage",sm=1,n2=new Set(["available","one_bearing","located","recorded","filed"]),Cn=(i,e,t)=>i<e?e:i>t?t:i;function Fi(i,e=new E){if(!i)return null;if(Array.isArray(i)&&i.length===3){let[t,n,r]=i;return!Number.isFinite(t)||!Number.isFinite(n)||!Number.isFinite(r)?null:e.set(t,n,r)}return typeof i=="object"&&Number.isFinite(i.x)&&Number.isFinite(i.y)&&Number.isFinite(i.z)?e.set(i.x,i.y,i.z):null}function hd(i,e,t=new E){let n=Math.cos(e),r=Math.sin(e);return t.set(i.x*n+i.z*r,i.y,-i.x*r+i.z*n)}function i2(i,e,t,n=new E){return e==="nacre"?pr(i,t,n):n.copy(i)}function r2(i,e,t,n=new E){return e==="nacre"?hd(i,-t*Jt,n).normalize():n.copy(i).normalize()}function Ts(i,e,t,n=new E){return e==="nacre"?ln(i,t,n):n.copy(i)}function om(i,e,t,n=new E){return e==="nacre"?hd(i,t*Jt,n).normalize():n.copy(i).normalize()}function s2(i,e,t,n){let r=Fi(i,new E),s=Fi(e,new E),o=Fi(t,new E),a=Fi(n,new E);if(!r||!s||!o||!a)return null;let c=s.length(),l=a.length();if(!Number.isFinite(c)||!Number.isFinite(l)||c<1e-9||l<1e-9)return null;s.divideScalar(c),a.divideScalar(l);let h=new E().subVectors(r,o),u=s.dot(a),d=s.dot(h),m=a.dot(h),v=1-u*u;if(!Number.isFinite(v)||v<1e-6)return null;let y=(u*m-d)/v,f=(m-u*d)/v;if(!Number.isFinite(y)||!Number.isFinite(f)||y<0||f<0)return null;let p=r.clone().addScaledVector(s,y),_=o.clone().addScaledVector(a,f),M=p.clone().add(_).multiplyScalar(.5),b=p.distanceTo(_),A=Math.acos(Cn(u,-1,1))*Ta;return!Number.isFinite(M.x)||!Number.isFinite(M.y)||!Number.isFinite(M.z)||!Number.isFinite(b)||!Number.isFinite(A)?null:{point:M,residualM:b,s:y,t:f,angleDeg:A}}function ud(i,e){return i?typeof i.forSector=="function"?i.forSector(e):i:null}function ul(i,e,t){if(!t)return{clear:!0,blocker:null,t:null};let n=typeof t.querySegment=="function"?t.querySegment(i,e,150):Array.isArray(t.rocks)?t.rocks:[],r=null;for(let s=0;s<n.length;s++){let o=n[s];if(!o||!o.pos)continue;let a=Number.isFinite(o.r)&&o.r>0?o.r:Number.isFinite(o.collisionRadius)?o.collisionRadius:0;if(a<=0)continue;let c=Qh(i,e,o.pos,a);c&&(!r||c.t<r.t)&&(r={rock:o,t:c.t})}return r?{clear:!1,blocker:r.rock,t:r.t}:{clear:!0,blocker:null,t:null}}function am(i){return{id:i.id,state:"available",bearings:[],fix:null,inspection:{arcRad:0,lastDir:null,inZone:!1,lastEmittedStep:0,completedTick:null},receiptId:null,filedAtStation:null,filedTick:null,standoffPos:null}}function cm(i){return Rt.sectors[i]?.id||"kepler"}var hl=class{constructor(e={}){this.onEvent=typeof e.onEvent=="function"?e.onEvent:null,this.holdTicksRequired=e.holdTicks??L_,this.coneDeg=e.coneDeg??G_,this.minimumBaselineM=e.minimumBaselineM??z_,this.minimumAngleDeg=e.minimumAngleDeg??W_,this.maximumAngleDeg=e.maximumAngleDeg??J_,this.inspectDistanceM=e.inspectDistanceM??j_,this.inspectSpeedMps=e.inspectSpeedMps??Z_,this.inspectArcRad=e.inspectArcRad??K_,this.maxRibbonPoints=e.maxPoints??e.maxRibbonPoints??t2,this.ribbonIntervalSec=e.ribbonIntervalSec??e2,this.slot=e.slot||"pilot-01",this.active=!1,this.scanPulse=0,this.selectedSiteId=Rt.firstExpedition.source,this.holdTicks=0,this.acquiringSiteId=null,this.worldTick=0,this.revision=0,this.eventSeq=0,this.lastAnchor={id:"kepler",kind:"space",sector:"kepler"},this.sites=new Map;for(let t of Rt.sites)this.sites.set(t.id,am(t));this.receipts=[],this.worldDeltas=[],this.hints=[],this.ribbon=[],this._ribbonAccum=0,this._ribbonLastSector=null,this.finaleMainUnlocked=!1,this.finaleAlternateUnlocked=!1,this.finaleMainCompleted=!1,this.finaleAlternateCompleted=!1,this.hintText="Open Echo to survey the faint signal return.",this.lastRejectReason=null,this._lastOccluded=!1,this._pendingEvents=[],this._tickEvents=[]}_emit(e,t=null,n=null){this.eventSeq++;let r={tick:this.worldTick,seq:this.eventSeq,kind:e,subjectId:t,payload:n};return this._pendingEvents.push(r),this._tickEvents.push(r),this.onEvent&&this.onEvent(r),r}drainEvents(){let e=this._pendingEvents.slice();return this._pendingEvents.length=0,e}setActive(e){let t=!!e;return this.active===t?this.active:(this.active=t,t||(this.holdTicks=0,this.acquiringSiteId=null),this._emit("echo-toggle",this.selectedSiteId,{active:this.active}),this.active)}toggle(e){return typeof e=="boolean"?this.setActive(e):this.setActive(!this.active)}selectSite(e){let t=qn(e);return t?(this.selectedSiteId!==t.id&&(this.selectedSiteId=t.id,this.holdTicks=0,this.acquiringSiteId=null,this.lastRejectReason=null),!0):!1}getSiteState(e){return this.sites.get(e)||null}_resolveSelectedSiteForSector(e){let t=this.selectedSiteId?qn(this.selectedSiteId):null;if(t&&t.sectorIndex===e)return t;let n=ll(e);if(!n.length)return null;let r=n.find(a=>a.main&&this.sites.get(a.id).state!=="filed"),s=n.find(a=>this.sites.get(a.id).state!=="filed"),o=r||s||n[0];return this.selectedSiteId=o.id,o}submitBearing(e,t,n,r={}){let s=qn(e);if(!s)return{accepted:!1,reason:"unknown-site"};let o=this.sites.get(s.id);if(o.state!=="available"&&o.state!=="one_bearing")return{accepted:!1,reason:"already-located",state:o.state};let a=Fi(t,new E),c=Fi(n,new E);if(!a||!c||c.lengthSq()<1e-12)return{accepted:!1,reason:"invalid-vector"};c.normalize();let l=Number.isFinite(r.timeSec)?r.timeSec:0,h=Number.isFinite(r.tick)?r.tick:this.worldTick,u=Number.isFinite(r.uncertaintyM)&&r.uncertaintyM>0?r.uncertaintyM:35;if(r.rockCatalog){let R=jt(s,l,new E),I=ud(r.rockCatalog,s.sectorIndex),T=ul(a,R,I);if(!T.clear)return this.lastRejectReason="occluded",this.hintText="Signal occluded by asteroid \u2014 reposition for clear sightline.",{accepted:!1,reason:"occluded",blockerId:T.blocker?.id||null}}let d=i2(a,s.frame,l,new E),m=r2(c,s.frame,l,new E);if(o.state==="available"){let R={origin:d.clone(),dir:m.clone(),frame:s.frame,tick:h,timeSec:l,uncertaintyM:u};return o.bearings.push(R),o.state="one_bearing",this.lastRejectReason=null,this.hintText=`First bearing locked on ${s.name} \u2014 fly laterally >= ${this.minimumBaselineM} m for parallax.`,this._emit("echo-sample",s.id,{siteId:s.id,bearingIndex:0,origin:a.toArray(),dir:c.toArray(),frame:s.frame,uncertaintyM:u}),{accepted:!0,state:o.state,bearing:R}}let v=o.bearings[0],y=d.distanceTo(v.origin);if(y<this.minimumBaselineM)return this.lastRejectReason="low-baseline",this.hintText=`Baseline too short (${Math.round(y)} m < ${this.minimumBaselineM} m) \u2014 fly laterally before sampling again.`,{accepted:!1,reason:"low-baseline",baselineM:y};let f=Cn(m.dot(v.dir),-1,1),p=Math.acos(f)*Ta;if(p<this.minimumAngleDeg)return this.lastRejectReason="narrow-angle",this.hintText=`Bearing angle too narrow (${p.toFixed(1)}\xB0 < ${this.minimumAngleDeg}\xB0) \u2014 fly across the line of sight.`,{accepted:!1,reason:"narrow-angle",angleDeg:p,baselineM:y};if(p>this.maximumAngleDeg)return this.lastRejectReason="wide-angle",this.hintText=`Bearing angle too wide (${p.toFixed(1)}\xB0 > ${this.maximumAngleDeg}\xB0) \u2014 move to a cross-bearing.`,{accepted:!1,reason:"wide-angle",angleDeg:p,baselineM:y};let _=s2(v.origin,v.dir,d,m);if(!_)return this.lastRejectReason="no-intersection",this.hintText="Rays do not converge forward \u2014 acquire a fresh cross-bearing.",{accepted:!1,reason:"no-intersection",angleDeg:p,baselineM:y};let M=r.maxResidualM??Math.max(150,(v.uncertaintyM+u)*3.5);if(_.residualM>M)return this.lastRejectReason="high-residual",this.hintText=`Triangulation residual too large (${Math.round(_.residualM)} m) \u2014 re-acquire signal.`,{accepted:!1,reason:"high-residual",residualM:_.residualM,maxResidualM:M};let b={origin:d.clone(),dir:m.clone(),frame:s.frame,tick:h,timeSec:l,uncertaintyM:u};o.bearings.push(b);let A=Ts(_.point,s.frame,l,new E);return o.fix={point:_.point.clone(),worldPoint:A,frame:s.frame,residualM:_.residualM,angleDeg:_.angleDeg,baselineM:y,s:_.s,t:_.t,uncertaintyM:Math.max(_.residualM,(v.uncertaintyM+u)*.5),tick:h},o.state="located",this.lastRejectReason=null,this.hintText=`${s.name} triangulated (${_.angleDeg.toFixed(1)}\xB0) \u2014 approach within ${this.inspectDistanceM} m at <= ${this.inspectSpeedMps} m/s.`,this._emit("echo-sample",s.id,{siteId:s.id,bearingIndex:1,origin:a.toArray(),dir:c.toArray(),frame:s.frame,uncertaintyM:u}),this._emit("echo-fix",s.id,{siteId:s.id,point:A.toArray(),localPoint:_.point.toArray(),frame:s.frame,residualM:_.residualM,angleDeg:_.angleDeg,baselineM:y}),{accepted:!0,state:o.state,bearing:b,fix:o.fix}}_recordRibbonSample(e,t,n){if(!t||t.jump>0||!t.pos||!Number.isFinite(t.pos.x)||!Number.isFinite(t.pos.y)||!Number.isFinite(t.pos.z))return;let r=Number.isFinite(e)&&e>0?e:0;if(this._ribbonAccum+=r,this._ribbonAccum+1e-9<this.ribbonIntervalSec)return;this._ribbonAccum=this._ribbonAccum%this.ribbonIntervalSec;let s=t.sector??0;this.ribbon.push({sector:s,sectorId:cm(s),t:Number.isFinite(n)?n:this.worldTick/120,tick:this.worldTick,pos:[t.pos.x,t.pos.y,t.pos.z]}),this._ribbonLastSector=s,this.ribbon.length>this.maxRibbonPoints&&this._decimateRibbon()}_decimateRibbon(){let e=Math.max(4,this.maxRibbonPoints);if(this.ribbon.length<=e)return;let t=Math.max(2,Math.floor(e*.4)),n=Math.max(2,this.ribbon.length-t),r=this.ribbon.slice(0,n),s=this.ribbon.slice(n),o=[];for(let c=0;c<r.length;c++){let l=r[c],h=c===0||c===r.length-1,u=c>0&&r[c-1].sector!==l.sector;(h||u||c%2===0)&&o.push(l)}let a=o.concat(s);for(;a.length>e;){let c=[a[0]];for(let l=1;l<a.length-1;l++)(l%2===0||l>=a.length-Math.floor(e*.25))&&c.push(a[l]);if(c.push(a[a.length-1]),c.length>=a.length){a=a.slice(a.length-e);break}a=c}this.ribbon=a}_tickInspection(e,t,n,r,s){let o=jt(e,s,new E),a=ld(e,s,new E),c=new E().subVectors(n.pos,o),l=c.length(),u=new E().subVectors(n.vel,a).length(),d=ul(n.pos,o,r),m=l>.001&&l<=this.inspectDistanceM,v=u<=this.inspectSpeedMps;if(m&&v&&d.clear){let y=e.frame==="nacre"?hd(c,-s*Jt,new E).normalize():c.clone().normalize(),f=t.inspection.inZone;if(t.inspection.inZone=!0,t.inspection.lastDir){let b=Cn(y.dot(t.inspection.lastDir),-1,1),A=Math.acos(b);Number.isFinite(A)&&A>0&&(t.inspection.arcRad+=A)}t.inspection.lastDir=y;let p=Cn(t.inspection.arcRad/this.inspectArcRad,0,1),_=Math.round(p*100),M=Math.floor(p*4);if((!f||M>t.inspection.lastEmittedStep)&&(t.inspection.lastEmittedStep=Math.max(t.inspection.lastEmittedStep,M),this._emit("echo-inspect",e.id,{siteId:e.id,arcRad:t.inspection.arcRad,requiredArcRad:this.inspectArcRad,progress:p,rangeM:l,relSpeedMps:u})),this.hintText=`Inspecting ${e.name} timestamps\u2026 ${_}% (orbit 45\xB0 while visible).`,t.inspection.arcRad>=this.inspectArcRad-1e-6){t.state="recorded",t.inspection.inZone=!1,t.inspection.completedTick=this.worldTick,t.standoffPos=n.pos.clone();let b=li(e.dockId);this.hintText=`${e.name} recording complete \u2014 dock at ${b?b.name:"station"} to file.`,this._emit("echo-recorded",e.id,{siteId:e.id,siteName:e.name,dockId:e.dockId,arcRad:t.inspection.arcRad,standoffPos:t.standoffPos.toArray(),timestampSplit:!0})}}else t.inspection.inZone=!1,t.inspection.lastDir=null,e.id===this.selectedSiteId&&(!d.clear&&l<=this.inspectDistanceM*2?this.hintText=`Inspection occluded \u2014 clear line of sight (progress ${Math.round(Cn(t.inspection.arcRad/this.inspectArcRad,0,1)*100)}% preserved).`:m&&!v?this.hintText=`Reduce relative speed (${u.toFixed(1)} m/s > ${this.inspectSpeedMps} m/s) to inspect ${e.name}.`:this.hintText=`${e.name} located \u2014 move within ${this.inspectDistanceM} m at <= ${this.inspectSpeedMps} m/s.`)}tick(e,t,n=null,r=0){if(this._tickEvents=[],!t)return this._tickEvents;this.worldTick=Number.isFinite(t.tickIndex)&&t.tickIndex>this.worldTick?t.tickIndex:this.worldTick+1;let s=Number.isFinite(e)&&e>0?e:0;if(this.active?this.scanPulse=Cn(this.scanPulse+s*2.2,0,1):this.scanPulse=Cn(this.scanPulse-s*3,0,1),this._recordRibbonSample(s,t,r),t.jump>0)return this.holdTicks=0,this._tickEvents;let o=t.sector??0,a=ud(n,o),c=this._resolveSelectedSiteForSector(o);if(c){let h=this.sites.get(c.id),u=jt(c,r,new E),d=new E().subVectors(u,t.pos),m=d.length(),v=m>1e-6?d.clone().divideScalar(m):new E(0,0,-1),y=Y_.clone().applyQuaternion(t.q).normalize(),f=Math.acos(Cn(y.dot(v),-1,1))*Ta,p=f<=this.coneDeg,_=ul(t.pos,u,a);if(this._lastOccluded=!_.clear,this.active&&(h.state==="available"||h.state==="one_bearing"))if(!_.clear)this.holdTicks=0,this.acquiringSiteId=null,this.lastRejectReason="occluded",this.hintText="Signal occluded by asteroid \u2014 reposition for clear sightline.";else if(p&&m>.001){this.acquiringSiteId!==c.id&&(this.acquiringSiteId=c.id,this.holdTicks=0),this.holdTicks++;let M=Math.min(100,Math.round(this.holdTicks/this.holdTicksRequired*100));if(this.hintText=`Acquiring bearing on ${c.name}\u2026 ${M}%`,this.holdTicks>=this.holdTicksRequired){this.holdTicks=0,this.acquiringSiteId=null;let b=Math.max(12,Math.sin(f*B_)*m*.04+12);this.submitBearing(c.id,t.pos,v,{timeSec:r,tick:this.worldTick,uncertaintyM:b})}}else this.holdTicks=0,this.acquiringSiteId=null,h.state==="available"?this.hintText=`Align nose within ${this.coneDeg}\xB0 of ${c.name} signal (${f.toFixed(1)}\xB0 off-axis).`:this.lastRejectReason||(this.hintText=`Fly laterally >= ${this.minimumBaselineM} m and align within ${this.coneDeg}\xB0 for a second bearing.`);else this.holdTicks=0,this.acquiringSiteId=null}let l=ll(o);for(let h=0;h<l.length;h++){let u=l[h],d=this.sites.get(u.id);d.state==="located"&&this._tickInspection(u,d,t,a,r)}return this._tickEvents}fileAtStation(e,t=null){let n=li(e);if(!n)return{ok:!1,reason:"unknown-station",stationId:e,committed:[],receipts:[],receiptId:null,deltas:[],hints:[]};let r=t?qn(t)?[qn(t)]:[]:Rt.sites,s=r.filter(u=>this.sites.get(u.id).state==="recorded");if(s.length===0){let u=r.filter(d=>{let m=this.sites.get(d.id);return m.state!=="filed"?!1:t?!0:m.filedAtStation===n.id||d.dockId===n.id});if(u.length>0){let d=u.map(y=>this.sites.get(y.id).receiptId||y.commitId),m=u.map(y=>y.effect),v=u.map(y=>y.rewardHint).filter(Boolean);return{ok:!0,idempotent:!0,alreadyFiled:!0,stationId:n.id,committed:[],receipts:d,receiptId:d[0]||null,deltas:m,hints:v,finale:this.getFinaleStatus()}}return{ok:!1,reason:"nothing-recorded",stationId:n.id,committed:[],receipts:[],receiptId:null,deltas:[],hints:[],finale:this.getFinaleStatus()}}let o=[],a=[],c=[],l=[];for(let u of s){let d=this.sites.get(u.id);d.state="filed",d.receiptId=u.commitId,d.filedAtStation=n.id,d.filedTick=this.worldTick,this.receipts.includes(u.commitId)||this.receipts.push(u.commitId),u.effect&&!this.worldDeltas.includes(u.effect)&&this.worldDeltas.push(u.effect),u.rewardHint&&!this.hints.includes(u.rewardHint)&&this.hints.push(u.rewardHint),o.push(u.id),a.push(u.commitId),c.push(u.effect),u.rewardHint&&l.push(u.rewardHint),this._emit("echo-filed",u.id,{stationId:n.id,siteId:u.id,receiptId:u.commitId,delta:u.effect,hint:u.rewardHint})}this.revision++,this.lastAnchor={id:n.id,kind:"docked",sector:n.sectorId};let h=this.getFinaleStatus();return h.mainAvailable&&!this.finaleMainUnlocked&&(this.finaleMainUnlocked=!0,this._emit("echo-finale",Rt.finale.dock,{tier:"main",available:!0,atMeridian:n.id===Rt.finale.dock,receipts:this.receipts.slice()})),h.alternateAvailable&&!this.finaleAlternateUnlocked&&(this.finaleAlternateUnlocked=!0,this._emit("echo-finale",Rt.finale.dock,{tier:"alternate",available:!0,atMeridian:n.id===Rt.finale.dock,receipts:this.receipts.slice()})),this.hintText=h.alternateAvailable?"All nine discoveries filed \u2014 return to Meridian for the alternate return replay.":h.mainAvailable?"Three critical paths filed \u2014 return to Meridian to align the receiver.":`Filed at ${n.name} (${a.join(", ")}).`,{ok:!0,idempotent:!1,alreadyFiled:!1,stationId:n.id,committed:o,receipts:a,receiptId:a[0]||null,deltas:c,hints:l,finale:h}}getFinaleStatus(){let e=Rt.finale.needs,t=0;for(let l of e)this.sites.get(l)?.state==="filed"&&t++;let n=0;for(let l of this.sites.values())l.state==="filed"&&n++;let r=e.length,s=Rt.finale.alternateCount,o=t>=r,a=n>=s,c=this.ribbon.length>0;return Object.freeze({dockId:Rt.finale.dock,mainRequired:r,mainFiledCount:t,mainAvailable:o,alternateRequired:s,totalFiledCount:n,alternateAvailable:a,mainCompleted:this.finaleMainCompleted,alternateCompleted:this.finaleAlternateCompleted,mode:a?"alternate":o?"main":"locked",hasFlightRibbon:c,reconstructedFromSurveys:!c})}buildFinaleReplay(){if(this.ribbon.length>0)return{reconstructed:!1,label:"Recorded Arclight 07 flight ribbon (5 Hz)",points:this.ribbon.map(n=>({sector:n.sector,sectorId:n.sectorId,t:n.t,tick:n.tick,pos:[...n.pos]}))};let e=[],t=0;for(let n of Rt.sites){let r=this.sites.get(n.id);if(!r||r.state!=="filed")continue;if(r.bearings.length>0)for(let o of r.bearings){let a=Ts(o.origin,o.frame,0,new E);e.push({sector:n.sectorIndex,sectorId:n.sectorId,t,tick:o.tick||0,pos:[a.x,a.y,a.z]}),t+=5}let s=jt(n,0,new E);e.push({sector:n.sectorIndex,sectorId:n.sectorId,t,tick:r.filedTick||0,pos:[s.x,s.y,s.z]}),t+=5}return{reconstructed:!0,label:"Reconstructed return path from saved survey records",points:e}}triggerFinale(e=Rt.finale.dock){if(e!==Rt.finale.dock)return{ok:!1,reason:"wrong-station",requiredDock:Rt.finale.dock};let t=this.getFinaleStatus();if(!t.mainAvailable)return{ok:!1,reason:"insufficient-receipts",status:t};let n=t.alternateAvailable?"alternate":"main",r=this.buildFinaleReplay(),s=!1;return this.finaleMainCompleted||(this.finaleMainCompleted=!0,s=!0),n==="alternate"&&!this.finaleAlternateCompleted&&(this.finaleAlternateCompleted=!0,s=!0),s&&(this.revision++,this._emit("echo-finale",e,{tier:n,completed:!0,reconstructed:r.reconstructed,pointCount:r.points.length})),{ok:!0,tier:n,reconstructedFromSurveys:r.reconstructed,replay:r,status:this.getFinaleStatus()}}getSnapshot(e,t=0,n=null){let r=e?.sector??0,s=this._resolveSelectedSiteForSector(r),o=s?this.sites.get(s.id):null,a=ll(r),c=0,l=0,h=180,u=!1,d=this._lastOccluded,m=0,v=null;if(s&&e?.pos&&e?.q){let p=jt(s,t,new E),_=new E().subVectors(p,e.pos);m=_.length();let M=m>1e-6?_.clone().divideScalar(m):new E(0,0,-1);if(n){let x=ud(n,r);d=!ul(e.pos,p,x).clear}let b=e.q.clone().invert(),A=M.clone().applyQuaternion(b).normalize();l=Cn(A.x,-1,1),h=Math.acos(Cn(-A.z,-1,1))*Ta,u=h<=this.coneDeg;let R=Math.max(0,-A.z),I=u?.32*(1-h/this.coneDeg):0,T=Cn(1/(1+m/18e3),.15,1),g=d?.12:1;if(c=Cn((R*R*.72+I)*T*g,0,1),o.state==="available"){let x=Math.max(800,m*.35);v={center:p.toArray(),radiusM:x,semiMajorM:x,semiMinorM:x,majorAxis:M.toArray(),suggestedMoveDir:null}}else if(o.state==="one_bearing"&&o.bearings.length>0){let x=o.bearings[0],S=Ts(x.origin,x.frame,t,new E),w=om(x.dir,x.frame,t,new E),H=Math.max(1500,S.distanceTo(p)),O=S.clone().addScaledVector(w,H),k=new E().crossVectors(w,X_);k.lengthSq()<1e-4&&k.set(1,0,0),k.normalize(),v={center:O.toArray(),radiusM:H*.45,semiMajorM:H*.55,semiMinorM:Math.max(240,x.uncertaintyM*6),majorAxis:w.toArray(),suggestedMoveDir:k.toArray()}}else if(o.state==="located"&&o.fix){let x=Ts(o.fix.point,o.fix.frame,t,new E),S=Math.max(25,o.fix.uncertaintyM);v={center:x.toArray(),radiusM:S,semiMajorM:S*1.25,semiMinorM:S*.75,majorAxis:M.toArray(),suggestedMoveDir:null}}else v={center:p.toArray(),radiusM:0,semiMajorM:0,semiMinorM:0,majorAxis:[0,1,0],suggestedMoveDir:null}}let y=[];for(let p=0;p<a.length;p++){let _=a[p],M=this.sites.get(_.id),b=jt(_,t,new E);for(let A=0;A<M.bearings.length;A++){let R=M.bearings[A],I=Ts(R.origin,R.frame,t,new E),T=om(R.dir,R.frame,t,new E),g=M.fix?I.distanceTo(Ts(M.fix.point,M.fix.frame,t,new E)):Math.max(4e3,I.distanceTo(b)*1.1);y.push({siteId:_.id,index:A,selected:s?_.id===s.id:!1,origin:I.toArray(),dir:T.toArray(),lengthM:g,tick:R.tick,uncertaintyM:R.uncertaintyM})}}let f=p=>{let _=this.sites.get(p.id),M=jt(p,t,new E);return{id:p.id,name:p.name,sectorId:p.sectorId,sectorIndex:p.sectorIndex,main:p.main,optional:p.optional,state:_.state,bearingCount:_.bearings.length,inspectProgress:Cn(_.inspection.arcRad/this.inspectArcRad,0,1),effect:p.effect,receiptId:_.receiptId,worldPos:M.toArray()}};return Object.freeze({active:this.active,scanPulse:this.scanPulse,selectedSiteId:s?.id||null,selectedSiteName:s?.name||null,selectedState:o?.state||null,holdTicks:this.holdTicks,holdRequired:this.holdTicksRequired,holdProgress:Cn(this.holdTicks/this.holdTicksRequired,0,1),inspectProgress:o?Cn(o.inspection.arcRad/this.inspectArcRad,0,1):0,inspectArcDeg:o?o.inspection.arcRad*Ta:0,homingStrength:c,stereoPan:l,pointingAngleDeg:h,inCone:u,occluded:d,rangeM:m,bearingRays:Object.freeze(y),uncertaintyEllipsoid:v,hintText:this.hintText,lastRejectReason:this.lastRejectReason,worldDeltas:Object.freeze([...this.worldDeltas]),receipts:Object.freeze([...this.receipts]),hints:Object.freeze([...this.hints]),finale:this.getFinaleStatus(),sites:Object.freeze(a.map(f)),allSites:Object.freeze(Rt.sites.map(f)),ribbonCount:this.ribbon.length,maxRibbonPoints:this.maxRibbonPoints})}serialize(e={}){let t={};for(let[s,o]of this.sites.entries()){if(o.state==="available"&&o.bearings.length===0&&o.inspection.arcRad===0)continue;let a={state:o.state};o.bearings.length>0&&(a.bearings=o.bearings.map(c=>({origin:c.origin.toArray(),dir:c.dir.toArray(),frame:c.frame,tick:c.tick,timeSec:c.timeSec,uncertaintyM:c.uncertaintyM}))),o.fix&&(a.fix={point:o.fix.point.toArray(),frame:o.fix.frame,residualM:o.fix.residualM,angleDeg:o.fix.angleDeg,baselineM:o.fix.baselineM,s:o.fix.s,t:o.fix.t,uncertaintyM:o.fix.uncertaintyM,tick:o.fix.tick}),o.inspection.arcRad>0&&(a.inspectionArcRad=o.inspection.arcRad),o.receiptId&&(a.receiptId=o.receiptId),o.filedAtStation&&(a.filedAtStation=o.filedAtStation),o.filedTick!=null&&(a.filedTick=o.filedTick),o.standoffPos&&(a.standoffPos=o.standoffPos.toArray()),t[s]=a}let n=e.vessel?{hull:e.vessel.hull||"arclight-07",charge:Number.isFinite(e.vessel.charge)?e.vessel.charge:1,assist:e.vessel.assist!==!1}:{hull:"arclight-07",charge:1,assist:!0},r=e.anchor?{id:String(e.anchor.id||"kepler"),kind:String(e.anchor.kind||"space"),sector:String(e.anchor.sector||"kepler")}:{...this.lastAnchor};return{format:rm,schema:sm,content:Rt.contentId,generator:1,slot:String(e.slot||this.slot||"pilot-01"),revision:this.revision,worldTick:this.worldTick,anchor:r,vessel:n,signals:t,receipts:[...this.receipts],deltas:[...this.worldDeltas],hints:[...this.hints],finale:{mainCompleted:this.finaleMainCompleted,alternateCompleted:this.finaleAlternateCompleted},ribbon:this.ribbon.map(s=>({sector:s.sector,sectorId:s.sectorId,t:s.t,tick:s.tick,pos:[...s.pos]}))}}hydrate(e){if(!e||typeof e!="object"||Array.isArray(e))throw new Error("Invalid voyage save payload");if(e.format!==rm)throw new Error(`Unsupported voyage format: ${e.format}`);if(e.schema!==sm)throw new Error(`Unsupported voyage schema version: ${e.schema}`);let t=new Map;for(let l of Rt.sites)t.set(l.id,am(l));let n=[],r=[],s=[],o=(l,h)=>{typeof h=="string"&&h.trim()&&!l.includes(h)&&l.push(h)};if(Array.isArray(e.receipts))for(let l of e.receipts)o(n,l);if(Array.isArray(e.deltas))for(let l of e.deltas)o(r,l);if(Array.isArray(e.hints))for(let l of e.hints)o(s,l);if(e.signals&&typeof e.signals=="object"&&!Array.isArray(e.signals))for(let[l,h]of Object.entries(e.signals)){if(!Object.prototype.hasOwnProperty.call(e.signals,l))continue;let u=qn(l);if(!u||!h||typeof h!="object")continue;let d=n2.has(h.state)?h.state:"available",m=t.get(u.id);if(m.state=d,Array.isArray(h.bearings))for(let y of h.bearings.slice(0,2)){let f=Fi(y?.origin,new E),p=Fi(y?.dir,new E);!f||!p||p.lengthSq()<1e-12||m.bearings.push({origin:f,dir:p.normalize(),frame:typeof y.frame=="string"?y.frame:u.frame,tick:Number.isFinite(y.tick)?y.tick:0,timeSec:Number.isFinite(y.timeSec)?y.timeSec:0,uncertaintyM:Number.isFinite(y.uncertaintyM)&&y.uncertaintyM>0?y.uncertaintyM:35})}if(h.fix&&typeof h.fix=="object"){let y=Fi(h.fix.point,new E);if(y){let f=typeof h.fix.frame=="string"?h.fix.frame:u.frame;m.fix={point:y,worldPoint:Ts(y,f,0,new E),frame:f,residualM:Number.isFinite(h.fix.residualM)?h.fix.residualM:0,angleDeg:Number.isFinite(h.fix.angleDeg)?h.fix.angleDeg:0,baselineM:Number.isFinite(h.fix.baselineM)?h.fix.baselineM:0,s:Number.isFinite(h.fix.s)?h.fix.s:0,t:Number.isFinite(h.fix.t)?h.fix.t:0,uncertaintyM:Number.isFinite(h.fix.uncertaintyM)?h.fix.uncertaintyM:35,tick:Number.isFinite(h.fix.tick)?h.fix.tick:0}}}Number.isFinite(h.inspectionArcRad)&&h.inspectionArcRad>=0&&(m.inspection.arcRad=h.inspectionArcRad),typeof h.receiptId=="string"&&(m.receiptId=h.receiptId),typeof h.filedAtStation=="string"&&(m.filedAtStation=h.filedAtStation),Number.isFinite(h.filedTick)&&(m.filedTick=h.filedTick);let v=Fi(h.standoffPos,new E);v&&(m.standoffPos=v),d==="filed"&&(m.receiptId=m.receiptId||u.commitId,m.filedAtStation=m.filedAtStation||u.dockId,o(n,m.receiptId),o(r,u.effect))}for(let l of Rt.sites)if(n.includes(l.commitId)){let h=t.get(l.id);h.state="filed",h.receiptId=l.commitId,h.filedAtStation=h.filedAtStation||l.dockId,o(r,l.effect)}let a=[];if(Array.isArray(e.ribbon))for(let l of e.ribbon){let h=Fi(l?.pos,new E);if(!h)continue;let u=Number.isInteger(l.sector)&&l.sector>=0&&l.sector<Rt.sectors.length?l.sector:0;a.push({sector:u,sectorId:cm(u),t:Number.isFinite(l.t)?l.t:0,tick:Number.isFinite(l.tick)?l.tick:0,pos:[h.x,h.y,h.z]})}this.sites=t,this.receipts=n,this.worldDeltas=r,this.hints=s,this.ribbon=a,this.ribbon.length>this.maxRibbonPoints&&this._decimateRibbon(),this.slot=typeof e.slot=="string"&&e.slot.trim()?e.slot:this.slot,this.revision=Number.isInteger(e.revision)&&e.revision>=0?e.revision:0,this.worldTick=Number.isInteger(e.worldTick)&&e.worldTick>=0?e.worldTick:0,e.anchor&&typeof e.anchor=="object"&&(this.lastAnchor={id:String(e.anchor.id||"kepler"),kind:String(e.anchor.kind||"space"),sector:String(e.anchor.sector||"kepler")}),this.finaleMainCompleted=!!e.finale?.mainCompleted,this.finaleAlternateCompleted=!!e.finale?.alternateCompleted;let c=this.getFinaleStatus();return this.finaleMainUnlocked=c.mainAvailable,this.finaleAlternateUnlocked=c.alternateAvailable,this.holdTicks=0,this.acquiringSiteId=null,this.lastRejectReason=null,!0}};var o2=180/Math.PI,a2=new E(0,0,-1),c2=18,l2=-6,pd=8,md=12,Sa=10,u2=-1.5,h2=4500,dd=85,d2=24,f2=45,p2=36,Yi=(i,e,t)=>i<e?e:i>t?t:i,mr=(i,e,t)=>{let n=Yi((t-i)/(e-i),0,1);return n*n*(3-2*n)};function m2(i){return!i||typeof i!="object"?!1:!!(Math.abs(i.yaw||0)>1e-4||Math.abs(i.pitch||0)>1e-4||Math.abs(i.roll||0)>1e-4||Math.abs(i.thrust||0)>1e-4||Math.abs(i.strafeX||0)>1e-4||Math.abs(i.strafeY||0)>1e-4||i.boost||i.brake||i.matchVel)}function gd(i,e,t=new E){if(t.copy(i.vel),i.station&&i.station.frame==="nacre"){let n=e.x-i.pos.x,r=e.z-i.pos.z;t.x+=Jt*r,t.z-=Jt*n}return t}function Ss(i,e){let t=e.q.clone().invert(),r=new E().subVectors(i.pos,e.pos).clone().applyQuaternion(t),s=gd(e,i.pos,new E),a=new E().subVectors(i.vel,s).clone().applyQuaternion(t),c=r.x,l=r.y,h=r.z,u=Math.hypot(c,l),d=-a.z,m=t.clone().multiply(i.q).normalize(),v=new pn(0,0,0,"YXZ").setFromQuaternion(m,"YXZ"),y=Math.abs(v.z)*o2,p=a2.clone().applyQuaternion(i.q).normalize().dot(e.forward),_=h>l2&&h<c2&&u<pd,M=y<md&&p>.85,b=d<=Sa&&d>=u2;return{invBerthQ:t,relPosLocal:r,relVelLocal:a,lateralX:c,lateralY:l,lateralErr:u,axialDist:h,rollErrDeg:y,facingDot:p,closureMps:d,inSpatialBox:_,inAttitude:M,inSpeed:b,inEnvelope:_&&M&&b}}var dl=class{constructor(e={}){this.onEvent=typeof e.onEvent=="function"?e.onEvent:null,this.clearanceRangeM=e.clearanceRangeM??h2,this.maxAccel=e.maxAccel??f2,this.maxJerk=e.maxJerk??p2,this.state="idle",this.stationId=null,this.assisted=!1,this.lateralX=0,this.lateralY=0,this.axialDist=0,this.rollErrDeg=0,this.closureMps=0,this.inEnvelope=!1,this.abortReason=null,this.clearanceCaption=null,this._assistAccLocal=new E,this._assistInitialized=!1,this._assistStaging=!1,this._undockElapsed=0,this._undockSpeed=0,this._eventSeq=0}_emit(e,t=null,n=null){this._eventSeq++;let r={seq:this._eventSeq,kind:e,subjectId:t,payload:n};return this.onEvent&&this.onEvent(r),r}_applyAlignment(e){this.lateralX=e.lateralX,this.lateralY=e.lateralY,this.axialDist=e.axialDist,this.rollErrDeg=e.rollErrDeg,this.closureMps=e.closureMps,this.inEnvelope=e.inEnvelope}_completeCapture(e,t,n,r){this.state="docked",this.assisted=!1,this.abortReason=null,this.lateralX=0,this.lateralY=0,this.axialDist=0,this.rollErrDeg=0,this.closureMps=0,this.inEnvelope=!0,this._assistAccLocal.set(0,0,0),this._assistInitialized=!1,this._assistStaging=!1,e.pos.copy(t.pos),e.vel.copy(t.vel),e.q.copy(t.q),e.rate.set(0,0,0),e.throttle=0,e.boost=0,e.bank=0,e.auto=!1,e.speed=t.vel.length(),this.clearanceCaption=`${n.name} Control: Clamps locked. Welcome aboard, Arclight 07.`,this._emit("dock-captured",n.id,{stationId:n.id,stationName:n.name,assisted:r})}requestClearance(e,t=0,n={}){if(!e)return{ok:!1,reason:"no-flight"};if(this.state==="docked")return{ok:!1,reason:"already-docked",stationId:this.stationId};if(this.state==="undocking")return{ok:!1,reason:"undocking",stationId:this.stationId};let r=n.stationId?li(n.stationId):Xi(e.sector);if(!r||r.sectorIndex!==e.sector)return this.abortReason="no-station",{ok:!1,reason:"no-station"};let s=vi(r,t),o=e.pos.distanceTo(s.pos),a=n.maxRangeM??Math.min(this.clearanceRangeM,r.clearanceRangeM);if(o>a)return this.abortReason="out-of-range",this.clearanceCaption=`${r.name} Control: Approach within ${Math.round(a)} m to request berth clearance.`,{ok:!1,reason:"out-of-range",rangeM:o,maxRangeM:a};this.state="cleared",this.stationId=r.id,this.assisted=!1,this.abortReason=null,this._assistAccLocal.set(0,0,0),this._assistInitialized=!1,this._assistStaging=!1;let c=Ss(e,s);return this._applyAlignment(c),this.clearanceCaption=`${r.name} Control: Arclight 07, cleared for berth approach. Hold closure <= ${Sa} m/s.`,this._emit("dock-cleared",r.id,{stationId:r.id,stationName:r.name,rangeM:o,caption:this.clearanceCaption}),{ok:!0,state:this.state,stationId:r.id,rangeM:o,caption:this.clearanceCaption}}engageAssist(e){if(!!!e){let n=this.assisted;return this.assisted=!1,this._assistAccLocal.set(0,0,0),this._assistInitialized=!1,this._assistStaging=!1,this.state==="approaching"&&(this.state="cleared"),n&&this._emit("dock-assist",this.stationId,{active:!1}),{ok:!0,assisted:!1,state:this.state}}return this.state!=="cleared"&&this.state!=="approaching"?{ok:!1,reason:"not-cleared",state:this.state}:(this.assisted=!0,this.state="approaching",this.abortReason=null,this._assistAccLocal.set(0,0,0),this._assistInitialized=!1,this._assistStaging=!1,this.clearanceCaption="Approach assist engaged \u2014 manual flight input aborts immediately.",this._emit("dock-assist",this.stationId,{active:!0,stationId:this.stationId}),{ok:!0,assisted:!0,state:this.state})}abort(e="pilot-abort"){if(this.state==="docked")return{ok:!1,reason:"already-docked",state:this.state};if(this.state==="idle")return{ok:!1,reason:"not-active",state:this.state};let t=this.stationId;return this.state="idle",this.assisted=!1,this.abortReason=e,this.inEnvelope=!1,this._assistAccLocal.set(0,0,0),this._assistInitialized=!1,this._assistStaging=!1,this.clearanceCaption=`Docking approach aborted (${e}) \u2014 manual control restored.`,this._emit("dock-aborted",t,{stationId:t,reason:e}),{ok:!0,state:this.state,reason:e}}undock(e,t=0){if(this.state!=="docked"||!this.stationId)return{ok:!1,reason:"not-docked",state:this.state};let n=li(this.stationId);if(!n)return this.state="idle",this.stationId=null,{ok:!1,reason:"unknown-station",state:this.state};let r=vi(n,t);return this.state="undocking",this.assisted=!1,this.abortReason=null,this.inEnvelope=!1,this._undockElapsed=0,this._undockSpeed=0,e&&(e.pos.copy(r.pos).addScaledVector(r.approachAxis,1),e.vel.copy(r.vel),e.q.copy(r.q),e.rate.set(0,0,0),e.throttle=0,e.boost=0,e.auto=!1,e.speed=e.vel.length()),this.clearanceCaption=`${n.name} Control: Clamps released. Clearing berth corridor.`,this._emit("dock-undock-start",n.id,{stationId:n.id}),{ok:!0,state:this.state,stationId:n.id}}_stepAssistedSpline(e,t,n,r,s){let o=s.relPosLocal.clone(),a=s.relVelLocal.clone();this._assistInitialized||(this._assistAccLocal.set(0,0,0),this._assistInitialized=!0,this._assistStaging=o.z<20&&(o.z<-2||s.lateralErr>12)),this._assistStaging&&o.z>=100?this._assistStaging=!1:!this._assistStaging&&o.z<-2&&(this._assistStaging=!0);let c=0,l=0,h=0,u=120,d=!1;if(this._assistStaging){if(o.z<55){let R=Math.max(s.lateralErr,.001),I=s.lateralErr>1?o.x/R:1,T=s.lateralErr>1?o.y/R:0,g=Math.max(85,s.lateralErr);c=I*g,l=T*g}h=160,u=85}else o.z<85&&s.lateralErr>4.5?(h=Math.max(o.z,75),u=42):(h=0,d=!0,o.z>400?u=120:o.z>80?u=Yi(o.z*.24,14,95):u=Yi(o.z*.14+2.4,2.4,8));let m=new E(c-o.x,l-o.y,h-o.z),v=m.length(),y=new E;if(v>1e-4){let R=o.z<120?.65:.45,I=Yi(m.x*R,-45,45),T=Yi(m.y*R,-45,45),g;if(d){let S=o.z>60?Yi(o.z*.24,9,u):Yi(o.z*.16+2.6,2.6,7.2);g=o.z>0?-S:Yi(-o.z*.5,-4,4)}else g=Yi(m.z*.55,-u,u);y.set(I,T,g);let x=y.length();x>u&&y.multiplyScalar(u/x)}let f=y.sub(a).multiplyScalar(2.4),p=f.length();p>this.maxAccel&&f.multiplyScalar(this.maxAccel/p);let _=f.sub(this._assistAccLocal),M=this.maxJerk*e,b=_.length();b>M&&_.multiplyScalar(M/b),this._assistAccLocal.add(_),a.addScaledVector(this._assistAccLocal,e),o.addScaledVector(a,e),t.pos.copy(o).applyQuaternion(r.q).add(r.pos);let A=gd(r,t.pos,new E);t.vel.copy(a).applyQuaternion(r.q).add(A),t.speed=t.vel.length(),t.q.rotateTowards(r.q,2*e).normalize(),t.rate.set(0,0,0),t.throttle=0,t.boost=0,t.auto=!1,t.bank=mt.damp(t.bank||0,0,5,e)}tick(e,t,n={},r=0){if(!t)return this.getSnapshot();let s=Number.isFinite(e)&&e>0?e:0;if(this.state==="idle"){let l=Xi(t.sector);if(l){let h=vi(l,r),u=Ss(t,h);this._applyAlignment(u),this.inEnvelope=!1}return this.getSnapshot()}let o=li(this.stationId);if(!o||o.sectorIndex!==t.sector||t.jump>0)return this.abort("sector-changed"),this.getSnapshot();let a=vi(o,r);if(this.state==="docked")return t.pos.copy(a.pos),t.vel.copy(a.vel),t.q.copy(a.q),t.rate.set(0,0,0),t.throttle=0,t.boost=0,t.bank=0,t.auto=!1,t.speed=a.vel.length(),this.lateralX=0,this.lateralY=0,this.axialDist=0,this.rollErrDeg=0,this.closureMps=0,this.inEnvelope=!0,this.getSnapshot();if(this.state==="undocking"){this._undockElapsed+=s;let l=Ss(t,a),h=o.frame==="nacre"?vi(o,r+s):a,u=Math.max(0,l.axialDist),d=mr(0,.75,this._undockElapsed),m=1-.5*mr(dd*.65,dd,u),v=d2*Math.max(.25,d)*m;this._undockSpeed=mt.damp(this._undockSpeed,v,6,s);let y=u+this._undockSpeed*s,f=new E(mt.damp(l.lateralX,0,8,s),mt.damp(l.lateralY,0,8,s),y),p=new E(0,0,this._undockSpeed);t.pos.copy(f).applyQuaternion(h.q).add(h.pos);let _=gd(h,t.pos,new E);t.vel.copy(p).applyQuaternion(h.q).add(_),t.q.rotateTowards(h.q,3*s).normalize(),t.rate.set(0,0,0),t.throttle=0,t.boost=0,t.bank=0,t.auto=!1,t.speed=t.vel.length();let M=Ss(t,h);if(this._applyAlignment(M),this.inEnvelope=!1,y>=dd||this._undockElapsed>=6){let b=this.stationId;this.state="idle",this.stationId=null,this.assisted=!1,this.abortReason=null,this.inEnvelope=!1,this.clearanceCaption="Clear of berth corridor \u2014 manual flight restored.",this._emit("dock-undocked",b,{stationId:b,axialDist:y})}return this.getSnapshot()}if(this.state==="approaching"){if(m2(n))return this.abort("manual-override"),this.getSnapshot();let l=Ss(t,a),h=o.frame==="nacre"?vi(o,r+s):a;this._stepAssistedSpline(s,t,a,h,l);let u=Ss(t,h);return this._applyAlignment(u),u.inEnvelope&&u.axialDist<10&&u.lateralErr<4&&u.rollErrDeg<6&&this._completeCapture(t,h,o,!0),this.getSnapshot()}let c=Ss(t,a);if(this._applyAlignment(c),c.relPosLocal.length()>this.clearanceRangeM*1.4)return this.abort("left-corridor"),this.getSnapshot();if(c.inSpatialBox){if(c.closureMps>Sa){if(this.abortReason="overspeed",this.inEnvelope=!1,this.clearanceCaption=`Wave-off: closure ${c.closureMps.toFixed(1)} m/s exceeds ${Sa} m/s limit.`,c.axialDist<10){let l=new E(c.lateralX,c.lateralY,18),h=new E(c.relVelLocal.x*.3,c.relVelLocal.y*.3,10);t.pos.copy(l).applyQuaternion(a.q).add(a.pos),t.vel.copy(h).applyQuaternion(a.q).add(a.vel),t.speed=t.vel.length()}return this._emit("dock-rejected",o.id,{stationId:o.id,reason:"overspeed",closureMps:c.closureMps}),this.getSnapshot()}if(!c.inAttitude){let l=c.rollErrDeg>=md?"roll-misaligned":"heading-misaligned";if(this.abortReason=l,this.inEnvelope=!1,this.clearanceCaption=l==="roll-misaligned"?`Align roll within ${md}\xB0 of berth axis (current ${c.rollErrDeg.toFixed(1)}\xB0).`:"Align ship nose with berth approach axis.",c.axialDist<6){let h=new E(c.lateralX,c.lateralY,8),u=new E(c.relVelLocal.x*.4,c.relVelLocal.y*.4,Math.max(4,c.relVelLocal.z));t.pos.copy(h).applyQuaternion(a.q).add(a.pos),t.vel.copy(u).applyQuaternion(a.q).add(a.vel),t.speed=t.vel.length()}return this._emit("dock-rejected",o.id,{stationId:o.id,reason:l,rollErrDeg:c.rollErrDeg}),this.getSnapshot()}if(c.inSpeed)return this._completeCapture(t,a,o,!1),this.getSnapshot()}else c.axialDist>-6&&c.axialDist<18&&c.lateralErr>=pd&&c.lateralErr<24?(this.abortReason="lateral-offset",this.clearanceCaption=`Center laterally within ${pd} m of bay axis (offset ${c.lateralErr.toFixed(1)} m).`):c.axialDist>=24&&c.closureMps<=Sa&&(this.abortReason=null);return this.getSnapshot()}getSnapshot(){return Object.freeze({state:this.state,stationId:this.stationId,assisted:this.assisted,lateralX:this.lateralX,lateralY:this.lateralY,axialDist:this.axialDist,rollErrDeg:this.rollErrDeg,closureMps:this.closureMps,inEnvelope:this.inEnvelope,abortReason:this.abortReason,clearanceCaption:this.clearanceCaption})}},g2=Object.freeze([{sectorIndex:0,sectorId:"kepler",stationId:"kepler.meridian",courier:{id:"kepler.courier-04",name:"Courier Halcyon-04",destGateId:"k-v",basePeriodSec:180,repairedPeriodSec:150,phaseOffsetSec:12,detourOffset:new E(-2200,1450,1800)},tender:{id:"kepler.tender-02",name:"Tender Kestrel-02",fromGateId:"k-u",basePeriodSec:210,phaseOffsetSec:45,approachOffset:new E(1600,-780,1100)}},{sectorIndex:1,sectorId:"vesper",stationId:"vesper.spindle",courier:{id:"vesper.courier-09",name:"Courier Verdigris-09",destGateId:"v-u",basePeriodSec:190,repairedPeriodSec:165,phaseOffsetSec:28,detourOffset:new E(1950,1100,-1400)},tender:{id:"vesper.tender-05",name:"Tender Iceglass-05",fromGateId:"v-k",basePeriodSec:220,phaseOffsetSec:70,approachOffset:new E(-1500,920,-1200)}},{sectorIndex:2,sectorId:"umbra",stationId:"umbra.cairn",courier:{id:"umbra.courier-12",name:"Courier Basalt-12",destGateId:"u-k",basePeriodSec:185,repairedPeriodSec:160,phaseOffsetSec:18,detourOffset:new E(-1750,1250,1300)},tender:{id:"umbra.tender-08",name:"Tender Selenite-08",fromGateId:"u-v",basePeriodSec:215,phaseOffsetSec:60,approachOffset:new E(1450,880,1500)}}]);function fd(i,e){return i?i instanceof Set?i.has(e):Array.isArray(i)?i.includes(e):!1:!1}function lm(i,e,t,n,r,s=new E){let o=Yi(r,0,1),a=1-o,c=a*a,l=o*o,h=c*a,u=3*c*o,d=3*a*l,m=l*o;return s.set(i.x*h+e.x*u+t.x*d+n.x*m,i.y*h+e.y*u+t.y*d+n.y*m,i.z*h+e.z*u+t.z*d+n.z*m)}function um(i,e){let t=Ut.sectors[i];return t&&(t.gates.find(n=>n.id===e)||t.gates[0])||null}function Eo(i,e,t){let n=(i+e)%t;return(n<0?n+t:n)/t}function hm(i,e,t=.16){return(i%e+e)%e<e*t}var fl=class{constructor(e={}){this.defs=e.defs||g2}_resolveDef(e){return typeof e=="string"?this.defs.find(t=>t.sectorId===e)||null:this.defs[e]||null}_evalCourierPos(e,t,n,r,s,o){let a=t.approachAxis,c=t.pos.clone().addScaledVector(a,42),l=t.pos.clone().addScaledVector(a,110),h=t.pos.clone().addScaledVector(a,680),u=n.pos.clone().addScaledVector(n.axis,-420),d=n.pos.clone(),m,v;if(e.sectorId==="kepler"&&s){let f=jt(qn("kepler.silent-relay"),o,new E);m=f.clone().add(new E(0,140,0)),v=f.clone().lerp(u,.55).add(new E(0,90,0))}else{let f=h.clone().lerp(u,.5).add(e.courier.detourOffset);m=h.clone().lerp(f,.65),v=f.clone().lerp(u,.65)}if(r<.1){let f=mr(0,1,r/.1);return{phase:"berth-prep",phaseProgress:f,wantBay:!0,pos:c.clone().lerp(l,f)}}if(r<.25){let f=mr(0,1,(r-.1)/.15);return{phase:"outbound-corridor",phaseProgress:f,wantBay:r<.18,pos:l.clone().lerp(h,f)}}if(r<.8){let f=(r-.25)/.55;return{phase:"cruise",phaseProgress:f,wantBay:!1,pos:lm(h,m,v,u,f)}}if(r<.92){let f=mr(0,1,(r-.8)/.12);return{phase:"gate-transit",phaseProgress:f,wantBay:!1,pos:u.clone().lerp(d,f)}}let y=(r-.92)/.08;return{phase:"turnaround",phaseProgress:y,wantBay:!1,pos:d.clone().addScaledVector(n.axis,900+y*600)}}_evalTenderPos(e,t,n,r){let s=t.approachAxis,o=n.pos.clone().addScaledVector(n.axis,360),a=t.pos.clone().addScaledVector(s,680),c=t.pos.clone().addScaledVector(s,48),l=t.pos.clone().addScaledVector(t.right,64).addScaledVector(s,26),h=t.pos.clone().addScaledVector(t.right,340).addScaledVector(s,420),u=o.clone().lerp(a,.5).add(e.tender.approachOffset),d=o.clone().lerp(u,.6),m=u.clone().lerp(a,.6);if(r<.12){let y=mr(0,1,r/.12);return{phase:"arrival-staging",phaseProgress:y,wantBay:!1,pos:n.pos.clone().lerp(o,y)}}if(r<.62){let y=(r-.12)/.5;return{phase:"inbound-cruise",phaseProgress:y,wantBay:!1,pos:lm(o,d,m,a,y)}}if(r<.84){let y=mr(0,1,(r-.62)/.22);return{phase:"final-approach",phaseProgress:y,wantBay:!0,pos:a.clone().lerp(c,y)}}if(r<.95){let y=(r-.84)/.11;return{phase:"berth-unload",phaseProgress:y,wantBay:!1,pos:c.clone().lerp(l,mr(0,.35,y))}}let v=mr(0,1,(r-.95)/.05);return{phase:"departing-clear",phaseProgress:v,wantBay:!1,pos:l.clone().lerp(h,v)}}getActors(e,t=0,n=[],r={}){let s=this._resolveDef(e);if(!s)return[];let o=Number.isFinite(t)?t:0,a=fd(n,"repair-relay"),c=fd(n,"predict-gaps"),l=fd(n,"activate-surface-guide"),h=li(s.stationId),u=vi(h,o),d=um(s.sectorIndex,s.courier.destGateId),m=um(s.sectorIndex,s.tender.fromGateId),v=!!(r.yieldToPlayer||r.playerDocking&&r.playerDocking.stationId===s.stationId&&r.playerDocking.state!=="idle"),y=s.sectorId==="kepler"&&a?s.courier.repairedPeriodSec:s.courier.basePeriodSec,f=s.tender.basePeriodSec,p=.05,_=Eo(o,s.courier.phaseOffsetSec,y),M=Eo(o-p,s.courier.phaseOffsetSec,y),b=Eo(o+p,s.courier.phaseOffsetSec,y),A=vi(h,o-p),R=vi(h,o+p),I=this._evalCourierPos(s,u,d,_,a,o),T=this._evalCourierPos(s,A,d,M,a,o-p),x=this._evalCourierPos(s,R,d,b,a,o+p).pos.clone().sub(T.pos).divideScalar(2*p),S=I.phase,w=I.pos.clone(),H=I.wantBay,O=!1;v&&H&&(H=!1,O=!0,S="holding-yield",w=u.pos.clone().addScaledVector(u.approachAxis,480).addScaledVector(u.right,-180).addScaledVector(u.up,70),x.copy(u.vel));let k=Eo(o,s.tender.phaseOffsetSec,f),N=Eo(o-p,s.tender.phaseOffsetSec,f),$=Eo(o+p,s.tender.phaseOffsetSec,f),q=this._evalTenderPos(s,u,m,k),L=this._evalTenderPos(s,A,m,N),F=this._evalTenderPos(s,R,m,$).pos.clone().sub(L.pos).divideScalar(2*p),ce=q.phase,fe=q.pos.clone(),Z=q.wantBay,te=!1;if(Z&&(v||H)&&(Z=!1,te=!0,ce="holding-yield",fe=u.pos.clone().addScaledVector(u.approachAxis,520).addScaledVector(u.right,190).addScaledVector(u.up,85),F.copy(u.vel)),r.shipPos){let z=(vt,Pe)=>{let xe=vt.distanceTo(r.shipPos);xe<120&&vt.addScaledVector(u.right,Pe*(140-xe))};z(w,-1),z(fe,1)}let pe=s.sectorId==="kepler"?a?"restored-lane":"detour":s.sectorId==="vesper"&&c?"predicted-gap":"standard",ae=s.sectorId==="umbra"&&l?"surface-guide":"standard",ye=x.length(),Re=ye>.1?x.clone().divideScalar(ye):u.approachAxis.clone(),me=F.length(),qe=me>.1?F.clone().divideScalar(me):u.forward.clone(),Be=Object.freeze({id:s.courier.id,name:s.courier.name,role:"courier",sectorIndex:s.sectorIndex,sectorId:s.sectorId,stationId:s.stationId,destinationId:s.courier.destGateId,phase:S,phaseProgress:I.phaseProgress,cycleProgress:_,pos:w,vel:x,dir:Re,speedMps:ye,bayReserved:H,yielding:O,routeMode:pe,relayRepaired:a,transponderActive:s.sectorId!=="kepler"||a,navLights:Object.freeze({port:"red",starboard:"green",strobe:O?"amber-hold":s.sectorId==="kepler"&&a?"cyan-beacon":"white-double",strobeOn:hm(o,O?1.2:1.6,.18),beacon:H?"docking":O?"holding":"cruise",intensity:H?1:.75})}),at=Object.freeze({id:s.tender.id,name:s.tender.name,role:"tender",sectorIndex:s.sectorIndex,sectorId:s.sectorId,stationId:s.stationId,destinationId:s.stationId,phase:ce,phaseProgress:q.phaseProgress,cycleProgress:k,pos:fe,vel:F,dir:qe,speedMps:me,bayReserved:Z,yielding:te,routeMode:ae,relayRepaired:a,transponderActive:!0,navLights:Object.freeze({port:"red",starboard:"green",strobe:te?"amber-hold":"amber-pulse",strobeOn:hm(o+.4,te?1:1.8,.22),beacon:Z?"approach":ce==="berth-unload"?"docked":te?"holding":"cruise",intensity:Z?1:.7})});return[Be,at]}isBayReserved(e,t=0,n=[],r={}){let o=this.getActors(e,t,n,r).find(a=>a.bayReserved);return{reserved:!!o,actorId:o?o.id:null,role:o?o.role:null}}};var vd=140,v2=180,dm=.75,y2=3.2,x2=2.1,fm=.7,yd=8,pm=6,xd=4.5,b2=1.5,Ea=.1,mm=350,_2=220,bd=.004,M2=4,R2=.42,pl=.32,_d=Object.freeze(new E(0,1,0)),wo=new E,gr=new E,Md=new E,wa=new E,Rd=new E,ml=new E,gl=new E,gm=new E,vl=new E,Es=new E,ws=new E,vm=new E,Fa=new E,Fs=new E,Id=new E,Pa=new E,Ps=new E,Ad=new E,Td=new E,Sd=new E,It=new E,Pi=new E,Ui=new E,Fo=new E,ym=new E,yl=new E,xm=new E,bm=new E,xl=new E,Po=new E,_m=new E,Ed=new E,Us=new E,Mm=new E,wd=new E,Rm=new E,I2=new E,Uo=new ft,Fd=new ft,Im=new ft,Li=(i,e,t)=>i<e?e:i>t?t:i,vr=i=>i<0?0:i>1?1:i,No=(i,e,t)=>{let n=vr((t-i)/(e-i));return n*n*(3-2*n)};function Ho(i){return mt.lerp(x2,y2,vr(i))}function Ns(i,e){let t=i.x-_t.x,n=i.z-_t.z;return e.set(Jt*n,0,-Jt*t)}function zr(i,e,t){let n=e*Jt,r=Math.cos(n),s=Math.sin(n),o=i.x,a=i.y,c=i.z;return t.set(o*r+c*s,a,-o*s+c*r)}function bl(i,e,t){if(t<=0)return;wd.set(0,1,0).applyQuaternion(i);let n=Li(wd.dot(e),-1,1);n>.999999||(n<-.9999?(Rm.set(1,0,0).applyQuaternion(i).normalize(),Fd.setFromAxisAngle(Rm,Math.PI)):Fd.setFromUnitVectors(wd,e),Im.copy(Fd).multiply(i).normalize(),i.rotateTowards(Im,t).normalize())}function _l(i,e){let t=i.length();if(t<1e-4)return-(Mt+e);let n=1/t,r=Is(i.x*n,i.y*n,i.z*n);return t-(Mt+r+e)}function A2(i,e,t){let n=Mt+_2+t;gl.subVectors(e,i);let r=gl.lengthSq(),s=0;if(r>1e-12&&(s=Li(-i.dot(gl)/r,0,1)),gm.copy(i).addScaledVector(gl,s),gm.lengthSq()>n*n)return null;let o=_l(i,t);if(o<=0)return{s:0,overlap:!0,phi0:o};let a=Math.sqrt(r);if(a<1e-9)return null;let c=Math.max(4,Math.min(64,Math.ceil(a/2))),l=0;for(let h=1;h<=c;h++){let u=h/c;if(vl.lerpVectors(i,e,u),_l(vl,t)<=0){let d=l,m=u;for(let v=0;v<14;v++){let y=(d+m)*.5;vl.lerpVectors(i,e,y),_l(vl,t)<=0?m=y:d=y}return{s:m,overlap:!1,phi0:o}}l=u}return null}var Ml=class{constructor(e={}){this.onEvent=typeof e.onEvent=="function"?e.onEvent:null,this.reset()}reset(){this.gearDeploy=0,this.gearCompression=0,this.gearOverride=null,this.landed=!1,this.padId=null,this.landedLocalDir=new E(0,1,0),this.landedSurfaceRadiusM=Mt,this.landedSurfaceSlopeDeg=0,this.landedSurfaceNormalLocal=new E(0,1,0),this.landedBiome=null,this.landingAssist=!1,this.targetPadId="rim-pad",this.dustIntensity=0,this._touchdownDustBurst=0,this._liftoffGrace=0,this._alertCooldown=0,this._warnTimer=0,this._latchedWarning=null,this._latchedSlopeWarning=!1,this._latchedSinkWarning=!1,this._prevPos=null,this._prevVel=new E,this._prevSpeed=0,this._lastFlightTickIndex=null,this._lastSector=null,this._lastTimeSec=null,this._lastLocalDir=null,this._lastSnapshot=this._makeInactiveSnapshot()}cloneState(){return{gearDeploy:this.gearDeploy,gearCompression:this.gearCompression,gearOverride:this.gearOverride,landed:this.landed,padId:this.padId,landedLocalDir:this.landedLocalDir.toArray(),landedSurfaceRadiusM:this.landedSurfaceRadiusM,landedSurfaceSlopeDeg:this.landedSurfaceSlopeDeg,landedSurfaceNormalLocal:this.landedSurfaceNormalLocal.toArray(),landedBiome:this.landedBiome,landingAssist:this.landingAssist,targetPadId:this.targetPadId,dustIntensity:this.dustIntensity,_touchdownDustBurst:this._touchdownDustBurst,_liftoffGrace:this._liftoffGrace,_alertCooldown:this._alertCooldown,_warnTimer:this._warnTimer,_latchedWarning:this._latchedWarning,_latchedSlopeWarning:this._latchedSlopeWarning,_latchedSinkWarning:this._latchedSinkWarning}}restoreState(e){e&&(this.gearDeploy=e.gearDeploy??0,this.gearCompression=e.gearCompression??0,this.gearOverride=e.gearOverride??null,this.landed=!!e.landed,this.padId=e.padId??null,Array.isArray(e.landedLocalDir)&&this.landedLocalDir.fromArray(e.landedLocalDir).normalize(),this.landedSurfaceRadiusM=e.landedSurfaceRadiusM??Mt,this.landedSurfaceSlopeDeg=e.landedSurfaceSlopeDeg??0,Array.isArray(e.landedSurfaceNormalLocal)&&this.landedSurfaceNormalLocal.fromArray(e.landedSurfaceNormalLocal).normalize(),this.landedBiome=e.landedBiome??null,this.landingAssist=!!e.landingAssist,this.targetPadId=e.targetPadId||"rim-pad",this.dustIntensity=e.dustIntensity??0,this._touchdownDustBurst=e._touchdownDustBurst??0,this._liftoffGrace=e._liftoffGrace??0,this._alertCooldown=e._alertCooldown??0,this._warnTimer=e._warnTimer??0,this._latchedWarning=e._latchedWarning??null,this._latchedSlopeWarning=!!e._latchedSlopeWarning,this._latchedSinkWarning=!!e._latchedSinkWarning,this._prevPos=null,this._lastFlightTickIndex=null)}get snapshot(){return this._lastSnapshot}getTelemetry(){return this._lastSnapshot}setGear(e){if(e==null)return this.gearOverride=null,this.gearOverride;let t=!!e;return!t&&this.landed?!0:(this.gearOverride=t,t)}setTargetPad(e){return(e==="rim-pad"||e==="shadow-basin")&&(this.targetPadId=e),this.targetPadId}setLandingAssist(e,t=null){if(typeof e=="string"&&(t=e,e=!0),!!!e||this.landed)return this.landingAssist=!1,!1;if(t==="rim-pad"||t==="shadow-basin")this.targetPadId=t;else if(this._lastLocalDir){let r=this._lastLocalDir.dot(Pn["rim-pad"].unitDir),s=this._lastLocalDir.dot(Pn["shadow-basin"].unitDir);this.targetPadId=s>r?"shadow-basin":"rim-pad"}else this.targetPadId!=="rim-pad"&&this.targetPadId!=="shadow-basin"&&(this.targetPadId="rim-pad");return this.gearOverride===!1&&(this.gearOverride=null),this.landingAssist=!0,!0}_emit(e,t,n=null,r=null){e&&typeof e.emit=="function"&&e.emit(t,n,r),this.onEvent&&this.onEvent({kind:t,subjectId:n,payload:r})}_makeInactiveSnapshot(){return Object.freeze({active:!1,inGravityWell:!1,aglM:1/0,radialDistM:1/0,sinkRateMps:0,lateralSpeedMps:0,slopeDeg:0,safeSlope:!0,gearDeploy:this.gearDeploy,gearCompression:0,landed:!1,padId:null,biome:null,dustIntensity:0,localUp:Object.freeze([0,1,0]),landingAssist:!1,warning:null,slopeWarning:!1,sinkWarning:!1,targetPadId:this.targetPadId,gravityMps2:0,frameBlend:0})}_recordHistory(e,t,n){this._prevPos||(this._prevPos=new E),this._prevPos.copy(e.pos),this._prevVel.copy(e.vel),this._prevSpeed=e.speed,this._lastTimeSec=t,this._lastSector=e.sector,n&&(this._lastLocalDir||(this._lastLocalDir=new E),this._lastLocalDir.copy(n))}_animateGear(e,t,n){let r;if(this.landed?r=1:this.gearOverride!==null?r=this.gearOverride?1:0:t&&n<vd?r=1:!t||n>v2?r=0:r=this.gearDeploy>=.5?1:0,e>0){let s=r-this.gearDeploy,o=dm*e;Math.abs(s)<=o?this.gearDeploy=r:this.gearDeploy=vr(this.gearDeploy+Math.sign(s)*o)}}tick(e,t,n={},r=0){let s=Number.isFinite(e)&&e>0?e:0,o=Number.isFinite(r)?r:(this._lastTimeSec??0)+s;if(!!!(t&&t.sector===ci&&!(t.jump>0)))return this._lastSector===ci&&(this.landed=!1,this.padId=null,this.landingAssist=!1,this.gearCompression=0,this.dustIntensity=0,this._touchdownDustBurst=0,this._warnTimer=0,this._latchedWarning=null,this._latchedSlopeWarning=!1,this._latchedSinkWarning=!1,this._prevPos=null,this._lastFlightTickIndex=null,this._lastLocalDir=null),this.gearOverride===null&&s>0&&(this.gearDeploy=Math.max(0,this.gearDeploy-dm*s)),this._lastSector=t?t.sector:null,this._lastTimeSec=o,this._lastSnapshot=this._makeInactiveSnapshot(),this._lastSnapshot;let c=typeof t.tickIndex=="number"?t.tickIndex:0,l=this._lastFlightTickIndex===null?c>0:c!==this._lastFlightTickIndex;this._lastFlightTickIndex=c,this._liftoffGrace>0&&(this._liftoffGrace=Math.max(0,this._liftoffGrace-s)),this._alertCooldown>0&&(this._alertCooldown=Math.max(0,this._alertCooldown-s)),this._warnTimer>0&&(this._warnTimer=Math.max(0,this._warnTimer-s),this._warnTimer===0&&(this._latchedWarning=null,this._latchedSlopeWarning=!1,this._latchedSinkWarning=!1)),this._touchdownDustBurst>0&&(this._touchdownDustBurst=Math.max(0,this._touchdownDustBurst-s*1.4));let h=n||{},u=Number(h.yaw)||0,d=Number(h.pitch)||0,m=Number(h.roll)||0,v=Number(h.thrust)||0,y=Number(h.strafeX)||0,f=Number(h.strafeY)||0,p=!!h.boost,_=!!h.brake,M=!!h.matchVel,b=!!(h.abort||h.abortLanding);if(this.landed){let Oe=Ho(this.gearDeploy),ie=this.landedSurfaceRadiusM+Oe;if(Po.copy(this.landedLocalDir).multiplyScalar(ie),ln(Po,o,xl),t.pos.distanceTo(xl)>80)this.landed=!1,this.padId=null,this.landingAssist=!1,this._prevPos=null;else{if(zr(this.landedLocalDir,o,It).normalize(),Ns(xl,Pi),f>Ea||v>Ea||p){let ne=this.padId;this.landed=!1,this.padId=null,this.landingAssist=!1,this._liftoffGrace=.45,this._touchdownDustBurst=.9;let se=p?18:f>Ea?Math.max(10,14*f):Math.max(12,16*v);t.pos.copy(xl).addScaledVector(It,.12+se*s),t.vel.copy(Pi).addScaledVector(It,se),v>Ea&&(t.throttle=Math.max(t.throttle||0,Li(.25*v,0,1))),t.speed=t.vel.length(),this.gearCompression=mt.damp(this.gearCompression,0,10,s),this._emit(t,"liftoff",ne,{padId:ne});let K=Ho(this.gearDeploy),we=t.pos.distanceTo(_t),ve=Math.max(0,we-this.landedSurfaceRadiusM-K);return this.dustIntensity=vr(this._touchdownDustBurst),this._recordHistory(t,o,this.landedLocalDir),this._lastSnapshot=Object.freeze({active:!0,inGravityWell:!0,aglM:ve,radialDistM:we,sinkRateMps:-se,lateralSpeedMps:0,slopeDeg:this.landedSurfaceSlopeDeg,safeSlope:this.landedSurfaceSlopeDeg<=As,gearDeploy:this.gearDeploy,gearCompression:this.gearCompression,landed:!1,padId:ne==="surface"?null:ne,biome:this.landedBiome,dustIntensity:this.dustIntensity,localUp:Object.freeze([It.x,It.y,It.z]),landingAssist:!1,warning:null,slopeWarning:!1,sinkWarning:!1,targetPadId:this.targetPadId,gravityMps2:Aa*(Mt/we)*(Mt/we),frameBlend:1}),this._lastSnapshot}this._animateGear(s,!0,0),this.gearCompression=s>0?mt.damp(this.gearCompression,pl,4.5,s):this.gearCompression;let U=this.landedSurfaceRadiusM+Ho(this.gearDeploy);Po.copy(this.landedLocalDir).multiplyScalar(U),ln(Po,o,t.pos),Ns(t.pos,t.vel),t.speed=t.vel.length(),t.rate&&t.rate.set(0,0,0),t.throttle=0,t.boost=0,t.bank=0,s>0&&(Uo.setFromAxisAngle(_d,Jt*s),t.q.premultiply(Uo).normalize(),zr(this.landedSurfaceNormalLocal,o,_m).normalize(),bl(t.q,_m,3.5*s)),this.dustIntensity=s>0?mt.damp(this.dustIntensity,this._touchdownDustBurst*.45,5,s):this.dustIntensity,this._recordHistory(t,o,this.landedLocalDir);let B=Math.max(Mt*.5,U);return this._lastSnapshot=Object.freeze({active:!0,inGravityWell:!0,aglM:0,radialDistM:U,sinkRateMps:0,lateralSpeedMps:0,slopeDeg:this.landedSurfaceSlopeDeg,safeSlope:this.landedSurfaceSlopeDeg<=As,gearDeploy:this.gearDeploy,gearCompression:this.gearCompression,landed:!0,padId:this.padId,biome:this.landedBiome,dustIntensity:vr(this.dustIntensity),localUp:Object.freeze([It.x,It.y,It.z]),landingAssist:!1,warning:null,slopeWarning:!1,sinkWarning:!1,targetPadId:this.targetPadId,gravityMps2:Aa*(Mt/B)*(Mt/B),frameBlend:1}),this._lastSnapshot}}if(l){let Oe=Math.max(t.vel.length(),this._prevSpeed,50)*Math.max(s,.008333333333333333)*2.5+25;this._prevPos&&this._prevPos.distanceTo(t.pos)<=Oe?wo.copy(this._prevPos):wo.copy(t.pos).addScaledVector(t.vel,-s),gr.copy(t.pos);let ie=_||M;t.assist&&!t.auto&&!ie&&!v&&!y&&!f&&!p&&t.vel.lengthSq()===0&&this._prevVel.lengthSq()>0&&this._prevVel.lengthSq()<.1&&t.vel.copy(this._prevVel).multiplyScalar(Math.exp(-s*2.7))}else wo.copy(t.pos),gr.copy(t.pos);let A=b||Math.abs(u)>.05||Math.abs(d)>.05||Math.abs(m)>.05||Math.abs(v)>.05||Math.abs(y)>.05||Math.abs(f)>.05||p||_||M;this.landingAssist&&A&&(this.landingAssist=!1,this._emit(t,"disengage","landing-assist",{reason:b?"abort":"manual-override"})),Ad.subVectors(gr,_t);let R=Ad.length();R>1e-4?It.copy(Ad).divideScalar(R):It.set(0,1,0),pr(gr,o,Td);let I=Td.length();I>1e-4?Sd.copy(Td).divideScalar(I):Sd.set(0,1,0);let T=fr(Sd),g=R-Mt,x=g<dr,S=x?No(dr,dr-mm,g):0,w=Math.max(Mt*.5,R),H=x?Aa*(Mt/w)*(Mt/w)*S:0;Ns(gr,Pi);let O=Math.max(0,R-T.radiusM-Ho(this.gearDeploy));this._animateGear(s,x,O),this.gearCompression=s>0?mt.damp(this.gearCompression,0,8,s):this.gearCompression,xm.copy(t.vel);let k=!1;if(this.landingAssist&&s>0){t.auto&&(t.auto=!1),t.throttle=0,t.boost=0,t.rate&&t.rate.set(0,0,0),l&&this._prevPos&&this._prevPos.distanceTo(wo)<.001&&t.vel.copy(this._prevVel),k=!0;let Oe=Pn[this.targetPadId]||Pn["rim-pad"];zr(Oe.unitDir,o,Ed).normalize();let ie=Li(It.dot(Ed),-1,1),U=Math.acos(ie)*Math.max(R,Mt);Us.copy(Ed).addScaledVector(It,-ie),Us.lengthSq()>1e-10?Us.normalize():ie<0?Math.abs(It.y)<.9?Us.set(-It.z,0,It.x).normalize():Us.set(1,0,0):Us.set(0,0,0);let B,ne=U>55?Math.min(420,85+U*.22):0;if(U>55&&O<ne)B=-Math.min(35,(ne-O)*.5);else if(U>20&&O<40)B=Li((O-34)*.25,-8,1.5);else if(O<=25)B=mt.lerp(b2,xd,No(2,25,O));else if(O<=vd)B=xd;else{let Ce=O-vd,re=Ce/(Ce+35);B=xd+Math.min(260,Math.sqrt(2*9.5*Ce))*re}this.gearDeploy<.85&&O<16&&(B=Math.min(B,0));let se=O<15?1.4:O<50?6:O<150?28:180,K=O<15?.5:.75,we=U<.15?0:Math.min(se,U*K);Mm.copy(Pi).multiplyScalar(S).addScaledVector(Us,we).addScaledVector(It,-B);let ve=O<40?5.5:3.6,ge=1-Math.exp(-s*ve);t.vel.lerp(Mm,ge),S>0&&(Uo.setFromAxisAngle(_d,Jt*s*S),t.q.premultiply(Uo).normalize()),bl(t.q,It,2*s)}else if(x&&s>0){let Oe=_||M;if(S>0&&(t.assist||t.auto||Oe)){let U=Oe?6:t.auto?4:2.7,B=1-Math.exp(-s*U);l?t.vel.addScaledVector(Pi,S*B):Oe&&t.vel.lerp(Pi,S*B)}H>0&&t.vel.addScaledVector(It,-H*s),this._liftoffGrace>0&&(v>Ea||p)&&O<40&&t.vel.addScaledVector(It,8*s);let ie=S*No(500,150,O);ie>0&&(Uo.setFromAxisAngle(_d,Jt*s*ie),t.q.premultiply(Uo).normalize());let V=I2.subVectors(t.vel,Pi).length();if(t.assist&&!t.auto&&O<350&&V<120&&Math.abs(d)<.05&&Math.abs(m)<.05){let U=.65*No(350,80,O)*No(120,40,V);U>1e-4&&bl(t.q,It,U*s)}}l&&!k?(bm.subVectors(t.vel,xm),gr.addScaledVector(bm,s)):gr.copy(wo).addScaledVector(t.vel,s);let N=Ho(this.gearDeploy),$=s,q=o-s;if(Md.copy(wo),wa.copy(gr),s===0)t.pos.copy(gr);else for(let Oe=0;Oe<M2&&$>1e-7;Oe++){pr(Md,q,Rd),pr(wa,q+$,ml);let ie=A2(Rd,ml,N);if(!ie){t.pos.copy(wa),$=0;break}if(ie.overlap&&ie.phi0>=-.05&&_l(ml,N)>0&&this._liftoffGrace>0){t.pos.copy(wa),$=0;break}let V=q+$*ie.s;Es.lerpVectors(Rd,ml,ie.s);let U=Es.length();U>1e-4?ws.copy(Es).divideScalar(U):ws.set(0,1,0);let B=fr(ws),ne=B.radiusM+N;Es.copy(ws).multiplyScalar(ne),ln(Es,V,vm),zr(ws,V,Fa).normalize(),zr(B.normal,V,Fs).normalize(),Ns(vm,Id),Ui.subVectors(t.vel,Id);let se=Ui.dot(Fa),K=Math.max(0,-se),we=Math.max(0,-Ui.dot(Fs)),ve=Math.max(K,we);Fo.copy(Ui).addScaledVector(Fa,-se);let ge=Fo.length(),Ce=this.gearDeploy>fm,re=ve<=yd,Fe=ge<=pm,Le=B.slopeDeg<=As;if(this._liftoffGrace<=0&&Ce&&re&&Fe&&Le){this.landed=!0,this.landingAssist=!1,this.padId=B.padId||"surface",this.landedLocalDir.copy(ws),this.landedSurfaceRadiusM=B.radiusM,this.landedSurfaceSlopeDeg=B.slopeDeg,this.landedSurfaceNormalLocal.copy(B.normal),this.landedBiome=B.biome,Po.copy(this.landedLocalDir).multiplyScalar(ne),ln(Po,o,t.pos),Ns(t.pos,t.vel),t.speed=t.vel.length(),t.throttle=0,t.boost=0,t.bank=0,t.rate&&t.rate.set(0,0,0),zr(this.landedSurfaceNormalLocal,o,Fs).normalize(),bl(t.q,Fs,.45),this.gearCompression=Li(pl+ve/yd*(1-pl),pl,1),this._touchdownDustBurst=Li(.45+ve/10,.45,1),this._warnTimer=0,this._latchedWarning=null,this._latchedSlopeWarning=!1,this._latchedSinkWarning=!1,this._emit(t,"touchdown",this.padId,{padId:this.padId,biome:B.biome,slopeDeg:B.slopeDeg,sinkRateMps:K,lateralSpeedMps:ge,aglM:0}),$=0;break}let be=!Le,Ve=!re,Ue=!Ce;this._latchedSlopeWarning=be,this._latchedSinkWarning=Ve,this._latchedWarning=Ve?"HIGH SINK RATE":be?"STEEP SLOPE":Ue?"DEPLOY GEAR":"HIGH LATERAL SPEED",this._warnTimer=.75,this.landingAssist&&(Ve||be||Ue)&&(this.landingAssist=!1),Es.copy(ws).multiplyScalar(ne+bd),ln(Es,V,t.pos);let je=Ui.dot(Fs);ym.copy(Fs).multiplyScalar(je),Fo.subVectors(Ui,ym);let Y=Ve?.65:.8,Te=Math.max(3.2,-je*R2);yl.copy(Fo).multiplyScalar(Y).addScaledVector(Fs,Te);let ee=yl.dot(Fa);if(ee<1.8&&yl.addScaledVector(Fa,1.8-ee),t.vel.copy(yl).add(Id),t.speed=t.vel.length(),t.shake=Math.max(t.shake||0,Li(.28+ve/25,.28,1)),Ve||Ue?(t.boost=0,t.throttle=0):be&&(t.boost=0,t.throttle>0&&(t.throttle*=.25)),this.gearDeploy>.2&&(this.gearCompression=Li(.45+ve/18,.45,1)),this._touchdownDustBurst=Li(Math.max(this._touchdownDustBurst,.4+ve/20),0,1),this._alertCooldown<=0){let oe=Ve?"sink":be?"slope":Ue?"gear":"lateral";this._emit(t,"alert",`nacre-${oe}`,{reason:oe,slopeDeg:B.slopeDeg,sinkRateMps:ve,lateralSpeedMps:ge,gearDeploy:this.gearDeploy}),this._alertCooldown=.25}q=V,$=ie.overlap?0:$*Math.max(0,1-ie.s),Md.copy(t.pos),wa.copy(t.pos).addScaledVector(t.vel,$)}pr(t.pos,o,Pa);let L=Pa.length();L>1e-4?Ps.copy(Pa).divideScalar(L):Ps.set(0,1,0);let j=fr(Ps),F=Ho(this.gearDeploy),ce=j.radiusM+F;if(!this.landed&&L<ce){Pa.copy(Ps).multiplyScalar(ce+bd),ln(Pa,o,t.pos),L=ce+bd,zr(Ps,o,It).normalize(),Ns(t.pos,Pi),Ui.subVectors(t.vel,Pi);let Oe=Ui.dot(It);Oe<0&&t.vel.addScaledVector(It,-Oe+1.5)}else zr(Ps,o,It).normalize(),Ns(t.pos,Pi);t.speed=t.vel.length();let fe=t.pos.distanceTo(_t),Z=fe-Mt,te=Z<dr,pe=te?No(dr,dr-mm,Z):0,ae=Math.max(Mt*.5,fe),ye=te?Aa*(Mt/ae)*(Mt/ae)*pe:0,Re=this.landed?0:Math.max(0,fe-ce);Ui.subVectors(t.vel,Pi);let me=Ui.dot(It),qe=this.landed?0:-me;Fo.copy(Ui).addScaledVector(It,-me);let Be=this.landed?0:Fo.length(),at=j.slopeDeg<=As,z=!this.landed&&te&&Re<160&&!at,vt=!this.landed&&te&&qe>yd&&Re<Math.max(140,qe*4.5),Pe=!!(z||this._latchedSlopeWarning),xe=!!(vt||this._latchedSinkWarning),he=this._latchedWarning;if(!he&&!this.landed&&te&&(xe?he="HIGH SINK RATE":Pe?he="STEEP SLOPE":Re<80&&Be>pm?he="HIGH LATERAL SPEED":Re<50&&this.gearDeploy<=fm&&(he="DEPLOY GEAR")),te&&Re<65){let Oe=vr(1-Re/65),ie=this.landed?this._touchdownDustBurst*.45:vr(Math.abs(t.throttle||0)*.9+(t.boost||0)*1.2+Math.hypot(y,f)*.65+(this.landingAssist?.55:0)+(qe>.25?.25:0)+this._touchdownDustBurst),V=vr(Oe*Oe*ie);this.dustIntensity=s>0?mt.damp(this.dustIntensity,V,6,s):V}else this.dustIntensity=s>0?mt.damp(this.dustIntensity,0,6,s):0;return this._recordHistory(t,o,Ps),this._lastSnapshot=Object.freeze({active:!0,inGravityWell:te,aglM:Re,radialDistM:fe,sinkRateMps:qe,lateralSpeedMps:Be,slopeDeg:j.slopeDeg,safeSlope:at,gearDeploy:this.gearDeploy,gearCompression:this.gearCompression,landed:this.landed,padId:this.landed?this.padId:j.padId,biome:j.biome,dustIntensity:vr(this.dustIntensity),localUp:Object.freeze([It.x,It.y,It.z]),landingAssist:this.landingAssist,warning:he,slopeWarning:Pe,sinkWarning:xe,targetPadId:this.targetPadId,gravityMps2:ye,frameBlend:pe}),this._lastSnapshot}};var Am=new E,Rl=class{constructor(e={}){this.onEvent=typeof e.onEvent=="function"?e.onEvent:()=>{},this.echo=new hl({onEvent:t=>this.onEvent(t)}),this.docking=new dl({onEvent:t=>this.onEvent(t)}),this.traffic=new fl,this.nacre=new Ml({onEvent:t=>this.onEvent(t)}),this.customWaypoint=null,this.finaleActive=!1,this.finaleReplay=null,this.lastEchoSnap=null,this.lastDockSnap=null,this.lastNacreSnap=null,this.lastTraffic=[],this.headlight=!1}toggleEcho(){return this.echo.toggle(),this.echo.active}toggleHeadlight(){return this.headlight=!this.headlight,this.headlight}toggleGear(){let e=(this.lastNacreSnap?.gearDeploy??0)>.5;return this.nacre.setGear(!e),!e}trackEntityById(e,t=0){if(!e)return this.customWaypoint=null,null;let n=qn(e);if(n){this.echo.selectSite(n.id);let s=jt(n,t,new E);return this.customWaypoint={id:n.id,name:n.name,kind:"site",sectorIndex:n.sectorIndex,pos:s,entity:n},this.customWaypoint}let r=li(e);if(r){let s=jt(r,t,new E);return this.customWaypoint={id:r.id,name:r.name+" Station",kind:"station",sectorIndex:r.sectorIndex,pos:s,entity:r},this.customWaypoint}if(e==="rim-pad"||e==="shadow-basin"){let s=Pn[e];if(s){let o=ln(s.localPos,t,new E);return this.customWaypoint={id:e,name:s.name,kind:"pad",sectorIndex:ci,pos:o,anchor:s},this.customWaypoint}}return null}getContextAction(e,t=0){let n=this.lastDockSnap||this.docking.getSnapshot(),r=this.lastNacreSnap,s=this.lastEchoSnap;if(n.state==="docked")return s?.allSites?.some(c=>c.state==="recorded")?{id:"transmit",label:"Transmit Echo Recording",key:"Enter",kind:"amber"}:n.stationId===Rt.finale.dock&&s?.finale?.mainAvailable&&!this.finaleActive?{id:"finale",label:"Align Constellation \xB7 Finale",key:"Enter",kind:"cyan"}:{id:"undock",label:"Undock from Bay",key:"Enter",kind:"cyan"};if(n.state==="cleared"||n.state==="approaching")return n.assisted?{id:"dock-abort",label:"Abort Dock Assist",key:"Enter",kind:"amber"}:{id:"dock-assist",label:"Engage Dock Assist",key:"Enter",kind:"cyan"};if(r?.landed)return{id:"liftoff",label:"Ignite Liftoff Thrusters",key:"Enter",kind:"amber"};if(r?.inGravityWell){if(r.landingAssist)return{id:"land-abort",label:"Cancel Landing Assist",key:"Enter",kind:"amber"};if(r.aglM<1200)return{id:"land-assist",label:"Engage Landing Assist",key:"Enter",kind:"cyan"}}let o=Xi(e.sector);return o&&!e.jump&&(jt(o,t,Am),e.pos.distanceTo(Am)<=(o.clearanceRangeM||4500))?{id:"dock-clearance",label:`Request Clearance \xB7 ${o.name}`,key:"Enter",kind:"cyan"}:null}executeContextAction(e,t=0){let n=this.getContextAction(e,t);if(!n)return null;if(n.id==="dock-clearance"){let r=this.docking.requestClearance(e,t);return{...n,result:r}}if(n.id==="dock-assist")return this.docking.engageAssist(!0),{...n,ok:!0};if(n.id==="dock-abort")return this.docking.abort("pilot-abort"),{...n,ok:!0};if(n.id==="transmit"){let r=this.echo.fileAtStation(this.docking.stationId);return{...n,result:r,saveNeeded:!!(r?.ok&&!r.alreadyFiled)}}if(n.id==="finale")return this.finaleReplay=this.echo.buildFinaleReplay(),this.finaleActive=!0,this.echo.setActive(!0),{...n,ok:!0,replay:this.finaleReplay};if(n.id==="undock"){let r=this.docking.undock(e,t);return{...n,result:r}}if(n.id==="land-assist"){let r=this.customWaypoint?.kind==="pad"?this.customWaypoint.id:"rim-pad";return this.nacre.setLandingAssist(!0,r),{...n,ok:!0}}return n.id==="land-abort"?(this.nacre.setLandingAssist(!1),{...n,ok:!0}):n.id==="liftoff"?(e.vel.addScaledVector(new E(...this.lastNacreSnap?.localUp||[0,1,0]),18),this.nacre.landed=!1,{...n,ok:!0}):null}tick(e,t,n,r,s,o=!1){return o?this.lastNacreSnap=this.nacre.getTelemetry():(this.docking.tick(e,t,n,s),this.lastNacreSnap=this.nacre.tick(e,t,n,s),this.echo.tick(e,t,r,s)),this.lastDockSnap=this.docking.getSnapshot(),this.lastEchoSnap=this.echo.getSnapshot(t,s,r),this.lastTraffic=this.traffic.getActors(t.sector,s,this.lastEchoSnap.worldDeltas),this.customWaypoint&&(this.customWaypoint.sectorIndex!==t.sector?this.customWaypoint=null:this.customWaypoint.entity?jt(this.customWaypoint.entity,s,this.customWaypoint.pos):this.customWaypoint.anchor&&ln(this.customWaypoint.anchor.localPos,s,this.customWaypoint.pos)),{echo:this.lastEchoSnap,docking:this.lastDockSnap,nacre:this.lastNacreSnap,traffic:this.lastTraffic,waypoint:this.customWaypoint,contextAction:o?null:this.getContextAction(t,s)}}toEchoRenderSnapshot(e,t=0){let n=this.lastEchoSnap;if(!n)return{active:!1};let r=n.uncertaintyEllipsoid,s=n.selectedState==="located"||n.selectedState==="recorded"||n.selectedState==="filed",o=[],a=n.allSites?.find(l=>l.id==="kepler.silent-relay");if(e.sector===0&&a&&(a.state==="recorded"||a.state==="filed")){let l=Xi(0);if(l){let h=jt(l,t,new E),u=new E(...a.worldPos),d=u.clone().lerp(h,.5).add(new E(0,620,0));o.push({style:a.state==="filed"?"verified":"inferred",points:[u.toArray(),d.toArray(),h.toArray()]})}}let c=this.finaleActive&&this.finaleReplay?this.finaleReplay.points.filter(l=>l.sector===e.sector).map(l=>l.pos):null;return{active:!!(n.active||this.finaleActive),scanOrigin:e.pos,bearings:(n.bearingRays||[]).map(l=>({origin:l.origin,dir:l.dir,length:l.lengthM})),uncertainty:r&&r.radiusM>0?{center:r.center,radii:[r.semiMinorM||r.radiusM,r.semiMinorM||r.radiusM,r.semiMajorM||r.radiusM],confidence:s?1:n.selectedState==="one_bearing"?.5:.1,solved:s}:null,ribbons:o,finaleRibbon:c&&c.length>=2?{points:c,visible:!0}:null}}toHolomapSnapshot(e,t){let n=this.lastEchoSnap,r={};for(let s of n?.allSites||[])r[s.id]={state:s.state,bearingCount:s.bearingCount};return{simTime:t,ship:{sector:e.sector,pos:e.pos.toArray(),vel:e.vel.toArray(),headingDeg:e.nav?.headingDeg||0},nav:e.nav,echo:{bearings:n?.bearingRays||[],sites:r,activeSignalId:n?.selectedSiteId||null},traffic:this.lastTraffic||[]}}toJournalProps(e,t){let n=this.lastEchoSnap,r={};for(let s of n?.allSites||[])r[s.id]={state:s.state,bearingCount:s.bearingCount};return{expeditionData:Rt,echoSnapshot:{sites:r,receipts:n?.receipts||[],finale:n?.finale||null},saveStatus:e,currentSectorIndex:t}}serializeVoyage(e){let t=this.docking.getSnapshot(),n=t.state==="docked"?{id:t.stationId,kind:"docked",sector:e.sectorInfo.id}:{id:`${e.sectorInfo.id}.space`,kind:"space",sector:e.sectorInfo.id};return this.echo.serialize({worldTick:e.tickIndex,anchor:n,vessel:{hull:"arclight-07",charge:+e.charge.toFixed(3),assist:e.assist}})}hydrateVoyage(e){e&&this.echo.hydrate(e)}};var Tm="./assets/dust-TU5JHZ3J.webp";var Sm="./assets/clouds-7LASLJXR.webp";var Em="./assets/2k_earth_daymap-BYTGAHMX.jpg";var wm="./assets/lights-FSGFKXAT.webp";var Fm="./assets/2k_moon-6O7VU7H7.jpg";var Pm="./assets/2k_saturn-MMFADFJQ.jpg";var Um="./assets/2k_mars-OZMHJKM7.jpg";var Il=new E,N2=`
varying vec3 vDir;
void main(){
  vDir=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,1.,1.);
}
`,H2=`
uniform sampler2D stars,weather,terrain,lights,rock,saturn,mars;
uniform vec4 body,smallBody;
uniform vec3 sun;
uniform float time,hideSmallBody;
uniform int sector;
varying vec3 vDir;
const float pi=3.14159265;
vec2 latlon(vec3 n){
  return vec2(.5+atan(n.x,-n.z)/(2.*pi),.5+asin(clamp(n.y,-1.,1.))/pi);
}
mat2 rotate(float a){
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
float vesperRingDensity(float radius){
  float wave=sin(radius*74.)*.07+sin(radius*346.)*.073+sin(radius*920.)*.045;
  float rings=.54+wave+.15*sin(radius*29.)+.12*sin(radius*15.);
  if(radius>1.48&&radius<1.545)rings*=.055;
  if(radius>1.66)rings*=.26;
  if(radius<1.18)rings*=.35;
  return rings*smoothstep(1.02,1.15,radius)*(1.-smoothstep(1.86,1.94,radius));
}
void surface(vec3 n, vec3 r, float mu, out vec3 result){
  result=vec3(0.);
  vec3 l=normalize(vec3(.40,.65,-.71));
  float d=dot(n,l);
  float day=smoothstep(-.07,.49,d);
  if(sector==0){l=normalize(vec3(.17,.205,-.97));d=dot(n,l);day=smoothstep(-.012,.26,d);}
  vec3 t=n;
  t.xy=rotate(-.083)*t.xy;
  t.xz=rotate(-1.79)*t.xz;
  vec2 uv=latlon(t)+vec2(time*.000024,0.);
  if(sector==1){
    vec3 axis=normalize(vec3(-.32,.9,.52));
    t=n;
    t.xz=rotate(.552)*t.xz;
    t.yz=rotate(-.59)*t.yz;
    vec2 guv=vec2(latlon(-t).x,.5+asin(clamp(dot(n,axis),-1.,1.))/pi);
    vec3 atm=texture2D(saturn,guv).rgb;
    float gas=texture2D(weather,guv*vec2(1.,5.)).r;
    vec3 bands=(atm*vec3(1.,.83,.72)+.09*gas);
    vec3 vSun=normalize(vec3(.86,.38,.055));
    d=smoothstep(-.25,1.,dot(n,vSun));
    // Analytic ring-on-planet shadow projection (lets sunlight through the Cassini gap).
    float ringShadow=1.;
    float denom=dot(vSun,axis);
    if(abs(denom)>.01){
      float k=-dot(n,axis)/denom;
      if(k>0.){
        float rHit=length(n+vSun*k);
        if(rHit>1.02&&rHit<1.94){
          ringShadow=1.-.78*vesperRingDensity(rHit);
        }
      }
    }
    result=bands*(.092+.86*d*ringShadow)+vec3(.025,.017,.015)+vec3(.98,.56,.23)*exp(-mu*7.)*.42;
    return;
  }
  if(sector==2){
    vec3 dust=texture2D(mars,uv*vec2(1.32,1.15)-vec2(.08,.264)).rgb;
    float veil=texture2D(weather,uv*2.8).r;
    float sunward=dot(n,normalize(vec3(-.96,.29,-.3)));
    result=(dust*vec3(.93,.59,.64)+veil*vec3(.24,.14,.11))*(.08+.72*smoothstep(-.34,.88,sunward))
        +vec3(.86,.25,.16)*exp(-mu*5.)*.7+vec3(.019,.01,.035);
    return;
  }
  vec3 land=texture2D(terrain,uv).rgb;
  float sea=1.-smoothstep(.035,.18,land.r);
  vec2 st=uv*vec2(2.75,2.35)+vec2(-.92+time*.000042,-1.06);
  float c=texture2D(weather,st).r;
  float detail=texture2D(weather,st*2.6+vec2(.633,.35)).r;
  float shadow=texture2D(weather,st+vec2(.0005,-.0007)).r;
  c=clamp(c*1.24*(.68+.56*detail)+detail*.17,0.,1.);
  vec3 ocean=vec3(.005,.075,.151);
  vec3 ground=mix(land*vec3(.36,.51,.61),ocean,sea);
  vec3 cloud=vec3(.78,.89,1.)*(.59+.41*smoothstep(.05,.95,c)+.28*(c-shadow));
  float shine=pow(max(0.,dot(reflect(r,n),l)),35.)*.33;
  vec3 albedo=mix(ground*(1.-shadow*.57)+vec3(.57,.8,1.)*shine*sea,cloud,c);
  vec3 night=texture2D(lights,uv).rgb;
  vec2 cell=floor(uv*vec2(56000.,28000.));
  vec3 grid=fract(cell.xyx*.1031);
  grid+=dot(grid,grid.yzx+33.33);
  float windowLight=fract((grid.x+grid.y)*grid.z);
  float city=max(0.,night.r-.074)*(.34+2.8*pow(windowLight,6.));
  vec3 nightglow=vec3(1.5,.85,.35)*city*(1.-.75*c)*(1.-day);
  float scattered=pow(1.-mu,2.6);
  vec3 col=albedo*(.14+day*.76)*vec3(.90,.99,1.)+nightglow;
  // Subtle polar twilight aurora band near high-latitude night limb.
  float lat=abs(n.y);
  float auroraBand=smoothstep(.64,.82,lat)*(1.-smoothstep(.84,.96,lat));
  float ribbon=.5+.5*sin(uv.x*48.+time*.18+sin(uv.x*19.)*2.);
  col+=vec3(.08,.78,.64)*auroraBand*ribbon*ribbon*(1.-day)*.24*exp(-mu*2.4);
  col+=mix(vec3(.008,.018,.052),vec3(.01,.106,.235),day);
  col+=vec3(.045,.27,.57)*scattered*(.46+.57*day);
  col=mix(col,vec3(.32,.74,1.),exp(-mu*10.)*.69);
  result=col;
}
vec3 shade(vec3 r){
  vec2 p=latlon(r);
  p.x+=float(sector)*.214;
  vec3 bg=texture2D(stars,p).rgb;
  if(sector==1)bg=bg.bgr*vec3(.98,.85,1.15)+vec3(.005,.007,.013);
  if(sector==2)bg=bg*vec3(1.56,.81,1.03)+vec3(.019,.0,.019);
  float m=dot(r,smallBody.xyz);
  if(hideSmallBody<.5&&m>smallBody.w){
    vec3 n=normalize((m-sqrt(max(0.,m*m-smallBody.w*smallBody.w)))*r-smallBody.xyz);
    vec3 rockColor=texture2D(rock,latlon(n)).rgb;
    float k=max(dot(n,normalize(vec3(-.93,.12,-.23))),0.);
    bg=vec3(.028,.048,.071)+rockColor*vec3(.99,.92,.85)*pow(k,.64)*1.28;
    bg+=vec3(.22,.38,.48)*pow(1.-max(0.,-dot(n,r)),5.)*k;
  }
  float b=dot(r,body.xyz), h=b-body.w;
  float sunDist=length(sun-r);
  vec3 halo=sector==0?vec3(.078,.425,1.):(sector==1?vec3(.96,.54,.21):vec3(1.,.22,.085));
  if(h>0.) {
    float k=sqrt(max(.0,b*b-body.w*body.w));
    vec3 n=normalize((b-k)*r-body.xyz);
    float mu=clamp(dot(-r,n),0.,1.);
    surface(n,r,mu,bg);
  }
  float fire=exp(-sunDist*3.);
  float outwards=exp(min(0.,h)*46.);
  bg+=halo*(.31*outwards+.12*exp(min(0.,h)*11.))*exp(-max(h,0.)*110.);
  bg+=(halo*.53+vec3(.38,.4,.41))*exp(-abs(h)*460.)*(.78+fire*.9);
  bg+=halo*fire*exp(-abs(h)*22.)*.41;
  if(sector==1){
    vec3 n=normalize(vec3(-.32,.90,.52));
    float t=dot(body.xyz,n)/dot(r,n);
    float planetR=sqrt(1.-body.w*body.w);
    vec3 ringOffset=t*r-body.xyz;
    float radius=length(ringOffset)/planetR;
    if(t>0.&&radius>1.02&&radius<1.94&&(h<0.||t<b)){
      float alpha=vesperRingDensity(radius);
      // Analytic planet-on-ring eclipse umbra shadow cast by Vesper's sphere.
      vec3 vSun=normalize(vec3(.86,.38,.055));
      vec3 relP=ringOffset/planetR;
      float proj=dot(relP,vSun);
      float perp=length(relP-vSun*proj);
      float umbra=proj<0.?smoothstep(.94,1.06,perp):1.;
      vec3 ringCol=vec3(.88,.72,.55)*(.11+.89*umbra);
      bg=mix(bg,ringCol,alpha);
    }
  }
  // Solar corona and the thin horizontal streak of the simulated lens.
  vec3 light=vec3(1.,.78,.49);
  vec3 dx=(r-sun)*mat3(transpose(mat3(viewMatrix)));
  float d=sunDist;
  float visibility=smoothstep(-.1,.1,dot(r,sun));
  vec3 shine=light*(.026/(.034+d)*exp(-d*3.)+.42*exp(-d*13.));
  shine+=vec3(1.,.94,.83)*(.7*exp(-d*55.)+1.5*(1.-smoothstep(.013,.016,d)));
  shine+=vec3(1.,.69,.36)*exp(-abs(dx.y)*310.)*exp(-d*4.)*.48;
  shine+=vec3(.44,.63,1.)*exp(-abs(dx.y)*1000.)*exp(-d*3.)*.3;
  bg+=shine*visibility;
  return bg;
}
void main(){
  vec3 col=shade(normalize(vDir));
  float hash=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  gl_FragColor=vec4(col+(hash-.5)/255.,1.);
}
`;async function Nm(i){let e=new Gc,t={time:{value:0},hideSmallBody:{value:0},sector:{value:0},body:{value:new Tt},smallBody:{value:new Tt},sun:{value:new E}};await Promise.all(Object.entries({stars:Tm,weather:Sm,terrain:Em,lights:wm,rock:Fm,saturn:Pm,mars:Um}).map(async([h,u])=>{let d=await e.loadAsync(u);d.wrapS=d.wrapT=gs,d.anisotropy=h==="weather"?4:1,t[h]={value:d}}));let n=new Ge(new Dr(2,2),new Ke({uniforms:t,vertexShader:N2,fragmentShader:H2,depthWrite:!1,depthTest:!1}));n.frustumCulled=!1,n.renderOrder=-200,i.add(n);let r=ur(42),s=[],o=[];for(let h=0;h<38e3;h++){let u=r()*2-1,d=r()*Math.PI*2,m=Math.sqrt(1-u*u);s.push(Math.cos(d)*m,u,Math.sin(d)*m),o.push(r()**6,r(),r())}let a=new et;a.setAttribute("position",new He(s,3)),a.setAttribute("light",new He(o,3)),t.scale={value:1};let c=new xo(a,new Ke({uniforms:t,depthTest:!1,depthWrite:!1,blending:Vt,vertexShader:`
      attribute vec3 light;
      uniform vec4 body,smallBody;
      uniform float scale,hideSmallBody;
      varying vec3 vColor;
      varying float power;
      void main(){
        vec3 p=mat3(viewMatrix)*position;
        gl_Position=projectionMatrix*vec4(p,1.);
        gl_Position.z=gl_Position.w;
        float h=body.w-dot(body.xyz,position);
        if(h<.0||(hideSmallBody<.5&&dot(smallBody.xyz,position)>smallBody.w)||p.z>0.)gl_Position=vec4(2.,2.,2.,1.);
        gl_PointSize=clamp((1.6+light.x*2.+pow(light.x,15.)*7.)*scale,1.5,15.);
        power=light.x;
        vColor=mix(vec3(.46,.69,1.),vec3(1.,.83,.67),light.y)*(.25+light.x*.91)*(.41+.7*light.z)*smoothstep(0.,.014,h);
      }`,fragmentShader:`
      varying vec3 vColor;
      varying float power;
      void main(){
        vec2 st=gl_PointCoord-.5;
        float d=length(st);
        float k=exp(-d*d*(17.+pow(power,6.)*210.))+.24*pow(power,5.)*exp(-d*5.);
        gl_FragColor=vec4(vColor*k,1.);
      }`}));c.renderOrder=-199,c.frustumCulled=!1,i.add(c);let l=(h,u,d)=>{Il.fromArray(u).normalize(),h.value.set(Il.x,Il.y,Il.z,d)};return(h,u,d,m=!1)=>{t.sector.value=h,t.time.value=u,t.hideSmallBody.value=m?1:0,t.scale.value=Math.min(1.8,d/800),h===0?(l(t.body,[-.63,-.68,-.38],.535),l(t.smallBody,[-.124,.175,-1],.99889),t.sun.value.set(-.351,.085,-1).normalize()):h===1?(l(t.body,[-.42,.125,-.95],.931),l(t.smallBody,[.54,-.185,-1],.998),t.sun.value.set(.61,.21,-1).normalize()):(l(t.body,[.62,-.49,-.73],.76),l(t.smallBody,[-.217,.158,-1],.9964),t.sun.value.set(-.59,-.044,-1).normalize())}}var Hm=Math.PI/180,Wn=(i,e,t)=>[Math.cos(i*Hm)*e,Math.sin(i*Hm)*e,t];function $o(){let i=[],e=[],t=[],n=new Map;function r(s,o,a){let c=n.get(o);c||(c=new ke(o),n.set(o,c)),i.push(...s),e.push(c.r,c.g,c.b,a)}return{face(s,o,a=1,c=a){let l=i.length/3;for(let h=0;h<s.length;h++)r(s[h],o,h===1||h===2?c:a),h>1&&t.push(l,l+h-1,l+h)},finish(s){let o=new et;return o.setIndex(t),o.setAttribute("position",new He(i,3)),o.setAttribute("color",new He(e,4)),s.isMeshPhongMaterial&&o.computeVertexNormals(),new Ge(o,s)}}}function $2(){let i=$o(),e=$o(),t=$o(),n=$o(),r=$o(),s=$o(),o=1186855,a=3228499,c=7767700,l=11121849,h=14935515,u=16351259,d=4582911,m=14155775,v=16757812;function y(T,g,x,S,w,H,O=.38,k=0){let N=w,$=O,q=x,L=S,j=[[q,-N+$,k*.3],[q,N-$,k*.3],[q+$,N,k*.3],[L-$,N,k],[L,N-$,k],[L,-N+$,k],[L-$,-N,k],[q+$,-N,k*.3]],F=H===o?a:H===a?c:l,ce=[o,F,H,F,a,F,H,F],fe=pe=>j.map(([ae,ye,Re])=>Wn(T+Re+pe*(g-T-Re*2),ae,ye)),Z=Math.ceil((g-T)/3.75),te=fe(0);g-T<360&&i.face([...te].reverse(),a);for(let pe=1;pe<=Z;pe++){let ae=fe(pe/Z);for(let ye=0;ye<8;ye++){let Re=(ye+1)%8;i.face([te[ye],te[Re],ae[Re],ae[ye]],ce[ye])}te=ae}g-T<360&&i.face(te,a)}function f(T,g,x,S,w,H,O,k=1,N=k){let $=Math.ceil((x-g)/3);for(let q=0;q<$;q++){let L=g+(x-g)*q/$,j=g+(x-g)*(q+1)/$;T.face([Wn(L,S,H),Wn(L,w,H),Wn(j,w,H),Wn(j,S,H)],O,k,N),T.face([Wn(j,S,-H),Wn(j,w,-H),Wn(L,w,-H),Wn(L,S,-H)],O,k,N)}}function p(T,g,x,S,w,H,O){let k=Math.ceil((x-g)/3);for(let N=0;N<k;N++){let $=g+(x-g)*N/k,q=g+(x-g)*(N+1)/k;T.face([Wn($,S,w),Wn($,S,H),Wn(q,S,H),Wn(q,S,w)],O)}}function _(T,g,x){let S=x+.15;p(e,T,g,S,2.52,-2.52,o),p(e,T,g,S+.11,.17,-.17,c),p(e,T,g,S,5.25,4.42,c),p(e,T,g,S,-4.42,-5.25,c);for(let w=T+.4;w<g-1.25;w+=2.6)p(e,w,w+.34,S+.22,5.57,-5.57,a),p(e,w+.63,w+1.2,S+.16,1.95,.65,c),p(t,w+.62,w+1.23,S+.17,-.89,-1.39,m)}function M(T,g,x,S){for(let w of[-1,1]){let H=Wn(T,g,w*x);for(let O of[1,2.5]){let k=N=>[H[0]+O*S*Math.cos(N*Math.PI/6),H[1]+S/O**3*Math.sin(N*Math.PI/6),H[2]];for(let N=0;N<12;N++)s.face([H,k(N),k(N+1)],16738057,1,0)}}}y(0,360,74.25,87.3,4.45,o,.6),y(0,360,74.15,77.3,5.62,a,.34),y(0,360,77.55,79.55,5.06,o,.16),f(t,0,360,74.7,76.55,5.7,d),f(t,0,360,75.1,75.88,5.75,m);for(let T of[-3.9,3.9])p(t,0,360,74.05,T-.56,T+.56,d);p(t,0,360,74.05,-.16,.16,m);for(let T=0;T<6;T++){let g=30+T*60,x=T%2===0,S=x?7.1:4.5,w=x?55.3:52.7;y(g+S-1,g+w+1,80,88.1,5.4,a),y(g+S,g+27.8,80.6,89.35,6.4,T%3?l:c,.63,.86),y(g+32.2,g+w,80.6,89.35,6.4,h,.63,.86);for(let[k,N]of[[g+S+1,g+26.8],[g+33.2,g+w-1]]){_(k,N,89.35),f(e,k,N,81.4,82,6.45,a),f(e,k,N,86.9,88,6.45,o),f(e,k+.3,N-.3,87.6,87.89,6.5,c),f(e,k+1.8,k+3,81.25,88.7,6.55,u),f(e,k+3.25,k+3.53,81.25,88.7,6.55,a);for(let $=k+5;$<N-.6;$+=4.25)f(e,$,$+.16,81.2,88.6,6.48,a),f(e,$+.3,$+.57,83.5,84.5,6.48,c);for(let $=N-3;$<N;$+=.55)f(e,$,$+.31,83.5,85.9,6.5,a),f(t,$,$+.29,87.05,87.52,6.53,m)}let H=x?g+20:g+12;y(H-2.8,H+2.8,87.8,91.15,5.94,o,.45,.66),y(H-1,H+1.6,89.7,92.74,4.86,a,.28,.31),y(H-.18,H+.27,92,x?98.6:95.35,1.92,c,.14),y(H+.69,H+.91,92,x?96.4:94.1,1.31,l,.1),f(t,H-1.21,H+1.23,89.83,90.44,6.08,v),y(g+27.25,g+32.75,79.9,90.5,6,o,.5,.65);for(let k=0;k<4;k++){let N=g+27.9+k*1.22;y(N,N+.57,79.6,90.05,6.99,k%3?a:c,.2),f(t,N,N+.58,84,85.3,7.06,k%3?m:v)}for(let k=0;k<10;k++){let N=g+6*k;y(N-.6,N+.6,76.7,80.55,5.96,k%2?a:c,.2),f(t,N+.74,N+5.26,77.98,78.56,5.18,k%3?d:m),p(e,N-.44,N+.44,74.02,-4.9,4.9,c),p(t,N-.19,N+.19,74,-2.65,2.65,m)}f(n,g,g+17,74.16,74.86,5.98,m),f(n,g+18.2,g+20,74.16,74.86,5.98,m),f(n,g+21.2,g+22,74.16,74.86,5.98,m);let O=x?97:93;y(g-S,g+S,77.4,O,7.78,o,.89,2.1),x&&_(g-4.9,g+4.9,O);for(let k of[-1,1]){let N=k>0?g+1.36:g-S+.36,$=k>0?g+S-.36:g-1.36;if(y(N,$,78.34,O-1,9.66,x?h:c,.85,x?1.16:.38),f(e,N+.72,$-.72,81,83.6,9.73,u),f(e,N+.72,$-.72,84,84.6,9.73,o),x){let q=(N+$)/2;f(e,q-1,q+1,87.8,92,9.75,a);for(let L=0;L<4;L++)f(e,q-.92,q+.92,88.1+L,88.54+L,9.8,l);y(q-.47,q+.47,94,98,5.9,c,.28),y(q-.16,q+.16,97.8,100,1.86,l,.1)}}y(g-1.45,g+1.45,75.93,O+1.6,8.54,a,.4);for(let k=0;k<7;k++){let N=82+k*1.47;f(e,g-1.34,g+1.34,N,N+.77,8.63,o),f(t,g-.86,g+.86,N,N+.39,8.7,k%3?7646143:m)}f(t,g-.45,g+.45,76.66,81.16,8.61,m),y(g-1.1,g+1.1,O-3.5,O+1.12,10.53,o,.36),p(t,g-.8,g+.8,O+1.72,3,1.94,v),p(t,g-.8,g+.8,O+1.72,-1.94,-3,v),f(t,g-.81,g+.81,O-2.33,O+.39,10.61,v),M(g,O-.97,10.77,x?6.8:4.4)}for(let[T,g,x,S]of[[60,69,0,.046],[69,73,.046,.18],[73,75.55,.18,.74],[75.55,77,.74,.35],[77,80,.35,.092],[80,86,.092,0]])f(r,0,360,T,g,6.61,40447,x,S);let b=new Ai({vertexColors:!0,specular:8688547,shininess:42}),A=b.clone();A.polygonOffset=!0,A.polygonOffsetUnits=-1;let R=()=>new zn({vertexColors:!0,toneMapped:!1,polygonOffset:!0,polygonOffsetUnits:-2}),I=()=>new zn({vertexColors:!0,transparent:!0,blending:Vt,depthWrite:!1,toneMapped:!1,side:At,forceSinglePass:!0});return[i.finish(b),e.finish(A),t.finish(R()),n.finish(R()),r.finish(I()),s.finish(I())]}function $m(){let i=new Ot,[e,t,n,r,s,o]=$2();i.name="Orbital transit array",i.add(e,t,n,r,s,o);function a(c,l,h=0){let u=mt.clamp(h,0,1);r.rotation.z-=l*(.11+u*.55),s.material.opacity=.85+.07*Math.sin(c*1.7)+u*1.62,o.material.opacity=.55+.42*Math.pow(.5+.5*Math.cos(c*3),7),n.material.color.setRGB(1+u*1.8,1+u*.24,1)}return{group:i,update:a}}var Un=[151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142,8,99,37,240,21,10,23,190,6,148,247,120,234,75,0,26,197,62,94,252,219,203,117,35,11,32,57,177,33,88,237,149,56,87,174,20,125,136,171,168,68,175,74,165,71,134,139,48,27,166,77,146,158,231,83,111,229,122,60,211,133,230,220,105,92,41,55,46,245,40,244,102,143,54,65,25,63,161,1,216,80,73,209,76,132,187,208,89,18,169,200,196,135,130,116,188,159,86,164,100,109,198,173,186,3,64,52,217,226,250,124,123,5,202,38,147,118,126,255,82,85,212,207,206,59,227,47,16,58,17,182,189,28,42,223,183,170,213,119,248,152,2,44,154,163,70,221,153,101,155,167,43,172,9,129,22,39,253,19,98,108,110,79,113,224,232,178,185,112,104,218,246,97,228,251,34,242,193,238,210,144,12,191,179,162,241,81,51,145,235,249,14,239,107,49,192,214,31,181,199,106,157,184,84,204,176,115,121,50,45,127,4,150,254,138,236,205,93,222,114,67,29,24,72,243,141,128,195,78,66,215,61,156,180];for(let i=0;i<256;i++)Un[256+i]=Un[i];function Pd(i){return i*i*i*(i*(i*6-15)+10)}function Hs(i,e,t){return e+i*(t-e)}function Wr(i,e,t,n){let r=i&15,s=r<8?e:t,o=r<4?t:r==12||r==14?e:n;return((r&1)==0?s:-s)+((r&2)==0?o:-o)}var Al=class{noise(e,t,n){let r=Math.floor(e),s=Math.floor(t),o=Math.floor(n),a=r&255,c=s&255,l=o&255;e-=r,t-=s,n-=o;let h=e-1,u=t-1,d=n-1,m=Pd(e),v=Pd(t),y=Pd(n),f=Un[a]+c,p=Un[f]+l,_=Un[f+1]+l,M=Un[a+1]+c,b=Un[M]+l,A=Un[M+1]+l;return Hs(y,Hs(v,Hs(m,Wr(Un[p],e,t,n),Wr(Un[b],h,t,n)),Hs(m,Wr(Un[_],e,u,n),Wr(Un[A],h,u,n))),Hs(v,Hs(m,Wr(Un[p+1],e,t,d),Wr(Un[b+1],h,t,d)),Hs(m,Wr(Un[_+1],e,u,d),Wr(Un[A+1],h,u,d))))}};var Ua=new qt;function k2(i,e){let t=new lr(1,i),n=new Al,r=t.getAttribute("position"),s=[];for(let o=0;o<r.count;o++){let a=r.getX(o),c=r.getY(o),l=r.getZ(o),h=v=>n.noise(32*e+a*v+7,c*v+18.63,l*v+1),u=Math.abs(h(3.2)),d=1+h(1.34)*.43-.23*u+.083*h(7)+.062*h(16),m=ht(.95-u*.95+.25*h(8)+h(16)*.14);s.push(m,m,m),r.setXYZ(o,a*d*1.14,c*d*.86,l*d)}return t.setAttribute("color",new He(s,3)),t.computeVertexNormals(),t}var O2=()=>new Ke({vertexColors:!0,uniforms:{sector:{value:0}},vertexShader:`
    varying vec3 vN,vP;
    varying float vLight,vFog;
    void main(){
      vec4 p=instanceMatrix*vec4(position,1.);
      vec4 mv=modelViewMatrix*p;
      gl_Position=projectionMatrix*mv;
      vP=position;
      vN=normalize(mat3(instanceMatrix)*normal);
      vLight=color.r;
      vFog=1.-smoothstep(12000.,30000.,length(mv.xyz));
    }`,fragmentShader:`
    uniform int sector;
    varying vec3 vN,vP;
    varying float vLight,vFog;
    float hash(vec3 p){
      p=fract(p*.1031);
      p+=dot(p,p.zyx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    void main(){
      float speckle=hash(floor(vP*110.));
      float grain=hash(floor(vP*41.));
      vec3 n=normalize(vN+normalize(vP)*.63);
      float lighting=max(0.,dot(n,normalize(vec3(sector==1?.96:-.96,.42,-.65))));
      vec3 stone=mix(vec3(.057,.07,.091),vec3(.74,.65,.53),pow(lighting,.92));
      stone+=max(0.,dot(n,normalize(vec3(-.2,.94,-.5))))*vec3(.14,.18,.235);
      if(sector==1)stone*=vec3(1.2,1.,.79);
      if(sector==2)stone*=vec3(1.28,.78,.87);
      vec3 col=stone*(.31+.81*vLight)*(.73+.32*speckle+.26*grain);
      gl_FragColor=vec4(mix(vec3(.025,.04,.067),col,vFog),1.);
    }`});function V2(i){let e=ur(3152),t=[],n=[];for(let a=0;a<1200;a++){let c=[e()-.5,e()-.5,e()-.5];t.push(...c,...c);let l=e();n.push(l,0,l,1)}let r=new et;r.setAttribute("position",new He(t,3)),r.setAttribute("tail",new He(n,2));let s={velocity:{value:new E},boost:{value:0},jump:{value:0},time:{value:0}},o=new ys(r,new Ke({uniforms:s,transparent:!0,depthWrite:!1,blending:Vt,vertexShader:`
      uniform vec3 velocity;
      uniform float boost,jump,time;
      attribute vec2 tail;
      varying float lum;
      void main(){
        vec3 p=fract(position-cameraPosition/750.+.5)-.5;
        vec3 mv=mat3(viewMatrix)*(p*750.+velocity*tail.y*(.011+.016*boost));
        vec3 tube=vec3(position.xy*610.,-mod(500.*position.z-time*550.,560.)-22.+tail.y*126.);
        if(jump>.01)mv=tube;
        float speed=clamp(length(velocity)/120.,0.,1.);
        lum=(.11+tail.x*.54)*(.18+.82*tail.y)*
          (jump>.01?jump:(1.-smoothstep(190.,369.,length(p)*750.))*speed);
        gl_Position=projectionMatrix*vec4(mv,1.);
      }`,fragmentShader:`
      varying float lum;
      void main(){gl_FragColor=vec4(.57,.84,1.,lum);}
    `}));return o.frustumCulled=!1,i.add(o),(a,c)=>{o.visible=a.speed>1||a.jump>0,s.velocity.value.copy(a.vel),s.boost.value=a.boost,s.jump.value=a.warp,s.time.value=c}}function km(i,e=Yr){let t=-1,n=e.forSector(0).rocks,r=O2(),o=[[0,Math.min(6,n.length)],[Math.min(6,n.length),Math.min(60,n.length)],[Math.min(60,n.length),n.length]].map(([c,l],h)=>{let u=Math.max(0,l-c),d=new oi(k2([16,4,2][h],h),r,u);return d.instanceMatrix.setUsage(Lt),d.frustumCulled=!1,i.add(d),m=>{for(let v=0;v<u;v++){let{pos:y,r:f,spin:p,angles:_}=n[c+v];Ua.position.copy(y),Ua.rotation.set(_[0]+m*p,_[1]-m*p*.27,_[2]),Ua.scale.setScalar(f),Ua.updateMatrix(),d.setMatrixAt(v,Ua.matrix)}d.instanceMatrix.needsUpdate=!0}}),a=V2(i);return(c,l)=>{t!==c.sector&&(t=c.sector,r.uniforms.sector.value=t,n=e.forSector(t).rocks);for(let h=0;h<o.length;h++)o[h](l);a(c,l)}}var Dn=15329242,Om=16776687,ko=10792369,vn=5595756,ct=2370098,$s=1054237,Jr=8950681,An=16750096,Vm=4381695,Na=15335423;function q2(){let e=new Uint8Array(262144),t=12071;function n(){return t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296}let r=Float32Array.from({length:256*256},n),s=(c,l)=>r[(l&255)*256+(c&255)];function o(c,l){let h=c|0,u=l|0,d=c-h,m=l-u;return d*=d*(3-2*d),m*=m*(3-2*m),(s(h,u)*(1-d)+s(h+1,u)*d)*(1-m)+(s(h,u+1)*(1-d)+s(h+1,u+1)*d)*m}for(let c=0;c<256*256;c++){let l=c%256,h=c>>8;e[4*c]=r[c]*255,e[4*c+1]=255*(o(l/32,h/32)*.45+o(l/8,h/8)*.33+o(l/2,h/2)*.22),e[4*c+2]=255*(.64*o(l/2,h/32)+.36*o(l,h/8))}for(let c=0;c<960;c++){let l=n()*256,h=n()*256,u=3+n()**3*34,d=n()-.5;for(let m=0;m<u;m++){let v=((h+m&255)*256+(l+m*d&255))*4+3;e[v]=Math.max(e[v],(1-m/u)*(90+165*n()))}}let a=new pa(e,256,256);return a.generateMipmaps=!0,a.wrapS=a.wrapT=gs,a.magFilter=In,a.minFilter=rr,a.needsUpdate=!0,a}function C2(i,e){let t=q2();i.customProgramCacheKey=()=>"arclight-fuselage-v2",i.onBeforeCompile=n=>{n.uniforms.grain={value:t},n.uniforms.nozzleHeat=e,n.vertexShader=`
      attribute vec4 edgeDistance;
      varying vec4 gap;
      varying vec3 hull;
      varying vec2 sheet;
    `+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      gap = edgeDistance;
      hull = position;
      vec3 n = abs(normal);
      sheet = n.z>max(n.x,n.y) ? position.xy : n.x>n.y ? position.yz : position.xz;
    `),n.fragmentShader=`
      uniform sampler2D grain;
      uniform float nozzleHeat;
      varying vec4 gap;
      varying vec3 hull;
      varying vec2 sheet;
    `+n.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec4 patina = texture2D(grain,sheet*.198);
      vec4 marks = texture2D(grain,sheet*.572+vec2(.37,.63));
      float x = abs(hull.x);
      float height = hull.y;
      float d = min(min(gap.x,gap.y),min(gap.z,gap.w));
      float aa = clamp(fwidth(d),.006,.09);
      float span = min(gap.x+gap.z,gap.y+gap.w);
      float plate = smoothstep(.08,.34,span);
      float bolt = length(min(gap.xy,gap.zw)-vec2(.087));
      float screw = smoothstep(.32,.58,span)*(1.-smoothstep(.008,.034+aa*.38,bolt));
      float enamel = smoothstep(.088,.55,diffuseColor.r);
      float rim = (1.-smoothstep(.001,.021+aa,d))*plate;
      float seam = exp(-d*15.)*plate;
      float stain = patina.g*.62+marks.g*.38;
      float chip = smoothstep(.58,.795,.46*patina.r+.54*patina.g+rim*.35);
      float scuff = clamp(.51*chip*rim+.58*patina.a+.36*marks.a,0.,1.);
      // Scorched ceramic nearest the nozzles, with cooler shadow falling
      // across the narrow liner between each intake and the crew module.
      float soot = smoothstep(2.84,5.02,hull.z)*(1.-smoothstep(1.03,1.72,abs(x-3.43)));
      float recess = (1.-smoothstep(.04,.8,abs(x-1.836)))*(1.-smoothstep(.38,1.55,height));
      float dirt = .92+.68*(stain-.5)+.31*(patina.b-.5)+.19*(patina.r-.5);
      dirt *= 1.-.46*recess;
      dirt *= 1.-soot*(.23+.36*patina.b);
      dirt *= 1.-seam*(.54+.28*stain);
      dirt *= 1.-.83*screw;
      diffuseColor.rgb *= clamp(dirt,.15,1.12);
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.107,.128,.154),scuff*enamel);
    `).replace("#include <opaque_fragment>",`
      vec3 v = normalize(vViewPosition);
      vec3 r = inverseTransformDirection(reflect(-v,normal),viewMatrix);
      float fresnel = pow(1.-clamp(dot(v,normal),0.,1.),3.);
      float sky = smoothstep(-.32,.38,dot(r,normalize(vec3(-.71,-.48,-.65))));
      float glint = (rim*(.009+.088*chip)+.11*scuff)*(.58+.42*enamel)+screw*.015;
      outgoingLight += vec3(.36,.68,1.)*sky*(.014+.064*fresnel)*(1.-.49*enamel);
      outgoingLight += vec3(.81,.91,1.)*glint*(.72+.28*sky);
      // Subtle titanium nozzle collar blackbody thermal glow under sustained boost.
      if (nozzleHeat > 0.005) {
        float collarMask = smoothstep(4.74, 5.46, hull.z) * (1. - smoothstep(1.06, 1.44, abs(x - 3.43)));
        float lipHot = smoothstep(5.26, 5.56, hull.z);
        vec3 blackbody = mix(vec3(.92, .19, .03), vec3(1.52, .72, .22), clamp(nozzleHeat * .8 + lipHot * .4, 0., 1.));
        outgoingLight += blackbody * nozzleHeat * collarMask * (.48 + .52 * lipHot) * (.75 + .25 * rim);
      }
      #include <opaque_fragment>
    `)},i.addEventListener("dispose",()=>t.dispose())}function D2(i){i.customProgramCacheKey=()=>"arclight-canopy",i.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace("#include <opaque_fragment>",`
      vec3 v = normalize(vViewPosition);
      vec3 r = inverseTransformDirection(reflect(-v,normal),viewMatrix);
      float sky = dot(r, normalize(vec3(-.55,-.48,-.81)));
      float limb = .27+sin(r.y*7.)*.012;
      float air = exp(-abs(sky-limb)*23.);
      float sea = smoothstep(limb-.04,limb+.06,sky);
      float fresnel = pow(1.-clamp(dot(v,normal),0.,1.),2.);
      outgoingLight = outgoingLight*.63+vec3(.16,.46,.95)*(.33+fresnel)*(.26*sea+.87*air);
      outgoingLight += vec3(.43,.66,.86)*fresnel*.28;
      #include <opaque_fragment>
    `)}}function B2(i){let e=[new Ai({specular:3817800,shininess:32}),new Ai({specular:9880281,shininess:78,emissive:266528}),new zn({toneMapped:!1})];C2(e[0],i),D2(e[1]);let t=e.map(()=>({xyz:[],rgb:[],edge:[]})),n=new ke,r=1;function s(A,R,I=0,T=1){let g=t[I];n.setHex(R).multiplyScalar(T);let x=I===0&&A.length===4?A.map((w,H)=>A.map((O,k)=>{if(H===k||H===(k+1)%4)return 0;let N=A[(k+1)%4],$=N[0]-O[0],q=N[1]-O[1],L=N[2]-O[2],j=w[0]-O[0],F=w[1]-O[1],ce=w[2]-O[2];return Math.hypot(F*L-ce*q,ce*$-j*L,j*q-F*$)/(Math.hypot($,q,L)||1)})):null;function S(w){let H=A[w];I===0&&g.edge.push(...x?x[w]:[1,1,1,1]),g.xyz.push(H[0]*r,H[1],H[2]);let O=Math.abs(H[0]),k=H[1],N=H[2],$=Math.max(0,1-Math.abs(O-1.88)/.97)*Math.max(0,1.39-k),q=Math.max(0,1-Math.abs(O-4.97)/.91)*Math.max(0,1.46-k),L=I===0?Math.min(.72,.63*$+.54*q):0,j=I===0?(1-L)*Math.min(1,.784+k*.156):1,F=I===0?Math.max(0,N-4.5)*Math.max(0,1.4-Math.abs(O-3.43)):0;g.rgb.push(n.r*j,n.g*j+.039*F,n.b*j+.11*F)}for(let w=2;w<A.length;w++)S(0),S(r>0?w-1:w),S(r>0?w:w-1)}function o([A,R,I,T,g],x=.24){let S=I*x,w=(g-T)*x*.86;return[[R-I+S,T,A],[R+I-S,T,A],[R+I,T+w,A],[R+I,g-w,A],[R+I-S,g,A],[R-I+S,g,A],[R-I,g-w,A],[R-I,T+w,A]]}function a(A,R,I,T=0){let g=[.44,.59,.79,1,1,.94,.73,.54];for(let x=0;x<8;x++){let S=(x+1)%8;s([A[x],A[S],R[S],R[x]],Array.isArray(I)?I[x]:I,T,T===2?1:g[x])}}function c(A,R,I=.24,T=0){let g=A.map(S=>o(S,I));for(let S=1;S<g.length;S++)a(g[S-1],g[S],R,T);let x=Array.isArray(R)?R[2]:R;s(g[0].reverse(),x,T,.67),s(g.at(-1),x,T,T===2?1:.86)}let l=(A,R,I)=>typeof A=="function"?A(R,I):A,h=A=>A.reduce((R,[I,T],g)=>{let[x,S]=A[(g+1)%A.length];return R+I*S-T*x},0);function u(A,R,I,T=0){let g=A.map(([x,S])=>[x,l(R,x,S)+.008,S]);s(h(A)>0?g.reverse():g,I,T)}function d(A,R,I,T,g,x,S=0){u([[A,R],[A,R+T],[A+I,R+T],[A+I,R]],g,x,S)}function m(A,R,I,T,g=.05,x=vn){h(A)>0&&(A=[...A].reverse());let S=A.reduce((N,$)=>N+$[0],0)/A.length,w=A.reduce((N,$)=>N+$[1],0)/A.length,H=A.map(([N,$])=>(N+=(S-N)*g,$+=(w-$)*g,[N,l(R,N,$),$])),O=A.map(([N,$])=>[N,l(R,N,$)-I*.35,$]),k=A.map(([N,$])=>[N,l(R,N,$)-I,$]);s(H,T);for(let N=0;N<A.length;N++){let $=(N+1)%A.length;s([H[$],H[N],O[N],O[$]],T,0,.8),s([O[$],O[N],k[N],k[$]],x,0,.8)}s(k.reverse(),x,0,.42)}c([[-8,0,.22,-.06,.22],[-5.3,0,1.06,-.53,.82],[-2.7,0,1.62,-.89,1.19],[1.6,0,1.53,-1.06,1.05],[3.3,0,1.04,-.85,.47],[4.16,0,.52,-.33,.18]],ct,.39),c([[-8.09,0,.19,-.05,.19],[-7.85,0,.32,-.14,.29],[-5.16,0,1.04,-.59,.95],[-4.76,0,1.15,-.63,1.01]],Dn,.47);let v=(A,R)=>.29+.66*(R+7.85)/2.69;u([[-.122,-7.781],[.122,-7.781],[.261,-5.411],[-.261,-5.411]],v,ct),d(-.057,-7.628,.114,1.64,(A,R)=>v(A,R)+.01,An),d(-.145,-5.849,.29,.18,(A,R)=>v(A,R)+.01,Na,2),c([[-4.69,0,1.18,-.66,1.03],[-2.85,0,1.56,-.88,1.24],[.38,0,1.64,-.83,1.16],[1.09,0,1.43,-.78,1.02]],Dn,.39),c([[-5.2,0,.32,.64,.965],[-3,0,.813,.85,1.69],[-1.7,0,.932,.88,1.91],[-.52,0,.824,.87,1.8],[.55,0,.697,.89,1.43]],$s,.52);function y(A,R,I,T){return Array.from({length:17},(g,x)=>{let S=x*Math.PI/16;return[R*Math.cos(S),I+(T-I)*Math.sin(S),A]})}let f=[y(-5.14,.35,.84,1.026),y(-3,.955,1.06,1.981),y(-2.35,1.027,1.102,2.118),y(-1.72,1.09,1.137,2.201),y(-1.658,1.09,1.135,2.197),y(-.673,1.002,1.088,2.094),y(-.581,.99,1.068,2.071),y(.333,.859,1.058,1.756)];for(let A=1;A<f.length;A++){let R=f[A-1],I=f[A],T=A===4||A===6;for(let g=0;g<16;g++){let x=Math.min(g,15-g),S=[1055011,663857,797503,1323334,1390157,1718610,2113109,2376794][x];s([R[g],R[g+1],I[g+1],I[g]],T?ct:S,T?0:1)}}c([[.32,0,.85,.94,1.77],[.76,0,.73,.78,1.62],[1.96,0,.53,.68,1.135]],Dn,.54);let p=(A,R)=>1.62-.485*(R-.76)/1.2;d(-.15,.783,.3,.889,p,ct),d(-.092,.854,.184,.489,(A,R)=>p(A,R)+.011,An),d(-.092,1.429,.184,.137,(A,R)=>p(A,R)+.011,Na,2),c([[1.08,0,1.25,-.71,.974],[2.03,0,1.15,-.63,1.04],[3.45,0,.73,-.48,.46]],vn,.41),c([[2,0,.81,.17,1.094],[3.47,0,.55,.06,.45],[4.04,0,.39,-.17,.236]],Dn,.36);let _=(A,R)=>1.094-.644*(R-2)/1.47;d(-.305,2.13,.61,1.11,_,$s);for(let A=0;A<6;A++)d(-.268,2.22+A*.175,.536,.061,(R,I)=>_(R,I)+.012,Jr);c([[3.5,0,.49,-.37,.15],[4.26,0,.34,-.25,.094]],ct,.32),c([[4.26,0,.27,-.091,-.017],[4.285,0,.24,-.089,-.028]],16730397,.23,2);for(r of[1,-1]){let A=I=>-.06+.109*I,R=I=>A(I)+.085;m([[.57,-5.81],[1.5,-5.23],[7.38,1.73],[7.34,4.34],[4.32,3.1],[.71,2.95]],A,.67,ct,.033,ct),m([[1.24,-5.38],[1.55,-5.19],[7.3,1.65],[7.3,2.18],[1.4,-3.82]],I=>R(I)-.036,.31,ko,.031),m([[4.2,-1.96],[7.28,1.94],[7.23,4.25],[4.26,2.64]],R,.275,Dn,.037),m([[4.28,2.4],[6.62,3.72],[6.68,4.18],[4.41,3.52]],I=>A(I)+.024,.275,Jr,.04),m([[4.3,2.72],[6.25,3.81],[6.27,4.24],[4.35,3.74]],I=>A(I)+.08,.23,Dn),u([[6.28,.83],[6.86,1.57],[6.86,3.96],[6.28,3.66]],R,An),u([[6.09,.61],[6.19,.74],[6.19,3.61],[6.09,3.55]],R,ct),u([[5.97,2.55],[7.08,3.19],[7.08,3.23],[5.97,2.59]],I=>R(I)+.014,vn);for(let I=0;I<4;I++)d(6.97,2.12+I*.14,.158,.071,R,ct);c([[1.36,7.21,.07,.42,.71],[1.99,7.27,.19,.26,.87],[4.24,7.27,.17,.28,.82],[4.76,7.26,.094,.45,.64]],ct),c([[1.88,7.26,.15,.46,.85],[3.49,7.27,.2,.47,.91],[3.68,7.27,.19,.47,.87]],Dn),c([[3.73,7.27,.193,.46,.88],[4.21,7.27,.17,.46,.85]],An),c([[4.24,7.27,.144,.589,.828],[4.49,7.265,.126,.56,.749]],r>0?7602148:16729891,.23,2),c([[-5.36,1.06,.16,-.22,.52],[-2.61,1.98,.98,-.56,.65],[1.45,2.04,1.21,-.85,.57],[3.57,2.07,.94,-.65,.32]],ct),c([[-4.77,1.065,.22,.02,.76],[-2.37,1.437,.39,-.15,1.181],[.82,1.388,.404,-.18,1.147],[1.57,1.27,.285,.18,1.007]],Om,.42),c([[-4.62,1.16,.126,.48,.755],[-2.48,1.58,.15,.81,1.186],[.44,1.586,.114,.88,1.17]],An,.28),c([[.49,1.6,.127,.81,1.131],[1.63,1.42,.16,.45,.994],[2.7,1.109,.129,.22,.771],[3.69,.791,.093,.04,.335]],Dn),c([[-1.47,1.94,.24,-.37,.64],[3.63,1.88,.42,-.52,.48]],$s);for(let I=0;I<8;I++){let T=1.64+I*.256,g=.79-I*.038;c([[T,1.878,.37,.31,g],[T+.123,1.873,.34,.25,g-.034]],I%3?vn:Jr,.32)}c([[2.97,1.62,.183,-.53,.28],[3.68,1.62,.182,-.39,.25]],vn);for(let I=0;I<3;I++){let T=1.37+I*.25;c([[3.53,T,.097,-.37,.2],[3.781,T,.092,-.32,.141]],ct),c([[3.78,T,.041,-.206,.052],[3.81,T,.031,-.18,.04]],I===1?Na:Vm,.24,2)}M(),b()}function M(){c([[-3.69,2.72,.48,-.29,.53],[-1.61,3.17,1.13,-.76,.99],[.45,3.43,1.36,-1.014,1.18],[3.83,3.43,1.41,-1.057,1.036],[4.93,3.43,1.31,-.99,.898]],ct),c([[-3.71,2.74,.43,-.18,.62],[-2.79,2.96,.79,-.39,.86],[-1.64,3.17,1.175,-.72,1.103],[-.73,3.306,1.298,-.79,1.193]],Dn),c([[-3.758,2.74,.334,-.094,.498],[-3.694,2.74,.38,-.125,.536]],ct),c([[-3.772,2.74,.268,.317,.407],[-3.75,2.74,.291,.281,.439]],Na,.23,2);for(let k=0;k<3;k++){let N=.184-.095*k;c([[-3.776,2.74,.238,N,N+.04],[-3.744,2.74,.264,N-.015,N+.056]],vn)}let R=(k,N)=>.86+.243*(N+2.79)/1.15;u([[2.694,-2.646],[3.33,-2.646],[3.588,-1.76],[2.854,-1.76]],R,ct);for(let k=0;k<4;k++)d(2.795+k*.042,-2.552+k*.19,.51,.084,(N,$)=>R(N,$)+.015,vn);d(3.719,-1.485,.344,.635,(k,N)=>1.103+.09*(N+1.64)/.91,An),c([[-.667,3.31,1.302,-.815,1.19],[-.46,3.342,1.319,-.85,1.202]],An),c([[-.405,3.35,1.332,-.87,1.21],[.68,3.43,1.46,-1.02,1.315],[1.82,3.43,1.49,-1.09,1.347]],Dn);let I=(k,N)=>1.21+.105*(N+.405)/1.085;d(3.967,-.311,.389,.937,I,An),d(2.776,-.311,.72,.106,I,vn),d(2.776,-.109,.48,.09,I,vn),c([[1.893,3.43,1.497,-1.091,1.353],[3.77,3.43,1.46,-1.068,1.101]],Om),c([[3.817,3.43,1.438,-1.05,1.076],[4.118,3.43,1.396,-1.025,.985]],ko);let T=(k,N)=>1.315+(N-.68)*.032/1.14;u([[2.654,.779],[3.785,.779],[3.617,1.651],[2.78,1.651]],T,$s);for(let k=0;k<4;k++)d(2.719+k*.027,.871+k*.179,.946-k*.054,.072,(N,$)=>T(N,$)+.022,Jr);d(3.967,.74,.389,1.021,T,An);let g=(k,N)=>1.353-(N-1.893)*.252/1.877;d(3.967,1.919,.389,1.824,g,An),d(3.866,1.919,.059,1.824,g,ct),d(2.496,1.985,.053,1.582,g,vn);for(let k=0;k<5;k++)d(2.597+k*.119,3.49,.068,.114,g,ct);d(3.335,3.49,.403,.101,g,ct),r>0?(d(2.701,2.154,.113,1.105,g,ct),d(3.051,2.154,.113,1.105,g,ct),d(2.814,2.154,.237,.158,g,ct),d(2.814,3.101,.237,.158,g,ct),d(3.261,2.154,.49,.158,g,ct),u([[3.621,2.312],[3.751,2.312],[3.475,3.259],[3.344,3.259]],g,ct)):(u([[2.674,3.265],[3.032,2.15],[3.247,2.15],[2.89,3.265]],g,ct),u([[3.016,3.265],[3.374,2.15],[3.589,2.15],[3.232,3.265]],g,ct),u([[3.372,3.265],[3.55,2.702],[3.766,3.265]],g,An)),c([[4.114,3.43,1.282,-.911,.842],[5.027,3.43,1.22,-.831,.726]],$s);for(let k=-1;k<=1;k+=2){let N=3.43+k*1.366;c([[3.457,N,.079,-.378,.646],[4.207,N,.098,-.312,.546],[4.743,N,.067,-.185,.318]],ct),c([[3.581,N,.102,-.223,.568],[4.071,N,.119,-.191,.498]],ko),c([[4.113,N,.108,-.167,.449],[4.305,N,.097,-.125,.368]],An)}for(let k=0;k<3;k++){let N=4.18+k*.207,$=1.347-.016*k;c([[N,3.43,$,-.961,.917],[N+.101,3.43,$-.023,-.945,.892]],k===0?vn:ct)}for(let k=0;k<5;k++){let N=3.43+(k-2)*.392;c([[4.03,N,.093,.804,1.028],[4.704,N,.076,.77,.935]],k===2?vn:Jr),d(N-.039,4.194,.078,.263,($,q)=>1.028-.093*(q-4.03)/.674,$s)}let x=o([4.833,3.43,1.257,-.884,.793]),S=o([5.476,3.43,1.33,-.942,.854]);a(x,S,[ct,vn,ct,Jr,vn,Jr,ct,vn]);let w=o([5.569,3.43,1.249,-.86,.77]),H=o([5.569,3.43,1.138,-.73,.638]),O=o([5.284,3.43,1.065,-.636,.547]);a(S,w,ko),a(w,H,ct),a(H,O,[2193060,3518441,1398918,1398408,1524833,1267337,1398918,3518441],2),s(O,472167,2);for(let k=0;k<3;k++){let N=-.419+k*.383,$=k===1?1.03:.911;c([[5.294,3.43,$,N-.154,N+.154],[5.392,3.43,$-.034,N-.139,N+.139]],Vm,.135,2),c([[5.393,3.43,$-.052,N-.095,N+.095],[5.409,3.43,$-.081,N-.083,N+.083]],Na,.117,2);for(let q of[-.57,0,.57])c([[5.412,3.43+q,.023,N-.118,N+.118],[5.43,3.43+q,.017,N-.096,N+.096]],3325423,.22,2)}for(let k=0;k<7;k++){let N=3.43+(k-3)*.279;c([[4.91,N,.112,.747,.828],[5.53,N,.101,.722,.903]],k%3===0?ko:ct),c([[4.91,N,.112,-.944,-.741],[5.53,N,.103,-.977,-.842]],vn)}}function b(){let A=(R,I,T)=>{h(R)<0&&(R=[...R].reverse());let g=w=>R.map(([H,O])=>[4.279+.704*H+I*w,H,O]),x=g(1),S=g(-1);s(x,T);for(let w=0;w<x.length;w++){let H=(w+1)%x.length;s([x[H],x[w],S[w],S[H]],T,0,.75)}s(S.reverse(),T)};A([[.298,.624],[2.519,3.656],[2.519,4.535],[.298,3.936]],.091,ct),A([[.42,.783],[2.276,3.32],[2.276,3.838],[.42,2.884]],.115,Dn),A([[.589,3.034],[2.267,3.956],[2.267,4.431],[.589,3.912]],.107,vn),A([[2.31,3.351],[2.55,3.669],[2.55,4.572],[2.31,4.502]],.116,An),A([[.55,1.23],[1.069,1.949],[1.069,2.416],[.55,2.106]],.126,An),c([[1.445,4.86,.11,.359,.764],[2.74,4.927,.226,.351,.849],[4.156,4.946,.146,.415,.665]],Dn)}return t.map(({xyz:A,rgb:R,edge:I},T)=>{let g=new et;if(g.setAttribute("position",new He(A,3)),g.setAttribute("color",new He(R,3)),I.length&&g.setAttribute("edgeDistance",new He(I,4)),g.computeVertexNormals(),T===1){let S=g.attributes.normal,w=new Map,H=[];for(let O=0;O<S.count;O++){let k=A.slice(O*3,O*3+3).join(",");w.has(k)||w.set(k,new E),H.push(k),w.get(k).add(new E().fromBufferAttribute(S,O))}H.forEach((O,k)=>{let N=w.get(O).normalize();S.setXYZ(k,N.x,N.y,N.z)})}e[T].vertexColors=!0;let x=new Ge(g,e[T]);return x.name=["Ceramic & titanium","Canopy","Running lights"][T],x})}function Cm(){let i=[],e=[],t=[],n=[],r=[],s=new ke;function o(l,h,u,d,m,v=0,y=1){s.setHex(h).multiplyScalar(y);for(let f=2;f<l.length;f++)for(let p of[l[0],l[f-1],l[f]])i.push(p[0],p[1],p[2]),e.push(s.r,s.g,s.b),t.push(u[0],u[1],u[2]),n.push(d[0],d[1],d[2],m),r.push(v)}function a(l,h,u,d,m,v,y,f,p,_,M=0,b=y,A=y){let R=d*.5,I=m*.5,T=v*.5,g=l-R,x=l+R,S=h-I,w=h+I,H=u-T,O=u+T;o([[g,w,O],[x,w,O],[x,w,H],[g,w,H]],b,f,p,_,M,1),o([[g,S,H],[x,S,H],[x,S,O],[g,S,O]],A,f,p,_,M,.68),o([[g,S,O],[x,S,O],[x,w,O],[g,w,O]],y,f,p,_,M,.88),o([[x,S,H],[g,S,H],[g,w,H],[x,w,H]],y,f,p,_,M,.76),o([[x,S,O],[x,S,H],[x,w,H],[x,w,O]],y,f,p,_,M,.84),o([[g,S,H],[g,S,O],[g,w,O],[g,w,H]],y,f,p,_,M,.78)}function c(l){let h=new et;return h.setAttribute("position",new He(i,3)),h.setAttribute("color",new He(e,3)),h.setAttribute("aPivot",new He(t,3)),h.setAttribute("aAxisAngle",new He(n,4)),h.setAttribute("aExtra",new He(r,1)),h.computeVertexNormals(),h.computeBoundingSphere(),new Ge(h,l)}return{face:o,box:a,finish:c}}function X2(i){let e=Cm();for(let r of[1,-1]){let s=[.46*r,1.04,2.08],o=[1,0,0];e.box(.46*r,.86,2.8,.56,.11,1.38,ct,s,o,-.78,0,Dn,An),e.box(.46*r,.78,2.66,.14,.14,1.02,vn,s,o,-.78,0);let a=[4.8*r,.04,3.55],c=[0,1,0];e.box(4.84*r,.04,4.18,.12,.88,1.24,Dn,a,c,.72*r,0,Dn,ct),e.box(4.76*r,.04,4.18,.08,.7,1.02,An,a,c,.72*r,0)}let t=new Ai({vertexColors:!0,specular:4542297,shininess:36});t.customProgramCacheKey=()=>"arclight-airbrake-v1",t.onBeforeCompile=r=>{r.uniforms.uAirbrake=i,r.vertexShader=`
      uniform float uAirbrake;
      attribute vec3 aPivot;
      attribute vec4 aAxisAngle;
      vec3 rotAround(vec3 v, vec3 k, float a) {
        float c = cos(a), s = sin(a);
        return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
      }
    `+r.vertexShader.replace("#include <beginnormal_vertex>",`
        #include <beginnormal_vertex>
        objectNormal = rotAround(objectNormal, aAxisAngle.xyz, uAirbrake * aAxisAngle.w);
      `).replace("#include <begin_vertex>",`
        #include <begin_vertex>
        transformed = aPivot + rotAround(transformed - aPivot, aAxisAngle.xyz, uAirbrake * aAxisAngle.w);
      `)};let n=e.finish(t);return n.name="Airbrake petals",n.visible=!1,n}function Y2(i,e){let t=Cm(),n=[{x:0,y:-.56,z:-4.45,drop:1.76,stowAngle:1.54,padW:.72,padL:.92},{x:-3.22,y:-.94,z:1.92,drop:1.42,stowAngle:-1.52,padW:.88,padL:1.12},{x:3.22,y:-.94,z:1.92,drop:1.42,stowAngle:-1.52,padW:.88,padL:1.12}];for(let o of n){let a=[o.x,o.y,o.z],c=[1,0,0],l=o.drop*.56,h=o.drop*.52;t.box(o.x,o.y-l*.5,o.z,.28,l,.28,ct,a,c,o.stowAngle,0),t.box(o.x,o.y-l*.42,o.z+(o.x===0?.22:-.22),.14,l*.78,.14,vn,a,c,o.stowAngle,0);let u=o.y-o.drop;t.box(o.x,u+h*.55,o.z,.16,h,.16,ko,a,c,o.stowAngle,1),t.box(o.x,u+.1,o.z,o.padW,.14,o.padL,ct,a,c,o.stowAngle,1,Jr,$s),t.box(o.x,u+.18,o.z,o.padW*.74,.08,o.padL*.74,An,a,c,o.stowAngle,1)}let r=new Ai({vertexColors:!0,specular:6451325,shininess:48});r.customProgramCacheKey=()=>"arclight-gear-v1",r.onBeforeCompile=o=>{o.uniforms.uGear=i,o.uniforms.uCompress=e,o.vertexShader=`
      uniform float uGear;
      uniform float uCompress;
      attribute vec3 aPivot;
      attribute vec4 aAxisAngle;
      attribute float aExtra;
      vec3 rotGear(vec3 v, vec3 k, float a) {
        float c = cos(a), s = sin(a);
        return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
      }
    `+o.vertexShader.replace("#include <beginnormal_vertex>",`
        #include <beginnormal_vertex>
        float swing = (1.0 - smoothstep(0.0, 0.75, uGear)) * aAxisAngle.w;
        objectNormal = rotGear(objectNormal, aAxisAngle.xyz, swing);
      `).replace("#include <begin_vertex>",`
        #include <begin_vertex>
        float swingAng = (1.0 - smoothstep(0.0, 0.75, uGear)) * aAxisAngle.w;
        float tele = 1.0 - smoothstep(0.55, 1.0, uGear);
        vec3 rel = transformed - aPivot;
        // Retract lower oleo piston cleanly during fold, and compress hydraulically on touchdown.
        rel.y += aExtra * (tele * 0.42 + uCompress * 0.34);
        transformed = aPivot + rotGear(rel, aAxisAngle.xyz, swingAng);
      `)};let s=t.finish(r);return s.name="Landing gear",s.visible=!1,s}function L2(i,e){let t=new xs(.32,23,148,28,6,!0),n=new xs(.18,9.2,108,20,4,!0),r=(T,g,x)=>{T.translate(0,-g*.5,0),T.rotateX(Math.PI*.5-.056);let S=T.attributes.position.count,w=new Float32Array(S);w.fill(x),T.setAttribute("aLayer",new rt(w,1))};r(t,148,0),r(n,108,1);let s=new et,o=t.attributes.position.array,a=n.attributes.position.array,c=t.attributes.normal.array,l=n.attributes.normal.array,h=t.attributes.uv.array,u=n.attributes.uv.array,d=t.attributes.aLayer.array,m=n.attributes.aLayer.array,v=t.index.array,y=n.index.array,f=o.length/3,p=new Float32Array(o.length+a.length);p.set(o,0),p.set(a,o.length);let _=new Float32Array(c.length+l.length);_.set(c,0),_.set(l,c.length);let M=new Float32Array(h.length+u.length);M.set(h,0),M.set(u,h.length);let b=new Float32Array(d.length+m.length);b.set(d,0),b.set(m,d.length);let A=new Uint32Array(v.length+y.length);A.set(v,0);for(let T=0;T<y.length;T++)A[v.length+T]=y[T]+f;s.setIndex(new rt(A,1)),s.setAttribute("position",new rt(p,3)),s.setAttribute("normal",new rt(_,3)),s.setAttribute("uv",new rt(M,2)),s.setAttribute("aLayer",new rt(b,1)),s.computeBoundingSphere(),t.dispose(),n.dispose();let R=new Ke({transparent:!0,depthTest:!0,depthWrite:!1,blending:Vt,side:At,toneMapped:!1,uniforms:{uHeadlight:i,uClock:e},vertexShader:`
      attribute float aLayer;
      varying vec2 vUv;
      varying float vLayer;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vLayer = aLayer;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uHeadlight;
      uniform float uClock;
      varying vec2 vUv;
      varying float vLayer;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        // vUv.y = 1.0 at prow lamp housing, 0.0 at far cone tip.
        float along = 1.0 - vUv.y;
        float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
        float softEdge = pow(ndv, mix(2.1, 1.55, vLayer));
        float axialFade = pow(clamp(1.0 - along, 0.0, 1.0), 1.85) * smoothstep(0.0, 0.06, along);
        float dust = 0.88 + 0.12 * sin(along * 26.0 - uClock * 2.4 + vUv.x * 12.566);
        vec3 beamCol = mix(vec3(0.56, 0.84, 1.0), vec3(0.95, 0.99, 1.0), vLayer * 0.65 + (1.0 - along) * 0.35);
        float strength = mix(0.18, 0.34, vLayer);
        float alpha = softEdge * axialFade * dust * strength * uHeadlight;
        if (alpha < 0.003) discard;
        gl_FragColor = vec4(beamCol * alpha, alpha);
      }
    `}),I=new Ge(s,R);return I.name="Forward searchlight",I.position.set(0,-.22,-7.88),I.visible=!1,I}var qm=[{pos:[0,.94,-5.65],dir:[0,1,0]},{pos:[0,-.56,-5.65],dir:[0,-1,0]},{pos:[.98,.18,-5.65],dir:[1,0,0]},{pos:[-.98,.18,-5.65],dir:[-1,0,0]},{pos:[7.26,.91,2.95],dir:[0,1,0]},{pos:[7.26,.26,2.95],dir:[0,-1,0]},{pos:[-7.26,.91,2.95],dir:[0,1,0]},{pos:[-7.26,.26,2.95],dir:[0,-1,0]},{pos:[4.84,.12,3.62],dir:[1,0,0]},{pos:[-4.84,.12,3.62],dir:[-1,0,0]},{pos:[2.74,.18,-3.76],dir:[0,0,-1]},{pos:[-2.74,.18,-3.76],dir:[0,0,-1]}];function G2(){let i=[],e=[],t=[],n=[],r=[],s=[];function o(y,f,p,_,M=0,b=0,A=0,R=0,I=0,T=0,g=0){for(let[x,S]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])i.push(y,f,p),e.push(x,S),t.push(_),n.push(M,b,A),r.push(R,I,T),s.push(g)}for(let y of[1,-1])o(3.43*y,-.037,5.5,0),o(3.43*y,-.037,5.75,1),o(7.265*y,.639,4.44,2);let a=new E,c=new E,l=new E,h=new E(0,0,1),u=new E(0,1,0);for(let y=0;y<qm.length;y++){let f=qm[y];a.set(f.dir[0],f.dir[1],f.dir[2]).normalize();let p=Math.abs(a.z)<.9?h:u;c.crossVectors(a,p).normalize(),l.crossVectors(a,c).normalize(),o(f.pos[0],f.pos[1],f.pos[2],3,a.x,a.y,a.z,c.x,c.y,c.z,y),o(f.pos[0],f.pos[1],f.pos[2],3,a.x,a.y,a.z,l.x,l.y,l.z,y)}let d=new et;d.setAttribute("position",new He(i,3)),d.setAttribute("uv",new He(e,2)),d.setAttribute("kind",new He(t,1)),d.setAttribute("rcsDir",new He(n,3)),d.setAttribute("rcsSide",new He(r,3)),d.setAttribute("rcsIdx",new He(s,1));let m=new Ke({transparent:!0,depthWrite:!1,blending:Vt,side:At,uniforms:{power:{value:.18},surge:{value:0},clock:{value:0},rcs0:{value:new Tt(0,0,0,0)},rcs1:{value:new Tt(0,0,0,0)},rcs2:{value:new Tt(0,0,0,0)}},vertexShader:`
      uniform float power, surge;
      uniform vec4 rcs0, rcs1, rcs2;
      attribute float kind;
      attribute vec3 rcsDir;
      attribute vec3 rcsSide;
      attribute float rcsIdx;
      varying vec2 p;
      varying float channel, wing, rcsAmp;

      float lookupRcs(float id) {
        if (id < 0.5) return rcs0.x;
        if (id < 1.5) return rcs0.y;
        if (id < 2.5) return rcs0.z;
        if (id < 3.5) return rcs0.w;
        if (id < 4.5) return rcs1.x;
        if (id < 5.5) return rcs1.y;
        if (id < 6.5) return rcs1.z;
        if (id < 7.5) return rcs1.w;
        if (id < 8.5) return rcs2.x;
        if (id < 9.5) return rcs2.y;
        if (id < 10.5) return rcs2.z;
        return rcs2.w;
      }

      void main() {
        channel = kind;
        wing = sign(position.x);
        p = uv;
        rcsAmp = 0.0;
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        if (kind < .5) {
          p.y = .5 + .5*uv.y;
          vec3 jet = position;
          jet.z += p.y*(1.96+power*2.4+surge*3.95);
          jet.x += uv.x*(1.81-.42*p.y);
          mv = modelViewMatrix * vec4(jet, 1.);
        } else if (kind < 2.5) {
          float unit = length(modelViewMatrix[0].xyz);
          vec2 size = kind < 1.5 ? vec2(3.64,2.47) : vec2(.57,.46);
          mv.xy += unit * uv*size;
          mv.z += unit * (kind < 1.5 ? .55 : .11);
        } else {
          // Directional RCS micro-plume jet (collapses to zero area when idle).
          rcsAmp = lookupRcs(rcsIdx);
          p.y = .5 + .5 * uv.y;
          if (rcsAmp > 0.01) {
            float len = 0.65 + rcsAmp * 1.85;
            float spread = (0.14 + 0.24 * p.y) * (0.7 + 0.45 * rcsAmp);
            vec3 jet = position + rcsDir * (p.y * len) + rcsSide * (uv.x * spread);
            mv = modelViewMatrix * vec4(jet, 1.);
          }
        }
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float power, surge, clock;
      varying vec2 p;
      varying float channel, wing, rcsAmp;
      void main() {
        vec3 light = vec3(.034,.485,1.);
        float alpha;
        if (channel < .5) {
          float t = p.y;
          float across = p.x*(1.+t*t*.56);
          float stream = .93+.055*sin(clock*29.-t*41.+1.2*wing+13.*across)
                        +.06*sin(across*38.+t*2.4);
          float plume = exp(-5.65*across*across) * stream;
          float core = (1.-smoothstep(.12,.65,abs(across)))*(1.-t);
          light = mix(vec3(.012,.185,1.),vec3(.22,.98,1.),core);
          alpha = (plume*.78+core*.21)*pow(max(0.,1.-t),1.51)*(.66+.44*power+.36*surge);
        } else if (channel < 2.5) {
          float r = dot(p,p);
          float halo = exp(-5.9*r);
          float flare = exp(-p.x*p.x*3.8 - abs(p.y)*45.);
          alpha = (.45*halo + .19*exp(-13.*r) + .27*flare)*(.8+.28*power+.19*surge);
          if (channel > 1.5) {
            light = wing < 0. ? vec3(1.,.033,.003) : vec3(.035,1.,.697);
            alpha = (.76*halo+.36*flare)*(.73+.27*pow(.5+.5*sin(clock*3.6),9.));
          }
        } else {
          if (rcsAmp <= 0.01) discard;
          float t = p.y;
          float across = p.x * (1.0 + t * 0.75);
          float flicker = 0.88 + 0.12 * sin(clock * 52.0 - t * 24.0);
          float diamond = 0.82 + 0.32 * exp(-pow((fract(t * 2.5) - 0.35) * 6.0, 2.0));
          float core = exp(-7.5 * across * across) * pow(max(0.0, 1.0 - t), 1.35);
          light = mix(vec3(0.24, 0.78, 1.28), vec3(0.88, 0.99, 1.45), core * (1.0 - t));
          alpha = core * flicker * diamond * rcsAmp * 0.92;
        }
        gl_FragColor = vec4(light,alpha);
        #include <colorspace_fragment>
      }
    `});m.forceSinglePass=!0;let v=new Ge(d,m);return v.name="Ion plumes & position lights",v.frustumCulled=!1,v}function Dm(){let i=new Ot;i.name="Arclight 07";let e={value:0},t={value:0},n={value:0},r={value:0},s={value:0},o=B2(e),a=G2(),c=X2(t),l=Y2(n,r),h=L2(s,a.material.uniforms.clock);i.add(...o,c,l,a,h);let u=a.material.uniforms,d=new Float32Array(12),m=new Float32Array(12);function v(f,p,_=0,M=0,b={}){u.clock.value=f;let A=p>0?p:0,R=A>0?1-Math.exp(-10*A):1;u.power.value+=(_-u.power.value)*R,u.surge.value+=(M-u.surge.value)*R;let I=M>.15?Math.min(1,M):0,T=I>e.value?.85:.42;e.value+=(I-e.value)*(A>0?1-Math.exp(-T*A):1);let g=Math.max(0,Math.min(1,b?.airbrake||0));t.value+=(g-t.value)*(A>0?1-Math.exp(-11*A):1),c.visible=t.value>.002;let x=Math.max(0,Math.min(1,b?.gear||0));n.value+=(x-n.value)*(A>0?1-Math.exp(-4.5*A):1);let S=Math.max(0,Math.min(1,b?.gearCompression||0));r.value+=(S-r.value)*(A>0?1-Math.exp(-14*A):1),l.visible=n.value>.002;let w=Math.max(0,Math.min(1,b?.headlight||0));s.value+=(w-s.value)*(A>0?1-Math.exp(-9*A):1),h.visible=s.value>.005,d.fill(0);let H=b?.rcs;if(H){let k=H.pitch||0,N=H.yaw||0,$=H.roll||0,q=H.strafeX||0,L=H.strafeY||0,j=H.brake||0;if(k<-.02&&(d[0]=Math.max(d[0],Math.min(1,-k))),k>.02&&(d[1]=Math.max(d[1],Math.min(1,k))),N<-.02){let F=Math.min(1,-N);d[2]=Math.max(d[2],F),d[9]=Math.max(d[9],F)}if(N>.02){let F=Math.min(1,N);d[3]=Math.max(d[3],F),d[8]=Math.max(d[8],F)}if($>.02){let F=Math.min(1,$);d[5]=Math.max(d[5],F),d[6]=Math.max(d[6],F)}if($<-.02){let F=Math.min(1,-$);d[4]=Math.max(d[4],F),d[7]=Math.max(d[7],F)}if(q>.02){let F=Math.min(1,q);d[3]=Math.max(d[3],F),d[9]=Math.max(d[9],F)}if(q<-.02){let F=Math.min(1,-q);d[2]=Math.max(d[2],F),d[8]=Math.max(d[8],F)}if(L>.02){let F=Math.min(1,L);d[1]=Math.max(d[1],F),d[5]=Math.max(d[5],F),d[7]=Math.max(d[7],F)}if(L<-.02){let F=Math.min(1,-L);d[0]=Math.max(d[0],F),d[4]=Math.max(d[4],F),d[6]=Math.max(d[6],F)}if(j>.02){let F=Math.min(1,j);d[10]=Math.max(d[10],F),d[11]=Math.max(d[11],F)}}let O=A>0?1-Math.exp(-18*A):1;for(let k=0;k<12;k++)m[k]+=(d[k]-m[k])*O,m[k]<.002&&(m[k]=0);u.rcs0.value.set(m[0],m[1],m[2],m[3]),u.rcs1.value.set(m[4],m[5],m[6],m[7]),u.rcs2.value.set(m[8],m[9],m[10],m[11])}function y(){for(let f=0;f<o.length;f++)o[f].geometry.dispose(),o[f].material.dispose();c.geometry.dispose(),c.material.dispose(),l.geometry.dispose(),l.material.dispose(),a.geometry.dispose(),a.material.dispose(),h.geometry.dispose(),h.material.dispose()}return{group:i,update:v,drawCalls:7,dispose:y}}var Bm=450/Math.tan(26*Math.PI/180),Ha=(i,e,t)=>[(i-800)*t/Bm,(450-e)*t/Bm,-t],Bn=593170,Xn=1581616,Yn=3820380,Oo=7898256,Xm=12743217,Tl=16756049,Ym=7463679,Jn=(i,e,t,n,r=0)=>r?[[i+r,e],[i+t-r,e],[i+t,e+r],[i+t,e+n-r],[i+t-r,e+n],[i+r,e+n],[i,e+n-r],[i,e+r]]:[[i,e],[i+t,e],[i+t,e+n],[i,e+n]];function Ud(i,e){let t=new Ot;t.name=i;let n=[{p:[],c:[]},{p:[],c:[]}],r=new ke,s=(h,u,d=!1)=>{let m=n[+d];r.setHex(u);for(let v=2;v<h.length;v++)for(let y of[h[0],h[v-1],h[v]])m.p.push(...y),m.c.push(r.r,r.g,r.b)},o=(h,u,d,m)=>s(h.map(([v,y])=>Ha(v,y,u)),d,m);function a(h,u,d){for(let m=0;m<h.length;m++){let v=(m+1)%h.length;s([h[m],h[v],u[v],u[m]],d)}}function c(h,u,d,m,v=Yn){let y=h.reduce((M,b)=>M+b[0],0)/h.length,f=h.reduce((M,b)=>M+b[1],0)/h.length,p=h.map(([M,b])=>Ha(M,b,u+.065)),_=h.map(([M,b])=>Ha(M+Math.sign(y-M)*d,b+Math.sign(f-b)*d,u));a(p,_,v),s(_,m)}function l(h,u,d,m=4){c(Jn(h-m,u-m,m*2,m*2,m*.6),d,.8,Xn,Oo),o(Jn(h-m*.66,u-.7,m*1.32,1.4),d-.004,Bn)}return e({flat:o,polygon:s,casing:c,fastener:l}),n.forEach(({p:h,c:u},d)=>{if(!h.length)return;let m=new et;m.setAttribute("position",new He(h,3)),m.setAttribute("color",new He(u,3));let v={side:At,vertexColors:!0},y=d?new zn(v):new Ai({...v,shininess:24,specular:3817804,emissive:264205});d||(m.computeVertexNormals(),y.customProgramCacheKey=()=>"arclight-cockpit-metal",y.onBeforeCompile=f=>{f.vertexShader=`varying vec3 panelPos;
`+f.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
panelPos=position;`),f.fragmentShader=`varying vec3 panelPos;
`+f.fragmentShader.replace("#include <opaque_fragment>",`
          vec3 grit = fract(floor(panelPos*vec3(429.,716.,362.))*.1031);
          grit += dot(grit,grit.yzx+33.33);
          float patina = fract((grit.x+grit.y)*grit.z);
          outgoingLight *= .82 + patina*.34;
          float grazing = 1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
          outgoingLight += vec3(.048,.073,.098)*grazing*grazing;
          outgoingLight += vec3(.004,.036,.057)*exp(-8.*abs(panelPos.y+.57)-4.*abs(panelPos.x));
          #include <opaque_fragment>
        `)}),t.add(new Ge(m,y))}),t}function z2({flat:i,polygon:e,casing:t,fastener:n}){let r=[[-80,526],[319,658],[560,664],[641,646],[960,646],[1040,664],[1281,658],[1680,526]];for(let s=1;s<r.length;s++){let o=r[s-1],a=r[s];i([o,a,[a[0],1020],[o[0],1020]],2.73,Bn)}t([[291,697],[596,662],[657,639],[943,639],[1004,662],[1309,697],[1366,951],[234,951]],2.42,7,Xn,Yn),t([[348,747],[610,681],[990,681],[1252,747],[1290,942],[310,942]],2.31,8,Bn);for(let s of[!1,!0]){let o=d=>s?1600-d:d,a=d=>d.map(([m,v])=>[o(m),v]),c=[[179,-91,1.39],[76,104,1.57],[38,263,1.71],[36,402,1.86],[72,504,1.98],[143,586,2.12],[277,651,2.29],[371,687,2.38]],l=[[-40,.08],[-35,.018],[-30,0],[-23,-.021],[-15,-.015],[-11,-.033],[3,-.033],[9,-.012],[13,-.012],[17,.006],[18,.034],[25,.068]],h=[Bn,Yn,Xn,Bn,Yn,Xn,Yn,Bn,Oo,Xn,Bn],u=c.map(([d,m,v],y)=>{let f=c[Math.max(0,y-1)],p=c[Math.min(c.length-1,y+1)],_=Math.atan2(f[0]-p[0],p[1]-f[1]);return l.map(([M,b])=>Ha(o(d+Math.cos(_)*M),m+Math.sin(_)*M,v+b))});for(let d=1;d<u.length;d++)for(let m=0;m<h.length;m++)e([u[d-1][m],u[d-1][m+1],u[d][m+1],u[d][m]],h[m]);t(a([[43,146],[102,160],[93,191],[33,177]]),1.462,3,Yn,Oo),i(a([[42,153],[99,166],[97,174],[40,161]]),1.45,Bn),n(o(56),161,1.437),n(o(86),168,1.437),i(a([[49,277],[52,277],[50,384],[47,384]]),1.599,6330286,!0),t(a([[12,421],[57,408],[76,460],[31,473]]),1.71,4,Xn,Oo);for(let d=0;d<3;d++){let m=23+d*4,v=432+d*11;i(a([[m,v],[m+29,v-9],[m+30,v-6],[m+1,v+3]]),1.694,d===0?Tl:Xm,d===0)}t(a([[-76,505],[61,531],[155,593],[365,668],[497,687],[445,704],[-76,706]]),2.003,7,Xn,Yn),t(a([[-64,592],[103,613],[253,654],[375,687],[398,948],[-58,950]]),1.954,7,Bn,Xn),t(a([[87,551],[131,558],[197,603],[291,639],[268,661],[127,608]]),1.876,5,Xn,Yn),i(a([[150,590],[208,618],[205,622],[147,594]]),1.853,Xm),n(o(129),583,1.838,5),n(o(241),634,1.838,5);for(let d=0;d<8;d++){let m=318+d*14,v=669+d*2.3;i(a([[m,v],[m+8,v+1],[m+3,v+12],[m-5,v+11]]),1.96,Bn)}}}function W2({flat:i,casing:e,fastener:t}){e([[578,748],[630,683],[661,657],[939,657],[970,683],[1022,748],[1022,820],[578,820]],2.16,6,Xn,Oo),e(Jn(646,667,308,147,19),2.024,7,Bn,Yn),e(Jn(674,679,252,124,11),1.962,4,Xn,Yn),i(Jn(684,688,232,108,5),1.939,Bn);for(let n of[!1,!0]){let r=s=>n?1600-s:s;for(let s of[689,792])t(r(662),s,1.967);for(let s=0;s<6;s++){let o=r(660)-5,a=711+s*10;i(Jn(o,a,10,4),1.964,s===0?Tl:s===5?Ym:3624544,!0)}for(let s=0;s<5;s++){let o=r(616)-15,a=727+s*14;e(Jn(o,a,30,10,2),1.997,1.4,Bn,Yn),i(Jn(o+4,a+3,22,2),1.979,s%2?Yn:Xn)}i(Jn(r(721)-28,670,56,2),1.979,7510704,!0)}}function J2({flat:i,casing:e,fastener:t}){for(let n of[!1,!0]){let r=o=>n?1600-o:o,s=o=>o.map(([a,c])=>[r(a),c]);e(s([[350,728],[382,699],[550,699],[601,737],[601,840],[571,877],[373,877],[350,854]]),1.896,7,Xn,Yn),e(s(Jn(376,715,205,121,10)),1.852,5,Bn,Oo),e(s(Jn(382,721,193,109,6)),1.818,3,Xn,Bn);for(let o of[369,587])for(let a of[746,820])t(r(o),a,1.788);for(let o=0;o<6;o++){let a=r(400+o*31);e(Jn(a-12,844,24,19,3),1.774,2,Yn,Xn),i(Jn(a-7,850,14,3),1.769,o===0||o===3?Tl:o===5?Ym:7574435,!0)}for(let o=0;o<3;o++)i(Jn(r(405+o*22)-8,707,16,3),1.842,o===0?Tl:Yn,o===0)}}function j2(i,e){let t=document.createElement("canvas");t.width=1152,t.height=192;let n=t.getContext("2d"),r=new Dc(t);r.colorSpace=bn,r.generateMipmaps=!1,r.minFilter=In;let s=new zn({map:r,side:At,toneMapped:!1});function o(_,M){let b=[],A=[];for(let[I,T,g,x,S,w]of M)for(let[H,O]of[[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])b.push(...Ha(T+H*x,g+O*S,w-.056*O)),A.push((I+.005+.99*H)/3,1-O);let R=new et;R.setAttribute("position",new He(b,3)),R.setAttribute("uv",new He(A,2)),_.add(new Ge(R,s))}o(i,[[1,690,692,220,99,1.932]]),o(e,[[0,389,728,179,94,1.808],[2,1032,728,179,94,1.808]]);let a="#77eaff",c="#ffb353",l="#ddefff",h="#49768d",u=(_,M,b,A,R,I=2)=>{n.strokeStyle=R,n.lineWidth=I,n.beginPath(),n.moveTo(_,M),n.lineTo(b,A),n.stroke()},d=(_,M,b,A,R=l,I="left")=>{n.font="bold "+A+"px Mono,monospace",n.textAlign=I,n.fillStyle=R,n.fillText(_,M,b)},m=new pn(0,0,0,"YXZ"),v=new E,y=new ft,f=180/Math.PI,p=-1;return(_,M,b=null)=>{if(_>=p&&_-p<.075)return;p=_;let{throttle:A,boost:R,charge:I,q:T,bank:g,pos:x,nav:S}=M,w=S?S.targetPos:M.gate.pos;m.setFromQuaternion(T,"YXZ");let H=m.z+g,O=m.x;v.set(Array.isArray(w)?w[0]:w.x,Array.isArray(w)?w[1]:w.y,Array.isArray(w)?w[2]:w.z).sub(x).normalize().applyQuaternion(y.copy(T).invert()),n.fillStyle="#04121b",n.fillRect(0,0,1152,192);let k=b?.echo;if(k&&k.active){d("ECHO RX",22,38,25,a),d(k.occluded?"OCCL":k.inCone?"LOCK":"SCAN",362,38,22,k.occluded?"#ff6d57":c,"right"),u(22,52,362,52,h);for(let L=0;L<2;L++){let j=L?k.holdProgress:k.homingStrength,F=77+L*59;d(L?"FIX":"SIG",22,F+24,23);for(let ce=0;ce<20;ce++)n.fillStyle=ce<Math.round(j*20)?L?c:a:"#1b3949",n.fillRect(83+ce*10,F,7,27);d(Math.round(j*100)+"%",365,F+24,26,l,"right")}}else{d("DRIVE",22,38,25,a),d(R>.05?"BOOST":M.assist===!1?"DRIFT":A<0?"REV":"MAIN",362,38,22,c,"right"),u(22,52,362,52,h);for(let L=0;L<2;L++){let j=L?I:mt.lerp(Math.abs(A),1,R),F=77+L*59;d(L?"CAP":"PWR",22,F+24,23);for(let ce=0;ce<20;ce++)n.fillStyle=ce<Math.round(j*20)?L?a:c:"#1b3949",n.fillRect(83+ce*10,F,7,27);d(Math.round(j*100)+"%",365,F+24,26,l,"right")}}n.save(),n.translate(576,96),n.beginPath(),n.rect(-94,-92,188,184),n.clip(),n.rotate(H);let N=mt.clamp(O*f*2.1,-84,84);n.fillStyle="#0c3147",n.fillRect(-170,N-260,340,260),n.fillStyle="#14212d",n.fillRect(-170,N,340,260),u(-165,N,165,N,a,3);for(let L=-6;L<=6;L++){if(!L)continue;let j=N+L*21,F=L%2===0?47:22;u(-F,j,F,j,h)}n.restore();for(let L of[-1,1])u(576+L*66,96,576+L*22,96,c,5),u(576+L*22,96,576+L*12,108,c,5),u(576+L*12,108,576,96,c,5);d("PIT",432,68,21,a,"center"),d(Math.round(O*f)+"\xB0",432,111,26,l,"center"),d("BNK",720,68,21,a,"center"),d(Math.round(H*f)+"\xB0",720,111,26,l,"center");let $=b?.docking,q=b?.nacre;if($&&($.state==="cleared"||$.state==="approaching")){d("DOCKING",789,38,25,a),d($.inEnvelope?"LOCK":$.assisted?"AUTO":"ALIGN",1130,38,22,$.inEnvelope?"#58e09e":c,"right"),u(790,52,1130,52,h),d(Math.round($.axialDist)+" M",789,102,36),d("CLS "+$.closureMps.toFixed(1)+" M/S",789,138,20,a),d("ROL "+Math.round($.rollErrDeg)+"\xB0",789,168,20,l),n.save(),n.translate(1071,121),u(-44,0,44,0,h,2),u(0,-44,0,44,h,2);let L=mt.clamp($.lateralX*2.2,-40,40),j=mt.clamp(-$.lateralY*2.2,-40,40);n.strokeStyle=$.inEnvelope?"#58e09e":c,n.lineWidth=3,n.strokeRect(L-9,j-9,18,18),n.restore()}else if(q&&q.inGravityWell)d("NACRE AGL",789,38,25,a),d(q.landed?"LANDED":q.safeSlope?"SAFE":"STEEP",1130,38,22,q.safeSlope?"#58e09e":"#ff6d57","right"),u(790,52,1130,52,h),d(Math.max(0,Math.round(q.aglM))+" M",789,104,38),d("SNK "+q.sinkRateMps.toFixed(1)+" M/S",789,140,20,a),d("SLP "+q.slopeDeg.toFixed(1)+"\xB0  GR "+Math.round(q.gearDeploy*100)+"%",789,170,19,q.safeSlope?l:"#ff9c66");else{let L=S?S.targetGateLabel:Ei[M.dest()].gate,j=S?S.rangeM:M.distance,F=Math.round(S?S.relativeBearingDeg:Math.atan2(v.x,-v.z)*f),ce=S?S.relativeBearingDeg/f:Math.atan2(v.x,-v.z);d(L.toUpperCase(),789,38,25,a),d(M.auto?"AUTO":M.assist===!1?"DRF":"NAV",1130,38,22,c,"right"),u(790,52,1130,52,h),d(Di(j).toUpperCase(),789,109,41),d("REL "+F+"\xB0",789,157,23,a),n.save(),n.translate(1071,121);for(let fe=0;fe<24;fe++)u(0,-54,0,fe%6?-47:-40,fe%6?h:l),n.rotate(Math.PI/12);n.rotate(ce),u(0,30,0,-36,c,5),u(-13,-17,0,-36,c,5),u(13,-17,0,-36,c,5),n.restore()}r.needsUpdate=!0}}function Lm(){let i=new Ot;i.name="Arclight pilot station";let e=Ud("Canopy rails",z2),t=Ud("Attitude indicator",W2),n=Ud("Drive and navigation",J2),r=j2(t,n);i.add(e,t,n);function s(o,a,c,l,h=null){let u=l*9/16,d=globalThis.innerWidth||1600,m=globalThis.innerHeight||900,v=d<=600||l<.92;e.scale.x=n.scale.x=u,n.visible=!v&&d>=1220&&m>610,t.scale.x=v?u*1.94:u,t.scale.y=v?.655:m<575?.77:.97,r(o,c,h)}return{group:i,update:s}}var Nd=new E,Gm=new ft,Hd=new ft,zm=new pn(0,0,0,"YXZ");function Wm(i){let e={view:0,orbitX:0,orbitY:0,reducedMotion:!1,photoMode:!1,lagX:0,lagY:0,lagZ:0,headX:0,headY:0,headZ:0,headYaw:0,headPitch:0};return e.reset=()=>{e.orbitX=e.orbitY=0,e.lagX=e.lagY=e.lagZ=0,e.headX=e.headY=e.headZ=0,e.headYaw=e.headPitch=0,i.fov=52},e.update=(t,n,r,s,o)=>{let{pos:a,q:c,rate:l,speed:h,boost:u,bank:d,warp:m,shake:v,airbrake:y,nearestRockDist:f}=t,p=e.view===1,_=e.view===2,M=e.reducedMotion?0:1,b=M*(Math.sin(n*.85)*.115+Math.cos(n*.97)*.045),A=ht((1.03-i.aspect)/.57),R=ht(1.56/i.aspect,1,1.55)-A*.24,I=ht(h/680),T=M*ht(-l.y*2.15-(t.rcs?.strafeX||0)*.85,-2.8,2.8),g=M*ht(l.x*1.45-(t.rcs?.strafeY||0)*.65,-1.9,1.9),x=M*(u*3.4-(y||0)*2.2+I*.9),S=M*ht(l.y*.055,-.08,.08),w=M*ht(-l.x*.035,-.05,.05),H=M*(u*.14-(y||0)*.09),O=M*ht(l.y*.04,-.055,.055),k=M*ht(l.x*.03,-.04,.04);r>0?(e.lagX=Wt(e.lagX,T,4.6,r),e.lagY=Wt(e.lagY,g,4.6,r),e.lagZ=Wt(e.lagZ,x,3.8,r),e.headX=Wt(e.headX,S,6.5,r),e.headY=Wt(e.headY,w,6.5,r),e.headZ=Wt(e.headZ,H,5.5,r),e.headYaw=Wt(e.headYaw,O,5.5,r),e.headPitch=Wt(e.headPitch,k,5.5,r)):(e.lagX=e.lagY=e.lagZ=0,e.headX=e.headY=e.headZ=e.headYaw=e.headPitch=0),Hd.copy(c).multiply(Gm.setFromEuler(zm.set(e.orbitY,e.orbitX,0)));let N=f<55?ht(1-f/55)*I*.038:0,$=M*(.027*u+.28*v+.07*m+N);_?Nd.set(Math.sin(n*53)*$+e.headX,1.6+Math.sin(n*78)*$+e.headY,-4+e.headZ):Nd.set(Math.sin(n*53)*$+e.lagX*(p?1.25:1),(p?14.2:9.45)*R+b*.37+e.lagY+Math.sin(n*78)*$+A*(o<751?-1.9:3.4),(p?49:31)*R+e.lagZ*(p?1.2:1)),i.position.copy(a).add(Nd.applyQuaternion(Hd)),i.quaternion.copy(Hd).multiply(Gm.setFromEuler(zm.set(_?e.headPitch:p?-.12:-.086,_?e.headYaw:0,M*d*(_?.14:.22))));let q=52+A*38+M*(u*9.5+m*28-(y||0)*2.4);return i.fov=r?Wt(i.fov,q,5,r):q,i.updateProjectionMatrix(),i.updateMatrixWorld(),{far:p,fp:_,bob:b,portrait:A}},e}var ks={kepler:{id:"kepler",sunDir:[-.351,.085,-1],keyDir:[-.85,.56,-.72],backDir:[.72,.26,.63],keyColor:16769726,keyIntensity:3.12,backColor:9228287,backIntensity:.84,hemiSky:12377343,hemiGround:3890565,hemiIntensity:.84,planetBounce:2388930,envZenith:595496,envHorizon:1989798,envPlanet:2656488,envCloud:10474239,envSun:16773334,envRing:0,envRingStrength:0,envPlanetDir:[-.63,-.68,-.38],envIntensity:.68},vesper:{id:"vesper",sunDir:[.61,.21,-1],keyDir:[.85,.56,-.72],backDir:[-.74,.22,.64],keyColor:16768167,keyIntensity:3.05,backColor:16762493,backIntensity:.92,hemiSky:12568284,hemiGround:7032888,hemiIntensity:.8,planetBounce:14256700,envZenith:1053474,envHorizon:8541483,envPlanet:14256700,envCloud:16768936,envSun:16771e3,envRing:16765586,envRingStrength:.95,envPlanetDir:[-.42,.125,-.95],envIntensity:.74},umbra:{id:"umbra",sunDir:[-.59,-.044,-1],keyDir:[-.85,.48,-.72],backDir:[.76,-.18,.62],keyColor:16761258,keyIntensity:2.95,backColor:14246999,backIntensity:.72,hemiSky:13283560,hemiGround:7221561,hemiIntensity:.7,planetBounce:12075064,envZenith:1576996,envHorizon:6038314,envPlanet:12075064,envCloud:14253418,envSun:16763824,envRing:0,envRingStrength:0,envPlanetDir:[.62,-.49,-.73],envIntensity:.62}},Jm=["kepler","vesper","umbra"];function Z2(i){let e=null;try{e=i&&typeof i.getContext=="function"?i.getContext():null}catch{e=null}if(!e)return null;let t=new yo(i);t.compileEquirectangularShader();let n=new Br,r={uSunDir:{value:new E(-.35,.08,-.93).normalize()},uPlanetDir:{value:new E(-.63,-.68,-.38).normalize()},uZenith:{value:new ke(595496)},uHorizon:{value:new ke(1989798)},uPlanet:{value:new ke(2656488)},uCloud:{value:new ke(10474239)},uSun:{value:new ke(16773334)},uRing:{value:new ke(16765586)},uRingStrength:{value:0}},s=new Yc(40,24,16),o=new Ke({side:_n,depthWrite:!1,depthTest:!1,toneMapped:!1,uniforms:r,vertexShader:`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform vec3 uSunDir, uPlanetDir;
      uniform vec3 uZenith, uHorizon, uPlanet, uCloud, uSun, uRing;
      uniform float uRingStrength;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        // Deep zenith gradient blended with soft atmospheric scatter band.
        vec3 col = mix(uHorizon * 0.45, uZenith, smoothstep(0.35, 0.95, up));

        // Broad directional planet-bounce hemisphere with limb airglow & cloud scatter.
        float pDot = dot(d, uPlanetDir);
        float planetDisc = smoothstep(-0.12, 0.58, pDot);
        float planetRim = exp(-abs(pDot - 0.18) * 6.5);
        float cloudBand = 0.5 + 0.5 * sin(d.y * 14.0 + d.x * 5.0);
        vec3 bounce = mix(uPlanet, uCloud, cloudBand * 0.32) * (0.62 + 0.38 * planetDisc);
        col += bounce * planetDisc * 1.15;
        col += mix(uPlanet, uCloud, 0.55) * planetRim * 0.42;

        // Vesper ice-ring specular ribbon across the sky hemisphere.
        if (uRingStrength > 0.01) {
          vec3 ringNormal = normalize(vec3(-0.32, 0.90, 0.52));
          float ringPlane = exp(-abs(dot(d, ringNormal)) * 18.0);
          float ringMod = 0.72 + 0.28 * sin(dot(d, uSunDir) * 18.0);
          col += uRing * ringPlane * ringMod * uRingStrength * 0.85;
        }

        // Crisp solar specular lobe for metallic hull, titanium collar & canopy glint.
        float sDot = max(0.0, dot(d, uSunDir));
        col += uSun * (pow(sDot, 48.0) * 3.8 + pow(sDot, 6.0) * 0.28);

        gl_FragColor = vec4(col, 1.0);
      }
    `}),a=new Ge(s,o);n.add(a);let c=new Map;function l(u,d){let m=c.get(u.id);return m||(r.uSunDir.value.copy(d).normalize(),r.uPlanetDir.value.fromArray(u.envPlanetDir).normalize(),r.uZenith.value.setHex(u.envZenith),r.uHorizon.value.setHex(u.envHorizon),r.uPlanet.value.setHex(u.envPlanet),r.uCloud.value.setHex(u.envCloud),r.uSun.value.setHex(u.envSun),r.uRing.value.setHex(u.envRing),r.uRingStrength.value=u.envRingStrength,m=t.fromScene(n,.04),c.set(u.id,m)),m.texture}function h(){for(let u of c.values())u.dispose();c.clear(),s.dispose(),o.dispose(),t.dispose()}return{getEnvTexture:l,dispose:h}}function jm(i,e){e&&(e.toneMapping=Vh,e.toneMappingExposure=1.06,e.outputColorSpace=bn);let t=new va(16769726,3.12);t.name="Celestial Sun Key",t.position.set(-.85,.56,-.72);let n=new va(9228287,.84);n.name="Planet Bounce Backfill",n.position.set(.72,.26,.63);let r=new Wc(12377343,3890565,.84);r.name="Orbital Hemisphere",i.add(t,n,r);let s=Z2(e),o=ks.kepler,a=0,c=o.keyIntensity,l=o.backIntensity,h=o.hemiIntensity,u=o.envIntensity,d=new E(-.351,.085,-1).normalize(),m=new E(-.85,.56,-.72).normalize(),v=new ke(o.planetBounce);function y(){let A=a;t.intensity=c*(1-.94*A),n.intensity=l*(1-.64*A),r.intensity=h*(1-.58*A),"environmentIntensity"in i&&(i.environmentIntensity=u*(1-.6*A))}function f(A){if(typeof A=="number"){let I=Jm[A]||"kepler";return{preset:ks[I],celestial:null}}if(typeof A=="string")return{preset:ks[A]||ks.kepler,celestial:null};let R=A&&A.id?A.id:Jm[A?.index||0]||"kepler";return{preset:ks[R]||ks.kepler,celestial:A&&A.celestial?A.celestial:null}}function p(A){let{preset:R,celestial:I}=f(A);o=R;let T=I?.keyDir||R.keyDir,g=I?.sunDir||R.sunDir;t.position.set(T[0],T[1],T[2]),m.set(T[0],T[1],T[2]).normalize(),d.set(g[0],g[1],g[2]).normalize(),n.position.set(R.backDir[0],R.backDir[1],R.backDir[2]),t.color.set(I?.keyColor??R.keyColor),n.color.set(R.backColor),r.color.set(I?.hemiSky??R.hemiSky),r.groundColor.set(I?.hemiGround??R.hemiGround),v.set(I?.planetBounce??R.planetBounce),c=R.keyIntensity,l=R.backIntensity,h=R.hemiIntensity,u=R.envIntensity,s&&(i.environment=s.getEnvTexture(R,d)),y()}function _(A=0){let R=A<0?0:A>1?1:A;R!==a&&(a=R,y())}function M(){return{sectorId:o.id,sunDir:d,keyDir:m,keyColor:t.color,planetBounceColor:v,eclipse:a}}function b(){i.remove(t,n,r),s&&(i.environment=null,s.dispose())}return p(ks.kepler),{key:t,back:n,hemi:r,setSector:p,setEclipse:_,getState:M,dispose:b}}var Zm=new Set(["compat","balanced","ultra"]);function K2(){let i=new et;return i.setAttribute("position",new He([-1,-1,0,3,-1,0,-1,3,0],3)),i.setAttribute("uv",new He([0,0,2,0,0,2],2)),i}var Sl=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,Q2=`
  uniform sampler2D uSource;
  uniform vec2 uTexel;
  uniform float uThreshold;
  uniform float uKnee;
  varying vec2 vUv;

  vec3 extractBright(vec3 c) {
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    // Include weighted peak channel so saturated crimson/amber beacons & cyan jets bloom cleanly,
    // while white UI/MFD/hull values <= 1.0 remain strictly below the 1.15 threshold.
    float energy = max(luma, max(c.r, max(c.g, c.b)) * 0.86);
    float rq = clamp(energy - (uThreshold - uKnee), 0.0, 2.0 * uKnee);
    rq = (rq * rq) / (4.0 * uKnee + 1e-5);
    float weight = max(rq, energy - uThreshold) / max(energy, 1e-4);
    // Clamp runaway HDR spikes so a single pixel cannot blow out a mip tile.
    return min(c * max(0.0, weight), vec3(12.0));
  }

  float karisWeight(vec3 c) {
    return 1.0 / (1.0 + max(c.r, max(c.g, c.b)));
  }

  void main() {
    vec2 o = uTexel;
    vec3 c0 = extractBright(texture2D(uSource, vUv).rgb);
    vec3 c1 = extractBright(texture2D(uSource, vUv + vec2(-o.x, -o.y)).rgb);
    vec3 c2 = extractBright(texture2D(uSource, vUv + vec2( o.x, -o.y)).rgb);
    vec3 c3 = extractBright(texture2D(uSource, vUv + vec2(-o.x,  o.y)).rgb);
    vec3 c4 = extractBright(texture2D(uSource, vUv + vec2( o.x,  o.y)).rgb);

    float w0 = karisWeight(c0) * 2.0;
    float w1 = karisWeight(c1);
    float w2 = karisWeight(c2);
    float w3 = karisWeight(c3);
    float w4 = karisWeight(c4);

    vec3 sum = c0 * w0 + c1 * w1 + c2 * w2 + c3 * w3 + c4 * w4;
    float wSum = max(w0 + w1 + w2 + w3 + w4, 1e-5);
    gl_FragColor = vec4(sum / wSum, 1.0);
  }
`,eM=`
  uniform sampler2D uSource;
  uniform vec2 uHalfPixel;
  uniform float uOffset;
  varying vec2 vUv;

  void main() {
    vec2 o = uHalfPixel * uOffset;
    vec3 sum = texture2D(uSource, vUv).rgb * 4.0;
    sum += texture2D(uSource, vUv - o).rgb;
    sum += texture2D(uSource, vUv + o).rgb;
    sum += texture2D(uSource, vUv + vec2(o.x, -o.y)).rgb;
    sum += texture2D(uSource, vUv - vec2(o.x, -o.y)).rgb;
    gl_FragColor = vec4(sum * 0.125, 1.0);
  }
`,tM=`
  uniform sampler2D uSource;
  uniform sampler2D uBase;
  uniform vec2 uHalfPixel;
  uniform float uOffset;
  uniform float uScatter;
  varying vec2 vUv;

  void main() {
    vec2 o = uHalfPixel * uOffset;
    vec3 sum = texture2D(uSource, vUv + vec2(-o.x * 2.0, 0.0)).rgb;
    sum += texture2D(uSource, vUv + vec2(-o.x, o.y)).rgb * 2.0;
    sum += texture2D(uSource, vUv + vec2(0.0, o.y * 2.0)).rgb;
    sum += texture2D(uSource, vUv + vec2(o.x, o.y)).rgb * 2.0;
    sum += texture2D(uSource, vUv + vec2(o.x * 2.0, 0.0)).rgb;
    sum += texture2D(uSource, vUv + vec2(o.x, -o.y)).rgb * 2.0;
    sum += texture2D(uSource, vUv + vec2(0.0, -o.y * 2.0)).rgb;
    sum += texture2D(uSource, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
    vec3 up = sum / 12.0;
    vec3 base = texture2D(uBase, vUv).rgb;
    gl_FragColor = vec4(base + up * uScatter, 1.0);
  }
`,nM=`
  uniform sampler2D uScene;
  uniform sampler2D uBloom;
  uniform float uBloomStrength;
  uniform float uVignette;
  varying vec2 vUv;

  void main() {
    vec3 base = texture2D(uScene, vUv).rgb;
    vec3 bloom = texture2D(uBloom, vUv).rgb;
    // Soft highlight shoulder only on the additive bloom halo so extreme emitters
    // retain saturated hue instead of clipping to flat white.
    vec3 halo = bloom * uBloomStrength;
    halo = halo / (1.0 + halo * 0.22);
    vec3 col = base + halo;

    if (uVignette > 0.001) {
      vec2 p = vUv * 2.0 - 1.0;
      float r2 = dot(p, p);
      float vig = 1.0 - smoothstep(0.55, 1.85, r2) * uVignette;
      col *= vig;
    }

    // Sub-LSB dithering eliminates 8-bit dark-space banding.
    float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    col += (dither - 0.5) / 255.0;

    gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  }
`;function Km(i,e,t,n={}){let r=Zm.has(n.tier)?n.tier:"compat",s=1,o=1,a=!1,c=K2(),l=new vo(-1,1,1,-1,0,1),h=new Br,u=new Ke({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{uSource:{value:null},uTexel:{value:new ot(1,1)},uThreshold:{value:1.15},uKnee:{value:.25}},vertexShader:Sl,fragmentShader:Q2}),d=new Ke({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{uSource:{value:null},uHalfPixel:{value:new ot(1,1)},uOffset:{value:1}},vertexShader:Sl,fragmentShader:eM}),m=new Ke({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{uSource:{value:null},uBase:{value:null},uHalfPixel:{value:new ot(1,1)},uOffset:{value:1},uScatter:{value:.72}},vertexShader:Sl,fragmentShader:tM}),v=new Ke({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{uScene:{value:null},uBloom:{value:null},uBloomStrength:{value:.44},uVignette:{value:0}},vertexShader:Sl,fragmentShader:nM}),y=new Ge(c,v);y.frustumCulled=!1,h.add(y);let f=null,p=[null,null,null],_=[null,null],M=0,b=new ot,A={calls:0,triangles:0};function R(){if(!i||!i.capabilities||!i.capabilities.isWebGL2)return 0;let $=i.capabilities.maxSamples||0;return $<=0?0:Math.min(r==="ultra"?4:2,$)}function I(){return!i||!i.capabilities?Xr:i.capabilities.isWebGL2?Xr:Ri}function T(){f&&(f.dispose(),f=null);for(let $=0;$<p.length;$++)p[$]&&(p[$].dispose(),p[$]=null);for(let $=0;$<_.length;$++)_[$]&&(_[$].dispose(),_[$]=null);M=0}function g($,q,L,j=0,F=!1){let ce=new Ii(Math.max(2,$),Math.max(2,q),{type:I(),format:ri,minFilter:In,magFilter:In,depthBuffer:L,stencilBuffer:!1,samples:j});return ce.texture.generateMipmaps=!1,F&&(ce.texture.colorSpace=bn,ce.isXRRenderTarget=!0),ce}function x($,q){if(r==="compat")return;let L=Math.max(2,$|0),j=Math.max(2,q|0),F=R(),ce=Math.max(2,L>>1),fe=Math.max(2,j>>1),Z=Math.max(2,ce>>1),te=Math.max(2,fe>>1),pe=Math.max(2,Z>>1),ae=Math.max(2,te>>1);if(!f||M!==F){T(),f=g(L,j,!0,F,!0),p[0]=g(ce,fe,!1),p[1]=g(Z,te,!1),p[2]=g(pe,ae,!1),_[0]=g(ce,fe,!1),_[1]=g(Z,te,!1),M=F,s=L,o=j;return}(s!==L||o!==j)&&(f.setSize(L,j),p[0].setSize(ce,fe),p[1].setSize(Z,te),p[2].setSize(pe,ae),_[0].setSize(ce,fe),_[1].setSize(Z,te),s=L,o=j)}function S($,q,L){if(a)return;let j=Number.isFinite(L)?L:i&&typeof i.getPixelRatio=="function"?i.getPixelRatio():1,F=Math.max(2,Math.floor(($||s)*j)),ce=Math.max(2,Math.floor((q||o)*j));s=F,o=ce,r!=="compat"&&x(F,ce)}function w($){if(a)return;let q=Zm.has($)?$:"compat";q!==r&&(r=q,r==="compat"?T():(i&&typeof i.getDrawingBufferSize=="function"&&(i.getDrawingBufferSize(b),b.x>1&&b.y>1&&(s=b.x|0,o=b.y|0)),x(s,o)))}function H(){return r}function O($,q){y.material=$,i.setRenderTarget(q),i.render(h,l)}function k(){if(a||!i)return;if(r==="compat"){i.setRenderTarget(null),i.render(e,t),A.calls=i.info.render.calls,A.triangles=i.info.render.triangles;return}typeof i.getDrawingBufferSize=="function"?(i.getDrawingBufferSize(b),b.x>1&&b.y>1&&(b.x!==s||b.y!==o||!f)&&x(b.x,b.y)):f||x(s,o);let $=i.autoClear;i.setRenderTarget(f),i.autoClear=!0,i.render(e,t),A.calls=i.info.render.calls,A.triangles=i.info.render.triangles,i.autoClear=!1,u.uniforms.uSource.value=f.texture,u.uniforms.uTexel.value.set(1/f.width,1/f.height),O(u,p[0]),d.uniforms.uSource.value=p[0].texture,d.uniforms.uHalfPixel.value.set(.5/p[0].width,.5/p[0].height),d.uniforms.uOffset.value=1,O(d,p[1]),r==="ultra"?(d.uniforms.uSource.value=p[1].texture,d.uniforms.uHalfPixel.value.set(.5/p[1].width,.5/p[1].height),d.uniforms.uOffset.value=1.15,O(d,p[2]),m.uniforms.uSource.value=p[2].texture,m.uniforms.uBase.value=p[1].texture,m.uniforms.uHalfPixel.value.set(.5/p[2].width,.5/p[2].height),m.uniforms.uOffset.value=1.1,m.uniforms.uScatter.value=.78,O(m,_[1]),m.uniforms.uSource.value=_[1].texture,m.uniforms.uBase.value=p[0].texture,m.uniforms.uHalfPixel.value.set(.5/_[1].width,.5/_[1].height),m.uniforms.uOffset.value=1,m.uniforms.uScatter.value=.72,O(m,_[0]),v.uniforms.uBloomStrength.value=.46,v.uniforms.uVignette.value=.14):(m.uniforms.uSource.value=p[1].texture,m.uniforms.uBase.value=p[0].texture,m.uniforms.uHalfPixel.value.set(.5/p[1].width,.5/p[1].height),m.uniforms.uOffset.value=1,m.uniforms.uScatter.value=.68,O(m,_[0]),v.uniforms.uBloomStrength.value=.38,v.uniforms.uVignette.value=0),v.uniforms.uScene.value=f.texture,v.uniforms.uBloom.value=_[0].texture,O(v,null),i.autoClear=$}function N(){a||(a=!0,T(),c.dispose(),u.dispose(),d.dispose(),m.dispose(),v.dispose())}return r!=="compat"&&i&&typeof i.getDrawingBufferSize=="function"&&(i.getDrawingBufferSize(b),b.x>1&&b.y>1&&x(b.x,b.y)),{setTier:w,getTier:H,getLastSceneStats:()=>A,resize:S,render:k,dispose:N}}var yi=15921380,xr=14276811,Gi=10134956,Zn=6780546,Tn=3622484,un=1844012;var tn=16747544,nn=16758331,n0=8016940,$d=13933114,Ln=4582911,i0=14221311,kd=16729640,jr=new ke,Qm=new E,e0=new E,Vo=new E,$a=new E,El=new E,r0=new E(0,1,0),iM=new E(1,0,0),Kt=new qt,jn=new E,Zt=new E,Ct=new E,ui=new E,yr=new ft,t0=new bt,rM=new E;function Kn(){let i=[],e=[],t=[];function n(u,d,m,v,y,f){i.push(u,d,m),e.push(v,y,f)}function r(u,d,m=1){jr.setHex(d).multiplyScalar(m);let v=jr.r,y=jr.g,f=jr.b,p=i.length/3;for(let _=0;_<u.length;_++){let M=u[_];n(M[0],M[1],M[2],v,y,f),_>1&&t.push(p,p+_-1,p+_)}}function s(u,d,m,v,y,f,p,_=1){let M=v*.5,b=y*.5,A=f*.5,R=u-M,I=u+M,T=d-b,g=d+b,x=m-A,S=m+A;r([[R,g,S],[I,g,S],[I,g,x],[R,g,x]],p,_*1),r([[R,T,x],[I,T,x],[I,T,S],[R,T,S]],p,_*.58),r([[R,T,S],[I,T,S],[I,g,S],[R,g,S]],p,_*.88),r([[I,T,x],[R,T,x],[R,g,x],[I,g,x]],p,_*.72),r([[I,T,S],[I,T,x],[I,g,x],[I,g,S]],p,_*.84),r([[R,T,x],[R,T,S],[R,g,S],[R,g,x]],p,_*.76)}function o(u,d,m,v,y=4,f=1){Qm.set(u[0],u[1],u[2]),e0.set(d[0],d[1],d[2]),Vo.subVectors(e0,Qm);let p=Vo.length();if(p<1e-4)return;Vo.divideScalar(p);let _=Math.abs(Vo.y)<.92?r0:iM;$a.crossVectors(Vo,_).normalize(),El.crossVectors(Vo,$a).normalize();let M=[],b=[];for(let A=0;A<y;A++){let R=A/y*Math.PI*2+Math.PI/y,I=Math.cos(R)*m,T=Math.sin(R)*m,g=$a.x*I+El.x*T,x=$a.y*I+El.y*T,S=$a.z*I+El.z*T;M.push([u[0]+g,u[1]+x,u[2]+S]),b.push([d[0]+g,d[1]+x,d[2]+S])}for(let A=0;A<y;A++){let R=(A+1)%y,I=f*(.72+.28*(A%2===0?1:.65));r([M[A],M[R],b[R],b[A]],v,I)}}function a(u,d,m,v,y,f,p,_,M="y",b=!0,A=1){let R=f*.5,I=[],T=[];for(let g=0;g<p;g++){let x=g/p*Math.PI*2,S=Math.cos(x),w=Math.sin(x);M==="y"?(I.push([u+S*v,d-R,m+w*v]),T.push([u+S*y,d+R,m+w*y])):M==="z"?(I.push([u+S*v,d+w*v,m-R]),T.push([u+S*y,d+w*y,m+R])):(I.push([u-R,d+S*v,m+w*v]),T.push([u+R,d+S*y,m+w*y]))}for(let g=0;g<p;g++){let x=(g+1)%p,S=A*(.74+.26*Math.sin(g/p*Math.PI));r([I[g],I[x],T[x],T[g]],_,S)}b&&(v>1e-4&&r([...I].reverse(),_,A*.62),y>1e-4&&r(T,_,A*.94))}function c(u,d,m,v,y,f,p,_,M="y",b=1){let A=[],R=[],I=[],T=[];for(let g=0;g<p;g++){let x=g/p*Math.PI*2,S=Math.cos(x),w=Math.sin(x);M==="y"?(A.push([u+S*v,d+f,m+w*v]),R.push([u+S*y,d+f,m+w*y]),I.push([u+S*v,d-f,m+w*v]),T.push([u+S*y,d-f,m+w*y])):(A.push([u+S*v,d+w*v,m+f]),R.push([u+S*y,d+w*y,m+f]),I.push([u+S*v,d+w*v,m-f]),T.push([u+S*y,d+w*y,m-f]))}for(let g=0;g<p;g++){let x=(g+1)%p;r([A[g],R[g],R[x],A[x]],_,b*.96),r([T[g],I[g],I[x],T[x]],_,b*.62),r([T[g],T[x],R[x],R[g]],_,b*.85),r([A[g],A[x],I[x],I[g]],_,b*.7)}}function l(u,d,m,v,y,f,p,_,M){let b=[];for(let A=0;A<=p;A++){let R=A/p,I=Math.max(.8,R*v),T=d-R*R*y,g=[];for(let x=0;x<f;x++){let S=x/f*Math.PI*2;g.push([u+Math.cos(S)*I,T,m+Math.sin(S)*I])}b.push(g)}for(let A=0;A<p;A++){let R=A===p-1?M:_;for(let I=0;I<f;I++){let T=(I+1)%f,g=.72+.25*(A/p);r([b[A][I],b[A+1][I],b[A+1][T],b[A][T]],R,g),r([b[A][T],b[A+1][T],b[A+1][I],b[A][I]],Tn,g*.72)}}}function h(u=!0){let d=new et;return d.setIndex(t),d.setAttribute("position",new He(i,3)),d.setAttribute("color",new He(e,3)),u&&d.computeVertexNormals(),d.computeBoundingSphere(),d}return{face:r,box:s,beam:o,cylinder:a,ring:c,dish:l,toGeometry:h}}function Od(){let i=[],e=[],t=[],n=[],r=[];function s(l,h,u,d,m=[[0,0],[1,0],[1,1],[0,1]]){jr.setHex(h);let v=i.length/3;for(let y=0;y<4;y++){let f=l[y];i.push(f[0],f[1],f[2]),e.push(jr.r,jr.g,jr.b),t.push(m[y][0],m[y][1]),n.push(u,d)}r.push(v,v+1,v+2,v,v+2,v+3)}function o(l,h,u,d,m,v,y=0){let f=d;s([[l-f,h-f,u],[l+f,h-f,u],[l+f,h+f,u],[l-f,h+f,u]],m,v,y),s([[l,h-f,u-f],[l,h-f,u+f],[l,h+f,u+f],[l,h+f,u-f]],m,v,y),s([[l-f,h,u-f],[l+f,h,u-f],[l+f,h,u+f],[l-f,h,u+f]],m,v,y)}function a(l,h,u,d,m,v,y,f){for(let p of[1,-1]){let _=h+p*m,M=h+p*(m*.42),b=_-p*v,A=M-p*v;s([[l-d,M,u],[l-d*.18,_,u],[l-d*.18,b,u],[l-d,A,u]],y,f,1),s([[l+d*.18,_,u],[l+d,M,u],[l+d,A,u],[l+d*.18,b,u]],y,f,1)}}function c(){let l=new et;l.setIndex(r),l.setAttribute("position",new He(i,3)),l.setAttribute("color",new He(e,3)),l.setAttribute("uv",new He(t,2)),l.setAttribute("aMeta",new He(n,2)),l.computeBoundingSphere();let h=new Ke({transparent:!0,depthWrite:!1,depthTest:!0,blending:Vt,side:At,toneMapped:!1,uniforms:{uTime:{value:0},uIntensity:{value:1}},vertexShader:`
        attribute vec3 color;
        attribute vec2 aMeta;
        varying vec3 vColor;
        varying vec2 vUv;
        varying vec2 vMeta;
        void main() {
          vColor = color;
          vUv = uv;
          vMeta = aMeta;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uIntensity;
        varying vec3 vColor;
        varying vec2 vUv;
        varying vec2 vMeta;

        void main() {
          float phase = vMeta.x;
          float kind = vMeta.y;
          float alpha = 0.0;
          vec3 col = vColor;

          if (kind < 0.5) {
            // Sequential runway rabbit pulse flowing inward toward the berth.
            vec2 p = vUv * 2.0 - 1.0;
            float r2 = dot(p, p);
            float core = exp(-r2 * 6.2) + 0.35 * exp(-r2 * 1.9);
            float wave = fract(phase + uTime * 0.62);
            float pulse = exp(-pow((wave - 0.5) * 6.0, 2.0));
            float baseGlow = 0.24 + 1.38 * pulse;
            alpha = core * baseGlow * uIntensity;
            col *= (1.05 + 0.65 * pulse);
          } else if (kind < 1.5) {
            // Crisp holographic approach alignment chevrons.
            float edge = 1.0 - abs(vUv.y * 2.0 - 1.0);
            float line = smoothstep(0.0, 0.45, edge);
            float wave = fract(phase + uTime * 0.44);
            float sweep = 0.42 + 0.98 * exp(-pow((wave - 0.5) * 4.5, 2.0));
            float scanline = 0.88 + 0.12 * sin(vUv.x * 38.0 - uTime * 6.0);
            alpha = line * sweep * scanline * 0.92 * uIntensity;
            col *= (1.18 + 0.48 * sweep);
          } else {
            // Beacon flare or telemetry link cone.
            vec2 p = vUv * 2.0 - 1.0;
            float r2 = dot(p, p);
            float flare = exp(-r2 * 4.8);
            float blink = 0.38 + 0.62 * pow(0.5 + 0.5 * sin(uTime * 2.6 + phase * 6.2831), 5.0);
            alpha = flare * blink * uIntensity;
            col *= (1.15 + 0.55 * blink);
          }

          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col * alpha, alpha);
        }
      `}),u=new Ge(l,h);return u.frustumCulled=!0,u}return{quad:s,strobe:o,chevron:a,finish:c}}function Vd(){let i=Kn();return i.box(0,0,0,1.9,1.05,2.5,tn),i.box(0,.55,-.1,1.35,.42,1.7,yi),i.box(0,-.45,.2,2.5,.35,.75,un),i.box(-1.05,-.25,-1.25,.28,.28,1.3,Gi),i.box(1.05,-.25,-1.25,.28,.28,1.3,Gi),i.box(0,.05,-1.32,.65,.4,.26,Ln,1.35),i.toGeometry()}function ka(i=.48,e=.54){return new bs({vertexColors:!0,roughness:i,metalness:e,envMapIntensity:.92})}function qd(i=1.32){return new zn({vertexColors:!0,toneMapped:!1,color:new ke(i,i,i)})}function sM(){let i=new Ot;i.name="Meridian Observatory";let e=Kn(),t=Kn(),n=Kn(),r=Kn(),s=Od(),o=[[-13,-13],[13,-13],[13,13],[-13,13]];for(let g=0;g<4;g++){let[x,S]=o[g];e.beam([x,-118,S],[x,122,S],1.35,Zn,4)}for(let g=-112;g<=112;g+=28)for(let x=0;x<4;x++){let S=o[x],w=o[(x+1)%4];e.beam([S[0],g,S[1]],[w[0],g,w[1]],.9,Tn,4),g<112&&e.beam([S[0],g,S[1]],[w[0],g+28,w[1]],.62,un,4)}e.cylinder(0,128,0,17,13,16,12,yi,"y"),e.cylinder(0,141,0,12.5,4.5,11,12,xr,"y"),e.cylinder(0,160,0,1.8,.5,32,8,Gi,"y"),e.box(0,132,13.5,9,4.2,3,tn),r.box(0,130,15.2,7.6,1.4,.5,Ln),r.box(0,177,0,2.2,2.2,2.2,kd),s.strobe(0,178,0,5.5,kd,.1,2),e.cylinder(0,-108,0,16,19,28,10,Tn,"y"),e.cylinder(0,-128,0,11,15,14,10,un,"y");for(let g of[-1,1])e.box(g*48,-96,0,62,18,1.8,un),e.box(g*48,-96,0,58,1.6,2.6,tn),e.beam([g*14,-84,0],[g*78,-96,0],.9,Gi,4),r.box(g*79,-96,0,1.8,1.8,1.8,nn),s.strobe(g*80,-96,0,4.8,nn,g>0?.2:.7,2);let a=-4,c=50,l=(a+c)*.5,h=c-a;e.box(0,-8.5,l,38,4.2,h,un),e.box(0,-6.2,l,26,.5,h-4,Tn),e.box(0,8.8,l,38,4.4,h,yi),e.box(0,11.2,l,24,2.2,h-10,xr),e.box(0,0,a-2.2,38,21,4.4,Tn),e.box(0,0,a+.4,18,8.5,1.2,un),e.box(0,0,a+1.1,15.6,.8,.4,tn),r.box(0,3.8,a+1.2,12,.9,.4,Ln),r.box(0,-3.6,a+1.2,12,.7,.4,nn);for(let g of[-1,1]){e.box(g*17.2,.2,l,5.2,16.4,h,xr),e.box(g*19.6,.2,l,1.8,12.2,h-6,Zn),e.box(g*14.3,0,c-2,1.6,13.4,4.2,tn);for(let x=a+6;x<=c-6;x+=9)e.box(g*14.5,0,x,.9,13,1.1,un),r.box(g*14.1,5.4,x,.5,.65,3.2,i0),r.box(g*14.1,-5,x,.5,.55,2.6,nn);r.box(g*8.2,-5.85,l+2,.55,.18,h-6,Ln),e.beam([g*16.5,-7,c],[g*21,-7.5,156],.85,Zn,4),e.beam([g*16.5,7.2,c],[g*21,7.8,156],.85,Zn,4);for(let x=64;x<=154;x+=18)e.beam([g*18.8,-7.3,x],[g*18.8,7.5,x],.55,Tn,4),e.box(g*18.8,0,x,2.4,2.4,1.8,tn);r.box(g*21,7.8,157,1.6,1.6,1.6,tn),s.strobe(g*21,7.8,158,4.6,tn,g>0?0:.5,2)}let u=12;for(let g=0;g<u;g++){let S=156-g/(u-1)*118,w=g/u;for(let H of[-1,1])s.strobe(H*16.4,-5.6,S,2.1,g%3===0?nn:Ln,w,0),s.strobe(H*16.4,5.8,S,1.7,Ln,w,0)}let d=6;for(let g=0;g<d;g++){let x=g/(d-1),S=148-x*92,w=13.5-x*2.2,H=6.2-x*.9;s.chevron(0,0,S,w,H,.85,g===d-1?nn:Ln,g/d)}t.ring(0,28,0,102,111,3.6,36,yi,"y"),t.ring(0,28,0,96,101.5,2.1,36,un,"y");for(let g=0;g<6;g++){let x=g/6*Math.PI*2,S=Math.cos(x),w=Math.sin(x);t.beam([S*19,28,w*19],[S*101,28,w*101],1.25,Zn,4),t.beam([S*19,36,w*19],[S*101,30,w*101],.65,Tn,4),t.beam([S*19,20,w*19],[S*101,26,w*101],.65,Tn,4),t.box(S*112,28,w*112,14,11,14,g%2?xr:Gi),t.box(S*119,28,w*119,4.2,6.2,4.2,tn)}t.ring(0,28,0,17,22,6.5,16,Tn,"y"),n.ring(0,-36,0,62,70,2.8,32,Gi,"y"),n.ring(0,-36,0,70,73,1.5,32,$d,"y");for(let g=0;g<4;g++){let x=g/4*Math.PI*2+Math.PI*.25,S=Math.cos(x),w=Math.sin(x);n.beam([S*18,-36,w*18],[S*64,-36,w*64],1.05,Tn,4),n.box(S*68,-36,w*68,10,8.5,10,un),n.box(S*74,-36,w*74,3.2,3.2,3.2,tn)}n.ring(0,-36,0,16.5,21,5.2,16,un,"y");let m=ka(.46,.52),v=new Ge(e.toGeometry(),m);v.name="meridian_hull";let y=new Ge(t.toGeometry(),m);y.name="meridian_ring_outer";let f=new Ge(n.toGeometry(),m);f.name="meridian_ring_inner";let p=qd(1.38),_=new Ge(r.toGeometry(!1),p);_.name="meridian_emissives";let M=s.finish();M.name="meridian_approach_fx";let b=Vd(),A=8,R=new oi(b,m,A);R.name="meridian_drones",R.instanceMatrix.setUsage(Lt),i.add(v,y,f,_,M,R);function I(g,x,S={}){y.rotation.y=g*.045,f.rotation.y=-g*.072,M.material.uniforms.uTime.value=g;let w=S.approachGlow??(S.docking?1.35:.92);M.material.uniforms.uIntensity.value=w;for(let H=0;H<A;H++){let O=g*(.22+H%3*.06)+H*.785398;if(H<4){let N=H%2===0?1:-1,$=54+Math.sin(O*.9)*32,q=N*(22+Math.cos(O*1.4)*4.5),L=Math.sin(O*1.7+H)*7.5;Kt.position.set(q,L,$),Kt.rotation.set(0,Math.cos(O*.9)>0?Math.PI:0,Math.sin(O)*.12)}else{let N=34+(H-4)*14,$=-55+(H-4)*38+Math.sin(O*1.3)*6;Kt.position.set(Math.cos(O)*N,$,Math.sin(O)*N),Kt.rotation.set(0,-O,0)}Kt.scale.setScalar(1),Kt.updateMatrix(),R.setMatrixAt(H,Kt.matrix)}R.instanceMatrix.needsUpdate=!0}function T(){v.geometry.dispose(),y.geometry.dispose(),f.geometry.dispose(),_.geometry.dispose(),M.geometry.dispose(),M.material.dispose(),b.dispose(),m.dispose(),p.dispose()}return I(0,0),{id:"kepler.meridian",key:"meridian",name:"Meridian",sectorId:"kepler",group:i,drawCalls:6,dockPortLocal:new E(0,0,24),approachAxisLocal:new E(0,0,1),berthWidthM:28,update:I,dispose:T}}function oM(){let i=new Ot;i.name="Spindle Ice-Stream Dock";let e=Kn(),t=Kn(),n=Kn(),r=Od();e.cylinder(-92,0,0,22,26,94,12,Zn,"x"),e.cylinder(92,0,0,26,20,94,12,xr,"x"),e.cylinder(0,0,0,18,18,96,12,un,"x");for(let f of[-136,-54,54,136])e.cylinder(f,0,0,30,30,10,12,Math.abs(f)>100?tn:Tn,"x");for(let f=0;f<4;f++){let p=f/4*Math.PI*2+Math.PI*.25,_=Math.cos(p)*28,M=Math.sin(p)*28;e.beam([-138,_,M],[-178,_*1.45,M*1.45],1.8,Gi,4),n.box(-179,_*1.45,M*1.45,2.2,2.2,2.2,nn),r.strobe(-180,_*1.45,M*1.45,5.4,nn,f*.25,2)}for(let f of[-1,1]){e.beam([-78,f*24,0],[-78,f*116,0],2.2,Tn,4),e.beam([78,f*24,0],[78,f*116,0],2.2,Tn,4),e.beam([-102,f*114,0],[102,f*114,0],1.6,$d,4);for(let p=-92;p<=92;p+=23)e.box(p,f*72,0,18.5,76,2,n0),e.box(p,f*72,0,19.2,2,2.8,$d);n.box(0,f*116.5,0,24,1.8,2,nn),r.strobe(-102,f*114,0,5.2,nn,f>0?.15:.65,2),r.strobe(102,f*114,0,5.2,nn,f>0?.4:.9,2)}e.box(0,-8,34,34,4,42,un),e.box(0,8,34,34,4,42,yi);for(let f of[-1,1])e.box(f*15.5,0,34,4.5,16,42,xr),e.box(f*13,0,53.5,1.4,12.2,3.6,tn),n.box(f*12.6,5,36,.5,.7,32,nn),n.box(f*12.6,-5,36,.5,.6,32,i0),e.beam([f*15,0,55],[f*18,0,138],.9,Zn,4);n.box(0,0,14.5,16,1.4,.6,nn);for(let f=0;f<10;f++){let p=138-f*9.5,_=f/10;for(let M of[-1,1])r.strobe(M*16.5,-4.8,p,2.2,nn,_,0),r.strobe(M*16.5,4.8,p,1.8,tn,_,0)}for(let f=0;f<5;f++)r.chevron(0,0,132-f*18,12.5-f*.4,5.8,.82,nn,f/5);for(let f=0;f<6;f++){let p=f/6*Math.PI*2,_=Math.cos(p)*28,M=Math.sin(p)*28;t.box(0,_,M,72,7.5,7.5,f%2?yi:Gi),t.box(0,_*1.15,M*1.15,18,3.2,3.2,tn)}let s=ka(.45,.58),o=new Ge(e.toGeometry(),s);o.name="spindle_hull";let a=new Ge(t.toGeometry(),s);a.name="spindle_centrifuge";let c=qd(1.42),l=new Ge(n.toGeometry(!1),c);l.name="spindle_emissives";let h=r.finish();h.name="spindle_guides";let u=Vd(),d=4,m=new oi(u,s,d);m.name="spindle_drones",m.instanceMatrix.setUsage(Lt),i.add(o,a,l,h,m);function v(f,p,_={}){a.rotation.x=f*.085,h.material.uniforms.uTime.value=f,h.material.uniforms.uIntensity.value=_.approachGlow??(_.docking?1.35:.95);for(let M=0;M<d;M++){let b=f*(.28+M*.05)+M*1.5707,A=42+M*7;Kt.position.set(Math.sin(b*.7)*85,Math.cos(b)*A,Math.sin(b)*A+24),Kt.rotation.set(0,b,0),Kt.scale.setScalar(1),Kt.updateMatrix(),m.setMatrixAt(M,Kt.matrix)}m.instanceMatrix.needsUpdate=!0}function y(){o.geometry.dispose(),a.geometry.dispose(),l.geometry.dispose(),h.geometry.dispose(),h.material.dispose(),u.dispose(),s.dispose(),c.dispose()}return v(0,0),{id:"vesper.spindle",key:"spindle",name:"Spindle",sectorId:"vesper",group:i,drawCalls:5,dockPortLocal:new E(0,0,34),approachAxisLocal:new E(0,0,1),berthWidthM:26,update:v,dispose:y}}function aM(){let i=new Ot;i.name="Cairn Descent Depot";let e=Kn(),t=Kn(),n=Kn(),r=Od(),s=[[-16,-16],[16,-16],[16,16],[-16,16]];for(let p=0;p<4;p++){let[_,M]=s[p];e.beam([_,-92,M],[_,102,M],1.65,Tn,4)}for(let p=-88;p<=96;p+=23)for(let _=0;_<4;_++){let M=s[_],b=s[(_+1)%4];e.beam([M[0],p,M[1]],[b[0],p,b[1]],1,un,4),p<96&&e.beam([M[0],p,M[1]],[b[0],p+23,b[1]],.72,Zn,4)}for(let p=0;p<4;p++){let _=p/4*Math.PI*2+Math.PI*.25,M=Math.cos(_)*30,b=Math.sin(_)*30;e.cylinder(M,22,b,11.5,11.5,58,10,p%2?yi:xr,"y"),e.cylinder(M,53,b,11.5,4,9,10,tn,"y"),e.cylinder(M,-9,b,4,11.5,9,10,un,"y"),e.beam([M*.55,40,b*.55],[M,40,b],1.4,Zn,4),e.beam([M*.55,2,b*.55],[M,2,b],1.4,Zn,4)}e.cylinder(0,88,0,24,18,22,10,un,"y"),e.ring(0,74,0,20,34,3.2,16,tn,"y"),n.box(0,94,19.5,14,1.8,.8,nn),n.box(0,94,-19.5,14,1.8,.8,nn),r.strobe(0,106,0,6.2,kd,0,2),e.box(0,-14,34,34,4,34,un),e.box(0,10,34,34,4,34,yi);for(let p of[-1,1])e.box(p*16,-2,34,4.4,24,34,Zn),e.box(p*13.4,-2,50,1.4,18,3.2,tn),n.box(p*13,6.5,36,.5,.7,26,Ln),n.box(p*13,-9.5,36,.5,.7,26,nn);n.box(0,-2,18,14,1.2,.6,Ln);for(let p=0;p<10;p++){let _=136-p*9.2,M=p/10;for(let b of[-1,1])r.strobe(b*15.5,-9,_,2,nn,M,0),r.strobe(b*15.5,6,_,1.8,Ln,M,0)}for(let p=0;p<5;p++)r.chevron(0,-2,130-p*17,12.2,6.4,.82,p%2?nn:Ln,p/5);r.quad([[-3.2,-96,0],[3.2,-96,0],[18,-220,0],[-18,-220,0]],Ln,.3,2),r.quad([[0,-96,-3.2],[0,-96,3.2],[0,-220,18],[0,-220,-18]],Ln,.3,2),t.dish(0,-82,0,44,15,24,4,yi,tn);for(let p=0;p<4;p++){let _=p/4*Math.PI*2;t.beam([Math.cos(_)*34,-92,Math.sin(_)*34],[0,-118,0],.95,Gi,4)}t.cylinder(0,-118,0,3.6,5.2,10,8,un,"y"),n.box(0,-124,0,3.8,2.2,3.8,Ln);let o=ka(.54,.5),a=new Ge(e.toGeometry(),o);a.name="cairn_hull";let c=new Ge(t.toGeometry(),o);c.name="cairn_dish";let l=qd(1.4),h=new Ge(n.toGeometry(!1),l);h.name="cairn_emissives";let u=r.finish();u.name="cairn_guides";let d=Vd(),m=4,v=new oi(d,o,m);v.name="cairn_drones",v.instanceMatrix.setUsage(Lt),i.add(a,c,h,u,v);function y(p,_,M={}){c.rotation.y=Math.sin(p*.14)*.45,u.material.uniforms.uTime.value=p,u.material.uniforms.uIntensity.value=M.approachGlow??(M.docking?1.35:.95);for(let b=0;b<m;b++){let A=p*(.25+b*.05)+b*1.5707,R=38+b%2*14;Kt.position.set(Math.cos(A)*R,-18+Math.sin(A*1.3)*34,Math.sin(A)*R+14),Kt.rotation.set(0,-A,0),Kt.scale.setScalar(1),Kt.updateMatrix(),v.setMatrixAt(b,Kt.matrix)}v.instanceMatrix.needsUpdate=!0}function f(){a.geometry.dispose(),c.geometry.dispose(),h.geometry.dispose(),u.geometry.dispose(),u.material.dispose(),d.dispose(),o.dispose(),l.dispose()}return y(0,0),{id:"umbra.cairn",key:"cairn",name:"Cairn",sectorId:"umbra",group:i,drawCalls:5,dockPortLocal:new E(0,-2,34),approachAxisLocal:new E(0,0,1),berthWidthM:26,update:y,dispose:f}}function s0(){let i=sM(),e=oM(),t=aM(),n={meridian:i,spindle:e,cairn:t,"kepler.meridian":i,"vesper.spindle":e,"umbra.cairn":t},r=[i,e,t];function s(c){let l=typeof c=="number"?["kepler","vesper","umbra"][c]:c?.id||c;for(let h=0;h<r.length;h++)r[h].group.visible=r[h].sectorId===l}function o(c,l,h={}){for(let u=0;u<r.length;u++){let d=r[u];d.group.visible&&d.update(c,l,h[d.key]||h[d.id]||h)}}function a(){for(let c=0;c<r.length;c++)r[c].dispose()}return{meridian:i,spindle:e,cairn:t,byId:n,setActiveSector:s,update:o,dispose:a}}function o0(){let i=new Ot;i.name="Silent Relay";let e=Kn();e.cylinder(0,0,0,5.2,4.4,24,8,un,"y"),e.cylinder(0,14,0,4.4,2.2,6,8,yi,"y"),e.cylinder(0,-14,0,2.4,4.4,6,8,Tn,"y"),e.cylinder(0,25,0,.85,.3,18,6,Gi,"y"),e.cylinder(0,-23,0,.6,.9,14,6,Zn,"y"),e.box(0,4.5,4.6,4.4,6.5,1.4,yi),e.box(0,4.5,-4.6,4.4,6.5,1.4,tn);for(let f=0;f<3;f++){let p=f/3*Math.PI*2,_=f===1?3.8:0,M=Math.cos(p),b=Math.sin(p);e.beam([M*4.6,0,b*4.6],[M*21,_,b*21],.55,Zn,4),e.box(M*14.5,_*.65,b*14.5,7.2,4.6,.7,f===1?Tn:n0)}let t=ka(.56,.52),n=new Ge(e.toGeometry(),t);n.name="relay_core";let r=Kn();r.ring(0,0,0,10.6,12.2,.9,24,Ln,"y"),r.ring(0,0,0,7.6,8.9,.7,24,nn,"z");let s=new Ke({toneMapped:!1,uniforms:{uTime:{value:0},uRepaired:{value:0}},vertexShader:`
      attribute vec3 color;
      varying vec3 vColor;
      varying vec3 vPos;
      varying vec3 vNormal;
      void main() {
        vColor = color;
        vPos = position;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uRepaired;
      varying vec3 vColor;
      varying vec3 vPos;
      varying vec3 vNormal;

      void main() {
        // Dark metallic base when derelict, igniting into vivid HDR cyan/amber transceiver rings when repaired.
        float angle = atan(vPos.z, vPos.x);
        float seg = smoothstep(0.15, 0.55, sin(angle * 6.0 - uTime * 3.2) * 0.5 + 0.5);
        float faultFlicker = pow(0.5 + 0.5 * sin(uTime * 1.9 + sin(uTime * 7.3)), 9.0) * 0.35;
        vec3 deadMetal = vec3(0.09, 0.12, 0.16) * (0.6 + 0.4 * abs(vNormal.y))
                       + vec3(0.42, 0.22, 0.05) * faultFlicker;
        vec3 liveGlow = vColor * (1.15 + 0.65 * seg);
        vec3 col = mix(deadMetal, liveGlow, uRepaired);
        gl_FragColor = vec4(col, 1.0);
      }
    `}),o=new Ge(r.toGeometry(),s);o.name="relay_beacon_rings";let a=new Dr(34,34),c=new Ke({transparent:!0,depthWrite:!1,depthTest:!0,blending:Vt,side:At,toneMapped:!1,uniforms:{uTime:{value:0},uRepaired:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        // Billboard halo facing camera in view space.
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float scale = length(modelViewMatrix[0].xyz);
        mv.xy += position.xy * scale;
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uRepaired;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        // Faint erratic amber distress ping when derelict; crisp cyan/amber beacon when repaired.
        float fault = pow(0.5 + 0.5 * sin(uTime * 2.1 + sin(uTime * 5.7)), 10.0);
        float deadHalo = exp(-r * r * 14.0) * (0.08 + 0.38 * fault);
        vec3 deadCol = vec3(1.0, 0.55, 0.14);

        float pulseR = fract(uTime * 0.45);
        float ring = exp(-pow((r - pulseR) * 14.0, 2.0)) * (1.0 - pulseR);
        float core = exp(-r * r * 7.5);
        float streak = exp(-p.x * p.x * 2.4 - abs(p.y) * 28.0) * 0.65;
        vec3 liveCol = mix(vec3(0.24, 0.94, 1.0), vec3(1.0, 0.72, 0.24), smoothstep(0.15, 0.75, r));
        float liveAlpha = (core * 0.85 + ring * 0.75 + streak) * (0.85 + 0.2 * sin(uTime * 4.2));

        vec3 col = mix(deadCol * deadHalo, liveCol * liveAlpha * 1.35, uRepaired);
        float a = mix(deadHalo, liveAlpha, uRepaired);
        if (a < 0.005) discard;
        gl_FragColor = vec4(col, a);
      }
    `}),l=new Ge(a,c);l.name="relay_beacon_halo",i.add(n,o,l);let h=!1,u=0,d=0;function m(f){h=!!f}function v(f,p=0,_=null){typeof _=="boolean"?h=_:_&&typeof _.repaired=="boolean"&&(h=_.repaired);let M=h?1:0;p>0?u+=(M-u)*(1-Math.exp(-3.2*p)):u=M,n.rotation.z=Math.sin(f*.18)*.14*(1-u*.7),d+=(p>0?p:0)*(.04+1.35*u),o.rotation.y=d,o.rotation.x=Math.sin(d*.7)*.42*u,s.uniforms.uTime.value=f,s.uniforms.uRepaired.value=u,c.uniforms.uTime.value=f,c.uniforms.uRepaired.value=u}function y(){n.geometry.dispose(),t.dispose(),o.geometry.dispose(),s.dispose(),a.dispose(),c.dispose()}return{group:i,setRepaired:m,get repaired(){return h},set repaired(f){h=!!f},drawCalls:3,update:v,dispose:y}}function a0(i=4){let e=Math.max(1,i|0),t=new Ot;t.name="Orbital Traffic Pool";let n=Kn();n.box(0,.6,-8.5,4.4,2.8,7.2,yi),n.box(0,1.1,-11.6,3.2,.9,1.4,un),n.box(0,0,.8,3.6,3.2,13.4,Tn),n.box(-3.1,-.4,1,2.8,3.4,11.2,xr),n.box(3.1,-.4,1,2.8,3.4,11.2,xr),n.box(-3.1,1.35,1,2.4,.4,8.6,tn),n.box(3.1,1.35,1,2.4,.4,8.6,tn);for(let g of[-1,1])n.cylinder(g*2.8,.2,9.6,1.5,1.8,5.2,8,un,"z"),n.box(g*6.4,.2,3.4,4.4,.7,3.2,Zn);let r=n.toGeometry(),s=ka(.48,.52),o=new oi(r,s,e);o.name="traffic_hulls",o.count=0,o.frustumCulled=!1,o.instanceMatrix.setUsage(Lt);let a=16,c=(a-1)*6+24,l=e*c,h=new Float32Array(l*3),u=new Float32Array(l*3),d=new Float32Array(l*2),m=new et,v=new rt(h,3),y=new rt(u,3),f=new rt(d,2);v.setUsage(Lt),y.setUsage(Lt),f.setUsage(Lt),m.setAttribute("position",v),m.setAttribute("color",y),m.setAttribute("uv",f),m.setDrawRange(0,0);let p=new Ke({transparent:!0,depthWrite:!1,depthTest:!0,blending:Vt,side:At,toneMapped:!1,vertexShader:`
      attribute vec3 color;
      varying vec3 vColor;
      varying vec2 vUv;
      void main() {
        vColor = color;
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      varying vec3 vColor;
      varying vec2 vUv;
      void main() {
        // vUv.y >= 1.5 encodes circular nav/engine flare; otherwise wake trail ribbon.
        if (vUv.y > 1.5) {
          vec2 p = vec2(vUv.x, vUv.y - 2.0) * 2.0 - 1.0;
          float r2 = dot(p, p);
          float g = exp(-r2 * 5.8);
          if (g < 0.01) discard;
          gl_FragColor = vec4(vColor * g, g);
        } else {
          float crossFade = 1.0 - abs(vUv.x * 2.0 - 1.0);
          float core = crossFade * crossFade;
          float tail = vUv.y;
          float a = core * tail * 0.82;
          if (a < 0.006) discard;
          gl_FragColor = vec4(vColor * a, a);
        }
      }
    `}),_=new Ge(m,p);_.name="traffic_nav_trails",_.frustumCulled=!1,t.add(o,_);let M=Array.from({length:e},()=>({initialized:!1,timer:0,pts:new Float32Array(a*3),right:new Float32Array(a*3)}));function b(g,x,S,w,H,O,k,N,$){let q=g*3,L=g*2;h[q]=x,h[q+1]=S,h[q+2]=w,u[q]=H,u[q+1]=O,u[q+2]=k,d[L]=N,d[L+1]=$}function A(g,x,S,w,H,O,k,N,$,q,L,j,F,ce){let fe=L,Z=x-H*fe-N*fe,te=S-O*fe-$*fe,pe=w-k*fe-q*fe,ae=x+H*fe-N*fe,ye=S+O*fe-$*fe,Re=w+k*fe-q*fe,me=x+H*fe+N*fe,qe=S+O*fe+$*fe,Be=w+k*fe+q*fe,at=x-H*fe+N*fe,z=S-O*fe+$*fe,vt=w-k*fe+q*fe;return b(g,Z,te,pe,j,F,ce,0,2),b(g+1,ae,ye,Re,j,F,ce,1,2),b(g+2,me,qe,Be,j,F,ce,1,3),b(g+3,Z,te,pe,j,F,ce,0,2),b(g+4,me,qe,Be,j,F,ce,1,3),b(g+5,at,z,vt,j,F,ce,0,3),g+6}function R(g,x){return Array.isArray(g)?x.set(g[0],g[1],g[2]):g&&typeof g.x=="number"?x.set(g.x,g.y,g.z):x.set(0,0,0)}function I(g,x=0,S=null){if(!Array.isArray(S)||S.length===0){o.count=0,m.setDrawRange(0,0);return}let w=0,H=0;for(let O=0;O<S.length&&w<e;O++){let k=S[O];if(!k||k.active===!1){O<e&&(M[O].initialized=!1);continue}R(k.pos||k.position,jn),k.q?Array.isArray(k.q)?yr.fromArray(k.q):yr.copy(k.q):k.vel||k.velocity||k.dir?(R(k.vel||k.velocity,Zt),Zt.lengthSq()<=1e-4&&k.dir&&R(k.dir,Zt),Zt.lengthSq()>1e-4?(Zt.normalize(),t0.lookAt(rM,Zt,r0),yr.setFromRotationMatrix(t0)):yr.identity()):yr.identity();let N=Number.isFinite(k.scale)?k.scale:1;Kt.position.copy(jn),Kt.quaternion.copy(yr),Kt.scale.setScalar(N),Kt.updateMatrix(),o.setMatrixAt(w,Kt.matrix),Zt.set(0,0,-1).applyQuaternion(yr),Ct.set(1,0,0).applyQuaternion(yr),ui.set(0,1,0).applyQuaternion(yr);let $=M[w],q=jn.x-Zt.x*12.2*N,L=jn.y-Zt.y*12.2*N,j=jn.z-Zt.z*12.2*N;if($.initialized){if($.timer+=x>0?x:.016,$.timer>=.09){$.timer=0;for(let pe=a-1;pe>0;pe--){let ae=pe*3,ye=(pe-1)*3;$.pts[ae]=$.pts[ye],$.pts[ae+1]=$.pts[ye+1],$.pts[ae+2]=$.pts[ye+2],$.right[ae]=$.right[ye],$.right[ae+1]=$.right[ye+1],$.right[ae+2]=$.right[ye+2]}}$.pts[0]=q,$.pts[1]=L,$.pts[2]=j,$.right[0]=Ct.x,$.right[1]=Ct.y,$.right[2]=Ct.z}else{$.initialized=!0,$.timer=0;for(let pe=0;pe<a;pe++){let ae=pe*3;$.pts[ae]=q-Zt.x*pe*4.5,$.pts[ae+1]=L-Zt.y*pe*4.5,$.pts[ae+2]=j-Zt.z*pe*4.5,$.right[ae]=Ct.x,$.right[ae+1]=Ct.y,$.right[ae+2]=Ct.z}}let F=(k.role||k.kind)==="tender",ce=F?1.35:.32,fe=F?.88:1.15,Z=F?.24:1.48;for(let pe=0;pe<a-1;pe++){let ae=pe*3,ye=(pe+1)*3,Re=1-pe/(a-1),me=1-(pe+1)/(a-1),qe=(1.65*Re+.35)*N,Be=(1.65*me+.35)*N,at=$.pts[ae],z=$.pts[ae+1],vt=$.pts[ae+2],Pe=$.pts[ye],xe=$.pts[ye+1],he=$.pts[ye+2],Oe=$.right[ae]*qe,ie=$.right[ae+1]*qe,V=$.right[ae+2]*qe,U=$.right[ye]*Be,B=$.right[ye+1]*Be,ne=$.right[ye+2]*Be;b(H,at-Oe,z-ie,vt-V,ce,fe,Z,0,Re),b(H+1,at+Oe,z+ie,vt+V,ce,fe,Z,1,Re),b(H+2,Pe+U,xe+B,he+ne,ce,fe,Z,1,me),b(H+3,at-Oe,z-ie,vt-V,ce,fe,Z,0,Re),b(H+4,Pe+U,xe+B,he+ne,ce,fe,Z,1,me),b(H+5,Pe-U,xe-B,he-ne,ce,fe,Z,0,me),H+=6}let te=k.navLights&&typeof k.navLights.strobeOn=="boolean"?k.navLights.strobeOn?1.55:.35:.45+1.15*Math.pow(.5+.5*Math.sin(g*4.5+w*1.9),7);H=A(H,jn.x-Ct.x*8.6*N-Zt.x*3.4*N,jn.y-Ct.y*8.6*N-Zt.y*3.4*N,jn.z-Ct.z*8.6*N-Zt.z*3.4*N,Ct.x,Ct.y,Ct.z,ui.x,ui.y,ui.z,2.6*N,1.55,.22,.12),H=A(H,jn.x+Ct.x*8.6*N-Zt.x*3.4*N,jn.y+Ct.y*8.6*N-Zt.y*3.4*N,jn.z+Ct.z*8.6*N-Zt.z*3.4*N,Ct.x,Ct.y,Ct.z,ui.x,ui.y,ui.z,2.6*N,.22,1.55,1.12),H=A(H,jn.x+ui.x*2.4*N,jn.y+ui.y*2.4*N,jn.z+ui.z*2.4*N,Ct.x,Ct.y,Ct.z,Zt.x,Zt.y,Zt.z,3.2*N,1.45*te,.92*te,.22*te),H=A(H,q,L,j,Ct.x,Ct.y,Ct.z,ui.x,ui.y,ui.z,4.4*N,ce*1.15,fe*1.15,Z*1.15),w++}o.count=w,o.instanceMatrix.needsUpdate=!0,m.setDrawRange(0,H),v.needsUpdate=!0,y.needsUpdate=!0,f.needsUpdate=!0}function T(){r.dispose(),s.dispose(),m.dispose(),p.dispose()}return{group:t,maxCount:e,drawCalls:2,update:I,dispose:T}}var qo=8,Cd=1024,gt=new E,br=new E,hi=new E,Dt=new E,Gt=new E,hn=new E,dn=new E,Co=new E,Dd=new E,Oa=new E(120,120,120),c0=new E(0,1,0),l0=new E(1,0,0),zi=new ke;function Os(i,e,t=0,n=0,r=0){return i?Array.isArray(i)?e.set(i[0]||0,i[1]||0,i[2]||0):typeof i.x=="number"?e.set(i.x,i.y,i.z):i.pos?Os(i.pos,e,t,n,r):e.set(t,n,r):e.set(t,n,r)}function cM(i=7,e=12,t=48){let n=[];for(let s=1;s<=i;s++){let o=s/(i+1)*Math.PI,a=Math.cos(o),c=Math.sin(o);for(let l=0;l<t;l++){let h=l/t*Math.PI*2,u=(l+1)/t*Math.PI*2;n.push(Math.cos(h)*c,a,Math.sin(h)*c),n.push(Math.cos(u)*c,a,Math.sin(u)*c)}}for(let s=0;s<e;s++){let o=s/e*Math.PI,a=Math.cos(o),c=Math.sin(o);for(let l=0;l<t;l++){let h=l/t*Math.PI*2,u=(l+1)/t*Math.PI*2,d=Math.cos(h),m=Math.sin(h),v=Math.cos(u),y=Math.sin(u);n.push(a*m,d,c*m),n.push(a*y,v,c*y)}}n.push(-1.18,0,0,1.18,0,0),n.push(0,-1.18,0,0,1.18,0),n.push(0,0,-1.18,0,0,1.18);let r=new et;return r.setAttribute("position",new He(n,3)),r.computeBoundingSphere(),r}function u0(i){let e=new Ot;e.name="Echo Cyberspace Layer",e.visible=!1,i&&i.add(e);let t={uScanOrigin:{value:new E},uScanRadius:{value:0},uScanWidth:{value:260},uEchoBlend:{value:0}},n=new lr(1,4),r=new Ke({transparent:!0,depthTest:!0,depthWrite:!1,blending:Vt,side:At,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uReduced:{value:0}},vertexShader:`
      varying vec3 vLocalDir;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vLocalDir = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform float uReduced;
      varying vec3 vLocalDir;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vec3 d = normalize(vLocalDir);
        float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
        float fresnel = pow(1.0 - ndv, 2.35);

        // Razor-sharp fwidth-calibrated spherical lidar hairlines across the expanding shell.
        float lat = asin(clamp(d.y, -1.0, 1.0));
        float lon = atan(d.z, d.x);
        float latPhase = lat * 12.0;
        float lonPhase = lon * 12.0;
        float latLine = 1.0 - smoothstep(0.0, max(fwidth(latPhase) * 1.45, 0.025), abs(sin(latPhase)));
        float lonLine = 1.0 - smoothstep(0.0, max(fwidth(lonPhase) * 1.45, 0.025), abs(sin(lonPhase)));
        float grid = max(latLine * 0.72, lonLine * 0.56);

        // Crisp equatorial harmonic hairline + travelling scan crest.
        float eq = 1.0 - smoothstep(0.0, max(fwidth(d.y) * 2.2, 0.008), abs(d.y));
        float sweep = uReduced > 0.5 ? 0.5 : (0.5 + 0.5 * sin(lat * 6.0 - uTime * 4.6));
        float crest = pow(sweep, 6.0) * 0.32;

        vec3 cyan = vec3(0.24, 0.94, 1.0);
        vec3 amber = vec3(1.0, 0.68, 0.22);
        vec3 col = mix(cyan, amber, eq * 0.48 + crest * 0.35);

        float alpha = (fresnel * 0.62 + grid * 0.38 + eq * 0.45 + crest * 0.16) * uOpacity;
        if (alpha < 0.004) discard;
        // Boost leading rim slightly > 1.15 so selective HDR bloom softly wraps the scan crest.
        gl_FragColor = vec4(col * (1.05 + 0.45 * fresnel) * alpha, alpha);
      }
    `}),s=new Ge(n,r);s.name="echo_scan_wave",s.frustumCulled=!1,s.visible=!1,e.add(s);let o=30,a=new Float32Array(qo*o*3),c=new Float32Array(qo*o*3),l=new Float32Array(qo*o*2),h=new et,u=new rt(a,3),d=new rt(c,3),m=new rt(l,2);u.setUsage(Lt),d.setUsage(Lt),m.setUsage(Lt),h.setAttribute("position",u),h.setAttribute("color",d),h.setAttribute("uv",m),h.setDrawRange(0,0);let v=new Ke({transparent:!0,depthTest:!0,depthWrite:!1,blending:Vt,side:At,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uReduced:{value:0}},vertexShader:`
      attribute vec3 color;
      varying vec3 vColor;
      varying vec2 vUv;
      void main() {
        vColor = color;
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform float uReduced;
      varying vec3 vColor;
      varying vec2 vUv;

      void main() {
        float alpha = 0.0;
        vec3 col = vColor;
        if (vUv.y < -0.5) {
          // Recorded ship origin anchor diamond marker.
          vec2 p = vec2(vUv.x, vUv.y + 2.0);
          float d = abs(p.x) + abs(p.y);
          float ring = smoothstep(0.98, 0.76, d) * smoothstep(0.45, 0.68, d);
          float center = exp(-dot(p, p) * 14.0);
          alpha = (ring * 1.1 + center * 0.85) * uOpacity;
          col *= 1.32;
        } else {
          // Depth-tested bearing ray beam with travelling survey ticks.
          float edge = 1.0 - abs(vUv.x);
          float core = pow(clamp(edge, 0.0, 1.0), 2.4);
          float speed = uReduced > 0.5 ? 0.0 : uTime * 420.0;
          float dash = 0.52 + 0.48 * smoothstep(0.15, 0.85, sin((vUv.y - speed) * 0.045));
          float fadeFar = 1.0 - smoothstep(5500.0, 11500.0, vUv.y);
          alpha = core * dash * fadeFar * 0.88 * uOpacity;
          col *= (1.1 + 0.38 * dash);
        }
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `}),y=new Ge(h,v);y.name="echo_bearing_beams",y.frustumCulled=!1,e.add(y);let f=new Float32Array(qo*2*3),p=new Float32Array(qo*2*3),_=new et,M=new rt(f,3),b=new rt(p,3);M.setUsage(Lt),b.setUsage(Lt),_.setAttribute("position",M),_.setAttribute("color",b),_.setDrawRange(0,0);let A=new ma({vertexColors:!0,transparent:!0,opacity:0,depthTest:!0,depthWrite:!1,blending:Vt,toneMapped:!1}),R=new ys(_,A);R.name="echo_bearing_lines",R.frustumCulled=!1,e.add(R);let I=new Ot;I.name="echo_uncertainty_ellipsoid",I.visible=!1;let T=cM(7,12,44),g=new Ke({transparent:!0,depthTest:!0,depthWrite:!1,blending:Vt,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uConfidence:{value:0},uReduced:{value:0}},vertexShader:`
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform float uConfidence;
      uniform float uReduced;
      varying vec3 vPos;
      void main() {
        // Amber uncertainty cloud -> electric cyan locked triangulation fix.
        vec3 amber = vec3(1.0, 0.68, 0.22);
        vec3 cyan = vec3(0.26, 0.96, 1.0);
        vec3 col = mix(amber, cyan, uConfidence);
        float wave = uReduced > 0.5
          ? 0.85
          : (0.68 + 0.32 * sin(vPos.y * 9.0 - uTime * (2.6 + uConfidence * 3.0)));
        float alpha = wave * (0.65 + 0.35 * uConfidence) * uOpacity;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col * (1.2 + 0.45 * uConfidence) * alpha, alpha);
      }
    `}),x=new ys(T,g);x.name="echo_uncertainty_wire";let S=new lr(1,3),w=new Ke({transparent:!0,depthTest:!0,depthWrite:!1,blending:Vt,side:At,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uConfidence:{value:0},uReduced:{value:0}},vertexShader:`
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform float uConfidence;
      uniform float uReduced;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
        float fresnel = pow(1.0 - ndv, 2.2);
        float pulse = uReduced > 0.5 ? 0.85 : (0.72 + 0.28 * sin(uTime * 3.8));
        vec3 col = mix(vec3(1.0, 0.62, 0.18), vec3(0.22, 0.92, 1.0), uConfidence);
        float alpha = (0.09 + 0.52 * fresnel) * pulse * uOpacity;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col * alpha * 1.15, alpha);
      }
    `}),H=new Ge(S,w);H.name="echo_uncertainty_core",I.add(x,H),e.add(I);let O=Cd*12,k=new Float32Array(O*3),N=new Float32Array(O*3),$=new Float32Array(O*3),q=new et,L=new rt(k,3),j=new rt(N,3),F=new rt($,3);L.setUsage(Lt),j.setUsage(Lt),F.setUsage(Lt),q.setAttribute("position",L),q.setAttribute("color",j),q.setAttribute("aMeta",F),q.setDrawRange(0,0);let ce=new Ke({transparent:!0,depthTest:!0,depthWrite:!1,blending:Vt,side:At,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uReduced:{value:0}},vertexShader:`
      attribute vec3 color;
      attribute vec3 aMeta;
      varying vec3 vColor;
      varying vec3 vMeta;
      void main() {
        vColor = color;
        vMeta = aMeta;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform float uReduced;
      varying vec3 vColor;
      varying vec3 vMeta;

      void main() {
        float across = abs(vMeta.x);
        float dist = vMeta.y;
        float style = vMeta.z;

        float core = pow(clamp(1.0 - across, 0.0, 1.0), 2.1);
        float spine = smoothstep(0.28, 0.0, across);
        float flow = uReduced > 0.5 ? 0.0 : uTime * 110.0;

        float pattern = 1.0;
        vec3 col = vColor;

        if (style < 0.5) {
          // Dotted inferred trajectory: crisp broken dashes + subtle directional flow.
          float seg = fract((dist - flow * 0.55) / 48.0);
          pattern = smoothstep(0.10, 0.22, seg) * (1.0 - smoothstep(0.50, 0.62, seg));
          col *= 1.15;
        } else if (style < 1.5) {
          // Solid verified path: continuous luminous ribbon with travelling energy pulse.
          float pulse = 0.78 + 0.34 * sin((dist - flow) * 0.04);
          pattern = pulse;
          col = mix(col, vec3(0.86, 0.99, 1.0), spine * 0.55) * 1.28;
        } else {
          // Meridian finale recorded flight ribbon: braided gold-cyan temporal wake + timestamp nodes.
          float tick = exp(-pow((fract(dist / 85.0) - 0.5) * 16.0, 2.0));
          float braid = 0.72 + 0.28 * sin(dist * 0.09 - flow * 0.04 + vMeta.x * 5.0);
          col = mix(vec3(0.24, 0.94, 1.0), vec3(1.0, 0.78, 0.30), 0.35 + 0.65 * tick);
          pattern = braid + tick * 0.85;
          col *= 1.38;
        }

        float alpha = (core * 0.75 + spine * 0.45) * pattern * uOpacity;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `}),fe=new Ge(q,ce);fe.name="echo_ribbons",fe.frustumCulled=!1,e.add(fe);let Z=0,te=0,pe=!1,ae=new E,ye=new E(320,320,320),Re=0;function me(Pe,xe,he,Oe,ie,V,U,B,ne){let se=Pe*3,K=Pe*2;a[se]=xe,a[se+1]=he,a[se+2]=Oe,c[se]=ie,c[se+1]=V,c[se+2]=U,l[K]=B,l[K+1]=ne}function qe(Pe,xe,he,Oe,ie,V,U,B,ne,se){let K=Pe*3;k[K]=xe,k[K+1]=he,k[K+2]=Oe,N[K]=ie,N[K+1]=V,N[K+2]=U,$[K]=B,$[K+1]=ne,$[K+2]=se}function Be(Pe,xe,he,Oe,ie){if(!Array.isArray(Pe)||Pe.length<2)return ie;zi.setHex(Oe);let V=zi.r,U=zi.g,B=zi.b,ne=0;for(let se=0;se<Pe.length-1&&ie<Cd;se++){Os(Pe[se],hn),Os(Pe[se+1],dn),Co.subVectors(dn,hn);let K=Co.length();if(K<.001)continue;Co.divideScalar(K);let we=Math.abs(Co.y)<.92?c0:l0;Dt.crossVectors(Co,we).normalize().multiplyScalar(xe),Gt.crossVectors(Co,Dt).normalize().multiplyScalar(xe);let ve=ne,ge=ne+K;ne=ge;let Ce=ie*12;qe(Ce++,hn.x-Dt.x,hn.y-Dt.y,hn.z-Dt.z,V,U,B,-1,ve,he),qe(Ce++,hn.x+Dt.x,hn.y+Dt.y,hn.z+Dt.z,V,U,B,1,ve,he),qe(Ce++,dn.x+Dt.x,dn.y+Dt.y,dn.z+Dt.z,V,U,B,1,ge,he),qe(Ce++,hn.x-Dt.x,hn.y-Dt.y,hn.z-Dt.z,V,U,B,-1,ve,he),qe(Ce++,dn.x+Dt.x,dn.y+Dt.y,dn.z+Dt.z,V,U,B,1,ge,he),qe(Ce++,dn.x-Dt.x,dn.y-Dt.y,dn.z-Dt.z,V,U,B,-1,ge,he),qe(Ce++,hn.x-Gt.x,hn.y-Gt.y,hn.z-Gt.z,V,U,B,-1,ve,he),qe(Ce++,hn.x+Gt.x,hn.y+Gt.y,hn.z+Gt.z,V,U,B,1,ve,he),qe(Ce++,dn.x+Gt.x,dn.y+Gt.y,dn.z+Gt.z,V,U,B,1,ge,he),qe(Ce++,hn.x-Gt.x,hn.y-Gt.y,hn.z-Gt.z,V,U,B,-1,ve,he),qe(Ce++,dn.x+Gt.x,dn.y+Gt.y,dn.z+Gt.z,V,U,B,1,ge,he),qe(Ce++,dn.x-Gt.x,dn.y-Gt.y,dn.z-Gt.z,V,U,B,-1,ge,he),ie++}return ie}function at(Pe,xe=0,he=null,Oe=!1){let ie=he||null,V=!!(ie&&ie.finaleRibbon&&(Array.isArray(ie.finaleRibbon)?ie.finaleRibbon.length>=2:ie.finaleRibbon.visible!==!1&&Array.isArray(ie.finaleRibbon.points)&&ie.finaleRibbon.points.length>=2)),U=!!(ie&&(ie.active||ie.blend>.01||ie.echoBlend>.01||V)),B=ie?Number.isFinite(ie.blend)?ie.blend:Number.isFinite(ie.echoBlend)?ie.echoBlend:U?1:0:0,ne=Oe?13.5:8;if(xe>0?Z+=(B-Z)*(1-Math.exp(-ne*xe)):Z=B,Z<.002&&B<=0){Z=0,e.visible=!1,t.uEchoBlend.value=0;return}e.visible=!0,t.uEchoBlend.value=Z;let se=Oe?1:0,K=ie?.scanOrigin||ie?.shipPos||null;Os(K,t.uScanOrigin.value),t.uScanWidth.value=Number.isFinite(ie?.scanWidth)?ie.scanWidth:260,Number.isFinite(ie?.scanRadius)?te=ie.scanRadius:ie?.active?Oe?te=1800:Number.isFinite(ie?.scanPulse)&&ie.scanPulse>.001?te=40+ie.scanPulse*7160:(te=(te+(xe>0?xe*1650:0))%7200,te<40&&(te=40)):te=0,t.uScanRadius.value=te;let we=!!(ie?.active&&te>5);if(s.visible=we,we){s.position.copy(t.uScanOrigin.value),s.scale.setScalar(te);let be=Oe?.35:1-mt.smoothstep(te,4200,7200);r.uniforms.uTime.value=Pe,r.uniforms.uOpacity.value=Z*be*.62,r.uniforms.uReduced.value=se}let ve=Array.isArray(ie?.bearingRays)?ie.bearingRays:Array.isArray(ie?.bearings)?ie.bearings:null,ge=0,Ce=0;if(ve&&ve.length>0){let be=Math.min(qo,ve.length);for(let Ve=0;Ve<be;Ve++){let Ue=ve[Ve];if(!Ue||(Os(Ue.origin,gt),Os(Ue.dir||Ue.direction,br,0,0,-1),br.lengthSq()<1e-6))continue;br.normalize();let je=Number.isFinite(Ue.lengthM)?Ue.lengthM:Number.isFinite(Ue.length)?Ue.length:9500;hi.copy(gt).addScaledVector(br,je);let Y=Math.abs(br.y)<.92?c0:l0;Dt.crossVectors(br,Y).normalize(),Gt.crossVectors(br,Dt).normalize();let Te=Ve===0?4582911:Ve===1?16757575:7526143;typeof Ue.color=="number"?zi.setHex(Ue.color):typeof Ue.color=="string"?zi.set(Ue.color):zi.setHex(Te);let ee=zi.r,oe=zi.g,_e=zi.b,Me=Ce*3;f[Me]=gt.x,f[Me+1]=gt.y,f[Me+2]=gt.z,f[Me+3]=hi.x,f[Me+4]=hi.y,f[Me+5]=hi.z,p[Me]=ee*1.25,p[Me+1]=oe*1.25,p[Me+2]=_e*1.25,p[Me+3]=ee*.45,p[Me+4]=oe*.45,p[Me+5]=_e*.45,Ce+=2;let Xe=3.2,tt=10.5;for(let Ze=0;Ze<2;Ze++){let Ht=Ze===0?Dt:Gt,an=Ht.x*Xe,yn=Ht.y*Xe,Sn=Ht.z*Xe,en=Ht.x*tt,Rn=Ht.y*tt,En=Ht.z*tt;me(ge++,gt.x-an,gt.y-yn,gt.z-Sn,ee,oe,_e,-1,0),me(ge++,gt.x+an,gt.y+yn,gt.z+Sn,ee,oe,_e,1,0),me(ge++,hi.x+en,hi.y+Rn,hi.z+En,ee,oe,_e,1,je),me(ge++,gt.x-an,gt.y-yn,gt.z-Sn,ee,oe,_e,-1,0),me(ge++,hi.x+en,hi.y+Rn,hi.z+En,ee,oe,_e,1,je),me(ge++,hi.x-en,hi.y-Rn,hi.z-En,ee,oe,_e,-1,je)}let Et=16;for(let Ze=0;Ze<3;Ze++){let Ht=Ze===0?Dt:Ze===1?Gt:br,an=Ze===0?Gt:Ze===1?br:Dt,yn=Ht.x*Et,Sn=Ht.y*Et,en=Ht.z*Et,Rn=an.x*Et,En=an.y*Et,ei=an.z*Et;me(ge++,gt.x-yn-Rn,gt.y-Sn-En,gt.z-en-ei,ee,oe,_e,-1,-3),me(ge++,gt.x+yn-Rn,gt.y+Sn-En,gt.z+en-ei,ee,oe,_e,1,-3),me(ge++,gt.x+yn+Rn,gt.y+Sn+En,gt.z+en+ei,ee,oe,_e,1,-1),me(ge++,gt.x-yn-Rn,gt.y-Sn-En,gt.z-en-ei,ee,oe,_e,-1,-3),me(ge++,gt.x+yn+Rn,gt.y+Sn+En,gt.z+en+ei,ee,oe,_e,1,-1),me(ge++,gt.x-yn+Rn,gt.y-Sn+En,gt.z-en+ei,ee,oe,_e,-1,-1)}}}h.setDrawRange(0,ge),ge>0&&(u.needsUpdate=!0,d.needsUpdate=!0,m.needsUpdate=!0),v.uniforms.uTime.value=Pe,v.uniforms.uOpacity.value=Z,v.uniforms.uReduced.value=se,_.setDrawRange(0,Ce),Ce>0&&(M.needsUpdate=!0,b.needsUpdate=!0),A.opacity=Z*.92;let re=ie?.uncertaintyEllipsoid||ie?.uncertainty||ie?.fix||ie?.ellipsoid||null,Fe=!!(re&&(Array.isArray(re.radii)&&re.radii.some(be=>be>0)||Number.isFinite(re.semiMajorM)&&re.semiMajorM>0||Number.isFinite(re.radiusM)&&re.radiusM>0||Number.isFinite(re.radius)&&re.radius>0||re.semiMajorM===void 0&&re.radiusM===void 0&&re.radius===void 0&&!re.radii)),Le=!!(re&&re.visible!==!1&&Fe&&(re.center||re.pos||re.position));if(I.visible=Le,Le){if(Os(re.center||re.pos||re.position,Dd),Array.isArray(re.radii)&&re.radii.length===3)Oa.set(Math.max(8,re.radii[0]),Math.max(8,re.radii[1]),Math.max(8,re.radii[2]));else if(Number.isFinite(re.semiMajorM)&&Number.isFinite(re.semiMinorM)){let je=Math.max(12,re.semiMajorM),Y=Math.max(10,re.semiMinorM);Oa.set(Y,Y,je)}else{let je=Math.max(10,Number.isFinite(re.radiusM)?re.radiusM:Number.isFinite(re.radius)?re.radius:re.solved?26:360);Oa.set(je,je*.82,je)}let be=!!(re.solved||ie?.selectedState==="located"||ie?.selectedState==="recorded"||ie?.selectedState==="filed"),Ve=Number.isFinite(re.confidence)?mt.clamp(re.confidence,0,1):be?1:ie?.selectedState==="one_bearing"?.45:.12;if(!pe||xe<=0)pe=!0,ae.copy(Dd),ye.copy(Oa),Re=Ve;else{let je=1-Math.exp(-5.5*xe);ae.lerp(Dd,je),ye.lerp(Oa,je),Re+=(Ve-Re)*je}let Ue=Oe?1:1+Math.sin(Pe*3.1)*(.045*(1-Re*.6));I.position.copy(ae),I.scale.set(ye.x*Ue,ye.y*Ue,ye.z*Ue),Oe||(I.rotation.y=Pe*(.16+Re*.25),I.rotation.x=Math.sin(Pe*.23)*.14),g.uniforms.uTime.value=Pe,g.uniforms.uOpacity.value=Z,g.uniforms.uConfidence.value=Re,g.uniforms.uReduced.value=se,w.uniforms.uTime.value=Pe,w.uniforms.uOpacity.value=Z,w.uniforms.uConfidence.value=Re,w.uniforms.uReduced.value=se}else pe=!1;let ze=0;if(Array.isArray(ie?.ribbons))for(let be=0;be<ie.ribbons.length&&ze<Cd;be++){let Ve=ie.ribbons[be];if(!Ve||Ve.visible===!1||!Array.isArray(Ve.points))continue;let Ue=Ve.style==="finale"?2:Ve.style==="verified"||Ve.verified===!0?1:0,je=Number.isFinite(Ve.width)?Ve.width:Ue>1.5?6.2:Ue>.5?4.4:3.4,Y=typeof Ve.color=="number"?Ve.color:Ue>1.5?6484735:Ue>.5?4582911:16757575;ze=Be(Ve.points,je,Ue,Y,ze)}if(V){let be=ie.finaleRibbon,Ve=Array.isArray(be)?be:be.points,Ue=!Array.isArray(be)&&Number.isFinite(be.width)?be.width:6.4;ze=Be(Ve,Ue,2,6484735,ze)}q.setDrawRange(0,ze*12),ze>0&&(L.needsUpdate=!0,j.needsUpdate=!0,F.needsUpdate=!0),ce.uniforms.uTime.value=Pe,ce.uniforms.uOpacity.value=Z,ce.uniforms.uReduced.value=se}function z(){return t}function vt(){i&&i.remove(e),n.dispose(),r.dispose(),h.dispose(),v.dispose(),_.dispose(),A.dispose(),T.dispose(),g.dispose(),S.dispose(),w.dispose(),q.dispose(),ce.dispose()}return{group:e,drawCalls:6,update:at,getScanUniforms:z,dispose:vt}}var Ca=Pn["rim-pad"],Da=Pn["shadow-basin"],lM=[{name:"px",n:[1,0,0],u:[0,0,-1],v:[0,1,0]},{name:"nx",n:[-1,0,0],u:[0,0,1],v:[0,1,0]},{name:"py",n:[0,1,0],u:[1,0,0],v:[0,0,-1]},{name:"ny",n:[0,-1,0],u:[1,0,0],v:[0,0,1]},{name:"pz",n:[0,0,1],u:[1,0,0],v:[0,1,0]},{name:"nz",n:[0,0,-1],u:[-1,0,0],v:[0,1,0]}],di=new E,Bd=new E,h0=new E,Zr=new E,Vs=new E,d0=new E,Xd=new E,f0=new E,wl=new ke,Va=new qt,p0=new E(0,1,0),m0=new E(1,0,0);function Yd(i,e,t,n){let r=Math.tan(e*(Math.PI*.25)),s=Math.tan(t*(Math.PI*.25));return n.set(i.n[0]+r*i.u[0]+s*i.v[0],i.n[1]+r*i.u[1]+s*i.v[1],i.n[2]+r*i.u[2]+s*i.v[2]).normalize()}function qa(i,e,t,n,r,s,o){let a=(e+t)*.5,c=(n+r)*.5,l=Yd(i,a,c,new E),h=Yd(i,e,n,new E),u=Math.acos(Math.max(-1,Math.min(1,l.dot(h)))),d=Math.acos(Math.max(-1,Math.min(1,l.dot(Ca.unitDir)))),m=Math.acos(Math.max(-1,Math.min(1,l.dot(Da.unitDir)))),v=!1;s===0?v=d<u+.24||m<u+.28:s===1?v=d<u+.14||m<u+.2:s===2&&(v=d<u+.08||m<u+.13),v?(qa(i,e,a,n,c,s+1,o),qa(i,a,t,n,c,s+1,o),qa(i,e,a,c,r,s+1,o),qa(i,a,t,c,r,s+1,o)):o.push({u0:e,u1:t,v0:n,v1:r,depth:s})}function uM(i){let e=[];qa(i,-1,1,-1,1,0,e);let t=[],n=[],r=[],s=[],o=14,a=[26,20,18,22];for(let l=0;l<e.length;l++){let h=e[l],u=a[h.depth]||18,d=u+1,m=t.length/3,v=new Float32Array(d*d*3);for(let b=0;b<=u;b++){let A=b/u,R=h.v0+(h.v1-h.v0)*A;for(let I=0;I<=u;I++){let T=I/u,g=h.u0+(h.u1-h.u0)*T;Yd(i,g,R,di);let x=fr(di),S=(b*d+I)*3;v[S]=di.x,v[S+1]=di.y,v[S+2]=di.z,t.push(di.x*x.radiusM,di.y*x.radiusM,di.z*x.radiusM),n.push(x.normal.x,x.normal.y,x.normal.z);let w=x.biome==="rim-pad"?1:x.biome==="shadow-basin"?2:0,H=x.padId?1:0;r.push(x.heightM,x.slopeDeg,w,H)}}for(let b=0;b<u;b++)for(let A=0;A<u;A++){let R=m+b*d+A,I=R+1,T=R+d,g=T+1;s.push(R,I,g,R,g,T)}let y=b=>{let A=t.length/3;for(let R=0;R<b.length;R++){let I=b[R],T=m+I,g=I*3,x=T*3,S=T*4;t.push(t[x]-v[g]*o,t[x+1]-v[g+1]*o,t[x+2]-v[g+2]*o),n.push(n[x],n[x+1],n[x+2]),r.push(r[S]-o,r[S+1],r[S+2],r[S+3])}for(let R=0;R<b.length-1;R++){let I=m+b[R],T=m+b[R+1],g=A+R,x=A+R+1;s.push(I,g,x,I,x,T)}},f=[],p=[],_=[],M=[];for(let b=0;b<=u;b++)f.push(b),p.push(u*d+(u-b)),M.push(b*d+u),_.push((u-b)*d);y(f),y(M),y(p),y(_)}let c=new et;return c.setIndex(s),c.setAttribute("position",new He(t,3)),c.setAttribute("normal",new He(n,3)),c.setAttribute("aMeta",new He(r,4)),c.computeBoundingSphere(),c}function hM(){return new Ke({uniforms:{uTime:{value:0},uSunDir:{value:new E(-.85,.48,-.72).normalize()},uSunColor:{value:new ke(16761258)},uBounceColor:{value:new ke(12075064)},uZenithColor:{value:new ke(5390438)},uEclipse:{value:0},uSafeSlopeDeg:{value:As},uEchoBlend:{value:0},uScanOrigin:{value:new E},uScanRadius:{value:0},uScanWidth:{value:240},uHeadlightPos:{value:new E},uHeadlightDir:{value:new E(0,0,-1)},uHeadlightIntensity:{value:0}},vertexShader:`
      attribute vec4 aMeta;
      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec4 vMeta;

      void main() {
        vLocalPos = position;
        vLocalNormal = normalize(normal);
        vMeta = aMeta;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uBounceColor;
      uniform vec3 uZenithColor;
      uniform float uEclipse;
      uniform float uSafeSlopeDeg;
      uniform float uEchoBlend;
      uniform vec3 uScanOrigin;
      uniform float uScanRadius;
      uniform float uScanWidth;
      uniform vec3 uHeadlightPos;
      uniform vec3 uHeadlightDir;
      uniform float uHeadlightIntensity;

      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec4 vMeta;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float triplanarRegolith(vec3 p, vec3 n, float scale) {
        vec3 w = pow(abs(n), vec3(4.0));
        w /= max(w.x + w.y + w.z, 1e-4);
        float nx = vnoise(p.yz * scale);
        float ny = vnoise(p.xz * scale);
        float nz = vnoise(p.xy * scale);
        return nx * w.x + ny * w.y + nz * w.z;
      }

      void main() {
        vec3 n = normalize(vWorldNormal);
        vec3 ln = normalize(vLocalNormal);
        float heightM = vMeta.x;
        float slopeDeg = vMeta.y;
        float biomeId = vMeta.z;

        // Multi-scale triplanar procedural regolith (zero UV seams across cube-sphere faces).
        vec3 wTri = pow(max(abs(ln), vec3(1e-4)), vec3(4.0));
        wTri /= max(wTri.x + wTri.y + wTri.z, 1e-4);
        float macro = vnoise(vLocalPos.yz * 0.012) * wTri.x + vnoise(vLocalPos.xz * 0.012) * wTri.y + vnoise(vLocalPos.xy * 0.012) * wTri.z;
        float meso  = vnoise(vLocalPos.yz * 0.068) * wTri.x + vnoise(vLocalPos.xz * 0.068) * wTri.y + vnoise(vLocalPos.xy * 0.068) * wTri.z;
        float micro = vnoise(vLocalPos.yz * 0.340) * wTri.x + vnoise(vLocalPos.xz * 0.340) * wTri.y + vnoise(vLocalPos.xy * 0.340) * wTri.z;
        float grit = macro * 0.48 + meso * 0.34 + micro * 0.18;

        // Stratified basalt & iron-dust albedo tuned to Umbra Expanse.
        float strata = 0.5 + 0.5 * sin(heightM * 0.28 + macro * 4.2);
        vec3 basaltDark = vec3(0.11, 0.095, 0.115);
        vec3 dustMid    = vec3(0.36, 0.25, 0.24);
        vec3 crestPale  = vec3(0.56, 0.44, 0.40);

        float slopeRock = smoothstep(10.0, 32.0, slopeDeg);
        float highTint = smoothstep(-75.0, 58.0, heightM);
        vec3 albedo = mix(basaltDark, dustMid, 0.35 + 0.55 * highTint);
        albedo = mix(albedo, crestPale, strata * 0.26 * (1.0 - slopeRock));
        albedo = mix(albedo, basaltDark * 1.15, slopeRock * 0.55);
        albedo *= (0.72 + 0.54 * grit);

        // Biome nuance: sintered ceramic mesa on Rim Observatory vs deep slate in Shadow Basin.
        float rimMask = smoothstep(0.5, 1.0, biomeId) * (1.0 - smoothstep(1.2, 1.8, biomeId));
        float basinMask = smoothstep(1.5, 2.0, biomeId);
        albedo = mix(albedo, vec3(0.42, 0.39, 0.38) * (0.82 + 0.28 * micro), rimMask * 0.55);
        albedo = mix(albedo, vec3(0.08, 0.09, 0.13) * (0.78 + 0.36 * grit), basinMask * 0.65);

        // Harsh airless lunar terminator lighting + Umbra crimson planetshine bounce (D3D11 NaN-safe).
        vec3 radUp = normalize(vWorldPos - vec3(${_t.x.toFixed(1)}, ${_t.y.toFixed(1)}, ${_t.z.toFixed(1)}));
        vec3 sunDir = normalize(mix(uSunDir, normalize(vec3(-0.93, 0.18, -0.22)), 0.72));
        float horizonVis = smoothstep(-0.14, 0.16, dot(radUp, sunDir));
        // Shadow Basin canyon lies deeply shaded below the receiver horizon.
        float canyonShadow = 1.0 - basinMask * 0.86;
        float ndl = max(0.0, dot(n, sunDir)) * horizonVis * canyonShadow * (1.0 - 0.9 * uEclipse);

        // Oren-Nayar-like powdery regolith falloff (safe against pow(0, y) NaN on ANGLE/D3D11).
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float ndv = clamp(dot(n, viewDir), 0.0, 1.0);
        float powder = ndl > 1e-4 ? pow(ndl, 0.72) * (0.88 + 0.28 * (1.0 - ndv)) : 0.0;

        // Warm crimson-rust Umbra planetshine illuminating Nacre's right-facing hemisphere.
        vec3 planetDir = normalize(vec3(0.84, -0.24, 0.48));
        float planetBounce = smoothstep(-0.28, 0.88, dot(n, planetDir)) * (1.0 - 0.55 * basinMask);
        vec3 hemi = uBounceColor * (0.045 + 0.18 * planetBounce)
                  + uZenithColor * (0.045 + 0.055 * clamp(dot(n, radUp) * 0.5 + 0.5, 0.0, 1.0));
        vec3 lit = albedo * (uSunColor * powder * 2.45 + hemi);

        // Crisp lunar limb scatter & crater ridge grazing highlight.
        float fres = pow(max(1.0 - ndv, 1e-4), 3.2);
        lit += mix(uBounceColor * 0.22, uSunColor * 0.42, horizonVis) * fres * (0.18 + 0.82 * horizonVis);

        // Live Arclight 07 forward searchlight illumination on dark canyon floor & crater walls!
        if (uHeadlightIntensity > 0.01) {
          vec3 toFrag = vWorldPos - uHeadlightPos;
          float dist = length(toFrag);
          vec3 dirToFrag = toFrag / max(dist, 1e-4);
          float spotCos = dot(dirToFrag, normalize(uHeadlightDir));
          float cone = smoothstep(0.90, 0.985, spotCos);
          float atten = 1.0 / (1.0 + dist * dist * 0.00018);
          float spotNdl = max(0.0, dot(n, -dirToFrag));
          lit += albedo * vec3(0.86, 0.96, 1.0) * cone * atten * (0.28 + 0.92 * spotNdl) * uHeadlightIntensity * 3.8;
        }

        // --- Integrated Echo Topographic Elevation Contour & Safe-Slope Heatmap ---
        if (uEchoBlend > 0.005) {
          float dh = max(fwidth(heightM), 0.18);
          // Minor 10 m contours & bold 50 m major contours (anti-aliased via screen derivatives).
          float c10 = abs(fract(heightM / 10.0 + 0.5) - 0.5) * 10.0;
          float line10 = 1.0 - smoothstep(dh * 0.55, dh * 1.45, c10);
          float c50 = abs(fract(heightM / 50.0 + 0.5) - 0.5) * 50.0;
          float line50 = 1.0 - smoothstep(dh * 0.9, dh * 2.1, c50);

          // Safe-slope heatmap: <= 14 deg navigable cyan vs > 14 deg hazard amber.
          float unsafe = smoothstep(uSafeSlopeDeg - 1.2, uSafeSlopeDeg + 1.8, slopeDeg);
          vec3 safeCol = vec3(0.22, 0.92, 1.0);
          vec3 hazardCol = vec3(1.0, 0.60, 0.14);
          vec3 topoCol = mix(safeCol, hazardCol, unsafe);

          // Fine hatch marks on steep unsafe terrain for colorblind-safe slope readability.
          float hatch = smoothstep(0.65, 0.9, sin((vLocalPos.x + vLocalPos.z) * 0.45 + vLocalPos.y * 0.45));
          float slopeFill = mix(0.06, 0.10 + 0.07 * hatch, unsafe);
          float padPulse = vMeta.w * (0.14 + 0.07 * sin(uTime * 3.4));

          float contourEnergy = line10 * 0.38 + line50 * 0.85;
          vec3 echoLayer = topoCol * (slopeFill + contourEnergy + padPulse);
          // Slightly dim physical regolith under Echo mode so cyber contours read crisply in Shadow Basin.
          lit = mix(lit, lit * 0.62 + echoLayer, uEchoBlend);
        }

        // Razor-thin expanding world-space Echo lidar scan ring sweeping directly over Nacre geometry.
        if (uScanRadius > 5.0 && uEchoBlend > 0.01) {
          float dScan = abs(length(vWorldPos - uScanOrigin) - uScanRadius);
          float ringW = max(uScanWidth * 0.045, 5.0);
          float wave = exp(-pow(dScan / ringW, 2.0));
          lit += vec3(0.28, 0.96, 1.0) * wave * uEchoBlend * 0.92;
        }

        // Calibrate through ACES Filmic + sRGB output color space cleanly.
        gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})}function Fl(i){let e=i.clone().normalize(),t=Math.abs(e.y)<.9?p0:m0,n=new E().crossVectors(t,e).normalize(),r=new E().crossVectors(e,n).normalize();return{up:e,right:n,fwd:r}}function dM(){let i=[],e=[],t=[],n=[],r=[],s=[];function o(M,b,A,R,I,T=1){wl.setHex(I).multiplyScalar(T);let g=M.length/3;for(let x=0;x<R.length;x++){let S=R[x];M.push(S[0],S[1],S[2]),b.push(wl.r,wl.g,wl.b),x>1&&A.push(g,g+x-1,g+x)}}function a(M,b,A,R,I,T,g,x,S,w=!1,H=1){let O=T*.5,k=g*.5,N=x*.5,$=(ae,ye,Re)=>[M.x+b.right.x*ae+b.up.x*ye+b.fwd.x*Re,M.y+b.right.y*ae+b.up.y*ye+b.fwd.y*Re,M.z+b.right.z*ae+b.up.z*ye+b.fwd.z*Re],q=A-O,L=A+O,j=R-k,F=R+k,ce=I-N,fe=I+N,Z=w?n:i,te=w?r:e,pe=w?s:t;o(Z,te,pe,[$(q,F,fe),$(L,F,fe),$(L,F,ce),$(q,F,ce)],S,H),o(Z,te,pe,[$(q,j,ce),$(L,j,ce),$(L,j,fe),$(q,j,fe)],S,H*.65),o(Z,te,pe,[$(q,j,fe),$(L,j,fe),$(L,F,fe),$(q,F,fe)],S,H*.88),o(Z,te,pe,[$(L,j,ce),$(q,j,ce),$(q,F,ce),$(L,F,ce)],S,H*.78),o(Z,te,pe,[$(L,j,fe),$(L,j,ce),$(L,F,ce),$(L,F,fe)],S,H*.84),o(Z,te,pe,[$(q,j,ce),$(q,j,fe),$(q,F,fe),$(q,F,ce)],S,H*.76)}function c(M,b,A,R,I,T,g,x=!1,S=1){let w=x?n:i,H=x?r:e,O=x?s:t,k=(N,$)=>{let q=Math.cos(N)*$,L=Math.sin(N)*$;return[M.x+b.right.x*q+b.up.x*A+b.fwd.x*L,M.y+b.right.y*q+b.up.y*A+b.fwd.y*L,M.z+b.right.z*q+b.up.z*A+b.fwd.z*L]};for(let N=0;N<T;N++){let $=N/T*Math.PI*2,q=(N+1)/T*Math.PI*2;o(w,H,O,[k($,R),k($,I),k(q,I),k(q,R)],g,S)}}let l=Fl(Ca.unitDir),h=Ca.localPos;c(h,l,.35,24,46,24,6450294,!1,1),c(h,l,.32,2,20.5,24,4410712,!1,1),c(h,l,.42,20.5,23.8,24,16747544,!1,1),c(h,l,.5,44.2,46.2,24,4582911,!0,1.32),c(h,l,.5,11.2,12.6,16,16758331,!0,1.28);for(let M=0;M<8;M++){let b=M/8*Math.PI*2,A=Math.cos(b)*48.5,R=Math.sin(b)*48.5;a(h,l,A,2.4,R,2.2,5.2,2.2,5793395,!1),a(h,l,A,5.4,R,1.8,1.2,1.8,M%2===0?4582911:16758331,!0,1.55)}a(h,l,62,5,-14,24,10,18,15263449,!1),a(h,l,62,11.5,-14,15,4.5,13,13948104,!1),a(h,l,62,7.2,-4.5,12,2.2,1.2,4582911,!0,1.35),a(h,l,62,2,-23.5,16,4.2,2.4,16747544,!1),a(h,l,75,18,-18,2.6,36,2.6,7833234,!1),a(h,l,75,37,-18,3,2.4,3,4582911,!0,1.65);let u=Fl(Da.unitDir),d=Da.localPos;c(d,u,.55,36,38.2,20,16751144,!0,1.3);for(let M=0;M<6;M++){let b=M/6*Math.PI*2,A=Math.cos(b)*41,R=Math.sin(b)*41;a(d,u,A,1.8,R,1.8,3.8,1.8,2502715,!1),a(d,u,A,4.1,R,1.5,1.1,1.5,16751144,!0,1.48)}a(d,u,-48,8,22,4.2,16,4.2,4872294,!1),a(d,u,-48,17.5,22,2.8,3.6,2.8,4582911,!0,1.55);let m=new et;m.setIndex(t),m.setAttribute("position",new He(i,3)),m.setAttribute("color",new He(e,3)),m.computeVertexNormals(),m.computeBoundingSphere();let v=new bs({vertexColors:!0,roughness:.52,metalness:.44,envMapIntensity:.85}),y=new Ge(m,v);y.name="nacre_surface_structures";let f=new et;f.setIndex(s),f.setAttribute("position",new He(n,3)),f.setAttribute("color",new He(r,3)),f.computeBoundingSphere();let p=new Ke({toneMapped:!1,side:At,uniforms:{uTime:{value:0}},vertexShader:`
      attribute vec3 color;
      varying vec3 vColor;
      varying vec3 vPos;
      void main() {
        vColor = color;
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      varying vec3 vColor;
      varying vec3 vPos;
      void main() {
        float pulse = 0.78 + 0.34 * sin(uTime * 3.1 + (vPos.x + vPos.z) * 0.08);
        gl_FragColor = vec4(vColor * pulse, 1.0);
      }
    `}),_=new Ge(f,p);return _.name="nacre_surface_beacons",{structMesh:y,glowMesh:_}}function fM(){let i=new lr(1,1),e=i.getAttribute("position"),t=[],n=918273,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296);for(let u=0;u<e.count;u++){let d=e.getX(u),m=e.getY(u),v=e.getZ(u),y=.78+.36*Math.abs(Math.sin(d*7.1+m*5.3+v*9.7));e.setXYZ(u,d*y*1.15,m*y*.72,v*y);let f=.24+.16*y;t.push(f*1.1,f*.85,f*.82)}i.setAttribute("color",new He(t,3)),i.computeVertexNormals();let s=new bs({vertexColors:!0,roughness:.88,metalness:.08,envMapIntensity:.55}),o=84,a=new oi(i,s,o);a.name="nacre_boulders";let c=Fl(Ca.unitDir),l=Fl(Da.unitDir),h=new E;for(let u=0;u<o;u++){let d=u<42,m=d?Ca:Da,v=d?c:l,y=r()*Math.PI*2,f=m.padRadiusM+18+r()*240,p=Math.cos(y)*f,_=Math.sin(y)*f;h.copy(m.localPos).addScaledVector(v.right,p).addScaledVector(v.fwd,_).normalize();let M=fr(h),b=1.4+Math.pow(r(),2)*5.8;Va.position.copy(h).multiplyScalar(M.radiusM-b*.44),Va.rotation.set(r()*6.28,r()*6.28,r()*6.28),Va.scale.set(b*(.85+r()*.4),b*(.7+r()*.35),b*(.85+r()*.4)),Va.updateMatrix(),a.setMatrixAt(u,Va.matrix)}return a.instanceMatrix.needsUpdate=!0,a.computeBoundingSphere(),a}function pM(){let e=new Float32Array(1152),t=new Float32Array(384*2),n=new Float32Array(384),r=new Float32Array(384),s=new et,o=new rt(e,3),a=new rt(t,2),c=new rt(n,1),l=new rt(r,1);o.setUsage(Lt),c.setUsage(Lt),l.setUsage(Lt);let h=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];for(let b=0;b<64;b++)for(let A=0;A<6;A++){let R=(b*6+A)*2;t[R]=h[A][0],t[R+1]=h[A][1]}s.setAttribute("position",o),s.setAttribute("uv",a),s.setAttribute("aAlpha",c),s.setAttribute("aSize",l);let u=new Ke({transparent:!0,depthTest:!0,depthWrite:!1,side:At,uniforms:{uColor:{value:new ke(10123116)}},vertexShader:`
      attribute float aAlpha;
      attribute float aSize;
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        vUv = uv;
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        mv.xy += uv * aSize;
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform vec3 uColor;
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        float r2 = dot(vUv, vUv);
        if (r2 > 1.0 || vAlpha < 0.005) discard;
        float puff = exp(-r2 * 3.4) * (1.0 - r2);
        float a = puff * vAlpha;
        gl_FragColor = vec4(uColor, a);
      }
    `}),d=new Ge(s,u);d.name="nacre_thruster_dust",d.frustumCulled=!1,d.visible=!1;let m=Array.from({length:64},()=>({age:0,life:0,px:0,py:0,pz:0,vx:0,vy:0,vz:0,size0:2,size1:11})),v=0,y=0,f=44123,p=()=>(f=Math.imul(f,1664525)+1013904223>>>0,f/4294967296);function _(b,A,R,I,T){if(A&&b>0&&T>.04){let S=Math.abs(I.y)<.9?p0:m0;for(Zr.crossVectors(S,I).normalize(),Vs.crossVectors(I,Zr).normalize(),y+=b*(18+34*T);y>=1;){y-=1;let w=m[v];v=(v+1)%64;let H=p()*Math.PI*2,O=Math.cos(H),k=Math.sin(H),N=(9+p()*14)*(.55+T),$=1.8+p()*3.2;w.age=0,w.life=.75+p()*.7,w.px=R.x+(Zr.x*O+Vs.x*k)*(2.5+p()*3.5)+I.x*.6,w.py=R.y+(Zr.y*O+Vs.y*k)*(2.5+p()*3.5)+I.y*.6,w.pz=R.z+(Zr.z*O+Vs.z*k)*(2.5+p()*3.5)+I.z*.6,w.vx=(Zr.x*O+Vs.x*k)*N+I.x*$,w.vy=(Zr.y*O+Vs.y*k)*N+I.y*$,w.vz=(Zr.z*O+Vs.z*k)*N+I.z*$,w.size0=2+p()*1.5,w.size1=9.5+p()*7.5}}let g=0,x=b>0?b:0;for(let S=0;S<64;S++){let w=m[S];if(w.life<=0){for(let $=0;$<6;$++)n[S*6+$]=0;continue}if(w.age+=x,w.age>=w.life){w.life=0;for(let $=0;$<6;$++)n[S*6+$]=0;continue}g++,w.px+=w.vx*x,w.py+=w.vy*x,w.pz+=w.vz*x;let H=Math.exp(-1.4*x);w.vx*=H,w.vy*=H,w.vz*=H;let O=w.age/w.life,k=Math.sin(O*Math.PI)*(1-O)*.44,N=w.size0+(w.size1-w.size0)*O;for(let $=0;$<6;$++){let q=S*6+$,L=q*3;e[L]=w.px,e[L+1]=w.py,e[L+2]=w.pz,n[q]=k,r[q]=N}}d.visible=g>0,g>0&&(o.needsUpdate=!0,c.needsUpdate=!0,l.needsUpdate=!0)}function M(){s.dispose(),u.dispose()}return{mesh:d,update:_,dispose:M}}function g0(i){let e=new Ot;e.name="Nacre World";let t=new Ot;t.name="Nacre Body Frame",t.position.copy(_t),e.add(t);let n=hM(),r=lM.map(f=>{let p=uM(f),_=new Ge(p,n);return _.name=`nacre_face_${f.name}`,_.frustumCulled=!0,t.add(_),_}),{structMesh:s,glowMesh:o}=dM();t.add(s,o);let a=fM();t.add(a);let c=pM();e.add(c.mesh),i&&i.add(e);let l=0;function h(f){e.visible=!!f}function u(f){f&&(f.keyDir?n.uniforms.uSunDir.value.copy(f.keyDir).normalize():f.sunDir&&n.uniforms.uSunDir.value.copy(f.sunDir).normalize(),f.keyColor&&n.uniforms.uSunColor.value.copy(f.keyColor),f.planetBounceColor&&n.uniforms.uBounceColor.value.copy(f.planetBounceColor),Number.isFinite(f.eclipse)&&(n.uniforms.uEclipse.value=f.eclipse))}function d(f){f&&(f.uScanOrigin?.value?n.uniforms.uScanOrigin.value.copy(f.uScanOrigin.value):f.origin&&n.uniforms.uScanOrigin.value.copy(f.origin),Number.isFinite(f.uScanRadius?.value)?n.uniforms.uScanRadius.value=f.uScanRadius.value:Number.isFinite(f.radius)&&(n.uniforms.uScanRadius.value=f.radius),Number.isFinite(f.uScanWidth?.value)?n.uniforms.uScanWidth.value=f.uScanWidth.value:Number.isFinite(f.width)&&(n.uniforms.uScanWidth.value=f.width))}function m(f,p=0,_=new E){let M=Pn[f];return M?ln(M.localPos,p,_):_.copy(_t)}function v(f,p=0,_=null,M=null,b=!1){if(_&&_.sector!==void 0&&(e.visible=_.sector===ci||_.sector===Kp),!e.visible)return;t.rotation.y=f*Jt;let A=typeof b=="number"?mt.clamp(b,0,1):b?1:0;if(p>0?l+=(A-l)*(1-Math.exp(-7.5*p)):l=A,n.uniforms.uTime.value=f,n.uniforms.uEchoBlend.value=l,o.material.uniforms.uTime.value=f,_&&_.pos&&_.q){let T=Number.isFinite(_.headlight)?_.headlight:M?.headlight||0;n.uniforms.uHeadlightIntensity.value=T,T>.01&&(n.uniforms.uHeadlightPos.value.copy(_.pos),f0.set(0,-.052,-1).normalize().applyQuaternion(_.q),n.uniforms.uHeadlightDir.value.copy(f0))}else n.uniforms.uHeadlightIntensity.value=0;let R=!1,I=0;if(_&&_.pos&&_.pos.distanceTo(_t)<Mt+260){pr(_.pos,f,Bd);let g=Bd.length()||1;di.copy(Bd).divideScalar(g);let x=Number.isFinite(M?.aglM)?M.aglM:g-(Mt+Is(di.x,di.y,di.z));if(x<40&&x>-6){let S=g-Math.max(0,x);if(d0.copy(di).multiplyScalar(S),ln(d0,f,Xd),h0.subVectors(Xd,_t).normalize(),Number.isFinite(M?.dustIntensity))I=mt.clamp(M.dustIntensity,0,1);else{let w=_.rcs?Math.min(1,Math.abs(_.rcs.strafeY||0)+Math.abs(_.rcs.strafeX||0)+(_.rcs.brake||0)):0;I=Math.max(Math.abs(_.throttle||0),_.boost||0,w*.75,.25)*mt.clamp(1-x/40,0,1)}R=I>.04}}c.update(p,R,Xd,h0,I)}function y(){i&&i.remove(e);for(let f=0;f<r.length;f++)r[f].geometry.dispose();n.dispose(),s.geometry.dispose(),s.material.dispose(),o.geometry.dispose(),o.material.dispose(),a.geometry.dispose(),a.material.dispose(),c.dispose()}return{group:e,bodyGroup:t,terrainMaterial:n,drawCalls:10,setVisible:h,setLighting:u,setScanWave:d,getAnchorWorldPos:m,update:v,dispose:y}}function v0(i){let e=ur(8821),t=720,n=new Float32Array(t*3),r=new Float32Array(t*2);for(let I=0;I<t;I++)n[I*3]=e()-.5,n[I*3+1]=e()-.5,n[I*3+2]=e()-.5,r[I*2]=e(),r[I*2+1]=e();let s=new et;s.setAttribute("position",new rt(n,3)),s.setAttribute("aSeed",new rt(r,2));let o={uColor:{value:new ke(8966143)},uTime:{value:0},uAlpha:{value:.45},uBox:{value:180},uScale:{value:1}},a=new Ke({uniforms:o,transparent:!0,depthWrite:!1,blending:Vt,vertexShader:`
      attribute vec2 aSeed;
      uniform float uTime, uBox, uScale;
      varying float vFade;
      void main() {
        vec3 drift = vec3(sin(uTime * 0.17 + aSeed.x * 6.28), cos(uTime * 0.13 + aSeed.y * 6.28), sin(uTime * 0.11 + aSeed.x * 11.0)) * 0.008;
        vec3 wrapped = fract(position + drift - cameraPosition / uBox + 0.5) - 0.5;
        vec3 worldP = cameraPosition + wrapped * uBox;
        vec4 mv = viewMatrix * vec4(worldP, 1.0);
        float dist = length(mv.xyz);
        vFade = smoothstep(5.0, 26.0, dist) * (1.0 - smoothstep(58.0, 92.0, dist)) * (0.35 + 0.65 * aSeed.x);
        gl_PointSize = clamp((1.5 + aSeed.y * 2.4) * uScale * (38.0 / max(8.0, dist)), 1.2, 6.5);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform vec3 uColor;
      uniform float uAlpha;
      varying float vFade;
      void main() {
        vec2 st = gl_PointCoord - 0.5;
        float r2 = dot(st, st);
        if (r2 > 0.25) discard;
        float glow = exp(-r2 * 18.0);
        gl_FragColor = vec4(uColor, glow * vFade * uAlpha);
      }
    `}),c=new xo(s,a);c.frustumCulled=!1,c.renderOrder=2,i.add(c);let l=ur(4409),h=260,u=new Xc(1,0),d=new Ke({transparent:!0,depthWrite:!1,blending:Or,uniforms:{uSun:{value:new E(.61,.21,-1).normalize()},uCamPos:{value:new E}},vertexShader:`
      varying vec3 vNormalW, vWorldPos;
      varying float vDist;
      void main() {
        vec4 wp = instanceMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(instanceMatrix) * normal);
        vec4 mv = viewMatrix * wp;
        vDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform vec3 uSun, uCamPos;
      varying vec3 vNormalW, vWorldPos;
      varying float vDist;
      void main() {
        vec3 n = normalize(vNormalW);
        vec3 v = normalize(uCamPos - vWorldPos);
        float diff = max(0.0, dot(n, uSun));
        float rim = pow(1.0 - max(0.0, dot(n, v)), 2.8);
        float spec = pow(max(0.0, dot(reflect(-uSun, n), v)), 24.0);
        vec3 iceBase = mix(vec3(0.16, 0.23, 0.34), vec3(0.95, 0.85, 0.72), diff);
        vec3 col = iceBase + vec3(1.0, 0.78, 0.45) * (rim * 0.75 + spec * 1.15);
        float alpha = (1.0 - smoothstep(7000.0, 15000.0, vDist)) * 0.86;
        gl_FragColor = vec4(col, alpha);
      }
    `}),m=new oi(u,d,h);m.frustumCulled=!1,m.visible=!1;let v=[],y=new qt;for(let I=0;I<h;I++){let T=I%3,g=T===0?[-6400,-920,-10200]:T===1?[-7e3,1400,-23800]:[900,-260,-4200],x=T===2?3200:2600,S=g[0]+(l()-.5)*x*2,w=g[1]+(l()-.5)*720,H=g[2]+(l()-.5)*x*2,O=2.5+l()**2*16,k=O*(.45+l()*.75),N=O*(.55+l()*.65);v.push({px:S,py:w,pz:H,sx:O,sy:k,sz:N,rx:l()*6.28,ry:l()*6.28,rz:l()*6.28,spin:(l()-.5)*.35})}i.add(m);let f=new xs(36,12,340,28,1,!0);f.rotateX(Math.PI/2);let p={uTime:{value:0},uWarp:{value:0}},_=new Ke({uniforms:p,transparent:!0,depthWrite:!1,side:_n,blending:Vt,vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime, uWarp;
      varying vec2 vUv;
      void main() {
        float streak1 = pow(0.5 + 0.5 * sin(vUv.x * 132.0 + sin(vUv.y * 8.0 - uTime * 14.0)), 6.0);
        float streak2 = pow(0.5 + 0.5 * sin(vUv.x * 240.0 - vUv.y * 18.0 + uTime * 22.0), 8.0);
        float envelope = sin(vUv.y * 3.14159);
        vec3 cyan = vec3(0.18, 0.76, 1.0);
        vec3 gold = vec3(1.0, 0.84, 0.56);
        vec3 col = mix(cyan, gold, pow(uWarp, 1.6) * 0.55 + streak2 * 0.35);
        float alpha = (0.12 + 0.62 * streak1 + 0.45 * streak2) * envelope * uWarp * 0.85;
        gl_FragColor = vec4(col, alpha);
      }
    `}),M=new Ge(f,_);M.visible=!1,M.frustumCulled=!1,i.add(M);let b=[new ke(8966143),new ke(16765590),new ke(15900573)];function A(I,T,g,x=!1){o.uTime.value=I,o.uColor.value.copy(b[T.sector]||b[0]),o.uAlpha.value=T.warp>.05?.12:T.speed>5?.52:.3,o.uScale.value=Math.min(1.6,(globalThis.innerHeight||768)/768);let S=T.sector===1;if(m.visible=S,S){d.uniforms.uCamPos.value.copy(g.position);for(let H=0;H<h;H++){let O=v[H];y.position.set(O.px,O.py,O.pz),y.rotation.set(O.rx+I*O.spin,O.ry-I*O.spin*.7,O.rz),y.scale.set(O.sx,O.sy,O.sz),y.updateMatrix(),m.setMatrixAt(H,y.matrix)}m.instanceMatrix.needsUpdate=!0}let w=!x&&T.warp>.02;M.visible=w,w&&(M.position.copy(T.pos),M.quaternion.copy(T.q),p.uTime.value=I,p.uWarp.value=T.warp)}function R(){s.dispose(),a.dispose(),u.dispose(),d.dispose(),f.dispose(),_.dispose()}return{update:A,dispose:R}}var y0=new E,Pl={aglM:9999,dustIntensity:0,headlight:0};async function x0(i,e,t=Ut,n={}){let r=new Oc({canvas:i,alpha:!1,antialias:!0,powerPreference:"high-performance"}),s=new Br,o=new kn(52,1,1,25e4),a=jm(s,r),c=await Nm(s),l=km(s),h=Wm(o),u=Km(r,s,o,{tier:n.tier||"compat"}),d=v0(s),m=Math.max(...t.sectors.map(g=>g.gates.length)),v=Array.from({length:m},()=>{let g=$m();return s.add(g.group),g}),y=s0();s.add(y.meridian.group,y.spindle.group,y.cairn.group);let f=o0(),p=qn("kepler.silent-relay");p&&jt(p,0,f.group.position),s.add(f.group);let _=a0(4);s.add(_.group);let M=u0(s),b=g0(s),A=-1,R=Dm(),I=Lm();o.add(I.group),s.add(R.group,o);let T={camera:o,renderer:r,rig:h,lighting:a,postfx:u,quality:1,ratio:1,tier:n.tier||"compat",get view(){return h.view},set view(g){h.view=g},get orbitX(){return h.orbitX},set orbitX(g){h.orbitX=g},get orbitY(){return h.orbitY},set orbitY(g){h.orbitY=g},get reducedMotion(){return h.reducedMotion},set reducedMotion(g){h.reducedMotion=!!g},get photoMode(){return h.photoMode},set photoMode(g){h.photoMode=!!g}};if(T.setTier=g=>{T.tier=g,u.setTier(g),T.resize()},T.resize=()=>{let g=innerWidth,x=innerHeight;o.aspect=g/x,o.updateProjectionMatrix();let S=T.tier==="ultra"?42e5:T.tier==="balanced"?24e5:21e5,w=T.tier==="compat"?1.25:1.65;T.ratio=Math.min(devicePixelRatio,w,Math.sqrt(S/(g*x)))*T.quality,r.setPixelRatio(T.ratio),r.setSize(g,x,!1),u.resize(g,x,T.ratio)},T.resize(),T.draw=(g,x,S=e,w=null)=>{l(S,g);let{pos:H,q:O,sector:k,speed:N,boost:$,bank:q,warp:L}=S,j=t.sectors[k]||t.sectors[0],F=j.gates;k!==A&&(v.forEach((me,qe)=>{let Be=F[qe];me.group.visible=!!Be,Be&&(me.group.scale.setScalar(Be.scale),me.group.position.copy(Be.pos),me.group.rotation.y=Be.yaw)}),a.setSector(j),y.setActiveSector(k),f.group.visible=k===0,b.setVisible(k===ci),k===ci&&b.setLighting(a.getState()),A=k);let ce=Xi(k),fe=ce?y.byId[ce.id]:null;if(ce&&fe){let me=vi(ce,g);fe.group.quaternion.copy(me.q),fe.dockPortLocal?(y0.copy(fe.dockPortLocal).applyQuaternion(me.q),fe.group.position.copy(me.pos).sub(y0)):fe.group.position.copy(me.pos);let qe=w?.docking?.stationId===ce.id&&(w.docking.state==="cleared"||w.docking.state==="approaching");y.update(g,x,{[ce.id]:{docking:qe,approachGlow:qe?1.42:.95,distance:H.distanceTo(me.pos)}})}if(f.group.visible){let me=!!w?.echo?.worldDeltas?.includes("repair-relay");f.update(g,x,me)}w?.traffic&&_.update(g,x,w.traffic,o);let{fp:Z,bob:te}=h.update(S,g,x,innerWidth,innerHeight),pe=h.reducedMotion?0:1,ae=k===ci&&w?.nacre?.biome==="shadow-basin"&&(w?.nacre?.aglM??9999)<350;a.setEclipse(ae?.85:0),R.group.visible=!Z,R.group.position.copy(H),R.group.quaternion.copy(O),R.group.translateY(te),R.group.rotateZ(q+pe*Math.sin(g*.54)*.012),R.group.rotateX(pe*Math.sin(g*.75)*.008);let ye=!!(w?.headlight||ae||w?.docking?.state==="approaching"&&(w.docking.axialDist??999)<180);R.update(g,x,ht(N/680),Math.max($,L),{airbrake:S.airbrake||0,gear:w?.nacre?.gearDeploy||0,gearCompression:w?.nacre?.gearCompression||0,rcs:S.rcs,headlight:ye?1:0});for(let me=0;me<F.length;me++)v[me].update(g,x,1-ht((H.distanceTo(F[me].pos)-400)/2600));let Re=w?.echoRender||{active:!1};if(M.update(g,x,Re,h.reducedMotion),k===ci&&(b.setLighting(a.getState()),b.setScanWave(M.getScanUniforms()),Pl.aglM=w?.nacre?.aglM??9999,Pl.dustIntensity=w?.nacre?.dustIntensity??0,Pl.headlight=ye?1:0,b.update(g,x,S,Pl,!!Re.active)),d.update(g,S,o,h.reducedMotion),I.group.visible=Z,Z){let me=Math.tan(o.fov*Math.PI/360)/Math.tan(26*Math.PI/180);I.group.scale.set(me,me,1),I.update(g,x,S,o.aspect,w)}c(k,g,i.height,k===ci),u.render()},T.stats=()=>{let g=u.getLastSceneStats();return{calls:g.calls||r.info.render.calls,triangles:g.triangles||r.info.render.triangles,width:i.width,height:i.height,tier:T.tier}},typeof r.compileAsync=="function")try{await r.compileAsync(s,o)}catch{}return T}var Ld=Object.freeze(["engine","foley","echo","music","alerts","ui"]),b0=Object.freeze({click:Object.freeze({text:"UI selection",bus:"ui",priority:"low"}),select:Object.freeze({text:"Target locked",bus:"ui",priority:"normal"}),engage:Object.freeze({text:"Autopilot engaged",bus:"ui",priority:"normal"}),disengage:Object.freeze({text:"Autopilot disengaged",bus:"ui",priority:"normal"}),approach:Object.freeze({text:"Gate aperture approach",bus:"alerts",priority:"normal"}),jump:Object.freeze({text:"Gate transit initiated",bus:"engine",priority:"high"}),arrive:Object.freeze({text:"Sector transit complete",bus:"alerts",priority:"high"}),brake:Object.freeze({text:"Retro-braking thrusters",bus:"foley",priority:"normal"}),alert:Object.freeze({text:"Collision proximity warning",bus:"alerts",priority:"warning"}),warning:Object.freeze({text:"Flight envelope warning",bus:"alerts",priority:"warning"}),clearance:Object.freeze({text:"Approach clearance granted",bus:"alerts",priority:"high"}),dock:Object.freeze({text:"Docking clamps engaged \u2014 bay pressurized",bus:"foley",priority:"high"}),undock:Object.freeze({text:"Docking clamps released \u2014 clear of bay",bus:"foley",priority:"high"}),touchdown:Object.freeze({text:"Landing gear contact \u2014 surface stable",bus:"foley",priority:"high"}),"echo-scan":Object.freeze({text:"Echo receiver scanning carrier",bus:"echo",priority:"normal"}),"echo-lock":Object.freeze({text:"Echo bearing acquired",bus:"echo",priority:"high"}),"echo-fix":Object.freeze({text:"Echo triangulation fix resolved",bus:"echo",priority:"high"}),rcs:Object.freeze({text:"RCS attitude thrusters",bus:"foley",priority:"low"})}),_0=[[45,52,59,60],[41,48,57,64],[48,55,62,64],[43,50,57,59],[45,52,59,67],[41,48,57,64],[50,57,64,65],[40,52,59,62]],M0=[[69,76,81,83],[67,74,79,86],[64,71,76,83],[69,74,81,88]],R0=[[33,40,45,52],[31,38,45,50],[29,36,43,48],[33,40,47,52]],I0={engage:[440,659.26,880],disengage:[659.26,440],select:[880,1318.51],approach:[329.63,493.88,659.26],arrive:[220,329.63,440,659.26,987.77],alert:[587.33,587.33],warning:[523.25,392],clearance:[440,554.37,659.26]},mM=["kepler","vesper","umbra"],gM=new Set(["alert","warning","clearance"]),Kr=i=>Math.min(1,Math.max(0,Number.isFinite(i)?i:0)),T0=i=>Math.min(1,Math.max(-1,Number.isFinite(i)?i:0)),Ul=i=>440*Math.pow(2,(i-69)/12),Do=()=>typeof document<"u"&&!!document.hidden;function A0(i){if(typeof i=="number"&&Number.isInteger(i))return mM[i]||"kepler";if(typeof i=="string"){let e=i.toLowerCase();if(e==="kepler"||e==="vesper"||e==="umbra")return e}return null}function Xt(i,e,t){let n=i.createGain();return n.gain.value=t,n.connect(e),n}function _r(i,e,t,n,r){let s=i.createBiquadFilter();return s.type=t,s.frequency.value=n,s.Q.value=r,s.connect(e),s}function Bo(i,e,t){if(!t||!i.createStereoPanner)return e;let n=i.createStereoPanner();return n.pan.value=T0(t),n.connect(e),n}function Nl(i,e,t,n,r,s){let o=Xt(i,e,0);return o.gain.setValueAtTime(0,t),o.gain.linearRampToValueAtTime(Math.max(1e-4,n),t+Math.max(.001,r)),o.gain.exponentialRampToValueAtTime(1e-5,t+Math.max(r+.005,s)),o}var Hl=class{constructor(e={}){if(this.enabled=!1,this.paused=!1,this.mono=!!e.mono,this.sector=A0(e.sector)||"kepler",this.cockpit=!1,this.cockpitCutoffHz=18e3,this.proximity=0,this.musicDuckLevel=1,this.duckUntil=0,this.virtualClock=0,this.echoState={signal:0,pan:0,intervalSec:.95,carrierHz:520},this.busVolumes={engine:1,foley:1,echo:1,music:1,alerts:1,ui:1},e.volumes&&typeof e.volumes=="object")for(let t of Ld)e.volumes[t]!==void 0&&(this.busVolumes[t]=Kr(e.volumes[t]));this.onCaption=typeof e.onCaption=="function"?e.onCaption:null,this.chord=0,this.nextChord=0,this.nextEchoBeat=0,this.nextRcsPuff=0,this.lastMix=-1,this.lastCue=new Map,this.seenEventKeys=new Set,this.buses={},this.ctx=null,this.sleepTimer=null,this.recoveryTimer=null,this.visibility=()=>this.sync(),this.onDeviceChange=()=>this.recoverContext()}setCaptionHandler(e){this.onCaption=typeof e=="function"?e:null}setBusVolume(e,t){if(!Ld.includes(e))return null;let n=Kr(t);this.busVolumes[e]=n;let r=this.buses[e];return r&&this.ctx&&r.gain.setTargetAtTime(n,this.ctx.currentTime,.04),n}getBusVolume(e){return Ld.includes(e)?this.busVolumes[e]:null}getBusVolumes(){return{...this.busVolumes}}setMono(e){if(this.mono=!!e,this.monoRouter)try{this.monoRouter.channelCountMode="explicit",this.monoRouter.channelInterpretation="speakers",this.monoRouter.channelCount=this.mono?1:2}catch{}return this.mono}effectivePan(e){return this.mono?0:T0(e)}setEnabled(e){if(e&&!this.ctx)try{let t=typeof window<"u"&&(window.AudioContext||window.webkitAudioContext);if(!t)return this.enabled=!1,!1;this.ctx=new t({latencyHint:"interactive"}),this.lastCue.clear(),this.duckUntil=0,this.build(),this.ctx.onstatechange=()=>{this.ctx&&this.enabled&&!Do()&&this.ctx.state==="interrupted"&&this.recoverContext()},typeof document<"u"&&document.addEventListener("visibilitychange",this.visibility),typeof navigator<"u"&&navigator.mediaDevices?.addEventListener&&navigator.mediaDevices.addEventListener("devicechange",this.onDeviceChange)}catch{return this.dispose(),!1}return this.enabled=!!e,this.sync(),this.enabled}recoverContext(){let e=this.ctx;!e||!this.enabled||Do()||(clearTimeout(this.recoveryTimer),(e.state==="suspended"||e.state==="interrupted")&&e.resume().then(()=>{this.lastMix=-1,this.sync()}).catch(()=>{this.recoveryTimer=setTimeout(()=>this.recoverContext(),400)}))}sync(){let e=this.ctx;if(!e)return;clearTimeout(this.sleepTimer);let t=this.enabled&&!Do();t?(e.resume().catch(()=>{}),this.lastMix=-1):this.sleepTimer=setTimeout(()=>{this.ctx===e&&(!this.enabled||Do())&&e.suspend().catch(()=>{})},220),this.master.gain.setTargetAtTime(t?.8:0,e.currentTime,t?.12:.03)}build(){let e=this.ctx,t=e.createDynamicsCompressor();t.threshold.value=-11,t.knee.value=8,t.ratio.value=6,t.attack.value=.005,t.release.value=.22,t.connect(e.destination),this.master=Xt(e,t,0),this.monoRouter=Xt(e,this.master,1),this.setMono(this.mono),this.flight=Xt(e,this.monoRouter,this.paused?0:1),this.cockpitFilter=_r(e,this.flight,"lowpass",this.cockpit?1150:18e3,.75),this.musicDuck=Xt(e,this.flight,this.musicDuckLevel),this.buses={engine:Xt(e,this.cockpitFilter,this.busVolumes.engine),foley:Xt(e,this.cockpitFilter,this.busVolumes.foley),echo:Xt(e,this.flight,this.busVolumes.echo),music:Xt(e,this.musicDuck,this.busVolumes.music),alerts:Xt(e,this.monoRouter,this.busVolumes.alerts),ui:Xt(e,this.monoRouter,this.busVolumes.ui)},this.score=Xt(e,this.buses.music,1),this.room=e.createDelay(.5),this.room.delayTime.value=.328;let n=_r(e,this.flight,"lowpass",1850,.4);this.room.connect(Xt(e,n,.28)),n.connect(Xt(e,this.room,1.45)),this.noise=e.createBuffer(2,Math.max(1,Math.floor(e.sampleRate*4)),e.sampleRate);for(let a=0;a<2;a++){let c=this.noise.getChannelData(a);for(let l=0;l<c.length;l++)c[l]=Math.random()*2-1}let r=e.createBufferSource();r.buffer=this.noise,r.loop=!0,this.rumble=Xt(e,this.buses.engine,.25),this.jet=Xt(e,this.buses.engine,0),this.low=_r(e,this.rumble,"lowpass",170,1.5),this.high=_r(e,this.jet,"bandpass",620,.65),r.connect(_r(e,this.low,"highpass",32,.6)),r.connect(this.high),r.start();let s=e.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.37,.23,.06,.03,0,.02]));this.core=Xt(e,this.buses.engine,.07),this.motor=e.createOscillator(),this.motor.setPeriodicWave(s),this.motor.frequency.value=55,this.motor.connect(this.core),this.motor.start(),this.spin=Xt(e,this.buses.engine,0),this.turbine=e.createOscillator(),this.turbine.type="triangle",this.turbine.frequency.value=165,this.turbine.connect(this.spin),this.turbine.start(),this.cabinGain=Xt(e,this.buses.foley,0),this.cabinOsc=e.createOscillator(),this.cabinOsc.type="sine",this.cabinOsc.frequency.value=46,this.cabinOsc.connect(this.cabinGain),this.cabinOsc.start(),this.proxSubGain=Xt(e,this.buses.foley,0),this.proxSub=e.createOscillator(),this.proxSub.type="sine",this.proxSub.frequency.value=44,this.proxSub.connect(this.proxSubGain),this.proxSub.start(),this.proxAirGain=Xt(e,this.buses.foley,0),this.proxAirFilter=_r(e,this.proxAirGain,"bandpass",140,1.2);let o=e.createBufferSource();o.buffer=this.noise,o.loop=!0,o.connect(this.proxAirFilter),o.start()}_clockNow(){return this.ctx?this.ctx.currentTime:this.virtualClock}_triggerMusicDuck(e=2.1){let t=this._clockNow();this.duckUntil=Math.max(this.duckUntil,t+e),this.musicDuckLevel=.26,this.ctx&&this.musicDuck&&this.musicDuck.gain.setTargetAtTime(.26,this.ctx.currentTime,.06)}_emitCaption(e,t={}){let n=b0[e],r=typeof t.caption=="string"&&t.caption.trim()?t.caption.trim():n?n.text:null;if(!r)return null;let s={cue:e,text:r,bus:t.bus||(n?n.bus:"ui"),priority:t.priority||(n?n.priority:"normal"),time:this._clockNow(),pan:this.effectivePan(t.pan??0),eventKey:t.eventKey||null};if(this.onCaption)try{this.onCaption(s)}catch{}return s}clearance(e,t={}){return this.cue("clearance",{...t,caption:e})}update(e,t,n,r,s,o={}){let a=Number.isFinite(e)&&e>0?Math.min(.25,e):0;this.virtualClock+=a;let c=this.ctx;this.paused!==!!s&&(this.paused=!!s,c&&this.flight&&this.flight.gain.setTargetAtTime(s?0:1,c.currentTime,.08));let l=o&&typeof o=="object"?o:{},h=A0(l.sector);h&&h!==this.sector&&(this.sector=h,c&&this.nextChord>c.currentTime+2.5&&(this.nextChord=c.currentTime+1.4)),this.cockpit=!!l.cockpit,this.cockpitCutoffHz=this.cockpit?1150:18e3,this.proximity=Kr(l.proximity);let u=Kr(l.echoSignal),d=this.effectivePan(l.echoPan),m=.95-.81*u,v=520+440*u;this.echoState={signal:u,pan:d,intervalSec:m,carrierHz:v};let y=this._clockNow(),f=!!(l.duckMusic||l.voiceActive)||y<this.duckUntil;if((l.duckMusic||l.voiceActive)&&(this.duckUntil=Math.max(this.duckUntil,y+.35)),this.musicDuckLevel=f?.26:1,!this.enabled||this.paused||Do()||!c||c.state!=="running")return;let p=c.currentTime;if(p-this.lastMix<.032)return;this.lastMix=p;let _=Kr(t),M=Kr(n),b=Kr(r),A=.6*_+.4*M;this.cockpitFilter.frequency.setTargetAtTime(this.cockpitCutoffHz,p,.14),this.cabinGain.gain.setTargetAtTime(this.cockpit?.024+.015*A:0,p,.16),this.musicDuck.gain.setTargetAtTime(this.musicDuckLevel,p,f?.06:.42),this.motor.frequency.setTargetAtTime(55+26*_+11*M-16*b,p,.16),this.core.gain.setTargetAtTime(.068+.043*A+.055*b,p,.08),this.turbine.frequency.setTargetAtTime(165+111*_+56*M+160*b,p,.29),this.spin.gain.setTargetAtTime(.004+.011*A+.01*b,p,.09),this.low.frequency.setTargetAtTime(175+235*A+120*b,p,.16),this.rumble.gain.setTargetAtTime(.28+.36*A+.2*b,p,.1),this.high.frequency.setTargetAtTime(430+470*_+680*M+1200*b,p,.12),this.jet.gain.setTargetAtTime(.018+.068*_+.082*M+.09*b,p,.07),this.score.gain.setTargetAtTime(1-.6*b,p,.36);let R=this.proximity,I=R*R*(.35+.65*Math.max(_,M));this.proxSub.frequency.setTargetAtTime(38+24*R+14*_,p,.07),this.proxSubGain.gain.setTargetAtTime(.24*I,p,.06),this.proxAirFilter.frequency.setTargetAtTime(95+310*R+180*_,p,.07),this.proxAirGain.gain.setTargetAtTime(.32*I,p,.06);let T=Kr(l.rcs);if(T>.08&&p>=this.nextRcsPuff&&(this._rcsPuff(p,.045*T,this.effectivePan(l.rcsPan??0)),this.nextRcsPuff=p+.11),u>.04&&p>=this.nextEchoBeat){let g=.014+.046*u,x=.16-.07*u;this.tone(p,v,v*1.015,g,.008,x,d,this.buses.echo,!0),u>.62&&this.tone(p+.035,v*1.5,v*1.5,g*.45,.006,x*.85,d,this.buses.echo,!0),this.nextEchoBeat=p+m}p>=this.nextChord&&this._scheduleSectorBed(p)}_scheduleSectorBed(e){let t=this.ctx;if(this.sector==="vesper"){let r=M0[this.chord++%M0.length],s=6;for(let c=0;c<s;c++){let l=r[c%r.length],h=Ul(l),u=e+.06+c*.92+c%2*.18,d=t.createOscillator();d.type=c%2===0?"sine":"triangle",d.frequency.value=h;let m=this.effectivePan([-.6,.55,-.35,.42,-.5,.3][c]),v=Bo(t,this.score,m),y=Nl(t,v,u,.017,.08,3.6);y.connect(this.room),d.connect(y),d.start(u),d.stop(u+3.7)}let o=t.createOscillator();o.type="sine",o.frequency.value=Ul(r[0]-24);let a=Xt(t,this.score,0);a.gain.setValueAtTime(0,e),a.gain.linearRampToValueAtTime(.022,e+2.2),a.gain.linearRampToValueAtTime(0,e+8.6),o.connect(a),o.start(e),o.stop(e+8.7),this.nextChord=e+6.8;return}if(this.sector==="umbra"){let r=R0[this.chord++%R0.length],s=_r(t,this.score,"lowpass",420,.9);s.frequency.setValueAtTime(340,e),s.frequency.linearRampToValueAtTime(620,e+7),s.frequency.linearRampToValueAtTime(290,e+16),r.forEach((o,a)=>{let c=Ul(o),l=e+.04+a*.45,h=t.createOscillator();h.type=a===0?"sawtooth":"triangle",h.frequency.value=c,h.detune.setValueAtTime(a%2?-4:4,l),h.detune.linearRampToValueAtTime(a%2?14:-13,l+16.5);let u=this.effectivePan([0,-.32,.36,-.18][a]),d=Xt(t,Bo(t,s,u),0);d.gain.setValueAtTime(0,l),d.gain.linearRampToValueAtTime(.024-a*.003,l+4.8),d.gain.linearRampToValueAtTime(0,l+16.5),h.connect(d),h.start(l),h.stop(l+16.6)}),this.nextChord=e+12.2;return}_0[this.chord++%_0.length].forEach((r,s)=>{let o=Ul(r),a=e+.03+s*.32,c=t.createOscillator();c.type=s===1?"triangle":"sine",c.frequency.value=o,c.detune.linearRampToValueAtTime(s%2?5:-5,a+16);let l=this.effectivePan([0,-.43,.57,-.2][s]),h=Xt(t,Bo(t,this.score,l),0);h.gain.setValueAtTime(0,a),h.gain.linearRampToValueAtTime(.027-s*.003,a+4),h.gain.linearRampToValueAtTime(0,a+16),c.connect(h),c.start(a),c.stop(a+16)}),this.nextChord=e+11}tone(e,t,n,r,s,o,a,c,l=!1,h="sine"){let u=this.ctx,d=u.createOscillator();d.type=h,d.frequency.setValueAtTime(Math.max(12,t),e),d.frequency.exponentialRampToValueAtTime(Math.max(12,n),e+o);let m=Nl(u,Bo(u,c,this.effectivePan(a)),e,r,s,o);(l||c===this.flight||c===this.buses.echo)&&m.connect(this.room),d.connect(m),d.start(e),d.stop(e+o+.01)}sweep(e,t,n,r,s,o=null,a=.85,c=0){let l=this.ctx,h=o||this.buses.foley||this.flight,u=l.createBufferSource();u.buffer=this.noise;let d=Nl(l,Bo(l,h,this.effectivePan(c)),e,s,.23*r,r),m=_r(l,d,"bandpass",Math.max(20,t),a);m.frequency.setValueAtTime(Math.max(20,t),e),m.frequency.exponentialRampToValueAtTime(Math.max(20,n),e+r*.75),u.connect(m),u.start(e),u.stop(e+r+.01)}_rcsPuff(e,t=.065,n=0){let r=this.ctx,s=r.createBufferSource();s.buffer=this.noise;let o=Nl(r,Bo(r,this.buses.foley,this.effectivePan(n)),e,t,.004,.095),a=_r(r,o,"bandpass",2200,1.4);a.frequency.setValueAtTime(1750,e),a.frequency.exponentialRampToValueAtTime(3100,e+.08),s.connect(a),s.start(e),s.stop(e+.11)}cue(e,t={}){if(!e||typeof e!="string"||Do()||this.paused&&e!=="click"&&!t.forceCaption)return!1;if(t.eventKey){if(this.seenEventKeys.has(t.eventKey))return!1;if(this.seenEventKeys.add(t.eventKey),this.seenEventKeys.size>512){let a=this.seenEventKeys.values().next().value;this.seenEventKeys.delete(a)}}let n=this._clockNow(),r=e==="alert"||e==="warning"?.9:e==="rcs"?.075:.09;if(n-(this.lastCue.get(e)??-10)<r)return!1;if(this.lastCue.set(e,n),(gM.has(e)||t.duckMusic)&&this._triggerMusicDuck(e==="clearance"?2.6:1.9),this._emitCaption(e,t),!this.enabled||!this.ctx||this.ctx.state!=="running")return!0;let s=this.ctx.currentTime+.005,o=this.effectivePan(t.pan??0);if(e==="click")this.tone(s,1120,760,.032,.002,.07,0,this.buses.ui);else if(e==="jump")this.sweep(s,180,4600,1.7,.56,this.buses.engine),this.sweep(s+.33,2400,90,2.2,.32,this.buses.engine),this.tone(s,145,34,.18,.22,2,0,this.buses.engine,!0),this.tone(s,220,1040,.035,.3,1.6,0,this.buses.engine,!0);else if(e==="brake")this.sweep(s,1450,90,1.12,.3,this.buses.foley),this.tone(s,124,52,.07,.06,.8,0,this.buses.foley,!0);else if(e==="rcs")this._rcsPuff(s,.075,o);else if(e==="dock")this.tone(s,112,42,.16,.008,.42,0,this.buses.foley,!0,"triangle"),this.tone(s+.04,620,280,.06,.004,.18,-.2,this.buses.foley,!0),this.sweep(s+.18,360,1480,1.15,.22,this.buses.foley,1.1),[329.63,440,659.26].forEach((a,c)=>{this.tone(s+.42+c*.11,a,a,.04,.015,.65,c%2?.2:-.2,this.buses.alerts,!0)});else if(e==="undock")this.tone(s,920,240,.075,.003,.16,0,this.buses.foley,!0,"triangle"),this.sweep(s+.05,680,120,.72,.2,this.buses.foley,.9),this.tone(s+.22,440,659.26,.045,.012,.55,.15,this.buses.alerts,!0);else if(e==="touchdown")this.tone(s,88,28,.2,.006,.52,0,this.buses.foley,!0,"triangle"),this.sweep(s+.02,420,110,.48,.24,this.buses.foley,1.3),this.tone(s+.28,392,523.25,.042,.015,.72,0,this.buses.alerts,!0);else if(e==="echo-scan")this.sweep(s,420,2400,.85,.16,this.buses.echo,2.2,o),this.tone(s,360,1180,.048,.05,.72,o,this.buses.echo,!0),this.tone(s+.08,540,1320,.026,.06,.62,-o*.5,this.buses.echo,!0);else if(e==="echo-lock")this.tone(s,660,660,.055,.006,.22,o,this.buses.echo,!0),this.tone(s+.11,990,990,.06,.006,.34,o,this.buses.echo,!0);else if(e==="echo-fix")this.tone(s,220,220,.075,.04,1.45,0,this.buses.echo,!0,"triangle"),[440,659.26,880,1318.51].forEach((a,c)=>{this.tone(s+c*.095,a,a,.052/(1+.12*c),.014,1.15,c%2?.32:-.32,this.buses.echo,!0)});else if(I0[e]){let a=e==="arrive"||e==="approach",c=a?.23:e==="alert"||e==="warning"?.18:.075,l=b0[e]?.bus||"ui",h=this.buses[l]||this.flight;e==="arrive"&&this.sweep(s,930,60,2.4,.28,this.buses.foley),I0[e].forEach((u,d)=>{this.tone(s+d*c,u,u,.05/(1+.18*d),a?.052:.008,a?1.9:.38,d%2?.23:-.23,h,a||l==="alerts")})}return!0}dispose(){this.enabled=!1,clearTimeout(this.sleepTimer),clearTimeout(this.recoveryTimer),typeof document<"u"&&document.removeEventListener("visibilitychange",this.visibility),typeof navigator<"u"&&navigator.mediaDevices?.removeEventListener&&navigator.mediaDevices.removeEventListener("devicechange",this.onDeviceChange),this.ctx&&(this.ctx.onstatechange=null,this.ctx.close().catch(()=>{})),this.ctx=null,this.buses={},this.lastCue.clear(),this.seenEventKeys.clear(),this.nextChord=0,this.nextEchoBeat=0,this.nextRcsPuff=0}};var Yt=i=>document.querySelector(i),Ee=Object.fromEntries([...document.querySelectorAll("[id]")].map(i=>[i.id,i])),Mr={thrust:Yt(".thrust i"),power:Yt(".charge i"),pilot:Yt('#actions [data-action="pilot"]'),echoBtn:Yt('#actions [data-action="echo"]'),edge:Yt("#edge span"),arrow:Yt("#edge svg")},Nt=new E,S0=new ft,Gd=new E,zd=new E,P0="#ffb357",vM="#59dcff",yM="#58e09e",E0="rgba(191,218,240,.46)",rn=(i,e)=>{i&&i.textContent!==e&&(i.textContent=e)};function w0(i){let e=i.clientWidth,t=i.clientHeight,n=Math.max(1.5,devicePixelRatio);i.width=e*n,i.height=t*n;let r=i.getContext("2d");return r.scale(n,n),{ctx:r,w:e,h:t}}function xM({ctx:i,w:e,h:t},n,r){if(!e)return;i.clearRect(0,0,e,t);let s=e/74;i.textAlign="center",i.font="11px Mono, monospace",i.lineWidth=1,i.beginPath();for(let c=Math.ceil((n-38)/2.5)*2.5;c<n+38;c+=2.5){let l=(c-n)*s+e*.5,h=c%15===0;i.moveTo(l,18),i.lineTo(l,h?29:c%5===0?24:21),h&&(i.fillStyle="#dde6ef",i.fillText(String((c+360)%360).padStart(3,"0"),l,11))}i.strokeStyle="#d1e6f598",i.stroke();let o=e*.5,a=o+((r-n+540)%360-180)*s;i.fillStyle=P0,i.beginPath(),i.moveTo(o-4,31),i.lineTo(o,37),i.lineTo(o+4,31),i.fill(),i.save(),i.translate(a,23),i.rotate(Math.PI/4),i.fillRect(-2.5,-2.5,5,5),i.restore()}function bM({ctx:i,w:e,h:t},n,r,s,o){i.clearRect(0,0,e,t);let a=e*.465,c=(f,p,_=1,M=0,b=Math.PI*2)=>{i.beginPath(),i.arc(0,0,f*a,M,b),i.lineWidth=_,i.strokeStyle=p,i.stroke()},l=(f,p,_,M,b)=>{i.beginPath(),i.strokeStyle=b,i.lineWidth=1,i.moveTo(f,p),i.lineTo(_,M),i.stroke()};i.save(),i.translate(e*.5,t*.5),c(.96,E0),i.fillStyle="#06182960",i.fill(),c(.65,"#95bcd135"),c(.33,"#95bcd135");for(let f=0;f<60;f++)i.rotate(Math.PI/30),l(0,-.94*a,0,-(f%5?.91:.84)*a,f%5?"#a7c1de60":"#d0e3f7c0");for(let f=0;f<4;f++)i.rotate(Math.PI/2),l(0,.17*a,0,.77*a,"#93b5da38"),c(1.018,"#bfd6edb0",1.35,-.13,.13);let h=i.createRadialGradient(0,0,0,0,0,a);h.addColorStop(0,"#7ce1ff40"),h.addColorStop(1,"#7ce1ff05"),i.fillStyle=h,i.beginPath(),i.moveTo(0,0),i.arc(0,0,.95*a,-2.13,-1.01),i.fill();for(let f of[-2.13,-1.01])l(0,0,a*Math.cos(f)*.95,a*Math.sin(f)*.95,"#7ce1ff39");S0.copy(n.q).invert();let u=n.nav?n.nav.rangeM:1e4,d=Math.max(1e4,Math.ceil(u/5e3)*5e3);rn(Ee.scale,d/1e3+" km");let m=(f,p,_)=>{Nt.copy(f).sub(n.pos).applyQuaternion(S0);let M=.96*a/Math.max(d,Nt.length()*1.13),b=Nt.x*M,A=Nt.z*M,R=Nt.y*M*.48;i.save(),l(b,A,b,A-R,E0),i.translate(b,A-R),_==="diamond"||_==="diamond-filled"?(i.rotate(.7854),i.strokeStyle=p,i.lineWidth=1.6,i.strokeRect(-3.5,-3.5,7,7),_==="diamond-filled"&&(i.fillStyle=p,i.fillRect(-2,-2,4,4))):_==="station"?(i.strokeStyle=p,i.lineWidth=1.5,i.strokeRect(-3,-3,6,6)):(i.fillStyle=p,i.beginPath(),i.arc(0,0,2.8,0,Math.PI*2),i.fill()),i.restore()},v=Xi(n.sector);if(v){let f=jt(v,o,new E);m(f,yM,"station")}if(s?.echo?.active&&s.echo.uncertaintyEllipsoid?.center){let f=s.echo.uncertaintyEllipsoid.center;m(new E(f[0],f[1],f[2]),vM,"dot")}(r.routes[n.sector]||r.routes[0]).forEach((f,p)=>{m(f.pos,p===n.targetIndex?P0:"#e2edf6",p===n.targetIndex?"diamond-filled":"diamond")}),i.fillStyle="#f3fbff",i.beginPath(),i.moveTo(0,-8),i.lineTo(5.8,6),i.lineTo(0,3.4),i.lineTo(-5.8,6),i.fill(),i.restore()}function F0(i,e,t,n){if(Nt.copy(i).applyMatrix4(e.matrixWorldInverse),Nt.z>=0)return null;Nt.applyMatrix4(e.projectionMatrix);let r=t*.5*(1+Nt.x),s=n*.5*(1-Nt.y);return r<24||r>t-24||s<60||s>n-60?null:{x:r,y:s}}function _M(i,e){let t=i.nav,n=t.rangeM,r=innerWidth,s=innerHeight;Nt.set(t.targetPos[0],t.targetPos[1],t.targetPos[2]).applyMatrix4(e.matrixWorldInverse);let o=Math.atan2(-Nt.y,Nt.x),a=Nt.z>=0;Nt.applyMatrix4(e.projectionMatrix);let c=r*.5*(1+Nt.x),l=s*.5*(1-Nt.y),h=!a&&c>26&&c<r-26&&l>90&&l<s-90;if(Ee.tracker.hidden=!h||n<400,Ee.edge.hidden=h,!h){let p=Math.min((r*.5-46)/Math.max(.001,Math.abs(Math.cos(o))),(s*.5-102)/Math.max(.001,Math.abs(Math.sin(o))));Ee.edge.style.left=r*.5+p*Math.cos(o)+"px",Ee.edge.style.top=s*.5+p*Math.sin(o)+"px",Mr.arrow.style.transform="rotate("+o+"rad)",rn(Mr.edge,Di(n));return}let u=t.targetScale*100/n*e.projectionMatrix.elements[5]*s*.5,d=c+Math.min(u+35,215)>r-136,m=d?-1:1,v=Math.min(Math.max(65,u+28),r*.22,235),y=l>s*.68?-38:l<160?44:-34,f=n<1800;Ee.tracker.style.transform="translate3d("+c+"px,"+l+"px,0)",Ee.tag.style.left=m*(v+8)+"px",Ee.tag.style.top=y+"px",Ee.tag.style.transform="translate("+(d?"-100%":"0")+",-50%)",Ee.tag.style.alignItems=d?"flex-end":"flex-start",Ee.tag.hidden=f||r<475&&c<r*.32,Ee.line.setAttribute("d",Ee.tag.hidden?"":"M "+m*15+" 0 h "+m*(v-49)+" l "+m*34+" "+y),rn(Ee.targetName,t.targetName),rn(Ee.range,Di(n))}function U0(i,e,t=Ut){let n,r,s=0,o=0,a=()=>{n=w0(Ee.tape),r=w0(Ee.radar)};a();function c(h){rn(Ee.notice,h),s=performance.now()+2400,Ee.notice.style.opacity=1}function l(h,u=i,d=null){let{warp:m,jump:v,q:y,auto:f,assist:p,speed:_,throttle:M,boost:b,charge:A,nav:R}=u;if(performance.now()>s&&(Ee.notice.style.opacity=0),Ee.transit.style.opacity=e.reducedMotion?0:m?Math.pow(m,7):0,Ee.hud.style.opacity=v?0:1,Ee.hud.inert=!!v||document.body.classList.contains("touring")||e.photoMode,rn(Ee.warpTitle,v&&m<.85?v>1.32?R.sectorName:"In transit":""),v){Ee.prograde&&(Ee.prograde.hidden=!0),Ee.echoMarker&&(Ee.echoMarker.hidden=!0),Ee.waypointMarker&&(Ee.waypointMarker.hidden=!0),Ee.echoBar&&(Ee.echoBar.hidden=!0),Ee.contextAction&&(Ee.contextAction.hidden=!0);return}let I=innerWidth,T=innerHeight;if(rn(Ee.degrees,String(Math.round(R.headingDeg)%360).padStart(3,"0")+"\xB0"),(h-o>.032||h<o||!o)&&(xM(n,R.headingDeg,R.bearingDeg),bM(r,u,t,d,h),o=h),_M(u,e.camera),Gd.set(0,0,-1).applyQuaternion(y),Nt.copy(Gd).multiplyScalar(Math.max(1400,R.rangeM)).add(u.pos).project(e.camera),Ee.center.style.left=50+Nt.x*50+"%",Ee.center.style.top=50-Nt.y*50+"%",Ee.center.style.opacity=e.orbitX||e.orbitY?"0":"1",Ee.prograde){let w=!1;_>15&&!e.orbitX&&!e.orbitY&&(zd.copy(u.vel).divideScalar(_),zd.dot(Gd)<.999&&(Nt.copy(zd).multiplyScalar(Math.max(1400,R.rangeM)).add(u.pos).project(e.camera),Nt.z<1&&Math.abs(Nt.x)<.96&&Math.abs(Nt.y)<.92&&(Ee.prograde.style.left=50+Nt.x*50+"%",Ee.prograde.style.top=50-Nt.y*50+"%",w=!0))),Ee.prograde.hidden=!w}let g=d?.echo,x=!!g?.active;if(document.body.classList.toggle("echo-active",x),Mr.echoBtn&&Mr.echoBtn.classList.toggle("on",x),Ee.echoBar&&(Ee.echoBar.hidden=!x,x)){rn(Ee.echoSiteLabel,g.selectedSiteName||"Scanning sector");let w=g.occluded?"OCCLUDED":g.selectedState==="located"?`INSPECT ${Math.round((g.inspectProgress||0)*100)}%`:g.inCone?`LOCKING ${Math.round((g.holdProgress||0)*100)}%`:(g.selectedState||"SCAN").toUpperCase().replace("_"," ");rn(Ee.echoStateLabel,w),Ee.echoSigBar&&(Ee.echoSigBar.style.transform=`scaleX(${g.homingStrength||0})`),Ee.echoHoldBar&&(Ee.echoHoldBar.style.transform=`scaleX(${g.selectedState==="located"?g.inspectProgress||0:g.holdProgress||0})`),rn(Ee.echoHint,g.hintText||"Aim at signal trace to acquire first bearing.")}if(Ee.echoMarker){let w=g?.active&&g.uncertaintyEllipsoid?.center,H=w?F0(new E(w[0],w[1],w[2]),e.camera,I,T):null;Ee.echoMarker.hidden=!H,H&&(Ee.echoMarker.style.transform=`translate3d(${H.x}px,${H.y}px,0)`,rn(Ee.echoTargetName,g.selectedSiteName||"Echo Return"),rn(Ee.echoTargetMeta,`${Di(g.rangeM||0)} \xB7 ${g.occluded?"OCCL":Math.round((g.homingStrength||0)*100)+"%"}`))}if(Ee.waypointMarker){let w=d?.waypoint,H=w?F0(w.pos,e.camera,I,T):null;Ee.waypointMarker.hidden=!H,H&&(Ee.waypointMarker.style.transform=`translate3d(${H.x}px,${H.y}px,0)`,rn(Ee.wpName,w.name),rn(Ee.wpRange,Di(u.pos.distanceTo(w.pos))))}if(Ee.approachHud){let w=d?.docking,H=d?.nacre;if(w&&(w.state==="cleared"||w.state==="approaching"||w.state==="docked")){Ee.approachHud.hidden=!1;let O=w.inEnvelope||w.state==="docked"?"ok":"";Ee.approachHud.innerHTML=`<b>DOCKING \xB7 ${w.state.toUpperCase()}</b><div>AXIAL ${Math.round(w.axialDist)} m \xB7 CLOSURE ${w.closureMps.toFixed(1)} m/s</div><div class="${O}">LAT X ${w.lateralX.toFixed(1)} m \xB7 Y ${w.lateralY.toFixed(1)} m \xB7 ROLL ${w.rollErrDeg.toFixed(0)}\xB0</div><div>${w.clearanceCaption||"Align with bay chevrons"}</div>`}else if(H&&H.inGravityWell){Ee.approachHud.hidden=!1;let O=H.safeSlope?"ok":"warn";Ee.approachHud.innerHTML=`<b>NACRE SURFACE \xB7 ${(H.padId||H.biome||"ORBIT").toUpperCase()}</b><div>AGL ${Math.max(0,Math.round(H.aglM))} m \xB7 SINK ${H.sinkRateMps.toFixed(1)} m/s</div><div class="${O}">SLOPE ${H.slopeDeg.toFixed(1)}\xB0 \xB7 GEAR ${Math.round(H.gearDeploy*100)}%</div><div>${H.landed?"TOUCHDOWN LOCKED":H.warning||(H.landingAssist?"LANDING ASSIST ACTIVE":"PRESS [Y] GEAR \xB7 [ENTER] ASSIST")}</div>`}else Ee.approachHud.hidden=!0}if(Ee.contextAction){let w=d?.contextAction;Ee.contextAction.hidden=!w,w&&rn(Ee.contextLabel,w.label)}rn(Ee.sector,R.sectorName),rn(Ee.speed,String(Math.round(_)));let S=d?.nacre?.landed?"Surface hold":d?.docking?.state==="docked"?"Docked":f?"Autopilot":b>.2?"Boost active":p===!1?"Inertial drift":M<0?"Reverse":"Manual flight";rn(Ee.status,S),rn(Ee.throttle,Math.round(M*100)+"%"),rn(Ee.charge,Math.round(A*100)+"%"),Mr.thrust.style.transform="scaleX("+Math.abs(M)+")",Mr.power.style.transform="scaleX("+A+")",Mr.pilot.classList.toggle("on",f),Mr.pilot.setAttribute("aria-pressed",String(f)),rn(Mr.pilot.lastElementChild,f?"Disengage":"Autopilot")}return{draw:l,notice:c,resize:a}}var N0={KeyF:"pilot",KeyT:"cycle",KeyM:"map",KeyC:"view",KeyH:"controls",KeyP:"pause",KeyV:"audio",KeyG:"full",KeyR:"reset",KeyJ:"tour",KeyZ:"assist",KeyN:"photo",KeyX:"echo",KeyL:"headlight",KeyY:"gear",Enter:"context",Tab:"journal",F3:"telemetry"},MM=new Set(["KeyA","KeyD","KeyW","KeyS","KeyQ","KeyE","KeyU","KeyO","KeyI","KeyK","KeyB","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","ShiftLeft","ShiftRight","Space"]);function $l(i,e=.14){let t=Math.abs(i);if(t<=e)return 0;let n=(t-e)/(1-e);return Math.sign(i)*n*n}function H0({canvas:i,dialog:e,stickEl:t,isBlocked:n,isJumping:r,isPhotoMode:s,onAction:o,onEscape:a,onWake:c,onManualTakeover:l,onWheelThrottle:h,onLookDelta:u,onBrakeCue:d,onResize:m,onVisibilityChange:v}){let y=new Set,f={id:null,x:0,y:0,yaw:0,pitch:0,look:!1},p=new Set,_=t?.querySelector("i");function M(){y.clear(),f.id=null,f.yaw=0,f.pitch=0,f.look=!1,t&&(t.hidden=!0),_&&(_.style.transform="")}function b(){let T={yaw:0,pitch:0,roll:0,thrust:0,strafeX:0,strafeY:0,boost:0,brake:0};if(typeof navigator>"u"||!navigator.getGamepads)return T;let g=navigator.getGamepads(),x=null;for(let q=0;q<g.length;q++)if(g[q]&&g[q].connected){x=g[q];break}if(!x)return p.clear(),T;let S=x.axes||[],w=x.buttons||[];T.yaw=$l(S[0]||0),T.pitch=-$l(S[1]||0),T.strafeX=$l(S[2]||0),T.strafeY=-$l(S[3]||0);let H=w[4]?.pressed?1:0,O=w[5]?.pressed?1:0;T.roll=H-O;let k=w[6]?.value||0,N=w[7]?.value||0;T.thrust=N-k,T.boost=w[0]?.pressed?1:0,T.brake=w[1]?.pressed?1:0;let $=(q,L)=>{let j=!!w[q]?.pressed,F=p.has(q);j&&!F&&o(L),j?p.add(q):p.delete(q)};return $(2,"pilot"),$(3,"assist"),$(8,"view"),$(9,"pause"),T}let A=(...T)=>+T.some(g=>y.has(g));function R(){let T=b();return{yaw:ht(A("KeyD","ArrowRight")-A("KeyA","ArrowLeft")+f.yaw+T.yaw,-1,1),pitch:ht(A("ArrowUp")-A("ArrowDown")+f.pitch+T.pitch,-1,1),roll:ht(A("KeyQ")-A("KeyE")+T.roll,-1,1),thrust:ht(A("KeyW")-A("KeyS")+T.thrust,-1,1),strafeX:ht(A("KeyO")-A("KeyU")+T.strafeX,-1,1),strafeY:ht(A("KeyI")-A("KeyK")+T.strafeY,-1,1),boost:A("ShiftLeft","ShiftRight")||T.boost,brake:A("Space")||T.brake,matchVel:A("KeyB")}}function I(){document.addEventListener("click",T=>{let g=T.target.closest("[data-action]");if(g&&(o(g.dataset.action),g.blur()),T.target===e){let x=e.getBoundingClientRect();(T.clientX<x.left||T.clientX>x.right||T.clientY<x.top||T.clientY>x.bottom)&&o("return")}}),e.addEventListener("cancel",T=>{T.preventDefault(),o("return")}),window.addEventListener("keydown",T=>{if(T.metaKey||T.ctrlKey||T.altKey)return;let g=T.code;if(g==="Escape"){T.preventDefault(),T.repeat||a();return}if(N0[g]){if(n()&&(g==="Tab"||g==="Enter"))return;T.preventDefault(),T.repeat||o(N0[g]);return}MM.has(g)&&!n()&&!r()&&!(g==="Space"&&T.target?.tagName==="BUTTON")&&(T.preventDefault(),T.repeat||(c(),l(),y.add(g),(g==="Space"||g==="KeyB")&&d()))}),window.addEventListener("keyup",T=>y.delete(T.code)),window.addEventListener("blur",M),window.addEventListener("gamepaddisconnected",()=>{p.clear(),M()}),document.addEventListener("visibilitychange",()=>{M(),v(document.hidden)}),window.addEventListener("resize",m),i.addEventListener("contextmenu",T=>T.preventDefault()),i.addEventListener("wheel",T=>{n()||r()||(T.preventDefault(),l(),h(Math.sign(T.deltaY)))},{passive:!1}),i.addEventListener("pointerdown",T=>{f.id!==null||n()||r()||(c(),l(),i.setPointerCapture(T.pointerId),f.id=T.pointerId,f.x=T.clientX,f.y=T.clientY,f.look=T.button===2||s(),t&&(t.style.left=f.x+"px",t.style.top=f.y+"px",t.hidden=f.look))}),i.addEventListener("pointermove",T=>{if(T.pointerId!==f.id)return;let g=T.clientX-f.x,x=T.clientY-f.y;if(f.look)u(-g*.009,ht(-x*.007,-1.04,1.04));else{let S=Math.max(66,Math.hypot(g,x));f.yaw=g/S,f.pitch=-x/S,_&&(_.style.transform=`translate(${f.yaw*64}px,${-f.pitch*64}px)`)}}),i.addEventListener("lostpointercapture",T=>{T.pointerId===f.id&&(f.id=null,f.yaw=f.pitch=0,f.look=!1,t&&(t.hidden=!0),_&&(_.style.transform=""))});for(let T of document.querySelectorAll("[data-hold]"))T.addEventListener("pointerdown",g=>{T.setPointerCapture(g.pointerId),c(),l(),y.add(T.dataset.hold),T.dataset.hold==="Space"&&d()}),T.addEventListener("lostpointercapture",()=>y.delete(T.dataset.hold))}return{bind:I,release:M,sampleControls:R,isLooking:()=>f.look}}var ql="arclight.voyage",$0="arclight.export";var C0="arclight-neon-voyage";var RM=Object.freeze(["heads","generations","intents","receipts","settings"]),D0=new Set(["__proto__","constructor","prototype"]),IM=/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/,Wi=/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/,Wd=/^[0-9a-f]{64}$/,AM=new Set(["docked","orbit","surface","gate","free","standoff","approach"]),TM=new Set(["available","one-bearing","located","recorded","filed"]),SM=new Set(["travel","dock","undock","file","land","launch"]),Qt=class extends Error{constructor(e,t,n={}){super(t),this.name="StorageError",this.code=e,Object.assign(this,n)}},Cl=class extends Qt{constructor(e,t,n){super("REVISION_CONFLICT",`Revision conflict on slot "${e}": expected ${t}, actual ${n}`,{slot:e,expectedRevision:t,actualRevision:n,canReload:!0,canFork:!0}),this.name="RevisionConflictError"}},Xo=class extends Qt{constructor(e,t=1){super("FUTURE_SCHEMA",`Save schema v${e} is newer than supported schema v${t}`,{schema:e,supportedSchema:t}),this.name="FutureSchemaError"}},De=class extends Qt{constructor(e,t,n={}){super(e,t,n),this.name="ValidationError"}},es=class extends Qt{constructor(e,t,n={}){super(e,t,n),this.name="IntegrityError"}},k0=typeof TextEncoder<"u"?new TextEncoder:null;function Zd(i){if(typeof i!="string")throw new De("INVALID_INPUT","Expected UTF-8 string input");if(k0)return k0.encode(i);let e=[];for(let t=0;t<i.length;t++){let n=i.charCodeAt(t);if(n>=55296&&n<=56319&&t+1<i.length){let r=i.charCodeAt(++t);n=65536+(n-55296<<10)+(r-56320)}n<128?e.push(n):n<2048?e.push(192|n>>6,128|n&63):n<65536?e.push(224|n>>12,128|n>>6&63,128|n&63):e.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|n&63)}return new Uint8Array(e)}function Ol(i){return Zd(i).byteLength}var EM=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]);function wM(i){let e=i instanceof Uint8Array?i:Zd(String(i)),t=e.length,n=Math.floor(t*8/4294967296),r=t*8>>>0,s=Math.ceil((t+9)/64)*64,o=new Uint8Array(s);o.set(e),o[t]=128;let a=new DataView(o.buffer);a.setUint32(s-8,n,!1),a.setUint32(s-4,r,!1);let c=1779033703,l=3144134277,h=1013904242,u=2773480762,d=1359893119,m=2600822924,v=528734635,y=1541459225,f=new Uint32Array(64);for(let M=0;M<s;M+=64){for(let w=0;w<16;w++)f[w]=a.getUint32(M+w*4,!1);for(let w=16;w<64;w++){let H=f[w-15],O=(H>>>7|H<<25)^(H>>>18|H<<14)^H>>>3,k=f[w-2],N=(k>>>17|k<<15)^(k>>>19|k<<13)^k>>>10;f[w]=f[w-16]+O+f[w-7]+N>>>0}let b=c,A=l,R=h,I=u,T=d,g=m,x=v,S=y;for(let w=0;w<64;w++){let H=(T>>>6|T<<26)^(T>>>11|T<<21)^(T>>>25|T<<7),O=T&g^~T&x,k=S+H+O+EM[w]+f[w]>>>0,N=(b>>>2|b<<30)^(b>>>13|b<<19)^(b>>>22|b<<10),$=b&A^b&R^A&R,q=N+$>>>0;S=x,x=g,g=T,T=I+k>>>0,I=R,R=A,A=b,b=k+q>>>0}c=c+b>>>0,l=l+A>>>0,h=h+R>>>0,u=u+I>>>0,d=d+T>>>0,m=m+g>>>0,v=v+x>>>0,y=y+S>>>0}let p=[c,l,h,u,d,m,v,y],_="";for(let M=0;M<8;M++)_+=p[M].toString(16).padStart(8,"0");return _}async function kl(i){let e=i instanceof Uint8Array?i:Zd(String(i)),t=typeof globalThis<"u"?globalThis.crypto?.subtle:null;if(t&&typeof t.digest=="function")try{let n=await t.digest("SHA-256",e),r=new Uint8Array(n),s="";for(let o=0;o<r.length;o++)s+=r[o].toString(16).padStart(2,"0");return s}catch{}return wM(e)}function FM(i,e=32){if(typeof i!="string")throw new De("MALFORMED_JSON","Expected JSON string");let t=0,n=!1,r=!1;for(let s=0;s<i.length;s++){let o=i.charCodeAt(s);if(n){r?r=!1:o===92?r=!0:o===34&&(n=!1);continue}if(o===34)n=!0;else if(o===123||o===91){if(t++,t>e)throw new De("NESTING_TOO_DEEP",`JSON nesting depth exceeds maximum allowed depth of ${e}`,{maxDepth:e})}else(o===125||o===93)&&t--}}function ts(i,{maxDepth:e=32,maxArrayLength:t=4096,maxObjectKeys:n=512,rejectHostileKeys:r=!0}={},s=0){if(s>e)throw new De("NESTING_TOO_DEEP",`Data nesting depth exceeds maximum allowed depth of ${e}`,{maxDepth:e});if(i===null||typeof i=="boolean"||typeof i=="string")return i;if(typeof i=="number"){if(!Number.isFinite(i))throw new De("NON_FINITE_NUMBER","Save data contains non-finite numeric value");return Object.is(i,-0)?0:i}if(Array.isArray(i)){if(i.length>t)throw new De("ARRAY_TOO_LARGE",`Array length ${i.length} exceeds limit of ${t}`,{length:i.length,limit:t});let o=new Array(i.length);for(let a=0;a<i.length;a++)o[a]=ts(i[a],{maxDepth:e,maxArrayLength:t,maxObjectKeys:n,rejectHostileKeys:r},s+1);return o}if(typeof i=="object"){let o=Object.getOwnPropertyNames(i);if(o.length>n)throw new De("OBJECT_TOO_LARGE",`Object key count ${o.length} exceeds limit of ${n}`,{count:o.length,limit:n});let a={};for(let c=0;c<o.length;c++){let l=o[c];if(D0.has(l)){if(r)throw new De("HOSTILE_PROPERTY",`Forbidden property name "${l}" detected in save payload`,{property:l});continue}let h=ts(i[l],{maxDepth:e,maxArrayLength:t,maxObjectKeys:n,rejectHostileKeys:r},s+1);h!==void 0&&Object.defineProperty(a,l,{value:h,writable:!0,enumerable:!0,configurable:!0})}return a}throw new De("UNSUPPORTED_TYPE",`Unsupported value type "${typeof i}" in save data`)}function O0(i,e={}){let t=e.maxBytes??4194304,n=e.maxDepth??32;if(typeof i!="string")throw new De("MALFORMED_JSON","Save payload must be a JSON string");let r=Ol(i);if(r>t)throw new De("SAVE_TOO_LARGE",`Save payload (${r} bytes) exceeds limit of ${t} bytes`,{byteLength:r,maxBytes:t});FM(i,n);let s;try{s=JSON.parse(i)}catch(o){throw new De("MALFORMED_JSON",`Malformed JSON: ${o.message}`)}return ts(s,{maxDepth:n,rejectHostileKeys:e.rejectHostileKeys!==!1})}function Ba(i){if(i===null)return"null";let e=typeof i;if(e==="boolean")return i?"true":"false";if(e==="number"){if(!Number.isFinite(i))throw new De("NON_FINITE_NUMBER","Cannot serialize non-finite number");return JSON.stringify(Object.is(i,-0)?0:i)}if(e==="string")return JSON.stringify(i);if(Array.isArray(i)){let t="[";for(let n=0;n<i.length;n++)n>0&&(t+=","),t+=Ba(i[n]);return t+"]"}if(e==="object"){let t=Object.keys(i).filter(r=>!D0.has(r)&&i[r]!==void 0).sort(),n="{";for(let r=0;r<t.length;r++)r>0&&(n+=","),n+=JSON.stringify(t[r])+":"+Ba(i[t[r]]);return n+"}"}throw new De("UNSUPPORTED_TYPE",`Cannot canonicalize value of type "${e}"`)}function zt(i,e,t=IM){if(typeof i!="string"||!t.test(i))throw new De("INVALID_ID",`Invalid identifier for ${e}: ${String(i).slice(0,64)}`,{label:e})}function Ni(i,e,t){if(i!=null){if(!Array.isArray(i)||i.length!==e||!i.every(n=>typeof n=="number"&&Number.isFinite(n)))throw new De("INVALID_VECTOR",`${t} must be a finite ${e}-element vector`,{label:t});return i.slice()}}function Jd(i,e,{deduplicate:t=!1}={}){if(!Array.isArray(i))throw new De("INVALID_FIELD",`${e} must be an array`,{label:e});if(i.length>256)throw new De("ARRAY_TOO_LARGE",`${e} exceeds maximum of 256 entries`,{label:e});let n=new Set,r=[];for(let s=0;s<i.length;s++){let o=i[s];if(zt(o,`${e}[${s}]`),n.has(o)){if(t)continue;throw new De("DUPLICATE_ENTRY",`Duplicate ID "${o}" in ${e}`,{label:e,item:o})}n.add(o),r.push(o)}return r}function PM(i){if(!i||typeof i!="object"||Array.isArray(i))throw new De("INVALID_FIELD","signals must be an object map");let e=Object.keys(i);if(e.length>256)throw new De("OBJECT_TOO_LARGE","signals map exceeds maximum allowed entries");let t={};for(let n of e){zt(n,`signals.${n}`);let r=i[n];if(!r||typeof r!="object"||Array.isArray(r))throw new De("INVALID_FIELD",`signals.${n} must be an object`);if(typeof r.state!="string"||!TM.has(r.state))throw new De("INVALID_SIGNAL_STATE",`Invalid signal state "${r.state}" for ${n}`,{sigId:n});let s={state:r.state};if(r.bearings!==void 0){if(!Array.isArray(r.bearings)||r.bearings.length>32)throw new De("INVALID_FIELD",`signals.${n}.bearings must be an array of <= 32 items`);s.bearings=r.bearings.map((o,a)=>{if(!o||typeof o!="object"||Array.isArray(o))throw new De("INVALID_FIELD",`signals.${n}.bearings[${a}] must be an object`);let c={origin:Ni(o.origin,3,`signals.${n}.bearings[${a}].origin`),dir:Ni(o.dir,3,`signals.${n}.bearings[${a}].dir`)};if(!c.origin||!c.dir)throw new De("INVALID_FIELD",`signals.${n}.bearings[${a}] requires origin and dir`);if(o.tick!==void 0){if(!Number.isInteger(o.tick)||o.tick<0)throw new De("INVALID_FIELD",`signals.${n}.bearings[${a}].tick must be a non-negative integer`);c.tick=o.tick}if(o.uncertaintyM!==void 0){if(typeof o.uncertaintyM!="number"||!Number.isFinite(o.uncertaintyM)||o.uncertaintyM<0)throw new De("INVALID_FIELD",`signals.${n}.bearings[${a}].uncertaintyM must be non-negative`);c.uncertaintyM=o.uncertaintyM}return c})}if(r.fix!==void 0&&(s.fix=Ni(r.fix,3,`signals.${n}.fix`)),r.inspection!==void 0){if(typeof r.inspection!="number"||!Number.isFinite(r.inspection)||r.inspection<0||r.inspection>1)throw new De("INVALID_FIELD",`signals.${n}.inspection must be in [0, 1]`);s.inspection=r.inspection}r.receipt!==void 0&&(zt(r.receipt,`signals.${n}.receipt`),s.receipt=r.receipt),t[n]=s}return t}function UM(i){if(i!==void 0){if(!Array.isArray(i))throw new De("INVALID_FIELD","flightRibbon must be an array");if(i.length>4096)throw new De("ARRAY_TOO_LARGE","flightRibbon exceeds 4096 samples");return i.map((e,t)=>{if(!e||typeof e!="object"||Array.isArray(e))throw new De("INVALID_FIELD",`flightRibbon[${t}] must be an object`);zt(e.sector,`flightRibbon[${t}].sector`);let n=Ni(e.pos,3,`flightRibbon[${t}].pos`);if(!n)throw new De("INVALID_FIELD",`flightRibbon[${t}].pos is required`);if(typeof e.t!="number"||!Number.isFinite(e.t)||e.t<0)throw new De("INVALID_FIELD",`flightRibbon[${t}].t must be a non-negative finite number`);let r={sector:e.sector,t:e.t,pos:n};return e.q!==void 0&&(r.q=Ni(e.q,4,`flightRibbon[${t}].q`)),r})}}function Vl(i,e={}){let t=ts(i,{rejectHostileKeys:!0});if(!t||typeof t!="object"||Array.isArray(t))throw new De("INVALID_STATE","Voyage state must be an object");if(t.format!==ql)throw new De("INVALID_FORMAT",`Unsupported voyage format "${t.format}"`,{format:t.format});if(typeof t.schema!="number"||!Number.isInteger(t.schema)||t.schema<1)throw new De("INVALID_SCHEMA",`Invalid schema version "${t.schema}"`,{schema:t.schema});if(t.schema>1)throw new Xo(t.schema,1);if(zt(t.content,"content"),!Number.isInteger(t.generator)||t.generator<1)throw new De("INVALID_FIELD","generator must be a positive integer");if(zt(t.slot,"slot",Wi),!Number.isInteger(t.revision)||t.revision<0)throw new De("INVALID_FIELD","revision must be a non-negative integer");if(!Number.isInteger(t.worldTick)||t.worldTick<0)throw new De("INVALID_FIELD","worldTick must be a non-negative integer");if(!t.anchor||typeof t.anchor!="object"||Array.isArray(t.anchor))throw new De("INVALID_ANCHOR","anchor must be an object");if(zt(t.anchor.id,"anchor.id"),typeof t.anchor.kind!="string"||!AM.has(t.anchor.kind))throw new De("INVALID_ANCHOR",`Invalid anchor kind "${t.anchor.kind}"`);if(zt(t.anchor.sector,"anchor.sector"),e.validSectors&&!e.validSectors.has(t.anchor.sector))throw new De("UNKNOWN_SECTOR",`Unknown sector "${t.anchor.sector}"`);let n={id:t.anchor.id,kind:t.anchor.kind,sector:t.anchor.sector};if(t.anchor.pos!==void 0&&(n.pos=Ni(t.anchor.pos,3,"anchor.pos")),t.anchor.vel!==void 0&&(n.vel=Ni(t.anchor.vel,3,"anchor.vel")),t.anchor.q!==void 0&&(n.q=Ni(t.anchor.q,4,"anchor.q")),!t.vessel||typeof t.vessel!="object"||Array.isArray(t.vessel))throw new De("INVALID_VESSEL","vessel must be an object");if(zt(t.vessel.hull,"vessel.hull"),typeof t.vessel.charge!="number"||!Number.isFinite(t.vessel.charge)||t.vessel.charge<0||t.vessel.charge>1)throw new De("INVALID_VESSEL","vessel.charge must be a finite number in [0, 1]");if(typeof t.vessel.assist!="boolean")throw new De("INVALID_VESSEL","vessel.assist must be a boolean");let r={hull:t.vessel.hull,charge:t.vessel.charge,assist:t.vessel.assist};if(t.vessel.jumps!==void 0){if(!Number.isInteger(t.vessel.jumps)||t.vessel.jumps<0)throw new De("INVALID_VESSEL","vessel.jumps must be a non-negative integer");r.jumps=t.vessel.jumps}t.vessel.targetId!==void 0&&t.vessel.targetId!==null&&(zt(t.vessel.targetId,"vessel.targetId"),r.targetId=t.vessel.targetId),t.vessel.pos!==void 0&&(r.pos=Ni(t.vessel.pos,3,"vessel.pos")),t.vessel.vel!==void 0&&(r.vel=Ni(t.vessel.vel,3,"vessel.vel")),t.vessel.q!==void 0&&(r.q=Ni(t.vessel.q,4,"vessel.q"));let s=!!e.deduplicateLists,o={format:ql,schema:1,content:t.content,generator:t.generator,slot:t.slot,revision:t.revision,worldTick:t.worldTick,anchor:n,vessel:r,signals:PM(t.signals??{}),receipts:Jd(t.receipts??[],"receipts",{deduplicate:s}),deltas:Jd(t.deltas??[],"deltas",{deduplicate:s}),hints:Jd(t.hints??[],"hints",{deduplicate:s})};return t.flightRibbon!==void 0&&(o.flightRibbon=UM(t.flightRibbon)),o}function V0(i,{migrations:e=new Map,targetVersion:t=1}={}){let n=ts(i,{rejectHostileKeys:!0});if(!n||typeof n!="object"||Array.isArray(n))throw new De("INVALID_STATE","Migration input must be an object");if(typeof n.schema!="number"||!Number.isInteger(n.schema)||n.schema<0)throw new De("INVALID_SCHEMA",`Invalid schema version "${n.schema}"`);if(n.schema>t)throw new Xo(n.schema,t);let r=n,s=n.schema;for(;s<t;){let o=e instanceof Map?e.get(s):e?.[s];if(typeof o!="function")throw new De("MIGRATION_MISSING",`No migration step registered from schema v${s} to v${s+1}`,{fromVersion:s,toVersion:s+1});let a=ts(o(structuredClone(r)),{rejectHostileKeys:!0});if(!a||typeof a!="object"||a.schema!==s+1)throw new De("MIGRATION_INVALID",`Migration step v${s} -> v${s+1} returned invalid schema`,{fromVersion:s,toVersion:s+1});r=a,s++}return Vl(r)}var Xa=class{constructor(e={}){this.mode=e.mode||"durable",this.reason=e.reason||"memory-adapter",this.stores=new Map;for(let t of RM)this.stores.set(t,new Map);this.closed=!1,this._failNextTx=null}async open(){this.closed=!1}async close(){this.closed=!0}injectNextWriteFailure(e){this._failNextTx=e||new Qt("INJECTED_CRASH","Simulated write interruption")}getRaw(e,t){let n=this.stores.get(e);return n?n.get(t):void 0}setRaw(e,t,n){let r=this.stores.get(e);if(!r)throw new Error(`Unknown store: ${e}`);r.set(t,n)}deleteRaw(e,t){let n=this.stores.get(e);n&&n.delete(t)}async runTransaction(e,t,n){if(this.closed)throw new Qt("ADAPTER_CLOSED","Storage adapter is closed");let r=new Set(e),s=new Map;if(t==="readwrite")for(let a of r){let c=this.stores.get(a),l=new Map;for(let[h,u]of c.entries())l.set(h,structuredClone(u));s.set(a,l)}let o={get:async(a,c)=>{if(!r.has(a))throw new Error(`Store "${a}" not in transaction`);let l=this.stores.get(a).get(c);return l===void 0?void 0:structuredClone(l)},put:async(a,c,l)=>{if(t!=="readwrite")throw new Error("Cannot write in readonly transaction");if(!r.has(a))throw new Error(`Store "${a}" not in transaction`);let h=l??NM(a,c);this.stores.get(a).set(h,structuredClone(c))},delete:async(a,c)=>{if(t!=="readwrite")throw new Error("Cannot delete in readonly transaction");if(!r.has(a))throw new Error(`Store "${a}" not in transaction`);this.stores.get(a).delete(c)},getAll:async a=>{if(!r.has(a))throw new Error(`Store "${a}" not in transaction`);return Array.from(this.stores.get(a).values(),c=>structuredClone(c))}};try{let a=await n(o);if(t==="readwrite"&&this._failNextTx){let c=this._failNextTx;throw this._failNextTx=null,c}return a}catch(a){if(t==="readwrite")for(let[c,l]of s.entries())this.stores.set(c,l);throw a}}};function NM(i,e){return i==="heads"||i==="intents"?e.slot:e.key}var jd=class{constructor(e={}){this.dbName=e.dbName||C0,this.dbVersion=e.dbVersion||1,this.idb=e.indexedDB||(typeof globalThis<"u"?globalThis.indexedDB:null),this.mode="durable",this.reason="indexeddb",this.db=null}async open(){if(!this.db){if(!this.idb||typeof this.idb.open!="function")throw new Qt("IDB_UNAVAILABLE","IndexedDB is not available in this environment");this.db=await new Promise((e,t)=>{let n;try{n=this.idb.open(this.dbName,this.dbVersion)}catch(r){t(new Qt("STORAGE_BLOCKED",`IndexedDB open failed: ${r.message}`));return}n.onupgradeneeded=()=>{let r=n.result;r.objectStoreNames.contains("heads")||r.createObjectStore("heads",{keyPath:"slot"}),r.objectStoreNames.contains("generations")||r.createObjectStore("generations",{keyPath:"key"}),r.objectStoreNames.contains("intents")||r.createObjectStore("intents",{keyPath:"slot"}),r.objectStoreNames.contains("receipts")||r.createObjectStore("receipts",{keyPath:"key"}),r.objectStoreNames.contains("settings")||r.createObjectStore("settings",{keyPath:"key"})},n.onsuccess=()=>e(n.result),n.onerror=()=>t(new Qt("STORAGE_BLOCKED",n.error?.message||"IndexedDB open error")),n.onblocked=()=>t(new Qt("STORAGE_BLOCKED","IndexedDB upgrade blocked by another tab"))})}}async close(){this.db&&(this.db.close(),this.db=null)}async runTransaction(e,t,n){return this.db||await this.open(),await new Promise((r,s)=>{let o;try{o=this.db.transaction(e,t)}catch(d){s(new Qt("TX_OPEN_FAILED",d.message));return}let a,c=null,l=!1,h=d=>new Promise((m,v)=>{d.onsuccess=()=>m(d.result),d.onerror=()=>v(d.error||new Error("IndexedDB request failed"))}),u={get:(d,m)=>h(o.objectStore(d).get(m)),put:(d,m)=>h(o.objectStore(d).put(m)),delete:(d,m)=>h(o.objectStore(d).delete(m)),getAll:d=>h(o.objectStore(d).getAll())};o.oncomplete=()=>{l||(l=!0,c?s(c):r(a))},o.onabort=()=>{l||(l=!0,s(c||new Qt("TX_ABORTED",o.error?.message||"IndexedDB transaction aborted")))},o.onerror=()=>{l||(l=!0,s(c||new Qt("TX_ERROR",o.error?.message||"IndexedDB transaction error")))},Promise.resolve().then(()=>n(u)).then(d=>{a=d}).catch(d=>{c=d;try{o.abort()}catch{}})})}};function HM(){return`w-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`}function Qr(i,e){return`${i}:${e}`}function q0(i,e){return`${i}:${e}`}var Dl=class{constructor(e={}){this.defaultSlot=e.defaultSlot||"pilot-01",this.dbName=e.dbName||C0,this.writerId=e.writerId||HM(),this.migrations=e.migrations||new Map,this.validSectors=e.validSectors||null,this.onStatusChange=typeof e.onStatusChange=="function"?e.onStatusChange:null,this._customAdapter=e.adapter||null,this._protocolOverride=e.protocol??null,this._idbOverride=e.indexedDB??null,this._allowFileIndexedDB=!!e.allowFileIndexedDB,this.adapter=null,this.mode="session-only",this.persistenceReason="uninitialized",this.status="idle",this._initialized=!1,this._knownRevisions=new Map}get persistenceMode(){return this.mode}_emitStatus(e,t={}){this.status=e,this.onStatusChange&&this.onStatusChange({status:e,mode:this.mode,reason:this.persistenceReason,...t})}async init(){if(this._initialized&&this.adapter)return{mode:this.mode,reason:this.persistenceReason};if(this._customAdapter)return this.adapter=this._customAdapter,await this.adapter.open(),this.mode=this.adapter.mode||"durable",this.persistenceReason=this.adapter.reason||"custom-adapter",this._initialized=!0,this._emitStatus(this.mode==="session-only"?"temporary":"idle"),{mode:this.mode,reason:this.persistenceReason};if((this._protocolOverride!==null?this._protocolOverride:typeof globalThis<"u"&&globalThis.location?globalThis.location.protocol:"")==="file:"&&!this._allowFileIndexedDB)return this.adapter=new Xa({mode:"session-only",reason:"file-protocol"}),await this.adapter.open(),this.mode="session-only",this.persistenceReason="file-protocol",this._initialized=!0,this._emitStatus("temporary"),{mode:this.mode,reason:this.persistenceReason};let t=this._idbOverride!==null?this._idbOverride:typeof globalThis<"u"?globalThis.indexedDB:null;if(!t)return this.adapter=new Xa({mode:"session-only",reason:"indexeddb-unavailable"}),await this.adapter.open(),this.mode="session-only",this.persistenceReason="indexeddb-unavailable",this._initialized=!0,this._emitStatus("temporary"),{mode:this.mode,reason:this.persistenceReason};let n=new jd({dbName:this.dbName,indexedDB:t});try{await n.open(),this.adapter=n,this.mode="durable",this.persistenceReason="indexeddb",this._initialized=!0,this._emitStatus("idle")}catch{this.adapter=new Xa({mode:"session-only",reason:"storage-blocked"}),await this.adapter.open(),this.mode="session-only",this.persistenceReason="storage-blocked",this._initialized=!0,this._emitStatus("temporary")}return{mode:this.mode,reason:this.persistenceReason}}async close(){this.adapter&&await this.adapter.close(),this._initialized=!1}getKnownRevision(e=this.defaultSlot){return this._knownRevisions.get(e)??0}async listSlots(){return await this.init(),(await this.adapter.runTransaction(["heads"],"readonly",t=>t.getAll("heads"))).map(t=>({slot:t.slot,headRevision:t.headRevision,generations:Array.isArray(t.generations)?t.generations.slice():[],updatedAt:t.updatedAt})).sort((t,n)=>t.slot.localeCompare(n.slot))}async _prepareGeneration(e,t,n,r={}){zt(e,"slot",Wi);let s=Vl({...t,format:ql,schema:1,slot:e,revision:n},{validSectors:this.validSectors,deduplicateLists:!!r.deduplicateLists}),o=Ba(s),a=Ol(o);if(a>4194304)throw new De("SAVE_TOO_LARGE",`Serialized voyage (${a} bytes) exceeds limit of 4194304 bytes`,{byteLength:a,maxBytes:4194304});let c=await kl(o);return{state:s,payloadJson:o,byteLength:a,sha256:c}}async _verifyGenerationRecord(e,t,n){if(!n||typeof n.payloadJson!="string"||typeof n.sha256!="string")return{ok:!1,reason:"missing-record"};if(!Wd.test(n.sha256))return{ok:!1,reason:"invalid-checksum-format"};let r=await kl(n.payloadJson);if(r!==n.sha256)return{ok:!1,reason:"checksum-mismatch",expected:n.sha256,actual:r};try{let s=O0(n.payloadJson,{maxBytes:4194304,maxDepth:32}),o=Vl(s,{validSectors:this.validSectors});return o.slot!==e||o.revision!==t?{ok:!1,reason:"metadata-mismatch"}:{ok:!0,state:o,sha256:r,byteLength:n.byteLength??Ol(n.payloadJson)}}catch(s){return{ok:!1,reason:s.code||"validation-failed",message:s.message}}}async save(e,t,n={}){await this.init();let r=e||t?.slot||this.defaultSlot;zt(r,"slot",Wi);let s=n.expectedRevision!==void 0?n.expectedRevision:this.getKnownRevision(r);if(!Number.isInteger(s)||s<0)throw new De("INVALID_REVISION","expectedRevision must be a non-negative integer");let o=s+1;this._emitStatus("pending",{slot:r,revision:o});let a;try{a=await this._prepareGeneration(r,t,o,n)}catch(d){throw this._emitStatus("failed",{slot:r,error:d.code}),d}let c=new Date().toISOString(),l={key:Qr(r,o),slot:r,revision:o,sha256:a.sha256,payloadJson:a.payloadJson,byteLength:a.byteLength,savedAt:c};try{await this.adapter.runTransaction(["heads","generations"],"readwrite",async d=>{let m=await d.get("heads",r),v=m?m.headRevision:0;if(v!==s)throw new Cl(r,s,v);await d.put("generations",l);let y=Array.isArray(m?.generations)?m.generations:[],f=[o,...y.filter(M=>M!==o)].sort((M,b)=>b-M),p=f.slice(0,3),_=f.slice(3);for(let M of _)await d.delete("generations",Qr(r,M));await d.put("heads",{slot:r,headRevision:o,generations:p,updatedAt:c,writerId:this.writerId})})}catch(d){throw this._emitStatus("failed",{slot:r,error:d.code}),d}let h=await this.adapter.runTransaction(["generations"],"readonly",d=>d.get("generations",Qr(r,o))),u=await this._verifyGenerationRecord(r,o,h);if(!u.ok||u.sha256!==a.sha256)throw this._emitStatus("failed",{slot:r,error:"READBACK_FAILED"}),new es("READBACK_FAILED",`Post-commit readback verification failed for ${r} rev ${o}`,{slot:r,revision:o,reason:u.reason});return this._knownRevisions.set(r,o),this._emitStatus(this.mode==="session-only"?"temporary":"saved",{slot:r,revision:o}),{ok:!0,slot:r,revision:o,sha256:u.sha256,byteLength:u.byteLength,state:u.state,mode:this.mode}}async load(e=this.defaultSlot){await this.init(),zt(e,"slot",Wi);let{head:t,records:n}=await this.adapter.runTransaction(["heads","generations"],"readonly",async o=>{let a=await o.get("heads",e);if(!a)return{head:null,records:[]};let c=Array.isArray(a.generations)&&a.generations.length?[...a.generations].sort((h,u)=>u-h):[a.headRevision],l=[];for(let h of c){let u=await o.get("generations",Qr(e,h));l.push({revision:h,record:u})}return{head:a,records:l}});if(!t)return this._knownRevisions.set(e,0),null;let r=[],s=[];for(let{revision:o,record:a}of n){let c=await this._verifyGenerationRecord(e,o,a);if(c.ok)return this._knownRevisions.set(e,t.headRevision),{slot:e,revision:o,headRevision:t.headRevision,sha256:c.sha256,byteLength:c.byteLength,state:c.state,recovered:r.length>0,droppedRevisions:r,corruptedReasons:s,mode:this.mode};r.push(o),s.push({revision:o,reason:c.reason,message:c.message})}throw new es("ALL_GENERATIONS_CORRUPTED",`All ${n.length} retained generations for slot "${e}" failed integrity checks`,{slot:e,headRevision:t.headRevision,droppedRevisions:r,corruptedReasons:s})}async forkSlot(e,t){await this.init(),zt(t,"newSlot",Wi);let n;if(typeof e=="string"){let r=await this.load(e);if(!r)throw new Qt("SLOT_NOT_FOUND",`Source slot "${e}" does not exist`);n=r.state}else n=e;return await this.save(t,{...n,slot:t},{expectedRevision:0})}async beginIntent(e,t,n={},r={}){if(await this.init(),zt(e,"intentId"),typeof t!="string"||!SM.has(t))throw new De("INVALID_INTENT_KIND",`Unsupported intent kind "${t}"`);let s=ts(n||{},{rejectHostileKeys:!0}),o=r.slot||s.slot||this.defaultSlot;zt(o,"slot",Wi);let a=await this.load(o);if(!a&&s.departureState){let u=await this.save(o,s.departureState,{expectedRevision:0});a={revision:u.revision,headRevision:u.revision,state:u.state}}if(!a)throw new Qt("NO_DEPARTURE_STATE",`Cannot begin intent "${e}": slot "${o}" has no persisted safe departure state`);let c=q0(o,e),l=new Date().toISOString();return await this.adapter.runTransaction(["intents","receipts"],"readwrite",async u=>{let d=await u.get("receipts",c);if(d)return{status:"already-committed",duplicate:!0,slot:o,intentId:e,kind:d.kind,arrivalRevision:d.arrivalRevision,receipt:d};let m=await u.get("intents",o);if(m&&m.status==="pending"&&m.intentId!==e)throw new Qt("INTENT_IN_PROGRESS",`Pending intent "${m.intentId}" is already active on slot "${o}"`,{slot:o,activeIntentId:m.intentId});let v={slot:o,intentId:e,kind:t,status:"pending",departureRevision:a.revision,departureHeadRevision:a.headRevision,departureAnchor:structuredClone(a.state.anchor),payload:s,createdAt:l,committedAt:null,arrivalRevision:null};return await u.put("intents",v),{status:"pending",duplicate:!1,slot:o,intentId:e,kind:t,departureRevision:a.revision,departureAnchor:v.departureAnchor}})}async commitIntent(e,t,n={}){if(await this.init(),zt(e,"intentId"),!t||typeof t!="object")throw new De("INVALID_STATE","commitIntent requires a valid nextState object");let r=n.slot||t.slot||this.defaultSlot;zt(r,"slot",Wi);let s=q0(r,e),o=await this.adapter.runTransaction(["receipts"],"readonly",f=>f.get("receipts",s));if(o){let f=await this.load(r);return{status:"already-committed",duplicate:!0,slot:r,intentId:e,kind:o.kind,revision:o.arrivalRevision,state:f?f.state:null,rewardsApplied:!1}}let a=await this.adapter.runTransaction(["intents"],"readonly",f=>f.get("intents",r));if(!a||a.intentId!==e||a.status!=="pending")throw new Qt("INTENT_NOT_FOUND",`No matching pending intent "${e}" on slot "${r}"`,{slot:r,intentId:e});let c=n.expectedRevision!==void 0?n.expectedRevision:this.getKnownRevision(r),l=c+1,h=await this._prepareGeneration(r,t,l,{deduplicateLists:!0}),u=new Date().toISOString(),d={key:Qr(r,l),slot:r,revision:l,sha256:h.sha256,payloadJson:h.payloadJson,byteLength:h.byteLength,savedAt:u},m={key:s,slot:r,intentId:e,kind:a.kind,departureRevision:a.departureRevision,arrivalRevision:l,appliedAt:u};await this.adapter.runTransaction(["heads","generations","intents","receipts"],"readwrite",async f=>{let p=await f.get("receipts",s);if(p)throw new Qt("DUPLICATE_INTENT",`Intent "${e}" was already committed`,{receipt:p});let _=await f.get("intents",r);if(!_||_.intentId!==e||_.status!=="pending")throw new Qt("INTENT_NOT_FOUND",`Pending intent "${e}" missing during commit`);let M=await f.get("heads",r),b=M?M.headRevision:0;if(b!==c)throw new Cl(r,c,b);await f.put("generations",d);let A=Array.isArray(M?.generations)?M.generations:[],R=[l,...A.filter(g=>g!==l)].sort((g,x)=>x-g),I=R.slice(0,3),T=R.slice(3);for(let g of T)await f.delete("generations",Qr(r,g));await f.put("heads",{slot:r,headRevision:l,generations:I,updatedAt:u,writerId:this.writerId}),await f.put("receipts",m),await f.put("intents",{..._,status:"committed",committedAt:u,arrivalRevision:l,arrivalAnchor:structuredClone(h.state.anchor)})});let v=await this.adapter.runTransaction(["generations"],"readonly",f=>f.get("generations",Qr(r,l))),y=await this._verifyGenerationRecord(r,l,v);if(!y.ok||y.sha256!==h.sha256)throw new es("READBACK_FAILED",`Post-commit intent readback failed for ${r} rev ${l}`,{slot:r,intentId:e,revision:l});return this._knownRevisions.set(r,l),this._emitStatus(this.mode==="session-only"?"temporary":"saved",{slot:r,revision:l,intentId:e}),{status:"committed",duplicate:!1,slot:r,intentId:e,kind:a.kind,revision:l,sha256:y.sha256,state:y.state,rewardsApplied:!0}}async acknowledgeIntent(e,t=this.defaultSlot){await this.init(),await this.adapter.runTransaction(["intents"],"readwrite",async n=>{let r=await n.get("intents",t);r&&r.intentId===e&&r.status==="committed"&&await n.delete("intents",t)})}async recover(e=this.defaultSlot){await this.init(),zt(e,"slot",Wi);let t=await this.adapter.runTransaction(["intents"],"readonly",r=>r.get("intents",e));if(t&&t.status==="pending"){let r=null,s=await this.adapter.runTransaction(["generations"],"readonly",a=>a.get("generations",Qr(e,t.departureRevision))),o=await this._verifyGenerationRecord(e,t.departureRevision,s);if(o.ok){let a=await this.adapter.runTransaction(["heads"],"readonly",c=>c.get("heads",e));this._knownRevisions.set(e,a?a.headRevision:t.departureRevision),r={revision:t.departureRevision,sha256:o.sha256,state:o.state,recovered:!1,droppedRevisions:[]}}else r=await this.load(e);return await this.adapter.runTransaction(["intents"],"readwrite",a=>a.delete("intents",e)),{action:"rolled-back",slot:e,intentId:t.intentId,kind:t.kind,revision:r?r.revision:0,anchor:r?r.state.anchor:t.departureAnchor,state:r?r.state:null,rewardsApplied:!1,recovered:!!r?.recovered,mode:this.mode}}if(t&&t.status==="committed"){let r=await this.load(e);return await this.adapter.runTransaction(["intents"],"readwrite",s=>s.delete("intents",e)),{action:"resumed-arrival",slot:e,intentId:t.intentId,kind:t.kind,revision:r?r.revision:t.arrivalRevision,anchor:r?r.state.anchor:t.arrivalAnchor,state:r?r.state:null,rewardsApplied:!0,duplicate:!1,recovered:!!r?.recovered,mode:this.mode}}let n=await this.load(e);return n?{action:n.recovered?"recovered-generation":"clean",slot:e,intentId:null,kind:null,revision:n.revision,anchor:n.state.anchor,state:n.state,rewardsApplied:!1,recovered:n.recovered,droppedRevisions:n.droppedRevisions,mode:this.mode}:{action:"empty",slot:e,intentId:null,kind:null,revision:0,anchor:null,state:null,rewardsApplied:!1,recovered:!1,mode:this.mode}}async exportSave(e=this.defaultSlot){await this.init();let t=await this.load(e);if(!t)throw new Qt("SLOT_NOT_FOUND",`Cannot export missing slot "${e}"`);let n=t.state,r=Ba(n),s=await kl(r),o={slot:n.slot,revision:n.revision,sector:n.anchor.sector,anchorId:n.anchor.id,anchorKind:n.anchor.kind,worldTick:n.worldTick,receiptCount:n.receipts.length,deltaCount:n.deltas.length,hintCount:n.hints.length},a={envelope:$0,envelopeVersion:1,exportedAt:new Date().toISOString(),summary:o,sha256:s,voyage:n},c=JSON.stringify(a,null,2),l=Ol(c);if(l>4194304)throw new De("SAVE_TOO_LARGE","Exported JSON exceeds 4194304 bytes");return{json:c,sha256:s,byteLength:l,summary:o,envelope:a}}async importSave(e,t={}){await this.init();let n=O0(e,{maxBytes:4194304,maxDepth:32,rejectHostileKeys:!0});if(!n||typeof n!="object"||Array.isArray(n))throw new De("INVALID_ENVELOPE","Import payload must be a JSON object");let r,s,o=null;if(n.envelope===$0){if(typeof n.envelopeVersion!="number"||!Number.isInteger(n.envelopeVersion)||n.envelopeVersion<1)throw new De("INVALID_ENVELOPE","Invalid export envelope version");if(n.envelopeVersion>1)throw new Xo(n.envelopeVersion,1);if(typeof n.sha256!="string"||!Wd.test(n.sha256))throw new es("CHECKSUM_MISSING","Export envelope is missing a valid SHA-256 checksum");if(!n.voyage||typeof n.voyage!="object"||Array.isArray(n.voyage))throw new De("INVALID_ENVELOPE","Export envelope is missing voyage payload");r=n.voyage,s=n.sha256,o=typeof n.exportedAt=="string"?n.exportedAt:null}else if(n.format===ql){if(typeof n.sha256!="string"||!Wd.test(n.sha256))throw new es("CHECKSUM_MISSING","Import payload requires a valid SHA-256 checksum");s=n.sha256;let{sha256:v,...y}=n;r=y}else throw new De("INVALID_FORMAT","Unrecognized save file format");if(typeof r.schema=="number"&&r.schema>1)throw new Xo(r.schema,1);let a=await kl(Ba(r));if(a!==s)throw new es("CHECKSUM_MISMATCH","Save file checksum verification failed \u2014 file was modified or corrupted",{expected:s,actual:a});let c=r.schema<1?V0(r,{migrations:t.migrations||this.migrations}):Vl(r,{validSectors:this.validSectors}),l=t.targetSlot||c.slot||this.defaultSlot;zt(l,"targetSlot",Wi);let h={slot:l,sourceSlot:c.slot,sourceRevision:c.revision,sector:c.anchor.sector,anchorId:c.anchor.id,anchorKind:c.anchor.kind,worldTick:c.worldTick,receiptCount:c.receipts.length,deltaCount:c.deltas.length,exportedAt:o,sha256:a};if(t.previewOnly)return{ok:!0,preview:!0,summary:h,state:c};let u=await this.adapter.runTransaction(["heads"],"readonly",v=>v.get("heads",l)),d=t.expectedRevision!==void 0?t.expectedRevision:u?u.headRevision:0,m=await this.save(l,{...c,slot:l},{expectedRevision:d});return{ok:!0,preview:!1,slot:l,revision:m.revision,sha256:m.sha256,summary:h,state:m.state,mode:this.mode}}async migrateIntoNewSlot(e,t,n={}){await this.init(),zt(t,"newSlot",Wi);let r=V0(e,{migrations:n.migrations||this.migrations,targetVersion:1});return await this.save(t,{...r,slot:t},{expectedRevision:0})}async saveSettings(e,t="default"){await this.init(),zt(t,"settings.key");let n=ts(e,{rejectHostileKeys:!0}),r=new Date().toISOString();return await this.adapter.runTransaction(["settings"],"readwrite",s=>s.put("settings",{key:t,value:n,updatedAt:r})),{ok:!0,key:t,updatedAt:r,mode:this.mode}}async loadSettings(e="default"){await this.init(),zt(e,"settings.key");let t=await this.adapter.runTransaction(["settings"],"readonly",n=>n.get("settings",e));return t?t.value:null}};function B0(i){let e=[],t=0;function n(){if(i){if(!e.length){i.hidden=!0,i.textContent="";return}i.hidden=!1,i.innerHTML=e.map(a=>`<div class="cap-line ${a.kind||"info"}"><span>${a.tag}</span>${a.text}</div>`).join("")}}function r(a,{tag:c="COMMS",kind:l="info",durationMs:h=3400,dedupeKey:u=null}={}){if(!a)return;let d=performance.now();if(u){let m=e.find(v=>v.dedupeKey===u);if(m){m.text=a,m.expires=d+h,n();return}}for(e.push({id:++t,tag:c,text:a,kind:l,dedupeKey:u,expires:d+h});e.length>3;)e.shift();n()}function s(){if(!e.length)return;let a=performance.now(),c=!1;for(let l=e.length-1;l>=0;l--)e[l].expires<=a&&(e.splice(l,1),c=!0);c&&n()}function o(){e.length=0,n()}return{push:r,tick:s,clear:o}}var Kd="arclight.settings.v1",X0=Object.freeze({graphicsTier:"compat",autoScale:!0,reducedMotion:!1,largeType:!1,highContrast:!1,captions:!1,monoAudio:!1,volumes:{engine:.85,foley:.85,echo:.9,music:.75,alerts:.95,ui:.8}});function Y0(){let i={...X0,volumes:{...X0.volumes}};try{let r=typeof localStorage<"u"?localStorage.getItem(Kd):null;if(r){let s=JSON.parse(r);if(s&&typeof s=="object"){["compat","balanced","ultra"].includes(s.graphicsTier)&&(i.graphicsTier=s.graphicsTier);for(let o of["autoScale","reducedMotion","largeType","highContrast","captions","monoAudio"])typeof s[o]=="boolean"&&(i[o]=s[o]);if(s.volumes&&typeof s.volumes=="object")for(let o of Object.keys(i.volumes)){let a=s.volumes[o];typeof a=="number"&&Number.isFinite(a)&&(i.volumes[o]=Math.max(0,Math.min(1,a)))}}}}catch{}try{typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches&&(typeof localStorage>"u"||!localStorage.getItem(Kd))&&(i.reducedMotion=!0)}catch{}function e(){try{typeof localStorage<"u"&&localStorage.setItem(Kd,JSON.stringify(i))}catch{}}function t(){typeof document>"u"||!document.body||(document.body.classList.toggle("large-type",i.largeType),document.body.classList.toggle("high-contrast",i.highContrast),document.body.classList.toggle("reduced-motion",i.reducedMotion))}function n(r,s){r in i&&r!=="volumes"&&(i[r]=s,t(),e())}return{state:i,set:n,save:e,applyDOM:t}}var W0=Math.PI/180,uA=180/Math.PI,Bl=new E,$M=Object.freeze({kepler:{scenicBody:{id:"body.kepler",name:"Kepler",subtitle:"Ocean World",classification:"SCENIC BODY",landable:!1,color:"#70cfff",accent:"#2473c2",pos:[0,-7600,-17500],visualRadiusM:4600,safeEnvelopeM:6400,hasRings:!1},station:{id:"kepler.meridian",name:"Meridian",subtitle:"Truss Observatory \xB7 Dockable",pos:[-3920,560,-8200]},sites:[{id:"kepler.silent-relay",name:"Silent Relay",pos:[2400,360,-3900],main:!0,action:"Resolve two bearings and inspect split timestamps",effect:"repair-relay"},{id:"kepler.mirror-orchard",name:"Mirror Orchard",pos:[-15610,-3220,3800],main:!1,action:"Match drift and isolate the moving mirror return",effect:"open-mirror-lane"},{id:"kepler.nightline",name:"Nightline Array",pos:[3100,1700,22e3],main:!1,action:"Observe the array from behind station shadow",effect:"unlock-night-record"}]},vesper:{scenicBody:{id:"body.vesper",name:"Vesper",subtitle:"Ringed Giant",classification:"SCENIC BODY",landable:!1,color:"#ffc17f",accent:"#d98a3c",pos:[9500,-6400,-19200],visualRadiusM:5400,safeEnvelopeM:8600,hasRings:!0},station:{id:"vesper.spindle",name:"Spindle",subtitle:"Ice Stream Berth \xB7 Dockable",pos:[-6400,-920,-10200]},sites:[{id:"vesper.shepherd-gap",name:"Shepherd Gap",pos:[-7e3,1400,-23800],main:!0,action:"Time passage through the moving ice stream",effect:"predict-gaps"},{id:"vesper.glass-wake",name:"Glass Wake",pos:[5400,1500,16700],main:!1,action:"Follow a tender through reflected trails",effect:"unlock-tender-line"},{id:"vesper.long-shadow",name:"Long Shadow",pos:[13210,3700,-12090],main:!1,action:"Locate quiet receiver in the rotating lee",effect:"reveal-shadow-track"}]},umbra:{scenicBody:{id:"body.umbra",name:"Umbra",subtitle:"Iron Desert Primary",classification:"SCENIC BODY",landable:!1,color:"#ef8b88",accent:"#b84038",pos:[14800,-7200,-21e3],visualRadiusM:5200,safeEnvelopeM:7600,hasRings:!1},landableBody:{id:"body.nacre",name:"Nacre",subtitle:"Continuous Airless Moon",classification:"LANDABLE BODY",landable:!0,color:"#c7d5e8",accent:"#73e7ff",pos:[_t.x,_t.y,_t.z],radiusM:Mt,handoverAltM:dr},station:{id:"umbra.cairn",name:"Cairn",subtitle:"Low-Orbit Descent Depot \xB7 Dockable",nacreAnchor:"orbital-depot"},sites:[{id:"umbra.dust-choir",name:"Dust Choir",pos:[13700,4250,-15680],main:!1,action:"Separate drifting dust echo from ground return",effect:"reveal-slope-preview"},{id:"umbra.rim",name:"Rim Observatory",nacreAnchor:"rim-pad",landablePad:!0,main:!0,action:"Land on Nacre rim pad and transmit ground return",effect:"activate-surface-guide"},{id:"umbra.basin",name:"Shadow Basin",nacreAnchor:"shadow-basin",landablePad:!0,main:!1,action:"Fly canyon below receiver horizon and triangulate",effect:"record-basin-return"}]}}),kM=Object.freeze({kepler:[-6200,800,2600],vesper:[5600,1400,-3400],umbra:[400,-1200,-6800]});function fi(i,e,t){return Math.max(e,Math.min(t,i))}function L0(i,e=0){let t=Pn[i];return t?(ln(t.localPos,e,Bl),[Bl.x,Bl.y,Bl.z]):[_t.x,_t.y,_t.z]}function G0(i=Ut,e=0,t={}){let n=new Map,r=new Map;for(let s of i.sectors){let o=$M[s.id]||{},a=[];for(let l=0;l<s.gates.length;l++){let h=s.gates[l],u=i.sectors[h.toIndex],d={id:h.id,kind:"gate",name:`${u?u.gate:h.to} Gate`,shortLabel:u?`${u.gate.toUpperCase()} GATE`:h.id.toUpperCase(),subtitle:`Jump corridor \u2192 ${u?u.name:h.to}`,sectorId:s.id,sectorIndex:s.index,gateIndex:l,toSectorId:h.to,toSectorIndex:h.toIndex,pos:[h.pos.x,h.pos.y,h.pos.z],yaw:h.yaw,scale:h.scale,color:u?u.color:"#73e7ff",bodyClass:null,dockable:!1,landable:!1};a.push(d),r.set(d.id,d)}if(o.station){let l=o.station.nacreAnchor?L0(o.station.nacreAnchor,e):o.station.pos.slice(),h={id:o.station.id,kind:"station",name:o.station.name,shortLabel:o.station.name.toUpperCase(),subtitle:o.station.subtitle||"Dockable station",sectorId:s.id,sectorIndex:s.index,pos:l,nacreAnchor:o.station.nacreAnchor||null,color:"#ffb357",bodyClass:o.station.nacreAnchor?"LANDABLE BODY ORBIT":"ORBITAL STATION",dockable:!0,landable:!1};a.push(h),r.set(h.id,h)}if(Array.isArray(o.sites))for(let l of o.sites){let h=l.nacreAnchor?L0(l.nacreAnchor,e):l.pos.slice(),u=t[l.id]||{},d=u.state||"available",m={id:l.id,kind:l.landablePad?"pad":"site",name:l.name,shortLabel:l.name.toUpperCase(),subtitle:l.landablePad?"Nacre Surface Pad \xB7 Landable":l.main?"Primary Echo Lead":"Echo Survey Site",action:l.action||"",effect:l.effect||"",main:!!l.main,sectorId:s.id,sectorIndex:s.index,pos:h,nacreAnchor:l.nacreAnchor||null,signalState:d,uncertaintyM:typeof u.uncertaintyM=="number"?u.uncertaintyM:d==="available"?1400:d==="one-bearing"?680:0,color:l.landablePad?"#8ef5c8":"#73e7ff",bodyClass:l.landablePad?"LANDABLE BODY":null,dockable:!1,landable:!!l.landablePad};a.push(m),r.set(m.id,m)}let c=[];o.scenicBody&&c.push({...o.scenicBody,sectorId:s.id}),o.landableBody&&c.push({...o.landableBody,sectorId:s.id}),n.set(s.id,{id:s.id,index:s.index,name:s.name,gateLabel:s.gate,code:s.code,type:s.type,color:s.color,systemPos:kM[s.id]||[s.index*5e3-5e3,0,0],bodies:c,targets:a})}return{sectors:n,allTargets:r}}function z0(i,e="km"){let t=Math.max(0,Number.isFinite(i)?i:0),n=e==="m"?"m":"km";return n==="km"&&t<850?n="m":n==="m"&&t>1250&&(n="km"),{text:n==="km"?`${(t/1e3).toFixed(t>=1e5?1:2)} km`:`${Math.round(t)} m`,unit:n}}function OM(i){if(i==null||!Number.isFinite(i)||i<0)return"NO CLOSURE";if(i>3599)return"> 60m";let e=Math.round(i),t=Math.floor(e/60),n=e%60;return`${String(t).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function VM(i,e,t=null){if(!e)return{rangeM:null,closureMps:0,etaSec:null,remoteSector:!1};if(t&&t.targetId===e.id&&Number.isFinite(t.rangeM))return{rangeM:t.rangeM,closureMps:t.closureMps??0,etaSec:t.etaSec??null,remoteSector:!1};let n=i?.sectorId||"kepler";if(e.sectorId&&e.sectorId!==n)return{rangeM:null,closureMps:0,etaSec:null,remoteSector:!0};let r=i?.pos||[0,0,0],s=i?.vel||[0,0,0],o=e.pos||[0,0,0],a=o[0]-r[0],c=o[1]-r[1],l=o[2]-r[2],h=Math.hypot(a,c,l),u=h>1e-6?(s[0]*a+s[1]*c+s[2]*l)/h:0,d=u>1?h/u:null;return{rangeM:h,closureMps:u,etaSec:d,remoteSector:!1}}function fn(i,e,t,n){let r=i[0]-e.focus[0],s=i[1]-e.focus[1],o=i[2]-e.focus[2],a=Math.cos(e.yaw),c=Math.sin(e.yaw),l=r*a-o*c,h=r*c+o*a,u=s,d=Math.cos(e.pitch),m=Math.sin(e.pitch),v=u*d-h*m,y=u*m+h*d,f=e.distance-y,p=Math.min(t,n),_=(e.fovDeg??44)*W0,M=p*.52/Math.tan(_*.5),b=M/Math.max(200,e.distance),A=fi(e.orthoBlend??0,0,1);if(A<.995&&f<=20)return{x:t*.5,y:n*.5,depth:f,scale:0,visible:!1};let I=M/Math.max(20,f)*(1-A)+b*A,T=t*.5+l*I,g=n*.5-v*I;return{x:T,y:g,depth:f,scale:I,visible:Number.isFinite(T)&&Number.isFinite(g)&&I>0}}var qM=`
.al-holo-root{position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-height:400px;background:radial-gradient(ellipse at 50% 42%,#0c1f35 0%,#050d1a 62%,#02060e 100%);border:1px solid rgba(115,231,255,.26);border-radius:12px;overflow:hidden;color:#f2f8ff;font-family:Sans,'Space Grotesk',system-ui,sans-serif;user-select:none}
.al-holo-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:rgba(4,12,24,.88);border-bottom:1px solid rgba(115,231,255,.18);flex-wrap:wrap;z-index:2}
.al-holo-tabs,.al-holo-tools{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.al-holo-btn{appearance:none;background:rgba(16,36,58,.68);border:1px solid rgba(135,176,210,.28);color:#cbe0f5;border-radius:6px;padding:5px 9px;font:600 11px/1 Mono,'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:border-color .15s,background .15s,color .15s}
.al-holo-btn:hover{border-color:rgba(255,179,87,.72);color:#ffb357;background:rgba(30,52,78,.85)}
.al-holo-btn:focus-visible{outline:2px solid #ffb357;outline-offset:2px}
.al-holo-btn[aria-selected="true"],.al-holo-btn[aria-pressed="true"]{background:rgba(255,179,87,.18);border-color:#ffb357;color:#ffb357}
.al-holo-dot{width:7px;height:7px;border-radius:50%;display:inline-block}
.al-holo-stage{position:relative;flex:1 1 auto;min-height:240px;overflow:hidden}
.al-holo-canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.al-holo-canvas.dragging{cursor:grabbing}
.al-holo-canvas.hovering{cursor:pointer}
.al-holo-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:5px 10px;background:rgba(3,9,18,.9);border-top:1px solid rgba(115,231,255,.14);flex-wrap:wrap;z-index:2}
.al-holo-legend{pointer-events:none;font:500 10px/1.2 Mono,'IBM Plex Mono',monospace;letter-spacing:.05em;color:rgba(186,212,235,.82);white-space:nowrap}
.al-holo-hint{pointer-events:none;font:500 10px/1.2 Mono,'IBM Plex Mono',monospace;letter-spacing:.04em;color:rgba(160,192,220,.7);white-space:nowrap}
.al-holo-inspector{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;background:rgba(4,12,24,.94);border-top:1px solid rgba(115,231,255,.2);flex-wrap:wrap;z-index:2}
.al-holo-info{display:flex;flex-direction:column;gap:4px;min-width:200px;flex:1 1 240px}
.al-holo-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.al-holo-name{font:700 14px/1.2 Sans,sans-serif;color:#f2f8ff}
.al-holo-badge{font:600 10px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;padding:3px 6px;border-radius:4px;border:1px solid rgba(115,231,255,.35);color:#73e7ff;background:rgba(115,231,255,.1)}
.al-holo-badge.landable{border-color:rgba(142,245,200,.55);color:#8ef5c8;background:rgba(142,245,200,.14)}
.al-holo-badge.scenic{border-color:rgba(255,193,127,.45);color:#ffc17f;background:rgba(255,193,127,.1)}
.al-holo-badge.blocked{border-color:rgba(255,112,112,.7);color:#ff8f8f;background:rgba(255,80,80,.16)}
.al-holo-metrics{display:flex;gap:12px;flex-wrap:wrap;font:500 11px/1.3 Mono,monospace;color:#b4c6d6}
.al-holo-metrics strong{color:#f2f8ff;font-weight:600}
.al-holo-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.al-holo-cta{appearance:none;background:#ffb357;color:#111922;border:1px solid #ffb357;border-radius:6px;padding:7px 12px;font:700 11px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
.al-holo-cta:hover{background:#ffca86;border-color:#ffca86}
.al-holo-cta:focus-visible{outline:2px solid #73e7ff;outline-offset:2px}
.al-holo-sec-btn{appearance:none;background:rgba(115,231,255,.1);color:#d8f4ff;border:1px solid rgba(115,231,255,.34);border-radius:6px;padding:7px 10px;font:600 11px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
.al-holo-sec-btn:hover{border-color:#ffb357;color:#ffb357}
.al-holo-abort-btn{appearance:none;background:rgba(255,95,95,.18);color:#ffb0b0;border:1px solid rgba(255,110,110,.55);border-radius:6px;padding:7px 10px;font:600 11px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
`;function J0(i,e={}){if(!i||typeof i.appendChild!="function")throw new TypeError("createHolomap requires a valid DOM container element");let t=e.graph||Ut,n=!!e.reducedMotion,r=typeof e.onSelect=="function"?e.onSelect:null,s=typeof e.onAutopilot=="function"?e.onAutopilot:null,o=typeof e.onAbortRoute=="function"?e.onAbortRoute:null,a=typeof e.onTabChange=="function"?e.onTabChange:null,c=typeof e.initialSector=="number"?t.sectors[e.initialSector]?.id||"kepler":e.initialSector||"kepler",l=e.initialTab||c,h=e.initialMode==="flat"?"flat":"3d",u=0,d="km",m="km",v=!1,y=0,f={ship:{sectorId:c,pos:[0,0,0],vel:[0,0,0],headingDeg:0},nav:null,echo:{bearings:[],sites:{},constellations:[],activeSignalId:null},traffic:[],blockedRoute:null},p=G0(t,u,f.echo.sites),_=e.initialTargetId||p.sectors.get(c)?.targets[0]?.id||null,M=null,b=[],A=(X,G)=>{let Q=G==="flat";return X==="system"?{yaw:Q?0:-.34,pitch:Q?Math.PI*.5:.62,distance:20500,focus:[0,0,-2500],orthoBlend:Q?1:0,fovDeg:44}:{yaw:Q?0:-.46,pitch:Q?Math.PI*.5:.58,distance:28e3,focus:[0,0,-4500],orthoBlend:Q?1:0,fovDeg:44}},R=A(l,h),I={...R,focus:R.focus.slice()};i.innerHTML="";let T=i.ownerDocument.createElement("style");T.textContent=qM;let g=i.ownerDocument.createElement("div");g.className="al-holo-root",g.setAttribute("role","region"),g.setAttribute("aria-label","3D Holographic Tactical Star Chart");let x=i.ownerDocument.createElement("div");x.className="al-holo-bar";let S=i.ownerDocument.createElement("div");S.className="al-holo-tabs",S.setAttribute("role","tablist");let w=new Map,H=(X,G,Q=null)=>{let ue=i.ownerDocument.createElement("button");if(ue.type="button",ue.className="al-holo-btn",ue.setAttribute("role","tab"),ue.dataset.tab=X,Q){let le=i.ownerDocument.createElement("span");le.className="al-holo-dot",le.style.background=Q,ue.appendChild(le)}ue.appendChild(i.ownerDocument.createTextNode(G)),ue.addEventListener("click",()=>se(X)),S.appendChild(ue),w.set(X,ue)};H("system","System","#73e7ff");for(let X of t.sectors)H(X.id,X.gate,X.color);let O=i.ownerDocument.createElement("div");O.className="al-holo-tools";let k=i.ownerDocument.createElement("button");k.type="button",k.className="al-holo-btn",k.title="Toggle 3D Perspective / Flat 2D Orthographic Chart",k.addEventListener("click",()=>ne(h==="3d"?"flat":"3d"));let N=i.ownerDocument.createElement("button");N.type="button",N.className="al-holo-btn",N.textContent="\u2212",N.title="Zoom out",N.setAttribute("aria-label","Zoom out"),N.addEventListener("click",()=>B(1.28));let $=i.ownerDocument.createElement("button");$.type="button",$.className="al-holo-btn",$.textContent="+",$.title="Zoom in",$.setAttribute("aria-label","Zoom in"),$.addEventListener("click",()=>B(.78));let q=i.ownerDocument.createElement("button");q.type="button",q.className="al-holo-btn",q.textContent="Fit",q.title="Reset chart camera",q.addEventListener("click",()=>V()),O.append(k,N,$,q),x.append(S,O);let L=i.ownerDocument.createElement("div");L.className="al-holo-stage";let j=i.ownerDocument.createElement("canvas");j.className="al-holo-canvas",j.tabIndex=0,j.setAttribute("aria-label","Interactive tactical star chart canvas");let F=j.getContext("2d"),ce=i.ownerDocument.createElement("div");ce.className="al-holo-footer";let fe=i.ownerDocument.createElement("div");fe.className="al-holo-legend",fe.textContent="\u25C7 GATE  \u25A1 STATION  \u25B3 ECHO  \u25BD PAD  \u25B2 SHIP";let Z=i.ownerDocument.createElement("div");Z.className="al-holo-hint",Z.textContent="Drag orbit \xB7 Scroll zoom \xB7 Click select",ce.append(fe,Z),L.append(j);let te=i.ownerDocument.createElement("div");te.className="al-holo-inspector";let pe=i.ownerDocument.createElement("div");pe.className="al-holo-info";let ae=i.ownerDocument.createElement("div");ae.className="al-holo-title-row";let ye=i.ownerDocument.createElement("span");ye.className="al-holo-name";let Re=i.ownerDocument.createElement("span");Re.className="al-holo-badge";let me=i.ownerDocument.createElement("span");me.className="al-holo-badge",me.hidden=!0;let qe=i.ownerDocument.createElement("span");qe.className="al-holo-badge blocked",qe.hidden=!0,ae.append(ye,Re,me,qe);let Be=i.ownerDocument.createElement("div");Be.className="al-holo-metrics",pe.append(ae,Be);let at=i.ownerDocument.createElement("div");at.className="al-holo-actions";let z=i.ownerDocument.createElement("button");z.type="button",z.className="al-holo-sec-btn",z.textContent="Set Target",z.addEventListener("click",()=>{let X=K();X&&r&&r(X)});let vt=i.ownerDocument.createElement("button");vt.type="button",vt.className="al-holo-cta",vt.textContent="Engage Autopilot",vt.addEventListener("click",()=>{let X=K();X&&s&&s(X)});let Pe=i.ownerDocument.createElement("button");Pe.type="button",Pe.className="al-holo-abort-btn",Pe.textContent="Abort Route",Pe.hidden=!0,Pe.addEventListener("click",()=>{let X=K();o&&o(X)}),at.append(Pe,z,vt),te.append(pe,at),g.append(x,L,ce,te),i.append(T,g);let xe=640,he=360,Oe=1;function ie(){for(let[X,G]of w.entries())G.setAttribute("aria-selected",X===l?"true":"false");k.textContent=h==="3d"?"View: 3D":"View: Flat",k.setAttribute("aria-pressed",h==="flat"?"true":"false"),Z.textContent=h==="3d"?"Drag orbit \xB7 Shift-drag pan \xB7 Scroll zoom \xB7 Click select":"Flat 2D \xB7 Drag pan \xB7 Scroll zoom \xB7 Click select"}function V(){let X=A(l,h);I.yaw=X.yaw,I.pitch=X.pitch,I.distance=X.distance,I.focus=X.focus.slice(),I.orthoBlend=X.orthoBlend,n&&U(),Xe()}function U(){R.yaw=I.yaw,R.pitch=I.pitch,R.distance=I.distance,R.focus[0]=I.focus[0],R.focus[1]=I.focus[1],R.focus[2]=I.focus[2],R.orthoBlend=I.orthoBlend}function B(X){let G=l==="system"?6e3:1200,Q=l==="system"?46e3:88e3;I.distance=fi(I.distance*X,G,Q),n&&(R.distance=I.distance),Xe()}function ne(X){let G=X==="flat"?"flat":"3d";G!==h&&(h=G,h==="flat"?(I.pitch=Math.PI*.5,I.yaw=0,I.orthoBlend=1):(I.pitch=.58,I.yaw=-.44,I.orthoBlend=0),n&&U(),ie(),Xe())}function se(X){X!=="system"&&!p.sectors.has(X)||l!==X&&(l=X,V(),ie(),ge(),a&&a(l),Xe())}function K(){return _&&p.allTargets.has(_)?p.allTargets.get(_):(p.sectors.get(f.ship.sectorId)||p.sectors.values().next().value)?.targets[0]||null}function we(X,{notify:G=!0}={}){if(!p.allTargets.has(X))return null;_=X;let Q=p.allTargets.get(X);return ge(),Xe(),G&&r&&r(Q),Q}function ve(X,G){let Q=p.sectors.get(X);if(!Q)return null;let ue=Q.targets.find(C=>C.kind==="station");if(ue)return ue;let le=null,P=1/0;for(let C of Q.targets)if(C.kind==="gate"){let J=Math.hypot(C.pos[0]-G[0],C.pos[1]-G[1],C.pos[2]-G[2]);J<P&&(P=J,le=C)}return le}function ge(){let X=K();if(!X){ye.textContent="No Target Selected",Re.textContent="STANDBY",me.hidden=!0,qe.hidden=!0,Be.textContent="Select a gate, station, Echo site, or surface pad on the chart.";return}let G=p.sectors.get(X.sectorId),Q=VM(f.ship,X,f.nav),ue=f.blockedRoute&&(!f.blockedRoute.targetId||f.blockedRoute.targetId===X.id)?f.blockedRoute:null;ye.textContent=`${X.name} \xB7 ${G?G.code:X.sectorId.toUpperCase()}`,Re.textContent=X.kind==="gate"?"JUMP GATE":X.kind==="station"?"DOCKABLE STATION":X.kind==="pad"?"LANDABLE PAD":`ECHO \xB7 ${(X.signalState||"available").toUpperCase()}`,X.landable||X.sectorId==="umbra"&&X.nacreAnchor?(me.hidden=!1,me.className="al-holo-badge landable",me.textContent="LANDABLE BODY \xB7 NACRE"):G?.bodies?.[0]?(me.hidden=!1,me.className="al-holo-badge scenic",me.textContent=`${G.bodies[0].classification} \xB7 ${G.bodies[0].name}`):me.hidden=!0,ue?(qe.hidden=!1,qe.textContent=`BLOCKED \xB7 ${ue.reason}`,Pe.hidden=!1):(qe.hidden=!0,Pe.hidden=!0),Be.textContent="";let le=(C,J)=>{let W=i.ownerDocument.createElement("span");W.appendChild(i.ownerDocument.createTextNode(`${C} `));let D=i.ownerDocument.createElement("strong");D.textContent=J,W.appendChild(D),Be.appendChild(W)};if(Q.remoteSector)le("ROUTE",`CROSS-SECTOR (${G?.name||X.sectorId})`);else if(Q.rangeM!==null){let C=z0(Q.rangeM,m);m=C.unit;let J=Q.closureMps>=0?"+":"";le("RANGE",C.text),le("CLOSURE",`${J}${Math.round(Q.closureMps)} m/s`),le("ETA",OM(Q.etaSec))}if(X.uncertaintyM>0){let C=z0(X.uncertaintyM,"km");le("UNCERTAINTY",`\xB1${C.text}`)}let P=ve(X.sectorId,f.ship.pos);P&&le("SAFE STOP",P.name),ue?.stagingPoint&&le("STAGING",String(ue.stagingPoint))}function Ce(X,G,Q,{bg:ue="rgba(3,10,20,0.84)",border:le="rgba(115,231,255,0.45)",fg:P="#e9f6ff",font:C="600 9px Mono, monospace"}={}){F.save(),F.font=C;let W=F.measureText(Q).width+10,D=15,de=Math.round(X-W*.5),Ie=Math.round(G-D*.5);F.fillStyle=ue,F.strokeStyle=le,F.lineWidth=1,F.beginPath(),F.roundRect?F.roundRect(de,Ie,W,D,4):F.rect(de,Ie,W,D),F.fill(),F.stroke(),F.fillStyle=P,F.textAlign="center",F.textBaseline="middle",F.fillText(Q,X,G+.5),F.restore()}function re(X,G,Q,ue="",le="#f2f8ff",P=!1){F.save(),F.font=P?"700 11px Sans, sans-serif":"600 10px Sans, sans-serif";let C=F.measureText(Q).width;F.font="500 9px Mono, monospace";let J=ue?F.measureText(ue).width:0,W=Math.max(C,J)+12,D=ue?27:17,de=X+12,Ie=G-D*.5,Ne=de+W>xe-8?X-12-W:de,$e=fi(Ie,8,he-D-8);F.fillStyle=P?"rgba(18, 30, 46, 0.92)":"rgba(4, 12, 24, 0.82)",F.strokeStyle=P?"#ffb357":"rgba(115, 231, 255, 0.25)",F.lineWidth=P?1.25:1,F.beginPath(),F.roundRect?F.roundRect(Ne,$e,W,D,4):F.rect(Ne,$e,W,D),F.fill(),F.stroke(),F.fillStyle=P?"#ffb357":le,F.font=P?"700 11px Sans, sans-serif":"600 10px Sans, sans-serif",F.textAlign="left",F.textBaseline="top",F.fillText(Q,Ne+6,$e+3),ue&&(F.fillStyle="#9bb6cf",F.font="500 9px Mono, monospace",F.fillText(ue,Ne+6,$e+15)),F.restore()}function Fe(X,G,Q="rgba(115,231,255,0.28)"){if(R.orthoBlend>.96||Math.abs(X[1])<40)return;let ue=fn([X[0],0,X[2]],R,xe,he);ue.visible&&(F.save(),F.strokeStyle=Q,F.lineWidth=1,F.setLineDash([2,3]),F.beginPath(),F.moveTo(G.x,G.y),F.lineTo(ue.x,ue.y),F.stroke(),F.setLineDash([]),F.fillStyle=Q,F.beginPath(),F.arc(ue.x,ue.y,2,0,Math.PI*2),F.fill(),F.restore())}function Le(){let X=R.distance/4.2,G=[250,500,1e3,2e3,5e3,1e4,2e4],Q=G[G.length-1];for(let P of G)if(P>=X*.65){Q=P;break}d==="km"&&Q<850?d="m":d==="m"&&Q>1250&&(d="km");let ue=5,le=Q*ue;F.save(),F.strokeStyle="rgba(115, 231, 255, 0.09)",F.lineWidth=1;for(let P=0;P<12;P++){let C=P/12*Math.PI*2,J=fn([0,0,0],R,xe,he),W=fn([Math.cos(C)*le,0,Math.sin(C)*le],R,xe,he);J.visible&&W.visible&&(F.beginPath(),F.moveTo(J.x,J.y),F.lineTo(W.x,W.y),F.stroke())}for(let P=1;P<=ue;P++){let C=P*Q;F.strokeStyle=P===ue?"rgba(115, 231, 255, 0.22)":"rgba(115, 231, 255, 0.12)",F.beginPath();let J=64,W=!1;for(let de=0;de<=J;de++){let Ie=de/J*Math.PI*2,Ne=fn([Math.cos(Ie)*C,0,Math.sin(Ie)*C],R,xe,he);if(!Ne.visible){W=!1;continue}W?F.lineTo(Ne.x,Ne.y):(F.moveTo(Ne.x,Ne.y),W=!0)}F.stroke();let D=fn([C*.707,0,C*.707],R,xe,he);if(D.visible&&D.x>16&&D.x<xe-16&&D.y>16&&D.y<he-16){let de=d==="km"?`${(C/1e3).toFixed(C<1e3?1:0)} km`:`${C} m`;F.fillStyle="rgba(148, 186, 216, 0.56)",F.font="500 9px Mono, monospace",F.textAlign="left",F.textBaseline="middle",F.fillText(de,D.x+4,D.y)}}F.restore()}function ze(X){let G=fn(X.pos,R,xe,he);if(!G.visible)return;let Q=fi(X.visualRadiusM*G.scale,18,92),ue=fi(X.safeEnvelopeM*G.scale,Q+10,Q*1.55);F.save(),F.strokeStyle="rgba(255, 193, 127, 0.26)",F.lineWidth=1,F.setLineDash([4,4]),F.beginPath(),F.arc(G.x,G.y,ue,0,Math.PI*2),F.stroke(),F.setLineDash([]),X.hasRings&&(F.strokeStyle="rgba(255, 193, 127, 0.42)",F.lineWidth=2.2,F.beginPath(),F.ellipse(G.x,G.y,Q*1.72,Q*.48,-.32,0,Math.PI*2),F.stroke());let le=F.createRadialGradient(G.x-Q*.35,G.y-Q*.35,Q*.12,G.x,G.y,Q);le.addColorStop(0,X.color+"88"),le.addColorStop(.65,X.accent+"44"),le.addColorStop(1,"rgba(5, 12, 24, 0.72)"),F.fillStyle=le,F.beginPath(),F.arc(G.x,G.y,Q,0,Math.PI*2),F.fill(),F.strokeStyle=X.color+"99",F.lineWidth=1.25,F.stroke(),Ce(G.x,G.y-Q-12,`${X.name.toUpperCase()} \xB7 ${X.classification}`,{bg:"rgba(18, 15, 10, 0.86)",border:"rgba(255, 193, 127, 0.52)",fg:"#ffc17f"}),F.restore()}function be(X){let G=fn(X.pos,R,xe,he);if(!G.visible)return;let Q=fi(X.radiusM*G.scale,16,120),ue=fi((X.radiusM+X.handoverAltM)*G.scale,Q+10,Q*2.15);Fe(X.pos,G,"rgba(142, 245, 200, 0.3)"),F.save(),F.strokeStyle="rgba(142, 245, 200, 0.34)",F.lineWidth=1,F.setLineDash([5,4]),F.beginPath(),F.arc(G.x,G.y,ue,0,Math.PI*2),F.stroke(),F.setLineDash([]);let le=F.createRadialGradient(G.x-Q*.3,G.y-Q*.3,Q*.1,G.x,G.y,Q);le.addColorStop(0,"rgba(205, 232, 248, 0.52)"),le.addColorStop(.6,"rgba(84, 130, 168, 0.34)"),le.addColorStop(1,"rgba(8, 22, 36, 0.86)"),F.fillStyle=le,F.beginPath(),F.arc(G.x,G.y,Q,0,Math.PI*2),F.fill(),F.strokeStyle="rgba(142, 245, 200, 0.38)",F.lineWidth=1,F.beginPath(),F.arc(G.x,G.y,Q,0,Math.PI*2),F.stroke(),F.beginPath(),F.ellipse(G.x,G.y,Q,Q*.35,0,0,Math.PI*2),F.stroke(),F.beginPath(),F.ellipse(G.x,G.y,Q*.42,Q,0,0,Math.PI*2),F.stroke(),Ce(G.x,G.y+Q+14,"NACRE \xB7 LANDABLE BODY",{bg:"rgba(6, 28, 24, 0.92)",border:"rgba(142, 245, 200, 0.72)",fg:"#8ef5c8"}),F.restore()}function Ve(X){let G=Array.isArray(f.echo?.bearings)?f.echo.bearings:[],Q=Array.isArray(f.echo?.constellations)?f.echo.constellations:[];F.save();for(let ue of Q){if(ue.sectorId&&ue.sectorId!==X)continue;let le=fn(ue.from,R,xe,he),P=fn(ue.to,R,xe,he);!le.visible||!P.visible||(F.strokeStyle=ue.verified?"rgba(115, 231, 255, 0.75)":"rgba(255, 179, 87, 0.55)",F.lineWidth=ue.verified?1.8:1.25,F.setLineDash(ue.verified?[]:[4,5]),F.beginPath(),F.moveTo(le.x,le.y),F.lineTo(P.x,P.y),F.stroke())}for(let ue of G){if(ue.sectorId&&ue.sectorId!==X||!Array.isArray(ue.origin)||!Array.isArray(ue.dir))continue;let le=ue.lengthM||11e3,P=Math.hypot(ue.dir[0],ue.dir[1],ue.dir[2])||1,C=[ue.origin[0]+ue.dir[0]/P*le,ue.origin[1]+ue.dir[1]/P*le,ue.origin[2]+ue.dir[2]/P*le],J=fn(ue.origin,R,xe,he),W=fn(C,R,xe,he);!J.visible||!W.visible||(Fe(ue.origin,J,"rgba(115, 231, 255, 0.25)"),F.strokeStyle="rgba(115, 231, 255, 0.85)",F.lineWidth=1.6,F.setLineDash([7,4]),F.beginPath(),F.moveTo(J.x,J.y),F.lineTo(W.x,W.y),F.stroke(),F.setLineDash([]),F.fillStyle="#73e7ff",F.beginPath(),F.arc(J.x,J.y,3.2,0,Math.PI*2),F.fill())}F.restore()}function Ue(X,G,Q,ue){Fe(X.pos,G,Q?"rgba(255,179,87,0.45)":"rgba(115,231,255,0.22)"),F.save();let le=Q?"#ffb357":X.color;if(X.kind==="site"&&X.uncertaintyM>0&&X.signalState!=="filed"&&X.signalState!=="located"&&X.signalState!=="recorded"){let C=fi(X.uncertaintyM*G.scale,11,56);F.strokeStyle=Q?"rgba(255, 179, 87, 0.65)":"rgba(115, 231, 255, 0.45)",F.lineWidth=1.2,F.setLineDash([4,4]),F.beginPath(),F.arc(G.x,G.y,C,0,Math.PI*2),F.stroke(),F.setLineDash([])}(Q||ue)&&(F.strokeStyle=Q?"#ffb357":"rgba(255, 255, 255, 0.7)",F.lineWidth=Q?1.6:1,F.beginPath(),F.arc(G.x,G.y,Q?14:11,0,Math.PI*2),F.stroke()),F.strokeStyle=le,F.fillStyle=le,F.lineWidth=1.8,X.kind==="gate"?(F.beginPath(),F.moveTo(G.x,G.y-7.5),F.lineTo(G.x+7.5,G.y),F.lineTo(G.x,G.y+7.5),F.lineTo(G.x-7.5,G.y),F.closePath(),F.stroke(),F.beginPath(),F.arc(G.x,G.y,2.3,0,Math.PI*2),F.fill()):X.kind==="station"?(F.strokeRect(G.x-6.5,G.y-6.5,6.5*2,6.5*2),F.beginPath(),F.moveTo(G.x-3.5,G.y),F.lineTo(G.x+3.5,G.y),F.moveTo(G.x,G.y-3.5),F.lineTo(G.x,G.y+3.5),F.stroke()):X.kind==="pad"?(F.beginPath(),F.moveTo(G.x-6,G.y-5),F.lineTo(G.x,G.y+2),F.lineTo(G.x+6,G.y-5),F.moveTo(G.x-7,G.y+6),F.lineTo(G.x+7,G.y+6),F.stroke()):(F.beginPath(),F.moveTo(G.x,G.y-7),F.lineTo(G.x+7*.9,G.y+7*.7),F.lineTo(G.x-7*.9,G.y+7*.7),F.closePath(),(X.signalState==="filed"||X.signalState==="recorded")&&(F.fillStyle=le+"55",F.fill()),F.stroke()),F.restore();let P=X.kind==="gate"?"GATE":X.kind==="station"?"STATION \xB7 DOCK":X.kind==="pad"?"SURFACE PAD":X.signalState==="filed"?"ECHO \xB7 FILED":"ECHO LEAD";re(G.x,G.y,X.name,P,le,Q)}function je(X){let G=Array.isArray(f.traffic)?f.traffic:[];F.save();for(let Q of G){if(Q.sectorId&&Q.sectorId!==X||!Array.isArray(Q.pos))continue;let ue=fn(Q.pos,R,xe,he);if(ue.visible){if(Array.isArray(Q.vel)){let le=Math.hypot(Q.vel[0],Q.vel[1],Q.vel[2]);if(le>2){let P=[Q.pos[0]-Q.vel[0]/le*900,Q.pos[1]-Q.vel[1]/le*900,Q.pos[2]-Q.vel[2]/le*900],C=fn(P,R,xe,he);C.visible&&(F.strokeStyle="rgba(205, 232, 255, 0.35)",F.lineWidth=1.2,F.beginPath(),F.moveTo(C.x,C.y),F.lineTo(ue.x,ue.y),F.stroke())}}F.fillStyle="#d6ecff",F.beginPath(),F.arc(ue.x,ue.y,3,0,Math.PI*2),F.fill(),Q.name&&(F.fillStyle="rgba(204, 228, 250, 0.72)",F.font="500 9px Mono, monospace",F.textAlign="left",F.textBaseline="middle",F.fillText(Q.name,ue.x+6,ue.y))}}F.restore()}function Y(X){if(f.ship.sectorId!==X)return;let G=f.ship.pos||[0,0,0],Q=fn(G,R,xe,he),ue=K();if(ue){let W=ue;if(ue.sectorId!==X&&(W=p.sectors.get(X)?.targets.find(de=>de.kind==="gate"&&de.toSectorId===ue.sectorId)||null),W&&Q.visible){let D=fn(W.pos,R,xe,he);if(D.visible){let de=!!(f.blockedRoute&&(!f.blockedRoute.targetId||f.blockedRoute.targetId===ue.id));F.save();let Ie=F.createLinearGradient(Q.x,Q.y,D.x,D.y);Ie.addColorStop(0,"#73e7ff"),Ie.addColorStop(1,de?"#ff7070":"#ffb357"),F.strokeStyle=Ie,F.lineWidth=2.2,F.setLineDash(de?[4,4]:[8,5]),F.beginPath(),F.moveTo(Q.x,Q.y),F.lineTo(D.x,D.y),F.stroke(),F.setLineDash([]),F.restore()}}}if(!Q.visible)return;Fe(G,Q,"rgba(255, 255, 255, 0.45)");let le=(f.ship.headingDeg||0)*W0,P=[G[0]+Math.sin(le)*1400,G[1],G[2]-Math.cos(le)*1400],C=fn(P,R,xe,he),J=C.visible?Math.atan2(C.y-Q.y,C.x-Q.x):-Math.PI*.5;F.save(),F.translate(Q.x,Q.y),F.rotate(J),F.strokeStyle="rgba(255, 179, 87, 0.52)",F.lineWidth=1.2,F.beginPath(),F.moveTo(8,0),F.lineTo(28,0),F.stroke(),F.fillStyle="#ffffff",F.strokeStyle="#ffb357",F.lineWidth=1.5,F.beginPath(),F.moveTo(10,0),F.lineTo(-7,-6.5),F.lineTo(-4,0),F.lineTo(-7,6.5),F.closePath(),F.fill(),F.stroke(),F.restore(),Ce(Q.x,Q.y-16,"ARCLIGHT 07",{bg:"rgba(10, 22, 36, 0.9)",border:"rgba(255, 255, 255, 0.6)",fg:"#ffffff"})}function Te(X){if(!X||X.sectorId!==l)return;let G=fn(X.pos,R,xe,he),Q=26;if(G.visible&&G.x>=Q&&G.x<=xe-Q&&G.y>=Q&&G.y<=he-Q)return;let le=xe*.5,P=he*.5,C=(G.visible?G.x:xe-G.x)-le,J=(G.visible?G.y:he-G.y)-P,W=Math.atan2(J,C),D=fi(le+Math.cos(W)*(xe*.5-Q),Q,xe-Q),de=fi(P+Math.sin(W)*(he*.5-Q),Q,he-Q);F.save(),F.translate(D,de),F.rotate(W),F.fillStyle="#ffb357",F.beginPath(),F.moveTo(7,0),F.lineTo(-5,-5),F.lineTo(-5,5),F.closePath(),F.fill(),F.restore()}function ee(){Le();let X=Array.from(p.sectors.values()),G=new Map;for(let le of X)G.set(le.id,fn(le.systemPos,R,xe,he));let Q=K();F.save();for(let le of X){let P=G.get(le.id);if(P?.visible)for(let C of le.targets){if(C.kind!=="gate")continue;let J=G.get(C.toSectorId);if(!J?.visible)continue;let W=Q&&Q.id===C.id,D=(P.x+J.x)*.5+(J.y-P.y)*.08,de=(P.y+J.y)*.5-(J.x-P.x)*.08;F.strokeStyle=W?"#ffb357":"rgba(115, 231, 255, 0.34)",F.lineWidth=W?2.4:1.3,F.setLineDash(W?[]:[5,5]),F.beginPath(),F.moveTo(P.x,P.y),F.quadraticCurveTo(D,de,J.x,J.y),F.stroke()}}F.setLineDash([]),F.restore();let ue=X.map(le=>({sec:le,p:G.get(le.id)})).filter(le=>le.p?.visible).sort((le,P)=>P.p.depth-le.p.depth);for(let{sec:le,p:P}of ue){Fe(le.systemPos,P,le.color+"44");let C=le.id===f.ship.sectorId,J=M?.id===`sector:${le.id}`,W=C?22:18;F.save(),C&&(F.strokeStyle="#ffb357",F.lineWidth=1.6,F.beginPath(),F.arc(P.x,P.y,W+8,0,Math.PI*2),F.stroke());let D=F.createRadialGradient(P.x-5,P.y-5,2,P.x,P.y,W);D.addColorStop(0,le.color),D.addColorStop(1,"#081322"),F.fillStyle=D,F.beginPath(),F.arc(P.x,P.y,W,0,Math.PI*2),F.fill(),F.strokeStyle=J?"#ffffff":le.color,F.lineWidth=J?2:1.3,F.stroke();let de=le.bodies.some($e=>$e.landable),Ie=le.targets.filter($e=>$e.kind==="site"||$e.kind==="pad"),Ne=Ie.filter($e=>$e.signalState==="filed").length;Ce(P.x,P.y-W-12,de?"SCENIC + LANDABLE MOON (NACRE)":"SCENIC BODY",{bg:de?"rgba(6, 28, 24, 0.9)":"rgba(18, 15, 10, 0.86)",border:de?"rgba(142, 245, 200, 0.65)":"rgba(255, 193, 127, 0.45)",fg:de?"#8ef5c8":"#ffc17f"}),re(P.x+W*.4,P.y+2,`${le.name} (${le.code})`,`${C?"CURRENT \xB7 ":""}ECHO ${Ne}/${Ie.length}`,le.color,C),F.restore(),b.push({id:`sector:${le.id}`,kind:"sector",sectorId:le.id,x:P.x,y:P.y,radius:W+10,depth:P.depth})}}function oe(X){let G=p.sectors.get(X);if(!G)return;Le();for(let le of G.bodies)le.landable?be(le):ze(le);Ve(X),je(X),Y(X);let Q=G.targets.map(le=>({target:le,p:fn(le.pos,R,xe,he)})).filter(le=>le.p.visible).sort((le,P)=>P.p.depth-le.p.depth);for(let{target:le,p:P}of Q){let C=le.id===_,J=M?.id===le.id;Ue(le,P,C,J),b.push({id:le.id,kind:le.kind,target:le,x:P.x,y:P.y,radius:17,depth:P.depth})}let ue=K();ue&&Te(ue)}function _e(){if(v||!F)return;b=[],F.save(),F.setTransform(Oe,0,0,Oe,0,0),F.clearRect(0,0,xe,he);let X=F.createRadialGradient(xe*.5,he*.45,20,xe*.5,he*.5,Math.max(xe,he)*.72);X.addColorStop(0,"rgba(18, 46, 74, 0.28)"),X.addColorStop(1,"rgba(2, 7, 15, 0.1)"),F.fillStyle=X,F.fillRect(0,0,xe,he),l==="system"?ee():oe(l),F.restore()}function Me(){if(y=0,v)return;let X=n?1:.22,G=!1,Q=(ue,le=.001)=>{let P=I[ue]-R[ue];Math.abs(P)>le?(R[ue]+=P*X,G=!0):R[ue]=I[ue]};Q("yaw",.001),Q("pitch",.001),Q("distance",1),Q("orthoBlend",.001);for(let ue=0;ue<3;ue++){let le=I.focus[ue]-R.focus[ue];Math.abs(le)>1?(R.focus[ue]+=le*X,G=!0):R.focus[ue]=I.focus[ue]}_e(),G&&typeof requestAnimationFrame=="function"&&(y=requestAnimationFrame(Me))}function Xe(){v||(typeof requestAnimationFrame=="function"?y||(y=requestAnimationFrame(Me)):(U(),_e()))}let tt=null;function Et(X,G){let Q=null,ue=1/0;for(let le=b.length-1;le>=0;le--){let P=b[le],C=Math.hypot(X-P.x,G-P.y);C<=P.radius&&C<ue&&(ue=C,Q=P)}return Q}function Ze(X){let G=j.getBoundingClientRect();return{x:X.clientX-G.left,y:X.clientY-G.top}}function Ht(X){let{x:G,y:Q}=Ze(X);if(tt={id:X.pointerId,startX:G,startY:Q,lastX:G,lastY:Q,moved:!1,pan:h==="flat"||X.shiftKey||X.button===2},j.setPointerCapture)try{j.setPointerCapture(X.pointerId)}catch{}j.classList.add("dragging")}function an(X){let{x:G,y:Q}=Ze(X);if(tt&&tt.id===X.pointerId){let le=G-tt.lastX,P=Q-tt.lastY;if(tt.lastX=G,tt.lastY=Q,Math.hypot(G-tt.startX,Q-tt.startY)>5&&(tt.moved=!0),tt.pan){let C=I.distance/Math.max(240,Math.min(xe,he))*1.1,J=Math.cos(I.yaw),W=Math.sin(I.yaw);I.focus[0]-=(le*J-P*W)*C,I.focus[2]-=(le*W+P*J)*C}else I.yaw-=le*.0085,I.pitch=fi(I.pitch+P*.0075,.14,Math.PI*.495);Xe();return}let ue=Et(G,Q);(ue?.id||null)!==(M?.id||null)&&(M=ue,j.classList.toggle("hovering",!!ue),Xe())}function yn(X){if(!tt||tt.id!==X.pointerId)return;let G=!tt.moved,{x:Q,y:ue}=Ze(X);if(tt=null,j.classList.remove("dragging"),G){let le=Et(Q,ue);if(!le)return;le.kind==="sector"?se(le.sectorId):le.target&&we(le.target.id,{notify:!0})}}function Sn(X){let{x:G,y:Q}=Ze(X),ue=Et(G,Q);ue&&(ue.kind==="sector"?se(ue.sectorId):ue.target&&(we(ue.target.id,{notify:!0}),s&&s(ue.target)))}function en(X){X.preventDefault();let G=X.deltaY>0?1.15:.87;B(G)}function Rn(X){X.preventDefault()}function En(X){if(X.key==="+"||X.key==="=")B(.82),X.preventDefault();else if(X.key==="-"||X.key==="_")B(1.22),X.preventDefault();else if(X.key==="ArrowLeft")I.yaw+=.14,Xe(),X.preventDefault();else if(X.key==="ArrowRight")I.yaw-=.14,Xe(),X.preventDefault();else if(X.key==="ArrowUp")I.pitch=fi(I.pitch+.1,.14,Math.PI*.495),Xe(),X.preventDefault();else if(X.key==="ArrowDown")I.pitch=fi(I.pitch-.1,.14,Math.PI*.495),Xe(),X.preventDefault();else if(X.key==="Enter"){let G=K();G&&s&&s(G)}}j.addEventListener("pointerdown",Ht),j.addEventListener("pointermove",an),j.addEventListener("pointerup",yn),j.addEventListener("pointercancel",yn),j.addEventListener("dblclick",Sn),j.addEventListener("wheel",en,{passive:!1}),j.addEventListener("contextmenu",Rn),j.addEventListener("keydown",En);function ei(){if(v)return;let X=L.getBoundingClientRect();xe=Math.max(240,Math.round(X.width||i.clientWidth||640)),he=Math.max(180,Math.round(X.height||320)),Oe=Math.min(typeof window<"u"&&window.devicePixelRatio||1,2),j.width=Math.round(xe*Oe),j.height=Math.round(he*Oe),j.style.width=`${xe}px`,j.style.height=`${he}px`,_e()}let Ji=null;typeof ResizeObserver=="function"&&(Ji=new ResizeObserver(()=>ei()),Ji.observe(L));function Wa(X={}){if(!v){if(typeof X.simTime=="number"&&Number.isFinite(X.simTime)&&(u=X.simTime),X.ship){let G=X.ship,Q=typeof G.sector=="number"?t.sectors[G.sector]?.id||f.ship.sectorId:G.sectorId||G.sector||f.ship.sectorId;f.ship={sectorId:Q,pos:Array.isArray(G.pos)?G.pos.slice(0,3):G.pos?.toArray?G.pos.toArray():f.ship.pos,vel:Array.isArray(G.vel)?G.vel.slice(0,3):G.vel?.toArray?G.vel.toArray():f.ship.vel,headingDeg:Number.isFinite(G.headingDeg)?G.headingDeg:f.ship.headingDeg}}X.nav!==void 0&&(f.nav=X.nav),X.echo&&(f.echo={bearings:X.echo.bearings??f.echo.bearings,sites:X.echo.sites??f.echo.sites,constellations:X.echo.constellations??f.echo.constellations,activeSignalId:X.echo.activeSignalId??f.echo.activeSignalId}),Array.isArray(X.traffic)&&(f.traffic=X.traffic),X.blockedRoute!==void 0&&(f.blockedRoute=X.blockedRoute),p=G0(t,u,f.echo.sites),X.selectedTargetId&&p.allTargets.has(X.selectedTargetId)&&(_=X.selectedTargetId),ge(),Xe()}}function Bs(){v||(v=!0,y&&typeof cancelAnimationFrame=="function"&&cancelAnimationFrame(y),Ji&&Ji.disconnect(),j.removeEventListener("pointerdown",Ht),j.removeEventListener("pointermove",an),j.removeEventListener("pointerup",yn),j.removeEventListener("pointercancel",yn),j.removeEventListener("dblclick",Sn),j.removeEventListener("wheel",en),j.removeEventListener("contextmenu",Rn),j.removeEventListener("keydown",En),i.innerHTML="")}return ie(),ge(),ei(),{update:Wa,setMode:ne,getMode:()=>h,setTab:se,getTab:()=>l,selectTarget:we,getSelectedTarget:K,getTargets:X=>X?p.sectors.get(X)?.targets.slice()||[]:Array.from(p.allTargets.values()),projectPoint:X=>fn(X,R,xe,he),zoomBy:B,resetCamera:V,resize:ei,render:_e,dispose:Bs}}function j0({expeditionData:i,echoSnapshot:e,saveStatus:t,currentSectorIndex:n}){let r=e?.sites||{},s=e?.receipts||[],o=i?.finale?.needs||["kepler.silent-relay","vesper.shepherd-gap","umbra.rim"],a=o.filter(m=>r[m]?.state==="filed").length,c=Object.values(r).filter(m=>m.state==="filed").length,l=a>=o.length,h=m=>{let v={available:["UNDISCOVERED","dim"],one_bearing:["1 BEARING \xB7 MOVE LATERAL","amber"],located:["LOCATED \xB7 INSPECT","cyan"],recorded:["RECORDED \xB7 FILE AT STATION","amber"],filed:["FILED \xB7 VERIFIED","good"]},[y,f]=v[m]||["UNDISCOVERED","dim"];return`<span class="j-badge ${f}">${y}</span>`},u=(i?.sectors||[]).map((m,v)=>{let y=v===n,f=(m.sites||[]).map(p=>{let _=r[p.id]?.state||"available";return`<div class="j-site">
        <div>
          <div class="j-site-name">${p.main?'<b class="j-main" title="Critical path">\u2605</b>':""}${p.name}</div>
          <div class="j-site-desc">${p.action}</div>
        </div>
        <div class="j-site-act">
          ${h(_)}
          ${y?`<button class="j-track" data-action="track:${p.id}">Track</button>`:""}
        </div>
      </div>`}).join("");return`<div class="j-sector ${y?"here":""}">
      <div class="j-sec-head">
        <span><strong>${m.name}</strong> \xB7 Station: ${m.station.name}</span>
        ${y?`<button class="j-track" data-action="track:${m.station.id}">Target Station</button>`:"<em>Jump to explore</em>"}
      </div>
      ${f}
    </div>`}).join(""),d=t?.mode==="durable"?`IndexedDB \xB7 Rev ${t.revision||0}`:`Session-only (${t?.reason||"local file"}) \u2014 export to keep progress`;return`
    <div class="j-summary">
      <div><b>${c} / 9</b><span>Discoveries Filed</span></div>
      <div><b>${a} / ${o.length}</b><span>Critical Paths</span></div>
      <div><b>${s.length}</b><span>Station Receipts</span></div>
    </div>
    ${l?'<button class="primary" data-action="finale">Launch Meridian Constellation Finale \u2192</button>':""}
    <div class="j-sectors">${u}</div>
    <div class="j-save-bar">
      <div class="j-save-meta"><span>SAVE STATUS</span><strong>${d}</strong></div>
      <div class="j-save-btns">
        <button class="j-btn" data-action="save-now">Checkpoint</button>
        <button class="j-btn" data-action="save-export">Export JSON</button>
        <button class="j-btn" data-action="save-import">Import JSON</button>
      </div>
    </div>
    <p class="help">Press <kbd>X</kbd> in flight to activate Echo cyberspace survey, record two spatial bearings (&ge; 350 m apart, 12\u2013155&deg;), inspect the located source, and dock at a station (<kbd>Enter</kbd>) to file the record.</p>
  `}var wt=Y0(),ut=new Hl,tf=B0(Yt("#captions")),Ae=new ol(i=>ut.cue(i)),Mn=new nl(Ae),rs=new Dl,Hi={mode:"session-only",revision:0,reason:"initializing"},Ft=null,La=null,CM=["Chase camera","Wide camera","Pilot view"],Qd=["compat","balanced","ultra"],DM={compat:"Compatibility (UHD 620)",balanced:"Balanced (HDR Bloom)",ultra:"Ultra 2027 (Full)"},Z0=Yt("#space"),qs=Yt("#overlay"),zo=Yt("#sheet"),Yl=Yt("#telemetry"),Ya=Yt("#importFile"),K0={next:'<svg><use href="#next"/></svg>'},Je,lt,Cs,sn=null,is=!0,Tr=0,Go=0,Q0=!1,on=null,Xl=!1,Ir=null;function BM(i){i&&(i.kind==="echo-toggle"?ut.cue("echo-scan"):i.kind==="echo-sample"?(ut.cue("echo-lock"),lt?.notice("Bearing #1 recorded \u2014 move laterally \u2265 350 m")):i.kind==="echo-fix"?(ut.cue("echo-fix"),lt?.notice("Signal triangulated \u2014 fly within 180 m to inspect")):i.kind==="echo-recorded"?(ut.cue("arrive"),lt?.notice("Echo record captured \u2014 return to station to file")):i.kind==="echo-filed"?(ut.cue("arrive"),lt?.notice("Discovery filed \u2014 world updated"),Ds("echo-filed").catch(()=>{})):i.kind==="echo-finale"?(ut.cue("arrive"),lt?.notice("Meridian constellation ready for alignment")):i.kind==="dock-clearance"?ut.cue("clearance",{caption:i.payload?.caption||"Station docking bay cleared."}):i.kind==="dock-capture"?(ut.cue("dock"),lt?.notice("Docked \u2014 press Enter to transmit or undock"),Ds("docked").catch(()=>{})):i.kind==="dock-undock"?(ut.cue("undock"),lt?.notice("Undocked \u2014 clear of bay")):i.kind==="touchdown"?(ut.cue("touchdown"),lt?.notice("Nacre touchdown locked"),Ds("nacre-touchdown").catch(()=>{})):i.kind==="liftoff"&&(ut.cue("engage"),lt?.notice("Liftoff \u2014 ascending to Nacre orbit")))}Ft=new Rl({onEvent:BM});async function XM(){try{await rs.init();let i=rs.getStatus?rs.getStatus():{mode:rs.mode||"session-only"};Hi={mode:i.mode||"session-only",revision:0,reason:i.reason||"local file"};let e=await rs.recover("pilot-01");e?.state&&(Ft.hydrateVoyage(e.state),Hi.revision=e.state.revision||0)}catch{Hi={mode:"session-only",revision:0,reason:"local file"}}}async function Ds(i="manual"){try{let e=Ft.serializeVoyage(Ae),t=await rs.save(e,{slot:"pilot-01",expectedRevision:Hi.revision});return t?.revision?Hi.revision=t.revision:Hi.revision++,i==="manual"&&lt?.notice(`Voyage saved (rev ${Hi.revision})`),!0}catch{return i==="manual"&&lt?.notice("Session-only mode \u2014 use Export JSON"),!1}}var ns=[],ef=0,Yo=0,Lo=0;function YM(i,e){if(ns.push(i),ns.length>90&&ns.shift(),!wt.state.autoScale||Ae.jump>0||ns.length<60||e-ef<1500)return;let t=[...ns].sort((o,a)=>o-a),n=Math.max(1,Math.floor(t.length*.92)),r=0;for(let o=0;o<n;o++)r+=t[o];let s=r/n;s>23?(Lo=0,Yo||(Yo=e),e-Yo>=2500&&Je.quality>.72&&(Je.quality=Math.max(.72,+(Je.quality-.08).toFixed(2)),Je.resize(),ef=e,Yo=0,ns.length=0)):s<17.6?(Yo=0,Lo||(Lo=e),e-Lo>=5e3&&Je.quality<1&&(Je.quality=Math.min(1,+(Je.quality+.06).toFixed(2)),Je.resize(),ef=e,Lo=0,ns.length=0)):(Yo=0,Lo=0)}function LM(){if(!Xl||!Yl||!Je)return;let i=Je.stats(),e=[...ns].sort((o,a)=>o-a),t=e.length?e[Math.floor(e.length*.5)]:16.7,n=e.length?e[Math.ceil(e.length*.95)-1]:16.7,r=e.length?e.reduce((o,a)=>o+a,0)/e.length:16.7,s=r>0?1e3/r:60;Yl.textContent=`FPS ${s.toFixed(1)} | p50 ${t.toFixed(1)}ms | p95 ${n.toFixed(1)}ms | ${i.width}x${i.height} | ${i.tier} | calls ${i.calls} | tris ${i.triangles} | tick ${Mn.totalTicks}`}function Ga(i=!0){if(!on)return;document.body.classList.remove("touring"),Yt("#tour").hidden=!0;let e=on;on=null,Je.view=e.view,Je.orbitX=0,Je.orbitY=0,i&&e.voyage?(Ae.restoreState(e.voyage),Mn.snap()):Ae.auto&&(Ae.autopilot(!1),Ae.throttle=0)}function GM(){Ar(null),Je.photoMode&&(Je.photoMode=!1,document.body.classList.remove("photo")),on={voyage:Ae.cloneState(),end:Ae.jumps+3,view:Je.view,start:Mn.simTime,launched:!1},Je.view=0,document.body.classList.add("touring"),Yt("#tour").hidden=!1,Ae.auto&&Ae.autopilot(!1),Ae.throttle=0,Ae.select(0),Mn.snap()}function zM(i,e){if(e){if(Ae.jumps===on.end){Ga(!0),lt.notice("Tour complete  \xB7  "+Ei[Ae.sector].name);return}on.launched=!1,on.start=Mn.simTime}let t=Mn.simTime-on.start;t>2.5&&!on.launched&&!Ae.jump&&(Ae.autopilot(!0),on.launched=!0);let n=Math.sin(ht(t/10.7)*Math.PI)**2*ht((Ae.distance-1400)/2100),r=[.64,.83,-.78][Ae.sector]??.64;Je.orbitX=Wt(Je.orbitX,r*n,3,i),Je.orbitY=Wt(Je.orbitY,([-.11,.18,.14][Ae.sector]??0)*n,3,i),Yt("#tour strong").textContent=Ei[Ae.sector].name,Yt("#tour>div").style.opacity=t<4.1&&!Ae.jump?1:0}function eg(){is&&!ut.enabled&&ut.setEnabled(!0)}function tg(i,e,t){let n=Yt('nav [data-action="'+i+'"]');n&&(n.firstElementChild.firstElementChild.setAttribute("href","#"+e),n.title=t,n.setAttribute("aria-label",t))}function Qn(i,e,t=""){return'<button class="item" data-action="'+i+'"><span>'+e+"</span>"+(t?"<span>"+t+"</span>":K0.next)+"</button>"}function nf(i,e){return'<button class="primary" data-action="'+i+'">'+e+K0.next+"</button>"}function za(){if(La){try{La.dispose()}catch{}La=null}}function WM(){za();let i=Ae.gates,e=Ei[Ae.dest(0)],t=Ei[Ae.dest(1)];zo.innerHTML=`<div class="holomap-wrap" id="holoStage"></div><div class="quick-routes"><button data-action="route0" class="${Tr===0?"selected":""}"><span>${e.gate} Gate</span><span>${Di(i[0].pos.distanceTo(Ae.pos))}</span></button><button data-action="route1" class="${Tr===1?"selected":""}"><span>${t.gate} Gate</span><span>${Di(i[1].pos.distanceTo(Ae.pos))}</span></button></div>`+nf("go","Engage autopilot")+Qn("plot","Set as target")+Qn("tour","Cinematic tour","J")+'<p class="help">Drag the 3D chart to orbit, wheel to zoom, click any gate, station, Echo site, or Nacre pad to track. Switch between 3D and Flat view at top-right.</p>';let n=Yt("#holoStage");n&&(La=J0(n,{graph:Ut,initialTab:Ae.sectorInfo.id,selectedTargetId:Ae.gate.id,onSelect:r=>{let s=i.findIndex(o=>o.id===r.id);s>=0?(Tr=s,Ae.select(s),zo.querySelectorAll(".quick-routes button").forEach((o,a)=>o.classList.toggle("selected",a===Tr))):(Ft.trackEntityById(r.id,Mn.simTime),lt.notice("Waypoint  \xB7  "+r.name))},onAutopilot:r=>{let s=i.findIndex(o=>o.id===r.id);s>=0?(Tr=s,ng("go")):(Ft.trackEntityById(r.id,Mn.simTime),Ar(null),lt.notice("Tracking  \xB7  "+r.name))}}),La.update(Ft.toHolomapSnapshot(Mn.renderPose,Mn.simTime)))}function rf(){za(),zo.innerHTML=j0(Ft.toJournalProps(Hi,Ae.sector))}function JM(){za();let i=[["Throttle / Reverse","W S"],["Turn / Pitch / Roll","A D \u2191 \u2193 Q E"],["6-DOF RCS Strafe & Hover","U O I K"],["Flight Assist / Match Velocity","Z B"],["Echo Survey / Context Action","X Enter"],["Searchlight / Landing Gear","L Y"],["Boost / Brake","Shift Space"],["Autopilot / Next Gate","F T"],["3D Star Map / Journal","M Tab"],["Camera / Photo Mode / Tour","C N J"],["Pause / Audio / Fullscreen / Reset","P V G R"]];zo.innerHTML=i.map(([e,t])=>'<div class="info"><span>'+e+"</span><span>"+t.split(" ").map(n=>"<kbd>"+n+"</kbd>").join("")+"</span></div>").join("")+'<p class="help">Press X for Echo cyberspace survey, Enter near stations or Nacre for contextual clearance/docking/landing assist, and Z for Newtonian drift. Gamepad controls work automatically.</p>'+nf("return","Resume flight")}function Rr(){za(),zo.innerHTML=nf("return","Resume flight")+Qn("journal","Expedition journal","Tab")+Qn("controls","Flight controls","H")+Qn("map","3D Star chart","M")+Qn("assist","Flight assist",Ae.assist?"Coupled":"Drift")+Qn("quality","Graphics tier",DM[wt.state.graphicsTier])+Qn("motion","Reduced motion",wt.state.reducedMotion?"On":"Off")+Qn("largeType","Large type",wt.state.largeType?"On":"Off")+Qn("highContrast","High contrast",wt.state.highContrast?"On":"Off")+Qn("captionsToggle","Captions",wt.state.captions?"On":"Off")+Qn("monoToggle","Mono audio",wt.state.monoAudio?"On":"Off")+Qn("audio","Sound",is?"On":"Muted")+Qn("reset","Reset position","R")+'<div class="credits">ARCLIGHT 07 &nbsp; / &nbsp; '+Ae.jumps+" transit"+(Ae.jumps===1?"":"s")+'<br>Planet maps adapted from <a target="_blank" rel="noopener" href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> \xB7 <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></div>'}function Ar(i){if(Cs?.release(),za(),sn=i,qs.classList.toggle("wide",i==="map"||i==="journal"),!i){qs.open&&qs.close(),document.activeElement?.blur(),Go=performance.now();return}Tr=Ae.targetIndex,Yt("#dialogTitle").textContent={pause:"Flight paused",map:"3D Star chart",journal:"Expedition journal",controls:"Flight controls"}[i],Yt("#eyebrow").textContent=i==="map"||i==="journal"?Ei[Ae.sector].name:"Arclight   /   07",i==="map"&&WM(),i==="journal"&&rf(),i==="pause"&&Rr(),i==="controls"&&JM(),qs.open||qs.showModal(),qs.scrollTop=0}async function jM(){try{await Ds("export");let i=await rs.exportSave("pilot-01"),e=new Blob([i],{type:"application/json"}),t=URL.createObjectURL(e),n=document.createElement("a");n.href=t,n.download=`arclight-voyage-rev${Hi.revision}.json`,n.click(),setTimeout(()=>URL.revokeObjectURL(t),1e3),lt.notice("Exported voyage JSON")}catch{let i=JSON.stringify(Ft.serializeVoyage(Ae),null,2),e=new Blob([i],{type:"application/json"}),t=URL.createObjectURL(e),n=document.createElement("a");n.href=t,n.download="arclight-voyage.json",n.click(),setTimeout(()=>URL.revokeObjectURL(t),1e3),lt.notice("Exported voyage snapshot")}}function ng(i){if(Je){if(i!=="audio"&&i!=="telemetry"&&eg(),i.startsWith("track:")){let e=i.slice(6),t=Ft.trackEntityById(e,Mn.simTime);Ar(null),t&&lt.notice("Tracking  \xB7  "+t.name);return}if(i==="save-now"){Ds("manual").then(()=>{sn==="journal"&&rf()});return}if(i==="save-export"){jM();return}if(i==="save-import"){Ya?.click();return}if(i==="finale"){Ft.finaleReplay=Ft.echo.buildFinaleReplay(),Ft.finaleActive=!0,Ft.echo.setActive(!0),Ar(null),ut.cue("arrive"),lt.notice("Constellation aligned  \xB7  Flight ribbon projected");return}if(i==="telemetry"){Xl=!Xl,Yl&&(Yl.hidden=!Xl);return}if(i==="echo"){if(sn||on||Ae.jump)return;let e=Ft.toggleEcho();lt.notice(e?"Echo cyberspace  \xB7  Active":"Echo cyberspace  \xB7  Standby");return}if(i==="context"){if(sn||on||Ae.jump)return;let e=Ft.executeContextAction(Ae,Mn.simTime);e?.saveNeeded&&Ds("echo-filed"),e&&!e.result?.ok&&e.result?.reason&&lt.notice(e.result.reason);return}if(i==="headlight"){if(sn||Ae.jump)return;let e=Ft.toggleHeadlight();ut.cue("click"),lt.notice(e?"Searchlight  \xB7  On":"Searchlight  \xB7  Auto");return}if(i==="gear"){if(sn||Ae.jump)return;let e=Ft.toggleGear();ut.cue("click"),lt.notice(e?"Landing gear  \xB7  Deployed":"Landing gear  \xB7  Retracted");return}if(i==="photo"){if(sn||on||Ae.jump)return;Je.photoMode=!Je.photoMode,document.body.classList.toggle("photo",Je.photoMode),ut.cue("click"),Je.photoMode||lt.notice("HUD restored");return}if(i==="audio"){is=!is,ut.setEnabled(is),is&&ut.cue("click"),tg(i,is?"speaker":"mute",is?"Mute sound (V)":"Enable sound (V)"),sn==="pause"&&Rr();return}if(i==="full"){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>lt.notice("Fullscreen unavailable"));return}if(i==="motion"){wt.set("reducedMotion",!wt.state.reducedMotion),Je.reducedMotion=wt.state.reducedMotion,ut.cue("click"),sn==="pause"&&Rr();return}if(i==="largeType"){wt.set("largeType",!wt.state.largeType),ut.cue("click"),sn==="pause"&&Rr();return}if(i==="highContrast"){wt.set("highContrast",!wt.state.highContrast),ut.cue("click"),sn==="pause"&&Rr();return}if(i==="captionsToggle"){wt.set("captions",!wt.state.captions),wt.state.captions||tf.clear(),ut.cue("click"),sn==="pause"&&Rr();return}if(i==="monoToggle"){wt.set("monoAudio",!wt.state.monoAudio),ut.setMono(wt.state.monoAudio),ut.cue("click"),sn==="pause"&&Rr();return}if(i==="assist"){if(Ae.jump)return;Ae.setAssist(!Ae.assist),sn==="pause"?Rr():lt.notice(Ae.assist?"Flight assist  \xB7  Coupled":"Flight assist  \xB7  Inertial drift");return}if(i==="tour"){on?Ga(!0):Ae.jump||GM();return}if(!(on&&["pilot","cycle","controls","map","journal","reset","view"].includes(i)&&(Ga(!0),i==="pilot"))){if(i==="pause"||i==="controls"||i==="map"||i==="journal")return Ae.jump&&i!=="pause"?void 0:(ut.cue("click"),Ar(sn===i?null:i));if(i==="return")return ut.cue("click"),Ar(null);if(i==="quality"){let e=(Qd.indexOf(wt.state.graphicsTier)+1)%Qd.length,t=Qd[e];wt.set("graphicsTier",t),Je.quality=1,Je.setTier(t),Rr(),ut.cue("click");return}if(i==="reset"){Ae.reset(),Ft.docking.abort("reset"),Ft.nacre.reset(),Mn.snap(),Je.rig.reset(),Ar(null),ut.cue("select"),lt.notice("Position reset");return}if(!Ae.jump){if(i==="route0"||i==="route1"){Tr=Number(i.slice(-1)),zo.querySelectorAll(".quick-routes button").forEach((e,t)=>e.classList.toggle("selected",t===Tr)),ut.cue("select");return}if(i==="plot"||i==="go")return Ae.auto&&Ae.autopilot(!1),Ae.select(Tr),Ar(null),i==="go"&&Ae.autopilot(!0),lt.notice((i==="go"?"Autopilot  \xB7  ":"Target  \xB7  ")+Ei[Ae.dest()].gate+" Gate");sn||(i==="view"&&(Je.view=(Je.view+1)%3,Je.orbitX=Je.orbitY=0,ut.cue("click"),lt.notice(CM[Je.view])),i==="pilot"&&(Cs.release(),Ae.autopilot(!Ae.auto),lt.notice(Ae.auto?"Autopilot engaged":"Manual flight")),i==="cycle"&&(Ae.select((Ae.targetIndex+1)%Ae.gates.length),lt.notice("Target  \xB7  "+Ei[Ae.dest()].gate+" Gate")))}}}}function ig(i){requestAnimationFrame(ig);let e=Go?i-Go:0,t=Go?Math.min(.1,e*.001):0;if(Go=i,tf.tick(),sn||Q0){ut.update(t,0,0,0,!0);return}e>0&&YM(e,i);let n=Cs.sampleControls(),r=Ae.auto,s=Ae.jump>0,o=Mn.advance(t,n,(h,u,d)=>{Ir=Ft.tick(h,Ae,d,Yr,u,!!on)});if(Ir||(Ir=Ft.tick(0,Ae,n,Yr,o.simTime,!!on)),r&&!Ae.auto&&!Ae.jump&&lt.notice("Manual flight"),!s&&Ae.jump&&Cs.release(),s&&!Ae.jump&&(lt.notice("Arrival  \xB7  "+Ei[Ae.sector].name),on||Ds("arrival").catch(()=>{})),on)zM(t,s&&!Ae.jump);else if(!Cs.isLooking()&&!Je.photoMode)for(let h of["orbitX","orbitY"])Je[h]=Wt(Je[h],0,8,t),Math.abs(Je[h])<.001&&(Je[h]=0);let a=o.pose,c={...Ir,headlight:Ft.headlight,echoRender:Ft.toEchoRenderSnapshot(a,o.simTime)};Je.draw(o.simTime,t,a,c),lt.draw(o.simTime,a,c);let l=a.nearestRockDist<85?ht(1-a.nearestRockDist/85)*ht(a.speed/450):0;ut.update(t,ht(a.speed/1650),a.boost,a.warp,!1,{cockpit:Je.view===2,sector:a.sector,echoSignal:Ir?.echo?.active&&Ir.echo.homingStrength||0,echoPan:Ir?.echo?.stereoPan||0,proximity:l,rcs:a.rcs}),LM()}async function ZM(){wt.applyDOM(),ut.setMono(wt.state.monoAudio),ut.setCaptionHandler((t,n)=>{if(!wt.state.captions||!t)return;let r=typeof t=="string"?t:t.text;if(!r)return;let s=typeof t=="object"?t.bus||t.kind||"AUDIO":n?.tag||"AUDIO",o=typeof t=="object"?t.priority==="critical"||t.bus==="alerts"||t.name==="alert":n?.kind==="warn",a=typeof t=="object"?t.name||t.text:n?.key||null;tf.push(r,{tag:String(s).toUpperCase(),kind:o?"warn":"info",dedupeKey:a})}),await XM(),Je=await x0(Z0,Ae,Ut,{tier:wt.state.graphicsTier}),Je.reducedMotion=wt.state.reducedMotion,await document.fonts.ready,lt=U0(Ae,Je,Ut),Ya&&Ya.addEventListener("change",async()=>{let t=Ya.files?.[0];if(Ya.value="",!!t)try{let n=await t.text(),r=await rs.importSave(n,{targetSlot:"pilot-01"});r?.state&&(Ft.hydrateVoyage(r.state),Hi.revision=r.state.revision||Hi.revision,lt.notice("Voyage imported cleanly"),sn==="journal"&&rf())}catch(n){lt.notice("Import rejected: "+(n?.message||"invalid file"))}}),Cs=H0({canvas:Z0,dialog:qs,stickEl:Yt("#stick"),isBlocked:()=>!!sn,isJumping:()=>!!Ae.jump,isPhotoMode:()=>!!Je.photoMode,onAction:ng,onEscape:()=>{Je.photoMode?(Je.photoMode=!1,document.body.classList.remove("photo")):on&&!sn?Ga(!0):Ar(sn?null:"pause")},onWake:eg,onManualTakeover:()=>{on&&Ga(!1)},onWheelThrottle:t=>{Ae.auto&&Ae.autopilot(!1),Ae.throttle=ht(Ae.throttle-t*.05,-.32,1)},onLookDelta:(t,n)=>{Je.orbitX=t,Je.orbitY=n},onBrakeCue:()=>ut.cue("brake"),onResize:()=>{Je.resize(),lt.resize()},onVisibilityChange:t=>{Q0=t,Go=0}}),Cs.bind(),document.addEventListener("fullscreenchange",()=>{let t=!!document.fullscreenElement;tg("full",t?"collapse":"expand",t?"Exit fullscreen (G)":"Fullscreen (G)")}),Mn.snap(),Ir=Ft.tick(0,Ae,{},Yr,0,!1);let i={...Ir,headlight:Ft.headlight,echoRender:Ft.toEchoRenderSnapshot(Mn.renderPose,0)};Je.draw(0,0,Mn.renderPose,i),lt.draw(0,Mn.renderPose,i);let e=Yt("#loading");e.style.opacity=0,e.style.pointerEvents="none",setTimeout(()=>e.remove(),550),document.body.dataset.ready="true",requestAnimationFrame(ig)}ZM().catch(i=>{console.error(i),Yt("#message").textContent="Flight systems could not start. Open the file in Chrome or Edge with hardware acceleration and WebGL 2 enabled."});
