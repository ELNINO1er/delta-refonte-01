/* DELTA — comportement partagé (toutes les pages) */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var isFr=document.documentElement.lang==='fr';
  var G=window.gsap, ST=window.ScrollTrigger, hasG=!!(G&&ST)&&!reduce;
  if(hasG){document.documentElement.classList.add('anim');G.registerPlugin(ST);}
  var D=window.Delta=window.Delta||{};D.$=$;D.$$=$$;D.num=function(v){v=String(v);return isFr?v.replace('.',','):v};D.hasG=hasG;D.reduce=reduce;

  /* smooth scroll */
  var lenis=null;
  if(window.Lenis&&!reduce){
    lenis=new Lenis({duration:1.1,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},smoothWheel:true});
    if(hasG){lenis.on('scroll',ST.update);G.ticker.add(function(t){lenis.raf(t*1000)});G.ticker.lagSmoothing(0);}
    else{(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(0);}
  }
  D.lenis=lenis;
  D.scrollTo=function(y){lenis?lenis.scrollTo(y,{duration:1.2}):window.scrollTo({top:y,behavior:reduce?'auto':'smooth'})};
  $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href');if(id.length<2)return;var t=$(id);if(!t)return;e.preventDefault();D.scrollTo(t.getBoundingClientRect().top+scrollY-100)})});
  /* ancre dans l'URL (ex. features.html#gis) */
  if(location.hash.length>1){addEventListener('load',function(){var t=$(location.hash);if(t)setTimeout(function(){D.scrollTo(t.getBoundingClientRect().top+scrollY-100)},350)})}

  /* annonce + barre de progression + ombre du menu */
  var ann=$('#ann'),ax=$('#annx');if(ax)ax.addEventListener('click',function(){ann.style.display='none'});
  var nav=$('#nav'),bar=$('#progress');
  function onScroll(){var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
    if(bar)bar.style.transform='scaleX('+(h>0?y/h:0)+')';
    if(nav)nav.classList.toggle('scrolled',y>10);}
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* méga-menu : survol avec délai (desktop), clic (tactile / mobile) */
  var mis=$$('.mi'),menu=$('#links'),bg=$('#burger'),timer=null,fine=matchMedia('(hover:hover) and (min-width:1001px)');
  function closeAll(except){mis.forEach(function(m){if(m!==except){m.classList.remove('open');var b=$('.ml',m);b&&b.setAttribute('aria-expanded','false')}})}
  function open(m){closeAll(m);m.classList.add('open');$('.ml',m).setAttribute('aria-expanded','true')}
  mis.forEach(function(m){
    var b=$('.ml',m);
    m.addEventListener('mouseenter',function(){if(!fine.matches)return;clearTimeout(timer);open(m)});
    m.addEventListener('mouseleave',function(){if(!fine.matches)return;timer=setTimeout(function(){m.classList.remove('open');b.setAttribute('aria-expanded','false')},140)});
    b.addEventListener('click',function(e){e.stopPropagation();m.classList.contains('open')?(m.classList.remove('open'),b.setAttribute('aria-expanded','false')):open(m)});
    m.addEventListener('focusin',function(){if(fine.matches)open(m)});
  });
  document.addEventListener('click',function(e){if(!e.target.closest('.mi'))closeAll()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll()});
  if(bg)bg.addEventListener('click',function(){var o=menu.classList.toggle('open');bg.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
  $$('#links a').forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('open');bg&&bg.setAttribute('aria-expanded','false');document.body.style.overflow=''})});

  /* marquees */
  $$('.mq-t').forEach(function(t){t.innerHTML+=t.innerHTML});

  /* boutons magnétiques */
  if(!reduce&&hasG&&matchMedia('(pointer:fine)').matches){
    $$('.magnetic').forEach(function(b){
      b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();G.to(b,{x:(e.clientX-r.left-r.width/2)*.25,y:(e.clientY-r.top-r.height/2)*.35,duration:.4,ease:'power3.out'})});
      b.addEventListener('pointerleave',function(){G.to(b,{x:0,y:0,duration:.7,ease:'elastic.out(1,.4)'})});
    });
  }

  /* onglets simples */
  $$('[data-tabs]').forEach(function(box){
    var tabs=$$('.tab',box),panels=$$('.tabpanel',box);
    function go(i){tabs.forEach(function(t,k){t.classList.toggle('on',k===i)});panels.forEach(function(p,k){p.classList.toggle('on',k===i)})}
    tabs.forEach(function(t,i){t.addEventListener('click',function(){go(i)})});go(0);
  });

  /* onglets de fonctionnalités avec lecture automatique (barre de progression) */
  $$('[data-ftabs]').forEach(function(box){
    var tabs=$$('.ftab',box),panes=$$('.fpane',box),cur=0,tm=null,dur=+box.dataset.dur||7000,inView=false,hover=false;
    function go(i){cur=i;tabs.forEach(function(t,k){t.classList.remove('on');if(k===i){void t.offsetWidth;t.classList.add('on')}});panes.forEach(function(p,k){p.classList.toggle('on',k===i)});
      clearTimeout(tm);if(!reduce&&inView&&!hover)tm=setTimeout(function(){go((cur+1)%tabs.length)},dur)}
    tabs.forEach(function(t,i){t.style.setProperty('--dur',dur+'ms');t.addEventListener('click',function(){go(i)})});
    box.addEventListener('mouseenter',function(){hover=true;clearTimeout(tm);tabs[cur].style.animationPlayState='paused'});
    box.addEventListener('mouseleave',function(){hover=false;tabs[cur].style.animationPlayState='';go(cur)});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){inView=es[0].isIntersecting;inView?go(cur):clearTimeout(tm)},{threshold:.35}).observe(box);else{inView=true}
    go(0);
  });

  /* citations clients */
  $$('[data-qs]').forEach(function(box){
    var nav=$$('.qnav button',box),panes=$$('.qpane',box),cur=0,tm;
    function go(i){cur=i;nav.forEach(function(b,k){b.classList.toggle('on',k===i)});panes.forEach(function(p,k){p.classList.toggle('on',k===i)});clearTimeout(tm);if(!reduce)tm=setTimeout(function(){go((cur+1)%nav.length)},8000)}
    nav.forEach(function(b,i){b.addEventListener('click',function(){go(i)})});go(0);
  });

  /* FAQ */
  $$('.qa').forEach(function(q){var b=$('button',q),a=$('.a',q);
    b.addEventListener('click',function(){var op=q.classList.contains('on');
      $$('.qa.on',q.parentNode).forEach(function(o){o.classList.remove('on');$('.a',o).style.maxHeight=0;$('button',o).setAttribute('aria-expanded','false')});
      if(!op){q.classList.add('on');a.style.maxHeight=a.scrollHeight+'px';b.setAttribute('aria-expanded','true')}});});

  /* flèches des pistes horizontales */
  $$('[data-track]').forEach(function(n){var t=$(n.dataset.track);n.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;t.scrollBy({left:(b.dataset.d==='1'?1:-1)*Math.min(440,t.clientWidth*.8),behavior:'smooth'})})});

  /* chapitres (page plateforme) */
  var chap=$$('.chapters a');
  if(chap.length&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){chap.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
    chap.forEach(function(a){var t=$(a.getAttribute('href'));t&&io.observe(t)});}

  /* filtres d'études de cas */
  var fb=$$('.filters button');
  if(fb.length)fb.forEach(function(b){b.addEventListener('click',function(){fb.forEach(function(x){x.classList.toggle('on',x===b)});
    $$('.cc').forEach(function(c){var show=b.dataset.f==='all'||c.dataset.c.split(' ').indexOf(b.dataset.f)>-1;c.style.display=show?'':'none';
      if(show&&hasG)G.fromTo(c,{opacity:0,y:26},{opacity:1,y:0,duration:.6,ease:'power3.out'});});
    ST&&ST.refresh();})});

  if(!hasG){$$('.stmt .sw').forEach(function(w){w.style.opacity=1});$$('[data-count]').forEach(function(b){b.textContent=(b.dataset.pre||'')+D.num(b.dataset.count)+(b.dataset.suf||'')});$$('.aud div').forEach(function(d){d.classList.add('on')});return;}

  /* titres : mots qui montent */
  $$('.sp').forEach(function(el){
    var nodes=Array.prototype.slice.call(el.childNodes);el.textContent='';
    nodes.forEach(function(n){
      if(n.nodeType===3){n.textContent.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){el.appendChild(document.createTextNode(' '));return}
        var w=document.createElement('span');w.className='w';w.innerHTML='<span>'+p+'</span>';el.appendChild(w)})}
      else{var w2=document.createElement('span');w2.className='w';var i=document.createElement('span');i.appendChild(n);w2.appendChild(i);el.appendChild(w2)}});
    G.set($$('.w>span',el),{yPercent:115});
    ST.create({trigger:el,start:'top 90%',once:true,onEnter:function(){G.to($$('.w>span',el),{yPercent:0,duration:1,stagger:.05,ease:'power4.out'})}});
  });

  /* apparitions */
  ST.batch('.rv',{start:'top 92%',once:true,onEnter:function(b){G.to(b,{opacity:1,y:0,duration:.9,stagger:.09,ease:'power3.out',overwrite:true})}});

  /* compteurs */
  $$('[data-count]').forEach(function(el){var end=parseFloat(el.dataset.count),dec=+el.dataset.dec||0,pre=el.dataset.pre||'',suf=el.dataset.suf||'';
    var o={v:0};el.textContent=pre+D.num((0).toFixed(dec))+suf;
    ST.create({trigger:el,start:'top 92%',once:true,onEnter:function(){G.to(o,{v:end,duration:2.2,ease:'power3.out',onUpdate:function(){el.textContent=pre+D.num(o.v.toFixed(dec))+suf}})}});});

  /* captures : léger parallaxe interne + révélation */
  $$('.shot-frame').forEach(function(f){var im=$('img',f);if(!im)return;G.fromTo(im,{yPercent:-3,scale:1.05},{yPercent:3,scale:1.05,ease:'none',scrollTrigger:{trigger:f,start:'top bottom',end:'bottom top',scrub:true}})});
  $$('.aud').forEach(function(a){var rows=$$('div',a);rows.forEach(function(r){r.classList.remove('on')});ST.create({trigger:a,start:'top 85%',once:true,onEnter:function(){var k=0;(function nx(){rows[k].classList.add('on');if(++k<rows.length)setTimeout(nx,600)})()}})});

  addEventListener('load',function(){ST.refresh()});
})();
