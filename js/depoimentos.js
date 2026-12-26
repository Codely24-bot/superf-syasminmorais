// Carrossel de depoimentos: arrasta, usa as setas ou passa sozinho, em laço.
(function(){
  'use strict';
  var trilho=document.querySelector('.falas');if(!trilho)return;
  var falas=Array.prototype.slice.call(trilho.children),INTERVALO=5000,ultimo=Date.now(),tocando=false,espera=0;
  for(var n=0;n<3;n++)falas.forEach(function(f){var c=f.cloneNode(true);c.setAttribute('aria-hidden','true');trilho.appendChild(c);});
  var calmo=matchMedia('(prefers-reduced-motion:reduce)'),temMouse=matchMedia('(hover:hover)');
  function passo(){return falas[1].offsetLeft-falas[0].offsetLeft;}
  // Parado, volta para a segunda volta: o conteúdo é igual, então não se nota.
  function centra(){
    var volta=passo()*falas.length,x=trilho.scrollLeft;
    if(x<volta-1)trilho.scrollLeft=x+volta;else if(x>=volta*2-1)trilho.scrollLeft=x-volta;
  }
  function passa(dir){
    ultimo=Date.now();
    var p=passo();
    trilho.scrollTo({left:(Math.round(trilho.scrollLeft/p)+dir)*p,behavior:calmo.matches?'instant':'smooth'});
  }
  function mexeu(){ultimo=Date.now();}
  trilho.addEventListener('scroll',function(){clearTimeout(espera);espera=setTimeout(function(){if(!tocando)centra();},160);},{passive:true});
  document.querySelectorAll('[data-fala]').forEach(function(b){b.addEventListener('click',function(){passa(+b.dataset.fala);});});
  trilho.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();passa(e.key==='ArrowRight'?1:-1);}
  });
  trilho.addEventListener('touchstart',function(){tocando=true;},{passive:true});
  ['touchend','touchcancel'].forEach(function(t){trilho.addEventListener(t,function(){tocando=false;mexeu();},{passive:true});});
  ['wheel','mouseleave'].forEach(function(t){trilho.addEventListener(t,mexeu,{passive:true});});
  addEventListener('resize',centra);
  centra();
  setInterval(function(){
    if(calmo.matches||document.hidden||tocando||Date.now()-ultimo<INTERVALO)return;
    if((temMouse.matches&&trilho.matches(':hover'))||trilho.matches(':focus-visible'))return;
    var r=trilho.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight)return;
    passa(1);
  },250);
})();
