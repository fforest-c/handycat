const $=s=>document.querySelector(s), canvas=$('#scene'),ctx=canvas.getContext('2d');
const reference=document.createElement('img');reference.src='cheese-reference.jpg';reference.alt='과슈로 그린 동그란 치즈 고양이';reference.className='reference';canvas.before(reference);canvas.hidden=true;
const coats=[['고등어','#9b9a84','#656c5f','#ddd9c5','차분한 줄무늬 친구'],['올블랙','#363936','#262c29','#454a40','밤을 닮은 작은 친구'],['삼색이','#eee4cb','#b5723a','#f8efd9','세 가지 색의 다정함'],['치즈','#e4a044','#b96f32','#f3e4c3','따뜻한 햇살 한 조각'],['샴','#d8c9a9','#625447','#ebe1c8','크림빛의 느긋한 친구'],['카오스','#3e3a33','#b4783c','#605343','제멋대로 사랑스러운 무늬']];
let state='intro',name='',coat=3,entered=0,count=0,last=0,hit=0,target={x:470,y:654},bubbles=[],keysVisible=true,mouseX=0,mouseY=0,clickTime=0,demoTimer=null,loadTimer=null;
const atlas=new Image();atlas.src='cat-atlas.png'; const siamAtlas=new Image();siamAtlas.src='cat-siam-atlas.png';
let paintedCoats=[],lastActivity=performance.now(),lastMouse=-Infinity,lastPointer=null,idleUntil=0,idleKind='',idleMinute=0,previousIdle='',pawPositions=[{x:350,y:643},{x:535,y:643}],frameTime=0;
atlas.onload=()=>{paintedCoats=[]};
function activity(t,kind='key'){lastActivity=t;idleKind='';idleUntil=0;idleMinute=0;if(kind==='mouse')lastMouse=t}
function resolveMotion(t){
  const elapsed=t-entered,quiet=Math.max(0,t-lastActivity),sleeping=state==='play'&&quiet>=300000;
  if(state==='play'&&!sleeping&&quiet>=60000){const minute=Math.floor(quiet/60000);if(minute>idleMinute){idleMinute=minute;const choices=['groom','look','tap'].filter(k=>k!==previousIdle);idleKind=choices[Math.floor(Math.random()*choices.length)];previousIdle=idleKind;idleUntil=t+6500}}
  if(t>=idleUntil)idleKind='';
  const active=state==='play'&&t-last<650&&last>0,mouse=state==='play'&&t-lastMouse<650&&!active&&!sleeping;
  const leap=state==='play'?Math.max(0,Math.min(1,(elapsed-450)/1050)):1;
  return {sleeping,idle:sleeping?'':idleKind,active,rage:active&&count>=5,steam:active&&count>20,mouse,leap,quiet};
}
const rows=['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];let keyPositions={};
rows.forEach((r,i)=>[...r].forEach((k,j)=>keyPositions[k]={x:211+j*42+i*13,y:626+i*35}));
const grain=document.createElement('canvas');grain.width=900;grain.height=850;const gx=grain.getContext('2d');let seed=25;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}for(let i=0;i<30000;i++){gx.fillStyle=rand()>.5?'rgba(255,250,225,.13)':'rgba(83,58,31,.065)';gx.fillRect(rand()*900,rand()*850,rand()*5+1,rand()*2+.5)}
function paint(path,color){let p=new Path2D(path);ctx.fillStyle=color;ctx.fill(p);ctx.save();ctx.clip(p);ctx.drawImage(grain,0,0);ctx.restore()}
function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.save();ctx.clip();ctx.drawImage(grain,0,0);ctx.restore()}
function round(x,y,w,h,r,c){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();ctx.save();ctx.clip();ctx.drawImage(grain,0,0);ctx.restore()}
function show(s){state=s;reference.hidden=s!=='intro';canvas.hidden=s==='intro';['intro','choose','loading','play'].forEach(id=>$('#'+id).hidden=id!==s)}
function choose(){clearInterval(demoTimer);show('choose');bubbles=[];count=0}
$('#next').onclick=()=>{name=$('#name').value.trim();choose()};$('#name').onkeydown=e=>{if(e.key==='Enter')$('#next').click()};$('#skip').onclick=()=>{name='';$('#name').value='';choose()};$('#back').onclick=()=>show('intro');$('#reset').onclick=()=>{clearInterval(loadTimer);clearInterval(demoTimer);name='';$('#name').value='';count=0;bubbles=[];show('intro')};$('#change').onclick=choose;
coats.forEach((c,i)=>{let b=document.createElement('button');b.innerHTML='<span class="swatch"></span>'+c[0];b.querySelector('span').style.background=i===2?'conic-gradient(#eee4cb 0 35%,#b5723a 35% 65%,#3e3a33 65% 85%,#eee4cb 85%)':i===5?'conic-gradient(#3e3a33,#b4783c,#3e3a33)':c[1];b.onclick=()=>loadCat(i);$('#patterns').append(b)});
function objectParticle(n){const cp=n.charCodeAt(n.length-1);return (cp>=0xac00&&cp<=0xd7a3)?((cp-0xac00)%28?'을':'를'):'을'}
function loadCat(i){coat=i;show('loading');$('#loadtext').textContent=name?name+objectParticle(name)+' 불러올게요!':'고양이를 불러올게요!';$('#coatlabel').textContent=coats[coat][0]+' · '+coats[coat][4];let start=performance.now();loadTimer=setInterval(()=>{let p=Math.min(1,(performance.now()-start)/2700);$('#progress').style.width=p*100+'%';$('#yarn').style.left='calc('+p*100+'% - 20px)';$('#yarn').style.transform='rotate('+p*850+'deg)';$('#percent').textContent=Math.round(p*100)+'%';$('.track').setAttribute('aria-valuenow',Math.round(p*100));if(p===1){clearInterval(loadTimer);entered=performance.now();activity(entered);last=0;count=0;lastMouse=-Infinity;pawPositions=[{x:350,y:643},{x:535,y:643}];show('play');$('#greeting').textContent=name?name+'의 작은 작업실.':'우리의 작은 작업실.';$('#artnote').textContent='HELLO, LITTLE FRIEND.'}},25)}
function press(k){if(state!=='play'||performance.now()-entered<2200)return;const now=performance.now();count=now-last<500?count+1:1;last=now;hit=now;activity(now);target=keyPositions[k.toUpperCase()]||{x:440,y:735};if(keysVisible)bubbles.push({k:k===' '?'SPACE':k.toUpperCase(),t:now,x:340+Math.random()*220});bubbles=bubbles.slice(-7)}
window.addEventListener('keydown',e=>{if(state!=='play'||e.ctrlKey||e.metaKey||e.altKey||['Shift','Control','Alt','Meta','Tab','Escape'].includes(e.key)||e.target.closest('button,input'))return;if(e.key===' '||e.key.startsWith('Arrow'))e.preventDefault();press(e.key)});
window.addEventListener('pointermove',e=>{const changed=!lastPointer||Math.hypot(e.clientX-lastPointer.x,e.clientY-lastPointer.y)>1;lastPointer={x:e.clientX,y:e.clientY};mouseX=(e.clientX/window.innerWidth-.5)*22;mouseY=(e.clientY/window.innerHeight-.5)*18;if(changed&&state==='play')activity(performance.now(),'mouse')});
window.addEventListener('pointerdown',e=>{if(state==='play'){activity(performance.now(),'mouse');clickTime=performance.now()}if(e.target===canvas)document.activeElement.blur()});
window.addEventListener('wheel',()=>{if(state==='play')activity(performance.now())},{passive:true});
window.addEventListener('keydown',()=>{if(state==='play')activity(performance.now())});
$('#toggle').onclick=()=>{keysVisible=!keysVisible;$('#toggle').textContent='키 표시 '+(keysVisible?'켜짐':'꺼짐');$('#toggle').setAttribute('aria-pressed',keysVisible);bubbles=[]};$('#demo').onclick=()=>{clearInterval(demoTimer);let n=0;demoTimer=setInterval(()=>{press('CATWORK'[n++%7]);if(n>=34)clearInterval(demoTimer)},95);$('#demo').blur()};
function equipment(t){ctx.save();const ease=Math.min(1,Math.max(0,(t-entered)/650));ctx.translate(0,state==='play'?(1-ease)*240:0);paint('M180 603 Q440 587 667 607 L705 768 Q450 787 158 765 Z','#41473b');paint('M184 601 Q440 588 665 605 L689 745 Q442 760 174 743 Z','#565c4c');rows.forEach((r,i)=>[...r].forEach((k,j)=>{let p=keyPositions[k];round(p.x-18,p.y-17,36,27,6,t-hit<150&&target.x===p.x?'#d3a15f':'#f1e9d5');ctx.fillStyle='#99987f';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText(k,p.x,p.y+1)}));round(266,734,262,22,5,'#e8dfc9');ellipse(761+mouseX,690+mouseY,40,58,'#d6cbb2');ellipse(758+mouseX,683+mouseY,37,53,t-clickTime<160?'#c7b28f':'#f0e6d0');round(754+mouseX,646+mouseY,7,18,3,'#ad8959');ctx.restore()}
// Painted sprite parts preserve the approved gouache texture. Two shoulders own two forepaws.
function coatImage(){ if(coat===4)return siamAtlas.complete&&siamAtlas.naturalWidth?siamAtlas:null;
  if(!atlas.complete||!atlas.naturalWidth)return null;
  if(coat===3)return atlas;
  if(paintedCoats[coat])return paintedCoats[coat];
  const layer=document.createElement('canvas');layer.width=atlas.naturalWidth;layer.height=atlas.naturalHeight;
  const cx=layer.getContext('2d');cx.drawImage(atlas,0,0);const pixels=cx.getImageData(0,0,layer.width,layer.height),d=pixels.data;
  const base=coats[coat][1],mark=coats[coat][2],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=rgb(base),b=rgb(mark);
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i],g=d[i+1],bl=d[i+2],x=(i/4)%layer.width,y=Math.floor(i/4/layer.width);const orange=r>g*1.18&&g>bl*1.25;const cream=r>180&&g>165&&bl>135&&r-g<55;
    if(!orange&&!(coat===1&&cream))continue;
    // Keep the pink ear and nose paint, and all olive eye pigment.
    if(r>g*1.25&&bl>g*.60&&r-bl>20)continue;
    if(y<640&&(Math.hypot((x-495)/63,(y-407)/68)<1||Math.hypot((x-730)/64,(y-430)/68)<1))continue;
    let col=a;
    if(coat===2||coat===5){const patch=Math.sin(x*.007+y*.002)+Math.cos(y*.009-x*.003);col=patch>.35?b:coat===2?[235,225,201]:a;if(coat===2&&x>760&&y<530)col=[62,60,52]}
    if(coat===4){const isHead=y<640;const point=isHead&&(Math.hypot((x-630)/300,(y-420)/180)<1||y<200)||(!isHead&&x>640);col=point?b:a}
    let texture=(r*.30+g*.59+bl*.11)/160;texture=Math.min(1.3,Math.max(.50,texture));
    for(let c=0;c<3;c++)d[i+c]=Math.min(255,col[c]*texture);
  }
  cx.putImageData(pixels,0,0);paintedCoats[coat]=layer;return layer;
}
function texturedShape(path,color,source,cream=false){
  paint(path,color);if(!source)return;ctx.save();ctx.clip(new Path2D(path));
  ctx.globalAlpha=.85;
  // Sample the actual torso brushwork rather than laying uniform noise over a flat fill.
  ctx.drawImage(source,cream?(coat===4?870:240):65,cream?(coat===4?850:735):800,cream?(coat===4?100:160):100,180,250,390,520,340);ctx.restore();
}
function poseTransform(t,m){
  const p=m.leap,fly=p<1,eased=1-Math.pow(1-p,2);
  ctx.translate(fly?(1-eased)*780:0,fly?-Math.sin(p*Math.PI)*175:Math.sin(t/1350)*2);
  const landing=state==='play'&&t-entered>=1500&&t-entered<1870?Math.sin((t-entered-1500)/370*Math.PI):0;
  ctx.translate(445,650);ctx.rotate(fly?-.28*(1-p):0);ctx.scale(1+landing*.075,1-landing*.07);ctx.translate(-445,-650);
}
function paintedHead(t,m,img){
  const nod=m.sleeping?(Math.sin(t/1800)+1)*.065:0;
  const tilt=m.idle==='look'?Math.sin((t-idleUntil+6500)/2200)*.10:m.idle==='groom'?-.07:0;
  ctx.save();ctx.translate(445,414);ctx.rotate(nod+tilt);ctx.translate(-445,-414);
  ctx.translate(0,m.sleeping?(Math.sin(t/1800)+1)*9:m.rage?Math.sin(t/85)*3:0);
  ctx.drawImage(img,230,0,790,640,205,55,480,389);
  if(m.steam){ctx.save();ctx.globalAlpha=.23;ellipse(319,345,35,19,'#d17663');ellipse(570,353,35,19,'#d17663');ctx.globalAlpha=.10;ellipse(316,347,43,24,'#dc917b');ellipse(573,355,43,24,'#dc917b');ctx.restore()}
  const blink=m.sleeping||m.idle==='groom'||t%5300<130;
  if(blink){for(const [x,y]of [[365,307],[507,320]]){ctx.save();ctx.beginPath();ctx.ellipse(x,y,35,43,0,0,Math.PI*2);ctx.clip();ctx.drawImage(img,coat===4?580:545,coat===4?355:250,coat===4?45:90,coat===4?45:90,x-36,y-45,72,90);ctx.restore();ctx.strokeStyle=coat===1?'#aaa78a':'#8e704c';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-16,y+10);ctx.quadraticCurveTo(x,y+21,x+16,y+10);ctx.stroke()}}
  ctx.restore();
}
function catBase(t,m,img){
  if(!img)return;
  ctx.save();poseTransform(t,m);
  ctx.save();ctx.translate(570,618);ctx.rotate(Math.sin(t/(m.sleeping?2800:1600))*.045);ctx.drawImage(img,710,680,490,550,-15,-184,225,253);ctx.restore();
  ctx.drawImage(img,15,675,620,555,270,378,350,292);
  paintedHead(t,m,img);
  if(name){paint('M354 441 Q438 462 530 441 L530 455 Q438 480 354 455Z','#ae493c');ellipse(444,471,13,16,'#c5a05e');ctx.fillStyle='#795d35';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText(name[0],444,475)}
  ctx.restore();
}
function pawTargets(t,m){
  const desired=[{x:350,y:643},{x:535,y:643}];
  if(m.active){for(let side=0;side<2;side++){if(m.rage||(target.x<440?side===0:side===1)){const pulse=m.rage?(Math.sin(t/65+side*Math.PI)+1)/2:Math.max(0,1-(t-hit)/230);const home=side?535:350;desired[side]={x:home+(Math.max(215,Math.min(640,target.x))-home)*.8*pulse,y:620+(target.y-620)*pulse-42*(1-pulse)}}}}
  else if(m.mouse)desired[1]={x:758+mouseX,y:673+mouseY+(t-clickTime<150?4:0)};
  else if(m.idle==='groom')desired[0]={x:330+Math.sin(t/190)*5,y:380+Math.sin(t/160)*10};
  else if(m.idle==='tap')desired[0]={x:345+Math.sin(t/500)*30,y:617+Math.max(0,Math.sin(t/150))*24};
  return desired;
}
function frontPaws(t,m,img){
  if(!img)return;ctx.save();poseTransform(t,m);const wanted=pawTargets(t,m),dt=Math.min(60,Math.max(1,t-frameTime)),smooth=1-Math.exp(-dt/65);
  for(let side=0;side<2;side++){
    const p=pawPositions[side];p.x+=(wanted[side].x-p.x)*smooth;p.y+=(wanted[side].y-p.y)*smooth;
    const sx=side?550:338,sy=484,x=p.x,y=p.y;
    const path=`M${sx-20} ${sy} C${sx-37} ${sy+38} ${x-35} ${y-57} ${x-31} ${y-13} Q${x-34} ${y+25} ${x} ${y+27} Q${x+34} ${y+26} ${x+31} ${y-12} C${x+28} ${y-63} ${sx+32} ${sy+42} ${sx+22} ${sy+1} Z`;
    texturedShape(path,coats[coat][1],img);
    const toe=`M${x-29} ${y-5} Q${x-33} ${y+23} ${x} ${y+27} Q${x+34} ${y+23} ${x+29} ${y-5} Q${x+11} ${y-23} ${x-10} ${y-18} Q${x-22} ${y-15} ${x-29} ${y-5}Z`;
    texturedShape(toe,coats[coat][coat===4?2:3],img,true);
    ctx.strokeStyle=coat===1?'#666d60':'#bdad8e';ctx.globalAlpha=.6;ctx.lineWidth=2;for(const dx of [-8,6]){ctx.beginPath();ctx.moveTo(x+dx,y+11);ctx.quadraticCurveTo(x+dx+3,y+19,x+dx,y+24);ctx.stroke()}ctx.globalAlpha=1;
    if(m.idle==='groom'&&side===0){ctx.save();ctx.globalAlpha=.65;ellipse(x+18,y-4,5,9,'#cc9382');ctx.restore()}
  }ctx.restore();
}
function puffs(t,m){
  if(!m.steam&&!m.sleeping)return;
  if(m.sleeping){ctx.fillStyle='#9b9c89';ctx.font='23px serif';ctx.textAlign='center';for(let i=0;i<2;i++){const p=(t/2700+i*.5)%1;ctx.globalAlpha=(1-p)*.65;ctx.fillText('z',590+p*50,170-p*65)}ctx.globalAlpha=1;return}
  for(let i=0;i<5;i++){let p=(t/1750+i*.21)%1,x=330+i*53+Math.sin(p*4+i)*12,y=94-p*76,r=9+p*16;ctx.save();ctx.globalAlpha=Math.sin(p*Math.PI)*.45;ellipse(x,y,r,r*.75,'#dedccf');ellipse(x-r*.6,y+3,r*.68,r*.55,'#e6e3d7');ellipse(x+r*.6,y+2,r*.72,r*.6,'#d7d7ca');ctx.globalAlpha*=.5;ellipse(x-3,y-3,r*.6,r*.45,'#f5f0e2');ctx.restore()}
}
function draw(t){
  ctx.clearRect(0,0,900,850);
  if(state!=='loading'){
    const m=resolveMotion(t),img=coatImage();
    ellipse(450,751,300,18,'#e7e2d3');
    if(state!=='play'||t-entered>450)catBase(t,m,img);
    equipment(t);
    if(state!=='play'||t-entered>450)frontPaws(t,m,img);
    puffs(t,m);
    if(state==='play'){
      const status=m.leap<1?'폴짝! 내 자리다.':m.sleeping?'꾸벅꾸벅… 잠깐 눈 좀 붙일게요':m.steam?'볼이 발그레, 김이 몽실몽실!':m.rage?'냥냥냥! 양발 난타 중':m.active?'툭! 냥냥펀치':m.mouse?'마우스도 내가 도와줄게':m.idle==='groom'?'앞발 쓱쓱, 세수하는 중':m.idle==='look'?'저 멀리… 무슨 생각을 할까?':m.idle==='tap'?'키보드… 톡, 톡.':'느긋하게 대기 중';
      if($('#status').textContent!==status)$('#status').textContent=status;
      bubbles=bubbles.filter(b=>t-b.t<300);bubbles.forEach(b=>{let p=(t-b.t)/300;ctx.globalAlpha=(1-p)*.8;round(b.x,465-p*60,Math.max(42,b.k.length*12+20),38,10,'#e2d8bf');ctx.fillStyle='#565d47';ctx.font='17px sans-serif';ctx.textAlign='center';ctx.fillText(b.k,b.x+Math.max(42,b.k.length*12+20)/2,490-p*60);ctx.globalAlpha=1});
    }
  }else{ctx.save();ctx.translate(440,410);ctx.rotate(t/1300);ellipse(0,0,105,105,'#ca976d');ctx.strokeStyle='#e6c39f';ctx.lineWidth=4;for(let i=-70;i<90;i+=20){ctx.beginPath();ctx.ellipse(0,0,Math.abs(i)+10,96,i/90,0,Math.PI*2);ctx.stroke()}ctx.restore()}
  frameTime=t;requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
