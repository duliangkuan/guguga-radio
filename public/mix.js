(()=>{
const styles=[
 {name:'猫猫接龙',tip:'两组猫声轮流接话，上一句的尾音会叠进下一句。',beat:.72,wet:.19,pool:cats.map(x=>x.id)},
 {name:'九重鬼畜',tip:'短切、变调、三连击。每四拍换一组怪声。',beat:.29,wet:.15,pool:['wahaha','penguin','doubao','hai','laugh','nailong','cat-27','cat-07']},
 {name:'山谷对轰',tip:'两路怪叫左右应答，长混响把尾音拖进山谷。',beat:1.05,wet:.76,pool:['usagi','usagi2','duo','nailong','wahaha','cat-31','sound-19']},
 {name:'全员大乱炖',tip:'从全台抽声，猫叫垫底，角色抢拍，左右随机乱入。',beat:.52,wet:.46,pool:all.map(x=>x.id)}
];
const phrases=[
 ['梅开九度','sound-27','nine','',''],['隔山打牛','cat-27','punch','⛰️','🐂'],
 ['反复横跳','cat-15','hop','↔','↔'],['大鹏展翅','penguin','wings','🪽','🪽'],
 ['乾坤大挪移','cat-04','spin','🌀','🌀'],['脑瓜子嗡嗡','cat-31','buzz','⚡','🐝'],
 ['一键起飞','usagi2','fly','🚀','☁️'],['左脚踩右脚','cat-07','step','🦶','💥']
];
let style=0,ctx,session=null,stampTimer,stamp,previous=-1;
const cache=new Map(),pick=a=>a[Math.floor(Math.random()*a.length)],fmt=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
function file(id,ext){return 'm/'+id+'.'+ext}
function sticker(el,idx){const [label,id,type,left,right]=phrases[idx];el.dataset.type=type;el.setAttribute('aria-label',label+'表情包');const stack=document.createElement('div');stack.className='stack';
 function symbol(s){if(!s)return;const em=document.createElement('em');em.textContent=s;stack.append(em)}
 symbol(left);for(let n=0;n<(type==='nine'?9:1);n++){const im=new Image();im.src=file(id,'webp');im.alt='';stack.append(im)}symbol(right);const text=document.createElement('strong');text.textContent=label;el.replaceChildren(stack,text)}
function dropSticker(){clearTimeout(stampTimer);stamp?.remove();stamp=null}
function announce(idx){dropSticker();sticker($('#previewSticker'),idx);stamp=document.createElement('div');stamp.className='sticker momentSticker active';stamp.setAttribute('aria-hidden','true');sticker(stamp,idx);stamp.dataset.phrase=idx;document.body.append(stamp);stampTimer=setTimeout(dropSticker,1650)}
function nextPhrase(){previous=(previous+1+Math.floor(Math.random()*(phrases.length-1)))%phrases.length;return previous}
function seconds(){const n=Number($('#seconds').value);return Math.max(0,Math.min(300,Math.round(n)||0))}
function sync(n){$('#duration').value=n;$('#seconds').value=n;$('#clock').value=fmt(n)}
$('#duration').oninput=e=>sync(+e.target.value);$('#seconds').oninput=()=>{const n=seconds();$('#duration').value=n;$('#clock').value=fmt(n)};$('#seconds').onchange=()=>sync(seconds());
styles.forEach((v,i)=>{const b=document.createElement('button');b.textContent=v.name;b.setAttribute('aria-pressed',i===0);b.onclick=()=>{style=i;[...$('#modes').children].forEach((el,k)=>el.setAttribute('aria-pressed',k===i));$('#mixTip').textContent=v.tip};$('#modes').append(b)});
$('#mixTip').textContent=styles[0].tip;sticker($('#previewSticker'),0);
const recordMoment=$('#recordMoment');
recordMoment.checked=false;
function enable(active){recordMoment.disabled=active;if(!active)recordMoment.checked=false;window.mixActive=active;for(const el of document.querySelectorAll('#modes button,.timing input'))el.disabled=active;$('#generate').textContent=active?'■　结束本场':'♫　生成发癫时刻';idle()}
function finish(message){const s=session;session=null;film.stop();dropSticker();if(s){clearInterval(s.timer);s.gate?.disconnect();for(const src of s.sources){try{src.stop()}catch{}}for(const node of s.nodes)node.disconnect();enable(false);$('#clock').value=message||fmt(seconds())}}
window.endMix=()=>finish();window.mixMute=()=>{if(session?.volume)session.volume.gain.setTargetAtTime(muted?0:.68,ctx.currentTime,.008)};
async function buffer(id){if(!cache.has(id)){cache.set(id,(async()=>{const r=await fetch(file(id,'mp3'));if(!r.ok)throw Error('音频加载失败');return ctx.decodeAudioData(await r.arrayBuffer())})().catch(e=>{cache.delete(id);throw e}))}return cache.get(id)}
function chain(s){
 const mix=ctx.createGain(),verb=ctx.createConvolver(),wet=ctx.createGain(),comp=ctx.createDynamicsCompressor(),gate=ctx.createGain(),volume=ctx.createGain();
 const len=style===2?2.2:.7+s.config.wet, impulse=ctx.createBuffer(2,Math.ceil(ctx.sampleRate*len),ctx.sampleRate);
 for(let c=0;c<2;c++){const a=impulse.getChannelData(c);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,2.8)}
 verb.buffer=impulse;wet.gain.value=s.config.wet;mix.connect(comp);mix.connect(verb).connect(wet).connect(comp);comp.connect(gate).connect(volume).connect(ctx.destination);volume.gain.value=muted?0:.68;
 Object.assign(s,{mix,volume,gate,nodes:[mix,verb,wet,comp,gate,volume]})
}
function note(s,id,t,len,rate,pan,level,loop=false){if(t>=s.end)return;const buf=s.bank.get(id),src=ctx.createBufferSource(),pos=ctx.createStereoPanner(),g=ctx.createGain();src.buffer=buf;src.loop=loop;src.playbackRate.value=rate;pos.pan.value=pan;const end=Math.min(s.end,t+len,loop?Infinity:t+buf.duration/rate);if(end<=t)return;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+Math.min(.018,(end-t)/3));g.gain.setValueAtTime(level,Math.max(t+(end-t)/3,end-.04));g.gain.linearRampToValueAtTime(0,end);
 src.connect(pos).connect(g).connect(s.mix);s.sources.add(src);src.onended=()=>{s.sources.delete(src);src.disconnect();pos.disconnect();g.disconnect()};src.start(t);src.stop(end)}
function beat(s){const {beat:b}=s.config,n=s.n++,t=s.next;const side=n%2?-.76:.76;const id=pick(s.ids);
 if(n%4===0)note(s,pick(s.ids),t,b*4+.03,style===2?.79:1,-side,.26,true);
 if(style===1){for(let k=0;k<(n%4===3?3:1);k++)note(s,id,t+k*b/3,n%4===3?b/3:b*.9,1+(n%3)*.19,side,.66)}
 else{note(s,id,t,b*(style===2?2.3:1.65),.9+Math.random()*.3,side,.6);if(style===3&&n%2===0)note(s,pick(s.ids),t+b/2,b*1.2,1.32,-side,.44)}
 if(n%s.phraseEvery===0){const idx=nextPhrase();note(s,'phrase-'+idx,t,2,1,0,.94);s.visuals.push({t,idx})}
 if(n%Math.max(1,Math.round(1/b))===0)s.visuals.push({t,id});s.next+=b}
function tick(s){if(s!==session)return;const now=ctx.currentTime;if(now>=s.end){finish('放送完毕 · '+fmt(s.duration));return}
 while(s.next<now+.19&&s.next<s.end)beat(s);
 while(s.visuals.length&&s.visuals[0].t<=now){const v=s.visuals.shift();if(v.idx!==undefined)announce(v.idx);else{const x=catalog.find(x=>x.id===v.id);$('#mainpic').src=file(x.id,'webp');$('#tag').textContent=x.name;burst(x)}}$('#clock').value='剩余 '+fmt(Math.min(s.duration,Math.ceil(s.end-now)))}
async function start(){if(session){clearShow();return}const recording=recordMoment.checked;clearShow();const duration=seconds();sync(duration);
 if(!duration){recordMoment.checked=false;if(recording)film.start(null,null,styles[style].name,phrases,file);announce(nextPhrase());if(recording)film.silentEnd();$('#clock').value='0:00 · 无声表情包';return}
 const config=styles[style],ids=[...config.pool];for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 const s={config,duration,ids:ids.slice(0,9),sources:new Set(),nodes:[],n:0,visuals:[],phraseEvery:Math.max(2,Math.round(4.2/config.beat))};session=s;enable(true);$('#clock').value='调音中…';
 try{ctx??=new AudioContext();await ctx.resume();const keys=[...s.ids,...phrases.map((_,i)=>'phrase-'+i)];const bufs=await Promise.all(keys.map(buffer));if(session!==s)return;
 s.bank=new Map(keys.map((key,i)=>[key,bufs[i]]));chain(s);if(recording)film.start(ctx,s.gate,s.config.name,phrases,file);s.next=ctx.currentTime+.06;s.end=s.next+duration;s.gate.gain.setValueAtTime(1,s.end-.025);s.gate.gain.linearRampToValueAtTime(0,s.end);
 tick(s);s.timer=setInterval(()=>tick(s),50)
 }catch{if(session===s)finish('音频加载失败，点按重试')}}
$('#generate').onclick=start;
})();

