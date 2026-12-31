'use strict';
const $=id=>document.getElementById(id), red='#b7192b';
const path=(fn,n=300)=>Array.from({length:n+1},(_,i)=>`${i?'L':'M'}${i/n*120},${fn(i/n)}`).join(' ');
function diagram(kind){let d='';const p=(s,c=red)=>`<path d="${s}" fill="none" stroke="${c}" stroke-width="1.5"/>`;if(kind==='spectrum'||kind==='delay'){for(let i=0;i<7;i++)d+=p(`M${10+i*16} 55V${55-48/(i+1)}`)}else if(kind==='envelope')d=p('M0 55L20 5L45 25H90L120 55');else if(kind==='filter')d=p('M0 8H40Q65 8 75 40T120 55');else if(kind==='flow')d=p('M0 10H35L60 30H120M0 50H35L60 30');else if(kind==='space')d=p('M20 15Q45 30 20 45M40 5Q80 30 40 55M65 0Q115 30 65 60');else if(kind==='quant')d=p('M0 30H10V15H20V5H30V15H40V30H50V45H60V55H70V45H80V30H90V15H100V5H110V15H120');else {d=p(path(t=>30-23*Math.sin(t*4*Math.PI)),kind==='sample'?'#aaa':red);if(kind==='phase')d+=p(path(t=>30-23*Math.sin(t*4*Math.PI+Math.PI/2)),'#555');if(kind==='sample')for(let i=0;i<=12;i++)d+=`<circle cx="${i*10}" cy="${30-23*Math.sin(i/12*4*Math.PI)}" r="2" fill="${red}"/>`;}return `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M0 30H120" stroke="#ddd"/>${d}</svg>`;}
function acousticDiagram(j){const line=(f,c)=>`<path d="${Array.from({length:401},(_,i)=>`${i?'L':'M'}${40+i},${90-f(i/400)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="2"/>`;let d='';if(j===0)d=line(t=>35*Math.sin(4*Math.PI*t),red)+line(t=>35*Math.sin(8*Math.PI*t),'#555');if(j===1)d=line(t=>55*Math.sin(4*Math.PI*t),red)+line(t=>27.5*Math.sin(4*Math.PI*t),'#555');if(j===2){for(let k=1;k<=8;k++)d+=`<path d="M${40+k*43} 150V${150-110/k}" stroke="${red}" stroke-width="4"/><text x="${40+k*43}" y="168" text-anchor="middle" font-size="11">${k}f₀</text>`;}if(j===3)d=line(t=>28*Math.sin(4*Math.PI*t),red)+line(t=>28*Math.cos(4*Math.PI*t),'#555')+line(t=>28*(Math.sin(4*Math.PI*t)+Math.cos(4*Math.PI*t)),'#0078a0');if(j===4)d='<path d="M40 150L110 25L180 75H330L440 150" fill="none" stroke="#b7192b" stroke-width="3"/><g font-size="12"><text x="65" y="170">Attack</text><text x="125" y="170">Decay</text><text x="230" y="170">Sustain</text><text x="365" y="170">Release</text></g>';if(j===5){d='<circle cx="240" cy="90" r="5" fill="#b7192b"/>';for(let r=20;r<=80;r+=20)d+=`<circle cx="240" cy="90" r="${r}" fill="none" stroke="#b7192b" stroke-width="1.5"/>`;}return `<svg viewBox="0 0 480 180" role="img" aria-label="${acousticNotes[j][6]}">${j<4?'<path d="M40 15V150H440 M40 90H440" fill="none" stroke="#ccc"/>':''}${d}${j===0||j===1||j===3?'<text x="40" y="170" font-size="11">0 ms</text><text x="440" y="170" text-anchor="end" font-size="11">20 ms</text>':''}</svg>`;}
function digitalDiagram(j){
const W=400, X=t=>40+t*W,Y=v=>85-62*v;
const curve=(fn,c)=>`<path d="${Array.from({length:801},(_,i)=>`${i?'L':'M'}${X(i/800)},${Y(fn(i/800))}`).join(' ')}" fill="none" stroke="${c}" stroke-width="1.6"/>`;
let d='<path d="M40 15V150H440 M40 85H440" fill="none" stroke="#ccc"/>';
const n=j===2?8:16, fn=t=>Math.sin(2*Math.PI*(j===2?6:2)*t);
if(j===1){for(let k=0;k<8;k++){let v=-.875+k*.25;d+=`<path d="M40 ${Y(v)}H440" stroke="#ddd" stroke-dasharray="3 3"/>`;}}
d+=curve(fn,j===0?'#777':'#aaa');if(j===2)d+=curve(t=>-Math.sin(4*Math.PI*t),red);
for(let k=0;k<=n;k++){let t=k/n,v=fn(t);if(j===1)v=Math.min(.875,Math.max(-.875,Math.floor(v*4)/4+.125));d+=`<path d="M${X(t)} 85V${Y(v)}" stroke="#bbb"/><circle cx="${X(t)}" cy="${Y(v)}" r="3" fill="${red}"/>`;}
return `<svg viewBox="0 0 480 180" role="img" aria-label="${digitalNotes[j][6]}">${d}<text x="40" y="170" font-size="11">0</text><text x="440" y="170" text-anchor="end" font-size="11">${j===2?'1 ms':j===0?'2 ms':'Time →'}</text></svg>`;}
function dspDiagram(j){
 const ink='#353535', muted='#666', gray='#b8b8b8', blue='#00758d';
 const path=(pts,c=red,w=2,dash='')=>'<path d="'+pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
 const line=(x1,y1,x2,y2,c=gray,dash='')=>path([[x1,y1],[x2,y2]],c,1,dash);
 const txt=(x,y,t,opts='')=>`<text x="${x}" y="${y}" fill="${muted}" font-size="12" ${opts}>${t}</text>`;
 const legend=(x,y,t,c,dash='')=>line(x,y-4,x+25,y-4,c,dash)+txt(x+31,y,t);
 const curve=(f,x0,x1,c,w=2,dash='')=>path(Array.from({length:401},(_,n)=>{const t=n/400;return [x0+t*(x1-x0),f(t)]}),c,w,dash);
 const frame=(x0,y0,x1,y1)=>line(x0,y0,x0,y1,ink)+line(x0,y1,x1,y1,ink);
 let d='', h=255;
 if(j===0){
  const xf=f=>58+560*(Math.log10(f)-1)/4, yf=db=>35-db*3.2;
  d+=frame(58,35,618,227);
  for(const db of [0,-10,-20,-30,-40,-50,-60])d+=line(58,yf(db),618,yf(db),'#ddd')+txt(50,yf(db)+4,db,'text-anchor="end"');
  for(const f of [10,100,1000,10000,100000])d+=line(xf(f),35,xf(f),227,'#e5e5e5')+txt(xf(f),242,f>=1000?f/1000+'k':f,'text-anchor="middle"');
  d+=curve(t=>yf(-10*Math.log10(1+Math.pow(10**(1+4*t)/1000,2))),58,618,red,2.5);
  d+=curve(t=>yf(-10*Math.log10(1+Math.pow(1000/10**(1+4*t),2))),58,618,blue,2.5);
  d+=line(xf(1000),35,xf(1000),227,'#999','4 4')+txt(xf(1000)+7,62,'−3 dB at 1 kHz')+txt(7,17,'Gain (dB)')+legend(250,18,'Low-pass',red)+legend(410,18,'High-pass',blue)+txt(338,260,'Frequency (Hz) — analog prototype','text-anchor="middle"');h=270;
 }
 if(j===1){
  d+=txt(53,18,'Time domain · normalized relative amplitude')+frame(53,28,620,107)+line(53,69,620,69,'#ddd');
  d+=curve(t=>69-25*(Math.sin(2*Math.PI*4*t)+.5*Math.sin(2*Math.PI*10*t)),53,620,red,1.8);
  for(let t=0;t<=20;t+=5)d+=txt(53+t*567/20,123,t+' ms','text-anchor="middle"');
  d+=txt(53,149,'Frequency domain · relative amplitude')+frame(53,160,620,231);
  for(let f=0;f<=600;f+=100)d+=txt(53+f*567/600,247,f+'','text-anchor="middle"');
  for(const [f,a] of [[200,1],[500,.5]]){let x=53+f*567/600,y=231-65*a;d+=path([[x,231],[x,y]],red,4)+txt(x,y-5,a.toFixed(1),'text-anchor="middle"');}
  d+=txt(336,263,'Frequency (Hz)','text-anchor="middle"');h=272;
 }
 if(j===2){
  d+=txt(52,18,'Impulse response h(t) · relative gain')+frame(52,30,620,210);
  for(let g=0;g<=1;g+=.25){let y=210-160*g;d+=line(52,y,620,y,'#ddd')+txt(44,y+4,g.toFixed(2),'text-anchor="end"');}
  for(const [t,g] of [[0,1],[100,.5],[220,.25]]){let x=65+t*540/250,y=210-160*g;d+=path([[x,210],[x,y]],red,4)+`<circle cx="${x}" cy="${y}" r="4" fill="${red}"/>`+txt(x+9,y-8,g.toFixed(2))+txt(x,227,t+'','text-anchor="middle"');}
  d+=txt(336,250,'Delay (ms)','text-anchor="middle"');h=260;
 }
 if(j===3){
  const box=(x,y,w,h,t,sub)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#f5f5f5" stroke="#a5a5a5"/>`+txt(x+w/2,y+22,t,'text-anchor="middle" font-weight="bold"')+(sub?txt(x+w/2,y+38,sub,'text-anchor="middle"'):'');
  const arr=pts=>path(pts,ink,1.6)+(()=>{let a=pts.at(-2),b=pts.at(-1),q=Math.atan2(b[1]-a[1],b[0]-a[0]);return path([[b[0]-7*Math.cos(q-.55),b[1]-7*Math.sin(q-.55)],b,[b[0]-7*Math.cos(q+.55),b[1]-7*Math.sin(q+.55)]],ink,1.6)})();
  d+=box(15,28,120,52,'Source A','Track')+box(15,117,120,52,'Source B','Track')+box(197,72,120,52,'Bus','Sum → EQ')+box(386,153,125,52,'FX return','Wet-only')+box(526,72,105,52,'Master','Output');
  d+=arr([[135,54],[164,54],[164,98],[197,98]])+arr([[135,143],[164,143],[164,98],[197,98]])+arr([[317,98],[526,98]])+arr([[345,98],[345,179],[386,179]])+arr([[511,179],[578,179],[578,124]]);
  d+=`<circle cx="345" cy="98" r="4" fill="${red}"/>`+txt(420,86,'Dry path','text-anchor="middle"')+txt(356,145,'Send')+txt(540,195,'Wet path','text-anchor="middle"');h=225;
 }
 if(j===4){
  const env=t=>1+.5*Math.cos(2*Math.PI*2*t);
  d+=txt(52,18,'Amplitude-modulated waveform · 20 ms')+frame(52,26,620,121)+line(52,74,620,74,'#ddd');
  d+=curve(t=>74-29*env(t)*Math.cos(2*Math.PI*8.8*t),52,620,red,1.6);
  d+=curve(t=>74-29*env(t),52,620,blue,1.5,'4 3')+curve(t=>74+29*env(t),52,620,blue,1.5,'4 3');
  for(let t=0;t<=20;t+=5)d+=txt(52+t*568/20,136,t+' ms','text-anchor="middle"');
  d+=txt(52,161,'Ideal line spectrum · relative amplitude')+frame(52,172,620,244);
  for(const [f,a] of [[340,.25],[440,1],[540,.25]]){let x=52+(f-240)*568/400,y=244-62*a;d+=path([[x,244],[x,y]],red,4)+txt(x,y-5,a.toFixed(2),'text-anchor="middle"')+txt(x,261,f+' Hz','text-anchor="middle"');}h=275;
 }
 if(j===5){
  const xf=v=>62+(v+48)/48*555,yf=v=>222-(v+48)/48*188;
  d+=txt(10,17,'Output level (dBFS)')+frame(62,34,617,222);
  for(const v of [-48,-36,-24,-12,0]){d+=line(xf(v),34,xf(v),222,'#ddd')+line(62,yf(v),617,yf(v),'#ddd')+txt(xf(v),238,v,'text-anchor="middle"')+txt(54,yf(v)+4,v,'text-anchor="end"');}
  d+=path([[xf(-48),yf(-48)],[xf(0),yf(0)]],'#777',2,'5 4')+path([[xf(-48),yf(-48)],[xf(-18),yf(-18)],[xf(0),yf(-13.5)]],red,3);
  d+=line(xf(-18),yf(-18),xf(-18),222,'#999','4 3')+txt(xf(-18)-8,yf(-18)-9,'T = −18 dBFS','text-anchor="end"')+legend(277,18,'Unity gain','#777','5 4')+legend(434,18,'4:1 compression',red)+txt(340,257,'Input level (dBFS)','text-anchor="middle"');h=270;
 }
 return `<svg viewBox="0 0 640 ${h}" role="img" aria-label="${dspNotes[j][6]}">${d}</svg>`;
}

$('hero-wave').innerHTML='<g transform="scale(2.5 2)">'+diagram('phase').replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</g>';
modules.forEach(([name,intro,items],i)=>{const s=document.createElement('section');s.id='module-'+i;s.innerHTML=`<small>0${i+1} / ${['ACOUSTICS','DIGITAL AUDIO','SIGNAL PROCESSING'][i]}</small><h2>${name}</h2><p>${intro}</p><div class="tiles"></div><article class="detail" hidden></article>`;const detail=s.querySelector('article');items.forEach(([title,kind,overview,formula,exercise],j)=>{const b=document.createElement('button');b.className='tile';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',`detail-${i}`);detail.id=`detail-${i}`;b.innerHTML=diagram(kind)+`<strong>${title}</strong><span>Explore →</span>`;b.onclick=()=>{const was=b.getAttribute('aria-expanded')==='true';s.querySelectorAll('button').forEach(x=>x.setAttribute('aria-expanded','false'));detail.hidden=was;if(!was){b.setAttribute('aria-expanded','true');detail.innerHTML=`<small>0${i+1}.0${j+1} / CONCEPT NOTE</small><h3>${title}</h3><h4>Overview</h4><p>${overview}</p><h4>Visual representation</h4><div style="max-width:320px">${diagram(kind)}</div><h4>Mathematical foundations</h4><div class="formula">${formula}</div><h4>Try it in REAPER</h4><p>${exercise}</p>`;if(i>=0&&i<=2){const [principle,math,example,experiment,steps,check,caption]=[acousticNotes,digitalNotes,dspNotes][i][j];detail.innerHTML=`<small>0${i+1}.${String(j+1).padStart(2,'0')} / CONCEPT NOTE</small><h3>${title}</h3><h4>Overview</h4><p>${overview}</p><h4>${["Physical principle","Digital principle","Processing principle"][i]}</h4><p>${principle}</p><h4>Visual representation</h4><figure class="lesson-figure">${i===0?acousticDiagram(j):i===1?digitalDiagram(j):dspDiagram(j)}<figcaption>${caption}</figcaption></figure><h4>Mathematical foundations</h4><div class="formula">${math}</div><h4>Worked example</h4><p>${example}</p><h4>Listen &amp; experiment</h4><p>${experiment}</p>${i===0?'<p><a href="#waveform-lab">Open Waveform Explorer →</a>'+((j===2||j===3)?' · <a href="#additive-lab">Open Additive Synthesis Lab →</a>':'')+((j===2)?' · <a href="#spectrum-lab">Open Spectrum &amp; Spectrogram Lab →</a>':'')+'</p>':i===1?'<p><a href="#sampling-lab">Open Sampling, Quantization &amp; Aliasing Lab →</a></p>':i===2&&j===0?'<p><a href="#filter-lab">Open Filter Playground →</a></p>':i===2&&j===1?'<p><a href="#spectrum-lab">Open Spectrum &amp; Spectrogram Lab →</a></p>':''}<h4>Try it in REAPER</h4><ol>${steps.map(x=>`<li>${x}</li>`).join('')}</ol><details><summary>Check your understanding</summary><p>${check}</p></details><h4>Related concepts</h4><p>${items.filter((_,k)=>k!==j).map(x=>x[0]).join(' · ')}</p><h4>Further reading</h4><p><a href="https://www.dspguide.com/">The Scientist and Engineer’s Guide to Digital Signal Processing</a> · <a href="https://www.reaper.fm/userguide.php">REAPER User Guide</a></p>`;}detail.scrollIntoView({block:'nearest'});}};s.querySelector('.tiles').append(b)});$('modules').append(s)});
let ctx,osc,gain,wavePending=false,waveRequest=0;window.dcsGetAudioContext=()=>ctx||(ctx=new (window.AudioContext||window.webkitAudioContext)());function val(){return [+ $('freq').value,+$('amp').value,+$('phase').value,$('type').value]};function wave(t,k){return k==='sine'?Math.sin(2*Math.PI*t):k==='triangle'?2/Math.PI*Math.asin(Math.sin(2*Math.PI*t)):k==='square'?(Math.sin(2*Math.PI*t)>=0?1:-1):2*(t-Math.floor(t+.5));}
function draw(){const [f,a,ph,k]=val();$('fv').textContent=f+' Hz';$('av').textContent=a.toFixed(2);$('pv').textContent=ph+'°';let g='';for(let i=0;i<=4;i++){g+=`<path d="M40 ${20+i*35}H580 M${40+i*135} 20V160" stroke="#ddd"/><text x="${40+i*135}" y="180" text-anchor="middle" font-size="11">${i*5}</text>`}g+='<text x="310" y="196" text-anchor="middle" font-size="11">Time (ms)</text><text x="5" y="24" font-size="11">1</text><text x="5" y="94" font-size="11">0</text><text x="5" y="164" font-size="11">−1</text>';let d=Array.from({length:1601},(_,i)=>`${i?'L':'M'}${40+i/1600*540},${90-70*a*wave(i/1600*.02*f+ph/360,k)}`).join(' ');$('plot').innerHTML=g+`<path d="${d}" stroke="${red}" stroke-width="1.6" fill="none"/>`;$('metrics').textContent=`Period: ${(1000/f).toFixed(2)} ms · Wavelength in air: ${(343/f).toFixed(2)} m · Relative peak level: ${a? (20*Math.log10(a)).toFixed(1):'−∞'} dB`;if(osc){osc.type=k;osc.frequency.setTargetAtTime(f,ctx.currentTime,.02);gain.gain.setTargetAtTime(a*.04,ctx.currentTime,.02)}}
function stop(){waveRequest++;wavePending=false;if(osc){const o=osc,g=gain;g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,.015);o.stop(ctx.currentTime+.08);o.onended=()=>{o.disconnect();g.disconnect();};osc=null;}$('play').textContent='Play tone';$('play').setAttribute('aria-pressed','false');}
$('play').onclick=async()=>{if(osc||wavePending){stop();return;}window.dispatchEvent(new Event('dcs:stop:additive'));window.dispatchEvent(new Event('dcs:stop:sampling'));window.dispatchEvent(new Event('dcs:stop:filter'));window.dispatchEvent(new Event('dcs:stop:spectrum'));const request=++waveRequest;wavePending=true;$('play').textContent='Cancel';try{ctx=window.dcsGetAudioContext();await ctx.resume();if(request!==waveRequest)return;wavePending=false;const [f,a,,k]=val();osc=ctx.createOscillator();gain=ctx.createGain();osc.type=k;osc.frequency.value=f;gain.gain.value=0;osc.connect(gain);gain.connect(ctx.destination);osc.start();gain.gain.setTargetAtTime(a*.04,ctx.currentTime,.02);$('play').textContent='Stop tone';$('play').setAttribute('aria-pressed','true');}catch(e){if(request!==waveRequest)return;stop();alert('Audio playback is unavailable in this browser or embedded context.')}};
window.addEventListener('dcs:stop:waveform',stop);['freq','amp','phase','type'].forEach(id=>$(id).addEventListener('input',draw));$('reset').onclick=()=>{stop();$('freq').value=220;$('amp').value=.8;$('phase').value=0;$('type').value='sine';draw()};document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pagehide',stop);draw();
