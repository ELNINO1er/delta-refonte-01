/* DELTA — accueil : machine à écrire, hero 3D, écosystème, cadre logique épinglé, carte du monde */
(function(){
  var D=window.Delta,$=D.$,$$=D.$$,G=window.gsap,ST=window.ScrollTrigger,hasG=D.hasG;

  /* machine à écrire qui boucle sur plusieurs mots */
  var ty=$('#typer');
  if(ty){var words=ty.dataset.w.split('|'),wi=0,ci=0,del=false;
    if(D.reduce){ty.textContent=words[0]}else{(function tick(){var w=words[wi];
      ty.textContent=w.slice(0,ci);
      if(!del&&ci<w.length){ci++;setTimeout(tick,70)}
      else if(!del){del=true;setTimeout(tick,1700)}
      else if(ci>0){ci--;setTimeout(tick,35)}
      else{del=false;wi=(wi+1)%words.length;setTimeout(tick,300)}})()}}

  /* phrase qui s'éclaire mot à mot */
  var st=$('.stmt');
  if(st){
    (function wrap(node,cls){Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){var f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(document.createTextNode(' '))}else{var s=document.createElement('span');s.className='sw'+(cls?' k':'');s.textContent=p;f.appendChild(s)}});node.replaceChild(f,n)}
      else if(n.nodeType===1)wrap(n,cls||n.classList.contains('k'))})})(st,false);
    if(hasG)G.to($$('.sw',st),{opacity:1,stagger:.12,ease:'none',scrollTrigger:{trigger:st,start:'top 78%',end:'bottom 52%',scrub:.5}});
    else $$('.sw',st).forEach(function(w){w.style.opacity=1});
  }

  if(hasG){
    /* hero : capture qui se redresse en 3D + puces flottantes */
    var dev=$('#heroDev');
    if(dev){G.set(dev,{transformPerspective:1800,transformOrigin:'50% 0%'});
      G.fromTo(dev,{rotateX:22,scale:.9,y:60},{rotateX:0,scale:1,y:0,ease:'none',scrollTrigger:{trigger:'.stage',start:'top 96%',end:'top 24%',scrub:.7}});
      $$('.fchip').forEach(function(c,i){G.from(c,{opacity:0,scale:.7,y:30,duration:.9,delay:1.1+i*.22,ease:'back.out(1.6)'})});}

    /* écosystème : traits qui se tracent puis satellites qui apparaissent */
    var hub=$('#hub');
    if(hub){
      var lines=$$('.ln.d',hub),sats=$$('.sat',hub),core=$('.core',hub);
      G.set(sats,{opacity:0,scale:.6});G.set(core,{scale:.5,opacity:0});
      var tl=G.timeline({paused:true});
      tl.to(core,{scale:1,opacity:1,duration:.7,ease:'back.out(1.8)'})
        .to(lines,{strokeDashoffset:0,duration:.8,stagger:.1,ease:'power2.inOut'},'-=.2')
        .to(sats,{opacity:1,scale:1,duration:.6,stagger:.1,ease:'back.out(1.7)'},'-=.7');
      ST.create({trigger:hub,start:'top 75%',once:true,onEnter:function(){tl.play()}});
    }

    /* cadre logique épinglé */
    var lf=$('#logframe');
    if(lf){
      var stage=$('#lfstage'),svg=$('#lfsvg'),nodes=$$('.node',stage),byId={};nodes.forEach(function(nd){byId[nd.dataset.id]=nd});
      var paths=[];
      nodes.forEach(function(nd){var pid=nd.dataset.p;if(!pid)return;var p=byId[pid],x1=parseFloat(p.style.left)*10,y1=(parseFloat(p.style.top)+7.5)*4,x2=parseFloat(nd.style.left)*10,y2=(parseFloat(nd.style.top)-7.5)*4,my=(y1+y2)/2;
        var el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('d','M'+x1+','+y1+' C'+x1+','+my+' '+x2+','+my+' '+x2+','+y2);el.setAttribute('pathLength','1');el.setAttribute('stroke-dasharray','1');el.setAttribute('stroke-dashoffset','1');el.dataset.s=nd.dataset.s;svg.appendChild(el);paths.push(el)});
      var lis=$$('#lfsteps li');
      var mm=G.matchMedia();
      mm.add('(min-width:1001px)',function(){
        G.set(nodes,{opacity:0,scale:.7});
        var tl2=G.timeline({scrollTrigger:{trigger:lf,start:'top top',end:'+=2700',pin:true,scrub:.6,onUpdate:function(s){var k=Math.min(3,Math.floor(s.progress*4));lis.forEach(function(l,i){l.classList.toggle('on',i<=k)})}}});
        [1,2,3,4].forEach(function(s,i){
          var ns=nodes.filter(function(nd){return +nd.dataset.s===s}),ps=paths.filter(function(p){return +p.dataset.s===s});
          if(ps.length)tl2.to(ps,{strokeDashoffset:0,duration:.6,stagger:.05,ease:'none'},i===0?0:'>-0.1');
          tl2.to(ns,{opacity:1,scale:1,duration:.5,stagger:.08,ease:'back.out(1.7)'},i===0?0:'>-0.25');
          if(s===4)tl2.fromTo($$('.pb s',stage),{width:0},{width:function(i,el){return getComputedStyle(el).getPropertyValue('--p')},duration:.8,ease:'power2.out'},'>-0.2');
          tl2.to({},{duration:.35});
        });
      });
      mm.add('(max-width:1000px)',function(){lis.forEach(function(l){l.classList.add('on')});paths.forEach(function(p){p.setAttribute('stroke-dashoffset','0')})});
    }
  }else{
    $$('.lf li').forEach(function(l){l.classList.add('on')});
  }

  /* carte du monde interactive */
  var cv=$('#wmCanvas');
  if(cv&&window.DeltaMap){
    var wrap=cv.parentNode,tip=$('.wm-tip',wrap),list=$('#wmList');
    var data=[
      {n:'IFRC · KfW',c:'Central African Republic',lat:6.6,lon:20.9,d:'Rebuilding the health system with planning, documents and data on one platform.'},
      {n:'Planning Institute of Jamaica',c:'Jamaica',lat:18.1,lon:-77.3,d:'Community Renewal Programme with real-time reporting across projects.'},
      {n:'NSW Aboriginal Land Council',c:'Australia',lat:-32.5,lon:147.5,d:'Centralised monitoring of programmes and initiatives.'},
      {n:'Sahara and Sahel Observatory',c:'Tunisia',lat:34.0,lon:9.5,d:'BRICKS initiative: 12 countries, a US$1.1 billion fund.'},
      {n:'ADERIZ',c:"Côte d'Ivoire",lat:7.6,lon:-5.5,d:'From manual collection to real-time indicators for the rice strategy.'},
      {n:'Footsteps Africa',c:'Malawi',lat:-13.3,lon:34.3,d:'Impact on water access, food production and gender equality.'},
      {n:'SWEDD · UNFPA',c:'Senegal',lat:14.6,lon:-14.4,d:'Women’s empowerment and demographic dividend across the Sahel.'},
      {n:'SOS Sahel',c:'Sahel region',lat:14.5,lon:3,d:'Projects, indicators and documents in one configured system.'},
      {n:'PDAC',c:'Republic of Congo',lat:-1.2,lon:15.2,d:'Commercial agriculture development, measured stage by stage.'},
      {n:'DeltaGIS',c:'Canada · publisher',lat:45.5,lon:-73.6,d:'The team behind DELTA Monitoring.'}
    ];
    if(document.documentElement.lang==='fr'){
      var FR=[['République centrafricaine','Reconstruire le système de santé avec planification, documents et données sur une seule plateforme.'],['Jamaïque','Programme de renouveau communautaire avec des rapports en temps réel sur les projets.'],['Australie','Suivi centralisé des programmes et des initiatives.'],['Tunisie','Initiative BRICKS : 12 pays, un fonds de 1,1 milliard de dollars US.'],['Côte d’Ivoire','De la collecte manuelle aux indicateurs en temps réel pour la stratégie rizicole.'],['Malawi','Impact sur l’accès à l’eau, la production alimentaire et l’égalité de genre.'],['Sénégal','Autonomisation des femmes et dividende démographique au Sahel.'],['Région du Sahel','Projets, indicateurs et documents dans un seul système configuré.'],['République du Congo','Développement de l’agriculture commerciale, mesuré étape par étape.'],['Canada · éditeur','L’équipe derrière DELTA Monitoring.']];
      data.forEach(function(p,i){p.c=FR[i][0];p.d=FR[i][1]});data[0].n='FICR · KfW';data[3].n='Observatoire du Sahara et du Sahel';
    }
    var btns=[];
    function place(b,p,W,H){b.style.left=(p.x/W*100)+'%';b.style.top=(p.y/H*100)+'%'}
    function open(i){btns.forEach(function(b,k){b.classList.toggle('on',k===i)});$$('button',list).forEach(function(b,k){b.classList.toggle('on',k===i)});
      var p=data[i],b=btns[i],r=b.getBoundingClientRect(),w=wrap.getBoundingClientRect();
      tip.innerHTML='<small>'+p.c+'</small><b>'+p.n+'</b><p>'+p.d+'</p>';
      var x=r.left-w.left+20,y=r.top-w.top-10;if(x>w.width-290)x=r.left-w.left-290;if(y>w.height-130)y=w.height-140;if(y<8)y=8;
      tip.style.left=x+'px';tip.style.top=y+'px';tip.classList.add('on')}
    DeltaMap(cv,{gap:7,alpha:.55,pins:data,onBuild:function(pins,W,H){
      if(!btns.length){data.forEach(function(p,i){var b=document.createElement('button');b.className='pin';b.setAttribute('aria-label',p.n+', '+p.c);b.addEventListener('mouseenter',function(){open(i)});b.addEventListener('focus',function(){open(i)});b.addEventListener('click',function(){open(i)});wrap.appendChild(b);btns.push(b);
        var li=document.createElement('button');li.textContent=p.c.split(' · ')[0]+' · '+p.n.split(' · ')[0];li.addEventListener('click',function(){open(i)});list.appendChild(li)})}
      pins.forEach(function(p,i){place(btns[i],p,W,H)});}});
    wrap.addEventListener('mouseleave',function(){tip.classList.remove('on')});
    if(ST)ST.create({trigger:wrap,start:'top 60%',once:true,onEnter:function(){setTimeout(function(){open(0)},1400)}});
  }
})();
