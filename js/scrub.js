/* Vídeo amarrado ao scroll. Sem dependências. Uso em references/scroll.md */
(function () {
  'use strict';

  // Helpers primeiro: tudo que os binds usam precisa existir antes deles.
  var LOADER_TIMEOUT = 6000;
  var scenes = [];
  var ticking = false;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function each(root, sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); }
  function pair(str, a, b) {
    var n = (str || '').split(',').map(parseFloat);
    return [isNaN(n[0]) ? a : n[0], isNaN(n[1]) ? b : n[1]];
  }

  var loader = document.querySelector('[data-scrub-loader]');
  function releaseLoader() { if (loader) loader.classList.add('is-done'); }

  function collectDetails(section) {
    var list = [];
    each(section, '[data-scrub-count]', function (el) {
      var max = parseFloat(el.dataset.scrubCount) || 0;
      var pre = el.dataset.scrubPrefix || '', suf = el.dataset.scrubSuffix || '';
      list.push(function (p) { el.textContent = pre + Math.round(p * max).toLocaleString('pt-BR') + suf; });
    });
    each(section, '[data-scrub-fill]', function (el) {
      list.push(function (p) { el.style.height = (p * 100) + '%'; });
    });
    each(section, '[data-scrub-rotate]', function (el) {
      var r = pair(el.dataset.scrubRotate, -135, 135);
      list.push(function (p) { el.style.transform = 'rotate(' + (r[0] + p * (r[1] - r[0])) + 'deg)'; });
    });
    each(section, 'path[data-scrub-draw]', function (el) {
      var len = el.getTotalLength();
      el.style.strokeDasharray = len;
      list.push(function (p) { el.style.strokeDashoffset = len * (1 - p); });
    });
    each(section, '[data-scrub-show]', function (el) {
      var r = pair(el.dataset.scrubShow, 0, 1);
      list.push(function (p) { el.classList.toggle('is-on', p >= r[0] && p <= r[1]); });
    });
    return list;
  }

  // Um seek por vez: durante um seek, só o último alvo é guardado (scene.p).
  function seek(scene) {
    var v = scene.video;
    if (!v || !scene.duration || v.seeking) return;
    var target = scene.p * Math.max(0, scene.duration - 0.02);
    if (Math.abs(v.currentTime - target) > 0.004) v.currentTime = target;
  }

  function render(scene) {
    var rect = scene.section.getBoundingClientRect();
    var range = rect.height - scene.stage.clientHeight;
    var p = range > 0 ? clamp(-rect.top / range) : 0;
    if (p !== scene.p) {
      scene.p = p;
      scene.section.style.setProperty('--p', p.toFixed(4));
      scene.details.forEach(function (fn) { fn(p); });
      scene.section.dispatchEvent(new CustomEvent('scrub', { detail: { p: p } }));
    }
    seek(scene);
  }

  function renderAll() { ticking = false; scenes.forEach(render); }

  function schedule() {
    if (document.hidden) { renderAll(); return; } // previews ocultos não entregam rAF
    if (!ticking) { ticking = true; requestAnimationFrame(renderAll); }
  }

  function load(scene) {
    var v = scene.video;
    if (!v || scene.loading) return;
    scene.loading = true;
    var url = v.dataset.src;
    if (!url) { v.load(); return; } // já usa src no HTML
    function direct() { v.src = url; v.load(); }
    if (location.protocol === 'file:' || !window.fetch) { direct(); return; }
    fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.blob();
    }).then(function (blob) {
      v.src = URL.createObjectURL(blob);
      v.load();
    }).catch(direct);
  }

  function bindVideo(scene, isFirst) {
    var v = scene.video;
    v.muted = true;
    v.playsInline = true;
    function onMeta() {
      if (!v.duration || !isFinite(v.duration)) return;
      scene.duration = v.duration;
      scene.section.style.setProperty('--video-ar', (v.videoWidth / v.videoHeight).toFixed(4));
      render(scene);
    }
    v.addEventListener('loadedmetadata', onMeta);
    v.addEventListener('seeked', function () { seek(scene); });
    if (v.readyState >= 1) onMeta(); // o evento pode ter passado antes do listener
    if (isFirst) {
      v.addEventListener('canplaythrough', releaseLoader, { once: true });
      if (v.readyState >= 4) releaseLoader();
    }
  }

  // iPhone: um play/pause dentro de um toque libera a pintura dos frames.
  function prime() {
    scenes.forEach(function (scene) {
      var v = scene.video;
      if (!v || !v.currentSrc) return;
      var pr = v.play();
      if (pr && pr.then) pr.then(function () { v.pause(); seek(scene); }, function () {});
    });
  }

  setTimeout(releaseLoader, LOADER_TIMEOUT);

  each(document, '[data-scrub]', function (section) {
    var stage = section.querySelector('.scrub__stage');
    if (!stage) return;
    var scene = {
      section: section, stage: stage, video: section.querySelector('video'),
      details: collectDetails(section), duration: 0, p: -1, loading: false
    };
    var isFirst = scenes.length === 0;
    scenes.push(scene);
    if (scene.video) bindVideo(scene, isFirst);
    if (isFirst || !('IntersectionObserver' in window)) {
      load(scene);
    } else {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(scene); }
      }, { rootMargin: '200% 0px' });
      io.observe(section);
    }
  });

  if (!scenes.length || !scenes[0].video) releaseLoader();

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('touchend', prime, { once: true, passive: true });
  renderAll();
})();
