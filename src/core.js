/* Coordinates in the hangar: +X runs from tail to spinner, +Y up, +Z out along the near wing. */
'use strict';
const PI=Math.PI, TAU=2*PI, {sin,cos,sqrt,pow,abs,min,max,floor,exp}=Math;
const sat=v=>max(0,min(1,v)), lerp=(a,b,t)=>a+(b-a)*t, wrap=(v,m=1)=>v-m*floor(v/m);
function smooth(a,b,v){let u=sat((v-a)/(b-a));return u*u*(3-2*u)}
function rnd(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let k=Math.imul(seed^seed>>>15,1|seed);k^=k+Math.imul(k^k>>>7,61|k);return ((k^k>>>14)>>>0)/4294967296}}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], times=(a,v)=>[a[0]*v,a[1]*v,a[2]*v];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>times(a,1/(sqrt(dot(a,a))||1)), vMix=(a,b,t)=>add(a,times(sub(b,a),t));
const I=()=>[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
function mul(a,b){const r=[];for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)r[j+i]=a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3];return r}
const chain=(...ms)=>ms.reduce(mul), tr=(x=0,y=0,z=0)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const rx=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1];
const ry=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1];
const rz=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
const sc=(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
const about=(p,m)=>chain(tr(...p),m,tr(...times(p,-1)));
function pos(m,p,w=1){const [x,y,z]=p;return [x*m[0]+y*m[4]+z*m[8]+w*m[12],x*m[1]+y*m[5]+z*m[9]+w*m[13],x*m[2]+y*m[6]+z*m[10]+w*m[14]]}
const rgb=h=>{const n=parseInt(h.replace('#',''),16);return [n>>16&255,n>>8&255,n&255]};
const ink=(a,b,t=0,alpha=1)=>{const [x,y,z]=vMix(rgb(a),rgb(b||a),t);return `rgba(${x|0},${y|0},${z|0},${alpha})`};
function surface(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')}
function stops(g,cols){cols.forEach((c,i)=>typeof c=='string'?g.addColorStop(i/(cols.length-1),c):g.addColorStop(...c));return g}
const ramp=(c,x,y,a,b,...cols)=>stops(c.createLinearGradient(x,y,a,b),cols);
const glow=(c,x,y,r,...cols)=>stops(c.createRadialGradient(x,y,0,x,y,r),cols);
function oval(c,x,y,w,h,color,angle=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fill()}
function path(c,pts,color,width=0){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}}
const $=name=>document.getElementById(name);
const query=new URLSearchParams(location.search), period=64;
function showProblem(message){$('notice').textContent=message;$('notice').hidden=false}
window.addEventListener('error',e=>showProblem(e.message+' · '+(e.filename||'').split('/').pop()+' '+e.lineno));
