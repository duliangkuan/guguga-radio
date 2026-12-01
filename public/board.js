const $=s=>document.querySelector(s);
const catalog=[...memes,...cats], first=['penguin','doubao','nailong','wahaha','usagi','laugh','hai','cat-31','sound-27','sound-26','cat-04','usagi2','duo'];
const all=[...first.map(id=>catalog.find(x=>x.id===id)),...catalog.filter(x=>!first.includes(x.id))];
const colors=['#dcc0ff','#ffadc7','#ffe385','#aee59a','#9ee3e6','#ffc199'];
let visible=all,muted=false,ticker=0,frame=0,last=0,particles=[],turn=0;
const playing=new Set(),overlay=$('.fx'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
function idle(){const busy=playing.size||particles.length||ticker||window.mixActive;$('#stop').hidden=!busy;if(!busy)$('#live').textContent='● 等你开麦'}
function render(group){
 visible=group==='全部'?all:all.filter(x=>x.group===group);$('#grid').replaceChildren();
 visible.forEach((x,i)=>{const card=document.createElement('article');card.className='card';card.style.setProperty('--bg',colors[i%colors.length]);
 const b=document.createElement('button');b.className='pad';b.setAttribute('aria-label','播放'+x.name);b.innerHTML='<span class="art"><img loading="lazy" alt="" src="m/'+x.id+'.webp">'+(i<9?'<kbd>'+String(i+1)+'</kbd>':'')+'</span><span class="title">'+x.name+'<i>▶</i></span>';b.onclick=()=>hit(x,b);
 const link=document.createElement('a');link.className='credit';link.href=x.source;link.target='_blank';link.rel='noopener';link.textContent=x.version+' ↗';card.append(b,link);$('#grid').append(card)})
}
for(const group of ['全部','人气魔音','猫猫宇宙','乌萨奇一家']){const b=document.createElement('button');b.textContent=group+' '+(group==='全部'?all.length:all.filter(x=>x.group===group).length);b.setAttribute('aria-pressed',group==='全部');b.onclick=()=>{for(const el of $('#tabs').children)el.setAttribute('aria-pressed',el===b);render(group)};$('#tabs').append(b)}render('全部');
function add(p){while(particles.length>=80)particles.shift().el.remove();particles.push(p);overlay.append(p.el)}
function burst(item,b){
 const box=b?.getBoundingClientRect();const x=box?Math.max(20,Math.min(innerWidth-20,box.left+box.width/2)):innerWidth*.5,y=box?Math.max(20,Math.min(innerHeight-20,box.top+box.height/2)):innerHeight*.5;
 const count=reduce.matches?1:3;for(let j=0;j<count;j++){const el=document.createElement('img'),size=Math.min(innerWidth*.32,100+Math.random()*85);el.className='sprite';el.src='m/'+item.id+'.webp';el.style.width=el.style.height=size+'px';const a=(j/count+Math.random()*.19)*Math.PI*2;
 add({el,id:item.id,born:performance.now(),x:x-size/2,y:y-size/2,vx:Math.cos(a)*(350+Math.random()*400),vy:Math.sin(a)*720-160,size,life:reduce.matches?.6:2.8+Math.random(),type:'sprite',angle:0,spin:(Math.random()-.5)*210})}
 if(!reduce.matches){for(let j=0;j<13;j++){const el=document.createElement('i');el.className='part';el.style.background=colors[j%6];const a=Math.PI*2*j/13;add({el,x,y,vx:Math.cos(a)*430,vy:Math.sin(a)*430-90,type:'particle',life:.6,angle:0,spin:410})}
 const el=document.createElement('b');el.className='pop';el.textContent=item.name;add({el,x:Math.min(innerWidth*.62,x-45),y:y-45,vx:0,vy:-125,angle:-9,spin:0,life:.8,type:'label'})}if(!frame){last=performance.now();frame=requestAnimationFrame(step)}
}
function step(now){const dt=Math.min((now-last)/1000,.045);last=now;particles=particles.filter(p=>{
 p.life-=dt;if(p.life<=0){p.el.remove();return false}if(!reduce.matches){p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;if(p.type==='sprite'){const mx=Math.max(1,innerWidth-p.size),my=Math.max(1,innerHeight-p.size);if(p.x<0||p.x>mx){p.x=Math.min(mx,Math.max(0,p.x));p.vx=(p.x===0?1:-1)*Math.abs(p.vx)}if(p.y<0||p.y>my){p.y=Math.min(my,Math.max(0,p.y));p.vy=(p.y===0?1:-1)*Math.max(320,Math.abs(p.vy)*.93)}p.vy+=320*dt}else if(p.type==='particle')p.vy+=560*dt}
 p.el.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) rotate('+p.angle+'deg)';p.el.style.opacity=Math.min(1,p.life*3);return true});frame=particles.length?requestAnimationFrame(step):0;idle()}
function hit(item,button){
 const sound=new Audio('m/'+item.id+'.mp3');while(playing.size>=5){const old=playing.values().next().value;old.pause();playing.delete(old)}
 window.film?.pad(sound);sound.muted=muted;sound.volume=.57;playing.add(sound);const done=()=>{playing.delete(sound);idle()};sound.onended=done;sound.play().catch(()=>{done();$('#live').textContent='音频暂时无法播放 · '+item.name});
 $('#mainpic').src='m/'+item.id+'.webp';$('#tag').textContent=item.name+'！';$('#live').textContent='● '+item.name+' 正在放送';burst(item,button);idle()
}
function clearShow(){window.endMix?.();clearInterval(ticker);ticker=0;$('#party').textContent='✸　开启满屏轰炸';for(const sound of playing)sound.pause();playing.clear();cancelAnimationFrame(frame);frame=0;particles=[];overlay.replaceChildren();idle()}
function randomHit(){hit(visible[Math.floor(Math.random()*visible.length)])}
$('#random').onclick=randomHit;$('#party').onclick=()=>{if(ticker){clearShow();return}clearShow();turn=0;randomHit();$('#party').textContent='■　停止轰炸';ticker=setInterval(()=>{randomHit();if(++turn>=18){clearInterval(ticker);ticker=0;$('#party').textContent='✸　开启满屏轰炸'}},450)};
$('#stop').onclick=clearShow;$('#mute').onclick=()=>{muted=!muted;window.mixMute?.();for(const a of playing)a.muted=muted;$('#mute').textContent=muted?'已静音':'声音开';$('#mute').setAttribute('aria-pressed',muted)};
$('#full').hidden=!document.fullscreenEnabled;$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#live').textContent='当前窗口限制全屏，可在浏览器打开'}};document.addEventListener('fullscreenchange',()=>$('#full').textContent=document.fullscreenElement?'退出全屏':'全屏');
addEventListener('keydown',e=>{if(e.key==='Escape'){clearShow();return}if(e.target.matches('input,textarea,select'))return;if(!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&/^[1-9]$/.test(e.key))$('#grid').children[Number(e.key)-1]?.querySelector('button').click()});document.addEventListener('visibilitychange',()=>{if(document.hidden)clearShow()});
