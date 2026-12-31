(()=>{'use strict';
const root=document.getElementById('diffusion'); if(!root)return;
const figures=[
['Crossfade','Fondu enchaîné','Overlap two groups smoothly.','Connect spatial planes.'],
['Unmasking','Démasquage','Reduce surrounding groups.','Reveal a location.'],
['Accentuation','Accentuation','Raise selected gains above a stable base.','Highlight a phrase.'],
['Scintillation','Scintillement','Brief irregular accents over sustained channels.','Animate texture.'],
['Oscillation','Oscillation','Alternate rapidly and regularly.','Build agitation.'],
['Rocking','Balancement','Alternate slowly.','Suggest dialogue or lullaby.'],
['Wave','Vague','Move along a line and return.','Articulate moving mass.'],
['Rotation','Rotation','Crossfade around a circular array.','Reinforce circular motion.'],
['Spiral','Spirale','Accelerate a rotation toward a destination.','Prepare a conclusion.'],
['Bounce','Rebond','Jump between distant groups.','Relaunch a gesture.'],
['Insertion / Rupture','Insertion / Rupture','Introduce a contrasting narrow image.','Interrupt an established state.'],
['Appearance / Disappearance','Apparition / Disparition','Switch a group abruptly.','Create surprise.'],
['Explosion','Explosion','Expand suddenly from narrow to surrounding.','Emphasize eruption.'],
['Accumulation','Accumulation','Add groups successively.','Thicken a texture.'],
['Invasion','Envahissement','Accumulate rapidly toward listeners.','Suggest threatening approach.']];
const $=s=>root.querySelector(s), sel=$('#df-figure'), slider=$('#df-time'), speed=$('#df-speed'), play=$('#df-play'), svg=$('#df-map'), meters=$('#df-meters');
figures.forEach((f,i)=>sel.add(new Option(`${i+1}. ${f[0]} — ${f[1]}`,i)));
let t=0,frame=0,last=0,running=false; const spot=(i,p)=>Math.max(0,Math.cos((i-p)*Math.PI/4))**8;
function gain(i,k,t){const alt=(n)=>.5+.5*Math.cos(t*n*Math.PI*2);switch(k){case 0:return (1-t)*spot(i,0)+t*spot(i,4);case 1:return i===0?.8:.8*(1-t);case 2:return .3+.7*Math.sin(Math.PI*t)*spot(i,0);case 3:return .3+.65*Math.max(0,Math.sin(t*83+i*17))**12;case 4:return spot(i,2)*alt(6)+spot(i,6)*(1-alt(6));case 5:return spot(i,2)*alt(1)+spot(i,6)*(1-alt(1));case 6:return spot(i,4*Math.sin(Math.PI*t));case 7:return .15+.85*spot(i,t*8);case 8:return .12+.88*spot(i,t*t*18);case 9:return spot(i,Math.floor(t*4)*4);case 10:return t<.5?.5:spot(i,0);case 11:return t>.3&&t<.7?spot(i,2):0;case 12:return t<.5?spot(i,0):.85;case 13:return t>=Math.min(i,8-i)/5?.75:0;default:return t>=Math.min(i,8-i)/12?.9:0;}}
function draw(){let k=+sel.value,f=figures[k];$('#df-title').textContent=f[0]+' / '+f[1];$('#df-gesture').textContent=f[2];$('#df-function').textContent=f[3];slider.value=t*1000;$('#df-position').textContent=Math.round(t*100)+'%';let g=Array.from({length:8},(_,i)=>gain(i,k,t));svg.innerHTML='<circle cx="160" cy="140" r="105" fill="none" stroke="#ccc" stroke-dasharray="4 4"/><text x="160" y="15" text-anchor="middle">FRONT</text><text x="160" y="144" text-anchor="middle">Audience</text>'+g.map((v,i)=>{let x=160+105*Math.sin(i*Math.PI/4),y=140-105*Math.cos(i*Math.PI/4);return `<line x1="160" y1="140" x2="${x}" y2="${y}" stroke="#b51232" stroke-width="${v*5}" opacity="${v*.6}"/><circle cx="${x}" cy="${y}" r="${9+v*12}" fill="#b51232" opacity="${.12+v*.5}"/><rect x="${x-9}" y="${y-6}" width="18" height="12" rx="2" fill="${v>.05?'#b51232':'#888'}"/><text x="${x}" y="${y+23}" text-anchor="middle" font-size="10">${i+1}</text>`}).join('');meters.innerHTML=g.map((v,i)=>`<div><small>${i+1}</small><div class="df-track"><div style="height:${v*100}%"></div></div><small>${v.toFixed(2)}</small></div>`).join('');}
function stop(){running=false;cancelAnimationFrame(frame);play.textContent='Animate';}function tick(now){if(!running)return;if(last)t=Math.min(1,t+(now-last)*Number(speed.value)/8000);last=now;draw();if(t>=1)stop();else frame=requestAnimationFrame(tick);}
play.onclick=()=>{if(running){stop();return;}if(t>=1)t=0;last=0;running=true;play.textContent='Pause';frame=requestAnimationFrame(tick);};$('#df-reset').onclick=()=>{stop();t=0;draw();};sel.onchange=()=>{stop();t=0;draw();};slider.oninput=()=>{stop();t=+slider.value/1000;draw();};draw();
})();
