const fs=require('fs'),path=require('path'),assert=require('assert');
const text=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const THREE={};Function('exports','module',text.match(/<script>([\s\S]*?)<\/script>/)[1])(THREE,{exports:THREE});
const make=Function(text.slice(text.indexOf('function sectionGrid('),text.indexOf('const xsShapes='))+';return sectionGrid')();
const eq=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b]);
const field=e=>({e,mask:e.map(()=>1)});
const m=make(2,2,0,0,2,3,field([5,5,5,5]),field([3,7,3,7]));
const pr=m.profile([{x:0,y:1},{x:2,y:1},{x:2,y:3}]);
eq(pr.length,4);eq(pr.fill,5);eq(pr.cut,1);eq(pr.shared,4);
eq(m.station(pr,1).b,5);eq(m.station(pr,1).gb,200);
eq(m.level(5,field([3,7,3,7])).area,3);
eq(m.level(5,field([5,5,5,5])).area,6);
eq(m.level(8,field([5,5,5,5])).area,0);
eq(m.level(5,field([0,0,0,10])).area,.75);
const hole=field(new Array(10).fill(4));hole.mask[2]=0;
const partial=make(5,2,0,0,1,1,hole,field(new Array(10).fill(6))).profile([{x:0,y:0},{x:4,y:0}]);
eq(partial.shared,2);eq(partial.fill,4);assert(partial.parts.some(p=>p.a===null));
const payload=JSON.parse(require('zlib').gunzipSync(Buffer.from(fs.readFileSync(path.join(__dirname,'../assets/payload-2026-12-17.js'),'utf8').split('"')[3],'base64'))).survey;
const {nx:NX,ny:NY,xmin:XMIN,ymin:YMIN,xmax:XMAX,ymax:YMAX,cx:CX,cy:CY}=payload.meta,dx=(XMAX-XMIN)/(NX-1),dy=(YMAX-YMIN)/(NY-1);
const survey=k=>({e:new Float32Array(Uint8Array.from(Buffer.from(payload['elev'+k],'base64')).buffer),mask:Buffer.from(payload['mask'+k],'base64')});
const old=survey('Existing'),now=survey('Current');
const grid=make(NX,NY,XMIN,YMIN,dx,dy,old,now);
let center;
for(const s of [old,now]){
 const result=grid.level(400,s);
 console.log('400 m',result.area,'clipped',result.clipped,'segments',result.edges.length);
 assert(result.area>0);assert(result.edges.length);
 const [i,j]=result.edges[0];center={x:XMIN+i*dx,y:YMIN+j*dy};
 const p=grid.profile([center,{x:center.x+10,y:center.y+1}]);
 const z=grid.station(p,0);eq(s===now?z.b:z.a,400);
}
const path1=[{x:center.x-300,y:center.y-100},{x:center.x+15,y:center.y+20},{x:center.x+260,y:center.y+50}];
const f=grid.profile(path1),r=grid.profile(path1.slice().reverse());
eq(f.fill,r.fill);eq(f.cut,r.cut);eq(f.shared,r.shared);assert(f.shared>0);
console.log('samples',f.parts.length,'common',f.shared,'fill',f.fill,'cut',f.cut);
const camera=new THREE.PerspectiveCamera(45,1,1,40000);camera.position.set(center.x-CX,850,CY-center.y);camera.up.set(0,0,-1);camera.lookAt(center.x-CX,0,CY-center.y);
const events={},ids={};let exportOK=false;
function element(){return {style:{},children:[],dataset:{},classList:{contains:()=>true},append(...b){this.children.push(...b)},add(b){this.children.push(b)},getBoundingClientRect(){return {width:1000,height:260,left:0,top:0}},getContext(){return new Proxy({measureText:()=>({width:25})},{get:(o,k)=>o[k]||(()=>{})})},click(){if(this.download){exportOK=true;return}if(!this.disabled)this.onclick()},replaceChildren(){this.children=[]},setAttribute(){},addEventListener(k,f){events[k]=f},toBlob(cb){cb(new Blob(['PNG']))}}}
global.innerWidth=global.innerHeight=1000;global.devicePixelRatio=1;global.window=element();global.document=Object.assign(element(),{createElement:element,body:element(),getElementById(k){assert(text.includes('id="'+k+'"'),k);return ids[k]??=element()}});
global.MutationObserver=global.ResizeObserver=class {observe(){}};
global.Option=class {};global.confirm=()=>true;global.setTimeout=()=>{};
let storage=null;global.localStorage={getItem:()=>storage,setItem:(k,v)=>storage=v};
let mode='current';const routeVideo={},present={},renderer={domElement:element()},setMode=k=>mode=k;
const maskExisting=old.mask,elevExistingRaw=old.e,maskCurrent=now.mask,elevCurrentRaw=now.e,activeSurveyData=()=>mode==='existing'?old:now;
const makeMeasureGrid=Function('THREE',text.slice(text.indexOf('function makeMeasureGrid('),text.indexOf('const meOverlay='))+';return makeMeasureGrid')(THREE);
const script=text.slice(text.indexOf('function sectionGrid('),text.indexOf('\nfunction earthGrid(',text.indexOf('function sectionGrid(')));
const init=()=>eval('(()=>{'+script+';return xsShapes})()');
const N=NX*NY;
const surveyArchive={async sectionGridFor(d){
 const read=id=>{
 if(id==='2026-12-17')return now;
 const bytes=require('zlib').gunzipSync(Buffer.from(fs.readFileSync(path.join(__dirname,'../assets/surveys',id+'.js'),'utf8').split('"')[3],'base64'));
 const unpack=Function(text.slice(text.indexOf('function unpackSurvey('),text.indexOf('function displaySurvey('))+';return unpackSurvey')();
 return unpack(bytes,N);
 };
 return make(NX,NY,XMIN,YMIN,dx,dy,...d.map(read));
}};
mode='existing';
const tick=init();
function tap(x,y,drag=false){
 const ev={clientX:x,clientY:y,isPrimary:true,pointerId:1,button:0};events.pointerdown(ev);if(drag)events.pointermove({...ev,clientX:x+20});events.pointerup(ev);
}
document.getElementById('xsFrom').value='2026-01-01';document.getElementById('xsTo').value='2026-12-17';ids.xsZoom.value='0';
ids.xsStraight.click();assert.equal(mode,'current');tap(460,130,true);tap(480,130);tap(520,130);tick();
assert.equal(ids.xsList.children.length,1);assert(!ids.xsDock.hidden);
ids.xsChart.onpointermove({clientX:518.5});assert(ids.xsRead.textContent.includes('2026/01/01')&&ids.xsRead.textContent.includes('2026/12/17'));console.log(ids.xsRead.textContent);
ids.xsZoom.value='2';ids.xsZoom.onchange();ids.xsExport.click();assert(exportOK);
ids.xsBent.click();tap(400,130);tap(510,140);tap(480,125);ids.xsUndo.click();tap(570,128);ids.xsFinish.click();assert.equal(ids.xsList.children.length,2);
document.getElementById('xsHeight').valueAsNumber=400;document.getElementById('xsDate').value='a';ids.xsLevel.click();assert.equal(mode,'existing');assert.equal(ids.xsList.children.length,3);
ids.xsPick.value='1';ids.xsPick.onchange();assert.equal(mode,'current');ids.xsClose.click();init();assert.equal(ids.xsList.children.length,3);
ids.xsList.children[1].children[1].click();assert.equal(ids.xsList.children.length,2);
console.log('sections PASS')



;(async()=>{
 const t2=init();
 for(const type of ['line','poly']){
  t2.start(type);tap(480,130);if(type==='poly')tap(500,120);tap(520,130);
  if(type==='poly')ids.xsFinish.click();
  const original=JSON.parse(storage)[0].points;
  const count=ids.xsList.children.length;
  ids.xsFrom.value='2026-11-12';ids.xsTo.value='2026-11-19';await ids.xsTo.onchange();
  assert.equal(ids.xsList.children.length,count);
  assert.deepStrictEqual(JSON.parse(storage)[0].points,original);
  const g=await surveyArchive.sectionGridFor(['2026-11-12','2026-11-19']);
  const p=g.profile(original),mid=g.station(p,p.length/2);
  ids.xsChart.onpointermove({clientX:518.5});
  console.log(type,ids.xsRead.textContent);
  assert(ids.xsRead.textContent.includes(mid.a.toFixed(2)+' m')&&ids.xsRead.textContent.includes(mid.b.toFixed(2)+' m'));
  assert.equal(mode,'current');
  ids.xsTo.value=ids.xsFrom.value;await ids.xsTo.onchange();assert.equal(ids.xsTo.value,'2026-11-19');
  ids.xsFrom.value='2026-01-01';ids.xsTo.value='2026-12-17';await ids.xsFrom.onchange();
  assert.deepStrictEqual(JSON.parse(storage)[0].points,original);
  ids.xsClose.click();
 }
 console.log('Date switching PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
