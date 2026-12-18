const fs=require('fs'),path=require('path'),zlib=require('zlib'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const text=fs.readFileSync(path.join(root,'index.html'),'utf8');
const THREE={};Function('exports','module',text.match(/<script>([\s\S]*?)<\/script>/)[1])(THREE,{exports:THREE});
const make=Function('THREE',text.slice(text.indexOf('function makeMeasureGrid('),text.indexOf('const meOverlay='))+';return makeMeasureGrid')(THREE);
const {earthGrid,earthDecode}=Function('THREE',text.slice(text.indexOf('function earthGrid('),text.indexOf('function earthWorkbook('))+';return {earthGrid,earthDecode}')(THREE);
const field=e=>({e,mask:e.map(()=>1)});
const opts={type:'survey',points:[]};
const eq=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b]);
const helper=make(2,2,0,0,1,1);
const pts=a=>a.map(([x,y])=>({x,y}));
(async()=>{
const m=earthGrid(2,2,0,0,2,3,field([5,5,5,5]),field([3,7,3,7]),helper);
let r=await m.calculate(opts);
eq(r.stats.fill,3);eq(r.stats.cut,3);eq(r.stats.net,0);eq(r.stats.avgFill,1);eq(r.stats.min,-2);eq(r.stats.max,2);
eq(m.perimeter(r.eligible)[0].length,4);
r=await m.calculate({...opts,points:pts([[.5,0],[1.5,0],[1.5,3],[.5,3]])});eq(r.stats.fill,.75);eq(r.stats.cut,.75);eq(r.stats.coverage,100);
r=await m.calculate({type:'level',base:'old',H:6,points:pts([[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]])});eq(r.stats.area,3);eq(r.stats.fill,3);
r=await m.calculate({type:'level',base:'old',H:5,points:[]});eq(r.stats.neutral,6);
const missing=field([2,2,2,2,2,2]);missing.mask[0]=0;
r=await earthGrid(3,2,0,0,1,1,missing,field([3,3,3,3,3,3]),helper).calculate(opts);eq(r.stats.coverage,50);eq(r.stats.fill,1);
const one=earthGrid(2,2,0,0,1,1,field([0,0,0,0]),field([1,-1,-1,-1]),helper);
r=await one.calculate(opts);eq(r.stats.fill,1/24);eq(r.stats.fillArea,1/8);eq(r.stats.net,-2/3);
const decode=name=>zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(root,'assets',name+'.js'),'utf8').split('"')[3],'base64'));
const payload=JSON.parse(decode('payload-2026-12-17')).survey;
const {nx,ny,xmin,ymin,xmax,ymax,cx,cy}=payload.meta,dx=(xmax-xmin)/(nx-1),dy=(ymax-ymin)/(ny-1);
const survey=k=>({e:new Float32Array(Uint8Array.from(Buffer.from(payload['elev'+k],'base64')).buffer),mask:Buffer.from(payload['mask'+k],'base64')});
const old=survey('Existing'),now=survey('Current');
const grid=earthGrid(nx,ny,xmin,ymin,dx,dy,old,now,helper);
r=await grid.calculate(opts);console.log('Survey',r.stats,'loops',grid.perimeter(r.eligible).length);
const level=await grid.calculate({type:'level',base:'now',H:400,points:[]});
console.log('level',level.stats);// Reference footprint on the 17 December surface, verified by the independent section algorithm.
eq(level.stats.cutArea,143154.47800141416);
const section=Function(text.slice(text.indexOf('function sectionGrid('),text.indexOf('const xsShapes='))+';return sectionGrid')();
eq(section(nx,ny,xmin,ymin,dx,dy,old,now).level(400,now).area,level.stats.cutArea);
for(const key of ['target600','target700','target1000']){
 const buf=decode('proposal-data-'+key);
 const {pos,index}=earthDecode(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
 const design=await grid.raster(pos,index,cx,cy);
 const {stats}=await grid.calculate({points:[],base:'now',type:'design'},design);
 console.log(key,design.hits,design.conflicts,stats.area,stats.coverage,stats.fill,stats.cut,stats.min,stats.max);
 assert(stats.fill>0&&stats.area>0&&stats.coverage<=100);
}
console.log('PASS')
})().catch(e=>{console.error(e);process.exitCode=1})