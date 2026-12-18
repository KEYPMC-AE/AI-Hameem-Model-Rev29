const fs=require('fs'),assert=require('assert'),path=require('path'),zlib=require('zlib');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const THREE={};Function('exports','module',html.match(/<script>([\s\S]*?)<\/script>/)[1])(THREE,{exports:THREE});
const payload=JSON.parse(zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(root,'assets/payload-2026-12-17.js'),'utf8').split('"')[3],'base64'))).survey;
const {nx:NX,ny:NY,xmin,xmax,ymin,ymax,cx,cy}=payload.meta,N=NX*NY;
const gx=i=>xmin-cx+i*(xmax-xmin)/(NX-1),gy=i=>cy-ymin-i*(ymax-ymin)/(NY-1);
const b64ToU8=b=>new Uint8Array(Buffer.from(b,'base64')),elevExistingRaw=new Float32Array(b64ToU8(payload.elevExisting).buffer),maskExisting=b64ToU8(payload.maskExisting),elevCurrentRaw=new Float32Array(b64ToU8(payload.elevCurrent).buffer),maskCurrent=b64ToU8(payload.maskCurrent);
const nodes={},views=['a','b','split','delta'].map(hview=>({dataset:{hview},setAttribute(){}}));
function pe(id){if(nodes[id])return nodes[id];assert(html.includes('id="'+id+'"'),id);return nodes[id]??={add(){},hidden:true,value:id==='histSlide'?'50':'',style:{},click(){},append(){},setAttribute(){},classList:{toggle(){},contains:()=>true},querySelectorAll:()=>views};}
const window={addEventListener(){}},Option=class{},document={body:{classList:{add(){},remove(){}}},createElement:()=>({append(){},remove(){}}),head:{append:el=>Function('window',fs.readFileSync(path.join(root,el.src),'utf8'))(window)}};
const XMIN=xmin,XMAX=xmax,YMIN=ymin,YMAX=ymax;
const sectionGrid=Function(html.slice(html.indexOf('function sectionGrid('),html.indexOf('const xsShapes='))+';return sectionGrid')();
const groundDetail=new THREE.Texture(),normalTex=new THREE.Texture(),roughTex=new THREE.Texture();
const sun=new THREE.DirectionalLight(),hemisphere=new THREE.HemisphereLight(),fill=new THREE.DirectionalLight();
const scene={fog:new THREE.FogExp2(0xffeeaa,.00004)},siteSky=new THREE.Mesh(),desert=new THREE.Group(),desertBuilt=true;
const siteSunDirection=new THREE.Vector3(-.73,.65,.15),isMobile=false;
const realistic={state:{active:true},sky:new THREE.Mesh(),uniforms:{horizon:{value:new THREE.Color()},night:{value:0}}};
let pair;const xsShapes={dismiss(){},start(a,d){pair=[d,null,a]}};let shown,baseMesh;let calls=[],theta=.7,phi=.8,radius=3300,wheelGoal=null,sandRenderState='';
const target=new THREE.Vector3(),currentPeakPoint={x:-571,z:-344},routeVideo={},hill={},finishPointerMotion=()=>{},stopRouteTour=()=>{},updateCamera=()=>{},camera={aspect:1.5};
const renderer={render:scene=>{const o=baseMesh=scene.children[0];shown=scene.children[1];const u=o.material.uniforms;assert.strictEqual(u.groundDetail.value,groundDetail);assert.strictEqual(u.grainMap.value,normalTex);
const heights=u.pairHeight.value.image.data,k=614*NX+597;
assert(Math.abs((heights[4*k]*256+heights[4*k+1])/100-o.geometry.attributes.position.array[3*k+1])<.006);
assert(Math.abs((heights[4*k+2]*256+heights[4*k+3])/100-o.geometry.attributes.historyValue.array[3*k])<.006);
assert.equal(scene.children[2].visible,u.phase.value!==2);calls.push(o.material.uniforms.phase.value);assert(o.geometry.drawRange.count>0&&o.geometry.drawRange.start+o.geometry.drawRange.count<=o.geometry.index.count)},getSize:()=>({x:1200,y:800}),setScissorTest(){},setScissor(){}};
const Worker=class{postMessage(data){const self={postMessage:data=>this.onmessage({data})};Function('self',html.slice(html.indexOf('function archiveWorker()'),html.indexOf('function createSurveyHistory()'))+';archiveWorker()')(self);self.onmessage({data});}terminate(){}};
eval(html.slice(html.indexOf('const HISTORY_DATES='),html.indexOf('surveyArchive=createSurveyHistory();'))+`
(async()=>{
const h=createSurveyHistory();pe('histOpen').onclick();
while(h.state.busy)await new Promise(r=>setTimeout(r,10));
assert(h.state.grid,pe('histStatus').textContent);h.draw();assert.deepStrictEqual(calls,[0,1]);
assert(pe('histStats').innerHTML.includes('8,705,070')&&pe('histStats').innerHTML.includes('7,143,168')&&pe('histStats').innerHTML.includes('123,652,760'));
const original=h.state.grid.values.slice();
const badPoint=285*NX+593;
const anchor=elevCurrentRaw[badPoint];
assert(anchor>150);

async function settle(n){
 h.draw(n);for(let k=0;k<1000;k++){await new Promise(r=>setTimeout(r,5));h.draw(n);if(!pe('histStep').textContent.includes('تحميل'))return;}
 throw Error(pe('histStep').textContent);
}
pe('histEvolve').onclick();await settle(0);assert.equal(pe('histStamp').textContent,'2026/01/01');
const seek=pe('histSeek');
for(let i=0;i<46;i++){
 seek.value=i;seek.oninput();await settle(i);
 const months=[8705070,7345518,6712425,9491253,9785308,9067210,11399722,11699301,11550774,15644080,15108931,7143168];
 assert(pe('histMonthly').innerHTML.includes(months[Number(HISTORY_DATES[i].slice(5,7))-1].toLocaleString('en-US')));
 if(i>=16&&i<=18)assert.equal(baseMesh.geometry.attributes.position.array[3*badPoint+1],anchor);
 if(i===17)assert.equal(baseMesh.geometry.attributes.historyValue.array[3*badPoint],anchor);
 assert.equal(shown.visible,i>=5&&i<=9);
 if(i>=6&&i<=9){
  const pos=shown.geometry.attributes.position.array,idx=shown.geometry.index.array;
  assert(pos.every(Number.isFinite)&&shown.geometry.attributes.historyValue.array.every(Number.isFinite));
  let area=0,peak=0,step=0;
  for(let q=0;q<idx.length;q+=3){
   const [a,b,c]=[idx[q],idx[q+1],idx[q+2]];
   const twice=((b%145-a%145)*((c/145|0)-(a/145|0))-(c%145-a%145)*((b/145|0)-(a/145|0)));
   assert(twice<0);area-=twice/2;
  }
  assert.equal(area,144*128);
  for(let y=0;y<=128;y++)for(let x=0;x<=144;x++){
   const j=3*(145*y+x),k=3*((608+(y>>3))*NX+590+(x>>3));
   if(x%8===0&&y%8===0&&(x===0||x===144||y===0||y===128)){
    for(let b=0;b<3;b++)assert.equal(pos[j+b],h.state.grid.pos[k+b]);
   }
   peak=Math.max(peak,pos[j+1]);
   if(x&&y)step=Math.max(step,Math.abs(pos[j+1]-pos[j-2]),Math.abs(pos[j+1]-pos[j+1-435]));
  }
  assert(step<2.5);console.log(HISTORY_DATES[i],peak,step);
 }
assert.equal(pe('histStamp').textContent,HISTORY_DATES[i].split('-').join('/'));
}
seek.value=2.75;seek.oninput();await settle(50);assert.equal(calls.at(-1),.75);seek.onchange();await settle(51);assert.equal(+seek.value,3);
pe('histPlay').onclick();h.draw(60);h.draw(110);assert(+seek.value>3);
pe('histCompare').onclick();assert.deepStrictEqual(original,h.state.grid.values);calls.length=2;
for(const v of views){v.onclick();h.draw();}
assert.deepStrictEqual(calls,[0,1,0,1,0,1,2]);
pe('histA').value='2026-03-04';pe('histB').value='2026-03-26';await pe('histApply').onclick();
views[2].onclick();h.draw();assert(shown.visible);
assert.equal(pe('histStats').innerHTML.split('qtyPeriod').length,2);assert(pe('histStats').innerHTML.includes('6,712,425'));
const raw=h.state.grid.pos.slice();views[3].onclick();h.draw();assert(!shown.visible);
await pe('histSection').onclick();assert(!h.state.open);assert.equal(pair[2],'line');
const g=await h.sectionGridFor(['2026-03-04','2026-03-26']);
const p=g.profile([{x:217350,y:2525700},{x:217950,y:2525900}]);assert(p.shared>350);
await pe('histOpen').onclick();
pe('histA').value='2026-06-18';pe('histB').value='2026-06-11';
await pe('histApply').onclick();h.draw();assert.equal(pe('histFirst').textContent,'2026/06/11');assert(h.state.grid.both<h.state.grid.common);
const before=h.state.grid.pos[3*badPoint+1];assert(before>79&&before<85);
views[2].onclick();h.draw();assert.equal(baseMesh.geometry.attributes.position.array[3*badPoint+1],anchor);
views[3].onclick();h.draw();assert.equal(baseMesh.geometry.attributes.position.array[3*badPoint+1],before);
views[0].onclick();h.draw();assert.equal(baseMesh.geometry.attributes.position.array[3*badPoint+1],anchor);
assert.equal(h.state.grid.pos[3*badPoint+1],before);
const june=await h.sectionGridFor(['2026-06-11','2026-06-18']);
const east=gx(593)+cx,north=cy-gy(285);
const cross=june.profile([{x:east-6,y:north},{x:east+6,y:north}]);
const mid=june.station(cross,6);
assert(Math.abs(mid.a-before)<.01&&mid.b>150);
console.log('June display / native elevations',anchor,mid.a,mid.b);
await pe('histSection').onclick();assert.deepStrictEqual(pair[0],['2026-06-11','2026-06-18']);assert(!h.state.open&&pair[2]==='line');
await h.section(['2026-08-01','2026-01-01'],'poly');assert(pair[2]==='poly'&&pair[0][0]==='2026-01-01');
pe('histClose').onclick();assert(!h.state.grid&&!h.state.open&&theta===.7&&radius===3300);console.log('Archive UI simulation PASS');
})().catch(err=>{console.error(err);process.exit(1)})`);

