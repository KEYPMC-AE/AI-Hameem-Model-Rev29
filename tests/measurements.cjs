const fs=require('fs'),assert=require('assert');
const path=require('path');const text=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const THREE={};Function('exports','module',text.match(/<script>([\s\S]*?)<\/script>/)[1])(THREE,{exports:THREE});
const make=Function('THREE',text.slice(text.indexOf('function makeMeasureGrid('),text.indexOf('const meOverlay='))+';return makeMeasureGrid')(THREE);
const buf=new Float32Array(25).map((_,i)=>100+3*(i%5)+4*Math.floor(i/5)),mask=new Uint8Array(25).fill(1);
const g=make(5,5,0,0,1,1,()=>({e:buf,mask}));
const eq=(a,b)=>assert(Math.abs(a-b)<1e-7,[a,b]);
const pick=(x,y)=>g.pick({x,y,h:200},{x:0,y:0,h:-1});
eq(pick(.9,.7).h,105.5);eq(pick(4,4).h,128);assert(!pick(5,5));
eq(g.pick({x:-1,y:1,h:120},{x:1,y:0,h:-2}).x,2.8);
const sq=[[0,0],[4,0],[4,4],[0,4]].map(p=>pick(...p));
const poly=[[.25,.25],[3.25,.25],[3.25,1.25],[1.25,1.25],[1.25,3.25],[.25,3.25]].map(p=>pick(...p));
eq(g.surface(sq).surface,16*Math.sqrt(26));eq(g.surface(poly).surface,5*Math.sqrt(26));eq(g.surface(poly.reverse()).plan,5);
assert.throws(()=>g.surface([sq[0],sq[2],sq[1],sq[3]]));
eq(g.stats(sq,true).flat,16);const d=g.stats([pick(0,0),pick(1,0)]);eq(d.grade,300);eq(d.length,Math.sqrt(10));eq(d.degrees,Math.atan(3)*180/Math.PI);
mask[12]=0;assert(!pick(2.2,2.2));assert.equal(g.surface(sq).surface,null);
mask[12]=1;buf.fill(100);buf[6]=105;
eq(g.surface([[0,0],[1,0],[1,1],[0,1]].map(p=>pick(...p))).surface,(1+Math.sqrt(51))/2);
console.log('geometry pass')
const payload=JSON.parse(require('zlib').gunzipSync(Buffer.from(fs.readFileSync(path.join(__dirname,'../assets/payload-2026-12-17.js'),'utf8').split('"')[3],'base64'))).survey;
const {nx,ny,xmin,ymin,xmax,ymax,cx:CX,cy:CY}=payload.meta,dx=(xmax-xmin)/(nx-1),dy=(ymax-ymin)/(ny-1);
const grids={};
for(const k of ['Existing','Current']){
 const e=new Float32Array(Uint8Array.from(Buffer.from(payload['elev'+k],'base64')).buffer),m=Buffer.from(payload['mask'+k],'base64');
 grids[k.toLowerCase()]={e,mask:m};
 const test=make(nx,ny,xmin,ymin,dx,dy,()=>({e,mask:m}));
 let n=0;
 for(let j=2;j<ny-2;j+=73)for(let i=2;i<nx-2;i+=67){
  const q=j*nx+i,valid=m[q]&&m[q+1]&&m[q+nx]&&m[q+nx+1];
  const x=xmin+(i+.25)*dx,y=ymin+(j+.25)*dy;
  const r=test.pick({x,y,h:800},{x:0,y:0,h:-1});
  assert.equal(!!r,!!valid);
  if(!valid)continue;
  eq(r.h,.5*e[q]+.25*(e[q+1]+e[q+nx]));
  const square=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>({x:xmin+(i+a)*dx,y:ymin+(j+b)*dy}));
  const f=test.surface(square);
  eq(f.plan,dx*dy);assert(f.surface>f.plan-1e-7);
  n++;
 }
 console.log(k,n,'validated cells',dx,dy);
}
let center;
for(let j=Math.floor(ny*.3);j<ny*.8&&!center;j+=15)for(let i=Math.floor(nx*.35);i<nx*.65;i+=15){
 let ok=true;
 for(let b=-12;b<=12;b++)for(let a=-12;a<=12;a++)if(!Object.values(grids).every(g=>g.mask[(j+b)*nx+i+a]))ok=false;
 if(ok){center=[xmin+i*dx-CX,CY-ymin-j*dy];break}
}
assert(center);
const camera=new THREE.PerspectiveCamera(45,1,1,40000);camera.position.set(center[0],750,center[1]);camera.up.set(0,0,-1);camera.lookAt(center[0],0,center[1]);
const events={},ids={};
function element(){return {style:{},children:[],dataset:{},classList:{contains:()=>false},append(b){this.children.push(b)},getBoundingClientRect(){return {width:1000,height:1000,left:0,top:0}},getContext(){return new Proxy({measureText:()=>({width:25})},{get:(o,k)=>o[k]||(()=>{})})},click(){if(!this.disabled)this.onclick()},replaceChildren(){this.children=[]},setAttribute(){},addEventListener(k,f){events[k]=f}}}
global.innerWidth=global.innerHeight=1000;global.devicePixelRatio=1;global.window=element();global.document=Object.assign(element(),{createElement:element,body:element(),getElementById(k){assert(text.includes('id="'+k+'"'),k);return ids[k]??=element()}});
global.MutationObserver=class {observe(){}};
let mode='current';const routeVideo={},present={},renderer={domElement:element()};
const script=text.slice(text.indexOf('function makeMeasureGrid('),text.indexOf('\nfunction sectionGrid(',text.indexOf('function makeMeasureGrid(')));
const tick=eval('(()=>{const NX=nx,NY=ny,XMIN=xmin,XMAX=xmax,YMIN=ymin,YMAX=ymax,activeSurveyData=()=>grids[mode];'+script+';return meOverlay})()');
function tap(x,y,drag=false){
 const ev={clientX:x,clientY:y,isPrimary:true,pointerId:1,button:0};events.pointerdown(ev);if(drag)events.pointermove({...ev,clientX:x+20});events.pointerup(ev);
}
const button=k=>ids.meTools.children.find(b=>b.dataset.kind===k);
for(const k of ['coord','elev','dist','slope','line','area']){
 button(k).click();const n=ids.meList.children.length;tap(500,500,true);assert.equal(ids.meList.children.length,n);tap(510,510);
 if(!['coord','elev'].includes(k))tap(530,510);
 if(k==='area')tap(530,540);
 if(['line','area'].includes(k))ids.meFinish.click();
 assert.equal(ids.meList.children.length,n+1,ids.meHint.textContent);
}
ids.meShow.click();assert(document.body.children[0].hidden);ids.meShow.click();assert(!document.body.children[0].hidden);
mode='existing';tick();assert.equal(ids.meList.children.length,0);button('coord').click();tap(500,500);assert.equal(ids.meList.children.length,1);
mode='current';tick();assert.equal(ids.meList.children.length,6);ids.meUndo.click();assert.equal(ids.meList.children.length,5);ids.meClear.click();assert.equal(ids.meList.children.length,0);
console.log('interaction PASS')
const large=make(nx,ny,xmin,ymin,dx,dy,()=>grids.current);
console.time('site');
const full=large.surface([[xmin,ymin],[xmax,ymin],[xmax,ymax],[xmin,ymax]].map(([x,y])=>({x,y})));
console.timeEnd('site');assert(full.surface===null);assert(Math.abs(full.plan-(xmax-xmin)*(ymax-ymin))<.00001);
const plane=make(1200,1200,0,0,1,1,()=>({e:new Float32Array(1440000),mask:new Uint8Array(1440000).fill(1)}));
const region=plane.surface([[0,0],[1180,0],[1180,1190],[0,1190]].map(([x,y])=>({x,y})));
eq(region.surface,1180*1190);
console.log('large area PASS');
