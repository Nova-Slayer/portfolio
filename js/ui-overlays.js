import { PROJECTS, SECTORS, SKILLS, VIS } from './data.js';
import { esc } from './ui-sections.js';

/**
 * Initializes morphing modal sheets (Quick View, Command Palette),
 * card 3-dot context menu, and global click/keyboard accessibility routing.
 */
export function initOverlays(ctx) {
  const {
    D,
    RM,
    fine,
    $,
    $$,
    el,
    copy,
    share,
    goTo,
    applyTheme,
    getEngine,
    sectionsApi
  } = ctx;

  /* ---------- CARD CONTEXT MENU (#cm) ---------- */
  const cm = el('div');
  cm.id = 'cm';
  cm.setAttribute('role', 'menu');
  cm.innerHTML =
    '<button role="menuitem" data-a="view">Quick view</button><button role="menuitem" data-a="copy">Copy link</button><button role="menuitem" data-a="share">Share</button>';
  D.body.appendChild(cm);

  let cmCard = null;
  let cmBtn = null;
  function cmClose() {
    if (!cmCard) return;
    cm.classList.remove('on');
    if (cmBtn) cmBtn.setAttribute('aria-expanded', 'false');
    cmCard = null;
  }
  function cardLink(c) {
    const a = $('a.pill, a.btn', c);
    return a ? a.href : `${location.href.split('#')[0]}#${(c.closest('section') || {}).id || ''}`;
  }
  addEventListener('scroll', cmClose, { passive: true });

  /* ---------- COMPOSITOR MORPH ENGINE ---------- */
  const MX_E = 'cubic-bezier(.22,1,.36,1)';
  const SPR = !!(window.__mkSpring && window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0,1)'));
  const SP_OPEN = SPR ? window.__mkSpring(190, 22) : { ease: MX_E, ms: 640 };
  const SP_CLOSE = SPR ? window.__mkSpring(260, 32.25) : { ease: 'cubic-bezier(.3,.75,.12,1)', ms: 500 };

  let shOpen = false;
  let qvOpen = false;
  let cpOpen = false;

  function lockSheet(o) {
    shOpen = o;
    if (o) window.__sheet = true;
    if (window.__lenisHold) window.__lenisHold(o);
  }
  function sheetIdle() {
    window.__sheet = !!(qvOpen || cpOpen);
  }
  function blockScroll(e) {
    if (!shOpen) return;
    const s = e.target && e.target.closest ? e.target.closest('.qv-p,.cp-l') : null;
    if (s && s.scrollHeight > s.clientHeight + 1) return;
    if (e.cancelable) e.preventDefault();
  }
  addEventListener('wheel', blockScroll, { passive: false, capture: true });
  addEventListener('touchmove', blockScroll, { passive: false, capture: true });

  function mxSrc(e) {
    if (!e || !e.getBoundingClientRect) return null;
    const r = e.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return null;
    return { l: r.left, t: r.top, w: r.width, h: r.height };
  }
  function mxState(p, s) {
    const L = p.offsetLeft;
    const T = p.offsetTop;
    const W = p.offsetWidth;
    const H = p.offsetHeight;
    if (!s) {
      const w = W * 0.5;
      const h = Math.min(H * 0.35, 200);
      s = { l: L + (W - w) / 2, t: T + (H - h) / 2, w, h };
    }
    const sx = Math.max(0.04, s.w / W);
    const sy = Math.max(0.04, s.h / H);
    const dx = s.l + s.w / 2 - (L + W / 2);
    const dy = s.t + s.h / 2 - (T + H / 2);
    return { transform: `translate3d(${dx}px,${dy}px,0) scale(${sx},${sy})` };
  }
  function mxCur(p) {
    const cs = getComputedStyle(p);
    return { transform: cs.transform, opacity: cs.opacity };
  }
  function mxAnim(p, from, to, dur, ease, fadeIn, done) {
    if (p._mx) p._mx.cancel();
    const kf = [Object.assign({ offset: 0 }, from), fadeIn ? { opacity: 1, offset: 0.3 } : { opacity: from.opacity, offset: 0.6 }, Object.assign({ offset: 1 }, to)];
    const a = p.animate(kf, { duration: RM ? 1 : dur, easing: ease, fill: 'forwards' });
    p._mx = a;
    a.onfinish = () => {
      a.onfinish = null;
      if (done) done();
    };
    return a;
  }
  function mxOpen(p, src) {
    const re = !!p._mx;
    const from = re ? mxCur(p) : Object.assign({ opacity: 0 }, mxState(p, mxSrc(src)));
    return mxAnim(p, from, { transform: 'translate3d(0,0,0) scale(1,1)', opacity: 1 }, SP_OPEN.ms, SP_OPEN.ease, true);
  }
  function mxClose(p, src, done) {
    if (!p._mx) {
      if (done) done();
      return;
    }
    mxAnim(p, mxCur(p), Object.assign({ opacity: 0 }, mxState(p, mxSrc(src))), SP_CLOSE.ms, SP_CLOSE.ease, false, () => {
      const a = p._mx;
      p._mx = null;
      if (a) a.cancel();
      if (done) done();
    });
  }

  /* ---------- QUICK VIEW MODAL (#qv) ---------- */
  const qv = el('div');
  qv.id = 'qv';
  qv.hidden = true;
  qv.innerHTML =
    '<div class="qv-b" data-x></div><div class="qv-p" role="dialog" aria-modal="true" aria-labelledby="qvT" tabindex="-1"><button class="qv-x" data-x aria-label="Close">&#10005;</button><div class="qv-v"></div><span class="qv-k"></span><h3 id="qvT"></h3><p class="qv-d"></p><div class="qv-t"></div><div class="qv-a"></div><div class="qv-n"><button data-n="-1" aria-label="Previous">&larr;</button><span></span><button data-n="1" aria-label="Next">&rarr;</button></div></div>';
  D.body.appendChild(qv);

  let qvKind = 'proj';
  let qvIdx = 0;
  let qvSrcEl = null;
  let qvFrom = null;

  function openQV(kind, idx, srcEl, keep) {
    qvKind = kind;
    const list = kind === 'proj' ? PROJECTS : SKILLS;
    qvIdx = ((idx % list.length) + list.length) % list.length;
    const item = list[qvIdx];
    qvSrcEl = srcEl || (kind === 'proj' ? $$('.proj')[qvIdx] : sectionsApi.skillInspector);

    qv.style.setProperty('--c', item.c);
    const v = $('.qv-v', qv);
    const a = $('.qv-a', qv);
    const t = $('.qv-t', qv);
    v.textContent = '';
    a.textContent = '';
    t.textContent = '';

    if (kind === 'proj') {
      v.innerHTML = VIS[item.v] || '';
      $('.qv-k', qv).textContent = `${item.y} // ${item.status}`;
      $('#qvT', qv).textContent = item.n;
      $('.qv-d', qv).textContent = item.d;
      item.t.forEach((tag) => t.appendChild(el('span', null, tag)));

      const ghBtn = el('a', 'btn primary sm');
      ghBtn.href = item.g;
      ghBtn.target = '_blank';
      ghBtn.rel = 'noopener noreferrer';
      ghBtn.appendChild(el('span', null, 'Open on GitHub'));
      a.appendChild(ghBtn);
    } else {
      v.innerHTML = `<div class="qv-skill-emblem"><svg class="i" viewBox="0 0 24 24">${item.ic}</svg><span>${esc(item.shapeLabel)}</span></div>`;
      $('.qv-k', qv).textContent = item.tier;
      $('#qvT', qv).textContent = item.n;
      $('.qv-d', qv).textContent = item.d;
      item.tags.forEach((tag) => t.appendChild(el('span', null, tag)));

      const goBtn = el('button', 'btn sm');
      goBtn.type = 'button';
      goBtn.dataset.goto = '#projects';
      goBtn.appendChild(el('span', null, 'See my builds'));
      a.appendChild(goBtn);
    }

    const cb = el('button', 'btn sm');
    cb.type = 'button';
    cb.dataset.cp = '1';
    cb.appendChild(el('span', null, 'Copy link'));
    a.appendChild(cb);
    $('.qv-n span', qv).textContent = `${qvIdx + 1} / ${list.length}`;

    if (keep) return;
    const pan = $('.qv-p', qv);
    qvFrom = D.activeElement;
    qvOpen = true;
    qv.hidden = false;
    pan.scrollTop = 0;
    pan.classList.remove('in');
    mxOpen(pan, qvSrcEl);
    lockSheet(true);
    qv.classList.add('on');
    requestAnimationFrame(() => {
      pan.classList.add('in');
      pan.focus({ preventScroll: true });
    });
  }
  window.__openProjectQuickView = (idx) => openQV('proj', idx, $$('.proj')[idx], false);
  window.__openSkillQuickView = (idx) => openQV('skill', idx, sectionsApi.skillInspector, false);

  let qvSw = 0;
  function stepQV(d) {
    const pan = $('.qv-p', qv);
    pan.classList.remove('in');
    clearTimeout(qvSw);
    qvSw = setTimeout(() => {
      if (!qvOpen) return;
      openQV(qvKind, qvIdx + d, qvSrcEl, true);
      pan.scrollTop = 0;
      pan.classList.add('in');
    }, 170);
  }
  function closeQV() {
    if (!qvOpen) return;
    qvOpen = false;
    clearTimeout(qvSw);
    const pan = $('.qv-p', qv);
    pan.classList.remove('in');
    qv.classList.remove('on');
    lockSheet(false);
    mxClose(pan, qvSrcEl, () => {
      if (!qvOpen) {
        qv.hidden = true;
        pan.style.translate = '';
        pan.style.transition = '';
      }
      sheetIdle();
    });
    if (qvFrom && qvFrom.focus) qvFrom.focus({ preventScroll: true });
  }

  // Touch swipe-to-dismiss on Quick View
  (function initQVSwipe() {
    const pan = $('.qv-p', qv);
    const bd = qv.firstChild;
    let y0 = 0;
    let dy = 0;
    let on = false;
    let t0 = 0;
    pan.addEventListener(
      'touchstart',
      (e) => {
        on = qvOpen && e.touches.length === 1 && pan.scrollTop <= 0;
        if (!on) return;
        y0 = e.touches[0].clientY;
        dy = 0;
        t0 = e.timeStamp;
        pan.style.transition = 'none';
        bd.style.transition = 'none';
      },
      { passive: true }
    );
    pan.addEventListener(
      'touchmove',
      (e) => {
        if (!on) return;
        const d = e.touches[0].clientY - y0;
        if (d <= 0) {
          if (dy > 0) {
            dy = 0;
            pan.style.translate = '';
          }
          return;
        }
        if (e.cancelable) e.preventDefault();
        dy = d;
        pan.style.translate = `0 ${(d * 0.92).toFixed(1)}px`;
        bd.style.opacity = String(Math.max(0.15, 1 - d / 520));
      },
      { passive: false }
    );
    function end(e) {
      if (!on) return;
      on = false;
      const v = dy / Math.max(1, e.timeStamp - t0);
      bd.style.transition = '';
      bd.style.opacity = '';
      pan.style.transition = 'translate .45s cubic-bezier(.22,1,.36,1)';
      const dismiss = dy > 110 || v > 0.7;
      pan.style.translate = '';
      dy = 0;
      if (dismiss) closeQV();
    }
    pan.addEventListener('touchend', end);
    pan.addEventListener('touchcancel', end);
  })();

  /* ---------- COMMAND PALETTE (#cp) ---------- */
  const cp = el('div');
  cp.id = 'cp';
  cp.hidden = true;
  cp.innerHTML =
    '<div class="cp-b" data-x></div><div class="cp-p" role="dialog" aria-modal="true" aria-label="Command palette"><input class="cp-i" type="text" placeholder="Type a command..." aria-label="Search commands" autocomplete="off" spellcheck="false"><ul class="cp-l" role="listbox"></ul><div class="cp-f"><span>UP/DOWN move</span><span>ENTER run</span><span>ESC close</span></div></div>';
  D.body.appendChild(cp);

  let cpSel = 0;
  let cpItems = [];
  const cpIn = $('.cp-i', cp);
  const cpL = $('.cp-l', cp);
  let cpFrom = null;

  function cmds() {
    const o = [];
    SECTORS.forEach((s) => o.push({ t: `Go to ${s.label}`, k: 'Navigate', r: () => goTo(`#${s.id}`) }));
    PROJECTS.forEach((p, idx) => o.push({ t: `Open ${p.n}`, k: 'Project', r: () => openQV('proj', idx, $$('.proj')[idx], false) }));
    SKILLS.forEach((sk, idx) =>
      o.push({
        t: `Inspect ${sk.n}`,
        k: 'Skill',
        r: () => {
          goTo('#skills');
          sectionsApi.selectSkill(idx, true);
        }
      })
    );
    [['Nova', 'nova'], ['Aurora', 'aurora'], ['Ember', 'ember'], ['Orchid', 'orchid']].forEach((s) =>
      o.push({ t: `Theme: ${s[0]}`, k: 'Theme', r: () => applyTheme(s[1], true) })
    );
    [['GitHub', 'https://github.com/Nova-Slayer'], ['YouTube', 'https://youtube.com/@novaslayeryt'], ['Discord', 'https://discord.gg/VTU9XYJeqR']].forEach((s) =>
      o.push({ t: `Open ${s[0]}`, k: 'Link', r: () => window.open(s[1], '_blank', 'noopener,noreferrer') })
    );
    o.push({ t: 'Share this portfolio', k: 'Action', r: () => share(D.title, location.href.split('#')[0]) });
    o.push({ t: 'Back to top', k: 'Action', r: () => goTo(0) });
    return o;
  }

  function cpRender() {
    const q = cpIn.value.trim().toLowerCase();
    cpItems = cmds().filter((i) => !q || i.t.toLowerCase().includes(q) || i.k.toLowerCase().includes(q));
    cpSel = 0;
    cpL.textContent = '';
    if (!cpItems.length) {
      cpL.appendChild(el('li', 'cp-e', 'No match. Try "theme", "skills", or "projects".'));
      return;
    }
    cpItems.forEach((it, n) => {
      const li = el('li', n ? '' : 'a');
      li.setAttribute('role', 'option');
      li.dataset.i = String(n);
      li.appendChild(el('span', null, it.t));
      li.appendChild(el('small', null, it.k));
      cpL.appendChild(li);
    });
  }
  function cpMove(d) {
    if (!cpItems.length) return;
    const l = $$('li', cpL);
    l[cpSel].classList.remove('a');
    cpSel = (cpSel + d + cpItems.length) % cpItems.length;
    l[cpSel].classList.add('a');
    l[cpSel].scrollIntoView({ block: 'nearest' });
  }
  function cpRun(n) {
    const it = cpItems[n];
    if (!it) return;
    cpClose(true);
    setTimeout(it.r, 60);
  }
  function openCP() {
    if (cpOpen) return;
    cmClose();
    if (qvOpen) closeQV();
    cpFrom = D.activeElement;
    cpOpen = true;
    cp.hidden = false;
    cpIn.value = '';
    cpRender();
    const cpP = $('.cp-p', cp);
    cpP.classList.remove('in');
    mxOpen(cpP, $('.kbtn'));
    lockSheet(true);
    cp.classList.add('on');
    requestAnimationFrame(() => {
      cpP.classList.add('in');
      cpIn.focus({ preventScroll: true });
    });
  }
  function cpClose(skipFocus) {
    if (!cpOpen) return;
    cpOpen = false;
    cp.classList.remove('on');
    const cpP = $('.cp-p', cp);
    cpP.classList.remove('in');
    lockSheet(false);
    mxClose(cpP, $('.kbtn'), () => {
      if (!cpOpen) cp.hidden = true;
      sheetIdle();
    });
    if (!skipFocus && cpFrom && cpFrom.focus) cpFrom.focus({ preventScroll: true });
  }
  cpIn.addEventListener('input', cpRender);

  const nav = $('#nav');
  const navActions = $('#navActions') || nav;
  const menuBtn = $('#menuBtn');
  if (navActions && menuBtn) {
    const kb = el('button', 'kbtn');
    kb.type = 'button';
    kb.setAttribute('aria-label', 'Open command palette');
    kb.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>CMD K</span>';
    kb.addEventListener('click', openCP);
    navActions.insertBefore(kb, menuBtn);
  }

  /* ---------- GLOBAL CLICKS + KEYBOARD ROUTING ---------- */
  D.addEventListener('click', (e) => {
    const t = e.target;
    const c = t.closest ? t.closest.bind(t) : null;
    if (!c) return;

    const mbn = c('.m3b');
    if (mbn) {
      const card = mbn.closest('.cockpit-card, .dk');
      if (cmCard === card) {
        cmClose();
        return;
      }
      cmClose();
      cmCard = card;
      cmBtn = mbn;
      mbn.setAttribute('aria-expanded', 'true');
      const r = mbn.getBoundingClientRect();
      cm.style.left = `${Math.max(8, Math.min(innerWidth - 184, r.right - 176))}px`;
      cm.style.top = `${Math.max(8, Math.min(innerHeight - 150, r.bottom + 8))}px`;
      cm.classList.add('on');
      $('button', cm).focus({ preventScroll: true });
      return;
    }

    const menuAct = c('#cm [data-a]');
    if (menuAct) {
      const cd = cmCard;
      const act = menuAct.dataset.a;
      cmClose();
      if (act === 'view') {
        if (cd && cd.id === 'skillInspector') openQV('skill', sectionsApi.getActiveSkillIdx(), cd, false);
        else if (cd && cd.dataset.projCard != null) openQV('proj', +cd.dataset.projCard, cd, false);
      } else if (act === 'copy') {
        copy(cardLink(cd), 'LINK COPIED');
      } else if (cd) {
        share(($('h3', cd) || {}).textContent || D.title, cardLink(cd));
      }
      return;
    }

    const hadMenu = !!cmCard;
    if (cmCard) cmClose();

    const openSkillBtn = c('[data-open-skill]');
    if (openSkillBtn) {
      openQV('skill', +openSkillBtn.dataset.openSkill, sectionsApi.skillInspector, false);
      return;
    }
    const openProjBtn = c('[data-open-proj]');
    if (openProjBtn) {
      const idx = +openProjBtn.dataset.openProj;
      openQV('proj', idx, $$('.proj')[idx], false);
      return;
    }
    const focusProjBtn = c('[data-focus-proj]');
    if (focusProjBtn) {
      sectionsApi.selectProject(+focusProjBtn.dataset.focusProj, true);
      return;
    }
    const prevTile = c('.cs-tile[data-proj-idx]');
    if (prevTile) {
      sectionsApi.selectProject(+prevTile.dataset.projIdx, true);
    }

    const projCard = c('.proj[data-proj-card]');
    if (!hadMenu && !qvOpen && !cpOpen && projCard && !c('a,button,[role="menuitem"]') && !(getSelection && String(getSelection()))) {
      const idx = +projCard.dataset.projCard;
      sectionsApi.selectProject(idx, true);
      openQV('proj', idx, projCard, false);
      return;
    }

    if (qvOpen) {
      if (c('[data-x]')) {
        closeQV();
        return;
      }
      const n = c('[data-n]');
      if (n) {
        stepQV(+n.dataset.n);
        return;
      }
      if (c('[data-cp]')) {
        const list = qvKind === 'proj' ? PROJECTS : SKILLS;
        const it = list[qvIdx];
        copy(it.g || `${location.href.split('#')[0]}#${qvKind === 'proj' ? 'projects' : 'skills'}`, 'LINK COPIED');
        return;
      }
      const g = c('[data-goto]');
      if (g) {
        const h = g.dataset.goto;
        closeQV();
        setTimeout(() => goTo(h), 80);
        return;
      }
    }

    if (cpOpen) {
      if (c('[data-x]')) {
        cpClose();
        return;
      }
      const li = c('.cp-l li[data-i]');
      if (li) cpRun(+li.dataset.i);
      return;
    }

    const cb = c('[data-copy]');
    if (cb) {
      copy(cb.dataset.copy, 'COPIED');
      return;
    }

    const fl = c('.idc-flip');
    if (fl) {
      const idc = fl.closest('.idc');
      const on = idc.classList.toggle('flip');
      $('.idc-f', idc).inert = on;
      $('.idc-b', idc).inert = !on;
      const eng = getEngine();
      if (eng) eng.notifySectionAction('about', 'flip');
      requestAnimationFrame(() => {
        const f = $(`.idc-${on ? 'b' : 'f'} .idc-flip`, idc);
        if (f) f.focus({ preventScroll: true });
      });
    }
  });

  addEventListener('keydown', (e) => {
    const k = e.key;
    if (fine && (e.ctrlKey || e.metaKey) && k.toLowerCase() === 'k') {
      e.preventDefault();
      cpOpen ? cpClose() : openCP();
      return;
    }
    if (cpOpen) {
      if (k === 'Escape') cpClose();
      else if (k === 'ArrowDown' || k === 'ArrowUp') {
        e.preventDefault();
        cpMove(k === 'ArrowDown' ? 1 : -1);
      } else if (k === 'Enter') {
        e.preventDefault();
        cpRun(cpSel);
      } else if (k === 'Tab') e.preventDefault();
      return;
    }
    if (qvOpen) {
      if (k === 'Escape') closeQV();
      else if (k === 'ArrowRight') stepQV(1);
      else if (k === 'ArrowLeft') stepQV(-1);
      else if (k === 'Tab') {
        const f = $$('button,a[href]', qv);
        const i = f.indexOf(D.activeElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
      return;
    }
    if (k === 'Escape' && cmCard) {
      cmClose();
      if (cmBtn) cmBtn.focus();
    } else if (fine && k === '/' && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) {
      e.preventDefault();
      openCP();
    }
  });
}
