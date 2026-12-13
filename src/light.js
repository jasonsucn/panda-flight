/* All lighting is in view space. The environment is procedural, so even a tiny brass rivet reflects the sky. */
const solidVS=`#version 300 es
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec3 color;
layout(location=3) in vec3 material;
layout(location=4) in vec2 tex;
uniform mat4 model,projection,shadowView;
uniform mat3 normalMat;
out vec3 N,P,base;
out vec4 occ;
out vec2 uv;
flat out vec3 mat;
void main(){
  vec4 q=model*vec4(p,1.); P=q.xyz;
  N=normalMat*n; base=color; mat=material; uv=tex;
  occ=shadowView*q;
  gl_Position=projection*q;
}`;
const solidFS=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 N,P,base;
in vec4 occ;
in vec2 uv;
flat in vec3 mat;
uniform vec3 light;
uniform float distanceToEye,dusk,clock;
uniform sampler2D paint;
uniform sampler2DShadow shadow;
out vec4 pixel;
float noise(vec2 v){vec3 a=fract(v.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float shade(float nl){
  vec3 q=occ.xyz*.5+.5;
  q.z-=.00065+.00125*(1.-nl);
  #ifdef LITE
    return texture(shadow,q);
  #else
    vec2 t=vec2(.00062,.00026);
    return .25*(texture(shadow,q+vec3(t,0.))+texture(shadow,q-vec3(t,0.))+texture(shadow,q+vec3(t.y,-t.x,0.))+texture(shadow,q-vec3(t.y,-t.x,0.)));
  #endif
}
vec3 env(vec3 r,float gloss){
  float elevation=r.y+.045*sin(8.*r.x+clock*.39269908)+.018*sin(18.*r.z);
  float d=.012+.11*(1.-gloss);
  vec3 top=mix(vec3(.13,.48,.89),vec3(.32,.13,.47),dusk);
  vec3 sky=mix(vec3(.84,1.,1.2),top,smoothstep(.05,.78,elevation));
  vec3 ground=mix(vec3(.075,.105,.19),vec3(.72,.85,1.),smoothstep(.0,1.,-elevation));
  float edge=smoothstep(-d,d,elevation);
  vec3 e=mix(ground,sky,edge);
  float cloud=elevation-.115-.13*sin(5.*r.x+2.*r.z+clock*.19634954)-.055*sin(12.*r.x+2.*r.z);
  e+=vec3(1.,.89,.74)*(.8-.38*dusk)*(1.-smoothstep(0.,.075+d,abs(cloud)))*edge;
  return e;
}
void main(){
  vec3 v=normalize(vec3(0,0,distanceToEye)-P);
  vec3 n=normalize(N);if(dot(n,v)<0.) n=-n;
  float gloss=mat.x,metal=mat.y,kind=mat.z;
  float nv=clamp(dot(n,v),.0,1.),nl=dot(n,light);
  float rim=1.-nv, fres=rim*rim*rim*rim;
  vec3 r=reflect(-v,n),albedo=base;
  if(kind==1.)albedo*=texture(paint,uv).rgb;
  if(kind==2.){pixel=vec4(base,1.);return;}
  float grain=noise(gl_FragCoord.xy);
  float direct=shade(clamp(nl,0.,1.));
  float key=smoothstep(-.42,1.1,nl)*direct;
  vec3 sun=mix(vec3(1.,.92,.74),vec3(1.,.59,.34),dusk);
  vec3 sky=mix(vec3(.60,.78,1.),vec3(.54,.44,.85),dusk);
  vec3 bounce=mix(vec3(.51,.54,.69),vec3(.35,.25,.50),dusk);
  vec3 ambient=mix(bounce,sky*.94,n.y*.5+.5);
  ambient+=vec3(.17,.105,.08)*max(0.,-n.y)*max(.0,n.z);
  ambient*=.76+.24*direct;
  vec3 fill=vec3(.23,.19,.18)*max(.0,dot(n,vec3(-.48,.4,.75)));
  vec3 col=albedo*(ambient+fill+sun*key*.63);
  vec3 e=env(r,gloss);
  float refl=pow(gloss,2.)*(.065+.20*fres+.15*pow(1.-nv,2.));
  col=mix(col,e*mix(vec3(1.),albedo,.35),refl);
  col=mix(col,albedo*(.18+1.28*e)+albedo*.32*key,metal);
  float sunDot=max(.0,dot(light,r));
  float spec=pow(sunDot,exp2(3.+7.*gloss));
  float strip=pow(max(0.,dot(r,normalize(vec3(-.45,.73,.53)))),34.);
  col+=sun*(spec*1.65+.30*pow(sunDot,16.))*gloss*direct+vec3(.54,.82,1.)*strip*.42*gloss;
  col+=sun*(.07+.42*gloss+.22*metal)*smoothstep(.36,.98,rim)*(.45+.65*n.y)*(.4+.6*direct);
  col+=sun*pow(max(0.,dot(n,normalize(vec3(light.xy,-.45)))),4.)*pow(rim,2.)*.65;
  float alpha=1.;
  if(kind==3.){ // coated glass
    vec3 glass=mix(vec3(.008,.027,.10),vec3(.01,.85,.94),smoothstep(-.15,1.,-r.y));
    col=glass+e*vec3(.16,.33,.43)+.4*fres+sun*spec+.65*strip;
    col+=vec3(.31,.77,.8)*(1.-smoothstep(.0,.048,abs(r.y-.53*r.x-.31)))*.75;
  }else if(kind==4.){
    col+=vec3(.81,.84,.97)*(.08*rim+.13*rim*rim)+sun*(.085*key+.27*fres)*max(.0,n.y+.1);
    col+=(grain-.5)*.045;
  }else if(kind==6.) col+=(grain-.5)*.04;
  else if(kind==7.)alpha=.40;
  else if(kind==8.){alpha=.18+.55*rim*rim;col=e*vec3(.67,.97,1.2)+spec;}
  else if(kind==9.){ // exposure arc around each propeller tip
    float sweep=uv.y;
    alpha=(1.-sweep)*(1.-sweep)*(.085+.15*smoothstep(.74,1.,uv.x));col=base;}
  col+=mix(vec3(.02,.02,.025),vec3(.01,.005,.068),dusk);
  col=mix(col,vec3(1.)-.15*exp((vec3(.85)-col)*6.67),step(.85,col));
  pixel=vec4(max(col,vec3(0.)),alpha);
}`;
const depthVS=`#version 300 es
layout(location=0) in vec3 p;
uniform mat4 lightMatrix;
void main(){gl_Position=lightMatrix*vec4(p,1.);}`;
const depthFS=`#version 300 es
precision mediump float;
void main(){}`;
