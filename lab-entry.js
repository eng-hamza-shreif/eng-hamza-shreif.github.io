(function(){
  var ROUTE='physics/u3/l1', ID='fl-entry-card';
  var CSS='#fl-entry-card{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,#12224a,#0b1a3a);border:1px solid rgba(212,175,55,.45);border-right:4px solid #d4af37;color:#eaf0ff;font-family:inherit}'
    +'#fl-entry-card .fl-k{font-size:11px;color:#d4af37;font-weight:700;margin-bottom:3px}'
    +'#fl-entry-card .fl-t{font-size:15px;font-weight:800;color:#fff;line-height:1.4}'
    +'#fl-entry-card a.fl-b{display:inline-block;background:#d4af37;color:#0b1a3a;font-weight:800;text-decoration:none;padding:8px 14px;border-radius:999px;font-size:13px;white-space:nowrap}'
    +'@media(max-width:430px){#fl-entry-card{padding:11px 12px}#fl-entry-card .fl-t{font-size:14px}#fl-entry-card a.fl-b{font-size:12px;padding:7px 12px}}';
  function routeOk(){var h=(location.hash||'').replace(/^#\/?/,'');return h.indexOf(ROUTE)===0}
  function style(){if(document.getElementById('fl-entry-style'))return;var s=document.createElement('style');s.id='fl-entry-style';s.textContent=CSS;document.head.appendChild(s)}
  function make(){
    var card=document.createElement('div');
    card.id=ID;
    card.innerHTML='<div><div class="fl-k">معمل علمنا · تجربة فاراداي</div>'
      +'<div class="fl-t">جرّب قانون فاراداي بإيدك</div></div>'
      +'<a class="fl-b" href="/lab/faraday.html">افتح التجربة</a>';
    return card;
  }
  function anchor(){
    var fr=document.querySelectorAll('iframe[src*=youtube]');
    for(var k=0;k<fr.length;k++){
      var b=fr[k],u=0;
      while(b&&b.parentElement&&u<2&&b.parentElement.id!=='root'){b=b.parentElement;u++}
      if(b&&b.parentElement&&b.parentElement.id!=='root')return b;
    }
    var nodes=document.querySelectorAll('div,section,button,a,span');
    var p=null,best=1e9;
    for(var i=0;i<nodes.length;i++){
      var t=nodes[i].textContent||'';
      if(t.indexOf('اضغط لتشغيل الفيديو')>-1&&t.length<best){p=nodes[i];best=t.length}
    }
    if(!p)return null;
    var box=p,up=0;
    while(box&&box.parentElement&&up<2&&box.parentElement.id!=='root'){box=box.parentElement;up++}
    return (box&&box.parentElement&&box.parentElement.id!=='root')?box:null;
  }
  function tick(){
    var existing=document.getElementById(ID);
    if(!routeOk()){if(existing)existing.remove();return}
    style();
    var a=anchor();
    if(!a){if(existing)existing.remove();return}
    if(existing&&existing.parentElement===a.parentElement&&existing.nextElementSibling===a)return;
    if(existing)existing.remove();
    a.parentElement.insertBefore(make(),a);
  }
  window.addEventListener('hashchange',function(){setTimeout(tick,350)});
  setInterval(tick,1200);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
})();
