import { SECTORS, THEMES } from './data.js';
import { initHudAndRadar } from './ui-hud.js';
import { initOverlays } from './ui-overlays.js';
import { initSectionFeatures } from './ui-sections.js';

/**
 * Orchestrates portfolio UI systems: theme/lite state, Lenis smooth scroll,
 * GSAP reveals & tilts, HUD/Radar bridge, and main render tick loop.
 */
export function initPortfolioUI({ getEngine, setThemeCallback, setLiteCallback }) {
  const D = document;
  const R = D.documentElement;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, c) => (c || D).querySelector(s);
  const $$ = (s, c) => [].slice.call((c || D).querySelectorAll(s));

  if (RM) R.classList.add('rm');
  if (hasGSAP) {
    R.classList.add('js');
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.ScrollTrigger.config({ ignoreMobileResize: true });
  }

  /* ---------- TOAST + CLIPBOARD + SHARE ---------- */
  let tEl = $('.toast');
  if (!tEl) {
    tEl = D.createElement('div');
    tEl.className = 'toast';
    tEl.setAttribute('role', 'status');
    D.body.appendChild(tEl);
  }
  let toastTimer = 0;
  function toast(msg) {
    tEl.textContent = msg;
    tEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => tEl.classList.remove('on'), 2400);
  }
  window.__toast = toast;

  function copy(text, msg) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(
        () => toast(msg || 'COPIED'),
        () => toast(text)
      );
    } else {
      toast(text);
    }
  }

  function share(title, url) {
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => {});
    } else {
      copy(url, 'LINK COPIED');
    }
  }

  function el(tag, cls, txt) {
    const node = D.createElement(tag);
    if (cls) node.className = cls;
    if (txt != null) node.textContent = txt;
    return node;
  }

  /* ---------- THEMES + LITE MODE ---------- */
  function hexRgb(h) {
    const n = parseInt(h.slice(1), 16);
    return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  }

  function applyTheme(name, save) {
    const t = THEMES[name];
    if (!t) return;
    R.style.setProperty('--ar', hexRgb(t.a));
    R.style.setProperty('--br', hexRgb(t.b));
    R.style.setProperty('--cr', hexRgb(t.c));
    $$('[data-theme]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.theme === name ? 'true' : 'false'));
    if (setThemeCallback) setThemeCallback(t);
    if (save) {
      try {
        localStorage.setItem('ck-theme', name);
      } catch {}
    }
  }

  let savedTheme = 'nova';
  try {
    savedTheme = localStorage.getItem('ck-theme') || 'nova';
  } catch {}
  if (!THEMES[savedTheme]) savedTheme = 'nova';
  applyTheme(savedTheme, false);

  D.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-theme]');
    if (b) applyTheme(b.dataset.theme, true);
  });

  // Konami Code -> Hidden Hyper Theme
  const KC = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let ki = 0;
  addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === KC[ki]) {
      ki++;
      if (ki === KC.length) {
        ki = 0;
        applyTheme('hyper', true);
        toast('HYPER MODE UNLOCKED');
      }
    } else {
      ki = k === KC[0] ? 1 : 0;
    }
  });

  let lite = false;
  try {
    lite = /[?&]lite=1/.test(location.search) || localStorage.getItem('lite') === '1';
  } catch {}
  const liteBtns = $$('[data-lite]');
  function setLite(on, quiet) {
    lite = !!on;
    try {
      localStorage.setItem('lite', lite ? '1' : '0');
    } catch {}
    liteBtns.forEach((b) => b.setAttribute('aria-pressed', lite ? 'true' : 'false'));
    if (setLiteCallback) setLiteCallback(lite);
    if (!quiet) toast(lite ? 'LITE 3D ON - lighter rendering' : 'LITE 3D OFF - full 3D quality');
  }
  liteBtns.forEach((b) => {
    b.setAttribute('aria-pressed', lite ? 'true' : 'false');
    b.addEventListener('click', () => setLite(!lite));
  });

  /* ---------- SECTION FEATURES & OVERLAYS ---------- */
  const sectionsApi = initSectionFeatures({ D, RM, fine, $, $$, el, copy, share, getEngine });

  /* ---------- SCROLL + LENIS + SECTION MEASUREMENT ---------- */
  let maxS = 1;
  let heads = [];
  function measureHeads() {
    heads = $$('main h2.h').map((elNode) => ({
      el: elNode,
      y: elNode.getBoundingClientRect().top + scrollY,
      v: 0
    }));
  }
  function measure() {
    maxS = Math.max(1, R.scrollHeight - innerHeight);
    measureHeads();
    const eng = getEngine();
    if (eng) {
      const kfs = SECTORS.map((sec, idx) => {
        const sEl = D.getElementById(sec.id);
        return sEl && maxS > 0 ? Math.min(1, Math.max(0, (sEl.getBoundingClientRect().top + scrollY) / maxS)) : idx / (SECTORS.length - 1);
      });
      kfs[0] = 0;
      for (let i = 1; i < kfs.length; i++) {
        if (kfs[i] <= kfs[i - 1] + 0.01) kfs[i] = Math.min(1, kfs[i - 1] + 0.01);
      }
      eng.setSectionKeyframes(kfs);
    }
  }
  measure();

  let lenis = null;
  let jumping = false;
  let progJump = false;
  let jumpT = 0;
  if (hasGSAP && window.Lenis && !RM) {
    lenis = new window.Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      normalizeWheel: true,
      smoothTouch: false,
      touchMultiplier: 1.6,
      infinite: false
    });
    lenis.on('scroll', window.ScrollTrigger.update);
    window.gsap.ticker.add((t) => lenis.raf(t * 1000));
    window.gsap.ticker.lagSmoothing(250, 33);
    setTimeout(() => window.gsap.ticker.lagSmoothing(0), 8000);
  }
  window.__lenisHold = (o) => {
    if (lenis) o ? lenis.stop() : lenis.start();
  };

  function settleReveals() {
    if (RM || !hasGSAP) return;
    const vh = innerHeight;
    const vis = [];
    const all = $$('main .rv:not(#home .rv)');
    for (const item of all) {
      const r = item.getBoundingClientRect();
      if (r.bottom < 0) window.gsap.set(item, { opacity: 1, y: 0, scale: 1, overwrite: 'auto' });
      else if (r.top < vh * 0.92) vis.push(item);
    }
    if (vis.length) {
      window.gsap.fromTo(
        vis,
        { opacity: 0, y: 40, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 1.0, ease: 'power4.out', stagger: 0.07, overwrite: 'auto' }
      );
    }
  }

  function setJump(on) {
    if (jumping === on) return;
    jumping = on;
    R.classList.toggle('jumping', on);
    if (!on) {
      progJump = false;
      settleReveals();
    }
  }

  const easeIO = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);
  const easeO = (t) => 1 - Math.pow(1 - t, 4);

  function goTo(target) {
    const y0 = scrollY;
    const elTarget = typeof target === 'string' ? $(target) : typeof target === 'number' ? null : target;
    const y1 = typeof target === 'number' ? target : elTarget ? elTarget.getBoundingClientRect().top + y0 : 0;
    const dist = Math.abs(y1 - y0);
    const vh = innerHeight;
    const far = dist > vh * 1.4;
    if (lenis) {
      const dur = Math.min(2.4, Math.max(0.8, 0.8 + (dist / vh) * 0.2));
      if (far) {
        progJump = true;
        setJump(true);
        clearTimeout(jumpT);
        jumpT = setTimeout(() => setJump(false), dur * 1000 + 350);
      }
      lenis.scrollTo(target, {
        offset: 0,
        duration: dur,
        easing: far ? easeIO : easeO,
        onComplete: () => {
          if (far) {
            clearTimeout(jumpT);
            jumpT = setTimeout(() => setJump(false), 70);
          }
        }
      });
    } else {
      if (elTarget && elTarget.scrollIntoView) elTarget.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
      else scrollTo({ top: typeof target === 'number' ? target : 0, behavior: RM ? 'auto' : 'smooth' });
    }
  }
  window.__goTo = goTo;

  /* ---------- MOBILE MENU & SPRING ---------- */
  window.__mkSpring = function (k, c) {
    const dt = 1 / 240;
    let x = 0;
    let v = 0;
    const xs = [];
    let t = 0;
    for (let i = 0; i < 2400; i++) {
      v += (-k * (x - 1) - c * v) * dt;
      x += v * dt;
      t += dt;
      xs.push(x);
      if (i > 20 && Math.abs(x - 1) < 0.0008 && Math.abs(v) < 0.002) break;
    }
    const N = Math.min(64, Math.max(24, Math.round(t * 70)));
    const o = [];
    for (let j = 0; j <= N; j++) {
      o.push(j === 0 ? 0 : j === N ? 1 : +xs[Math.min(xs.length - 1, Math.round((j / N) * (xs.length - 1)))].toFixed(4));
    }
    return { ease: `linear(${o.join(',')})`, ms: Math.round(t * 1000) };
  };
  try {
    if (window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0,1)')) {
      R.style.setProperty('--spm', window.__mkSpring(120, 21.9).ease);
    }
  } catch {}

  const linksEl = $('#links');
  const menuBtn = $('#menuBtn');
  let menuOpen = false;
  function setMenu(o) {
    if (menuOpen === o) return;
    menuOpen = o;
    if (o && menuBtn) {
      const br = menuBtn.getBoundingClientRect();
      const ox = br.left + br.width / 2;
      const oy = br.top + br.height / 2;
      const rr = Math.hypot(Math.max(ox, innerWidth - ox), Math.max(oy, innerHeight - oy)) + 48;
      linksEl.style.setProperty('--ox', `${ox}px`);
      linksEl.style.setProperty('--oy', `${oy}px`);
      linksEl.style.setProperty('--d', `${rr * 2}px`);
    }
    linksEl.classList.toggle('open', o);
    R.classList.toggle('menu-open', o);
    menuBtn.setAttribute('aria-expanded', o ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    if (lenis) o ? lenis.stop() : lenis.start();
    if (o) {
      const f = linksEl.querySelector('a');
      if (f) setTimeout(() => f.focus({ preventScroll: true }), 60);
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  D.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const h = a.getAttribute('href');
      if (!h || h.length < 2) return;
      const t = $(h);
      if (!t) return;
      e.preventDefault();
      const wasOpen = menuOpen;
      setMenu(false);
      if (wasOpen) requestAnimationFrame(() => goTo(t));
      else goTo(t);
      history.replaceState(null, '', h);
    });
  });
  const toTopBtn = $('#toTop');
  if (toTopBtn) toTopBtn.addEventListener('click', () => goTo(0));

  initOverlays({ D, RM, fine, $, $$, el, copy, share, goTo, applyTheme, getEngine, sectionsApi });
  const hudApi = initHudAndRadar({ D, R, RM, fine, $, $$, getEngine, goTo, isMenuOpen: () => menuOpen });

  /* ---------- PRELOADER + GSAP REVEALS & CARD TILTS ---------- */
  R.classList.add('loading');
  let readyDone = false;
  let introTL = null;
  const ASM = { v: 0 };

  (function setupReveals() {
    if (RM || !hasGSAP) {
      ASM.v = 1;
      const eng = getEngine();
      if (eng) eng.introFactor = 1;
      return;
    }
    const gsap = window.gsap;
    const letters = $$('.ch');
    gsap.set(letters, { yPercent: 115 });
    introTL = gsap.timeline({ paused: true });
    introTL.to(letters, { yPercent: 0, duration: 1.4, ease: 'power4.out', stagger: { each: 0.045, from: 'center' } });
    introTL.to('#home .rv', { opacity: 1, y: 0, scale: 1, duration: 1.05, ease: 'power4.out', stagger: 0.11 }, 0.3);
    ASM.v = 0;
    introTL.to(
      ASM,
      {
        v: 1,
        duration: 2.6,
        ease: 'power3.out',
        onUpdate: () => {
          const eng = getEngine();
          if (eng) eng.introFactor = ASM.v;
        }
      },
      0
    );
    introTL.fromTo('#heroGlow', { opacity: 0 }, { opacity: 1, duration: 2.0, ease: 'power2.out' }, 0.2);

    window.ScrollTrigger.batch('main .rv:not(#home .rv)', {
      start: 'top 90%',
      onEnter: (b) => {
        if (!jumping) gsap.to(b, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power4.out', stagger: 0.08, overwrite: 'auto' });
      },
      onLeaveBack: (b) => {
        if (jumping) gsap.set(b, { opacity: 0, y: 40, scale: 0.985, overwrite: 'auto' });
        else gsap.to(b, { opacity: 0, y: 40, scale: 0.985, duration: 0.45, overwrite: 'auto' });
      }
    });

    $$('main section').forEach((sec) => {
      if (sec.id === 'home') return;
      const l = D.createElement('i');
      l.className = 'sline';
      l.setAttribute('aria-hidden', 'true');
      sec.insertBefore(l, sec.firstChild);
      gsap.to(l, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 88%', end: 'top 38%', scrub: true } });
    });

    const rail = $('.rail i');
    if (rail) gsap.to(rail, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#timeline', start: 'top 72%', end: 'bottom 58%', scrub: true } });

    $$('.wm').forEach((w) => {
      gsap.fromTo(w, { yPercent: -14, xPercent: 6 }, { yPercent: 14, xPercent: -6, ease: 'none', scrollTrigger: { trigger: w.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    const csCard = $('#csCard');
    const csHead = $('#csHead');
    const csSheen = $('#csSheen');
    if (csCard && gsap.matchMedia) {
      gsap.matchMedia().add({ d: '(min-width:768px)', m: '(max-width:767px)' }, (ctx) => {
        const sm2 = ctx.conditions.m;
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#csStage', start: 'top bottom', end: 'center 55%', scrub: true } });
        tl.fromTo(csCard, { rotationX: sm2 ? 0 : 18, scale: sm2 ? 1 : 1.04, force3D: true }, { rotationX: 0, scale: 1 }, 0)
          .fromTo(csHead, { y: 0 }, { y: -80 }, 0)
          .fromTo(csSheen, { opacity: 0.85 }, { opacity: 0 }, 0);
      });
    }

    if (gsap.matchMedia) {
      gsap.matchMedia().add({ d: '(min-width:768px)', m: '(max-width:767px)' }, (ctx) => {
        const mob = ctx.conditions.m;
        const a = mob ? 22 : 30;
        const s0 = mob ? 0.94 : 0.88;
        const cy = mob ? 42 : 76;
        $$('.c3d').forEach((elNode) => {
          if (mob) {
            const tm = gsap.timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                trigger: elNode,
                start: 'top 100%',
                end: 'top 68%',
                scrub: true,
                onToggle: (st) => elNode.classList.toggle('tilting', st.isActive)
              }
            });
            tm.fromTo(elNode, { y: 20 }, { y: 0 }, 0).fromTo(elNode, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0);
            return;
          }
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: elNode,
              start: 'top 100%',
              end: 'center 60%',
              scrub: true,
              onToggle: (st) => elNode.classList.toggle('tilting', st.isActive),
              onUpdate: (st) => elNode.classList.toggle('flat', st.progress >= 0.995)
            }
          });
          tl.fromTo(elNode, { '--tilt': a, '--ts': s0, '--cy': cy }, { '--tilt': 0, '--ts': 1, '--cy': 0 }, 0).fromTo(elNode, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
        });
      });
    }
  })();

  function releasePreloader() {
    if (readyDone) return;
    readyDone = true;
    const pre = $('#pre');
    const lbl = $('#preL');
    if (lbl) lbl.textContent = 'ENGAGE';
    setTimeout(() => {
      R.classList.remove('loading');
      try {
        measure();
        if (hasGSAP) window.ScrollTrigger.refresh();
      } catch {}
      setTimeout(() => {
        requestAnimationFrame(() => {
          if (pre) {
            pre.classList.add('done');
            setTimeout(() => pre.parentNode && pre.parentNode.removeChild(pre), 2200);
          }
          if (introTL) setTimeout(() => introTL.play(), RM ? 0 : 420);
        });
      }, RM ? 0 : 220);
    }, RM ? 0 : 60);
  }
  setTimeout(releasePreloader, 3400);

  // Fast scroll jump detector
  (function initFastScrollDetector() {
    let lastY = scrollY;
    let lastT = performance.now();
    let vE = 0;
    let nT = 0;
    const exit = () => {
      nT = setTimeout(() => {
        if (!progJump) setJump(false);
      }, 320);
    };
    addEventListener(
      'scroll',
      () => {
        const now = performance.now();
        const y = scrollY;
        const d = Math.abs(y - lastY);
        const dt = Math.max(8, now - lastT);
        vE = vE * 0.6 + (d / dt) * 1000 * 0.4;
        lastY = y;
        lastT = now;
        if (RM || progJump) return;
        const thr = Math.max(1500, innerHeight * 2.2);
        if (d > innerHeight * 0.8 || vE > thr) {
          setJump(true);
          clearTimeout(nT);
          exit();
        } else if (jumping && vE > thr * 0.45) {
          clearTimeout(nT);
          exit();
        } else if (jumping && !nT) {
          exit();
        }
      },
      { passive: true }
    );
  })();

  /* ---------- SCROLL PROGRESS BAR & MAIN FRAME LOOP ---------- */
  const nav = $('#nav');
  const depthEl = $('#depth');
  const hudEl = $('#hud');
  const themesEl = $('#themes');
  const glowEl = $('#heroGlow');
  const mqEl = $('.marquee .track');

  const sp = el('div', 'spb');
  const spf = el('i');
  const sph = el('b', 'spb-h');
  sp.setAttribute('aria-hidden', 'true');
  sph.setAttribute('aria-hidden', 'true');
  sp.appendChild(spf);
  D.body.appendChild(sp);
  D.body.appendChild(sph);

  let lastD = -1;
  let navOn = false;
  let hudV = 1;
  let gx = 0;
  let gy = 0;
  let gInit = false;
  let sv = 0;
  let prevSy = scrollY;
  let prevT = performance.now();
  let mqA = null;
  let mqR = 1;
  let mqL = 1;
  let mqT = 0;

  let dbg = null;
  let dbgT = 0;
  let lastTick = 0;
  const fr = [];
  if (/[?&]fps\b/.test(location.search)) {
    dbg = D.createElement('div');
    dbg.style.cssText = 'position:fixed;left:8px;top:8px;z-index:9999;padding:6px 9px;border-radius:8px;background:rgba(0,0,0,.76);color:#9fe;font:11px/1.4 ui-monospace,monospace;pointer-events:none;white-space:pre';
    dbg.setAttribute('aria-hidden', 'true');
    D.body.appendChild(dbg);
  }

  function frameLoop() {
    const now = performance.now();
    const sy = scrollY;
    const sc = sy > 30;
    if (sc !== navOn && nav) {
      navOn = sc;
      nav.classList.toggle('scrolled', sc);
    }

    const p = maxS > 0 ? Math.min(1, Math.max(0, sy / maxS)) : 0;
    spf.style.transform = `scaleX(${p.toFixed(4)})`;
    sph.style.transform = `translate3d(${(p * innerWidth).toFixed(1)}px,0,0)`;
    sph.style.opacity = p > 0.004 && p < 0.996 ? 1 : 0;

    const dtS = (now - prevT) / 1000;
    if (dtS > 0) {
      sv += ((sy - prevSy) / dtS - sv) * 0.14;
      prevSy = sy;
      prevT = now;
    }

    if (!RM) {
      const vhh = innerHeight;
      for (let hi = 0; hi < (innerWidth < 820 ? 0 : heads.length); hi++) {
        const hd = heads[hi];
        const off = Math.min(34, Math.max(-34, (hd.y - (sy + vhh * 0.5)) * -0.07));
        if (hd.y > sy - vhh && hd.y < sy + vhh * 2 && Math.abs(off - hd.v) > 0.25) {
          hd.v = off;
          hd.el.style.translate = `0 ${off.toFixed(1)}px`;
        }
      }
      if (mqEl && innerWidth >= 820) {
        if (!mqA && mqEl.getAnimations) mqA = mqEl.getAnimations()[0] || null;
        if (mqA) {
          mqR += (1 + Math.min(5, Math.max(-4, sv * 0.008)) - mqR) * 0.1;
          if (now - mqT > 90) {
            const dm = Math.abs(mqR - 1) < 0.03 ? 1 : mqR;
            if (Math.abs(dm - mqL) > 0.12 || (dm === 1 && mqL !== 1)) {
              mqL = dm;
              mqT = now;
              mqA.playbackRate = dm;
            }
          }
        }
      }
    }

    if (glowEl && !RM && sy < innerHeight * 1.3) {
      const hw = innerWidth;
      const hh = innerHeight;
      const m = hudApi.mouse;
      const gtx = hw / 2 + (fine ? m.tx * Math.min(hw * 0.12, 160) : Math.sin(now / 1700) * 50);
      const gty = hh * 0.45 + (fine ? -m.ty * 90 : Math.cos(now / 2100) * 40);
      if (!gInit) {
        gx = gtx;
        gy = gty;
        gInit = true;
      }
      gx += (gtx - gx) * 0.07;
      gy += (gty - gy) * 0.07;
      glowEl.style.transform = `translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0)`;
    }

    const d = Math.round(p * 116);
    if (d !== lastD && depthEl) {
      lastD = d;
      depthEl.textContent = `00${d}`.slice(-3);
    }
    const hv = p > 0.97 ? 0 : 1;
    if (hv !== hudV && hudEl && themesEl) {
      hudV = hv;
      hudEl.style.opacity = hv;
      themesEl.style.opacity = hv;
      themesEl.style.pointerEvents = hv ? 'auto' : 'none';
    }

    hudApi.updateCursorFrame();

    const eng = getEngine();
    if (eng && !menuOpen) {
      eng.setScrollState(p, sv);
      eng.render(now, !!window.__sheet);
      hudApi.sync3DTargetLock();
    }

    if (dbg && eng) {
      if (lastTick) fr.push(now - lastTick);
      lastTick = now;
      if (fr.length > 120) fr.shift();
      if (now - dbgT > 500 && fr.length) {
        dbgT = now;
        const s = fr.reduce((a, b) => a + b, 0);
        const wk = Math.max(...fr);
        const st = eng.getStats();
        dbg.textContent = `fps ${(1000 * fr.length / s).toFixed(0)}   worst ${wk.toFixed(0)} ms\ncalls ${st.calls}  tris ${st.triangles}  sectors ${st.visibleSectors}  dpr ${st.dpr.toFixed(2)}`;
      }
    }
  }

  if (hasGSAP) window.gsap.ticker.add(frameLoop);
  else {
    (function rafFallback() {
      requestAnimationFrame(rafFallback);
      frameLoop();
    })();
  }

  const T0 = D.title;
  D.addEventListener('visibilitychange', () => {
    D.title = D.hidden ? 'Warp paused... come back, pilot' : T0;
    const eng = getEngine();
    if (eng) eng.paused = D.hidden;
  });

  let rz = 0;
  let rzW = innerWidth;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (innerWidth > 900 && menuOpen) setMenu(false);
      if (!fine && innerWidth === rzW) return;
      rzW = innerWidth;
      measure();
      const eng = getEngine();
      if (eng) eng.resize();
      if (hasGSAP) window.ScrollTrigger.refresh();
    }, 220);
  });

  return { measure, releasePreloader };
}
