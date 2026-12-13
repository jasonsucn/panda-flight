/* Cloud atlas. The depth of a noisy cluster of ellipsoids is projected once,
   then lit with the gradient of the front and three samples towards the sun. */
function cloudFactory(){
  const random=rnd(720),lut=Float32Array.from({length:65536},()=>random()-.5);
  function noise(x,y){
    const i=floor(x),j=floor(y),p=i&255,q=(i+1)&255,r=(j&255)<<8,s=((j+1)&255)<<8;
    let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
    return lerp(lerp(lut[p+r],lut[q+r],u),lerp(lut[p+s],lut[q+s],u),v);
  }
  function fb(x,y){return noise(x,y)+.49*noise(2.18*x+34,2.18*y)+.27*noise(x*4.42,y*4.42)+.137*noise(x*9.1,y*9.1)+.069*noise(18*x,18*y)}
  function form(seed,tall){
    const rng=rnd(seed),W=480,H=300,n=W*H,z=new Float32Array(n),height=new Float32Array(n);
    function puff(cx,cy,rx,ry,depth){
      const x0=max(0,floor(cx-rx)),x1=min(W,cx+rx),y0=max(0,floor(cy-ry)),y1=min(H,cy+ry);
      for(let j=y0;j<y1;j++){
        const dy=(j-cy)/ry,s=1-dy*dy;
        for(let i=x0;i<x1;i++){
          const dx=(i-cx)/rx,d=s-dx*dx;if(d<=0)continue;
          const a=depth*sqrt(d),k=j*W+i,sm=max(0,1-abs(z[k]-a)/15);
          z[k]=max(z[k],a)+sm*sm*3.75;
        }
      }
    }
    puff(237,214,188,42,44);
    for(let j=0;j<13;j++){
      let x=70+j*28,peak=Math.sin(j/12*PI),m=33+rng()*25+peak*16;
      let y=208-peak*(.44+rng()*.54)*tall*87-rng()*15;
      let r=m*(.57+.5*peak),h=min(y-20,r*(.74+rng()*.4));
      puff(x,y,r,h,r*.98);puff(x,lerp(y,221,.57),r*1.1,h*.95,49+rng()*46);
      for(let b=0;b<8;b++){
        const a=rng()*TAU,d=r*(.62+.37*rng()),v=6+rng()*.34*r;
        puff(x+cos(a)*d,y+sin(a)*d*.81,v,v*(.65+rng()*.42),v*(.97+rng()*.5));
      }
    }
    for(let b=0;b<59;b++){
      const x=39+rng()*400,rx=min(15+rng()*40,x-14,W-x-13),r=rx*(.27+rng()*.42);puff(x,218+rng()*26,rx,r,r*(1+rng()*.89));
    }
    for(let j=4;j<H-4;j++)for(let i=5;i<W-5;i++){
      const index=i+j*W,x=i*.032,y=j*.032;
      let tx=i+fb(x,y)*21,ty=j+fb(x+36.5,y+69)*18;
      let ax=floor(tx),ay=floor(ty),k=ay*W+ax;if(k<0||k>=n-W-1)continue;
      let d=lerp(lerp(z[k],z[k+1],tx-ax),lerp(z[k+W],z[k+W+1],tx-ax),ty-ay);
      if(d>0)height[index]=d+fb(x*2+7,y*2)*6;
    }
    const c=surface(W,H),m=surface(W,H),sun=c.createImageData(W,H),eve=m.createImageData(W,H);
    for(let j=5;j<H-5;j++)for(let i=5;i<W-5;i++){
      const k=i+j*W,h=height[k];if(h<=0)continue;
      const a=smooth(1,16,h)*smooth(279,226,j)*smooth(4,40,i)*smooth(4,40,W-i)*smooth(5,28,j);
      const slope=(height[k+3]-height[k-3]-height[k+4*W]+height[k-4*W])*.125;
      let light=.68+slope*.12-h*.0006+(175-j)*.0027;
      const block1=height[k-11*W+8]||0,block2=height[k-29*W+23]||0,block3=height[k-58*W+40]||0;
      light-=.16*smooth(-12,15,block1-h)+.21*smooth(-22,22,block2-h)+.26*smooth(-26,19,block3-h);
      light+=.055*fb(i*.056,j*.053);
      const edge=(1-smooth(6,32,h))*smooth(243,166,j);
      let l=sat(light+edge*.32),q=smooth(0,.83,l),s=smooth(.65,1,l),b=4*k;
      sun.data[b]=90+151*q+23*s;sun.data[b+1]=142+105*q+16*s;sun.data[b+2]=212+42*q-11*s;sun.data[b+3]=255*a;
      const o=smooth(.19,.83,l),f=smooth(.80,1,l);
      eve.data[b]=59+188*o+48*f;eve.data[b+1]=54+63*o+104*f;eve.data[b+2]=132+34*o+21*f;eve.data[b+3]=255*a;
    }
    c.putImageData(sun,0,0);m.putImageData(eve,0,0);return [c.canvas,m.canvas];
  }
  return form;
}
function cloudLibrary(){
  const bake=cloudFactory(),bank=Array.from({length:6},(_,i)=>bake(174+138*i,[1.29,.36,.72,1.12,.86,1.43][i]));
  return function(c,index,x,y,size,stretch,alpha,dusk){
    const [bright,red]=bank[index%bank.length];
    const h=size*.625*stretch;
    const old=c.globalAlpha;
    if(dusk<.997){c.globalAlpha=alpha*old;c.drawImage(bright,x-size*.5,y-h*.78,size,h)}
    if(dusk>.003){c.globalAlpha=alpha*old*dusk;c.drawImage(red,x-size*.5,y-h*.78,size,h)}
    c.globalAlpha=old;
  }
}
function cirrusArt(){
  const c=surface(1600,600),random=rnd(567);
  c.lineCap='round';
  for(let j=0;j<16;j++){
    let x=220+random()*1080,y=50+random()*525,len=150+random()*330;
    for(let i=0;i<68;i++){
      const off=(random()-.5)*56,line=5+random()*56,shift=off*3.5+random()*110;
      c.beginPath();c.moveTo(x-len+shift,y+off);c.bezierCurveTo(x-40+shift,y-76+off,x+120+shift,y+32+off*.3,x+len*.66+shift,y-94+off);
      c.strokeStyle=`rgba(255,255,255,${.013*random()})`;c.lineWidth=line*.2;c.stroke();
    }
  }
  c.globalCompositeOperation='destination-in';c.fillStyle=ramp(c,0,0,1600,0,'#fff0','#ffff','#ffff','#ffff','#fff0');c.fillRect(0,0,1600,600);
  c.fillStyle=ramp(c,0,0,0,600,'#fff0','#ffff','#ffff','#ffff','#fff0');c.fillRect(0,0,1600,600);
  return c.canvas;
}
