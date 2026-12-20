/* DELTA — carte du monde en points (contours simplifiés, projection équirectangulaire) */
(function(){
  var P={
    na:[[-168,65],[-156,71],[-125,70],[-95,70],[-80,73],[-62,60],[-56,52],[-66,45],[-70,42],[-76,35],[-81,31],[-80,25],[-83,29],[-90,30],[-97,26],[-97,20],[-90,21],[-87,21],[-88,16],[-83,10],[-79,9],[-80,8],[-86,12],[-92,15],[-105,20],[-110,24],[-113,31],[-117,32],[-124,40],[-124,48],[-135,58],[-150,60],[-165,60]],
    gl:[[-73,78],[-60,82],[-30,83],[-20,75],[-22,70],[-40,64],[-50,62],[-55,68],[-70,76]],
    sa:[[-80,9],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-6],[-39,-14],[-41,-22],[-48,-26],[-58,-35],[-62,-40],[-66,-46],[-69,-52],[-72,-54],[-74,-48],[-73,-38],[-71,-30],[-70,-18],[-76,-14],[-81,-6],[-80,-1],[-78,3]],
    eu:[[-10,36],[-9,43],[-2,44],[-4,48],[2,51],[8,54],[10,58],[5,62],[14,68],[26,71],[40,68],[60,70],[80,73],[100,77],[115,74],[140,72],[160,70],[180,68],[180,64],[170,60],[162,58],[156,51],[142,52],[140,46],[133,43],[129,35],[126,38],[122,40],[121,31],[120,24],[110,20],[108,16],[106,10],[100,13],[103,2],[98,8],[98,16],[92,22],[88,22],[80,15],[77,8],[73,17],[70,22],[66,25],[57,25],[56,27],[51,30],[48,29],[52,24],[56,24],[59,22],[55,17],[44,12],[43,15],[35,28],[34,31],[36,36],[28,37],[26,40],[23,37],[20,40],[16,38],[12,42],[8,44],[3,43],[-2,37]],
    af:[[-17,21],[-13,28],[-6,36],[10,37],[11,33],[20,32],[32,31],[34,28],[38,20],[43,12],[51,12],[51,2],[41,-3],[40,-15],[35,-24],[32,-29],[27,-34],[20,-35],[18,-32],[12,-18],[13,-9],[9,-1],[9,4],[4,6],[-8,4],[-13,8],[-17,14]],
    au:[[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[151,-34],[147,-38],[141,-38],[135,-34],[129,-32],[115,-34]],
    uk:[[-5,50],[1,51],[-2,56],[-3,59],[-6,58],[-5,54]],
    jp:[[130,32],[135,35],[141,41],[141,38],[136,34]],
    mg:[[44,-25],[49,-15],[50,-13],[44,-17]],
    bo:[[109,1],[117,7],[119,1],[115,-4],[110,-3]],
    su:[[95,5],[98,4],[106,-6],[104,-6],[100,0]],
    nz:[[172,-34],[178,-38],[175,-42],[170,-46],[167,-45],[172,-41]],
    cu:[[-85,22],[-74,20],[-78,22]]
  };
  var HQ=[-73.6,45.5];
  function make(canvas,o){
    o=o||{};var ctx=canvas.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),W=0,H=0,ppd=1,cLat=o.cLat==null?14:o.cLat,dots=[],arcs=[],pins=[],t0=0,run=false,prog=0,raf=0;
    var gap=o.gap||8,al=o.alpha||.5;
    function proj(lon,lat){return [(lon+180)*ppd,H/2-(lat-cLat)*ppd]}
    function build(){
      var r=canvas.getBoundingClientRect();W=r.width;H=r.height;if(!W||!H)return;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      ppd=W/360;dots=[];
      var paths=[];Object.keys(P).forEach(function(k){var p=new Path2D();P[k].forEach(function(pt,i){var q=proj(pt[0],pt[1]);i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])});p.closePath();paths.push(p)});
      var hq=proj(HQ[0],HQ[1]);
      for(var y=gap/2;y<H;y+=gap){for(var x=gap/2+((Math.round(y/gap)%2)?gap/2:0);x<W;x+=gap){
        for(var i=0;i<paths.length;i++){if(ctx.isPointInPath(paths[i],x*dpr,y*dpr)){dots.push({x:x,y:y,d:Math.hypot(x-hq[0],y-hq[1]),s:Math.random()});break}}}}
      var maxd=0;dots.forEach(function(d){if(d.d>maxd)maxd=d.d});dots.maxd=maxd||1;
      pins=(o.pins||[]).map(function(p){var q=proj(p.lon,p.lat);return {x:q[0],y:q[1],p:p}});
      arcs=pins.map(function(p){return {from:hq,to:[p.x,p.y]}});
      if(o.onBuild)o.onBuild(pins,W,H);
      draw(performance.now());
    }
    function draw(t){
      ctx.clearRect(0,0,W,H);var wave=prog*1.25;
      for(var i=0;i<dots.length;i++){var d=dots[i],k=Math.max(0,Math.min(1,wave-d.d/dots.maxd)*4);if(k<=0)continue;
        var tw=.55+.45*Math.sin(t/900+d.s*12),a=al*k*(.6+.4*tw);
        ctx.fillStyle='rgba('+(d.s>.93?'180,224,79':'47,180,232')+','+a.toFixed(3)+')';ctx.beginPath();ctx.arc(d.x,d.y,d.s>.93?1.9:1.5,0,6.283);ctx.fill();}
      if(o.arcs!==false){
        arcs.forEach(function(a,i){var f=Math.max(0,Math.min(1,(prog-.25-i*.04)*2));if(f<=0)return;
          var mx=(a.from[0]+a.to[0])/2,my=Math.min(a.from[1],a.to[1])-Math.hypot(a.to[0]-a.from[0],a.to[1]-a.from[1])*.28;
          ctx.strokeStyle='rgba(114,191,68,.55)';ctx.lineWidth=1.2;ctx.beginPath();
          var n=36,end=Math.floor(n*f);for(var s=0;s<=end;s++){var u=s/n,x=(1-u)*(1-u)*a.from[0]+2*(1-u)*u*mx+u*u*a.to[0],y=(1-u)*(1-u)*a.from[1]+2*(1-u)*u*my+u*u*a.to[1];s?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
          if(f<1&&f>0){var u2=f,xx=(1-u2)*(1-u2)*a.from[0]+2*(1-u2)*u2*mx+u2*u2*a.to[0],yy=(1-u2)*(1-u2)*a.from[1]+2*(1-u2)*u2*my+u2*u2*a.to[1];ctx.fillStyle='#b4e04f';ctx.beginPath();ctx.arc(xx,yy,2.6,0,6.283);ctx.fill()}});}
    }
    function loop(t){if(!run)return;if(prog<1)prog=Math.min(1,prog+.012);draw(t);raf=requestAnimationFrame(loop)}
    function start(){if(run)return;run=true;raf=requestAnimationFrame(loop)}function stop(){run=false;cancelAnimationFrame(raf)}
    build();var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(build,150)});
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){es[0].isIntersecting?start():stop()},{threshold:.05}).observe(canvas)}else start();
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){prog=1;stop();draw(0)}
    return {rebuild:build,get pins(){return pins}};
  }
  window.DeltaMap=make;
  /* canvases décoratifs : <canvas data-map="alpha:.4,gap:9"> */
  document.addEventListener('DOMContentLoaded',function(){
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-map]'),function(c){var o={arcs:false};(c.dataset.map||'').split(',').forEach(function(kv){var p=kv.split(':');if(p[0])o[p[0].trim()]=parseFloat(p[1])});make(c,o)});
  });
})();
