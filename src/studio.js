/* Tiny surface modeller. Each moving part is one indexed draw call per pass. */
function finish(hex,gloss=.36,metal=0,kind=0){return [...times(rgb(hex),1/255),gloss,metal,kind]}
class Mesh {
  constructor(){this.data=[];this.indices=[];this.frame=I()}
  at(m,draw){let keep=this.frame;this.frame=mul(keep,m);draw(this);this.frame=keep}
  grid(uSteps,vSteps,fn,mat,opts={}){
    if(uSteps>6)uSteps=Math.max(6,Math.round(uSteps*(uSteps>=30?.83:.72)));
    if(vSteps>6&&!opts.keepV)vSteps=Math.max(6,Math.round(vSteps*(vSteps>=30?.8:.69)));
    const stride=uSteps+1,points=[],first=this.data.length/14;
    for(let j=0;j<=vSteps;j++)for(let i=0;i<=uSteps;i++)points.push(pos(this.frame,fn(i/uSteps,j/vSteps)));
    for(let j=0;j<=vSteps;j++)for(let i=0;i<=uSteps;i++){
      const u=i/uSteps,v=j/vSteps,idx=i+j*stride,p=points[idx];
      let du=sub(points[i<uSteps?idx+1:idx-(opts.loop?uSteps-1:0)],points[i>0?idx-1:idx+(opts.loop?uSteps-1:0)]);
      let dv=sub(points[j<vSteps?idx+stride:idx-stride*(opts.loopV?vSteps-1:0)],points[j>0?idx-stride:idx+stride*(opts.loopV?vSteps-1:0)]);
      let normal=unit(cross(du,dv));
      let col=typeof mat==='function'?mat(u,v):mat;
      let uv=opts.uv?opts.uv(u,v):[u,v];
      this.data.push(...p,...normal,...col,...uv);
      if(j&&i){const k=first+idx;this.indices.push(k-stride-1,k-stride,k,k-stride-1,k,k-1)}
    }
  }
  orb(p,s,mat,m=24,n=14){this.grid(m,n,(u,v)=>{const a=u*TAU,b=(v-.5)*(PI-.0004);return [p[0]+cos(a)*cos(b)*s[0],p[1]+sin(b)*s[1],p[2]+sin(a)*cos(b)*s[2]]},mat,{loop:true})}
  lathe(profile,mat,sides=48,uv){
    this.grid(sides,profile.length-1,(u,v)=>{const [x,r,y=0,w=r]=profile[Math.round(v*(profile.length-1))];return [x,y+r*cos(u*TAU),w*sin(u*TAU)]},mat,{loop:true,keepV:true,uv})
  }
  tube(points,r,mat,sides=10,loop=false){
    let axes=[],prev;const end=points.length-1;
    for(let i=0;i<=end;i++){
      const d=unit(sub(points[i===end?(loop?1:end):i+1],points[i===0?(loop?end-1:0):i-1]));
      const a=prev|| (abs(d[1])>.88?[1,0,0]:[0,1,0]);
      let b=unit(cross(d,a));prev=cross(b,d);axes.push([prev,b]);
    }
    this.grid(sides,end,(u,v)=>{let i=Math.round(v*end);const [a,b]=axes[i];return add(points[i],times(add(times(a,cos(u*TAU)),times(b,sin(u*TAU))),typeof r==='function'?r(v):r))},mat,{loop:true,loopV:loop,keepV:true})
  }
  ring(p,r,s,mat,m=48,n=9){this.tube(curve(m,t=>[p[0],p[1]+cos(t*TAU)*r,p[2]+sin(t*TAU)*r]),s,mat,n,true)}
}
function curve(count,fn){return Array.from({length:count+1},(_,i)=>fn(i/count))}
function bez(a,b,c,d,t){return vMix(vMix(vMix(a,b,t),vMix(b,c,t),t),vMix(vMix(b,c,t),vMix(c,d,t),t),t)}
function solidGPU(){
  const probe=document.createElement('canvas').getContext('webgl2');
  if(!probe)return false;
  const ext=probe.getExtension('WEBGL_debug_renderer_info');
  const soft=ext&&/SwiftShader|llvmpipe|software rasterizer|Microsoft Basic Render/i.test(probe.getParameter(ext.UNMASKED_RENDERER_WEBGL));
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  return !soft;
}
function renderer(canvas,atlas){
  const accelerated=solidGPU(),lite=!accelerated&&!query.has('still')||query.has('lite');
  const gl=canvas.getContext('webgl2',{antialias:!lite,depth:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:false});
  if(!gl)return null;
  function program(vs,fs){
    const p=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);gl.deleteShader(s);
    }
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const obj={p};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
      const info=gl.getActiveUniform(p,i);obj[info.name]=gl.getUniformLocation(p,info.name);
    }return obj;
  }
  const surfaceFS=lite?solidFS.replace('#version 300 es','#version 300 es\n#define LITE'):solidFS;
  const shader=program(solidVS,surfaceFS),dep=program(depthVS,depthFS),batches=new Map();
  const target=gl.TEXTURE_2D;
  function texture(unit,filter){
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,gl.createTexture());
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  }
  texture(0,gl.LINEAR_MIPMAP_LINEAR);gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.generateMipmap(target);
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');if(ext&&!lite)gl.texParameterf(target,ext.TEXTURE_MAX_ANISOTROPY_EXT,4);
  const res=lite?512:1024;
  texture(1,gl.LINEAR);gl.texImage2D(target,0,gl.DEPTH_COMPONENT24,res,res,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  gl.texParameteri(target,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(target,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,target,gl.getParameter(gl.TEXTURE_BINDING_2D),0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(shader.p);gl.uniform1i(shader.paint,0);gl.uniform1i(shader.shadow,1);
  function upload(id,mesh,pass=0){
    const old=batches.get(id);let obj=old||{vao:gl.createVertexArray(),vb:gl.createBuffer(),ib:gl.createBuffer(),pass};
    gl.bindVertexArray(obj.vao);gl.bindBuffer(gl.ARRAY_BUFFER,obj.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.data),old?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    if(!old){[3,3,3,3,2].forEach((size,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,56,12*i)})}
    if(obj.count!==mesh.indices.length){
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,obj.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(mesh.indices),gl.STATIC_DRAW);obj.count=mesh.indices.length;
    }
    gl.bindVertexArray(null);batches.set(id,obj);
  }
  function draw(f,models){
    const sun=unit([.66,.82+.15*cos(f.phase),.32-.46*f.dusk]),u=unit(cross([0,1,0],sun)),v=cross(sun,u);
    const shadowM=mul(sc(.225,.225,-.18),[u[0],v[0],sun[0],0,u[1],v[1],sun[1],0,u[2],v[2],sun[2],0,0,0,0,1]);
    const M=f.matrix,d=f.eye,ax=2*f.cx/f.w-1,ay=1-2*f.cy/f.h;
    const proj=[f.scale*2/f.w,0,0,0,0,f.scale*2/f.h,0,0,-ax/d,-ay/d,-.103,-1/d,ax,ay,0,1];
    gl.disable(gl.BLEND);gl.depthMask(true);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,res,res);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(dep.p);
    for(const [name,b] of batches){
      b.matrix=models[name]?mul(M,models[name]):M;
      if(b.pass)continue;
      gl.uniformMatrix4fv(dep.lightMatrix,false,mul(shadowM,b.matrix));gl.bindVertexArray(b.vao);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_INT,0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    gl.useProgram(shader.p);gl.uniform1f(shader.clock,f.t);gl.uniform1f(shader.distanceToEye,d);gl.uniform1f(shader.dusk,f.dusk);
    gl.uniform3fv(shader.light,sun);gl.uniformMatrix4fv(shader.projection,false,proj);gl.uniformMatrix4fv(shader.shadowView,false,shadowM);
    for(let pass=0;pass<3;pass++){
      if(pass===2){gl.enable(gl.BLEND);gl.depthMask(false)}
      for(const b of batches.values()){if(b.pass!==pass)continue;
        let m=b.matrix;gl.uniformMatrix4fv(shader.model,false,m);
        const a=m.slice(0,3),c=m.slice(4,7),e=m.slice(8,11);gl.uniformMatrix3fv(shader.normalMat,false,[...cross(c,e),...cross(e,a),...cross(a,c)]);
        gl.bindVertexArray(b.vao);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_INT,0);
      }
    }
    gl.bindVertexArray(null);
  }
  return {upload,draw,lite};
}
