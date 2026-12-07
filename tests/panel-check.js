// Panel regression check for the Hameem model.
// Open the model with ?selftest in the address (served over http, not file://).
// It clicks every panel control in a fixed order, records each control's state and the
// number of visible scene objects, then compares the run with tests/panel-baseline.json.
(function(){
 if(window.__hameemSelftest)return;
 const out=window.__hameemSelftest={done:false,errors:[],rows:[],missing:[],counts:{}};
 window.addEventListener('error',e=>out.errors.push(String(e.message||e)));
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const $=id=>document.getElementById(id);

 function banner(html,ok){
  let b=$('selftestBanner');
  if(!b){b=document.createElement('div');b.id='selftestBanner';b.setAttribute('role','status');
   b.style.cssText='position:fixed;z-index:200;top:12px;left:50%;transform:translateX(-50%);max-width:min(560px,92vw);max-height:60vh;overflow:auto;padding:10px 14px;border-radius:10px;font:13px/1.5 "Segoe UI",Tahoma,Arial,sans-serif;direction:rtl;box-shadow:0 8px 30px rgba(0,0,0,.4)';
   document.body.appendChild(b);}
  b.style.background=ok===true?'#1f4d2b':ok===false?'#5a1f1f':'#2a2018';b.style.color='#fff';b.innerHTML=html;
 }
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

 async function settle(){
  const loading=$('loading');
  await sleep(450);
  const t0=performance.now();
  while(performance.now()-t0<30000){
   if(!loading||getComputedStyle(loading).display==='none'||loading.style.display==='none')break;
   await sleep(150);
  }
  await sleep(350);
  // the render loop applies some visibility per frame: let at least two frames run
  for(let i=0;i<2;i++)await new Promise(r=>requestAnimationFrame(()=>r()));
  await sleep(50);
 }
 const qa=()=>window.hameemQA;
 function sig(){let v=0,w=0;(function walk(o){if(!o.visible)return;if(o.isMesh||o.isLine||o.isPoints||o.isSprite){v++;if(o.material&&o.material.wireframe)w++;}for(const c of o.children)walk(c);})(qa().scene);return v+'/'+w;}
 function st(el){if(el.type==='checkbox')return el.checked?'on':'off';const p=el.getAttribute('aria-pressed');return (p!==null?'p='+p:'')+(el.classList.contains('active')?' A':'');}
 const bar=()=>($('optionNameBar')||{textContent:''}).textContent.replace(new RegExp('['+String.fromCharCode(8296,8297)+']','g'),'').replace(new RegExp(String.fromCharCode(10),'g'),' | ');
 const labelCount=()=>{const g=qa().scene.children.find(o=>o.name==='Contour labels');return 'labels='+(g?g.children.length:'n/a');};
 async function hit(el,tag,measure=sig){
  if(typeof el==='string'){const id=el;el=$(id);if(!el){out.missing.push(id);return;}tag=tag||id;}
  el.click();await settle();out.rows.push([tag,st(el),measure(),bar()]);
 }

 (async()=>{
  banner('اختبار اللوحة: في انتظار تحميل النموذج…');
  const t0=Date.now();
  while(!(qa()&&qa().ready)&&Date.now()-t0<90000)await sleep(300);
  if(!(qa()&&qa().ready)){banner('اختبار اللوحة: النموذج لم يكتمل تحميله.',false);out.done=true;return;}
  banner('اختبار اللوحة يعمل… لا تلمس الصفحة حتى ينتهي (حوالي 3 دقائق).');
  const must=['ui','uiHead','uiToggle','uiToggleIcon','uiContent','infoBody','controls','presentStart','btnReport','saveView','captureQuality','routeVideoLine','routeVideoStart','routeTourPause','routeTourReset','realisticTour','realisticLight','realisticSettings','plus600Status','equipFamilies','routeTourButtons','routeTourStatus','routeVideoStatus','captureStatus','contourToggle','contourSettings','contourLabelsToggle'];
  for(const id of must)if(!$(id))out.missing.push(id);
  out.counts={bweViews:document.querySelectorAll('[data-bwe-view]').length,routeTours:$('routeTourButtons').children.length,equipFamilies:$('equipFamilies').children.length,modeBtns:document.querySelectorAll('.modeBtn').length,controlsBtns:document.querySelectorAll('#controls button').length,contourSteps:document.querySelectorAll('[data-contour-step]').length};
  out.rows.push(['start','',sig(),'']);
  for(const id of ['modeExisting','modeDiff','modeCurrent'])await hit(id);
  for(const id of ['presentCompare','boundaryToggle2','boundaryToggle1','boundaryToggle0','boundaryToggle3','boundaryToggle4','boundaryToggle5','top300Toggle','option2Toggle','option3Toggle','limit1000Toggle','limitBase1000Toggle','chkOperations','chkConveyorRealism','chkLineLabels','chkSpreaderCallouts','chkEquipAll','directionsToggle','koch6Toggle','bweToggle','btnShadow']){await hit(id,id+' #1');await hit(id,id+' #2');}
  await hit('realisticToggle','realistic on');await hit('realisticClouds','clouds #1');await hit('realisticClouds','clouds #2');await hit('realisticToggle','realistic off');
  await hit('btnWire');await hit('btnSolid');await hit('btnTopView');
  const b=document.querySelector('[data-bwe-view]');if(b){b.click();await settle();}
  out.rows.push(['bwe view','',sig(),'']);
  // contour controls (added with the contour phase)
  await hit('contourToggle','contours on',labelCount);
  for(const s of ['2','10','5'])await hit(document.querySelector('[data-contour-step="'+s+'"]'),'contour step '+s,labelCount);
  await hit('contourLabelsToggle','contour labels off',labelCount);
  await hit('contourLabelsToggle','contour labels on',labelCount);
  await hit('contourToggle','contours off',labelCount);
  out.done=true;

  let base=null;
  try{base=await (await fetch('tests/panel-baseline.json',{cache:'no-store'})).json();}catch(e){}
  if(!base){banner('اختبار اللوحة انتهى، لكن ملف المرجع tests/panel-baseline.json غير متاح. النتيجة في window.__hameemSelftest',null);return;}
  const diffs=[];
  const n=Math.max(base.rows.length,out.rows.length);
  for(let i=0;i<n;i++){const a=JSON.stringify(base.rows[i]),c=JSON.stringify(out.rows[i]);if(a!==c)diffs.push([base.rows[i],out.rows[i]]);}
  for(const k of Object.keys(base.counts))if(base.counts[k]!==out.counts[k])diffs.push([k+'='+base.counts[k],k+'='+out.counts[k]]);
  const problems=diffs.length+out.missing.length+out.errors.length;
  console.log('[selftest]',{diffs,missing:out.missing,errors:out.errors,rows:out.rows});
  if(!problems)banner('✓ اختبار اللوحة: '+out.rows.length+' من '+out.rows.length+' مطابقة للمرجع، بدون أخطاء.',true);
  else banner('✗ اختبار اللوحة: '+diffs.length+' فرق، '+out.missing.length+' عنصر ناقص، '+out.errors.length+' خطأ.<br>'+
   diffs.slice(0,12).map(([a,c])=>'<div style="margin-top:6px;direction:ltr;text-align:left;font:11px monospace">expected '+esc(JSON.stringify(a))+'<br>got&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; '+esc(JSON.stringify(c))+'</div>').join('')+
   (out.missing.length?'<div>ناقص: '+esc(out.missing.join(', '))+'</div>':'')+(out.errors.length?'<div>أخطاء: '+esc(out.errors.join(' | '))+'</div>':''),false);
 })().catch(e=>{out.errors.push('runner: '+e.message);out.done=true;banner('اختبار اللوحة توقف: '+esc(e.message),false);});
})();
