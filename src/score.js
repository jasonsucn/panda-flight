/* Original 32-bar score, 120 bpm. The audio clock schedules ahead of the
   animation clock. The only samples are a generated impulse and wind noise. */
function createScore(){
  const context=new (window.AudioContext||window.webkitAudioContext)();
  const rndAudio=rnd(207),mix=context.createGain(),send=context.createGain(),space=context.createConvolver();
  const bus=context.createDynamicsCompressor();bus.threshold.value=-16;bus.knee.value=14;bus.ratio.value=4;
  mix.gain.value=0;mix.connect(bus);bus.connect(context.destination);send.gain.value=.24;send.connect(space);space.connect(mix);
  function noise(seconds,decay){
    const b=context.createBuffer(2,Math.round(seconds*context.sampleRate),context.sampleRate);
    for(let i=0;i<2;i++){
      const ch=b.getChannelData(i);let x=0;
      for(let j=0;j<ch.length;j++){
        x=.57*x+.43*(rndAudio()*2-1);
        ch[j]=x*(decay?pow(1-j/ch.length,3.8):1);
      }
    }
    return b;
  }
  space.buffer=noise(2.7,true);
  function voice(partials){const a=new Float32Array(partials.length+1);a.set(partials,1);return context.createPeriodicWave(new Float32Array(a.length),a)}
  const felt=voice([1,.405,.146,.071,.042,.022,.018,.004,.003]),reed=voice([1,.23,.21,.067,.029,.014]),
        viol=voice([1,.56,.32,.25,.17,.095,.084,.031]),bell=voice([1,.056,.02,.13,.03,.061]),
        engine=voice([1,.43,.09,.21,.1,.34,.21,.1,.026,.08,.04,.02]);
  const active=new Set(),hz=n=>440*2**((n-69)/12);
  function note(at,key,len,volume,type,pan=0){
    const node=context.createOscillator(),gain=context.createGain(),stereo=context.createStereoPanner();
    const slow=type===viol,lilt=type===reed,pluck=type===felt||type===bell;
    const attack=slow?.36:lilt?.104:.009,tail=slow?.65:pluck?.44:.22;
    const a=gain.gain;node.setPeriodicWave(type);node.frequency.value=hz(key);stereo.pan.value=pan;
    node.connect(gain);gain.connect(stereo);stereo.connect(mix);stereo.connect(send);
    a.setValueAtTime(0,at);a.linearRampToValueAtTime(volume,at+attack);
    if(pluck){a.exponentialRampToValueAtTime(volume*.14,at+len*.62);a.exponentialRampToValueAtTime(.0001,at+len+tail)}
    else{a.linearRampToValueAtTime(volume*.78,at+len);a.exponentialRampToValueAtTime(.0001,at+len+tail)}
    if(!pluck){
      const steps=Math.ceil(len*21)+2,vibrato=new Float32Array(steps);
      for(let j=0;j<steps;j++)vibrato[j]=(slow?5.8:8.4)*sin(j*1.476+pan)*min(1,j/7)-(lilt?13:4)*exp(-j*.9);
      node.detune.setValueCurveAtTime(vibrato,at,len);
    }
    node.start(at);node.stop(at+len+tail+.01);active.add(node);node.onended=()=>active.delete(node);
  }
  const chords=[
    [38,54,57,61,64],[33,52,57,59,61],[35,54,57,62,66],[31,50,57,59,62],
    [38,54,57,61,64],[42,52,57,61,66],[31,50,54,59,62],[33,52,55,59,61],
    [35,54,57,62,66],[31,55,59,62,66],[38,54,57,62,64],[33,52,57,61,64],
    [40,55,59,62,66],[31,54,57,59,62],[33,52,55,59,62],[33,52,57,59,61],
    [35,54,57,61,62],[30,52,57,61,66],[31,50,54,59,62],[38,54,57,62,64],
    [40,52,55,59,62],[35,50,54,57,61],[31,54,59,62,66],[33,52,57,59,61],
    [38,54,57,62,66],[33,52,57,61,64],[35,54,57,62,66],[31,50,55,59,62],
    [40,52,55,59,62],[33,52,55,59,61],[38,54,57,61,64],[33,52,57,59,61]
  ];
  // Zero holds a note, -1 leaves a rest. Durations are eighth notes in the score.
  const tune=[
    [69,0,74,0,76,0,78,0],[76,0,0,0,73,0,69,0],[71,0,74,0,78,0,76,0],[74,0,0,0,-1,0,69,71],
    [74,0,76,0,78,0,81,0],[80,0,0,0,76,0,73,0],[71,0,74,0,78,0,76,0],[76,0,0,0,-1,0,69,0],
    [78,0,81,0,83,0,0,0],[81,0,0,78,0,76,74,0],[76,0,78,0,81,0,0,0],[73,0,0,0,-1,0,69,0],
    [71,0,74,0,76,0,78,0],[74,0,0,0,71,0,69,0],[69,0,71,0,74,0,76,0],[73,0,0,0,-1,0,0,0],
    [66,0,69,0,71,0,0,0],[73,0,0,0,69,0,66,0],[67,0,71,0,74,0,0,0],[69,0,0,0,-1,0,66,0],
    [67,0,71,0,74,0,76,0],[73,0,0,0,71,0,69,0],[71,0,74,0,78,0,0,0],[76,0,0,0,-1,0,69,0],
    [74,0,76,0,78,0,81,0],[83,0,0,0,81,0,76,0],[78,0,76,0,74,0,71,0],[74,0,0,0,-1,0,69,0],
    [67,0,71,0,74,0,76,0],[73,0,0,0,71,0,69,0],[74,0,0,0,69,0,66,0],[64,0,0,0,-1,0,0,0]
  ];
  function arrange(tick,at){
    const bar=floor(tick/8)%32,s=tick%8,notes=chords[bar],theme=tune[bar],quiet=bar>=16&&bar<23;
    const peak=bar>=8&&bar<15||bar>=24&&bar<30;
    if(!s){
      note(at,notes[0],1.77,.058,felt,-.12);
      for(let j=1;j<=4;j++)note(at+.016*j,notes[j]+(j===1?-12:0),1.85,(peak?.032:.021),viol,(j-2.5)*.35);
    }
    const arp=notes[[1,2,3,4,2,3,1,4][s]];
    if(!quiet||s%2===0)note(at+.009*(s%2),arp+(s===6?12:0),.58,(s%2?.017:.03),felt,s%2?.36:-.33);
    if(theme[s]>0){
      let i=s+1;while(i<8&&theme[i]===0)i++;
      note(at,theme[s],(i-s)*.23,quiet?.067:.055,quiet?felt:reed,.07);
      if((peak||!s)&&theme[s]<82)note(at+.02,theme[s]+12,.77,quiet?.009:.012,bell,-.23);
    }
    if(s===4&&peak)note(at,notes[0]+12,.61,.041,felt,.1);
  }
  const breeze=context.createBufferSource(),filter=context.createBiquadFilter(),wind=context.createGain();
  filter.type='lowpass';filter.frequency.value=800;breeze.buffer=noise(3,false);breeze.loop=true;
  wind.gain.value=.036;breeze.connect(filter);filter.connect(wind);wind.connect(mix);breeze.start();
  const rumble=context.createOscillator(),level=context.createGain();rumble.setPeriodicWave(engine);rumble.frequency.value=51;level.gain.value=.036;rumble.connect(level);level.connect(mix);rumble.start();
  let on=false,start=0,next=0,timer;
  function advance(){
    const now=context.currentTime;
    while(next*.25+start<now+.63){if(next*.25+start>=now-.02)arrange(next%256,max(now+.002,next*.25+start));next++}
  }
  function enable(play,t){
    const now=context.currentTime;
    if(on===play&&(!play||abs(wrap(now-start-t+32,64)-32)<.25))return;
    on=play;clearInterval(timer);
    mix.gain.cancelScheduledValues(now);mix.gain.setTargetAtTime(0,now,.026);
    for(let node of active)node.stop(now+.065);active.clear();
    if(!on)return;
    context.resume();start=now+.079-t;next=Math.ceil(4*t);
    mix.gain.setTargetAtTime(.77,now+.07,.083);advance();timer=setInterval(advance,125);
  }
  function sync(f){
    let now=context.currentTime;
    rumble.frequency.setTargetAtTime(49+2.7*sin(7*f.phase)+14*f.dive,now,.19);
    wind.gain.setTargetAtTime(.041+.135*f.dive,now,.3);filter.frequency.setTargetAtTime(800+1120*f.dive,now,.12);
    if(abs(wrap(now-start-f.t+32,64)-32)>.57&&context.state==='running')enable(true,f.t);
  }
  return {enable,sync};
}
