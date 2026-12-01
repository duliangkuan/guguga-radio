const film=(()=>{
 const button=$('#exportFilm'),state=$('#filmState'),images=new Map();
 let current=null,saved=null,serial=0;
 const types=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
 function imageFor(id,file){if(!images.has(id)){const im=new Image();im.src=file(strips[id]?id+'-strip':id,'webp');images.set(id,im)}return images.get(id)}
 function drawImage(g,id,x,y,w,h,ms,file){const im=imageFor(id,file);if(!im.complete||!im.naturalWidth)return;
 const info=strips[id],sw=info?info[0]:im.naturalWidth,sh=info?info[1]:im.naturalHeight,scale=Math.min(w/sw,h/sh);let frame=0;
 if(info){const ends=info[2],t=Math.max(0,ms)%ends[ends.length-1];frame=ends.findIndex(end=>end>t)}
 g.drawImage(im,sw*Math.max(0,frame),0,sw,sh,x+(w-sw*scale)/2,y+(h-sh*scale)/2,sw*scale,sh*scale)}
 function paint(s){const g=s.g,w=s.canvas.width,h=s.canvas.height,now=performance.now(),ms=now-s.born,unit=Math.min(w,h),cx=w/2,cy=h/2;
 g.fillStyle='#241b32';g.fillRect(0,0,w,h);g.fillStyle='#46364f';for(let y=0;y<h;y+=26)for(let x=0;x<w;x+=26)g.fillRect(x,y,2,2);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#584766';g.font='1000 '+unit*.12+'px sans-serif';g.fillText(s.title,cx,cy);g.font='bold '+unit*.033+'px sans-serif';g.fillStyle='#dcc2f5';g.fillText('咕咕嘎嘎  /  怪叫放送站',cx,h*.065);
 const sx=w/innerWidth,sy=h/innerHeight,ss=Math.min(sx,sy);
 for(const p of particles){g.save();g.globalAlpha=Math.max(0,Math.min(1,p.life*3));g.translate((p.x+(p.size||0)/2)*sx,(p.y+(p.size||0)/2)*sy);g.rotate(p.angle*Math.PI/180);if(p.type==='sprite'){const n=p.size*ss;drawImage(g,p.id,-n/2,-n/2,n,n,now-p.born,s.file)}else if(p.type==='label'){g.textAlign='left';g.fillStyle='#dcff46';g.font='900 '+unit*.067+'px sans-serif';g.strokeStyle='#211526';g.lineWidth=3;g.strokeText(p.el.textContent,0,0);g.fillText(p.el.textContent,0,0)}else{g.fillStyle=p.el.style.background;g.fillRect(0,0,9*ss,15*ss)}g.restore()}
 const sticker=document.querySelector('.momentSticker');if(sticker){const [label,id,type,left,right]=s.phrases[Number(sticker.dataset.phrase)];const bw=unit*.44,bh=bw*.79;
 g.save();g.translate(cx,h*.32);g.rotate(-.095);g.fillStyle='#f0b6d6';g.fillRect(-bw/2,-bh/2,bw,bh);g.strokeStyle='#150f1e';g.lineWidth=5;g.strokeRect(-bw/2,-bh/2,bw,bh);
 if(type==='nine'){for(let i=0;i<9;i++)drawImage(g,id,-bw*.44+(i%3)*bw*.3,-bh*.47+Math.floor(i/3)*bh*.25,bw*.28,bh*.25,ms,s.file)}else{drawImage(g,id,-bw*.28,-bh*.46,bw*.56,bh*.75,ms,s.file);g.font=unit*.067+'px sans-serif';g.fillText(left,-bw*.36,0);g.fillText(right,bw*.36,0)}
 g.fillStyle='#fff1ac';g.fillRect(-bw*.44,bh*.23,bw*.88,bh*.24);g.fillStyle='#211628';g.font='900 '+bh*.19+'px sans-serif';g.fillText(label,0,bh*.35);g.restore()}
 }
 function save(){if(!saved)return;const a=document.createElement('a');a.href=saved.url;a.download=saved.name;document.body.append(a);a.click();a.remove()}
 button.onclick=()=>{if(current){current.queued=true;state.textContent='本场结束后自动下载';return}save()};
 function cleanup(s){cancelAnimationFrame(s.raf);clearTimeout(s.timer);for(const t of s.stream?.getTracks()||[])t.stop();try{s.master?.disconnect(s.dest)}catch{}s.dest?.disconnect()}
 function start(ctx,master,title,phrases,file){stop();const order=++serial;let s;
 try{if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw Error();const type=types.find(t=>MediaRecorder.isTypeSupported(t));if(!type)throw Error();
 const canvas=document.createElement('canvas');const scale=Math.min(1.6,1024/Math.max(innerWidth,innerHeight));canvas.width=Math.max(2,2*Math.round(innerWidth*scale/2));canvas.height=Math.max(2,2*Math.round(innerHeight*scale/2));
 s={canvas,g:canvas.getContext('2d',{alpha:false}),ctx,master,title,phrases,file,born:performance.now(),chunks:[]};for(const x of catalog)imageFor(x.id,file);
 paint(s);s.stream=canvas.captureStream(24);if(ctx){s.dest=ctx.createMediaStreamDestination();master.connect(s.dest);s.stream.addTrack(s.dest.stream.getAudioTracks()[0])}
 const rec=new MediaRecorder(s.stream,{mimeType:type,videoBitsPerSecond:2200000});s.rec=rec;
 rec.ondataavailable=e=>{if(e.data.size)s.chunks.push(e.data)};
 rec.onstop=()=>{cleanup(s);if(order!==serial||s.failed)return;current=null;const blob=new Blob(s.chunks,{type:rec.mimeType});if(!blob.size){state.textContent='未生成视频，请重新开一场';button.disabled=!saved;return}
 if(saved)URL.revokeObjectURL(saved.url);const ext=rec.mimeType.includes('mp4')?'mp4':'webm';saved={url:URL.createObjectURL(blob),name:'发癫时刻-'+title+'-'+Date.now()+'.'+ext};button.disabled=false;button.textContent='↓ 导出最近录制';state.textContent='视频已就绪 · '+ext.toUpperCase();if(s.queued)save()};
 rec.onerror=()=>{s.failed=true;cleanup(s);if(order===serial){current=null;state.textContent='录制失败，请重新开一场';button.disabled=!saved}};
 rec.start(1000);current=s;button.textContent='↓ 导出本场视频';button.disabled=false;state.textContent='正在保存本场画面与混音';let last=0;const loop=now=>{if(now-last>=38){paint(s);last=now}s.raf=requestAnimationFrame(loop)};s.raf=requestAnimationFrame(loop);
 }catch{if(s)cleanup(s);current=null;button.disabled=!saved;state.textContent='当前浏览器无法录制，请用新版 Edge、Chrome 或 Safari'}}
 function stop(){const s=current;if(!s||s.rec.state==='inactive')return;cancelAnimationFrame(s.raf);clearTimeout(s.timer);s.rec.stop()}
 function pad(sound){const s=current;if(!s?.ctx||s.rec.state!=='recording')return;const node=s.ctx.createMediaElementSource(sound);node.connect(s.ctx.destination);node.connect(s.dest);sound.addEventListener('ended',()=>node.disconnect(),{once:true})}
 return {start,stop,pad,silentEnd(){if(current)current.timer=setTimeout(stop,1500)}}
})();
