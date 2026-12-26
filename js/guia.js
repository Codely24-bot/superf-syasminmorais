// Botão-guia do hero: primeiro toque faz o mergulho, o seguinte leva à próxima seção.
(function(){
  'use strict';
  var guia=document.querySelector('.guia');if(!guia)return;
  var link=guia.querySelector('a'),texto=guia.querySelector('.guia__texto');
  var hero=document.querySelector('[data-scrub]'),proxima=document.querySelector(link.getAttribute('href'));
  var calmo=matchMedia('(prefers-reduced-motion:reduce)'),toque=matchMedia('(hover:none)');
  var DURACAO=5200,quadro=0,noFim=false;
  function rotulo(){texto.textContent=noFim?'Continue':toque.matches?'Deslize ou toque para entrar':'Role ou clique para entrar';}
  function atualiza(p){
    var fim=p>.74;if(fim===noFim)return;
    noFim=fim;guia.classList.toggle('fim-hero',fim);rotulo();
  }
  function para(){if(quadro){cancelAnimationFrame(quadro);quadro=0;}}
  function mergulha(){
    var de=scrollY,ate=hero.offsetTop+hero.offsetHeight-innerHeight,total=ate-hero.offsetTop,inicio=null;
    var tempo=Math.max(900,DURACAO*(ate-de)/total);
    para();
    quadro=requestAnimationFrame(function anda(agora){
      if(inicio===null)inicio=agora;
      var t=Math.min(1,(agora-inicio)/tempo),s=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
      scrollTo({top:de+(ate-de)*(.5*t+.5*s),behavior:'instant'});
      quadro=t<1?requestAnimationFrame(anda):0;
    });
  }
  link.addEventListener('click',function(e){
    e.preventDefault();
    if(quadro)return;
    if(noFim||calmo.matches)proxima.scrollIntoView({behavior:calmo.matches?'instant':'smooth'});
    else mergulha();
  });
  // Quem rola por conta própria assume o controle na hora.
  ['wheel','touchmove','keydown'].forEach(function(t){addEventListener(t,para,{passive:true});});
  hero.addEventListener('scrub',function(e){atualiza(e.detail.p);});
  rotulo();
})();
