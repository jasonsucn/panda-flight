// Local diagnostics loaded only by the unbundled page.
if (query.has('inspect')) {
  const stats=document.createElement('output');stats.style='position:fixed;top:0;left:0;background:#041533;padding:5px;color:#fff;max-width:100vw;font-size:11px;z-index:10';document.body.append(stats);
  let facts=[],count=0,then=performance.now();
  const report=s=>{facts.push(s);stats.textContent=facts.join(' / ')};
  const baked=renderer;
  renderer=(canvas,atlas)=>{
    let r=baked(canvas,atlas),gl=canvas.getContext('webgl2');report('init '+gl.getError());
    let paint=r.draw,put=r.upload;
    r.upload=(name,m,...rest)=>{if(!count)report([name,m.indices.length,m.data.findIndex(v=>!Number.isFinite(v)),gl.getError()].join(','));put(name,m,...rest)};
    r.draw=(f,m)=>{paint(f,m);if(count++===0){
      report('draw '+gl.getError()+' proj '+f.project([0,0,0]));let pixels=new Uint8Array(4);gl.readPixels(canvas.width>>1,canvas.height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels);report('rgba '+pixels+' err '+gl.getError());
      let prog=gl.getParameter(gl.CURRENT_PROGRAM);for(const k of ['projection','model','light'])report(k+' '+gl.getUniform(prog,gl.getUniformLocation(prog,k)));report('rect '+gl.getParameter(gl.VIEWPORT));
      report('head '+m.head.map(x=>x.toFixed(2)));
    }else if(count===30){report('fps '+(29000/(performance.now()-then)).toFixed(1))}if(count===1)then=performance.now()};return r
  };
}
