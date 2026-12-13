/* No. 07, a short-bodied racing monoplane with a faired radial cowling. */
function aeroplane(r){
  const a=new Mesh(),prop=new Mesh(),blur=new Mesh(),glass=new Mesh();
  const loft=[[-3.33,.016,.12],[-3.28,.095,.12],[-3.10,.158,.12],[-2.84,.194,.114],[-2.43,.238,.104],[-2.08,.307,.092],[-1.58,.43,.073],[-1.18,.548,.053],[-.8,.661,.033],[-.34,.746,.016],[.12,.797,0],[.66,.84],[1.12,.836],[1.31,.79]];
  const skin=[];
  for(let i=1;i<loft.length;i++)for(let k=0;k<4;k++)skin.push(vMix(loft[i-1].map(n=>n||0).concat(0).slice(0,3),[...loft[i],0].slice(0,3),k/4));
  skin.push([1.31,.79,0]);
  a.lathe(skin,vanish,76,(u,v)=>[(skin[Math.round(v*(skin.length-1))][0]+3.33)/4.64,.001+u*.498]);
  a.lathe([[1.06,.841],[1.08,.865],[1.134,.87],[1.15,.845]],coal);
  a.ring([1.067,0,0],.843,.015,gold);
  a.lathe([[1.11,.84],[1.15,.87],[1.22,.884],[1.47,.882],[1.64,.854],[1.74,.798],[1.8,.70],[1.807,.63],[1.785,.591],[1.754,.574]],ruby,72);
  a.lathe([[1.74,.788],[1.785,.732],[1.811,.682],[1.814,.621],[1.79,.59],[1.743,.568]],gold,72);
  a.lathe([[1.747,.57],[1.706,.55],[1.688,.008]],coal,64);
  a.ring([1.24,0,0],.883,.022,cream);a.ring([1.553,0,0],.869,.009,cherry);
  for(let i=0;i<28;i++){
    a.at(rx(TAU*i/28),()=>a.orb([1.17,.877,0],[.014,.012,.014],steel,8,5));
    if(i%2)continue;
    a.at(rx(TAU*i/28),()=>{
      a.orb([1.733,.43,0],[.053,.13,.059],rubber,12,7);
      for(let j=0;j<3;j++)a.orb([1.754,.40+.04*j,0],[.046,.012,.063],steel,9,5);
    });
  }
  // Three air scoops and a plated collector pipe on each cheek.
  for(let s of [-1,1]){
    for(let j=0;j<3;j++)a.at(chain(tr(.865-j*.155,.124,.818*s-j*.008*s),rz(-.20)),()=>{
      a.orb([0,0,0],[.061,.138,.033],cherry,16,9);a.orb([-.018,0,.013*s],[.047,.116,.03],coal,16,8);
      a.tube(curve(12,u=>[.046*sin(u*PI),.124*cos(u*PI),.037*s]),.011,brass,6);
    });
    const pipe=curve(12,v=>bez([1.19,-.415,s*.60],[1.05,-.45,s*.824],[.96,-.426,s*.84],[.68,-.47,s*.864],v));
    a.tube(pipe,.065,brass);a.orb(pipe[12],[.016,.067,.067],coal,14,8);a.ring(pipe[12],.065,.011,steel,16,6);
  }
  a.lathe([[1.76,.228],[1.93,.237],[2.01,.221]],steel);a.ring([1.875,0,0],.244,.025,coal);
  prop.lathe([[1.92,.27],[1.983,.324],[2.075,.328],[2.235,.291],[2.356,.207],[2.425,.09],[2.447,.003]],ruby);
  prop.ring([2.017,0,0],.326,.024,cream);prop.ring([2.058,0,0],.327,.009,gold);
  prop.orb([2.428,0,0],[.05,.09,.09],gold);
  for(let i=0;i<3;i++){
    let turn=rx(i*TAU/3);
    prop.at(turn,()=>{
      prop.grid(16,36,(u,v)=>{
        const rad=.214+1.345*v,b=(.049+.105*sin(v*2.25))*(v>.9?sqrt(1-((v-.9)*9.98)**2):1);
        return [1.928+.034*sin(TAU*u)+b*cos(TAU*u)*(.58-.36*v),rad,.105*v*v+b*cos(TAU*u)]
      },(u,v)=>v>.882?gold:v>.795?cream:finish('182134',.63,.20),{loop:true});
    });
    blur.at(turn,()=>{
      for(let [low,high,c] of [[.3,1.32,'a6adc7'],[1.32,1.424,'fffffa'],[1.424,1.55,'ffce70']])blur.grid(2,22,(u,v)=>{
        const rad=lerp(low,high,u),a=-1.08*v+.065;return [1.934,rad*cos(a),rad*sin(a)];
      },finish(c,0,0,9));
    });
  }
  // Cambered sections with a rolled leading edge and elliptical wing tips.
  for(const s of [-1,1]){
    const section=(u,v)=>{
      const x=cos(u*TAU),tip=v>.82?sqrt(1-((v-.82)/.18001)**2):1;
      const thick=(.178-.104*v)*tip;
      return [.39-.61*v+x*(1.017-.311*v)*tip,-.314+.227*v+thick*(sin(u*TAU)*(1+.32*x)+.15*(1-x*x)),s*(.28+3.66*v)];
    };
    a.grid(44,52,section,vanish,{loop:true,uv:(u,v)=>[.001+.498*v,.501+u*.498]});
    a.tube(curve(31,u=>section(0,.11+u*.882)),.016,gold,7);
    const tip=section(.25,.995);a.orb(tip,[.092,.054,.062],finish(s>0?'ffeb99':'a6ffff',.6,0,2),15,9);
    a.grid(26,26,(u,v)=>{const w=sqrt(1-v*v*.99999);return [-2.644-.24*v+.59*w*cos(u*TAU),.105+.079*w*sin(u*TAU)+v*.092,s*(.05+v*1.28)]},ruby,{loop:true});
    a.tube(curve(24,t=>[-2.644-.24*t+.59*sqrt(1-t*t),.105+t*.092,s*(.05+t*1.28)]),.022,cream,7);
    // Undercarriage
    a.tube([[.25,-.57,s*.41],[.52,-1.07,s*.745]],.057,coal);
    a.tube([[.99,-.49,s*.447],[.603,-1.034,s*.755]],.066,brass);
    a.at(chain(tr(.544,-1.15,s*.764),ry(-PI/2)),()=>{
      a.ring([0,0,0],.207,.095,rubber,34,12);
      a.lathe([[-.079,.004],[-.082,.163],[.082,.163],[.085,.004]],steel,28);
      a.ring([s*.08,0,0],.12,.022,coal,26,8);a.orb([s*.10,0,0],[.04,.087,.087],gold,16,10);
    });
    a.orb([.482,-1.012,s*.762],[.48,.186,.157],ruby,32,12);
    a.tube(curve(16,v=>[.04+.87*v,-1.04+.042*sin(PI*v),s*(.777+.135*sqrt(max(0,1-(2*v-1)**2)))]),.017,cream,6);
  }
  // Rudder, shallow cockpit coaming, windscreen.
  a.grid(44,40,(u,v)=>{const t=TAU*u,w=sqrt(1-.99999*pow(v,2.95));return [-2.471-.347*v+.712*(1-.34*v)*w*cos(t),.139+v*1.103,.145*sin(t)*w*(1-.46*v)]},vanish,{loop:true,uv:(u,v)=>[.501+sat((1+cos(u*TAU))*.5)*.498,.501+(1-v)*.498]});
  a.orb([-.23,.658,0],[.856,.184,.606],finish('462229',.4));
  const coaming=curve(64,t=>[-.19+.81*cos(TAU*t),.709+.069*cos(TAU*t)-.14*sin(TAU*t)**2,.553*sin(TAU*t)]);
  a.tube(coaming,.057,brass,11,true);a.tube(coaming.map(p=>add(p,[0,.035,0])),.046,finish('572325',.5),10,true);
  const wind=(u,v)=>{let t=(u-.5)*PI,b=v*PI*.499;return [.489+.403*cos(t)*cos(b)+.034*sin(b),.717+.417*sin(b)-.076*abs(sin(t))*cos(b),.524*sin(t)*cos(b)]};
  glass.grid(30,12,wind,finish('9bebff',.89,0,8));
  a.tube(curve(30,u=>wind(u,0)),.026,brass);a.tube(curve(30,t=>wind(t<=.5?0:1,1-abs(2*t-1))),.017,gold);
  a.orb([-.982,.748,0],[.244,.385,.502],finish('82342b',.37),28,14);
  r.upload('body',a);r.upload('spinner',prop);r.upload('shield',glass,2);r.upload('arcs',blur,2);
}
