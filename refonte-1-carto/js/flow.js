/* DELTA — cinq visuels animés différents pour les onglets de la plateforme (un par module) */
(function(){
  var fr=document.documentElement.lang==='fr';
  function t(a,b){return fr?a:b}
  function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-'+n+'"/></svg>'}
  function top(title,pill){return '<div class="vz-top"><b>'+title+'</b><span class="vz-pill">'+pill+'</span></div>'}

  /* 1 · Portefeuille : cartes projet filtrées par statut */
  function portfolio(box){
    var P=[
      ['active',t('Eau et assainissement','Water and sanitation'),'#006699','pin','62%'],
      ['active',t('Santé communautaire','Community health'),'#4ea72a','heart','48%'],
      ['susp',t('Agriculture durable','Sustainable farming'),'#0b2540','grid','35%'],
      ['comp',t('Éducation de base','Basic education'),'#2a8f8f','book','100%'],
      ['active',t('Énergie solaire','Solar energy'),'#c9a24a','cloud','71%'],
      ['comp',t('Résilience climatique','Climate resilience'),'#6b7f93','shield','100%']];
    var st={active:t('Actif','Active'),susp:t('Suspendu','Suspended'),comp:t('Terminé','Completed')};
    var h='<div class="vz-in v1">'+top(t('Portefeuille de projets','Projects portfolio'),'<span id="cnt">6</span> '+t('projets','projects'))+'<div class="vz-body"><div class="chips">'
      +[['all',t('Tous','All')],['active',t('Actifs','Active')],['susp',t('Suspendus','Suspended')],['comp',t('Terminés','Completed')]].map(function(c,i){return '<button data-f="'+c[0]+'"'+(i?'':' class="on"')+'>'+c[1]+'</button>'}).join('')
      +'</div><div class="cards">'
      +P.map(function(p,i){return '<div class="card" data-s="'+p[0]+'" style="--d:'+(.15+i*.1).toFixed(2)+'s"><div class="th" style="background:'+p[2]+'">'+ic(p[3])+'</div><b>'+p[1]+'</b><span class="st"><i></i>'+st[p[0]]+'</span><span class="bar"><s style="--w:'+p[4]+'"></s></span></div>'}).join('')
      +'</div></div></div>';
    box.innerHTML=h;
    var chips=box.querySelectorAll('.chips button'),cards=box.querySelectorAll('.card'),cnt=box.querySelector('#cnt'),k=0,pause=0;
    function set(f){box.setAttribute('data-f',f);chips.forEach(function(c){c.classList.toggle('on',c.dataset.f===f)});
      var n=0;cards.forEach(function(c){if(f==='all'||c.dataset.s===f)n++});cnt.textContent=n}
    var seq=['all','active','susp','comp'];
    chips.forEach(function(c){c.addEventListener('click',function(){pause=Date.now()+9000;set(c.dataset.f)})});
    setInterval(function(){var p=box.closest('.fpane');if(p&&!p.classList.contains('on'))return;if(Date.now()<pause)return;k=(k+1)%seq.length;set(seq[k])},2300);
    box._reset=function(){k=0;set('all')};
    return 9000;
  }

  /* 2 · Planification : diagramme de Gantt qui se construit */
  function planning(box){
    var R=[[t('Étude de base','Baseline study'),0,26,100,'100 %',1],[t('Formation des équipes','Team training'),16,30,100,'92 %',1],[t('Travaux','Works'),30,40,62,'58 %',0],[t('Collecte de données','Data collection'),52,30,18,'20 %',0],[t('Rapport final','Final report'),70,26,0,'0 %',0]];
    var h='<div class="vz-in v2">'+top(t('Plan d’activités · PTBA','Activity plan · AWPB'),t('2 jalons atteints','2 milestones reached'))+'<div class="vz-body"><div class="gw">'
      +'<div class="gr hd"><span>'+t('Activité','Activity')+'</span><span class="qs"><i>T1</i><i>T2</i><i>T3</i><i>T4</i></span><span>'+t('Budget','Budget')+'</span></div>'
      +R.map(function(r,i){var d=(.3+i*.28).toFixed(2);return '<div class="gr"><span class="lb">'+r[0]+'</span><span class="tl"><u></u><u></u><u></u><span class="pl" style="--l:'+r[1]+'%;--w:'+r[2]+'%;--d:'+d+'s"><s class="ac" style="--p:'+r[3]+'%;--d:'+(+d+.45).toFixed(2)+'s"></s></span>'
        +'<em class="ms'+(r[5]?'':' g')+'" style="--l:'+r[1]+'%;--w:'+r[2]+'%;--d:'+(+d+1.2).toFixed(2)+'s"></em></span><span class="bg" style="--d:'+(+d+.9).toFixed(2)+'s">'+r[4]+'</span></div>'}).join('')
      +'<div class="today"><span>'+t('Aujourd’hui','Today')+'</span></div></div></div></div>';
    box.innerHTML=h;return 10000;
  }

  /* 3 · Indicateurs : un formulaire mobile fait avancer un indicateur */
  function indicators(box){
    var I=[[t('Points d’eau fonctionnels','Working water points'),24,31,60,'40%','52%'],[t('Personnes formées','People trained'),48,48,80,'60%','60%'],[t('Écoles équipées','Schools equipped'),12,12,20,'60%','60%'],[t('Villages couverts','Villages covered'),7,7,20,'35%','35%']];
    var h='<div class="vz-in v3">'+top(t('Indicateurs · cadre de résultats','Indicators · results framework'),t('Temps réel','Real time'))+'<div class="vz-body">'
      +'<div class="ph"><span class="nt"></span><small>'+t('FORMULAIRE · POINT D’EAU','FORM · WATER POINT')+'</small>'
      +['32%','58%','44%'].map(function(w,i){return '<div class="fi"><s style="--w:'+w+';--d:'+(1.3+i*.45).toFixed(2)+'s"></s></div>'}).join('')
      +'<div class="btn2"><span class="b1">'+t('Envoyer','Send')+'</span><span class="b2">✓ '+t('Envoyé','Sent')+'</span></div></div>'
      +'<i class="pu"></i><div class="il">'
      +I.map(function(r,i){var d=(.25+i*.2).toFixed(2);return '<div class="ir'+(i?'':' hot')+'" style="--d:'+d+'s"><div class="l1"><span>'+r[0]+'</span><b>'+(i?r[1]:'<span class="n1">'+r[1]+'</span><span class="n2">'+r[2]+'</span>')+' / '+r[3]+'</b></div><div class="tr"><s class="'+(i?'':'f1')+'" style="--a:'+r[4]+';--b:'+r[5]+';--d:'+(+d+.3).toFixed(2)+'s"></s><em class="tgt"></em></div></div>'}).join('')
      +'</div></div></div>';
    box.innerHTML=h;return 10000;
  }

  /* 4 · Tableaux de bord : graphiques qui se dessinent */
  function dashboards(box){
    var B=[[46,38],[62,52],[55,60],[74,66],[68,78],[88,82]];
    var M=fr?['Jan','Fév','Mar','Avr','Mai','Juin']:['Jan','Feb','Mar','Apr','May','Jun'];
    var pts=B.map(function(b,i){return (8+i*16.8).toFixed(1)+','+(100-b[1]).toFixed(1)}).join(' ');
    var h='<div class="vz-in v4">'+top(t('Tableau de bord · activités','Dashboard · activities'),t('Mis à jour auto','Auto-updated'))+'<div class="vz-body"><div class="c bars"><h6>'+t('Réalisé vs cible','Actual vs target')+'</h6><div class="ch">'
      +B.map(function(b,i){return '<div class="col"><i class="tg" style="--t:'+b[0]+'%"></i><i class="ac" style="--a:'+b[1]+'%;--d:'+(.3+i*.12).toFixed(2)+'s"></i><small>'+M[i]+'</small></div>'}).join('')
      +'<svg class="ln" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline pathLength="1" points="'+pts+'"/></svg></div></div>'
      +'<div class="c gauge"><h6>'+t('Budget engagé','Budget committed')+'</h6><svg viewBox="0 0 36 36"><circle class="bgc" cx="18" cy="18" r="15.9"/><circle class="fgc" pathLength="100" cx="18" cy="18" r="15.9"/></svg><b class="gv"><span id="gnum">72</span> %</b></div>'
      +'<div class="c kpis"><h6>'+t('Suivi des cibles','Target tracking')+'</h6>'
      +[[t('Cibles atteintes','Targets met'),64],[t('Achèvement','Completion'),48],[t('Activités en retard','Late activities'),18]].map(function(k,i){return '<div class="kp"><span>'+k[0]+'</span><b>'+k[1]+' %</b><div class="tr"><s style="--w:'+k[1]+'%;--d:'+(.9+i*.25).toFixed(2)+'s"></s></div></div>'}).join('')
      +'</div></div></div>';
    box.innerHTML=h;
    box._reset=function(){var n=box.querySelector('#gnum'),o={v:0},s=Date.now();(function f(){var p=Math.min(1,(Date.now()-s-500)/1400);if(p<0){n.textContent=0;return requestAnimationFrame(f)}n.textContent=Math.round(72*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})()};
    return 9500;
  }

  /* 5 · SIG : couches qui s'activent sur une carte */
  function gis(box){
    var L=[t('Régions','Regions'),t('Projets','Projects'),t('Indicateurs','Indicators'),t('Fond de carte','Basemap')];
    var h='<div class="vz-in v5">'+top(t('Carte des résultats','Results map'),t('4 couches','4 layers'))+'<div class="vz-body"><div class="lp"><h6>'+t('Couches','Layers')+'</h6>'
      +L.map(function(l,i){return '<div class="ly" style="--d:'+(.3+i*.55).toFixed(2)+'s"><span class="sw"></span>'+l+'</div>'}).join('')
      +'</div><div class="mp"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><pattern id="vzdots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.1" fill="#c3d2de"/></pattern></defs>'
      +'<rect width="400" height="300" fill="url(#vzdots)"/>'
      +'<path class="co" d="M60,60 L140,30 L230,45 L310,30 L360,90 L340,170 L360,230 L270,270 L180,250 L110,275 L50,220 L70,140 Z"/>'
      +'<path class="rg r1" style="--d:.8s" d="M60,60 L140,30 L230,45 L200,120 L120,150 L70,140 Z"/>'
      +'<path class="rg r2" style="--d:1.2s" d="M230,45 L310,30 L360,90 L340,170 L260,160 L200,120 Z"/>'
      +'<path class="rg r3" style="--d:1.6s" d="M70,140 L120,150 L200,120 L260,160 L340,170 L360,230 L270,270 L180,250 L110,275 L50,220 Z"/>'
      +[[140,85,2.6],[292,100,3.0],[205,215,3.4],[312,218,3.8],[110,205,4.2]].map(function(p){return '<g transform="translate('+p[0]+' '+p[1]+')"><g class="pn" style="--d:'+p[2]+'s"><circle class="rp" r="5"/><circle r="5.5" fill="#0b2540" stroke="#fff" stroke-width="2"/></g></g>'}).join('')
      +'<g class="ht"><circle cx="205" cy="215" r="26"/><circle cx="292" cy="100" r="20"/></g>'
      +'</svg><div class="tip"><small>'+t('Réseau d’eau','Water network')+'</small><b>'+t('Réalisé 80 %','Achieved 80%')+'</b></div>'
      +'<div class="lg"><span><i style="background:#bfe0a3"></i>&lt; 40 %</span><span><i style="background:#8fcb62"></i>40–70 %</span><span><i style="background:#5fae3a"></i>&gt; 70 %</span></div></div></div></div>';
    box.innerHTML=h;return 10000;
  }

  var MAKE={portfolio:portfolio,planning:planning,indicators:indicators,dashboards:dashboards,gis:gis};
  function restart(box){box.classList.remove('run');void box.offsetWidth;box.classList.add('run');if(box._reset)box._reset()}

  Array.prototype.forEach.call(document.querySelectorAll('[data-flow]'),function(box){
    var mk=MAKE[box.getAttribute('data-flow')];if(!mk)return;
    box.className='fshot vz';box.setAttribute('role','img');
    var loop=mk(box),pane=box.closest('.fpane'),tm=null;
    function on(){restart(box);clearInterval(tm);tm=setInterval(function(){restart(box)},loop)}
    function off(){clearInterval(tm);tm=null}
    function sync(){pane&&pane.classList.contains('on')?on():off()}
    if(pane){new MutationObserver(function(){sync()}).observe(pane,{attributes:true,attributeFilter:['class']});}
    sync();
  });
})();
