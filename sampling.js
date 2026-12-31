/* DCS Sampling Lab v2.1 — deterministic periodic ADC/DAC models.
 * Every source frequency is a multiple of 50 Hz and every virtual rate
 * is divisible by 50, so the source and its sampled sequence repeat in 20 ms.
 */
'use strict';
(() => {
 const q=id=>document.getElementById(id);
 if(!q('sam-adc'))return;
 const BASE=50, TAU=2*Math.PI, EPS=1e-10, red='#b7192b', blue='#00758d', gray='#999';
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const presets={
  clean:{shape:'sine',f:1000,a:.8,fs:8000,b:8,quant:false,aa:false,method:'ideal',window:'auto'},
  alias:{shape:'sine',f:6000,a:.8,fs:8000,b:8,quant:false,aa:false,method:'ideal',window:'2'},
  quant:{shape:'sine',f:500,a:.8,fs:8000,b:4,quant:true,aa:false,method:'ideal',window:'auto'},
  filter:{shape:'two',f:3000,a:.9,fs:8000,b:12,quant:false,aa:true,method:'ideal',window:'2'},
  images:{shape:'sine',f:1000,a:.8,fs:4000,b:8,quant:false,aa:false,method:'hold',window:'5'}
 };
 let st={...presets.clean}, model=null, bank=null, pending=null, ticket=0;
 function source(s){return s.shape==='two'?[{f:s.f,a:.65*s.a},{f:2*s.f,a:.35*s.a}]:[{f:s.f,a:s.a}];}
 function at(parts,t){return parts.reduce((v,p)=>v+p.a*Math.sin(TAU*p.f*t),0);}
 // Uniform mid-rise: 2^B centers, tie at zero is assigned to positive bin.
 function quantize(v,b){const L=2**b,d=2/L;return -1+(clamp(Math.floor((clamp(v,-1,1)+1)/d),0,L-1)+.5)*d;}
 function dft(samples){
  const N=samples.length,out=[];
  for(let k=0;k<=N/2;k++){
   const a=TAU*k/N,cr=Math.cos(a),ci=-Math.sin(a);
   let r=0,i=0,u=1,v=0;
   for(let n=0;n<N;n++){r+=samples[n]*u;i+=samples[n]*v;const nu=u*cr-v*ci;v=u*ci+v*cr;u=nu;}
   out.push({r:r/N,i:(k===0||k===N/2)?0:i/N});
  }
  return out;
 }
 function wrap(n,N){return ((n%N)+N)%N;}
 function build(s){
  const parts=source(s), kept=s.aa?parts.filter(p=>p.f<s.fs/2):parts;
  const N=s.fs/BASE, raw=[],samples=[];
  for(let n=0;n<N;n++){const v=at(kept,n/s.fs);raw.push(v);samples.push(s.quant?quantize(Math.abs(v)<1e-12?0:v,s.b):v);}
  const err=Math.sqrt(raw.reduce((a,v,i)=>a+(v-samples[i])**2,0)/N);
  return {parts,kept,N,raw,samples,coeff:dft(samples),err};
 }
 function sinc(x){return Math.abs(x)<1e-12?1:Math.sin(Math.PI*x)/(Math.PI*x);}
 // Continuous-time periodic Fourier series coefficients in one-sided cosine/sine form.
 // C[k] is the N-point DFT / N. Hold adds delay T/2 and sinc roll-off.
 // Linear interpolation gives sinc^2, no phase shift. Ideal reconstruction
 // splits a real even-length Nyquist bin equally between + and - frequencies.
 function reconstructedCoefficient(m,k,method){
  if(method==='ideal'&&k>m.N/2)return {r:0,i:0};
  const b=wrap(k,m.N),z=b<=m.N/2?m.coeff[b]:{r:m.coeff[m.N-b].r,i:-m.coeff[m.N-b].i};
  if(k===0)return {r:z.r,i:0};
  if(method==='ideal'&&k===m.N/2)return {r:z.r,i:0};
  let r=z.r,i=z.i;
  if(method==='hold'){
   const x=k/m.N,h=sinc(x),c=Math.cos(Math.PI*x),s=-Math.sin(Math.PI*x);
   const nr=h*(r*c-i*s);i=h*(r*s+i*c);r=nr;
  }else if(method==='linear'){const h=sinc(k/m.N)**2;r*=h;i*=h;}
  return {r:2*r,i:-2*i}; // cosine coefficient, sine coefficient
 }
 function originalCoefficient(m,k){return {r:0,i:m.parts.filter(p=>Math.round(p.f/BASE)===k).reduce((a,p)=>a+p.a,0)};}
 function idealAt(m,t){
  let v=m.coeff[0].r;
  for(let k=1;k<=m.N/2;k++){
   const z=m.coeff[k],a=TAU*k*BASE*t;
   v+=(k===m.N/2?1:2)*(z.r*Math.cos(a)-z.i*Math.sin(a));
  }
  return v;
 }
 function reconstruct(m,t,method){
  if(method==='ideal')return idealAt(m,t);
  const pos=t*st.fs,n=Math.floor(pos+1e-10),a=pos-n,x=m.samples[wrap(n,m.N)];
  return method==='hold'?x:x+(m.samples[wrap(n+1,m.N)]-x)*clamp(a,0,1);
 }
 function windowSec(){return st.window==='auto'?Math.min(.02,Math.max(.002,4/st.f)):Number(st.window)/1000;}
 function setControls(){
  Object.entries({shape:st.shape,freq:st.f,amp:st.a,rate:st.fs,bits:st.b,method:st.method,window:st.window}).forEach(([k,v])=>q('sam-'+k).value=String(v));
  q('sam-aa').checked=st.aa;q('sam-quant').checked=st.quant;q('sam-bits').disabled=!st.quant;
  q('sam-freq-out').textContent=st.f.toLocaleString('en-US')+' Hz';q('sam-amp-out').textContent=st.a.toFixed(2);q('sam-bits-out').textContent=st.quant?st.b+' bits':'Off';
 }
 function line(x1,y1,x2,y2,c='#dedede',w=1,dash=''){return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;}
 function label(x,y,v,a='middle'){return `<text x="${x}" y="${y}" font-size="11" text-anchor="${a}" fill="#555">${v}</text>`;}
 function waveGrid(T,r){
  const L=44,R=464,U=15,B=179,x=t=>L+(R-L)*t/T,y=v=>B-(B-U)*(v+r)/(2*r);
  let svg='';
  for(let i=0;i<=4;i++){const v=-r+i*r/2;svg+=line(L,y(v),R,y(v),i===2?'#aaa':'#e6e6e6')+label(L-6,y(v)+4,Number(v.toFixed(2)),'end');}
  for(let i=0;i<=4;i++){const t=T*i/4;svg+=line(x(t),U,x(t),B)+label(x(t),195,(1000*t).toFixed(2));}
  svg+=line(L,U,L,B,'#777')+line(L,B,R,B,'#777')+label((L+R)/2,213,'Time (ms)')+`<text x="10" y="97" transform="rotate(-90 10 97)" font-size="10" fill="#555" text-anchor="middle">Amplitude</text>`;
  return {svg,x,y,L,R,U,B};
 }
 function trace(g,values,stroke,dash='',w=1.6){
  const p=values.map(([t,v],i)=>(i?'L':'M')+g.x(t).toFixed(2)+' '+g.y(v).toFixed(2)).join(' ');
  return `<path d="${p}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 }
 function draw(){
  const m=model,T=windowSec(),nLine=1024,orig=[],filt=[],rec=[];
  let max=1;
  for(let i=0;i<=nLine;i++){const t=T*i/nLine,a=at(m.parts,t),b=at(m.kept,t),c=reconstruct(m,t,st.method);orig.push([t,a]);filt.push([t,b]);rec.push([t,c]);max=Math.max(max,Math.abs(c));}
  if(st.method!=='ideal'){
   rec.length=0;rec.push([0,m.samples[0]]);
   for(let n=1;n<=Math.floor(T*st.fs+1e-8);n++){
    const t=n/st.fs;
    if(st.method==='hold')rec.push([t,m.samples[wrap(n-1,m.N)]]);
    rec.push([t,m.samples[wrap(n,m.N)]]);
   }
   rec.push([T,reconstruct(m,T,st.method)]);
  }
  const g=waveGrid(T,Math.ceil(max*4)/4),pts=Math.floor(T*st.fs+1e-8);
  let adc=g.svg;
  if(st.quant&&st.b<=4){const L=2**st.b;for(let i=0;i<L;i++){const v=-1+(i+.5)*2/L;adc+=line(g.L,g.y(v),g.R,g.y(v),'#efdbdf',.7,'3 3');}}
  adc+=trace(g,orig,gray);
  if(st.aa)adc+=trace(g,filt,blue,'4 3');
  for(let n=0;n<=pts;n++){
   const t=n/st.fs,x=g.x(t),a=g.y(m.raw[n%m.N]),b=g.y(m.samples[n%m.N]),r=pts>180?1.35:pts>75?2:3;
   if(pts<=100)adc+=line(x,g.y(0),x,a,'#bfc4c8',.8);
   if(st.quant){adc+=line(x,a,x,b,red,.8)+`<circle cx="${x}" cy="${a}" r="${r+.7}" stroke="#333" fill="#fff" stroke-width=".8"/><circle cx="${x}" cy="${b}" r="${r}" fill="${red}" opacity=".85"/>`;}
   else adc+=`<circle cx="${x}" cy="${a}" r="${r}" stroke="#333" fill="#fff" stroke-width="1.2"/>`;
  }
  q('sam-adc').innerHTML=adc;
  q('sam-adc').setAttribute('aria-label',`${pts+1} samples in ${(1000*T).toFixed(2)} milliseconds at ${st.fs} Hz`);
  q('sam-dac').innerHTML=g.svg+trace(g,orig,gray)+trace(g,rec,blue,'',1.9);
  q('sam-dac').setAttribute('aria-label',`${st.method} reconstruction compared to original`);
  drawSpectrum(m);
  q('sam-nyq').textContent=(st.fs/2).toLocaleString('en-US')+' Hz';
  q('sam-interval').textContent=(1e6/st.fs).toFixed(1)+' µs';
  q('sam-levels').textContent=st.quant?(2**st.b).toLocaleString('en-US'):'Bypassed';
  q('sam-error').textContent=st.quant?m.err.toFixed(6):'0 (bypassed)';
  drawMapping(m);
 }
 function drawSpectrum(m){
  const F=Math.min(24000,Math.max(5000,Math.ceil(Math.max(st.fs*1.25,...m.parts.map(p=>p.f*1.15))/1000)*1000)),L=46,R=625,U=14,B=184,x=v=>L+(R-L)*v/F;
  const values=[];
  let top=1;
  for(let k=0;k<=Math.floor(F/BASE);k++){
   const a=originalCoefficient(m,k),b=reconstructedCoefficient(m,k,st.method),ar=Math.hypot(a.r,a.i),br=Math.hypot(b.r,b.i);
   if(ar>EPS||br>EPS)values.push({f:k*BASE,a:ar,b:br});top=Math.max(top,ar,br);
  }
  const y=a=>B-(B-U)*a/top;
  let svg='';
  for(let i=0;i<=4;i++){const v=top*i/4;svg+=line(L,y(v),R,y(v))+label(L-7,y(v)+4,Number(v.toFixed(2)),'end');}
  for(let i=0;i<=4;i++){const f=F*i/4;svg+=line(x(f),U,x(f),B)+label(x(f),200,Math.round(f).toLocaleString('en-US'));}
  if(st.fs/2<=F)svg+=line(x(st.fs/2),U,x(st.fs/2),B,'#888',1,'4 3')+label(Math.min(R-4,x(st.fs/2)+4),U+11,'Nyquist','end');
  svg+=line(L,U,L,B,'#777')+line(L,B,R,B,'#777')+label((L+R)/2,219,'Frequency (Hz)');
  values.forEach(v=>{
   const xx=x(v.f);
   if(v.a>EPS)svg+=line(xx-1.8,B,xx-1.8,y(v.a),gray,3.5);
   if(v.b>EPS)svg+=line(xx+1.8,B,xx+1.8,y(v.b),red,1.6)+`<circle cx="${xx+1.8}" cy="${y(v.b)}" r="1.7" fill="${red}"><title>${v.f} Hz · amplitude ${v.b.toFixed(5)}</title></circle>`;
  });
  q('sam-spectrum').innerHTML=svg;
  q('sam-spectrum').setAttribute('aria-label',`One-sided line spectrum up to ${F} Hz; gray original and red reconstructed`);
 }
 function drawMapping(m){
  let aliased=0,rejected=0,vanished=0;
  q('sam-mapping').innerHTML=m.parts.map(p=>{
   let signed=p.f-Math.round(p.f/st.fs)*st.fs,fold=Math.abs(signed),desc,foldLabel;
   if(st.aa&&p.f>=st.fs/2){desc='Rejected by anti-alias filter';foldLabel='—';rejected++;}
   else if(fold===0||fold===st.fs/2){desc='Zero-phase sine vanishes';foldLabel=fold.toLocaleString('en-US')+' Hz (no tone)';vanished++;}
   else if(p.f>st.fs/2){desc='Aliased'+(signed<0?' (phase inversion)':'');foldLabel=fold.toLocaleString('en-US')+' Hz';aliased++;}
   else{desc='Below Nyquist';foldLabel=p.f.toLocaleString('en-US')+' Hz';}
   return `<tr><td>${p.f.toLocaleString('en-US')} Hz</td><td>${p.a.toFixed(3)}</td><td>${foldLabel}</td><td>${desc}</td></tr>`;
  }).join('');
  const msgs=[];if(aliased)msgs.push(aliased+' component'+(aliased===1?' folds':'s fold')+' into the baseband.');if(rejected)msgs.push(rejected+' component'+(rejected===1?' is':'s are')+' removed before sampling.');if(vanished)msgs.push(vanished+' zero-phase sine component'+(vanished===1?' vanishes':'s vanish')+' at a sampling boundary.');
  if(!msgs.length)msgs.push('All input components are below Nyquist.');
  if(st.quant)msgs.push('Quantization step: '+(2/2**st.b).toPrecision(4)+'.');
  q('sam-notice').textContent=msgs.join(' ');q('sam-notice').dataset.alias=String(aliased>0||vanished>0);
 }

 // Native Web Audio periodic waves reproduce the audible Fourier series.
 // The virtual rate remains independent of the physical device rate.
 function status(msg,error=false){q('sam-status').textContent=msg;q('sam-status').dataset.error=String(error);}
 function buttons(){
  for(const k of ['original','recon']){
   const active=bank?.kind===k;
   q('sam-play-'+k).setAttribute('aria-pressed',String(active));
   q('sam-play-'+k).textContent=pending===k?'Cancel':active?'Stop '+(k==='recon'?'reconstructed':'original'):'Play '+(k==='recon'?'reconstructed':'original');
  }
 }
 function dispose(b){
  if(!b)return;
  try{const t=b.ctx.currentTime;b.gain.gain.cancelScheduledValues(t);b.gain.gain.setTargetAtTime(0,t,.008);b.osc.stop(t+.06);b.osc.onended=()=>{b.osc.disconnect();b.gain.disconnect();};}
  catch(e){try{b.osc.disconnect();b.gain.disconnect();}catch(_){}}
 }
 function stop(msg='Ready — select a signal to listen.'){ticket++;pending=null;const prior=bank;bank=null;dispose(prior);buttons();status(msg);}
 function audioCoeffs(ctx){
  const K=Math.min(1000,Math.ceil(ctx.sampleRate/(2*BASE))-1),R=[];let bound=0;
  for(let k=1;k<=K;k++){const z=reconstructedCoefficient(model,k,st.method);R[k]=z;bound+=Math.hypot(z.r,z.i);}
  return {K,R,gain:Math.min(.028,.12/Math.max(1,bound))};
 }
 function startBank(ctx,kind){
  const {K,R,gain:level}=audioCoeffs(ctx);
  const real=new Float32Array(K+1),imag=new Float32Array(K+1);
  let magnitude=0;
  for(let k=1;k<=K;k++){const z=kind==='original'?originalCoefficient(model,k):R[k];real[k]=z.r;imag[k]=z.i;magnitude+=Math.hypot(z.r,z.i);}
  const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+.01;
  try{osc.frequency.value=BASE;osc.setPeriodicWave(ctx.createPeriodicWave(real,imag,{disableNormalization:true}));gain.gain.value=0;osc.connect(gain);gain.connect(ctx.destination);osc.start(t);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(magnitude>EPS?level:0,t+.025);return{ctx,kind,osc,gain,silent:magnitude<=EPS};}
  catch(e){try{osc.stop();}catch(_){}osc.disconnect();gain.disconnect();throw e;}
 }
 function playingStatus(){if(bank)status(bank.silent?'Playing — no nonzero audible AC components.':`Playing ${bank.kind==='recon'?'reconstructed':'original'} signal. Change parameters or select the other signal to compare.`);}
 function refreshAudio(){
  if(!bank)return;
  const old=bank;
  try{bank=startBank(old.ctx,old.kind);dispose(old);buttons();playingStatus();}
  catch(e){stop();status(e.message||'Audio playback unavailable.',true);}
 }
 async function play(kind){
  if(bank?.kind===kind||pending===kind){stop();return;}
  window.dispatchEvent(new Event('dcs:stop:waveform'));window.dispatchEvent(new Event('dcs:stop:additive'));window.dispatchEvent(new Event('dcs:stop:filter'));window.dispatchEvent(new Event('dcs:stop:spectrum'));
  const id=++ticket;pending=kind;buttons();status('Opening audio output…');
  try{const ctx=window.dcsGetAudioContext();await ctx.resume();if(id!==ticket)return;
   const old=bank;bank=startBank(ctx,kind);pending=null;dispose(old);buttons();playingStatus();
  }catch(e){if(id!==ticket)return;stop();status(e.message||'Audio playback unavailable in this browser or embedded context.',true);}
 }
 function refresh(rebuild=true){setControls();if(rebuild||!model)model=build(st);draw();if(rebuild)refreshAudio();}
 function selectPreset(name){if(!presets[name])return;st={...presets[name]};q('sam-preset').value=name;refresh();}
 function custom(){q('sam-preset').value='custom';}
 for(const [id,key,parse] of [['shape','shape',String],['freq','f',Number],['amp','a',Number],['rate','fs',Number],['bits','b',Number],['method','method',String],['window','window',String]]){
  const event=['freq','amp','bits'].includes(id)?'input':'change';
  q('sam-'+id).addEventListener(event,e=>{st[key]=parse(e.target.value);if(id!=='window')custom();
    if(id==='window')refresh(false);
    else if(id==='method'){refresh(false);refreshAudio();}
    else refresh();
  });
 }
 for(const [id,key] of [['aa','aa'],['quant','quant']])q('sam-'+id).addEventListener('change',e=>{st[key]=e.target.checked;custom();refresh();});
 q('sam-preset').addEventListener('change',e=>selectPreset(e.target.value));
 q('sam-reset').addEventListener('click',()=>{stop();selectPreset('clean');});
 q('sam-play-original').addEventListener('click',()=>play('original'));
 q('sam-play-recon').addEventListener('click',()=>play('recon'));
 q('sam-stop').addEventListener('click',()=>stop());
 window.addEventListener('dcs:stop:sampling',()=>stop());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 window.addEventListener('pagehide',()=>stop());
 selectPreset('clean');
})();
