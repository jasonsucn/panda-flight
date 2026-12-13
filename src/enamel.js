/* Vector paint masks share a single 2048 x 2048 sheet. Upper half = fuselage, lower left = wing. */
const ruby=finish('e71e27',.86),cherry=finish('b81324',.75),cream=finish('fff1cf',.64),coal=finish('172338',.42,.16),
      gold=finish('ffb740',.78,.75),brass=finish('c77d31',.76,.78),steel=finish('b2b9bd',.83,.84),rubber=finish('111526',.16),
      vanish=finish('ffffff',.78,0,1),porcelain=finish('fffbee',.3,0,4);
function paintSheet(){
  const g=surface(2048,2048),paper='#fff3d2',sun='#ffbd38',dark='#861326';
  const red='#f02026';g.fillStyle=red;g.fillRect(0,0,2048,2048);
  function stroke(points,c,w){path(g,points,c,w)}
  function bolt(x,y,r){oval(g,x,y+1,r,r,'#65052395');oval(g,x,y-1,r*.8,r*.8,'#ffb18e80')}
  function star(x,y,r,ink,n=5){let p=[]; for(let i=0;i<2*n;i++){let a=i*PI/n,rad=r*(i%2?.47:1);p.push(x+sin(a)*rad,y-cos(a)*rad)}path(g,p,ink)}
  function badge(x,y,r){
    for(const [s,c] of [[1,paper],[.85,dark],[.715,red]])oval(g,x,y,r*s,r*s,c);
    star(x,y,r*.59,paper);
  }
  g.save();g.beginPath();g.rect(0,0,2048,1024);g.clip();
  // The midline of each side unwraps to y=256 or 768. Tail to nose is left to right.
  for(let s of [1,-1]){
    g.save();if(s===-1){g.translate(0,1024);g.scale(1,-1)}
    const ribbon=(y,d,c)=>{
      g.fillStyle=c;g.beginPath();g.moveTo(-2,y-55*d);g.bezierCurveTo(805,y-39*d,1500,y+85,2049,y+79);g.lineTo(2052,y+82);g.bezierCurveTo(1340,y+142,780,y+100*d,-2,y+102*d);g.fill();
    };
    g.fillStyle=paper;g.beginPath();g.moveTo(-2,404);g.bezierCurveTo(670,421,1250,443,2050,369);g.lineTo(2050,524);g.lineTo(-2,524);g.fill();
    ribbon(251,1.1,sun);ribbon(251,.84,paper);
    for(const i of [260,767,1170,1720,2010]){
      stroke([i,8,i,514],'#790f253d',2);stroke([i+2,8,i+2,514],'#ffffff34',1.5);
      for(let y=24;y<514;y+=23)bolt(i-8,y,2.15);
    }
    for(let x=800;x<1980;x+=26)bolt(x,398,1.6);
    g.save();g.translate(1250,226);g.scale(1,.87);
    for(let d of [-1,1])for(let i=0;i<3;i++)path(g,[d*52,-47+i*29,d*(183-i*27),-47+i*29,d*(158-i*27),-24+i*29,d*60,-24+i*29],paper);
    badge(0,0,91);g.restore();
    g.save();g.translate(604,202);g.rotate(.01);g.scale(1.04*s,1);
    g.font='italic 900 188px Arial, sans-serif';g.textAlign='center';g.lineJoin='round';g.strokeStyle=dark;g.lineWidth=15;g.strokeText('07',0,65);g.fillStyle=paper;g.fillText('07',0,65);g.restore();
    g.restore();
  }
  g.restore();
  g.save();g.translate(0,1024);g.beginPath();g.rect(0,0,1024,1024);g.clip();
  // Span (root to tip) runs horizontally. The section parameter follows a cosine.
  for(let i of [0,1]){
    g.save();if(i){g.translate(0,1024);g.scale(1,-1)}
    g.fillStyle=paper;g.fillRect(0,0,1024,32);g.fillRect(0,480,1024,40);
    g.fillStyle=sun;g.fillRect(0,455,1024,14);
    for(let [x,w] of [[746,26],[795,109]]){g.fillStyle=paper;g.fillRect(x,0,w,515)}
    for(let x=200;x<895;x+=116){stroke([x,1,x,500],'#58051242',1.7);stroke([x+2,1,x+2,500],'#ffda9e57',2);for(let j=29;j<500;j+=29)bolt(x-5,j,1.65)}
    stroke([382,495,382,354,916,354,916,498],'#4a051e85',4);stroke([382,350,916,350],'#ffdbb850',2);
    g.save();g.translate(565,199);g.scale(.7,1);badge(0,0,168);g.restore();g.restore();
  }
  g.restore();
  // Tail fin
  g.save();g.translate(1024,1024);g.fillStyle=paper;g.fillRect(0,45,1024,119);g.fillStyle=sun;g.fillRect(0,182,1024,27);
  badge(506,535,243);stroke([242,70,242,1010],'#761a284d',5);for(let j=108;j<1010;j+=43)bolt(256,j,4);g.restore();
  return g.canvas;
}
