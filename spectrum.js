/* DCS Spectrum & Spectrogram Lab v2.3 — local, windowed radix-2 FFT/STFT. */
'use strict';
(() => {
 const q=id=>document.getElementById(id);
 const canvas=q('sp-spectrogram');if(!canvas)return;
 const SR=48000,TAU=2*Math.PI,red='#b7192b',blue='#00758d',floor0=-85;
 const W=960,H=370, L=67,R=873,U=17,B=326,PW=R-L,PH=B-U;
 const WL=67,WR=873,SL=67,SRX=873;
 const defaults={source:'close',channel:'mix',length:4,start:0,N:1024,window:'hann',pad:1,overlap:75,scale:'linear',fmax:'5000',floor:floor0,cursor:.5,probe:.2};
 let st={...defaults},file=null,fileToken=0,excerpt=null,plan=null,job=0,heat=null,image=null,columns=0,frameCount=0,bank=null,pending=false,ticket=0,anim=null,lastSlice=0;
 let activeSlice=null,waveBase='',wavePeak=1,waveDirty=true;const cache=new Map();
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const hz=v=>v>=1000?(v/1000).toFixed(3).replace(/\.?0+$/,'')+' kHz':v.toFixed(v<100?2:1).replace(/\.?0+$/,'')+' Hz';
 const db=v=>v>1e-12?20*Math.log10(v):-240;
 const dbfmt=v=>v<=-240?'−∞ dB':v.toFixed(2)+' dB';
 const timefmt=t=>t.toFixed(3)+' s';
 const safeText=(s)=>String(s);
 const fmtNum=v=>Number.isFinite(v)?v.toFixed(2):'—';
 function signal(kind){
  if(cache.has(kind))return cache.get(kind);
  const d=new Float32Array(SR*6);let seed=0x12ad341d;
  const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1;};
  for(let i=0;i<d.length;i++){
   const t=i/SR;let x=0;
   if(kind==='close')x=.4*Math.sin(TAU*1000*t)+.4*Math.sin(TAU*1060*t);
   else if(kind==='chirp')x=.65*Math.sin(TAU*(100*t+.5*(7900/6)*t*t));
   else if(kind==='harmonic'){for(let k=1;k<=12;k++)x+=.25*Math.sin(TAU*220*k*t)/k;}
   else if(kind==='impulses'){const p=t%1;x=p<.003?.85*Math.exp(-p*1200):0;}
   else if(kind==='noise'){const p=t%1.5;const env=p<.25?Math.sin(Math.PI*p/.25)**2:0;x=.8*env*rnd();}
   else x=.75*Math.sin(TAU*1000*t);
   d[i]=x;
  }
  cache.set(kind,d);return d;
 }
 const totalLength=()=>st.source==='file'&&file?file.buffer.length:SR*6;
 const extent=()=>Math.min(Math.round(st.length*SR),totalLength());
 const offset=()=>Math.round(st.start*Math.max(0,totalLength()-extent()));
 const cursorSample=()=>clamp(Math.round(st.cursor*Math.max(0,excerpt.length-1)),0,excerpt.length-1);
 const absoluteTime=sample=>(offset()+sample)/SR;
 const maxFreq=()=>Math.min(SR/2,st.fmax==='all'?SR/2:+st.fmax);
 const minFreq=()=>st.scale==='log'?20:0;
 const fNorm=f=>st.scale==='log'? Math.log(clamp(f,20,maxFreq())/20)/Math.log(maxFreq()/20):clamp(f,0,maxFreq())/maxFreq();
 const normF=u=>st.scale==='log'?20*Math.pow(maxFreq()/20,clamp(u,0,1)):maxFreq()*clamp(u,0,1);
 const hop=()=>Math.max(1,Math.round(st.N*(1-st.overlap/100)));
 function windowVal(type,n,N){
  const c=TAU*n/N;
  if(type==='hann')return .5-.5*Math.cos(c);
  if(type==='hamming')return .54-.46*Math.cos(c);
  if(type==='blackman')return .42-.5*Math.cos(c)+.08*Math.cos(2*c);
  return 1;
 }
 function makePlan(N,M,kind){
  const rev=new Uint32Array(M),c=new Float64Array(M/2),s=new Float64Array(M/2),win=new Float64Array(N);
  for(let i=1,j=0;i<M;i++){let bit=M>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;rev[i]=j;}
  for(let i=0;i<M/2;i++){c[i]=Math.cos(TAU*i/M);s[i]=-Math.sin(TAU*i/M);}
  let coherent=0;for(let i=0;i<N;i++){win[i]=windowVal(kind,i,N);coherent+=win[i];}
  return {N,M,rev,c,s,win,coherent,re:new Float64Array(M),im:new Float64Array(M),mag:new Float32Array(M/2+1)};
 }
 function fftAt(p,data,centre){
  const {N,M,rev,c,s,win,coherent,re,im,mag}=p;
  re.fill(0);im.fill(0);const begin=centre-(N>>1);
  for(let n=0;n<N;n++){const j=begin+n;if(j>=0&&j<data.length)re[rev[n]]=data[j]*win[n];}
  for(let len=2;len<=M;len<<=1){const half=len>>1,stride=M/len;
   for(let i=0;i<M;i+=len)for(let j=0;j<half;j++){
    const k=j*stride,a=i+j,b=a+half,tr=c[k]*re[b]-s[k]*im[b],ti=s[k]*re[b]+c[k]*im[b];
    re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti;
   }
  }
  for(let k=0;k<=M/2;k++)mag[k]=Math.hypot(re[k],im[k])/coherent*(k===0||k===M/2?1:2);
  return mag;
 }
 function makeExcerpt(){
  const n=extent(),start=offset(),data=new Float32Array(n);
  if(st.source==='file'&&file){
   const buffer=file.buffer;
   if(st.channel==='mix'){
    for(let c=0;c<buffer.numberOfChannels;c++){const ch=buffer.getChannelData(c);for(let i=0;i<n;i++)data[i]+=ch[start+i]/buffer.numberOfChannels;}
   }else{const ch=buffer.getChannelData(clamp(+st.channel,0,buffer.numberOfChannels-1));data.set(ch.subarray(start,start+n));}
  }else{data.set(signal(st.source).subarray(start,start+n));}
  excerpt=data;
  let pk=0;for(const x of excerpt)pk=Math.max(pk,Math.abs(x));wavePeak=Math.max(1,pk);
 }
 function status(msg,error=false){q('sp-status').textContent=msg;q('sp-status').dataset.error=String(error);}
 function controls(){
  for(const [k,v] of Object.entries({source:st.source,channel:st.channel,length:st.length,start:Math.round(st.start*1000),n:st.N,window:st.window,padding:st.pad,overlap:st.overlap,scale:st.scale,fmax:st.fmax,floor:st.floor,cursor:Math.round(st.cursor*1000),probe:Math.round(st.probe*1000)}))q('sp-'+k).value=String(v);
  q('sp-start').disabled=totalLength()<=extent();q('sp-channel').disabled=st.source!=='file'||!file||file.buffer.numberOfChannels===1;
  q('sp-start-out').textContent=timefmt(offset()/SR);q('sp-floor-out').textContent=st.floor+' dB';
  q('sp-duration').textContent=(1000*st.N/SR).toFixed(2)+' ms';
  q('sp-bin').textContent=(SR/st.N).toFixed(2)+' Hz';q('sp-fftbin').textContent=(SR/(st.N*st.pad)).toFixed(2)+' Hz';q('sp-hop').textContent=(1000*hop()/SR).toFixed(2)+' ms';
  q('sp-cursor-out').textContent=timefmt(absoluteTime(cursorSample()));
 }
 function setChannels(){
  let html='<option value="mix">Mono mix</option>';
  if(st.source==='file'&&file){for(let c=0;c<file.buffer.numberOfChannels;c++)html+='<option value="'+c+'">Channel '+(c+1)+'</option>';}
  q('sp-channel').innerHTML=html;
  q('sp-source').querySelector('option[value=file]').disabled=!file;
  q('sp-file-info').textContent=st.source==='file'&&file?file.name+' · decoded at 48 kHz · '+(file.buffer.length/SR).toFixed(2)+' s · '+file.buffer.numberOfChannels+' channel(s).':'Synthetic test signal · 48 kHz · 6 s · mono.';
 }
 const line=(x1,y1,x2,y2,c='#dedede',w=1,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 const label=(x,y,v,a='middle')=>`<text x="${x}" y="${y}" font-size="12" text-anchor="${a}" fill="#555">${v}</text>`;
 function freqTicks(){
  const F=maxFreq(),a=[];
  if(st.scale==='linear'){for(let k=0;k<=5;k++)a.push(k*F/5);}
  else for(const f of [20,50,100,200,500,1000,2000,5000,10000,20000])if(f<=F)a.push(f);
  return a;
 }
 function timeTicks(x0,x1,B){
  let s='';for(let i=0;i<=5;i++){const t=extent()*i/5,x=x0+(x1-x0)*i/5;s+=line(x,12,x,B)+label(x,B+17,absoluteTime(t).toFixed(2));}return s;
 }
 function buildWave(){
  const b=125,mid=68,y=v=>mid-53*v/wavePeak,dx=WR-WL,d=excerpt;let base=timeTicks(WL,WR,b)+line(WL,mid,WR,mid,'#999')+line(WL,b,WR,b,'#777');
  for(const a of [-1,0,1])base+=label(WL-7,y(a*wavePeak)+4,(a*wavePeak).toFixed(1),'end');
  const pts=806;
  for(let p=0;p<pts;p++){
   const start=Math.floor(p*d.length/pts),end=Math.max(start+1,Math.floor((p+1)*d.length/pts));
   let lo=Infinity,hi=-Infinity;for(let i=start;i<Math.min(d.length,end);i++){lo=Math.min(lo,d[i]);hi=Math.max(hi,d[i]);}
   if(Number.isFinite(lo))base+=line(WL+p*dx/pts,y(lo),WL+p*dx/pts,y(hi),'#6c7478',1);
  }
  waveBase=base+label((WL+WR)/2,153,'Time (s)');waveDirty=true;
 }
 function drawWave(){
  const n=excerpt.length,cur=cursorSample(),x=p=>WL+(WR-WL)*p/Math.max(1,n-1),x1=x(clamp(cur-(st.N>>1),0,n-1)),x2=x(clamp(cur+(st.N>>1),0,n-1));
  const overlay=`<rect x="${x1}" y="12" width="${Math.max(1,x2-x1)}" height="113" fill="${red}" opacity=".13"/>`+line(x(cur),12,x(cur),125,red,2);
  const el=q('sp-wave');if(waveDirty||!el.querySelector('#sp-wave-overlay')){el.innerHTML=waveBase+'<g id="sp-wave-overlay">'+overlay+'</g>';waveDirty=false;}else el.querySelector('#sp-wave-overlay').innerHTML=overlay;
  q('sp-wave').setAttribute('aria-label','Waveform; analysis cursor at '+timefmt(absoluteTime(cur)));
 }
 function drawSlice(){
  const mag=fftAt(plan,excerpt,cursorSample()),step=SR/plan.M;
  activeSlice=new Float32Array(mag);
  const top=0,bot=st.floor,U0=16,B0=200,x=f=>SL+(SRX-SL)*fNorm(f),y=v=>B0-(B0-U0)*(clamp(v,bot,top)-bot)/(top-bot);
  let svg='';for(let i=0;i<=4;i++){const v=bot+(top-bot)*i/4;svg+=line(SL,y(v),SRX,y(v),v===0?'#999':'#ddd')+label(SL-7,y(v)+4,Math.round(v),'end');}
  for(const f of freqTicks()){svg+=line(x(f),U0,x(f),B0)+label(x(f),B0+17,f>=1000?(f/1000).toFixed(f%1000===0?0:1)+'k':Math.round(f));}
  svg+=line(SL,U0,SL,B0,'#777')+line(SL,B0,SRX,B0,'#777')+label((SL+SRX)/2,237,'Frequency (Hz)')+'<text x="14" y="108" transform="rotate(-90 14 108)" text-anchor="middle" font-size="12" fill="#555">Amplitude (dBFS)</text>';
  let path='',prevX=-1,hi=-Infinity,xx=0;
  const finish=()=>{if(prevX>=0){path+=(path?'L':'M')+xx.toFixed(2)+' '+y(hi).toFixed(2)+' ';}};
  for(let k=Math.ceil(minFreq()/step);k<=Math.min(mag.length-1,Math.floor(maxFreq()/step));k++){
   const f=k*step,px=Math.floor(x(f));if(px!==prevX){finish();prevX=px;xx=x(f);hi=db(mag[k]);}else hi=Math.max(hi,db(mag[k]));
  }finish();
  if(path)svg+=`<path d="${path}" fill="none" stroke="${red}" stroke-width="1.7" stroke-linejoin="round"/>`;
  const f=normF(st.probe),k=clamp(Math.round(f/step),0,mag.length-1);
  svg+=line(x(f),U0,x(f),B0,blue,1.4,'4 3');
  if(k*step>=minFreq()&&k*step<=maxFreq())svg+=`<circle cx="${x(k*step)}" cy="${y(db(mag[k]))}" r="4" fill="${blue}" stroke="white"/>`;
  q('sp-spectrum').innerHTML=svg;
  let pk=0,idx=0;for(let j=1;j<mag.length;j++)if(mag[j]>pk){pk=mag[j];idx=j;}
  q('sp-peak').textContent=pk>1e-12?hz(idx*step):'—';q('sp-peak-db').textContent=dbfmt(db(pk));
  q('sp-probe-out').textContent=hz(f);q('sp-probe-bin').textContent=hz(k*step);q('sp-probe-db').textContent=dbfmt(db(mag[k]));
  q('sp-spectrum').setAttribute('aria-label','Spectrum at '+timefmt(absoluteTime(cursorSample()))+'; strongest non-DC bin '+q('sp-peak').textContent);
 }
 const cctx=canvas.getContext('2d',{alpha:false});
 const off=document.createElement('canvas');off.width=PW;off.height=PH;
 const offctx=off.getContext('2d',{alpha:false});
 const palette=[[0,15,17,22],[.21,40,29,44],[.43,100,34,59],[.65,183,25,43],[.84,231,105,49],[1,255,242,198]];
 function color(v){
  const u=clamp((v-st.floor)/(0-st.floor),0,1);let i=1;while(i<palette.length-1&&u>palette[i][0])i++;
  const [a,r1,g1,b1]=palette[i-1],[b,r2,g2,b2]=palette[i],t=(u-a)/(b-a);
  return[Math.round(r1+(r2-r1)*t),Math.round(g1+(g2-g1)*t),Math.round(b1+(b2-b1)*t)];
 }
 function colorize(){
  if(!heat||!offctx)return;
  image=offctx.createImageData(PW,PH);
  for(let xx=0;xx<PW;xx++){
   const col=columns===frameCount?clamp(Math.round(xx/(PW-1)*Math.max(0,excerpt.length-1)/hop()),0,columns-1):clamp(Math.floor(xx*columns/PW),0,columns-1);
   for(let yy=0;yy<PH;yy++){const colr=color(heat[col*PH+yy]),i=4*(yy*PW+xx);image.data[i]=colr[0];image.data[i+1]=colr[1];image.data[i+2]=colr[2];image.data[i+3]=255;}
  }offctx.putImageData(image,0,0);
 }
 function drawHeat(){
  if(!cctx)return;
  const c=cctx;c.fillStyle='#fff';c.fillRect(0,0,W,H);
  c.fillStyle='#0f1116';c.fillRect(L,U,PW,PH);if(image)c.drawImage(off,L,U);
  c.font='12px Arial, sans-serif';c.fillStyle='#555';c.textAlign='right';c.strokeStyle='rgba(150,150,150,.45)';c.lineWidth=1;
  for(const f of freqTicks()){const y=B-PH*fNorm(f);c.beginPath();c.moveTo(L,y);c.lineTo(R,y);c.stroke();c.fillText(f>=1000?(f/1000).toFixed(f%1000===0?0:1)+'k':String(Math.round(f)),L-8,y+4);}
  c.textAlign='center';for(let i=0;i<=5;i++){const x=L+PW*i/5;c.fillText(absoluteTime(extent()*i/5).toFixed(2),x,B+17);}
  c.fillText('Time (s)',(L+R)/2,H-8);c.save();c.translate(14,(B+U)/2);c.rotate(-Math.PI/2);c.fillText('Frequency (Hz)',0,0);c.restore();
  for(let yy=0;yy<PH;yy++){const cc=color(st.floor+(1-yy/PH)*(0-st.floor));c.fillStyle='rgb('+cc.join(',')+')';c.fillRect(R+14,U+yy,14,1);}
  c.textAlign='left';c.fillStyle='#555';for(let i=0;i<=4;i++){const v=st.floor*i/4;c.fillText(Math.round(v),R+33,U+PH*i/4+4);}
  c.textAlign='center';c.fillText('dB',R+21,B+17);
  const x=L+PW*st.cursor;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(x,U);c.lineTo(x,B);c.stroke();c.strokeStyle=red;c.lineWidth=1;c.stroke();
 }
 function buildSTFT(){
  const id=++job,local=makePlan(st.N,st.N*st.pad,st.window),d=excerpt,step=SR/local.M,h=hop(),count=Math.floor((d.length-1)/h)+1;
  frameCount=count;columns=Math.min(PW,count);heat=new Float32Array(columns*PH);heat.fill(-240);image=null;drawHeat();
  const rowBounds=Array.from({length:PH},(_,row)=>{
   const u1=1-row/PH,u0=1-(row+1)/PH;
   const a=normF(u0),b=normF(u1),mid=normF((u0+u1)/2);
   let k0=Math.ceil(a/step),k1=Math.floor(b/step);
   if(k0>k1)k0=k1=Math.round(mid/step);
   return[clamp(k0,0,local.M/2),clamp(k1,0,local.M/2)];
  });
  q('sp-progress').value=0;q('sp-analysis-status').textContent='Computing '+count.toLocaleString('en-US')+' STFT frames…';
  let frame=0;
  function batch(){
   if(id!==job)return;
   const stopAt=performance.now()+16;
   do{
    const m=fftAt(local,d,frame*h),col=columns===count?frame:clamp(Math.floor(frame*h/Math.max(1,d.length-1)*columns),0,columns-1),start=col*PH;
    for(let r=0;r<PH;r++){let peak=0;const [a,b]=rowBounds[r];for(let k=a;k<=b;k++)peak=Math.max(peak,m[k]);heat[start+r]=Math.max(heat[start+r],db(peak));}
    frame++;
   }while(frame<count&&performance.now()<stopAt);
   q('sp-progress').value=frame/count;
   if(frame<count){setTimeout(batch,0);return;}
   colorize();drawHeat();q('sp-analysis-status').textContent=count.toLocaleString('en-US')+' frames · '+columns.toLocaleString('en-US')+' displayed time columns'+(count>columns?' · max pooled':'')+'.';
   canvas.setAttribute('aria-label','Spectrogram; '+count+' STFT frames; '+st.scale+' frequency axis.');
  }
  setTimeout(batch,0);
 }
 function renderSlice(){controls();drawWave();drawSlice();drawHeat();}
 function update(makeData=false,redo=true){
  if(makeData){makeExcerpt();buildWave();}
  if(redo){plan=makePlan(st.N,st.N*st.pad,st.window);}
  renderSlice();if(redo)buildSTFT();
 }
 function buttons(){
  q('sp-play').textContent=pending?'Cancel':bank?'Pause':'Play from cursor';q('sp-play').setAttribute('aria-pressed',String(!!bank));
 }
 function dispose(b){if(!b)return;const t=b.ctx.currentTime;try{b.gain.gain.cancelScheduledValues(t);b.gain.gain.setTargetAtTime(0,t,.008);b.source.stop(t+.045);b.source.onended=()=>{b.source.disconnect();b.gain.disconnect();};}catch(_){try{b.source.disconnect();b.gain.disconnect();}catch(e){}}}
 function stop(reset=false,quiet=false){
  ticket++;pending=false;
  if(bank&&!reset)st.cursor=clamp((bank.at+Math.max(0,bank.ctx.currentTime-bank.started)*SR)/Math.max(1,excerpt.length-1),0,1);
  const old=bank;bank=null;dispose(old);if(anim!==null){cancelAnimationFrame(anim);anim=null;}
  if(reset)st.cursor=0;buttons();if(excerpt)renderSlice();if(!quiet)status(reset?'Stopped.':'Ready — play from cursor.');
 }
 function seek(u){if(bank||pending)stop(false,true);st.cursor=clamp(u,0,1);renderSlice();status('Ready — play from cursor.');}
 function tick(t){
  if(!bank){anim=null;return;}
  if(t-lastSlice>=90){
   lastSlice=t;st.cursor=clamp((bank.at+Math.max(0,bank.ctx.currentTime-bank.started)*SR)/Math.max(1,excerpt.length-1),0,1);renderSlice();
  }
  anim=requestAnimationFrame(tick);
 }
 async function play(){
  if(bank||pending){stop();return;}
  for(const k of ['waveform','additive','sampling','filter'])window.dispatchEvent(new Event('dcs:stop:'+k));
  const id=++ticket;pending=true;buttons();status('Opening audio output…');
  try{
   const ctx=window.dcsGetAudioContext();await ctx.resume();if(id!==ticket)return;
   if(st.cursor>=.999)st.cursor=0;
   const src=ctx.createBufferSource(),buffer=ctx.createBuffer(1,excerpt.length,SR);
   buffer.getChannelData(0).set(excerpt);src.buffer=buffer;
   const gain=ctx.createGain();src.connect(gain);gain.connect(ctx.destination);gain.gain.value=0;
   const at=cursorSample(),t=ctx.currentTime+.015,elapsed=(excerpt.length-at)/SR;
   const b={ctx,source:src,gain,at,started:t};bank=b;pending=false;
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.045/wavePeak,t+Math.min(.025,elapsed/2));
   if(elapsed>.05){gain.gain.setValueAtTime(.045/wavePeak,t+elapsed-.02);gain.gain.linearRampToValueAtTime(0,t+elapsed);}
   src.onended=()=>{try{src.disconnect();gain.disconnect();}catch(_){}if(bank===b){bank=null;st.cursor=1;buttons();renderSlice();status('Playback complete.');if(anim!==null){cancelAnimationFrame(anim);anim=null;}}};
   src.start(t,at/SR);buttons();status('Playing selected channel / mono mix. Output attenuated; start with low monitoring volume.');lastSlice=0;anim=requestAnimationFrame(tick);
  }catch(e){if(id!==ticket)return;stop(false,true);status(e.message||'Cannot play audio in this browser.',true);}
 }
 async function loadFile(f){
  if(!f)return;const id=++fileToken;
  if(f.size>60*1024*1024){status('Choose an audio file up to 60 MB.',true);q('sp-file').value='';return;}
  stop(false,true);status('Decoding audio locally…');
  try{
   const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
   if(!Offline)throw new Error('This browser does not support local Web Audio decoding.');
   const decoder=new Offline(1,1,SR),buffer=await decoder.decodeAudioData(await f.arrayBuffer());
   if(id!==fileToken)return;
   if(!buffer.length)throw new Error('The file contains no audio samples.');
   if(buffer.length/SR>300)throw new Error('The decoded file exceeds five minutes. Export a shorter excerpt.');
   file={name:f.name,buffer};st.source='file';st.channel='mix';st.start=0;st.cursor=.5;setChannels();update(true);status('Imported locally. Select an excerpt and press Play from cursor.');
  }catch(e){if(id!==fileToken)return;status('Could not import the file: '+(e.message||'unsupported format'),true);}
  finally{if(id===fileToken)q('sp-file').value='';}
 }
 function sourceChange(){
  ++fileToken;stop(false,true);st.channel='mix';st.start=0;st.cursor=.5;setChannels();update(true);status('Ready — play from cursor.');
 }
 q('sp-file').addEventListener('change',e=>loadFile(e.target.files?.[0]));
 q('sp-source').addEventListener('change',e=>{if(e.target.value==='file'&&!file)return;st.source=e.target.value;sourceChange();});
 for(const [id,key,parse] of [['channel','channel',String],['length','length',Number]])q('sp-'+id).addEventListener('change',e=>{const value=parse(e.target.value);stop(false,true);st[key]=value;st.cursor=.5;update(true);status('Ready — play from cursor.');});
 q('sp-start').addEventListener('change',e=>{const value=+e.target.value/1000;stop(false,true);st.start=value;update(true);status('Ready — play from cursor.');});
 q('sp-start').addEventListener('input',e=>{q('sp-start-out').textContent=timefmt((+e.target.value/1000)*Math.max(0,totalLength()-extent())/SR);});
 for(const [id,key,parse] of [['n','N',Number],['window','window',String],['padding','pad',Number],['overlap','overlap',Number],['scale','scale',String],['fmax','fmax',String]])q('sp-'+id).addEventListener('change',e=>{st[key]=parse(e.target.value);update(false,true);});
 q('sp-floor').addEventListener('input',e=>{st.floor=+e.target.value;controls();drawSlice();colorize();drawHeat();});
 q('sp-cursor').addEventListener('input',e=>seek(+e.target.value/1000));
 q('sp-probe').addEventListener('input',e=>{st.probe=+e.target.value/1000;drawSlice();});
 function xAt(e,el,width){const rect=el.getBoundingClientRect();return (e.clientX-rect.left)*width/rect.width;}
 q('sp-wave').addEventListener('click',e=>seek((xAt(e,q('sp-wave'),960)-WL)/(WR-WL)));
 canvas.addEventListener('click',e=>seek((xAt(e,canvas,W)-L)/PW));
 q('sp-spectrum').addEventListener('click',e=>{st.probe=clamp((xAt(e,q('sp-spectrum'),960)-SL)/(SRX-SL),0,1);controls();drawSlice();});
 q('sp-play').addEventListener('click',play);q('sp-stop').addEventListener('click',()=>stop(true));q('sp-reset').addEventListener('click',()=>{++fileToken;stop(false,true);file=null;st={...defaults};setChannels();update(true);status('Ready — play from cursor.');});
 window.addEventListener('dcs:stop:spectrum',()=>{if(bank||pending)stop(false,true);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(bank||pending))stop(false,true);});window.addEventListener('pagehide',()=>{++job;if(bank||pending)stop(false,true);});
 setChannels();update(true);buttons();
})();
