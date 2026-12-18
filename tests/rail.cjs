const fs=require('fs'),assert=require('assert'),html=fs.readFileSync(__dirname+'/../index.html','utf8');
for(const match of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new Function(match[1]);
const nodes={},classes=new Set();
function node(id){return nodes[id]??={style:{},handlers:{},focus(){},closest(){return this},setPointerCapture(){},addEventListener(k,h,c){const a=this.handlers[k]??=[];c?a.unshift(h):a.push(h)},send(type,x=0,y=0){
 let stop=false;
 for(const f of this.handlers[type]||[]){f({target:this,type,detail:1,isPrimary:true,pointerId:7,button:0,clientX:x,clientY:y,preventDefault(){},stopImmediatePropagation(){stop=true}});if(stop)break}
 return !stop;
}}}
const document={getElementById:node,body:{classList:{contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)}}};
let open=true;
const code=html.slice(html.indexOf('// Horizontal drag belongs'),html.indexOf('railSwipe(pull,true);')+21);
Function('document','isOpen','panelToggle',code)(document,()=>open,{click(){open=!open}});
const strip=node('appRail'),pull=node('pullRail');
function swipe(n,x,y=0){n.send('pointerdown',100);n.send('pointermove',100+x,y);n.send('pointerup',100+x,y)}
swipe(strip,-40);assert(strip.inert&&!pull.hidden&&!open);assert(!strip.send('click'));
swipe(pull,19);assert(!strip.inert&&pull.hidden&&open);assert(!pull.send('click'));
swipe(strip,-30,70);assert(!strip.inert);
swipe(strip,0);assert(strip.send('click'));
swipe(node('uiHead'),-38);assert(strip.inert);swipe(pull,0);pull.send('click');assert(!strip.inert&&open);
open=false;node('foldRail').send('click');assert(strip.inert);swipe(pull,25);assert(!strip.inert&&!open);
console.log('rail PASS')
