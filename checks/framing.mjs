// Run in Node. Sample the full projected silhouette, not just the fuselage centre.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const files=['core','studio','enamel','airframe','aviator','choreography'];
const source=files.map(n=>readFileSync(new URL('../src/'+n+'.js',import.meta.url),'utf8')).join('\n');
const scene=vm.runInNewContext(source+`\n(() => {
  const meshes=new Map(),r={upload(id,mesh){if(id!='fabric'&&mesh.data.some(v=>!Number.isFinite(v))) throw Error(id+' invalid vertex');meshes.set(id,mesh)}};
  aeroplane(r);aviator(r);return {shot,pilot:f=>animatePilot(f,r),meshes,mul};
})()`,{location:{search:''},URLSearchParams,window:{addEventListener(){}}});
let outside=0;
for(const [w,h] of [[1280,800],[1920,1080],[390,844],[1024,1024]]){
  let limits=[1,1,1,1],at=[],over=[];
  for(let i=0;i<640;i++){
    let f=scene.shot(i/10,w,h),poses=scene.pilot(f),box=[1,1,1,1];
    for(const [name,mesh] of scene.meshes){
      const m=poses[name]?scene.mul(f.matrix,poses[name]):f.matrix,data=mesh.data;
      for(let k=0;k<data.length;k+=14*4){
        const a=data[k],b=data[k+1],c=data[k+2];
        const s=f.scale/(1-(a*m[2]+b*m[6]+c*m[10]+m[14])/f.eye);
        const x=(f.cx+s*(a*m[0]+b*m[4]+c*m[8]+m[12]))/w,y=(f.cy-s*(a*m[1]+b*m[5]+c*m[9]+m[13]))/h;
        if(!Number.isFinite(x+y))throw Error(name+' projection failed');
        if(x<box[0])box[0]=x;if(y<box[1])box[1]=y;if(x>1-box[2])box[2]=1-x;if(y>1-box[3])box[3]=1-y;
      }
    }
    for(let j=0;j<4;j++)if(box[j]<limits[j]){limits[j]=box[j];at[j]=f.t}
    if(Math.min(...box)<0){outside++;over.push(f.t)}
  }
  console.log(`${w}×${h}  margins L T R B (%)`,limits.map(v=>(100*v).toFixed(1)),'at',at,'cropped frames',over.length,over.length?[over[0],over.at(-1)]:[]);
}
if(outside)process.exitCode=1;
