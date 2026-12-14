/* Ruhiger Hintergrund für Arbeitsphasen: Zellen, Moleküle, DNA und Bläschen,
   die langsam schweben. Einbinden:
     <script src="../assets/ruhe.js"></script>
     Ruhe.mount(element)   // legt eine Leinwand hinter den Inhalt von element
   element braucht position:relative; der übrige Inhalt z-index:1. */
window.Ruhe={mount(host){
  const cv=document.createElement('canvas');
  cv.className='ruhe';cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';
  host.prepend(cv);
  const g=cv.getContext('2d'),R=Math.random,TAU=Math.PI*2;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W=0,H=0,dpr=1,items=[],bubbles=[],t0=performance.now(),last=0;

  function seed(){
    const n=Math.max(4,Math.round(W*H/160000));
    items=[];
    for(let i=0;i<n;i++)items.push({k:'cell',x:R()*W,y:R()*H,r:30+R()*55,vx:(R()-.5)*6,vy:(R()-.5)*6,ph:R()*TAU,dots:Array.from({length:4},()=>[R()*TAU,.3+R()*.45,2+R()*3])});
    for(let i=0;i<n+2;i++)items.push({k:R()<.5?'benzol':'molekuel',x:R()*W,y:R()*H,r:18+R()*22,vx:(R()-.5)*8,vy:(R()-.5)*8,a:R()*TAU,va:(R()-.5)*.12,atoms:Array.from({length:3+Math.floor(R()*2)},(_,j)=>[j*TAU/3.3+R()*.4,.8+R()*.5])});
    bubbles=Array.from({length:Math.round(n*3)},()=>({x:R()*W,y:R()*H,r:1.5+R()*3.5,v:6+R()*10,ph:R()*TAU}));
  }
  function size(){
    dpr=Math.min(2,window.devicePixelRatio||1);
    W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;
    cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);seed();draw(0);
  }
  const wrap=(o,m)=>{if(o.x<-m)o.x=W+m;if(o.x>W+m)o.x=-m;if(o.y<-m)o.y=H+m;if(o.y>H+m)o.y=-m};

  function cell(o,t){
    const r=o.r*(1+.04*Math.sin(t*.4+o.ph));
    g.beginPath();
    for(let i=0;i<=40;i++){const a=i/40*TAU,w=1+.05*Math.sin(a*3+t*.5+o.ph);g.lineTo(o.x+Math.cos(a)*r*w,o.y+Math.sin(a)*r*w)}
    g.fillStyle='rgba(110,210,180,.07)';g.fill();g.strokeStyle='rgba(130,225,195,.28)';g.lineWidth=2;g.stroke();
    g.beginPath();g.arc(o.x+r*.15,o.y-r*.1,r*.32,0,TAU);g.fillStyle='rgba(150,120,220,.16)';g.fill();g.strokeStyle='rgba(170,150,235,.3)';g.lineWidth=1.5;g.stroke();
    g.fillStyle='rgba(180,240,210,.25)';
    for(const[a,d,s]of o.dots){g.beginPath();g.arc(o.x+Math.cos(a+t*.05)*r*d,o.y+Math.sin(a+t*.05)*r*d,s,0,TAU);g.fill()}
  }
  function benzol(o){
    g.save();g.translate(o.x,o.y);g.rotate(o.a);
    g.beginPath();for(let i=0;i<=6;i++){const a=i*TAU/6;g.lineTo(Math.cos(a)*o.r,Math.sin(a)*o.r)}
    g.strokeStyle='rgba(150,190,255,.32)';g.lineWidth=2;g.stroke();
    g.beginPath();g.arc(0,0,o.r*.55,0,TAU);g.strokeStyle='rgba(150,190,255,.22)';g.stroke();
    g.restore();
  }
  function molekuel(o){
    g.save();g.translate(o.x,o.y);g.rotate(o.a);
    g.strokeStyle='rgba(200,210,230,.25)';g.lineWidth=2.5;
    for(const[a,d]of o.atoms){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*o.r*d,Math.sin(a)*o.r*d);g.stroke()}
    const ball=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()};
    ball(0,0,o.r*.32,'rgba(90,90,100,.45)');
    o.atoms.forEach(([a,d],j)=>ball(Math.cos(a)*o.r*d,Math.sin(a)*o.r*d,o.r*.22,j?'rgba(230,235,245,.35)':'rgba(230,80,90,.4)'));
    g.restore();
  }
  function dna(t){
    const y0=H*.82,amp=Math.min(38,H*.05),len=W*1.1,step=18,k=TAU/220,sh=t*.25;
    for(let x=-W*.05;x<len;x+=step){
      const a=x*k+sh,y1=y0+Math.sin(a)*amp,y2=y0-Math.sin(a)*amp,front=Math.cos(a)>0;
      g.strokeStyle='rgba(160,200,230,.13)';g.lineWidth=2;g.beginPath();g.moveTo(x,y1);g.lineTo(x,y2);g.stroke();
      g.fillStyle=front?'rgba(120,220,190,.35)':'rgba(120,220,190,.15)';g.beginPath();g.arc(x,y1,3.2,0,TAU);g.fill();
      g.fillStyle=front?'rgba(240,170,120,.15)':'rgba(240,170,120,.35)';g.beginPath();g.arc(x,y2,3.2,0,TAU);g.fill();
    }
  }
  function draw(dt){
    const t=(performance.now()-t0)/1000;
    const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#0a2327');bg.addColorStop(1,'#0d1a26');
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    const glow=g.createRadialGradient(W*.5,H*.45,0,W*.5,H*.45,Math.max(W,H)*.6);
    glow.addColorStop(0,'rgba(60,140,130,.18)');glow.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=glow;g.fillRect(0,0,W,H);
    dna(t);
    for(const b of bubbles){b.y-=b.v*dt;b.x+=Math.sin(t*.6+b.ph)*.15;if(b.y<-10){b.y=H+10;b.x=R()*W}
      g.beginPath();g.arc(b.x,b.y,b.r,0,TAU);g.strokeStyle='rgba(190,235,245,.22)';g.lineWidth=1;g.stroke()}
    for(const o of items){o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.va)o.a+=o.va*dt;wrap(o,100);
      o.k==='cell'?cell(o,t):o.k==='benzol'?benzol(o):molekuel(o)}
  }
  function frame(now){
    requestAnimationFrame(frame);
    if(still||!cv.offsetParent||document.hidden){last=now;return}
    if(now-last<33)return;
    const dt=Math.min(.1,(now-(last||now))/1000);last=now;draw(dt);
  }
  new ResizeObserver(size).observe(cv);
  requestAnimationFrame(frame);
}};
