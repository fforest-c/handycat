const fs=require('fs'),vm=require('vm'),assert=require('assert');
const els={},listeners={};let clock=5000;
const ctx=new Proxy({},{get:()=>()=>{}});
const el=()=>({style:{},value:'',hidden:false,before(){},addEventListener(){},getContext:()=>ctx,setAttribute(){},append(){},querySelector:()=>el(),blur(){}});
const sb={document:{querySelector:s=>els[s]??(els[s]=el()),createElement:el,activeElement:el()},window:{addEventListener(k,f){(listeners[k]??=[]).push(f)},innerWidth:1200,innerHeight:900},performance:{now:()=>clock},requestAnimationFrame(){},setInterval:()=>1,clearInterval(){},Math,Path2D:function(){},Image:function(){this.complete=false;this.naturalWidth=0},assert,console};
vm.createContext(sb);vm.runInContext(fs.readFileSync('app.js','utf8'),sb);
function run(s){return vm.runInContext(s,sb)}
run(`name='모찌';choose();assert.equal(state,'choose');loadCat(3);assert.ok(document.querySelector('#loadtext').textContent.includes('모찌를'));show('play');entered=0;activity(0);`);
run(`press('K');assert.equal(resolveMotion(5000).rage,false);for(let i=0;i<20;i++)press('K');assert.equal(count,21);assert.equal(resolveMotion(5000).steam,true);assert.ok(bubbles.length<=7);draw(5100);`);
run(`activity(10000,'mouse');last=0;assert.equal(resolveMotion(10100).mouse,true);assert.equal(pawTargets(10100,resolveMotion(10100))[1].x,758);assert.equal(resolveMotion(10700).mouse,false);assert.equal(pawTargets(10700,resolveMotion(10700))[1].x,535);assert.equal(pawTargets(10700,resolveMotion(10700)).length,2);`);
run(`activity(20000);assert.equal(resolveMotion(79999).idle,'');let first=resolveMotion(80000).idle;assert.ok(['groom','look','tap'].includes(first));assert.equal(resolveMotion(87000).idle,'');let second=resolveMotion(140000).idle;assert.notEqual(first,second);assert.equal(resolveMotion(319999).sleeping,false);assert.equal(resolveMotion(320000).sleeping,true);activity(320001,'mouse');assert.equal(resolveMotion(320001).sleeping,false);assert.equal(resolveMotion(320001).idle,'');`);
run(`entered=1000;assert.equal(resolveMotion(1450).leap,0);assert.equal(resolveMotion(2500).leap,1);name='';loadCat(0);assert.equal(document.querySelector('#loadtext').textContent,'고양이를 불러올게요!');show('intro');`);
console.log('PASS: naming, punch thresholds, exactly two forepaws, mouse return, minute idle cadence, five-minute sleep, wakeup, leap landing');
