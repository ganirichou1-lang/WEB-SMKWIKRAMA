'use client';

/*
 * Sutradara halaman: loader, smooth scroll (Lenis), semua animasi GSAP
 * ScrollTrigger, dan kamera 3D yang mengikuti posisi scroll.
 * Tidak merender apa pun; hanya menghidupkan markup yang sudah ada.
 */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { bridge, fallbackBridge } from '@/lib/bridge';
import { MAJORS } from '@/lib/content';
import { jumpCamera, lensFor, sceneReady, sceneStore, setCamera, setPaused, type CamKF } from '@/lib/sceneStore';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Anchor = { y: number; kf: CamKF; linear?: boolean };
type Keys = Record<'hero' | 'intro' | 'tlA' | 'tlB' | 'motto' | 'majA' | 'majB' | 'enter', CamKF>;

const kf = (r: number, az: number, el: number, tx: number, ty: number, tz: number, ox = 0, oy = 0): CamKF => ({
  r, az, el, tx, ty, tz, ox, oy,
});

/* Keyframe kamera (meter & derajat). Target (tx,ty,tz) mengelilingi kampus;
   ox menggeser gedung ke samping supaya tidak tertutup panel teks. */
function cameraKeys(mobile: boolean): Keys {
  const enter = kf(7, 0, 5, -18.2, 3.1, 19.3);
  if (!mobile) {
    return {
      hero: kf(198, 32, 25, 4, 22, 4),
      // intro & jurusan: geseran samping dan jarak dihitung dari lebar panel (besidePanel)
      intro: kf(76, 22, 31, -2, 1, -1),
      tlA: kf(178, 26, 26, 4, -12, 4),
      tlB: kf(186, -56, 24, 4, -13, 4),
      motto: kf(190, -16, -5, 2, 36, 2),
      majA: kf(168, -44, 16, 3, 8, 4, -6),
      majB: kf(168, 0, 18, 3, 8, 4, -6),
      enter,
    };
  }
  return {
    hero: kf(150, 32, 28, 4, 8, 4),
    intro: kf(82, 22, 32, -2, -16, -1),
    tlA: kf(140, 26, 28, 4, -24, 4),
    tlB: kf(150, -56, 26, 4, -26, 4),
    motto: kf(120, -16, -4, 2, 30, 2),
    // panel jurusan menutup separuh bawah layar, jadi kampus dinaikkan ke atasnya
    majA: kf(140, -36, 18, 4, -42, 2),
    majB: kf(140, 30, 20, 4, -42, 2),
    enter,
  };
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Geser kamera ke samping supaya titik tujuannya jatuh di tengah ruang kosong
 * di kanan panel teks (ox milik keyframe ditambahkan sebagai koreksi kecil).
 * Bila `width` (meter) diberikan, jarak kamera juga disesuaikan agar selebar
 * itu muat di ruang tersebut, berapa pun lebar layarnya.
 */
function besidePanel(k: CamKF, panel: Element | null, width?: number): CamKF {
  if (!panel) return k;
  const W = window.innerWidth;
  const aspect = W / Math.max(1, window.innerHeight);
  const { fov, rMul } = lensFor(aspect);
  const spread = Math.tan((fov * Math.PI) / 360) * aspect; // setengah lebar pandang per meter jarak
  const frac = Math.min(0.75, clamp01(panel.getBoundingClientRect().right / W));
  const r0 = k.r * rMul;
  const r = width ? Math.min(r0 * 1.45, Math.max(r0 * 0.85, width / ((1 - frac) * 2 * spread))) : r0;
  return { ...k, r: r / rMul, ox: k.ox - frac * r * spread };
}

function lerpKF(a: CamKF, b: CamKF, t: number): CamKF {
  return {
    r: a.r + (b.r - a.r) * t,
    az: a.az + (b.az - a.az) * t,
    el: a.el + (b.el - a.el) * t,
    tx: a.tx + (b.tx - a.tx) * t,
    ty: a.ty + (b.ty - a.ty) * t,
    tz: a.tz + (b.tz - a.tz) * t,
    ox: a.ox + (b.ox - a.ox) * t,
    oy: a.oy + (b.oy - a.oy) * t,
  };
}

/** Posisi atas elemen di dokumen; elemen yang di-pin diukur dari pin-spacer-nya. */
function absTop(el: Element) {
  const host = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
  return host.getBoundingClientRect().top + window.scrollY;
}

export default function Director() {
  useGSAP((_, contextSafe) => {
    const safe = (contextSafe ?? ((f: unknown) => f)) as <T>(f: T) => T;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mqMobile = window.matchMedia('(max-width: 760px)');
    const cleanups: (() => void)[] = [];
    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));

    /* ---------- 1. Smooth scroll ---------- */
    let lenis: Lenis | null = null;
    if (!reduce) {
      const l = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
      lenis = l;
      l.on('scroll', ScrollTrigger.update);
      const raf = (t: number) => l.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      l.stop();
      cleanups.push(() => {
        gsap.ticker.remove(raf);
        l.destroy();
      });
    }
    const scrollToY = (y: number) => {
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    };

    /* ---------- 2. Hero: judul raksasa memudar ---------- */
    gsap.to('.backdrop-title', {
      opacity: 0,
      yPercent: -14,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });

    /* ---------- 3. Sejarah: judul muncul per kata ---------- */
    if (!reduce) {
      gsap.from('.intro .wi', {
        yPercent: 110,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.06,
        scrollTrigger: { trigger: '.intro__panel', start: 'top 75%', toggleActions: 'play none none reverse' },
      });
    }

    /* ---------- 4. Linimasa horizontal ---------- */
    const track = $('.timeline__track')!;
    const cards = $$('.tl-card');
    const progressEl = $('.timeline__progress')!;
    let activeIdx = -1;
    let activeYear = 1996;
    const trackDist = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const tlTween = gsap.to(track, {
      x: () => -trackDist(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.timeline',
        start: 'top top',
        end: () => '+=' + Math.max(trackDist() * 1.15, window.innerHeight),
        pin: true,
        scrub: reduce ? true : 0.7,
        invalidateOnRefresh: true,
        onUpdate: self => {
          progressEl.style.transform = `scaleX(${self.progress.toFixed(4)})`;
        },
      },
    });
    const tlST = tlTween.scrollTrigger!;

    const updateActiveCard = () => {
      const p = tlST.progress;
      const target = window.innerWidth * (mqMobile.matches ? 0.5 : 0.2 + 0.62 * p);
      let best = 0;
      let bestD = Infinity;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - target);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      if (best !== activeIdx) {
        if (activeIdx >= 0) cards[activeIdx].classList.remove('is-active');
        cards[best].classList.add('is-active');
        activeIdx = best;
        activeYear = Number(cards[best].dataset.year);
      }
    };

    /* ---------- 5. Motto: kata menyala satu per satu ---------- */
    gsap.to('.motto__text .w', {
      opacity: 1,
      ease: 'none',
      stagger: 0.5,
      scrollTrigger: { trigger: '.motto', start: 'top 60%', end: 'top -25%', scrub: true },
    });

    /* ---------- 6. Jurusan ---------- */
    const majors = $$('.major');
    const btns = $$<HTMLButtonElement>('.majors__index button');
    const N = majors.length;
    let curMajor = -1;
    let curGlow: string | null = null;

    const showMajor = safe((i: number, instant = false) => {
      if (i === curMajor) return;
      const dir = i > curMajor ? 1 : -1;
      const prev = majors[curMajor];
      const next = majors[i];
      const quick = instant || reduce;
      if (prev) {
        gsap.killTweensOf(prev);
        gsap.to(prev, { autoAlpha: 0, y: quick ? 0 : -22 * dir, duration: quick ? 0 : 0.32, ease: 'power2.in' });
      }
      gsap.killTweensOf(next);
      gsap.fromTo(
        next,
        { autoAlpha: 0, y: quick ? 0 : 28 * dir },
        { autoAlpha: 1, y: 0, duration: quick ? 0 : 0.6, ease: 'power3.out', delay: prev && !quick ? 0.14 : 0 },
      );
      if (!quick) {
        const chars = next.querySelectorAll('.major__abbr .ch');
        gsap.killTweensOf(chars);
        gsap.fromTo(chars, { yPercent: 105 * dir }, { yPercent: 0, duration: 0.85, stagger: 0.04, ease: 'expo.out', delay: 0.16 });
      }
      btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
      curMajor = i;
      curGlow = MAJORS[i]?.glow ?? null;
    });
    showMajor(0, true);

    const majST = ScrollTrigger.create({
      trigger: '.majors',
      start: 'top top',
      end: () => '+=' + window.innerHeight * N * 0.7,
      pin: true,
      onUpdate: self => showMajor(Math.min(N - 1, Math.floor(self.progress * N))),
    });

    /* ---------- 7. Navigasi dari komponen React ---------- */
    bridge.scrollToId = (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      scrollToY(id === 'top' ? 0 : absTop(el));
      if (el.tabIndex >= -1) el.focus({ preventScroll: true });
    };
    bridge.goToMajor = (i: number) => scrollToY(majST.start + ((i + 0.5) / N) * (majST.end - majST.start));
    cleanups.push(() => Object.assign(bridge, fallbackBridge));

    /* ---------- 8. Titik-titik kamera di sepanjang halaman ---------- */
    const veil = $('.veil')!;
    const diveText = $('.dive__text')!;
    const nav = $('.nav')!;
    const diveEl = $('.dive')!;
    const introEl = $('#sejarah')!;
    const mottoEl = $('.motto')!;
    let anchors: Anchor[] = [];
    let marks = { vh: 1, introYear: 0, tlStart: 0, tlEnd: 0, majStart: 0, majEnd: 0, veilStart: 0, veilEnd: 1, textStart: 0, textEnd: 1 };

    const introPanel = $('.intro__panel');
    const majorsPanel = $('.majors__panel');

    const buildAnchors = () => {
      const vh = window.innerHeight;
      const mobile = mqMobile.matches;
      const K = cameraKeys(mobile);
      if (!mobile) {
        K.intro = besidePanel(K.intro, introPanel);
        K.majA = besidePanel(K.majA, majorsPanel, 104);
        K.majB = besidePanel(K.majB, majorsPanel, 104);
      }
      const introTop = absTop(introEl);
      const mottoTop = absTop(mottoEl);
      const diveTop = absTop(diveEl);
      marks = {
        vh,
        introYear: introTop - vh * 0.45,
        tlStart: tlST.start,
        tlEnd: tlST.end,
        majStart: majST.start,
        majEnd: majST.end,
        veilStart: diveTop - vh * 0.35,
        veilEnd: diveTop + vh * 0.45,
        textStart: diveTop - vh * 0.05,
        textEnd: diveTop + vh * 0.3,
      };
      anchors = [
        { y: 0, kf: K.hero },
        { y: introTop + vh * 0.2, kf: K.intro },
        { y: tlST.start, kf: K.tlA, linear: true },
        { y: tlST.end, kf: K.tlB },
        { y: mottoTop + vh * 0.45, kf: K.motto },
        { y: majST.start, kf: K.majA, linear: true },
        { y: majST.end, kf: K.majB },
        { y: marks.veilEnd, kf: K.enter },
      ];
    };
    const camAt = (y: number): CamKF | null => {
      if (!anchors.length) return null;
      if (y <= anchors[0].y) return anchors[0].kf;
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i];
        const b = anchors[i + 1];
        if (y <= b.y) {
          const t = (y - a.y) / Math.max(1, b.y - a.y);
          return lerpKF(a.kf, b.kf, a.linear ? t : smooth(t));
        }
      }
      return anchors[anchors.length - 1].kf;
    };
    ScrollTrigger.addEventListener('refresh', buildAnchors);
    cleanups.push(() => ScrollTrigger.removeEventListener('refresh', buildAnchors));
    const onMq = () => ScrollTrigger.refresh();
    mqMobile.addEventListener('change', onMq);
    cleanups.push(() => mqMobile.removeEventListener('change', onMq));

    /* ---------- 9. Satu ticker untuk semua yang terikat scroll ---------- */
    let started = false;
    let lastYear = -1;
    const tick = () => {
      if (!anchors.length) return;
      const y = window.scrollY;

      if (y >= marks.tlStart - marks.vh && y <= marks.tlEnd + marks.vh) updateActiveCard();

      // tirai gelap & teks sambutan saat "masuk" gedung
      const vp = clamp01((y - marks.veilStart) / (marks.veilEnd - marks.veilStart));
      veil.style.opacity = vp.toFixed(3);
      diveText.style.opacity = clamp01((y - marks.textStart) / (marks.textEnd - marks.textStart)).toFixed(3);
      nav.classList.toggle('is-dark', vp > 0.6);

      if (!started) return;
      const k = camAt(y);
      if (k) setCamera(k);
      sceneStore.parallax = y < marks.vh ? 1 - (y / marks.vh) * 0.7 : 0.3;
      setPaused(vp >= 0.999);

      // tahun yang ditampilkan gedung
      let yr: number;
      if (y < marks.introYear) yr = 2026;
      else if (y < marks.tlStart) yr = 1996;
      else if (y <= marks.tlEnd) yr = activeYear;
      else yr = 2026;
      if (yr !== lastYear) {
        sceneStore.year = yr;
        sceneStore.delayScale = 0.35;
        lastYear = yr;
      }

      // jendela menyala dengan warna jurusan
      const inMajors = y >= marks.majStart - marks.vh * 0.4 && y <= marks.majEnd + marks.vh * 0.6;
      sceneStore.major = inMajors ? curGlow : null;
    };
    gsap.ticker.add(tick);
    cleanups.push(() => gsap.ticker.remove(tick));

    /* ---------- 10. Loader & animasi pembuka ---------- */
    const loader = $('.loader')!;
    const numEl = $('#loaderNum')!;
    const barEl = $('.loader__bar span')!;
    const counter = { v: 0 };
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const sceneOrTimeout = Promise.race([sceneReady, new Promise<void>(res => setTimeout(res, 7000))]);

    jumpCamera(cameraKeys(mqMobile.matches).hero);
    jumpCamera({ r: 260, az: 70, el: 40 });

    const reveal = safe(() => {
      const tl = gsap.timeline();
      tl.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: reduce ? 0.01 : 1.1, ease: 'expo.inOut' })
        .add(() => {
          document.body.classList.remove('is-loading');
          lenis?.start();
          ScrollTrigger.refresh();
          started = true;
          sceneStore.camSpeed = 1.1;
          sceneStore.year = 2026;
          sceneStore.delayScale = 1;
          lastYear = 2026;
          gsap.delayedCall(2.6, () => {
            sceneStore.camSpeed = 3.2;
          });
        }, reduce ? 0 : 0.45)
        .set(loader, { display: 'none' });

      if (!reduce) {
        tl.from('.backdrop-title .ch', { yPercent: 110, duration: 1.3, stagger: 0.06, ease: 'expo.out' }, 0.75)
          .from('.hero__copy > *', { y: 26, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 1.1)
          .from(['.nav', '.hero__cue'], { opacity: 0, y: -12, duration: 0.8, ease: 'power2.out' }, 1.2);
      }
    });

    let cancelled = false;
    cleanups.push(() => {
      cancelled = true;
      document.body.classList.add('is-loading');
      sceneStore.year = 0;
    });

    gsap.to(counter, {
      v: 100,
      duration: reduce ? 0.2 : 2,
      ease: 'power2.inOut',
      onUpdate: () => {
        numEl.textContent = String(Math.round(counter.v));
        barEl.style.transform = `scaleX(${(counter.v / 100).toFixed(3)})`;
      },
      onComplete: () => {
        Promise.all([fontsReady, sceneOrTimeout]).then(() => {
          if (!cancelled) reveal();
        });
      },
    });

    const onLoad = () => ScrollTrigger.refresh();
    if (document.readyState !== 'complete') {
      window.addEventListener('load', onLoad);
      cleanups.push(() => window.removeEventListener('load', onLoad));
    }

    return () => cleanups.forEach(fn => fn());
  });

  return null;
}
