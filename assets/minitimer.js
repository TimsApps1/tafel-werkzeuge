/* Mini-Timer: blendet einen kleinen Countdown in ein anderes Werkzeug ein.
   Einbinden: <script src="../assets/minitimer.js"></script> am Ende von <body>.
   Braucht ein Element #stage (Anzeige) und ein <aside> (Bedienung).
   Meldet das Ende mit dem Ereignis "minitimer:done" auf document. */
{
const stage=document.getElementById('stage'),aside=document.querySelector('aside');
if(stage&&aside){
const css=document.createElement('style');
css.textContent=`
#mt{position:absolute;top:16px;right:16px;z-index:3;display:none;align-items:center;gap:12px;padding:10px 16px;background:rgba(11,12,13,.85);border:2px solid #33363b;border-radius:12px}
#mt.on{display:flex}
#mt svg{width:clamp(38px,5vw,60px);height:clamp(38px,5vw,60px);transform:rotate(-90deg)}
#mt circle{fill:none;stroke-width:5}
#mtTrack{stroke:#2a2d31}#mtProg{stroke:#ffb000;stroke-linecap:round}
#mtTime{font:800 clamp(34px,5vw,64px)/1 "Barlow Condensed",sans-serif;font-variant-numeric:tabular-nums;color:#eceae4}
#mt.last #mtProg{stroke:#e3132b}#mt.last #mtTime{color:#e3132b}
#mt.done{border-color:#e3132b;animation:mtblink .5s steps(2) 6}
@keyframes mtblink{50%{background:#8a0716}}
.mtPre{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
@media(prefers-reduced-motion:reduce){#mt.done{animation:none}}`;
document.head.appendChild(css);

const box=document.createElement('div');box.id='mt';
box.innerHTML='<svg viewBox="0 0 50 50" aria-hidden="true"><circle id="mtTrack" cx="25" cy="25" r="21"/><circle id="mtProg" cx="25" cy="25" r="21"/></svg><div id="mtTime">00:00</div>';
stage.appendChild(box);

const ui=document.createElement('div');
ui.style.cssText='display:flex;flex-direction:column;gap:10px';
ui.innerHTML=`<h2>Timer dazu</h2>
<div class="mtPre">${[3,5,10,15,20,30].map(m=>`<button data-m="${m}">${m} Min</button>`).join('')}</div>
<div class="row"><button id="mtGo">Start</button><button id="mtOff">Ausblenden</button></div>
<label style="flex-direction:row;align-items:center;gap:10px;font-weight:400"><input type="checkbox" id="mtStop" checked style="width:22px;height:22px"> Lärmampel pausiert, wenn die Zeit um ist</label>`;
const hint=aside.querySelector('#hint,.hint');
hint?aside.insertBefore(ui,hint):aside.appendChild(ui);

const $=id=>document.getElementById(id),C=2*Math.PI*21;
$('mtProg').style.strokeDasharray=C;
let total=0,left=0,endAt=0,tick=0,ctx;
const fmt=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function draw(){
  $('mtTime').textContent=fmt(left);
  $('mtProg').style.strokeDashoffset=total?C*(1-left/total):0;
  box.classList.toggle('last',left<=60&&left>0&&total>60);
  $('mtGo').textContent=tick?'Pause':left>0&&left<total?'Weiter':'Start';
}
function stop(){clearInterval(tick);tick=0}
function start(){
  if(!total)return;if(left<=0)left=total;
  box.classList.remove('done');endAt=performance.now()+left*1000;
  tick=setInterval(()=>{left=(endAt-performance.now())/1000;if(left<=0){left=0;stop();done()}draw()},200);draw();
}
function done(){
  box.classList.add('done');
  try{ctx=ctx||new AudioContext();const t=ctx.currentTime,g=ctx.createGain();g.connect(ctx.destination);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+3);[220,331,554].forEach(f=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+3)})}catch(e){}
  document.dispatchEvent(new CustomEvent('minitimer:done',{detail:{pause:$('mtStop').checked}}));
}
ui.querySelector('.mtPre').addEventListener('click',e=>{const m=e.target.dataset.m;if(!m)return;stop();total=left=m*60;box.classList.add('on');box.classList.remove('done');draw();start()});
$('mtGo').addEventListener('click',()=>{try{ctx=ctx||new AudioContext();ctx.resume()}catch(e){}if(!total)return;box.classList.add('on');tick?(stop(),draw()):start()});
$('mtOff').addEventListener('click',()=>{stop();total=left=0;box.classList.remove('on','done','last');draw()});
draw();
}
}
