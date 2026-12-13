/* The sky is a stack of moving paintings. Distances expressed in screen heights
   make the cloud banks independent of resolution and camera zoom. */
function makeWorld(c,fx){
  const cloud=cloudLibrary(),silkCloud=cirrusArt(),island=[cliffArt(5,true),cliffArt(21,false)],
        lantern=['#db493e','#0ca7b2','#fb9b32'].map(balloonArt);
  const random=rnd(9042),dust=Array.from({length:94},()=>[random(),random(),random(),random()]),
        sheets=Array.from({length:96},()=>[random(),random(),random(),random()]);
  const star=cSpark(),planet=makeMoon(),rays=makeRays();
  function cSpark(){const g=surface(100,100);oval(g,50,50,50,50,glow(g,50,50,50,'#fff','#fff6b4b0','#ffc26645','#ffc26600'));return g.canvas}
  function makeRays(){
    const g=surface(920,920);g.translate(460,460);
    for(let i=0;i<116;i++){
      g.rotate(random()*TAU);const size=random()**3*.21+.003;
      g.beginPath();g.moveTo(0,0);g.arc(0,0,457,-size,size);g.closePath();
      g.fillStyle='rgba(255,231,164,'+(.07*random())+')';g.fill();
    }
    g.globalCompositeOperation='destination-in';g.fillStyle=glow(g,0,0,457,'#fff','#ffffffab','#fff0');g.fillRect(-460,-460,920,920);return g.canvas;
  }
  function makeMoon(){
    const g=surface(824,500);g.translate(412,249);g.rotate(-.29);
    function rings(a){
      for(let i=0;i<70;i++){
        let r=244+random()*143;if(r>313&&r<332)continue;
        g.beginPath();g.ellipse(0,0,r,r*.18,0,a,a+PI);g.strokeStyle=r>334?'#fffbdc5c':'#edffff60';g.lineWidth=r>334?1:2.3;g.stroke();
      }
    }
    rings(PI);g.save();g.beginPath();g.arc(0,0,176,0,TAU);g.clip();
    g.fillStyle=glow(g,81,-60,255,'#fff6d9','#f5edda','#8ed1fb','#96c9ee');g.fillRect(-190,-190,380,380);
    for(let j=0;j<152;j++){
      const h=random()*370-184;
      g.beginPath();g.ellipse(0,h,210,38,0,0,PI);g.lineWidth=1+4*random();g.strokeStyle=j%3?'#ffffff34':'#b17fd428';g.stroke();
    }
    g.restore();rings(0);return g.canvas;
  }
  function wakeTrails(g,f){
    const {t,h,w,phase}=f,loop=smooth(18.7,19.9,t)-smooth(22.8,24.6,t);
    const power=max(f.dive,loop),duration=.38+.29*f.dive+1.17*loop;
    const count=24,track=curve(count,u=>shot(t-u*duration,w,h));
    g.save();g.globalCompositeOperation='screen';
    for(const s of [-1,1]){
      const points=track.map((frame,i)=>{
        const u=i/count,[x,y]=frame.project([-.216,-.061,3.921*s]);
        const shrinking=1-u*(.14+.54*loop);
        return [f.cx+(x-f.cx)*shrinking-u*h*(.264+.32*power),f.cy+(y-f.cy)*shrinking+h*u*(.024*sin(phase*13+u*4)+.057*f.dive)];
      });
      for(let j=0;j<3;j++){
        const left=[],right=[];
        for(let i=0;i<=count;i++){
          const a=points[max(0,i-1)],b=points[min(count,i+1)],u=i/count;
          const dx=b[0]-a[0],dy=b[1]-a[1],width=h*(.001+u*(.002+.016*power))*(1+j*1.95)/max(.01,Math.hypot(dx,dy));
          const [x,y]=points[i];left.push(x-dy*width,y+dx*width);right.unshift(x+dy*width,y-dx*width);
        }
        const finish=points[count],start=points[0];
        g.globalAlpha=(.53+power*.31)*[1,.25,.08][j];
        path(g,left.concat(right),ramp(g,...start,...finish,'#fffdf3e0','#b9faff6b','#dff4ff00'));
      }
    }
    g.restore();
  }
  function drawWorld(f){
    const {w,h,phase:p,az,dusk:d,roll,dive,t}=f;
    let sx=w*.837+.09*h*sin(p*2)-.197*h*(az-.6),sy=h*(.196+.06*sin(p*3)+.311*d-.062*dive);
    const sunTint=ink('fffde9','fff0b4',d),edge=ink('b9efff','ffad79',d);
    c.save();c.translate(w*.5,h*.5);c.rotate(roll);c.translate(-w*.5,-h*.5);
    const pad=max(w,h)*.3;
    c.fillStyle=ramp(c,0,-.14*h,0,h,[0,ink('0a399e','191743',d)],[.192,ink('1261c7','3b2e78',d)],[.433,ink('40adf7','bd628f',d)],[.629,ink('9ee6ff','ff9a64',d)],[.744,edge],[1,ink('3f8ad4','5f4da0',d)]);
    c.fillRect(-pad,-pad,w+2*pad,h+2*pad);
    const b=glow(c,sx,sy,h*.93,ink('fffedb','ffde5b',d,.94),ink('b9f4ff','ffac63',d,.55),ink('659fff','ff7871',d,.20),'#fff0');
    c.fillStyle=b;c.fillRect(-pad,-pad,w+2*pad,h+2*pad);
    // Twin moons, seen through the blue high atmosphere.
    const moonX=.232*w-h*.18*sin(p)+.051*h*(az-.63),moonY=(.11+.094*sin(p*2)-d*.007)*h;
    c.globalCompositeOperation='screen';c.globalAlpha=.26+.26*d;c.drawImage(planet,moonX-.342*h,moonY-.208*h,.684*h,.416*h);
    c.globalAlpha=.4;oval(c,moonX+h*.166,moonY-.113*h,.012*h,.012*h,'#f5ffff');c.globalAlpha=1;
    for(let j=0;j<3;j++){
      const x=wrap(.18+.64*j-.24*t/64*8,1.92)*w-.55*w;
      c.globalAlpha=.75;c.drawImage(silkCloud,x,-.14*h+j*.087*h,.89*w,.301*h);
    }
    c.globalAlpha=.41;c.save();c.translate(sx,sy);c.rotate(.17*sin(p*3));c.drawImage(rays,-.86*h,-.86*h,1.72*h,1.72*h);c.restore();
    c.globalAlpha=1;
    const sunR=(.026+.042*d)*h;
    oval(c,sx,sy,h*.41,h*.41,glow(c,sx,sy,h*.41,'#fff','#ffe99b9c','#ffbb483d','#ff860000'));
    oval(c,sx,sy,sunR,sunR,sunTint);
    oval(c,sx,sy,h*.108,h*.108,glow(c,sx,sy,h*.108,'#fffff5','#fff1b683','#ffb45800'));
    c.globalCompositeOperation='source-over';
    // Distant, slowly moving islands. Each orbit closes exactly after one film.
    function land(j,position,y,size,alpha,periods){
      const x=w*(wrap(position+.54-periods*2.08*t/64,2.08)-.54),a=h*size;
      y=h*(y+.027*sin(j*5+p*3)+.088*(f.cy/h-.56)-.108*dive);
      if(x<-.6*a||x>w+.6*a)return;
      c.globalAlpha=alpha*(1-d*.28)*.89;c.drawImage(island[j%2],x-a*.5,y-a*.4875,a,a*1.15);c.globalAlpha=1;
    }
    for(let i=0;i<6;i++)land(i+1,.058+i*.363,.54+.082*sin(i*3.4),.118+.12*sheets[i][0],.28,1);
    // Far horizon, lit gaps and increasingly taller towers of vapour.
    const offset=.07*sin(4*p)-dive*.139;
    function bank(layer,y,spread,size,vert,opacity,laps,count,field){
      const wide=max(w+2.2*h,3.6*h);
      for(let j=0;j<count;j++){
        let [a,b,q,l]=sheets[layer*14+j];
        let x=wrap((j+.41*a)/count-laps*t/period+.007*layer,1)*wide-(wide-w)*.5;
        const sw=size*h*(.78+q*.5)*max(1,w/(h*2.31));if(x<-.5*sw-.25*h||x>w+.5*sw+.25*h)continue;
        let cy=(y+spread*(b-.5)+offset*(.32+layer*.12)+.013*sin(p*4+l*TAU))*h;
        if(field)cy+=.11*h*(1-sat(abs(x/w-.5)*2));
        cloud(c,(floor(l*6)+layer)%6,x,cy,sw,vert*(.8+.35*a),opacity,d);
      }
    }
    bank(0,.625,.082,.48,.52,.68,1,13,false);
    bank(1,.65,.128,.63,.84,.84,1,11,true);
    land(1,.875,.538,.25,.58,2);land(2,.142,.395,.348,.91,2);land(4,1.27,.51,.49,.81,2);
    // Hot air balloons ride separate, very slow currents.
    for(const [j,x0,y0,s] of [[0,.757,.343,.058],[1,.84,.395,.032],[2,.69,.28,.023],[1,1.19,.19,.108],[0,1.1,.298,.048],[2,1.363,.22,.052]]){
      let x=w*(wrap(x0+.16-1.42*t/period,1.42)-.16),y=h*(y0+.032*cos(p*4+31*x0)-dive*.054);let k=s*h;
      c.globalAlpha=.72+.21*sin(x0*13);c.drawImage(lantern[j],x-k*.5,y-k*.5,k,k*1.307);
    }
    c.globalAlpha=1;
    // A small flock beats upwind.
    for(let i=0;i<8;i++){
      let x=(wrap(.45+i*.028-3.6*t/period,1.8)-.4)*w;
      let y=(.286+.048*sin(p*3+i*.58)+.023*cos(i*2.3))*h;
      let a=.006*h*(1+.36*sin(i*2)),dy=.49*a*cos(p*139+i*1.7);
      c.beginPath();c.moveTo(x-a,y+dy);c.quadraticCurveTo(x-a*.49,y-a*.43,x,y);c.quadraticCurveTo(x+.48*a,y-a*.43,x+a,y+dy);c.lineWidth=max(1,a*.19);c.strokeStyle=ink('2476a9','5b3670',d,.57);c.stroke();
    }
    bank(2,.826,.27,.86,.935,.96,2,9,true);
    const lower=ink('88bce8','614f99',d);c.fillStyle=ramp(c,0,h*.738,0,h*1.115,ink('bae3fc','854e87',d,0),lower,lower);c.fillRect(-pad,h*.738,w+pad*2,h*.65);
    bank(3,.985,.22,.955,.78,1,3,8,false);
    land(0,1.71,.673,.83,.93,3);
    bank(4,1.18,.247,1.31,.9,1,5,7,true);
    // Thin translucent rays cross the deeper layers.
    c.globalCompositeOperation='screen';c.globalAlpha=.19-.07*d;
    c.save();c.translate(sx,sy);c.rotate(sin(p*2)*.19);c.drawImage(rays,-1.61*h,-1.61*h,h*3.22,h*3.22);c.restore();
    c.restore();
    wakeTrails(c,f);
    // Front layer: incoming dust, passing mist, sunlight in the lens.
    fx.clearRect(0,0,w,h);fx.save();
    fx.globalCompositeOperation='screen';
    for(const s of [-1,1]){
      const [x,y]=f.project([-.216,-.061,3.921*s]);
      fx.globalAlpha=.73;let lightSize=h*(.047+.05*pow(.5+.5*cos(p*96+s*.6),8));fx.drawImage(star,x-lightSize*.5,y-lightSize*.5,lightSize,lightSize);
    }
    const intensity=.27+dive*.55;
    for(let j=0;j<dust.length;j++){
      const [a,b,q,l]=dust[j];
      const x=wrap(a-t/period*(8+floor(q*14)),1)*(w+h*.55)-h*.17;
      const y=(b+.1*sin(TAU*l+3*p)+.103*(x/w-.5)*cos(p*10))*h;
      const k=1-smooth(.08,.33,abs(y/h-.34))*(1-smooth(.11,.27,abs(x/w-.49)));
      fx.globalAlpha=(.24+q*.7)*intensity*k;
      if(q>.45){
        const len=h*(.004+.027*l+dive*.139*q);
        path(fx,[x,y,x+len,y-len*(.17*cos(10*p)+.1)],'#e9fbff',.48+.93*q);
      }else if(j%2){
        const rad=h*.0016*(.24+q*2);oval(fx,x,y,rad,rad,'#fff0b4');
      }
    }
    fx.globalCompositeOperation='source-over';fx.globalAlpha=1;
    for(let j=0;j<4;j++){
      const x=wrap(.19+j*.25-8*t/period,1)*4.28-1.64;
      const y=1.26+.102*cos(p*4+j)-.19*dive;
      if(x>=-1.25&&x<=2.25)cloud(fx,j+1,x*w,y*h,h*(1.03+.12*j),.77,.64,d);
    }
    // Brief white-outs as the camera slips through the same cloud deck twice.
    for(const at of [16.82,43.73]){
      const dt=t-at;if(abs(dt)<1.24){
        const a=1-smooth(.01,1.23,abs(dt));
        cloud(fx,4,w*(.5-dt*.91),.95*h,h*2.17,1,.52*a,d);
        fx.fillStyle=ink('e2f6ff','ffdead',d,.26*a);fx.fillRect(0,0,w,h);
      }
    }
    fx.globalCompositeOperation='screen';
    const ox=sx-w*.5,oy=sy-h*.5;
    sx=w*.5+ox*cos(roll)-oy*sin(roll);sy=h*.5+ox*sin(roll)+oy*cos(roll);
    const dx=w*.5-sx,dy=h*.5-sy;
    fx.globalAlpha=.63;
    for(let [l,size,col] of [[.32,.022,'#fff5ca35'],[.36,.008,'#fff69861'],[1.41,.046,'#4cecff35'],[1.57,.019,'#ffbc9936'],[1.89,.093,'#ff86751a']]){
      const x=sx+l*dx,y=sy+l*dy,r=h*size;
      oval(fx,x,y,r,r,glow(fx,x,y,r,col,'#c4f8ff0b',col,'#fff0'));
    }
    const flare=.44+.18*cos(p*3);fx.globalAlpha=flare;
    const a=glow(fx,sx,sy,h*.34,'#fff8d7ea','#ffca6866','#ff742800');oval(fx,sx,sy,h*.34,h*.34,a);
    fx.save();fx.translate(sx,sy);fx.scale(1,.023);oval(fx,0,0,h*.47,h*.47,glow(fx,0,0,h*.47,'#ffefc4ad','#fff5eb32','#fff0'));fx.restore();
    fx.globalCompositeOperation='source-over';fx.globalAlpha=1;
    const vignette=glow(fx,w*.5,h*.47,Math.hypot(w,h)*.58,[0,'#09235500'],[.57,'#09235500'],[1,'#0e0e4c49']);
    fx.fillStyle=vignette;fx.fillRect(0,0,w,h);
    fx.restore();
  }
  return drawWorld;
}
