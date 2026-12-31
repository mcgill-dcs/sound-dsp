/* DCS Additive Synthesis Lab — no external dependencies. */
'use strict';
(() => {
  const N = 12, TAU = 2 * Math.PI, ATTENUATION = .04;
  const q = id => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const db = a => 20 * Math.log10(a);
  const esc = n => String(n);
  const root = q('add-partials');
  if (!root) return;

  let fref = 220, mode = 'harmonic', partials = [];
  let bank = null, audioContext = null, pending = false, request = 0;

  // These presets use ideal Fourier coefficient ratios; their finite sums are
  // normalized by the same headroom rule used for manually designed sounds.
  const createPreset = kind => Array.from({length:N}, (_, i) => {
    const k = i + 1;
    let ratio = k, amp = 0, phase = 0;
    switch (kind) {
      case 'sine': amp = k === 1 ? 1 : 0; break;
      case 'saw': amp = 1/k; break;
      case 'square': amp = k % 2 ? 1/k : 0; break;
      case 'triangle': amp = k % 2 ? 1/(k*k) : 0; phase = k % 4 === 3 ? 180 : 0; break;
      case 'bright': amp = [1,.7,.5,.35,.22,.14,.09,.05,.035,.025,.015,.01][i]; break;
      case 'inharmonic':
        ratio = [1,2.01,2.76,4.08,5.43,6.81,8.25,9.8,10.9,12.45,14,15.7][i];
        amp = [1,.63,.42,.38,.25,.19,.13,.09,.06,.045,.025,.015][i];
        break;
    }
    return {ratio, amp, phase, enabled:true};
  });

  const freq = p => fref * p.ratio;
  const amps = () => partials.map(p => p.enabled ? p.amp : 0);
  const headroom = () => 1 / Math.max(1, amps().reduce((a,b)=>a+b,0));
  const modelAt = (t,g) => partials.reduce((y,p)=>y+(p.enabled ? p.amp*Math.sin(TAU*(freq(p)*t + p.phase/360)) : 0),0)*g;
  const lineComponents = g => {
    // Coincident frequencies must sum complex amplitudes, not magnitudes.
    const groups = new Map();
    partials.forEach(p => {
      if (!p.enabled || p.amp === 0) return;
      const key = freq(p).toFixed(8);
      const z = groups.get(key) || {freq:freq(p),re:0,im:0};
      z.re += p.amp * Math.sin(TAU*p.phase/360);
      z.im += p.amp * Math.cos(TAU*p.phase/360);
      groups.set(key,z);
    });
    return [...groups.values()].map(z=>({freq:z.freq,amp:g*Math.hypot(z.re,z.im)})).filter(z=>z.amp>1e-10).sort((a,b)=>a.freq-b.freq);
  };

  function status(msg,error=false){q('add-status').textContent=msg;q('add-status').dataset.error=String(error);}
  function pressState(active){q('add-play').textContent=pending?'Cancel':active?'Stop sound':'Play sound';q('add-play').setAttribute('aria-pressed',String(active));}

  function makeRows() {
    root.innerHTML = partials.map((_,i)=> {
      const k=i+1;
      return `<div class="additive-row" id="add-row-${i}">
        <label class="partial-num"><input id="add-on-${i}" type="checkbox" aria-label="Enable partial ${k}" checked> <span>Partial ${k}</span></label>
        <label><span class="mobile-field-name">Ratio</span><input id="add-ratio-${i}" type="number" min="0.25" max="16" step="0.01" inputmode="decimal" aria-label="Frequency ratio of partial ${k}"></label>
        <div class="partial-freq"><span class="mobile-field-name">Frequency</span><span id="add-hz-${i}"></span></div>
        <label class="partial-amp"><span class="mobile-field-name">Amplitude</span><span class="additive-value-control"><input id="add-amp-${i}" type="range" min="0" max="1" step="0.001" aria-label="Amplitude of partial ${k}"><output id="add-amp-out-${i}"></output></span></label>
        <label class="partial-phase"><span class="mobile-field-name">Phase</span><span class="additive-value-control"><input id="add-phase-${i}" type="range" min="0" max="360" step="1" aria-label="Phase of partial ${k} in degrees"><output id="add-phase-out-${i}"></output></span></label>
      </div>`;
    }).join('');
    partials.forEach((_,i) => {
      q('add-on-'+i).addEventListener('change',e=>{partials[i].enabled=e.target.checked;markCustom();refresh(false);});
      q('add-ratio-'+i).addEventListener('change',e=>{
        const value=e.target.valueAsNumber;
        if (mode==='free'&&Number.isFinite(value)) partials[i].ratio=Math.round(clamp(value,.25,16)*100)/100;
        markCustom();refresh(true);
      });
      q('add-amp-'+i).addEventListener('input',e=>{partials[i].amp=clamp(Number(e.target.value),0,1);markCustom();refresh(false);});
      q('add-phase-'+i).addEventListener('input',e=>{partials[i].phase=clamp(Number(e.target.value),0,360);markCustom();refresh(false);});
    });
  }
  function markCustom(){q('add-preset').value='custom';}
  function updateRows(){
    partials.forEach((p,i)=>{
      q('add-row-'+i).classList.toggle('is-muted',!p.enabled||p.amp===0);
      q('add-on-'+i).checked=p.enabled;
      q('add-ratio-'+i).value=p.ratio.toFixed(2);
      q('add-ratio-'+i).disabled=mode==='harmonic';
      q('add-hz-'+i).textContent=freq(p).toFixed(1)+' Hz';
      q('add-amp-'+i).value=p.amp;
      q('add-amp-out-'+i).textContent=p.amp.toFixed(3);
      q('add-phase-'+i).value=p.phase;
      q('add-phase-out-'+i).textContent=p.phase+'°';
    });
    q('add-base-out').textContent=fref+' Hz';
    q('add-base').value=fref;
    q('add-mode').value=mode;
  }

  const width=480, X0=44, X1=463, Y0=13, Y1=164;
  const line=(x1,y1,x2,y2,color='#e0e0e0',w=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}"/>`;
  const label=(x,y,t,anchor='middle')=>`<text x="${x}" y="${y}" font-size="11.5" text-anchor="${anchor}" fill="#555">${esc(t)}</text>`;
  function grid(min,max,yticks,xmax,xticks,fmtX,xlabel,ylabel){
    const x=v=>X0+(X1-X0)*v/xmax, y=v=>Y1-(Y1-Y0)*(v-min)/(max-min);
    let s='';
    for(const v of yticks) s+=line(X0,y(v),X1,y(v),v===0?'#a6a6a6':'#e6e6e6')+label(X0-7,y(v)+4,Number(v.toFixed(2)).toString(),'end');
    for(const v of xticks) s+=line(x(v),Y0,x(v),Y1,'#e6e6e6')+label(x(v),181,fmtX(v));
    s+=line(X0,Y0,X0,Y1,'#777')+line(X0,Y1,X1,Y1,'#777')+label((X0+X1)/2,200,xlabel)+`<text x="10" y="${(Y0+Y1)/2}" font-size="10.5" fill="#555" text-anchor="middle" transform="rotate(-90 10 ${(Y0+Y1)/2})">${ylabel}</text>`;
    return {s,x,y};
  }

  function draw(){
    const g=headroom(), duration=4/fref, samples=4096;
    const fs=Math.max(fref*4,...partials.map(freq)), xmax=Math.ceil(fs/100)*100;
    const spectrum=lineComponents(g);
    const spec=grid(0,1,[0,.25,.5,.75,1],xmax,Array.from({length:5},(_,i)=>xmax*i/4),v=>Math.round(v).toString(),'Frequency (Hz)','Amplitude');
    let sp=spec.s;
    spectrum.forEach(z=>{
      const x=spec.x(z.freq),y=spec.y(clamp(z.amp,0,1));
      sp+=line(x,Y1,x,y,'#b7192b',2.5)+`<circle cx="${x}" cy="${y}" fill="#b7192b" r="3"><title>${z.freq.toFixed(2)} Hz · amplitude ${z.amp.toFixed(4)}</title></circle>`;
    });
    q('add-spectrum').innerHTML=sp;
    q('add-spectrum').setAttribute('aria-label',`Line spectrum with ${spectrum.length} nonzero frequency components after headroom gain`);
    const wave=grid(-1,1,[-1,-.5,0,.5,1],duration*1000,Array.from({length:5},(_,i)=>duration*1000*i/4),v=>v.toFixed(1),'Time (ms)','Amplitude');
    let p='',peak=0;
    for(let i=0;i<=samples;i++){
      const t=duration*i/samples,v=modelAt(t,g);
      peak=Math.max(peak,Math.abs(v));
      p+=(i?'L':'M')+wave.x(t*1000).toFixed(2)+' '+wave.y(clamp(v,-1,1)).toFixed(2)+' ';
    }
    q('add-wave').innerHTML=wave.s+`<path d="${p}" fill="none" stroke="#b7192b" stroke-width="1.7" stroke-linejoin="round"/>`;
    q('add-wave').setAttribute('aria-label',`Calculated waveform over ${(duration*1000).toFixed(1)} milliseconds with approximate peak ${peak.toFixed(3)}`);
    q('add-count').textContent=String(amps().filter(a=>a>0).length)+' / '+N;
    q('add-headroom').textContent=db(g).toFixed(1)+' dB';
    q('add-peak').textContent=peak.toFixed(3);
    q('add-period').textContent=(1000/fref).toFixed(2)+' ms';
  }

  function phaseWave(ctx,phase){
    const theta=TAU*phase/360;
    // A sin(wt + phi) = A sin(phi) cos(wt) + A cos(phi) sin(wt)
    return ctx.createPeriodicWave(new Float32Array([0,Math.sin(theta)]),new Float32Array([0,Math.cos(theta)]),{disableNormalization:true});
  }
  function dispose(b){
    if(!b)return;
    const t=b.ctx.currentTime;
    try{
      b.master.gain.cancelScheduledValues(t);
      b.master.gain.setTargetAtTime(0,t,.006);
      b.nodes.forEach((n,i)=>{
        n.osc.onended=()=>{n.osc.disconnect();n.gain.disconnect();if(i===b.nodes.length-1)b.master.disconnect();};
        n.osc.stop(t+.045);
      });
    }catch(e){b.master.disconnect();}
  }
  function startBank(ctx){
    if(partials.some(p=>freq(p)>=ctx.sampleRate/2)) throw new Error('The selected frequency exceeds the audio device Nyquist limit. Lower the reference frequency or frequency ratios.');
    const t=ctx.currentTime+.008, master=ctx.createGain(), nodes=[];
    master.gain.value=0;master.connect(ctx.destination);
    const g=headroom();
    try {
      partials.forEach(p=>{
        const osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.setPeriodicWave(phaseWave(ctx,p.phase));
        osc.frequency.value=freq(p);
        gain.gain.value=p.enabled?p.amp*g:0;
        osc.connect(gain);gain.connect(master);
        nodes.push({osc,gain,phase:p.phase});
        osc.start(t);
      });
      master.gain.setValueAtTime(0,t);master.gain.linearRampToValueAtTime(ATTENUATION,t+.025);
      return {ctx,master,nodes};
    }catch(e){
      for(const node of nodes){try{node.osc.stop();}catch(_){}node.osc.disconnect();node.gain.disconnect();}
      master.disconnect();throw e;
    }
  }
  function stopSound(message='Ready — select Play sound to listen.'){
    request++;pending=false;const b=bank;bank=null;dispose(b);pressState(false);status(message);
  }
  function updateSound(restart){
    if(!bank)return;
    if(partials.some(p=>freq(p)>=bank.ctx.sampleRate/2)){
      stopSound();status('A selected frequency exceeds the device Nyquist limit. Lower the reference frequency or ratios before playback.',true);return;
    }
    if(restart){
      try{const newBank=startBank(bank.ctx);const old=bank;bank=newBank;dispose(old);}
      catch(e){stopSound();status(e.message||'Audio playback unavailable.',true);}
      return;
    }
    const t=bank.ctx.currentTime,g=headroom();
    bank.nodes.forEach((n,i)=>{
      const p=partials[i];
      n.osc.frequency.setTargetAtTime(freq(p),t,.012);
      n.gain.gain.setTargetAtTime(p.enabled?p.amp*g:0,t,.012);
      if(n.phase!==p.phase){n.osc.setPeriodicWave(phaseWave(bank.ctx,p.phase));n.phase=p.phase;}
    });
  }
  function refresh(restart=false){updateRows();draw();updateSound(restart);}
  function applyPreset(kind){
    if(kind==='custom')return;
    partials=createPreset(kind);mode=kind==='inharmonic'?'free':'harmonic';
    q('add-preset').value=kind;refresh(true);
  }

  partials=createPreset('saw');makeRows();applyPreset('saw');
  q('add-preset').addEventListener('change',e=>applyPreset(e.target.value));
  q('add-base').addEventListener('input',e=>{fref=clamp(Number(e.target.value),55,660);refresh(false);});
  // Re-align oscillator time origins when retuning is committed.
  q('add-base').addEventListener('change',()=>updateSound(true));
  q('add-mode').addEventListener('change',e=>{
    mode=e.target.value;
    if(mode==='harmonic')partials.forEach((p,i)=>p.ratio=i+1);
    markCustom();refresh(true);
  });
  q('add-enable').addEventListener('click',()=>{partials.forEach(p=>p.enabled=true);markCustom();refresh();});
  q('add-mute').addEventListener('click',()=>{partials.forEach(p=>p.enabled=false);markCustom();refresh();});
  q('add-phase-zero').addEventListener('click',()=>{partials.forEach(p=>p.phase=0);markCustom();refresh(true);});
  q('add-phase-random').addEventListener('click',()=>{partials.forEach(p=>p.phase=Math.floor(Math.random()*360));markCustom();refresh(true);});
  q('add-reset').addEventListener('click',()=>{stopSound();fref=220;applyPreset('saw');});
  q('add-play').addEventListener('click',async()=>{
    if(bank||pending){stopSound();return;}
    window.dispatchEvent(new Event('dcs:stop:waveform'));window.dispatchEvent(new Event('dcs:stop:sampling'));window.dispatchEvent(new Event('dcs:stop:filter'));window.dispatchEvent(new Event('dcs:stop:spectrum'));
    const token=++request;pending=true;pressState(false);status('Opening audio output…');
    try{
      audioContext=window.dcsGetAudioContext();
      await audioContext.resume();
      if(token!==request)return;
      bank=startBank(audioContext);pending=false;pressState(true);status('Playing — change partial parameters while listening.');
    }catch(e){
      if(token!==request)return;
      stopSound();status(e.message||'Audio playback is unavailable in this browser or embedded context.',true);
    }
  });
  window.addEventListener('dcs:stop:additive',()=>stopSound());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound();});
  window.addEventListener('pagehide',()=>stopSound());
})();
