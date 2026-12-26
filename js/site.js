(function(){
  'use strict';
  // Perfil da Yasmin no TikTok: todos os botões de seguir usam este endereço.
  var PERFIL='https://www.tiktok.com/@yasmin_moraisr';
  document.querySelectorAll('[data-perfil]').forEach(function(a){a.href=PERFIL;a.target='_blank';a.rel='noopener';});

  var hero=document.querySelector('[data-scrub]'),nivel=document.getElementById('nivel'),nav=document.querySelector('.nav');
  var NIVEIS=['Visitante','Seguidor','Fã','Super Fã'];
  function pinta(p){var t=NIVEIS[p>.92?3:p>.6?2:p>.25?1:0];if(nivel.textContent!==t)nivel.textContent=t;}
  hero.addEventListener('scrub',function(e){pinta(e.detail.p);});
  function fundoNav(){nav.classList.toggle('solida',scrollY>hero.offsetHeight-innerHeight);}
  addEventListener('scroll',fundoNav,{passive:true});fundoNav();

  var itens=document.querySelectorAll('.r');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target);}});},{threshold:.12});
    itens.forEach(function(el){io.observe(el);});
  }else itens.forEach(function(el){el.classList.add('on');});

  var campo=document.getElementById('nome-membro'),nomeCartao=document.getElementById('nome-cartao');
  function poeNome(){nomeCartao.textContent=campo.value.trim()||'[Nome]';}
  campo.addEventListener('input',poeNome);poeNome();

  var trilho=document.querySelector('.trilho');
  // Carrossel em laço: cópias das fotos evitam o salto visível no fim.
  var fotos=Array.prototype.slice.call(trilho.children),INTERVALO=2800,DURACAO=1200,quadro=0,alvo=0,ultimo=Date.now();
  for(var n=0;n<5;n++)fotos.forEach(function(f){
    var c=f.cloneNode(true);c.setAttribute('aria-hidden','true');
    c.querySelectorAll('button').forEach(function(b){b.tabIndex=-1;});trilho.appendChild(c);
  });
  var calmo=matchMedia('(prefers-reduced-motion:reduce)'),temMouse=matchMedia('(hover:hover)'),tocando=false;
  function centra(){
    var volta=trilho.children[fotos.length].offsetLeft-fotos[0].offsetLeft,x=trilho.scrollLeft;
    if(x>=volta*2-1)trilho.scrollLeft=x-volta;else if(x<volta-1)trilho.scrollLeft=x+volta;
  }
  function para(){if(quadro){cancelAnimationFrame(quadro);quadro=0;trilho.style.scrollSnapType='';}}
  function passa(dir){
    var resta=quadro?alvo-trilho.scrollLeft:0,inicio=null;
    cancelAnimationFrame(quadro);quadro=0;
    trilho.style.scrollSnapType='none'; // o encaixe brigaria com a animação
    centra();ultimo=Date.now();
    var de=trilho.scrollLeft;
    alvo=de+resta+dir*(fotos[1].offsetLeft-fotos[0].offsetLeft);
    if(calmo.matches){trilho.scrollLeft=alvo;trilho.style.scrollSnapType='';return;}
    function anda(agora){
      if(inicio===null)inicio=agora;
      var t=Math.min(1,(agora-inicio)/DURACAO),s=(1-Math.cos(Math.PI*t))/2;
      trilho.scrollLeft=de+(alvo-de)*s;
      if(t<1){quadro=requestAnimationFrame(anda);return;}
      quadro=0;trilho.style.scrollSnapType='';ultimo=Date.now();
    }
    quadro=requestAnimationFrame(anda);
  }
  function mexeu(){ultimo=Date.now();}
  trilho.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY))para();},{passive:true});
  trilho.addEventListener('keydown',para);
  centra();
  document.querySelectorAll('[data-dir]').forEach(function(b){b.addEventListener('click',function(){passa(+b.dataset.dir);});});
  trilho.addEventListener('touchstart',function(){tocando=true;para();},{passive:true});
  ['touchend','touchcancel'].forEach(function(t){trilho.addEventListener(t,function(){tocando=false;mexeu();},{passive:true});});
  ['wheel','mouseleave','keydown'].forEach(function(t){trilho.addEventListener(t,mexeu,{passive:true});});
  // Vídeos: tocam sem som só enquanto aparecem; um de cada vez pode ter som.
  var videos=trilho.querySelectorAll('video'),comSom=null;
  function mudaSom(v,liga){
    v.muted=!liga;var b=v.parentNode.querySelector('.som');
    b.setAttribute('aria-pressed',liga);b.setAttribute('aria-label',liga?'Desativar som':'Ativar som');
    comSom=liga?v:null;
  }
  function toca(v){var pr=v.play();if(pr)pr.catch(function(){});}
  if('IntersectionObserver' in window){
    var olho=new IntersectionObserver(function(es){es.forEach(function(e){
      var v=e.target;
      if(e.isIntersecting){if(!calmo.matches)toca(v);}
      else{v.pause();if(v===comSom)mudaSom(v,false);}
    });},{threshold:.35});
    videos.forEach(function(v){v.muted=true;olho.observe(v);});
  }
  trilho.addEventListener('click',function(e){
    var b=e.target.closest('.som');if(!b)return;
    var v=b.parentNode.querySelector('video'),liga=v.muted;
    if(comSom&&comSom!==v)mudaSom(comSom,false);
    mudaSom(v,liga);if(liga){v.currentTime=0;toca(v);}mexeu();
  });
  setInterval(function(){
    if(comSom||calmo.matches||document.hidden||tocando||quadro||Date.now()-ultimo<INTERVALO)return;
    if((temMouse.matches&&trilho.matches(':hover'))||trilho.matches(':focus-visible'))return;
    var r=trilho.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight)return;
    passa(1);
  },250);
})();
