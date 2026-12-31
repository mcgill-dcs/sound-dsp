/* DCS Filter Playground v2.2 — exact IIR coefficients for response and audio. */
'use strict';
(() => {
 const q=id=>document.getElementById(id);
 if(!q('fil-mag'))return;
 const TAU=2*Math.PI, red='#b7192b', blue='#00758d',gray='#999', EPS=1e-9;
 const defaults={type:'lowpass',f:1000,order:2,Q:Math.SQRT1_2,gain:6,S:1,source:'white',tone:220,probe:1000,unwrap:false,mode:'wet'};
 let st={...defaults},fs=48000,sections=[],peak=1,bank=null,pending=false,ticket=0,timer=null,anim=null,lastFrame=0;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const isLPHP=()=>['lowpass','highpass'].includes(st.type);
 const isShelf=()=>['lowshelf','highshelf'].includes(st.type);
 const isEQ=()=>isShelf()||st.type==='peaking';
 const isNoise=()=>['white','pink'].includes(st.source);
 const maxF=()=>Math.min(20000,fs*.48),maxPlot=()=>Math.min(20000,fs*.499);
 const logValue=(v,a,b)=>a*Math.pow(b/a,Number(v)/1000);
 const logSlider=(v,a,b)=>Math.round(clamp(Math.log(v/a)/Math.log(b/a)*1000,0,1000));
 const fmtHz=v=>v>=1000?(v/1000).toFixed(v>=10000?1:2).replace(/\.?0+$/,'')+' kHz':v.toFixed(v<100?1:0).replace(/\.0$/,'')+' Hz';
 const fmtDB=v=>v<=-160?'Below −160 dB':Math.abs(v)<.005?'0.00 dB':(v>0?'+':'')+v.toFixed(2)+' dB';
 const fmtPhase=v=>Math.abs(v)<.005?'0.00°':v.toFixed(2)+'°';

 // Normalized IIR sections. Biquads use the standard bilinear-transform
 // audio-EQ forms, including shelf shape S and constant-peak band pass.
 function norm(b,a){return{b:b.map(v=>v/a[0]),a:a.map(v=>v/a[0])};}
 function firstOrder(type,f,sr){
  const K=Math.tan(Math.PI*f/sr);
  return norm(type==='lowpass'?[K,K]:[1,-1],[1+K,K-1]);
 }
 function biquad(type,f,Q,gain,S,sr){
  const w=TAU*f/sr,c=Math.cos(w),s=Math.sin(w),A=10**(gain/40);
  let alpha=s/(2*Q),a=[1+alpha,-2*c,1-alpha],b;
  switch(type){
   case 'lowpass':b=[(1-c)/2,1-c,(1-c)/2];break;
   case 'highpass':b=[(1+c)/2,-(1+c),(1+c)/2];break;
   case 'bandpass':b=[alpha,0,-alpha];break;
   case 'notch':b=[1,-2*c,1];break;
   case 'allpass':b=[1-alpha,-2*c,1+alpha];break;
   case 'peaking':b=[1+alpha*A,-2*c,1-alpha*A];a=[1+alpha/A,-2*c,1-alpha/A];break;
   case 'lowshelf':case 'highshelf':{
    alpha=s/2*Math.sqrt((A+1/A)*(1/S-1)+2);
    const v=2*Math.sqrt(A)*alpha;
    if(type==='lowshelf'){
     b=[A*((A+1)-(A-1)*c+v),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-v)];
     a=[(A+1)+(A-1)*c+v,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-v];
    }else{
     b=[A*((A+1)+(A-1)*c+v),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-v)];
     a=[(A+1)-(A-1)*c+v,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-v];
    }break;
   }default:throw new Error('Unknown filter type');
  }
  return norm(b,a);
 }
 function design(s,sr){
  const f=clamp(s.f,20,sr*.48),lp=['lowpass','highpass'].includes(s.type);
  if(lp&&s.order===1)return[firstOrder(s.type,f,sr)];
  if(lp&&s.order>2)return Array.from({length:s.order/2},(_,k)=>biquad(s.type,f,1/(2*Math.cos((2*k+1)*Math.PI/(2*s.order))),s.gain,s.S,sr));
  return[biquad(s.type,f,s.Q,s.gain,s.S,sr)];
 }
 function response(sec,f,sr){
  const w=TAU*f/sr;let r=1,i=0;
  for(const {b,a} of sec){
   let br=0,bi=0,ar=0,ai=0;
   for(let k=0;k<b.length;k++){br+=b[k]*Math.cos(w*k);bi-=b[k]*Math.sin(w*k);}
   for(let k=0;k<a.length;k++){ar+=a[k]*Math.cos(w*k);ai-=a[k]*Math.sin(w*k);}
   const den=ar*ar+ai*ai,hr=(br*ar+bi*ai)/den,hi=(bi*ar-br*ai)/den;
   const nr=r*hr-i*hi;i=r*hi+i*hr;r=nr;
  }
  const m=Math.hypot(r,i);
  return {m,db:m===0?-Infinity:20*Math.log10(m),p:m<EPS?null:Math.atan2(i,r)*180/Math.PI};
 }
 function qEnabled(){return !isShelf()&&(!isLPHP()||st.order===2);}
 function controls(){
  st.f=clamp(st.f,20,maxF());st.probe=clamp(st.probe,20,maxPlot());st.tone=clamp(st.tone,20,maxF());
  Object.entries({type:st.type,source:st.source,order:st.order,freq:logSlider(st.f,20,maxF()),tone:logSlider(st.tone,20,maxF()),q:logSlider(st.Q,.1,15),gain:st.gain,slope:st.S,probe:logSlider(st.probe,20,maxPlot())}).forEach(([id,v])=>q('fil-'+id).value=String(v));
  q('fil-unwrap').checked=st.unwrap;
  q('fil-order').disabled=!isLPHP();q('fil-q').disabled=!qEnabled();q('fil-gain').disabled=!isEQ();q('fil-slope').disabled=!isShelf();
  q('fil-tone').disabled=isNoise();q('fil-tone-match').disabled=isNoise();
  q('fil-freq-out').textContent=fmtHz(st.f);q('fil-tone-out').textContent=isNoise()?'—':fmtHz(st.tone);q('fil-q-out').textContent=qEnabled()?st.Q.toFixed(3):'Fixed';
  q('fil-gain-out').textContent=isEQ()?(st.gain>0?'+':'')+st.gain.toFixed(1)+' dB':'—';q('fil-slope-out').textContent=isShelf()?st.S.toFixed(2):'—';q('fil-probe-out').textContent=fmtHz(st.probe);
  q('fil-shape-note').textContent=isShelf()?'Shelf S controls transition steepness; Q is not used.':isLPHP()&&st.order!==2?'Butterworth section parameters are fixed for this order.':st.type==='peaking'?'Q controls the width of the EQ band.':st.type==='allpass'?'Q shapes the phase transition without changing magnitude.':'Q controls the resonance or bandwidth of this second-order section.';
  q('fil-eff-order').textContent=String(isLPHP()?st.order:2);
  q('fil-rate').textContent=(fs/1000).toFixed(fs%1000===0?0:1)+' kHz';
 }
 const line=(x1,y1,x2,y2,c='#e2e2e2',w=1,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 const label=(x,y,v,a='middle')=>`<text x="${x}" y="${y}" font-size="10.5" fill="#555" text-anchor="${a}">${v}</text>`;
 function grid(width,height,min,max,ticks,unit){
  const L=44,R=width-12,U=16,B=height-39,F=maxPlot(),x=f=>L+(R-L)*Math.log(clamp(f,20,F)/20)/Math.log(F/20),y=v=>B-(B-U)*(clamp(v,min,max)-min)/(max-min);
  let svg='';
  for(const v of ticks){svg+=line(L,y(v),R,y(v),v===0?'#aaa':'#e4e4e4')+label(L-6,y(v)+4,v,'end');}
  for(const f of [20,50,100,200,500,1000,2000,5000,10000,20000].filter(f=>f<=F)){svg+=line(x(f),U,x(f),B)+label(x(f),B+15,f>=1000?f/1000+'k':f);}
  svg+=line(L,U,L,B,'#777')+line(L,B,R,B,'#777')+label((L+R)/2,height-6,'Frequency (Hz)')+`<text x="10" y="${(U+B)/2}" transform="rotate(-90 10 ${(U+B)/2})" font-size="10" fill="#555" text-anchor="middle">${unit}</text>`;
  return{svg,x,y,L,R,U,B,min,max};
 }
 function guide(g,f,c,dash){return line(g.x(f),g.U,g.x(f),g.B,c,1,dash);}
 function curve(g,points,key,color,wrap=false){
  let d='',prev=null;
  for(const p of points){const v=p[key];if(v===null){prev=null;continue;}
   const value=Number.isFinite(v)?v:g.min,cmd=prev===null||(wrap&&Math.abs(value-prev)>180)?'M':'L';
   d+=cmd+g.x(p.f).toFixed(2)+' '+g.y(value).toFixed(2)+' ';prev=value;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="1.7" stroke-linejoin="round" fill="none"/>`;
 }
 function drawResponses(){
  const points=[],F=maxPlot();
  for(let i=0;i<=800;i++){const f=20*(F/20)**(i/800);points.push({f,...response(sections,f,fs)});}
  for(const f of [st.f,st.probe])points.push({f,...response(sections,f,fs)});
  points.sort((a,b)=>a.f-b.f);
  let prev=null,off=0,lo=0,hi=0;peak=1;
  for(const p of points){
   peak=Math.max(peak,p.m);
   if(p.p===null){p.unwrapped=null;continue;}
   if(prev!==null){const delta=p.p-prev;if(delta>180)off-=360;else if(delta<-180)off+=360;}
   p.unwrapped=p.p+off;prev=p.p;lo=Math.min(lo,p.unwrapped);hi=Math.max(hi,p.unwrapped);
  }
  const top=Math.max(24,Math.ceil(20*Math.log10(peak)/12)*12),g=grid(480,235,-96,top,Array.from({length:(top+96)/12+1},(_,i)=>-96+i*12).filter(v=>v%24===0||v===top),'Gain (dB)');
  const pMin=st.unwrap?Math.min(-180,Math.floor(lo/90)*90):-180,pMax=st.unwrap?Math.max(180,Math.ceil(hi/90)*90):180;
  const step=st.unwrap&&pMax-pMin>720?180:90,pticks=[];for(let a=pMin;a<=pMax;a+=step)pticks.push(a);
  const h=grid(480,235,pMin,pMax,pticks,'Phase (°)'),key=st.unwrap?'unwrapped':'p';
  const probe=response(sections,st.probe,fs),atProbe=points.reduce((best,p)=>Math.abs(p.f-st.probe)<Math.abs(best.f-st.probe)?p:best,points[0]);
  const centers=gg=>guide(gg,st.f,'#aaa','3 4')+guide(gg,st.probe,blue,'5 3');
  const dot=(gg,v)=>v===null?'':`<circle cx="${gg.x(st.probe)}" cy="${gg.y(Number.isFinite(v)?v:gg.min)}" r="4" fill="${blue}" stroke="#fff" stroke-width="1.2"/>`;
  q('fil-mag').innerHTML=g.svg+centers(g)+curve(g,points,'db',red)+dot(g,probe.db);
  q('fil-phase').innerHTML=h.svg+centers(h)+curve(h,points,key,red,!st.unwrap)+dot(h,atProbe[key]);
  q('fil-probe-gain').textContent=Number.isFinite(probe.db)?fmtDB(probe.db):'−∞ dB';
  q('fil-probe-phase').textContent=probe.p===null?'Undefined':fmtPhase(probe.p);
  q('fil-phase-caption').textContent=(st.unwrap?'Unwrapped phase in degrees.':'Phase in degrees, wrapped to ±180°.')+' Undefined at exact or numerically negligible magnitudes.';
  q('fil-mag').setAttribute('aria-label','Filter magnitude response; probe gain '+q('fil-probe-gain').textContent);
  q('fil-phase').setAttribute('aria-label','Filter phase response; wrapped probe phase '+q('fil-probe-phase').textContent);
 }
 function emptySpectrum(){q('fil-live').innerHTML=grid(640,225,-100,0,[-100,-80,-60,-40,-20,0],'Analyser level (dB)').svg+label(340,90,'Play sound to display live spectra');}
 function liveFrame(time){
  if(!bank){anim=null;return;}
  if(time-lastFrame>=65){
   lastFrame=time;
   const b=bank,g=grid(640,225,-100,0,[-100,-80,-60,-40,-20,0],'Analyser level (dB)'),points=[];
   b.dryAnalyser.getFloatFrequencyData(b.dryData);b.wetAnalyser.getFloatFrequencyData(b.wetData);
   for(let i=0;i<=300;i++){
    const f=20*(maxPlot()/20)**(i/300),k=clamp(Math.round(f*b.dryAnalyser.fftSize/fs),0,b.dryData.length-1);
    points.push({f,d:b.dryData[k],w:b.wetData[k]});
   }
   q('fil-live').innerHTML=g.svg+curve(g,points,'d',gray)+curve(g,points,'w',red);
  }
  anim=requestAnimationFrame(liveFrame);
 }
 function status(msg,error=false){q('fil-status').textContent=msg;q('fil-status').dataset.error=String(error);}
 function buttons(){
  q('fil-play').textContent=pending?'Cancel':bank?'Stop sound':'Play sound';q('fil-play').setAttribute('aria-pressed',String(!!bank));
  for(const k of ['dry','wet']){q('fil-'+k).setAttribute('aria-pressed',String(st.mode===k));q('fil-'+k).classList.toggle('filter-mode-active',st.mode===k);}
 }
 function sourceNode(ctx){
  if(!isNoise()){const o=ctx.createOscillator();o.type=st.source;o.frequency.value=st.tone;return o;}
  const buf=ctx.createBuffer(1,Math.round(ctx.sampleRate*2),ctx.sampleRate),data=buf.getChannelData(0);
  let seed=0x19fe8215;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1;};
  if(st.source==='white')for(let i=0;i<data.length;i++)data[i]=.7*rnd();
  else{ // octave-stepped random sum, a simple approximate pink-noise source
   const rows=Array.from({length:13},()=>rnd());let sum=rows.reduce((a,b)=>a+b,0);
   for(let i=0;i<data.length;i++){
    for(let r=0;r<rows.length;r++)if(i%(2**(r+1))===0){sum-=rows[r];rows[r]=rnd();sum+=rows[r];}
    data[i]=.7*(sum+rnd())/(rows.length+1);
   }
  }
  const o=ctx.createBufferSource();o.buffer=buf;o.loop=true;return o;
 }
 const target=(param,v,t,tau=.012)=>{param.cancelScheduledValues(t);param.setTargetAtTime(v,t,tau);};
 function makeChain(b,initial){
  const nodes=sections.map(s=>b.ctx.createIIRFilter(s.b,s.a)),g=b.ctx.createGain();g.gain.value=initial?1:0;
  b.source.connect(nodes[0]);for(let i=1;i<nodes.length;i++)nodes[i-1].connect(nodes[i]);nodes.at(-1).connect(g);g.connect(b.wetBus);
  const chain={nodes,g};b.chains.add(chain);return chain;
 }
 function removeChain(b,c){
  if(!c||!b.chains.has(c))return;
  try{b.source.disconnect(c.nodes[0]);}catch(_){}
  c.nodes.forEach(n=>{try{n.disconnect();}catch(_){}});try{c.g.disconnect();}catch(_){}b.chains.delete(c);
 }
 function level(){return .035/Math.max(1,peak);}
 function newBank(ctx){
  const source=sourceNode(ctx),dryAnalyser=ctx.createAnalyser(),wetAnalyser=ctx.createAnalyser(),wetBus=ctx.createGain(),dryGain=ctx.createGain(),wetGain=ctx.createGain(),master=ctx.createGain(),t=ctx.currentTime;
  const b={ctx,source,dryAnalyser,wetAnalyser,wetBus,dryGain,wetGain,master,chains:new Set(),chain:null};
  try{
   for(const a of [dryAnalyser,wetAnalyser]){a.fftSize=4096;a.smoothingTimeConstant=.75;}
   b.dryData=new Float32Array(dryAnalyser.frequencyBinCount);b.wetData=new Float32Array(wetAnalyser.frequencyBinCount);
   source.connect(dryAnalyser);dryAnalyser.connect(dryGain);dryGain.connect(master);wetBus.connect(wetAnalyser);wetAnalyser.connect(wetGain);wetGain.connect(master);master.connect(ctx.destination);
   dryGain.gain.value=st.mode==='dry'?1:0;wetGain.gain.value=st.mode==='wet'?1:0;master.gain.value=0;
   b.chain=makeChain(b,true);source.start(t);master.gain.setTargetAtTime(level(),t,.025);return b;
  }catch(e){dispose(b);throw e;}
 }
 function dispose(b){
  if(!b)return;
  const cleanup=()=>{for(const c of [...b.chains])removeChain(b,c);for(const n of [b.source,b.dryAnalyser,b.wetAnalyser,b.wetBus,b.dryGain,b.wetGain,b.master])try{n.disconnect();}catch(_){}};
  try{target(b.master.gain,0,b.ctx.currentTime,.008);b.source.onended=cleanup;b.source.stop(b.ctx.currentTime+.06);}catch(e){cleanup();}
 }
 function clearUpdate(){if(timer!==null){clearTimeout(timer);timer=null;}}
 function stop(msg='Ready — select Play sound to listen.'){
  ticket++;pending=false;clearUpdate();const old=bank;bank=null;dispose(old);if(anim!==null){cancelAnimationFrame(anim);anim=null;}buttons();status(msg);emptySpectrum();
 }
 function mode(k){st.mode=k;buttons();if(bank){const t=bank.ctx.currentTime;target(bank.dryGain.gain,k==='dry'?1:0,t);target(bank.wetGain.gain,k==='wet'?1:0,t);status('Playing '+(k==='dry'?'dry':'filtered')+' signal.');}}
 function swapFilter(){
  clearUpdate();if(!bank)return;
  const b=bank,t=b.ctx.currentTime,old=b.chain;
  try{
   const next=makeChain(b,false);b.chain=next;target(next.g.gain,1,t,.012);target(old.g.gain,0,t,.012);target(b.master.gain,level(),t,.015);
   setTimeout(()=>removeChain(b,old),100);
  }catch(e){stop();status(e.message||'Filter update failed.',true);}
 }
 function queueFilter(){if(!bank)return;clearUpdate();timer=setTimeout(swapFilter,45);}
 function changeSource(){if(!bank)return;clearUpdate();const old=bank;try{bank=newBank(old.ctx);dispose(old);buttons();}catch(e){stop();status(e.message||'Unable to change input.',true);}}
 function redraw(rebuild=true){controls();if(rebuild)sections=design(st,fs);drawResponses();if(!bank)emptySpectrum();}
 async function play(){
  if(bank||pending){stop();return;}
  for(const k of ['waveform','additive','sampling','spectrum'])window.dispatchEvent(new Event('dcs:stop:'+k));
  const id=++ticket;pending=true;buttons();status('Opening audio output…');
  try{const ctx=window.dcsGetAudioContext();await ctx.resume();if(ticket!==id)return;
   if(typeof ctx.createIIRFilter!=='function')throw new Error('This browser does not support Web Audio IIR filters.');
   fs=ctx.sampleRate;redraw();bank=newBank(ctx);pending=false;buttons();status('Playing '+(st.mode==='dry'?'dry':'filtered')+' signal.');lastFrame=0;anim=requestAnimationFrame(liveFrame);
  }catch(e){if(ticket!==id)return;stop();status(e.message||'Audio playback unavailable.',true);}
 }
 for(const [id,key,read,event] of [
  ['type','type',String,'change'],['order','order',Number,'change'],['freq','f',v=>logValue(v,20,maxF()),'input'],['q','Q',v=>logValue(v,.1,15),'input'],['gain','gain',Number,'input'],['slope','S',Number,'input']
 ])q('fil-'+id).addEventListener(event,e=>{st[key]=read(e.target.value);redraw();queueFilter();});
 q('fil-source').addEventListener('change',e=>{st.source=e.target.value;redraw(false);changeSource();});
 function setTone(f){st.tone=clamp(f,20,maxF());controls();if(bank&&!isNoise())target(bank.source.frequency,st.tone,bank.ctx.currentTime);}
 q('fil-tone').addEventListener('input',e=>setTone(logValue(e.target.value,20,maxF())));
 q('fil-tone-match').addEventListener('click',()=>setTone(st.f));
 q('fil-probe').addEventListener('input',e=>{st.probe=logValue(e.target.value,20,maxPlot());redraw(false);});
 q('fil-probe-match').addEventListener('click',()=>{st.probe=st.f;redraw(false);});
 q('fil-unwrap').addEventListener('change',e=>{st.unwrap=e.target.checked;redraw(false);});
 q('fil-play').addEventListener('click',play);q('fil-dry').addEventListener('click',()=>mode('dry'));q('fil-wet').addEventListener('click',()=>mode('wet'));
 q('fil-reset').addEventListener('click',()=>{stop();st={...defaults};redraw();buttons();});
 window.addEventListener('dcs:stop:filter',()=>stop());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',()=>stop());
 redraw();buttons();
})();
