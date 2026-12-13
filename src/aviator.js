/* The pilot's face is modelled in local coordinates, looking down +X. */
const fur=finish('151727',.14,0,4),seal=finish('281622',.27,0,6),leather=finish('87442a',.42,0,6),saddle=finish('a6572b',.35,0,6),
      scarfRed=finish('e8122a',.30),silk=finish('ff3841',.26),wool=finish('ffedca',.18,0,4),pupil=finish('070914',.60),
      lens=finish('29baca',.88,0,3),sparkle=finish('fffefa',0,0,2);
function aviator(r){
  const head=new Mesh(),eyes=new Mesh(),suit=new Mesh();
  suit.orb([-.32,.84,0],[.461,.53,.47],leather,36,20);
  suit.orb([-.30,1.008,0],[.485,.193,.57],scarfRed,36,16);
  suit.orb([-.35,1.079,0],[.49,.134,.56],silk,36,14);
  suit.orb([-.798,1.07,.25],[.245,.161,.208],scarfRed);
  for(const s of [1,-1]){
    if(s===-1){
      suit.tube(curve(14,t=>bez([-.4,.94,s*.326],[-.29,.669,s*.618],[.06,.694,s*.525],[.239,.856,s*.329],t)),t=>.157+.026*sin(PI*t),leather,18);
      suit.orb([.172,.80,s*.415],[.152,.148,.125],wool,22,12);
      suit.orb([.288,.862,s*.352],[.155,.162,.137],fur);
      suit.orb([.251,.91,s*.24],[.087,.079,.096],fur,16,9);
    }
    suit.tube([[.26,.867,s*.36],[.3,.733,0]],.031,coal,10);
    suit.orb([.26,.867,s*.36],[.047,.056,.046],brass,14,9);
  }
  const hand=new Mesh(),pad=finish('cd7b74',.21,0,4);
  hand.orb([0,0,0],[.121,.166,.172],fur,26,16);
  hand.orb([.119,-.026,0],[.019,.069,.079],pad,16,12);
  for(const [y,z] of [[.078,-.105],[.126,0],[.078,.105]]){
    hand.orb([.018,y,z],[.107,.088,.083],fur,18,10);
    hand.orb([.121,y+.015,z],[.016,.032,.029],pad,12,8);
  }
  hand.orb([.046,-.014,-.139],[.071,.073,.082],fur,16,9);
  r.upload('hand',hand);
  head.orb([0,0,0],[.69,.681,.778],porcelain,64,42);
  // Project the eye patches and blush onto the cheeks so they stay flush in profile.
  function cheek(y,z,push=0){return [.69*sqrt(max(.001,1-(y/.681)**2-(z/.778)**2))+push,y,z]}
  function spot(y,z,h,w,lean,mat,bias){
    const mk=(a,k)=>{let v=cos(a)*k*h,d=sin(a)*k*w;return cheek(y+v*cos(lean)+d*sin(lean),z-v*sin(lean)+d*cos(lean),bias+.018*(1-k*k))};
    head.grid(38,10,(u,v)=>mk(u*TAU,.001+.999*v),mat,{loop:true});
  }
  for(const s of [-1,1]){
    spot(-.047,.341*s,.249,.182,.55*s,fur,.008);
    spot(-.236,.476*s,.044,.094,.15*s,finish('ff9890',.13),.008);
    const anchor=cheek(-.003,.283*s,.017);
    eyes.at(chain(tr(...anchor),ry(-.38*s)),()=>{
      eyes.orb([0,0,0],[.061,.134,.12],finish('080a13',.19),30,18);
      eyes.orb([.028,.002,-.006*s],[.056,.112,.095],finish('804530',.4),26,16);
      eyes.orb([.048,.014,-.012*s],[.048,.094,.085],pupil,28,16);
      eyes.orb([.088,.053,.021-.012*s],[.017,.036,.033],sparkle,16,10);
      eyes.orb([.087,-.018,-.041-.009*s],[.011,.014,.014],sparkle,10,8);
    });
  }
  head.orb([.619,-.164,0],[.132,.176,.244],finish('fff2dd',.20,0,4),34,20);
  head.orb([.75,-.102,0],[.062,.064,.094],finish('211927',.52),26,16);
  head.orb([.799,-.079,.022],[.01,.013,.024],finish('94818a',.5),12,7);
  head.tube([[.75,-.119,0],[.755,-.204,0]],.011,seal,8);
  for(const s of [-1,1])head.tube(curve(12,t=>bez([.756,-.19,0],[.749,-.235,s*.037],[.739,-.239,s*.093],[.73,-.19,s*.13],t)),t=>.013*(1-.53*t),seal,8);
  // Helmet: a tailored cap with bound seams, cut away over the forehead.
  function cap(t,v,o=0){
    const edge=.065+.397*cos(t)-.065*sin(t)**2,b=lerp(edge,PI*.49997,v);
    return [(.72+o)*cos(b)*cos(t),(.723+o)*sin(b),(.804+o)*cos(b)*sin(t)];
  }
  head.grid(72,24,(u,v)=>cap(TAU*u,v),leather,{loop:true});
  head.tube(curve(72,u=>cap(TAU*u,0)),.027,seal,10,true);
  head.tube(curve(72,u=>cap(TAU*u,.028,.006)),.009,saddle,7,true);
  for(const s of [1,-1]){
    for(const angle of [.69,2.45])head.tube(curve(25,u=>cap(s*angle,u,.004)),.013,saddle,8);
    head.orb([-.096,.432,s*.628],[.188,.239,.236],fur,34,20);
    head.orb([.027,.426,s*.678],[.083,.143,.135],finish('332639',.24,0,4),24,16);
    // Earphones, with a thin leather strap and miniature wing rosette.
    head.at(chain(tr(-.078,-.026,.75*s),ry(-s*PI/2)),()=>{
      head.orb([0,0,0],[.116,.247,.222],seal,26,16);
      head.ring([.065,0,0],.175,.035,brass,32,8);
      head.orb([.105,0,0],[.059,.159,.159],leather,22,14);
      head.ring([.145,0,0],.105,.011,gold,26,7);
      head.orb([.166,0,0],[.024,.04,.04],gold,14,9);
    });
    head.tube(curve(22,u=>cap(s*(.634+1.705*u),.149,.014)),.047,seal,10);
    // Raised flight goggles. The domed lenses reflect a moving cloud band.
    head.at(chain(tr(.524,.42,.278*s),ry(-.44*s),rz(.52)),()=>{
      head.orb([-.017,0,0],[.11,.25,.258],seal,30,16);
      head.ring([.046,0,0],.209,.046,brass,48,10);
      head.ring([.078,0,0],.209,.024,gold,44,10);
      head.orb([.074,0,0],[.088,.196,.196],lens,40,20);
      head.ring([.088,0,0],.184,.009,coal,42,8);
      head.tube(curve(10,k=>{let a=-.72+k*.88;return [.142,.119*cos(a),.119*sin(a)]}),.009,sparkle,6);
    });
  }
  head.tube(curve(16,k=>[.63+.039*sin(k*PI),.441+.036*sin(k*PI),-.127+.254*k]),.034,gold,10);
  head.orb([0,.716,0],[.077,.026,.077],brass,18,10);
  r.upload('jacket',suit);r.upload('head',head);r.upload('eyes',eyes);
}
function animatePilot(f,r){
  const p=f.phase,beat=sin(p*24),look=.42+.16*cos(p*5)+.23*f.greeting+.062*sin(p*13);
  const head=chain(tr(-.253+.025*sin(p*20),1.65+.025*beat,.032*sin(p*9)),ry(-look),rz(.031+.061*sin(p*9)+.09*f.greeting),rx(.056*sin(p*14)-.127*f.greeting));
  let blink=1;
  for(const t of [3.17,7.61,10.6,14,14.39,19.11,25.23,28.72,34.2,38.65,43.22,47.6,51.95,55.8,60.23])blink=min(blink,smooth(.018,.129,abs(f.t-t)));
  const eyes=mul(head,sc(1,.041+.959*blink,1));
  const spinner=rx(p*343);
  const fabric=new Mesh();
  for(const s of [0,1]){
    const drape=(u,v)=>{
      const q=19*p-8*u+1.45*s,ht=s?.162:.222;
      const drag=u*(s?1.45:1.95)-pow(abs(v-.5)*2,1.2)*.09*u;
      return [-.831-drag,1.061+(.342-.28*s)*u+.17*sin(PI*u)+u*(.154*sin(q)+.066*sin(1.7*q+.7*u-1.3*p))+(v-.5)*ht*(1+.35*cos(q)),.263-.19*s+u*.158*cos(q*.75+.75*p)+.043*sin(v*PI+q)];
    };
    fabric.grid(32,5,drape,s?cherry:scarfRed);fabric.tube(curve(26,u=>drape(u,1)),.009,silk,6);
    for(const x of [.8,.866])fabric.grid(2,6,(u,v)=>add(drape(x+.031*u,v),[0,0,.004]),x>.81?cream:gold);
  }
  r.upload('fabric',fabric);
  // The near paw only leaves the yoke during two level passages.
  const wave=smooth(2.12,2.92,f.t)-smooth(4.73,5.58,f.t)+smooth(29.86,30.75,f.t)-smooth(32.6,33.32,f.t);
  const swish=sin(79*p)*wave;
  const palm=vMix([.277,.875,.368],[-.304+.114*swish,1.422+.052*cos(p*158),1.065+.052*swish],wave);
  const wrist=add(palm,vMix([-.102,-.063,.055],[-.014-.08*swish,-.157,-.048],wave));
  const hand=chain(tr(...palm),ry(-.705),rz(-.92*(1-wave)-.37*swish),rx(.15*swish));
  const sleeve=new Mesh();
  const elbow=vMix([-.09,.645,.612],[-.216,.87,.96],wave);
  sleeve.tube(curve(14,k=>bez([-.397,.911,.324],[-.394,.733+.13*wave,.628],elbow,wrist,k)),k=>.144+.028*sin(PI*k),leather,16);
  sleeve.orb(wrist,[.157,.116,.157],wool,20,12);r.upload('sleeve',sleeve);
  return {head,eyes,spinner,arcs:spinner,hand};
}
