/* Scroll lisse (Lenis), mêmes réglages que tibzdesign.fr : durée 0.65 s et détente exponentielle.
   Lenis fait défiler la vraie fenêtre : scrollY, les événements scroll et sticky continuent de marcher.
   Désactivé sous 768 px (le défilement natif des mobiles est déjà inertiel) et si l'on réduit les animations. */
(function () {
  'use strict';
  if (typeof window.Lenis !== 'function' || window.lenis) return;
  var mobile = window.matchMedia('(max-width: 768px)');
  var sobre = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mobile.matches || sobre.matches) return;
  var lenis = new window.Lenis({
    duration: 0.38,
    easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
    smoothWheel: true,
    wheelMultiplier: 1,
    anchors: true
  });
  window.lenis = lenis;
  var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  if (mobile.addEventListener) mobile.addEventListener('change', function (e) {
    if (e.matches && window.lenis) { window.lenis.destroy(); window.lenis = null; }
  });
})();
