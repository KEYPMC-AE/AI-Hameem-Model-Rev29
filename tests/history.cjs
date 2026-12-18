const fs=require('fs'),path=require('path'),zlib=require('zlib'),assert=require('assert');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new Function(m[1]);
const ids=JSON.parse(html.match(/const HISTORY_DATES=(\[.*?\]);/)[1]);
const payload=JSON.parse(zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(root,'assets/payload-2026-12-17.js'),'utf8').split('"')[3],'base64'))).survey;
const {meta}=payload,{nx,ny,xmin,ymin}=meta,dx=(meta.xmax-xmin)/(nx-1),dy=(meta.ymax-ymin)/(ny-1),grid={nx,ny,x0:xmin-meta.cx,z0:meta.cy-ymin,dx,dy};
const {unpackSurvey,displaySurvey}=Function(html.slice(html.indexOf('function unpackSurvey('),html.indexOf('const historyVertex='))+';return {unpackSurvey,displaySurvey}')();
const ref=new Float32Array(new Uint8Array(Buffer.from(payload.elevCurrent,'base64')).buffer),mask=Buffer.from(payload.maskCurrent,'base64');
function data(id){
 const source=id===ids.at(-1)?{e:ref,mask}:unpackSurvey(zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(root,'assets/surveys/'+id+'.js'),'utf8').split('"')[3],'base64')),nx*ny);
 const output=displaySurvey(source,ref,mask);
 for(let i=0;i<mask.length;i++){
  if(output.native[i]!==+(!!(mask[i]&&source.mask[i]))||output.e[i]!==((mask[i]&&source.mask[i])?source.e[i]:ref[i]))throw Error(id+' '+i);
 }
 return output;
}
let area;
let result;
const self={postMessage:v=>{assert(!v.error,v.error);result=v}};
Function('self',html.slice(html.indexOf('function archiveWorker()'),html.indexOf('function createSurveyHistory()'))+';archiveWorker()')(self);
function compare(a,b,meta=grid){
 self.onmessage({data:{...meta,a,b}});
 const d=result;result=null;
 assert(d.both>0&&d.index.length===6*(d.ca+d.cb-d.common));
 assert(d.fill>=0&&d.cut>=0&&Number.isFinite(d.area+d.fill+d.cut));
 return d;
}
const small=e=>({e,native:[1,1,1,1],mask:[1,1,1,1]}),xy={nx:2,ny:2,dx:1,dy:1,x0:0,z0:0};
const d=compare(small([1,1,1,1]),small([0,2,0,2]),xy);
assert(Math.abs(d.fill-.25)<1e-10&&Math.abs(d.cut-.25)<1e-10);
for(let i=0;i<ids.length;i++){
 const id=ids[i],other=ids[(i+1)%ids.length];
 const d=compare(data(id),data(other));
 assert(d.both>180000&&d.ca===d.cb&&d.ca>=d.both);area??=d.ca;assert.equal(area,d.ca);for(let k=(d.ca-d.both)*6;k<d.index.length;k++){const i=d.index[k];if(!d.nativeA[i]||!d.nativeB[i])throw Error("unmeasured delta");}
 console.log(id,other,d.ca,d.cb,d.both,d.lo.toFixed(1),d.hi.toFixed(1),Math.round(d.fill),Math.round(d.cut));
}
const first=data(ids[0]),last=data(ids.at(-1));
const forward=compare(first,last),rev=compare(last,first);
assert(forward.fill===rev.cut&&forward.cut===rev.fill);
const zero=compare(first,first);assert(zero.fill===0&&zero.cut===0);
console.log('Survey archive PASS',ids.length,forward.area,forward.fill,forward.cut);
assert.equal(ids.length,46);
assert(!ids.includes('2026-01-08'));assert.equal(payload.meta.existing_date,'01/01/2026');
const sections=Function(html.slice(html.indexOf('function sectionGrid('),html.indexOf('const xsShapes='))+';return sectionGrid')();
for(const [left,right] of [['2026-01-01','2026-08-01'],['2026-11-12','2026-11-26'],['2026-02-12','2026-12-17']]){
 const g=compare(data(left),data(right)),n=nx*ny;
 function unpack(k){const e=new Float32Array(n),mask=new Uint8Array(n);for(let i=0;i<n;i++){e[i]=k?g.values[3*i]:g.pos[3*i+1];mask[i]=k?g.nativeB[i]:g.nativeA[i];}return {e,mask}}
 const a=unpack(0),b=unpack(1);
 const test=sections(nx,ny,xmin,ymin,grid.dx,grid.dy,a,b);
 const points=[{x:217350,y:2525700},{x:217665,y:2525835},{x:217950,y:2525900}];
 for(const path of [points,[points[0],points[2]]]){
 const profile=test.profile(path),st=test.station(profile,profile.length/2);
 assert(profile.shared>350&&Number.isFinite(st.a+st.b)&&st.a!==st.b);
 console.log('section',left,right,path.length,st.a,st.b);
 }
}
