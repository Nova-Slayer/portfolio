import { SECTORS } from './data.js';

/**
 * Initializes desktop cursor ring, Target Lock (DOM + 3D raycast), Sector Radar,
 * warp burst transitions, section observers, card spotlight/tilt, and IST clock.
 */
export function initHudAndRadar({ D, R, RM, fine, $, $$, getEngine, goTo, isMenuOpen }) {
  const hudSec = $('#hudSec');
  const ringEl = $('#curRing');
  const dotEl = $('#curDot');

  const mouse = { tx: 0, ty: 0, px: -999, py: -999, rx: -999, ry: -999, rs: 1, rt: 1, seen: false };
  let domLockEl = null;
  let threeHoverTarget = null;
  let lk = null;
  let lb = null;

  if (fine && !RM) {
    lk = D.createElement('div');
    lk.className = 'lk';
    lk.setAttribute('aria-hidden', 'true');
    lk.innerHTML = '<i></i><i></i><i></i><i></i><b></b>';
    D.body.appendChild(lk);
    lb = lk.lastChild;
  }

  function updateTargetLock() {
    if (!lk || R.classList.contains('jumping')) {
      if (lk) lk.classList.remove('on');
      R.classList.remove('lock');
      return;
    }
    if (domLockEl) {
      const r = domLockEl.getBoundingClientRect();
      if (r.width > innerWidth * 0.9 || r.height > innerHeight * 0.9 || r.bottom < 0 || r.top > innerHeight) {
        lk.classList.remove('on');
        R.classList.remove('lock');
        return;
      }
      const p = 8;
      lk.style.width = `${r.width + p * 2}px`;
      lk.style.height = `${r.height + p * 2}px`;
      lk.style.transform = `translate(${r.left - p}px,${r.top - p}px)`;
      const t = (domLockEl.getAttribute('aria-label') || (domLockEl.querySelector('h3,b') || domLockEl).textContent)
        .replace(/\s+/g, ' ')
        .trim();
      lb.textContent = t.length > 26 ? `${t.slice(0, 25)}...` : t;
      lk.classList.add('on');
      R.classList.add('lock');
      return;
    }
    if (threeHoverTarget) {
      const { rect, label } = threeHoverTarget;
      lk.style.width = `${rect.width}px`;
      lk.style.height = `${rect.height}px`;
      lk.style.transform = `translate(${rect.left.toFixed(1)}px,${rect.top.toFixed(1)}px)`;
      lb.textContent = label.length > 26 ? `${label.slice(0, 25)}...` : label;
      lk.classList.add('on');
      R.classList.add('lock');
      return;
    }
    lk.classList.remove('on');
    R.classList.remove('lock');
  }

  window.__set3DHoverTarget = (hit) => {
    threeHoverTarget = hit;
    if (!domLockEl) {
      mouse.rt = hit ? 1.65 : 1;
      if (ringEl) ringEl.classList.toggle('hov', !!hit);
      updateTargetLock();
    }
  };

  if (!RM && fine) {
    addEventListener(
      'pointermove',
      (e) => {
        mouse.tx = (e.clientX / innerWidth) * 2 - 1;
        mouse.ty = -((e.clientY / innerHeight) * 2 - 1);
        mouse.px = e.clientX;
        mouse.py = e.clientY;
        const eng = getEngine();
        if (eng) eng.setPointer(mouse.tx, mouse.ty, e.clientX, e.clientY);
        if (!mouse.seen && ringEl && dotEl) {
          mouse.seen = true;
          mouse.rx = e.clientX;
          mouse.ry = e.clientY;
          ringEl.style.opacity = 1;
          dotEl.style.opacity = 1;
        }
      },
      { passive: true }
    );
    D.addEventListener(
      'pointerover',
      (e) => {
        const hoverable = e.target.closest && e.target.closest('a,button,.skill,.proj,.ch,.sw,.node-pill,.cs-tile');
        mouse.rt = hoverable ? 1.7 : threeHoverTarget ? 1.65 : 1;
        if (ringEl) ringEl.classList.toggle('hov', !!(hoverable || threeHoverTarget));

        const lockable = e.target.closest && e.target.closest('a[href],button,.c3d,.btn,.node-pill');
        if (lockable && !lockable.matches('.sw,.dots a,.menu-btn,.cs-tile')) {
          domLockEl = lockable;
          updateTargetLock();
        } else if (domLockEl) {
          domLockEl = null;
          updateTargetLock();
        }
      },
      { passive: true }
    );
    R.addEventListener('pointerleave', () => {
      if (ringEl) ringEl.style.opacity = 0;
      if (dotEl) dotEl.style.opacity = 0;
      domLockEl = null;
      threeHoverTarget = null;
      updateTargetLock();
    });
    R.addEventListener('pointerenter', () => {
      if (mouse.seen && ringEl && dotEl) {
        ringEl.style.opacity = 1;
        dotEl.style.opacity = 1;
      }
    });

    $$('.cockpit-card, .dk').forEach((card) => {
      let raf = 0;
      const max = card.classList.contains('proj') ? 4 : 5;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.setProperty('--sx', `${px * 100}%`);
          card.style.setProperty('--sy', `${py * 100}%`);
          if (card.classList.contains('c3d')) {
            card.style.setProperty('--hx', ((0.5 - py) * max).toFixed(2));
            card.style.setProperty('--hy', ((px - 0.5) * max).toFixed(2));
          }
        });
      });
      card.addEventListener('pointerenter', () => {
        clearTimeout(card._t);
        card.classList.remove('rel');
        card.classList.add('hv');
      });
      card.addEventListener('pointerleave', () => {
        cancelAnimationFrame(raf);
        if (card.classList.contains('c3d')) {
          card.classList.add('rel');
          card.style.setProperty('--hx', 0);
          card.style.setProperty('--hy', 0);
          card._t = setTimeout(() => card.classList.remove('rel', 'hv'), 540);
        }
      });
    });

    $$('.btn:not(.top-btn)').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--tx', `${(e.clientX - r.left - r.width / 2) * 0.16}px`);
        b.style.setProperty('--ty', `${(e.clientY - r.top - r.height / 2) * 0.24}px`);
      });
      b.addEventListener('pointerleave', () => {
        b.style.setProperty('--tx', '0px');
        b.style.setProperty('--ty', '0px');
      });
    });
  }

  if (!RM) {
    addEventListener(
      'pointerdown',
      (e) => {
        const interactiveDom =
          e.target.closest &&
          e.target.closest('a,button,input,textarea,select,.dk,.fx,.gh,.sl,#qv,#cp,#cm,.node-pill,.proj-active-panel');
        const eng = getEngine();
        if (eng && !interactiveDom && !isMenuOpen()) eng.triggerPulse(e.clientX, e.clientY);
        if ($$('.rip').length <= 5) {
          const r = D.createElement('i');
          r.className = 'rip';
          r.style.left = `${e.clientX}px`;
          r.style.top = `${e.clientY}px`;
          r.addEventListener('animationend', () => r.remove());
          D.body.appendChild(r);
        }
      },
      { passive: true }
    );
  }

  const wj = D.createElement('div');
  wj.className = 'wj';
  wj.setAttribute('aria-hidden', 'true');
  D.body.appendChild(wj);
  wj.addEventListener('animationend', () => wj.classList.remove('go'));
  const far = (t) => Math.abs(t.getBoundingClientRect().top) > innerHeight * 1.4;
  const warp = () => {
    if (RM) return;
    wj.classList.remove('go');
    void wj.offsetWidth;
    wj.classList.add('go');
  };

  const rd = D.createElement('nav');
  rd.className = 'rdr';
  rd.setAttribute('aria-label', 'Sector radar');
  let rh = '<span class="rs" aria-hidden="true"></span><b class="rc" aria-hidden="true">01</b>';
  SECTORS.forEach((x, i) => {
    const a = (i / SECTORS.length) * 6.2832 - 1.5708;
    const r = [26, 17, 31][i % 3];
    rh += `<button type="button" data-id="${x.id}" aria-label="Go to ${x.label}" style="left:${(39 + Math.cos(a) * r - 4).toFixed(1)}px;top:${(39 + Math.sin(a) * r - 4).toFixed(1)}px"></button>`;
  });
  rd.innerHTML = rh;
  const rc = rd.querySelector('.rc');
  D.body.appendChild(rd);
  rd.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const t = D.getElementById(b.dataset.id);
    if (t && far(t)) warp();
    goTo(`#${b.dataset.id}`);
  });
  function radarSet(id) {
    $$('button', rd).forEach((b) => (b.className = b.dataset.id === id ? 'a' : ''));
    const sec = SECTORS.find((s) => s.id === id);
    if (sec && rc) rc.textContent = sec.num;
  }

  D.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"],.top-btn');
      if (!a) return;
      if (a.classList.contains('top-btn')) {
        if (scrollY > innerHeight * 1.4) warp();
        return;
      }
      const id = a.getAttribute('href').slice(1);
      const t = id && D.getElementById(id);
      if (t && far(t)) warp();
    },
    true
  );

  const navLinks = $$('.links a.l');
  const dotLinks = $$('.dots a');
  const bn = $('#sector');
  let lastBannerId = null;
  let pendBanner = 0;
  let hideBanner = 0;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const id = e.target.id;
          const secMeta = SECTORS.find((s) => s.id === id);
          if (hudSec) {
            hudSec.textContent = `${id === 'preview' ? 'DECK' : id.toUpperCase()}${secMeta ? ` \u00b7 ${secMeta.world}` : ''}`;
          }
          const navPill = $('#navSectorPill');
          if (navPill && secMeta) {
            navPill.innerHTML = `<em>${secMeta.num} \u00b7 ${secMeta.world}</em>`;
          }
          radarSet(id);
          const navId = id === 'preview' ? 'home' : id === 'online' ? 'contact' : id === 'focus' ? 'journey' : id;
          navLinks.forEach((l) => {
            const on = l.getAttribute('href') === `#${navId}`;
            l.classList.toggle('active', on);
            if (on) l.setAttribute('aria-current', 'true');
            else l.removeAttribute('aria-current');
          });
          dotLinks.forEach((l) => l.classList.toggle('on', l.getAttribute('href') === `#${id}`));
          if (id !== 'skills' && id !== 'projects') {
            const eng = getEngine();
            if (eng) eng.clearSubFocus();
          }
          if (bn && id !== lastBannerId) {
            clearTimeout(pendBanner);
            pendBanner = setTimeout(() => {
              const first = lastBannerId === null;
              lastBannerId = id;
              if ((first && id === 'home') || R.classList.contains('jumping')) return;
              if (secMeta) {
                bn.innerHTML = `<em>SECTOR ${secMeta.num}/09</em> ${secMeta.label} <em>\u00b7 ${secMeta.world}</em>`;
                bn.classList.add('on');
                clearTimeout(hideBanner);
                hideBanner = setTimeout(() => bn.classList.remove('on'), 1800);
              }
            }, 400);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    $$('main section').forEach((s) => io.observe(s));

    const pauseIO = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.classList.toggle('paused', !e.isIntersecting)),
      { rootMargin: '100px 0px' }
    );
    $$('.spin,.bob,.marquee .track,.status b,.scroll-ind,.wip,.hline,.role').forEach((node) => pauseIO.observe(node));

    const inIO = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in', 'on');
            inIO.unobserve(e.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    $$('.about-copy p,.ev').forEach((node) => inIO.observe(node));
  }

  // IST Clock
  const mhHud = $('#mh');
  const hT = $('#hT');
  const waitPre = setInterval(() => {
    if (!D.getElementById('pre')) {
      clearInterval(waitPre);
      if (mhHud) mhHud.classList.add('on');
    }
  }, 300);
  function clock() {
    if (D.hidden || !hT) return;
    try {
      hT.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false });
    } catch {}
  }
  clock();
  setInterval(clock, 1000);

  return {
    mouse,
    updateCursorFrame: () => {
      if (mouse.seen && ringEl && dotEl) {
        mouse.rx += (mouse.px - mouse.rx) * 0.2;
        mouse.ry += (mouse.py - mouse.ry) * 0.2;
        mouse.rs += (mouse.rt - mouse.rs) * 0.2;
        ringEl.style.transform = `translate3d(${mouse.rx.toFixed(1)}px,${mouse.ry.toFixed(1)}px,0) scale(${mouse.rs.toFixed(3)})`;
        dotEl.style.transform = `translate3d(${mouse.px}px,${mouse.py}px,0)`;
      }
    },
    sync3DTargetLock: () => {
      if (threeHoverTarget && !domLockEl) updateTargetLock();
    }
  };
}
