(function(){
  var MASTERY=2;
  var ICO_EMPTY='<svg class="ico" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#d4af37" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-7"/><path d="M12 14c0-3.3 2.4-6 6-6.5-.4 3.9-2.7 6.3-6 6.5z"/><path d="M12 16c0-2.6-1.9-4.7-4.8-5.1.3 3.1 2.1 5 4.8 5.1z"/></svg>';
  var ICO_DONE='<svg class="ico" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#d4af37" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2" fill="#d4af37" stroke="none"/></svg>';

  var app=document.getElementById('app');
  function san(t){
    return String(t||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff<>"'`\\{}\[\]$%&=]/g,'').replace(/\s+/g,' ').slice(0,40).trim();
  }
  function student(){
    try{var s=JSON.parse(localStorage.getItem('hz-student-v1')||'null');return s&&s.name?san(s.name):null}catch(e){return null}
  }
  function mistakes(name){
    try{var a=JSON.parse(localStorage.getItem('hz-mistakes-v1:'+name)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}
  }
  function mkey(name){return 'hz-practice-v1:'+name}
  function loadState(name){
    try{var s=JSON.parse(localStorage.getItem(mkey(name))||'null');if(s&&typeof s==='object'){s.m=s.m||{};s.s=s.s||{};return s}}catch(e){}
    return {m:{},s:{},ts:0};
  }
  function saveState(name,st){
    st.ts=Date.now();
    try{localStorage.setItem(mkey(name),JSON.stringify(st))}catch(e){}
  }
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  var params=new URLSearchParams(location.search);
  var scopeLesson=params.get('lesson')||'';
  var name=student();

  if(!name){
    app.innerHTML='<div class="card"><h1>محتاج تدخل باسمك الأول</h1><p class="lead">التدريب بيشتغل على أخطائك انت، فاختار اسمك من الصفحة الرئيسية الأول.</p><a class="btn" href="/">الصفحة الرئيسية</a></div>';
    return;
  }

  var bank=window.hzBank;
  var CON={}; bank.concepts.forEach(function(c){CON[c.id]=c});
  var all=mistakes(name);
  var mapped=[]; var unmapped=0;
  all.forEach(function(m){
    var q=window.hzQuestionFor(m.q,m.opts);
    if(q){mapped.push({m:m,q:q})}else{unmapped++}
  });
  if(scopeLesson){
    mapped=mapped.filter(function(x){return window.hzNorm(x.q.l).indexOf(window.hzNorm(scopeLesson))>-1});
  }
  var counts={};
  mapped.forEach(function(x){counts[x.q.c]=(counts[x.q.c]||0)+1});

  var st=loadState(name);
  var missedIds={}; mapped.forEach(function(x){missedIds[x.q.id]=1});

  function conceptsWithMistakes(){
    return Object.keys(counts).sort(function(a,b){return counts[b]-counts[a]});
  }
  function poolFor(cid){
    return bank.questions.filter(function(q){return q.c===cid && !missedIds[q.id] && !st.s[q.id]});
  }
  function masteredCount(){return Object.keys(st.m).length}
  function nextConcept(){
    var list=conceptsWithMistakes();
    for(var i=0;i<list.length;i++){
      if(st.m[list[i]]) continue;
      if(poolFor(list[i]).length) return list[i];
    }
    for(var j=0;j<list.length;j++){ if(!st.m[list[j]]) return list[j]; }
    return null;
  }

  var active=null, current=null, picked=-1, streak=0;

  function shuffle(q){
    var seed=0; for(var i=0;i<q.id.length;i++) seed=(seed*31+q.id.charCodeAt(i))|0;
    function rnd(){ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff }
    var idx=[0,1,2,3];
    for(var k=idx.length-1;k>0;k--){var j=Math.floor(rnd()*(k+1));var t=idx[k];idx[k]=idx[j];idx[j]=t}
    return {opts:idx.map(function(i){return q.o[i]}),correctAt:idx.indexOf(q.a)};
  }

  function pick(){
    active=nextConcept();
    if(!active){ current=null; render(); return }
    var pool=poolFor(active);
    current=pool[Math.floor(Math.random()*pool.length)];
    picked=-1; streak=0;
    render();
  }

  function answer(i){
    if(picked>-1) return;
    picked=i;
    var view=shuffle(current);
    var right=(i===view.correctAt);
    if(right){
      streak++;
      if(streak>=MASTERY){ st.m[active]=Date.now(); }
    }else{
      streak=0;
    }
    st.s[current.id]=Date.now();
    saveState(name,st);
    render();
  }

  function render(){
    var head='<h1>تدريب على أضعف نقطة عندك</h1><p class="lead">'+
      (scopeLesson?('أسئلة من: '+esc(scopeLesson)+' — '):'')+
      'الأسئلة اللي غلطت فيها بس، وكل سؤال بيجيب الفكرة اللي وراه.</p>';

    if(!mapped.length){
      app.innerHTML=head+'<div class="card done"><div class="big">'+ICO_EMPTY+'</div><p><b>مفيش أخطاء هنا لسه.</b></p><p class="small">'+
        (scopeLesson?'حل أسئلة الدرس ده الأول، وأي غلطة هتظهر هنا كتدريب.':'حل أي اختبار أو درس، وأي غلطة هتظهر هنا كتدريب مركّز على الفكرة نفسها.')+
        '</p><a class="btn" href="/#/quizzes">روح للاختبارات</a><a class="btn ghost" href="/#/mistakes">أخطائي</a></div>';
      return;
    }

    if(!active && !current){
      app.innerHTML=head+'<div class="card done"><div class="big">'+ICO_DONE+'</div><p><b>خلصت كل النقط اللي عندك أخطاء فيها.</b></p>'+
        '<p class="small">اتقنت '+masteredCount()+' نقطة. لو غلطت في حاجة جديدة هترجع هنا لوحدها.</p>'+
        '<a class="btn" href="/#/mistakes">أخطائي</a><a class="btn ghost" href="/#/quizzes">اختبار جديد</a></div>';
      return;
    }

    var c=CON[active];
    var pool=poolFor(active);
    var mcount=counts[active]||0;
    var out=head;

    out+='<div class="card concept"><div class="k">النقطة اللي بتشتغل عليها</div><div class="n">'+esc(c.n)+'</div>'+
      '<div class="i">'+esc(c.i)+'</div><div class="meta">'+
      '<span class="chip">غلطت فيها <b>'+mcount+'</b> مرة</span>'+
      '<span class="chip">فاضل <b>'+pool.length+'</b> سؤال</span>'+
      '<span class="chip">إتقان <b>'+Math.min(streak,MASTERY)+'/'+MASTERY+'</b></span>'+
      '<span class="chip">اتقنت <b>'+masteredCount()+'</b> نقطة</span></div></div>';

    if(!current){
      out+='<div class="card done"><p><b>'+esc(c.n)+'</b> خلصت أسئلتها.</p>'+
        '<p class="small">لو عايز نقطة تانية من أخطائك، دوس زرار «النقطة اللي بعدها».</p>'+
        '<button class="btn" id="nextConcept">النقطة اللي بعدها</button></div>';
      app.innerHTML=out;
      document.getElementById('nextConcept').onclick=function(){ st.m[active]=st.m[active]||Date.now(); saveState(name,st); active=null; pick(); };
      return;
    }

    var view=shuffle(current);
    out+='<div class="card"><div class="q">'+esc(current.q)+'</div>';
    view.opts.forEach(function(o,i){
      var cls='opt';
      if(picked>-1){
        if(i===view.correctAt) cls+=' ok';
        else if(i===picked) cls+=' bad';
      }
      out+='<button class="'+cls+'" data-i="'+i+'"'+(picked>-1?' disabled':'')+'>'+esc(o)+'</button>';
    });
    if(picked>-1){
      var right=(picked===view.correctAt);
      out+='<div class="fb '+(right?'ok':'bad')+'"><div class="h">'+(right?'إجابة صح':'إجابة غلط — الصح: '+esc(view.opts[view.correctAt]))+'</div>';
      if(current.s&&current.s.length){ out+='<ul class="steps">'+current.s.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul>' }
      out+='</div>';
      if(st.m[active]){ out+='<p class="small">اتقنت النقطة دي، هنروح للي بعدها.</p><button class="btn" id="go">النقطة اللي بعدها</button>' }
      else { out+='<button class="btn" id="go">السؤال اللي بعده</button>' }
      out+='<button class="btn ghost" id="skip">غيّر النقطة</button>';
    }
    out+='</div>';
    if(unmapped){ out+='<p class="small">فيه '+unmapped+' سؤال من أخطائك مش من بنك التدريب ده، فمش داخل هنا.</p>' }
    app.innerHTML=out;

    Array.prototype.forEach.call(document.querySelectorAll('.opt'),function(b){
      b.onclick=function(){ answer(parseInt(b.getAttribute('data-i'),10)) };
    });
    var g=document.getElementById('go');
    if(g) g.onclick=function(){
      if(st.m[active]){ active=null; pick(); return }
      current=null; picked=-1;
      var pool2=poolFor(active);
      if(!pool2.length){ render(); return }
      current=pool2[Math.floor(Math.random()*pool2.length)];
      render();
    };
    var s=document.getElementById('skip');
    if(s) s.onclick=function(){ active=null; current=null; pick(); };
  }

  pick();
})();
