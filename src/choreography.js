/* A single continuous tracking shot. Knots are time, azimuth, tilt, bank, pitch,
   lens height, anchor X / Y, and camera roll. Interpolate with cyclic tangents. */
const flightPath=[
  [ 0,.632,.215,.085,.095, .194,.516,.572,-.027],
  [ 4,.872,.212,.045,.013, .206,.519,.593,.018],
  [ 8,.489,.120,.214,.160, .178,.462,.555,.057],
  [12,.307,.166,.075,.126, .154,.397,.486,.095],
  [15,.432,.253,.027,-.117,.127,.451,.430,.032],
  [18,.963,.182,.188,-.20, .121,.503,.555,-.152],
  [21,1.391,.165,.22,.027, .146,.531,.538,-.095],
  [25,1.054,.232,-.05,.179,.167,.493,.552,.087],
  [29,.664,.31,.147,.095, .201,.48,.592,.042],
  [32,.496,.121,.053,.126, .218,.526,.606,-.012],
  [36,.289,.072,-.125,.18,.161,.461,.505,.087],
  [40,.428,.113,.016,.155,.142,.406,.456,.0],
  [43,.774,.171,.081,-.153,.13,.519,.519,-.128],
  [46,1.135,.11,.20,-.019,.145,.538,.582,-.06],
  [50,.852,.186,.133,.073,.186,.548,.611,.033],
  [55,.56,.138,-.077,.178,.206,.473,.572,.052],
  [59,.265,.245,.143,.025,.167,.464,.556,-.082],
  [62,.41,.228,.124,.06,.180,.49,.523,-.045]
];
function trajectory(t){
  const n=flightPath.length,i=flightPath.findLastIndex?flightPath.findLastIndex(x=>t>=x[0]):flightPath.reduce((v,k,j)=>t>=k[0]?j:v,0);
  const a=flightPath[(i+n-1)%n],b=flightPath[i],c=flightPath[(i+1)%n],d=flightPath[(i+2)%n];
  const len=wrap(c[0]-b[0],period),k=(t-b[0])/len;
  return b.map((value,j)=>lerp(value,c[j],k*k*(3-2*k))+(1-k)*k*((1-k)*(c[j]-a[j])*len/wrap(c[0]-a[0],period)-k*(d[j]-value)*len/wrap(d[0]-b[0],period)));
}
function shot(time,w,h){
  const t=wrap(time,period),p=TAU*t/period;
  const [,az,tilt,bank,pitch,lens,x,y,roll]=trajectory(t);
  const greeting=smooth(2,3,t)-smooth(4.5,6,t)+smooth(29,31,t)-smooth(32,34,t)+smooth(50,51,t)-smooth(53,54,t);
  const dusk=smooth(26,39,t)-smooth(46,60,t);
  const dive=smooth(13,16,t)-smooth(19,22,t)+smooth(40,43,t)-smooth(45,49,t);
  const spin=TAU*smooth(19.2,22.6,t);
  const matrix=chain(rz(pitch+.039*sin(14*p)),rx(tilt+.025*sin(6*p)),ry(-az),rx(bank+.04*sin(12*p)+spin));
  const barrel=smooth(18.22,20,t)-smooth(21.8,23.61,t);
  const approach=1-.103*(smooth(1,3.5,t)-smooth(4.75,7,t))-.117*(smooth(25,27.75,t)-smooth(29.76,31.74,t));
  const eye=15.6+1.55*cos(4*p),scale=min(h*lens*approach*(1-.294*barrel),w*lens*.649*approach);
  const room=.038*(smooth(25,27,t)-smooth(29.66,31.6,t))+.027*(smooth(45,48,t)-smooth(50,52,t));
  const cx=w*(x+.011*sin(10*p)),cy=h*(lerp(y,.50,barrel)-room)+.078*scale*sin(16*p);
  return {w,h,t,phase:p,eye,scale,cx,cy,dive,bank,spin,dusk,roll,matrix,greeting,az,project(pt){const q=pos(matrix,pt),s=scale/(1-q[2]/eye);return [cx+s*q[0],cy-s*q[1],q[2]]}};
}
