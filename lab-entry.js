
(function(){
  var ROUTE='physics/u3/l1', ID='fl-entry-card';
  var CSS='#fl-entry-card{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9998;display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:999px;background:linear-gradient(135deg,#12224a,#0b1a3a);border:1px solid rgba(212,175,55,.55);box-shadow:0 8px 24px rgba(0,0,0,.35);color:#eaf0ff;font-family:inherit;max-width:calc(100vw - 24px)}'
    +'#fl-entry-card .fl-k{font-size:11px;color:#d4af37;font-weight:700;white-space:nowrap}'
    +'#fl-entry-card a.fl-b{display:inline-block;background:#d4af37;color:#0b1a3a;font-weight:800;text-decoration:none;padding:8px 14px;border-radius:999px;font-size:13px;white-space:nowrap}'
    +'@media(max-width:430px){#fl-entry-card .fl-k{font-size:10px}#fl-entry-card a.fl-b{font-size:12px;padding:7px 12px}}';
  function routeOk(){var h=(location.hash||'').replace(/^#\/?/,'');return h.indexOf(ROUTE)===0}
  function style(){if(document.getElementById('fl-entry-style'))return;var s=document.createElement('style');s.id='fl-entry-style';s.textContent=CSS;document.head.appendChild(s)}
  function tick(){
    var existing=document.getElementById(ID);
    if(!routeOk()){if(existing)existing.remove();return}
    style();
    if(existing&&document.body.contains(existing))return;
    var card=document.createElement('div');
    card.id=ID;
    card.innerHTML='<span class="fl-k">معمل علمنا · تجربة فاراداي</span>'
      +'<a class="fl-b" href="/lab/faraday.html">جرّب بنفسك</a>';
    var root=document.getElementById('root')||document.body;
    var nodes=root.querySelectorAll('*'),target=null,best=1e9;
    for(var i=0;i<nodes.length;i++){
      var e=nodes[i];
      if((e.textContent||'').indexOf('فيديوهات')>-1&&e.children.length<best){target=e;best=e.children.length;}
    }
    if(target&&target.parentElement){target.parentElement.appendChild(card);return;}
    var host=document.querySelector('main')||document.body;
    host.insertBefore(card, host.firstChild);
  }
  window.addEventListener('hashchange', function(){setTimeout(tick,350)});
  setInterval(tick, 1200);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
})();
