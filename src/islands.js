/* Painting the lighthouse archipelago. All coordinates in the 800 x 920
   portrait are relative to the grassy rim at (400,390). */
function cliffArt(seed,port){
  const c=surface(800,920),rng=rnd(seed),pick=(...items)=>items[floor(rng()*items.length)];
  const disk=(x,y,w,h,a)=>oval(c,x,y,w,h,a),poly=(a,col)=>path(c,a,col),line=(a,col,w)=>path(c,a,col,w);
  const cream='#fff5c9',chili='#e8442c',jade='#116372',deep='#174264';
  function rock(x,y,w,h){
    const left=x-w*.5,right=x+w*.5,tip=x+(rng()-.5)*w*.61,p=y+h;
    poly([left,y,right,y-12,right+4,y+h*.22,tip+w*.14,p-h*.1,tip,p,tip-w*.15,p-h*.05,left+7,y+h*.57],ramp(c,x,y,x,p,deep,'#243966','#245887'));
    poly([x-w*.21,y,x+w*.24,y-12,x+w*.22,y+h*.36,tip,p,tip-w*.15,p-h*.05],ramp(c,x,y,x,p,'#425d7a','#1d4b6f','#5398ac'));
    poly([x+w*.2,y,right,y-12,right+4,y+h*.22,tip+w*.11,p-h*.1,tip,p,x+w*.11,y+h*.53],ramp(c,x,y,x,p,'#e4b177','#588781','#225985'));
    for(let i=0;i<6;i++){
      const a=left+w*rng()*.96,dx=rng()*w*.11;
      poly([a,y,a+dx,y,lerp(a,tip,.5),y+h*(.08+rng()*.61)],pick('#151d5244','#fff3c321','#00143233'));
    }
  }
  function bush(x,y,r){
    disk(x,y,r,r*.79,'#145665');disk(x+r*.09,y-r*.27,r*.88,r*.69,pick('#339160','#4c9858','#52a762'));
    for(let i=0;i<13;i++){
      const a=rng()*TAU,b=r*rng()*.88,d=r*(.08+rng()*.27);
      disk(x+sin(a)*b,y-r*.23+cos(a)*b*.7,d,d*.8,cos(a)<-.28?pick('#f6e77b','#9dcc56','#ceed82'):pick('#25845a','#31845c','#68a941'));
    }
  }
  function pine(x,y,r){
    const w=r*.23;line([x,y,x,y-r*.6],deep,r*.052);
    for(let j=0;j<3;j++){
      const h=y-j*r*.21,b=w*(1-j*.19),top=h-r*.58;
      poly([x-b,h,x,top,x+b,h,x,h+r*.04],jade);poly([x-1,top,x+b,h,x+b*.29,h+r*.02],j===2?'#c4d356':'#74ac48');
    }
  }
  function village(x,y,w){
    c.save();c.translate(x,y);c.scale(w/44,w/44);
    c.fillStyle='#ffe7b4';c.fillRect(-25,-26,50,26);c.fillStyle='#b57358';c.fillRect(-25,-26,17,26);c.fillStyle=jade;c.fillRect(4,-14,8,14);
    for(let j of [-14,18]){c.fillStyle=deep;c.fillRect(j-3,-18,6,8);c.fillStyle='#ffe571';c.fillRect(j-1,-17,3,5)}
    poly([-30,-24,-16,-45,19,-45,30,-24],pick(chili,'#c32d35','#19768e'));poly([-30,-24,-16,-45,-4,-24],'#842c32');line([-14,-45,18,-45],cream,2);
    c.restore();
  }
  function beacon(x,y,w){
    c.save();c.translate(x,y);c.scale(w,w);
    const gradient=(a,b,d,e)=>ramp(c,-52,0,52,0,[0,a],[.46,b],[.77,d],[1,e]);
    for(let j=0;j<5;j++){
      let h=-j*38,b=54-j*4,k=b-4;
      poly([-b,h,-k,h-38,k,h-38,b,h],j%2?gradient('#8d253e','#df3324','#ff6630','#ffb13f'):gradient('#65769a','#c0c0ab','#fff6d3','#fff7db'));
      if(j>0){c.fillStyle=deep;c.fillRect(6,h-27,10,18);disk(11,h-26,5,5,deep);c.fillStyle='#ffe692';c.fillRect(8,h-23,4,11)}
    }
    c.fillStyle=deep;c.fillRect(-10,-33,20,33);disk(0,-31,10,10,deep);
    for(let j=-50;j<=50;j+=10)line([j,-190,j,-210],deep,2);
    c.fillStyle=deep;c.fillRect(-55,-202,110,12);c.fillRect(-53,-215,106,3);
    c.fillStyle=gradient('#056c8e','#69d3bf','#fff7bc','#ffa832');c.fillRect(-31,-255,62,50);
    for(let j=-30;j<=30;j+=20)line([j,-207,j,-254],deep,4);
    poly([-44,-251,-37,-265,-4,-293,3,-293,37,-265,44,-251],gradient('#942d3d','#f34b2e','#ff9b36','#ffea8b'));
    line([-43,-252,43,-252],deep,6);line([0,-287,0,-334],deep,4);disk(0,-332,6,6,'#ffc451');
    poly([0,-329,-64,-319,-44,-310,-66,-298,0,-309],chili);line([-1,-327,-60,-318],cream,3);
    disk(11,-229,63,63,glow(c,11,-229,63,'#fffbe6','#fffbc27b','#ffc23200'));
    c.restore();
  }
  function fall(x,y,w,h){
    c.save();c.translate(x,y);c.beginPath();c.moveTo(-w*.5,0);c.bezierCurveTo(-.57*w,h*.28,-.3*w,.62*h,-1.12*w,h);c.lineTo(w,h);c.bezierCurveTo(0,.58*h,w*.8,h*.22,w*.5,0);c.closePath();c.clip();
    c.fillStyle=ramp(c,0,0,0,h,'#f4ffe3','#50ddef','#b5fff4ce','#fffffc00');c.fillRect(-w*1.2,0,w*2.4,h);
    for(let i=0;i<33;i++){
      const a=w*(rng()-.5),b=rng()*h*.8;
      line([a,b*.01,a*.86,b],rng()>.2?'#ffffff68':'#008ac547',.4+rng()*5);
    }
    c.restore();
  }
  c.translate(400,390);
  rock(-9,-20,412,364);
  for(let j=0;j<15;j++){
    let x=(j-7)*42;rock(x,rng()*43-12,78+rng()*54,82+187*(1-abs(x)/330)+rng()*48);
  }
  for(let i=0;i<5;i++){let s=i%2?-1:1;rock(s*(267+70*rng()),154+106*rng(),14+32*rng(),23+45*rng())}
  disk(0,0,337,74,ramp(c,0,-55,0,60,'#bdda5e','#80bc46','#167152'));
  for(let j=0;j<38;j++){let x=rng()*566-283;pine(x,-24-rng()*55,35+rng()*90)}
  for(let j=0;j<52;j++)bush(rng()*556-278,-36-rng()*27,14+rng()*34);
  if(port){beacon(24,-33,.96);village(98,-29,70);village(-69,-12,85)}
  else{for(let j=0;j<14;j++)village(rng()*369-181,-rng()*63,28+rng()*42)}
  for(let j=0;j<65;j++){let a=rng()*TAU;const x=309*sin(a),y=12+38*cos(a);if(y>0&&abs(x)>71||abs(x)>240)bush(x,y,13+rng()*28)}
  for(let i=0;i<140;i++){
    const y=rng()*73-19,x=rng()*471-224;disk(x,y,.8+rng()*3,.8+rng()*1.8,pick('#fff486','#f5ac44','#f0ffa4','#fff'));
  }
  for(let i=0;i<70;i++){
    const x=613*rng()-308,y=71-abs(x)*.15;
    line([x,y,x-4,y+rng()*67],'#0d605a',2.6);bush(x,y,6+rng()*16);
  }
  fall(-122,58,24,277);fall(138,47,56,421);fall(187,43,13,323);
  return c.canvas;
}
function balloonArt(tone){
  const c=surface(300,392);c.translate(150,145);
  for(let s of [-1,1])path(c,[s*39,117,s*17,195],'#472938',3);
  for(let j=0;j<10;j++){
    const x=cos(j*PI/10),a=cos((j+1)*PI/10);
    c.beginPath();c.moveTo(0,-130);c.bezierCurveTo(x*139,-130,x*195,9,x*38,134);c.lineTo(a*38,134);c.bezierCurveTo(a*195,9,a*139,-130,0,-130);
    c.fillStyle=j%2?'#fff0bb':tone;c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=1;c.stroke();
  }
  c.globalCompositeOperation='source-atop';c.fillStyle=glow(c,54,-69,210,'#fffee9b3','#ffd55918','#52315c45','#151548a6');c.fillRect(-150,-145,300,294);
  c.globalCompositeOperation='source-over';c.fillStyle='#9a5331';c.fillRect(-21,176,42,35);c.fillStyle='#f7ae4a';c.fillRect(-27,169,54,12);
  c.fillStyle='#864135';c.fillRect(-38,129,76,13);
  return c.canvas;
}
