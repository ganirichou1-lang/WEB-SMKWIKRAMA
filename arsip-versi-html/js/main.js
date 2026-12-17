/* ==========================================================
   main.js
   Mengatur loader, smooth scroll (Lenis), animasi GSAP
   ScrollTrigger, dan menggerakkan kamera 3D mengikuti scroll.
   ========================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqMobile = window.matchMedia('(max-width: 760px)');
  var S = window.WikramaScene || {};
  var hasGsap = !!(window.gsap && window.ScrollTrigger);

  /* ---------- 1. Pecah teks untuk animasi ---------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var text = el.textContent.trim();
    el.textContent = '';
    Array.from(text).forEach(function (ch) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(s);
    });
    el.classList.add('split');
  });

  document.querySelectorAll('.reveal-lines').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var mask = document.createElement('span');
      mask.className = 'wm';
      var inner = document.createElement('span');
      inner.className = 'wi';
      inner.textContent = w;
      mask.appendChild(inner);
      el.appendChild(mask);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  document.querySelectorAll('[data-words]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- 2. Scene 3D ---------- */
  var canvas = document.getElementById('scene');
  var ok3d = !!(S.init && S.init(canvas));
  if (!ok3d) document.documentElement.classList.add('no-webgl');

  // Tanpa GSAP (misal CDN gagal dimuat): tampilkan halaman apa adanya.
  if (!hasGsap) {
    document.body.classList.remove('is-loading');
    var ld = document.querySelector('.loader');
    if (ld) ld.remove();
    document.querySelectorAll('.major').forEach(function (m) { m.style.visibility = 'visible'; m.style.position = 'relative'; });
    if (ok3d) S.setYear(2026, { delayScale: 1 });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- 3. Smooth scroll ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var t = id.length > 1 ? document.querySelector(id) : null;
      if (!t) return;
      e.preventDefault();
      scrollToY(id === '#top' ? 0 : absTop(t));
    });
  });

  function absTop(el) {
    // Untuk elemen yang di-pin, pakai posisi pin-spacer-nya
    var host = el.parentElement && el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el;
    return host.getBoundingClientRect().top + window.scrollY;
  }

  /* ---------- 4. Keyframe kamera ---------- */
  function cameraKeys(mobile) {
    if (!mobile) {
      return {
        hero:  { r: 60, az: 32, el: 18, tx: 0, ty: 7.5, tz: -1, ox: 0, oy: 0 },
        intro: { r: 38, az: 18, el: 30, tx: -1, ty: 1.2, tz: -1.6, ox: -9, oy: 0 },
        tlA:   { r: 50, az: 26, el: 24, tx: 0, ty: -3.6, tz: -1, ox: 0, oy: 0 },
        tlB:   { r: 54, az: -58, el: 22, tx: 0, ty: -4, tz: -1, ox: 0, oy: 0 },
        motto: { r: 42, az: -16, el: -7, tx: 0, ty: 7, tz: -2, ox: 0, oy: 0 },
        majA:  { r: 46, az: -36, el: 15, tx: 1.5, ty: 2.6, tz: -1.5, ox: -13, oy: 0 },
        majB:  { r: 46, az: 30, el: 17, tx: 1.5, ty: 2.6, tz: -1.5, ox: -13, oy: 0 },
        enter: { r: 4.4, az: 0, el: 2, tx: 0, ty: 0.75, tz: 0.4, ox: 0, oy: 0 }
      };
    }
    return {
      hero:  { r: 40, az: 32, el: 20, tx: 0, ty: 2, tz: -1, ox: 0, oy: 0 },
      intro: { r: 30, az: 18, el: 30, tx: -1, ty: -5.5, tz: -1.6, ox: 0, oy: 0 },
      tlA:   { r: 36, az: 26, el: 24, tx: 0, ty: -6, tz: -1, ox: 0, oy: 0 },
      tlB:   { r: 40, az: -58, el: 22, tx: 0, ty: -6.5, tz: -1, ox: 0, oy: 0 },
      motto: { r: 34, az: -16, el: -7, tx: 0, ty: 7, tz: -2, ox: 0, oy: 0 },
      majA:  { r: 36, az: -36, el: 16, tx: 1.5, ty: -7.5, tz: -1.5, ox: 0, oy: 0 },
      majB:  { r: 36, az: 30, el: 18, tx: 1.5, ty: -7.5, tz: -1.5, ox: 0, oy: 0 },
      enter: { r: 4.4, az: 0, el: 2, tx: 0, ty: 0.75, tz: 0.4, ox: 0, oy: 0 }
    };
  }

  var anchors = [];
  var marks = {};
  function smooth(t) { return t * t * (3 - 2 * t); }
  function lerpKF(a, b, t) {
    var o = {};
    for (var k in a) o[k] = a[k] + (b[k] - a[k]) * t;
    return o;
  }
  function camAt(y) {
    if (!anchors.length) return null;
    if (y <= anchors[0].y) return anchors[0].kf;
    for (var i = 0; i < anchors.length - 1; i++) {
      var a = anchors[i], b = anchors[i + 1];
      if (y <= b.y) {
        var t = (y - a.y) / Math.max(1, b.y - a.y);
        return lerpKF(a.kf, b.kf, a.linear ? t : smooth(t));
      }
    }
    return anchors[anchors.length - 1].kf;
  }

  /* ---------- 5. Hero: judul raksasa memudar ---------- */
  gsap.to('.backdrop-title', {
    opacity: 0, yPercent: -14, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  /* ---------- 6. Sejarah: judul muncul per kata ---------- */
  if (!reduce) {
    gsap.from('.intro .wi', {
      yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: '.intro__panel', start: 'top 75%', toggleActions: 'play none none reverse' }
    });
  }

  /* ---------- 7. Timeline horizontal ---------- */
  var track = document.querySelector('.timeline__track');
  var cards = gsap.utils.toArray('.tl-card');
  var progressEl = document.querySelector('.timeline__progress');
  var activeIdx = -1;
  var activeYear = 1996;
  function trackDist() { return Math.max(0, track.scrollWidth - window.innerWidth); }

  var tlTween = gsap.to(track, {
    x: function () { return -trackDist(); },
    ease: 'none',
    scrollTrigger: {
      trigger: '.timeline',
      start: 'top top',
      end: function () { return '+=' + Math.max(trackDist() * 1.15, window.innerHeight); },
      pin: true,
      scrub: reduce ? true : 0.7,
      invalidateOnRefresh: true,
      onUpdate: function (self) { progressEl.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')'; }
    }
  });
  var tlST = tlTween.scrollTrigger;

  function updateActiveCard() {
    var p = tlST ? tlST.progress : 0;
    var target = window.innerWidth * (mqMobile.matches ? 0.5 : 0.2 + 0.62 * p);
    var best = 0, bestD = Infinity;
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      var d = Math.abs(r.left + r.width / 2 - target);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best !== activeIdx) {
      if (activeIdx >= 0) cards[activeIdx].classList.remove('is-active');
      cards[best].classList.add('is-active');
      activeIdx = best;
      activeYear = parseInt(cards[best].getAttribute('data-year'), 10);
    }
  }

  /* ---------- 8. Motto: kata menyala satu per satu ---------- */
  gsap.to('.motto__text .w', {
    opacity: 1, ease: 'none', stagger: 0.5,
    scrollTrigger: { trigger: '.motto', start: 'top 60%', end: 'top -25%', scrub: true }
  });

  /* ---------- 9. Jurusan ---------- */
  var majors = gsap.utils.toArray('.major');
  var btns = gsap.utils.toArray('.majors__index button');
  var N = majors.length;
  var curMajor = -1;
  var curGlow = null;

  function showMajor(i, instant) {
    if (i === curMajor) return;
    var dir = i > curMajor ? 1 : -1;
    var prev = majors[curMajor], next = majors[i];
    var quick = instant || reduce;
    if (prev) {
      gsap.killTweensOf(prev);
      gsap.to(prev, { autoAlpha: 0, y: quick ? 0 : -22 * dir, duration: quick ? 0 : 0.32, ease: 'power2.in' });
    }
    gsap.killTweensOf(next);
    gsap.fromTo(next, { autoAlpha: 0, y: quick ? 0 : 28 * dir },
      { autoAlpha: 1, y: 0, duration: quick ? 0 : 0.6, ease: 'power3.out', delay: prev && !quick ? 0.14 : 0 });
    if (!quick) {
      var chars = next.querySelectorAll('.major__abbr .ch');
      gsap.killTweensOf(chars);
      gsap.fromTo(chars, { yPercent: 105 * dir }, { yPercent: 0, duration: 0.85, stagger: 0.04, ease: 'expo.out', delay: 0.16 });
    }
    btns.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    curMajor = i;
    curGlow = next.getAttribute('data-glow');
  }
  showMajor(0, true);

  var majST = ScrollTrigger.create({
    trigger: '.majors',
    start: 'top top',
    end: function () { return '+=' + window.innerHeight * N * 0.7; },
    pin: true,
    onUpdate: function (self) {
      showMajor(Math.min(N - 1, Math.floor(self.progress * N)));
    }
  });

  btns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      var y = majST.start + ((i + 0.5) / N) * (majST.end - majST.start);
      scrollToY(y);
    });
  });

  /* ---------- 10. Masuk gedung + kunjungi ---------- */
  var veil = document.querySelector('.veil');
  var diveText = document.querySelector('.dive__text');
  var nav = document.getElementById('nav');
  var diveEl = document.querySelector('.dive');
  var introEl = document.getElementById('sejarah');
  var mottoEl = document.querySelector('.motto');

  function buildAnchors() {
    var vh = window.innerHeight;
    var K = cameraKeys(mqMobile.matches);
    var introTop = absTop(introEl);
    var mottoTop = absTop(mottoEl);
    var diveTop = absTop(diveEl);
    marks = {
      vh: vh,
      introYear: introTop - vh * 0.45,
      tlStart: tlST.start,
      tlEnd: tlST.end,
      majStart: majST.start,
      majEnd: majST.end,
      veilStart: diveTop - vh * 0.35,
      veilEnd: diveTop + vh * 0.45,
      textStart: diveTop - vh * 0.05,
      textEnd: diveTop + vh * 0.3
    };
    anchors = [
      { y: 0, kf: K.hero },
      { y: introTop + vh * 0.2, kf: K.intro },
      { y: tlST.start, kf: K.tlA, linear: true },
      { y: tlST.end, kf: K.tlB },
      { y: mottoTop + vh * 0.45, kf: K.motto },
      { y: majST.start, kf: K.majA, linear: true },
      { y: majST.end, kf: K.majB },
      { y: marks.veilEnd, kf: K.enter }
    ];
  }
  ScrollTrigger.addEventListener('refresh', buildAnchors);
  mqMobile.addEventListener && mqMobile.addEventListener('change', function () { ScrollTrigger.refresh(); });

  /* ---------- 11. Satu ticker untuk semua yang terikat scroll ---------- */
  var started = false;
  var lastYear = -1;
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  gsap.ticker.add(function () {
    if (!anchors.length) return;
    var y = window.scrollY;

    // Kartu aktif timeline
    if (y >= marks.tlStart - marks.vh && y <= marks.tlEnd + marks.vh) updateActiveCard();

    // Tirai gelap & teks sambutan
    var vp = clamp01((y - marks.veilStart) / (marks.veilEnd - marks.veilStart));
    veil.style.opacity = vp.toFixed(3);
    diveText.style.opacity = clamp01((y - marks.textStart) / (marks.textEnd - marks.textStart)).toFixed(3);
    nav.classList.toggle('is-dark', vp > 0.6);

    if (!ok3d || !started) return;

    S.setCamera(camAt(y));
    S.setParallax(y < marks.vh ? 1 - (y / marks.vh) * 0.7 : 0.3);
    S.setPaused(vp >= 0.999);

    // Tahun yang ditampilkan gedung
    var yr;
    if (y < marks.introYear) yr = 2026;
    else if (y < marks.tlStart) yr = 1996;
    else if (y <= marks.tlEnd) yr = activeYear;
    else yr = 2026;
    if (yr !== lastYear) {
      S.setYear(yr, { delayScale: 0.35 });
      lastYear = yr;
    }

    // Warna jendela saat di bagian jurusan
    var inMajors = y >= marks.majStart - marks.vh * 0.4 && y <= marks.majEnd + marks.vh * 0.6;
    S.setMajor(inMajors ? curGlow : null);
  });

  /* ---------- 12. Loader & animasi pembuka ---------- */
  var numEl = document.getElementById('loaderNum');
  var barEl = document.querySelector('.loader__bar span');
  var counter = { v: 0 };
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();

  if (ok3d) {
    var K0 = cameraKeys(mqMobile.matches).hero;
    S.jumpCamera(Object.assign({}, K0, { r: 78, az: 70, el: 40 }));
  }

  gsap.to(counter, {
    v: 100,
    duration: reduce ? 0.2 : 2,
    ease: 'power2.inOut',
    onUpdate: function () {
      numEl.textContent = Math.round(counter.v);
      barEl.style.transform = 'scaleX(' + (counter.v / 100).toFixed(3) + ')';
    },
    onComplete: function () { fontsReady.then(reveal); }
  });

  function reveal() {
    var tl = gsap.timeline();
    tl.to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: reduce ? 0.01 : 1.1, ease: 'expo.inOut' })
      .add(function () {
        document.body.classList.remove('is-loading');
        if (lenis) lenis.start();
        ScrollTrigger.refresh();
        if (ok3d) {
          started = true;
          S.setCameraSpeed(1.1);
          S.setYear(2026, { delayScale: 1 });
          lastYear = 2026;
          gsap.delayedCall(2.6, function () { S.setCameraSpeed(3.2); });
        }
      }, reduce ? 0 : 0.45)
      .add(function () { var l = document.querySelector('.loader'); if (l) l.remove(); });

    if (!reduce) {
      tl.from('.backdrop-title .ch', { yPercent: 110, duration: 1.3, stagger: 0.06, ease: 'expo.out' }, 0.75)
        .from('.hero__copy > *', { y: 26, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 1.1)
        .from(['.nav', '.hero__cue'], { opacity: 0, y: -12, duration: 0.8, ease: 'power2.out' }, 1.2);
    }
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
