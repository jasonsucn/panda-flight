const frame=document.querySelector('iframe'),result=document.querySelector('output');
function check(){
  const win=frame.contentWindow,doc=win.document;
  const loads=win.performance.getEntriesByType('resource').filter(e=>!e.name.startsWith('data:'));
  const canvases=[...doc.querySelectorAll('canvas')];
  const [bg,model]=canvases;
  const errors=doc.querySelector('#notice')?.textContent;
  const shader=model?.getContext('webgl2');
  const facts=[`视口 ${win.innerWidth} × ${win.innerHeight}`,
    `画布 ${canvases.length} 层`,`额外资源请求 ${loads.length}`,
    `外链脚本 ${doc.querySelectorAll('script[src]').length}`,`WebGL 状态 ${shader?.getError()}`,
    `页面异常 ${errors||'无'}`,`天空像素 ${bg?.getContext('2d').getImageData(2,2,1,1).data}`];
  result.textContent=facts.join('\n');frame.style.transform=`scale(${Math.min(1,innerHeight/844)})`;
}
window.addEventListener('load',check);
