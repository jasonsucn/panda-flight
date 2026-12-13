/* Playback clock. Time stops on background tabs, and scrubbing never depends on frame count. */
(function player(){
  const stage=$('screen'),sky=$('sky').getContext('2d'),fx=$('air').getContext('2d');
  const r=renderer($('plane'),paintSheet());
  if(!r){showProblem('需要 WebGL 2 才能播放。请在浏览器设置中开启图形加速，或使用新版 Chrome、Edge、Firefox 或 Safari。');return}
  aeroplane(r);aviator(r);
  const back=typeof makeWorld==='function'?makeWorld(sky,fx):null;
  let playing=!query.has('still'),sound=false,track,time=Number(query.get('t'))||0;
  let last=performance.now(),w,h,cancelHide,dirty=true;
  function resize(){
    w=innerWidth;h=innerHeight;
    const pixelBudget=r.lite&&playing?695000:3686400;
    const d=min(2,devicePixelRatio||1,sqrt(pixelBudget/(w*h)));
    for(const canvas of [sky.canvas,fx.canvas,$('plane')]){
      const q=canvas===$('plane')&&r.lite&&playing?d*.88:d;
      const nx=Math.round(w*q),ny=Math.round(h*q);
      if(canvas.width!==nx||canvas.height!==ny){canvas.width=nx;canvas.height=ny}
    }
    for(const c of [sky,fx])c.setTransform(sky.canvas.width/w,0,0,sky.canvas.height/h,0,0);dirty=true;
  }
  function render(){
    const f=shot(time,w,h);if(back)back(f);r.draw(f,animatePilot(f,r));
    if(track&&sound&&playing)track.sync(f);dirty=false;
  }
  function frame(now){
    const dt=max(0,(now-last)*.001);last=now;
    if(!document.hidden){if(playing)time=wrap(time+min(sound?1:.25,dt),period);if(playing||dirty)render()}
    requestAnimationFrame(frame);
  }
  function wake(){
    clearTimeout(cancelHide);stage.classList.remove('idle');
    if(playing)cancelHide=setTimeout(()=>stage.classList.add('idle'),2400);
  }
  function set(el,active,label){el.setAttribute('aria-pressed',String(active));el.setAttribute('aria-label',label)}
  function playback(){
    set($('play'),!playing,playing?'暂停':'继续播放');set($('music'),sound,sound?'关闭音乐与音效':'开启音乐与音效');
    if(track)track.enable(sound&&playing&&!document.hidden,time);wake();
  }
  function pause(){playing=!playing;last=performance.now();resize();playback()}
  function audio(){if(!track)track=createScore();sound=!sound;playback()}
  async function fullscreen(){
    try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.requestFullscreen()}catch{wake()}
  }
  $('play').onclick=pause;$('music').onclick=audio;$('expand').onclick=fullscreen;
  if(!document.fullscreenEnabled)$('expand').hidden=true;
  document.addEventListener('fullscreenchange',()=>set($('expand'),!!document.fullscreenElement,document.fullscreenElement?'退出全屏':'全屏'));
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.metaKey||e.altKey||e.ctrlKey)return;
    switch(e.code){
      case 'Space':e.preventDefault();pause();break;
      case 'KeyF':fullscreen();break;
      case 'KeyM':audio();break;
      case 'ArrowLeft':case 'ArrowRight':case 'Home':
        time=e.code==='Home'?0:wrap(time+(e.code==='ArrowLeft'?-1:1)*(e.shiftKey?.1:5),period);dirty=true;playback();break;
    }
  });
  stage.addEventListener('pointermove',wake);stage.addEventListener('pointerdown',wake);
  document.addEventListener('visibilitychange',()=>{last=performance.now();if(track)track.enable(sound&&playing&&!document.hidden,time)});
  window.addEventListener('resize',resize);$('plane').addEventListener('webglcontextlost',e=>e.preventDefault());$('plane').addEventListener('webglcontextrestored',()=>location.reload());
  resize();playback();if(query.has('clean'))$('tools').style.display='none';render();last=performance.now();requestAnimationFrame(frame);
})();
