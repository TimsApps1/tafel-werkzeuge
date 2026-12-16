/* Hinweis „Neue Version verfügbar“: Das iPad hält Seiten bis zu 10 Minuten im Zwischenspeicher.
   Dieses Skript fragt beim Öffnen, alle 5 Minuten und beim Zurückkehren zur App nach der
   aktuellen Version. Ist eine neuere da, erscheint oben ein Hinweis mit Knopf „Aktualisieren“.
   Bei jeder Änderung: V hier und "v" in version.json um 1 erhöhen. */
(function(){
  const V=6;
  const base=new URL('..',document.currentScript.src);
  let box=null,hidden=false;
  async function refresh(){
    box.querySelector('b').textContent='Wird aktualisiert …';
    try{
      await Promise.all([location.href,new URL('assets/style.css',base),new URL('assets/ruhe.js',base),new URL('assets/update.js',base)]
        .map(u=>fetch(u,{cache:'reload'}).catch(()=>{})));
    }catch(e){}
    location.reload();
  }
  function show(v){
    if(box||hidden)return;
    box=document.createElement('div');box.setAttribute('role','status');
    box.style.cssText='position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:99;display:flex;align-items:center;gap:8px;white-space:nowrap;max-width:calc(100vw - 8px);padding:4px 4px 4px 12px;border-radius:12px;border:2px solid #ffb000;background:#1c1e21;color:#eceae4;font:600 14px/1.2 Barlow,system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.6)';
    box.innerHTML='<b style="color:#ffb000">'+(innerWidth<520?'Neue Version':'Neue Version verfügbar')+'</b>'
      +'<button style="min-height:34px;padding:0 12px;border-radius:8px;border:0;background:#ffb000;color:#111;font:700 14px Barlow,system-ui,sans-serif;cursor:pointer">Aktualisieren</button>'
      +'<button aria-label="Später" style="min-height:34px;min-width:34px;border-radius:8px;border:2px solid #33363b;background:transparent;color:#9a9da3;font:600 18px Barlow,system-ui,sans-serif;cursor:pointer">✕</button>';
    const [up,later]=box.querySelectorAll('button');
    up.onclick=refresh;
    later.onclick=()=>{box.remove();box=null;hidden=true;setTimeout(()=>hidden=false,30*60000)};
    document.body.appendChild(box);
  }
  async function check(){
    try{
      const r=await fetch(new URL('version.json',base),{cache:'no-store'});
      const v=(await r.json()).v;
      if(v>V)show(v);
    }catch(e){}
  }
  check();
  setInterval(check,5*60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
})();
