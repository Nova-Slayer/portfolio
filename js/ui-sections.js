import {
  CONTACT_CFG,
  FOCUS_CODE,
  FOCUS_FILES,
  PROJECTS,
  SKILLS,
  VIS
} from './data.js';

export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * Initializes section-level interactive UI: Preview, Skills spatial constellation,
 * Projects 3D gallery HUD, Hero letters, About ID card & stats, Focus terminal,
 * GitHub live feed, Contact channels, and Cipher text reveal.
 */
export function initSectionFeatures(ctx) {
  const { D, RM, fine, $, $$, el, copy, share, getEngine } = ctx;

  // Preview tiles
  const csGrid = $('#csGrid');
  if (csGrid) {
    csGrid.innerHTML = PROJECTS.map(
      (p, idx) =>
        `<a class="cs-tile" href="#projects" data-proj-idx="${idx}" style="--c:${p.c}" aria-label="${esc(p.n)}, see projects"><div class="v">${VIS[p.v]}</div><div class="m"><b>${esc(p.n)}</b><span>${p.y}${p.wip ? ' · building' : ''}</span></div></a>`
    ).join('');
  }

  // Skills spatial constellation UI (no percentage progress bars)
  const skillRail = $('#skillNodeRail');
  const skillInspector = $('#skillInspector');
  let activeSkillIdx = 0;

  function selectSkill(idx, focusCamera) {
    activeSkillIdx = ((idx % SKILLS.length) + SKILLS.length) % SKILLS.length;
    const sk = SKILLS[activeSkillIdx];
    if (skillRail) {
      $$('button', skillRail).forEach((b, k) => {
        const on = k === activeSkillIdx;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    if (skillInspector) {
      skillInspector.style.setProperty('--cc', sk.c);
      skillInspector.dataset.skillIndex = String(activeSkillIdx);
      skillInspector.innerHTML = `
        <div class="skill-ins-head">
          <span class="skill-tier">${esc(sk.tier)}</span>
          <button class="m3b" type="button" aria-label="Skill options" aria-haspopup="menu" aria-expanded="false"><i class="m3" aria-hidden="true"></i></button>
        </div>
        <div class="skill-ins-grid">
          <div class="skill-ins-main">
            <h3>${esc(sk.n)}</h3>
            <span class="lvl">${esc(sk.role)}</span>
            <p>${esc(sk.d)}</p>
            <div class="tags">${sk.tags.map((t) => `<span style="--c:${sk.c}">${esc(t)}</span>`).join('')}</div>
          </div>
          <div class="skill-ins-meta">
            <div class="skill-id-badge">
              <span class="av" aria-hidden="true"><svg class="i" viewBox="0 0 24 24">${sk.ic}</svg></span>
              <span class="shape-tag">${esc(sk.shapeLabel)}</span>
            </div>
            <span class="pill-b">Spatial Node 0${activeSkillIdx + 1}/0${SKILLS.length}</span>
            <button class="btn primary sm qv-trigger" type="button" data-open-skill="${activeSkillIdx}"><span>Inspect Node</span><svg class="i"><use href="#i-ar"/></svg></button>
          </div>
        </div>
      `;
    }
    const eng = getEngine();
    if (eng) {
      eng.notifySectionAction('skills', 'selectSkill', activeSkillIdx);
      if (focusCamera) {
        const offsets = [
          [-1.2, 0.4, -0.8],
          [-0.6, -0.4, -0.6],
          [0.0, 0.5, -0.9],
          [0.7, -0.35, -0.6],
          [1.2, 0.35, -0.8]
        ];
        const o = offsets[activeSkillIdx] || [0, 0, 0];
        eng.setSubFocus(
          { x: o[0] * 0.65, y: o[1] * 0.65, z: o[2] },
          { x: o[0] * 0.45, y: o[1] * 0.45, z: 0 }
        );
      }
    }
  }

  if (skillRail) {
    skillRail.innerHTML = SKILLS.map(
      (sk, idx) =>
        `<button type="button" class="node-pill${idx === 0 ? ' active' : ''}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-skill-btn="${idx}" style="--c:${sk.c}">
          <span class="node-pill-top"><span class="node-dot" aria-hidden="true"></span><span>${esc(sk.n)}</span></span>
          <small>${esc(sk.tier.split('·')[0].trim())}</small>
        </button>`
    ).join('');
    skillRail.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-skill-btn]');
      if (btn) selectSkill(+btn.dataset.skillBtn, true);
    });
  }
  selectSkill(0, false);
  window.__selectSkill = (idx, focusCam = true) => selectSkill(idx, focusCam);

  // Projects gallery HUD + strip
  const projTabs = $('#projTabs');
  const projActiveCard = $('#projActiveCard');
  const projGrid = $('#projGrid');
  let activeProjectIdx = 0;

  if (projGrid) {
    projGrid.innerHTML = PROJECTS.map(
      (p, idx) =>
        `<article class="proj cockpit-card c3d${p.wip ? ' hot' : ''}${idx === 0 ? ' active-proj' : ''}" data-proj-card="${idx}" style="--cc:${p.c};--c:${p.c}">
          <div class="proj-row-hd">
            <span>0${idx + 1} · ${p.y} // ${esc(p.status)}</span>
            <button class="m3b" type="button" aria-label="Card options" aria-haspopup="menu" aria-expanded="false"><i class="m3" aria-hidden="true"></i></button>
          </div>
          <h3>${esc(p.n)}</h3>
          <p class="sbt">${esc(p.d)}</p>
          <div class="tags">${p.t.map((t) => `<span style="--c:${p.c}">${esc(t)}</span>`).join('')}</div>
          <div class="proj-foot">
            <button class="btn sm focus-btn" type="button" data-focus-proj="${idx}"><span>Focus 3D</span></button>
            <a class="btn sm" href="${p.g}" target="_blank" rel="noopener noreferrer" aria-label="View ${esc(p.n)} on GitHub"><span>GitHub</span><svg class="i"><use href="#i-ar"/></svg></a>
          </div>
        </article>`
    ).join('');
  }

  function selectProject(idx, focusCamera = true) {
    activeProjectIdx = ((idx % PROJECTS.length) + PROJECTS.length) % PROJECTS.length;
    const p = PROJECTS[activeProjectIdx];

    if (projTabs) {
      $$('[data-proj-tab]', projTabs).forEach((b, k) => {
        const on = k === activeProjectIdx;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    $$('.proj[data-proj-card]').forEach((c, k) => c.classList.toggle('active-proj', k === activeProjectIdx));

    if (projActiveCard) {
      projActiveCard.style.setProperty('--c', p.c);
      projActiveCard.style.setProperty('--cc', p.c);
      projActiveCard.innerHTML = `
        <div class="proj-hud-meta">
          <span class="proj-hud-year">0${activeProjectIdx + 1}/0${PROJECTS.length} · ${p.y}</span>
          ${p.wip ? '<span class="wip">NOW BUILDING</span>' : `<span class="proj-status-tag">${esc(p.status)}</span>`}
        </div>
        <h3>${esc(p.n)}</h3>
        <p class="proj-hud-spec">${esc(p.spec)}</p>
        <p class="proj-hud-desc">${esc(p.d)}</p>
        <div class="tags">${p.t.map((t) => `<span style="--c:${p.c}">${esc(t)}</span>`).join('')}</div>
        <div class="proj-hud-actions">
          <a class="btn primary sm" href="${p.g}" target="_blank" rel="noopener noreferrer"><span>Open on GitHub</span><svg class="i"><use href="#i-ar"/></svg></a>
          <button class="btn sm" type="button" data-open-proj="${activeProjectIdx}"><span>Inspect Deep Dive</span></button>
        </div>
      `;
    }

    const eng = getEngine();
    if (eng) {
      eng.notifySectionAction('projects', 'selectProject', activeProjectIdx);
      if (focusCamera) {
        const camShifts = [
          [-0.6, 0.25, -0.9],
          [0.0, 0.35, -1.1],
          [0.6, 0.25, -0.9]
        ];
        const s = camShifts[activeProjectIdx] || [0, 0, 0];
        eng.setSubFocus({ x: s[0], y: s[1], z: s[2] }, { x: s[0] * 0.2, y: 0, z: 0 });
      }
    }
  }

  if (projTabs) {
    projTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-proj-tab]');
      if (btn) selectProject(+btn.dataset.projTab, true);
      const stepBtn = e.target.closest('[data-proj-step]');
      if (stepBtn) selectProject(activeProjectIdx + +stepBtn.dataset.projStep, true);
    });
  }
  selectProject(0, false);
  window.__selectProject = (idx) => selectProject(idx, true);

  // Hero clean role cycler (zero CSS keyframe compositor glitches)
  (function initHeroRoleCycle() {
    const roleSpans = $$('#home .role > span');
    if (!roleSpans.length) return;
    let idx = 0;
    roleSpans[0].classList.add('on');
    if (RM || roleSpans.length === 1) return;
    setInterval(() => {
      if (D.hidden) return;
      roleSpans[idx].classList.remove('on');
      idx = (idx + 1) % roleSpans.length;
      roleSpans[idx].classList.add('on');
    }, 2200);
  })();

  // Marquee, year, hero letter splits
  const mqTrack = $('#mqTrack');
  if (mqTrack) {
    const words = ['Python', 'HTML', 'CSS', 'JavaScript', 'AI Prompting', 'Discord Bots', 'Building in public', 'New Delhi'];
    let mh = '';
    for (let r = 0; r < 2; r++) words.forEach((w) => (mh += `<span>${w}</span><i>✦</i>`));
    mqTrack.innerHTML = mh;
  }

  const yrEl = $('#yr');
  if (yrEl) yrEl.textContent = String(new Date().getFullYear());

  (function initHeroLetters() {
    const h1 = $('#hero-title');
    if (!h1) return;
    h1.setAttribute('aria-label', 'Chandan Kumar');
    h1.querySelectorAll('i').forEach((node) => {
      const text = node.textContent;
      node.setAttribute('aria-hidden', 'true');
      node.textContent = '';
      for (let k = 0; k < text.length; k++) {
        const b = D.createElement('b');
        b.className = 'ch';
        b.textContent = text.charAt(k);
        node.appendChild(b);
      }
    });
    function fit() {
      h1.style.fontSize = '';
      const cs = getComputedStyle(h1);
      const ps = getComputedStyle(h1.parentNode);
      const fs = parseFloat(cs.fontSize);
      const avail = h1.parentNode.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
      const kids = [].slice.call(h1.children);
      const row = cs.flexDirection === 'row';
      const need = row
        ? kids.reduce((a, k) => a + k.scrollWidth, 0) + (parseFloat(cs.columnGap) || 0) * (kids.length - 1)
        : Math.max(...kids.map((k) => k.scrollWidth));
      if (need > avail) h1.style.fontSize = `${(((fs * avail) / need) * 0.97).toFixed(1)}px`;
    }
    fit();
    (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(fit);
    let ft;
    addEventListener('resize', () => {
      clearTimeout(ft);
      ft = setTimeout(fit, 120);
    });
  })();

  // About ID card holo sheen + stat counters
  const idc = $('.idc');
  if (idc && fine && !RM) {
    let ir = 0;
    idc.addEventListener(
      'pointermove',
      (e) => {
        if (ir) return;
        const x = e.clientX;
        const y = e.clientY;
        ir = requestAnimationFrame(() => {
          ir = 0;
          const r = idc.getBoundingClientRect();
          idc.style.setProperty('--mx', ((x - r.left) / r.width).toFixed(3));
          idc.style.setProperty('--my', ((y - r.top) / r.height).toFixed(3));
        });
      },
      { passive: true }
    );
  }

  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          so.unobserve(e.target);
          const b = e.target;
          const to = +b.dataset.to;
          const t0 = performance.now();
          if (RM) {
            b.textContent = to;
            return;
          }
          (function countStep(n) {
            const k = Math.min(1, (n - t0) / 1200);
            b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
            if (k < 1) requestAnimationFrame(countStep);
          })(t0);
        });
      },
      { threshold: 0.6 }
    );
    $$('.stats b').forEach((b) => so.observe(b));
  } else {
    $$('.stats b').forEach((b) => (b.textContent = b.dataset.to));
  }

  // Focus tabs + typed terminal + 3D matrix sync
  const tabs = $$('.fx-tabs button');
  const panes = $$('.fx-pane');
  const pre = $('#fxC');
  const fp = $('.fx-panel');
  let ft = 0;

  function typeIt(i) {
    clearTimeout(ft);
    const s = FOCUS_CODE[i];
    let n = 0;
    if (RM) {
      pre.textContent = s;
      return;
    }
    pre.textContent = '';
    (function t() {
      n += 2;
      pre.textContent = s.slice(0, n);
      if (n < s.length) ft = setTimeout(t, 24);
    })();
  }

  function pickFocus(i, f, type) {
    tabs.forEach((b, k) => {
      const on = k === i;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      panes[k].hidden = !on;
    });
    fp.style.setProperty('--c', tabs[i].dataset.c);
    if (type && !RM && panes[i].animate) {
      panes[i].animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], {
        duration: 480,
        easing: 'cubic-bezier(.22,1,.36,1)'
      });
    }
    $('#fxF').textContent = FOCUS_FILES[i];
    if (type) typeIt(i);
    else pre.textContent = FOCUS_CODE[i];
    if (f) tabs[i].focus();

    const eng = getEngine();
    if (eng) eng.notifySectionAction('focus', 'selectFocus', i);
  }

  if (tabs.length) {
    pickFocus(0, false, false);
    tabs.forEach((b, i) => b.addEventListener('click', () => pickFocus(i, false, true)));
    $('.fx-tabs').addEventListener('keydown', (e) => {
      const i = tabs.indexOf(D.activeElement);
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d || i < 0) return;
      e.preventDefault();
      pickFocus((i + d + tabs.length) % tabs.length, true, true);
    });
  }

  // Cipher unscramble
  if (!RM && 'IntersectionObserver' in window) {
    const G = '01<>/_#$%&*+';
    const scr = (elNode) => {
      if (elNode._s) return;
      elNode._s = 1;
      const t = elNode.textContent;
      const n = t.length;
      const t0 = performance.now();
      (function f(now) {
        const p = Math.min(1, (now - t0) / 560);
        const k = Math.floor(p * n);
        let o = '';
        for (let i = 0; i < n; i++) {
          const c = t.charAt(i);
          o += i < k || c === ' ' || c === '/' ? c : G.charAt((Math.random() * G.length) | 0);
        }
        elNode.textContent = p < 1 ? o : t;
        if (p < 1) requestAnimationFrame(f);
        else elNode._s = 0;
      })(t0);
    };
    const eio = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          eio.unobserve(e.target);
          scr(e.target);
        });
      },
      { threshold: 0.9 }
    );
    $$('.eyebrow').forEach((node) => eio.observe(node));
    if (fine) $$('#links a.l').forEach((a) => a.addEventListener('mouseenter', () => scr(a)));
  }

  // Live GitHub API Feed (#ghLive)
  (function initGitHubLive() {
    const box = $('#ghLive');
    const ln = $('a[href*="github.com/"]');
    if (!box || !ln) return;
    const m = ln.getAttribute('href').match(/github\.com\/([^\/?#]+)/);
    if (!m) return;
    const u = m[1];
    const KEY = `gh:${u}`;
    function ago(d) {
      const s = (Date.now() - new Date(d)) / 1000;
      if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
      if (s < 86400) return `${Math.round(s / 3600)}h ago`;
      if (s < 2592000) return `${Math.round(s / 86400)}d ago`;
      if (s < 31536000) return `${Math.round(s / 2592000)}mo ago`;
      return `${Math.round(s / 31536000)}y ago`;
    }
    function draw(p, r) {
      box.textContent = '';
      box.appendChild(el('h3', null, `Live from GitHub / @${u}`));
      const st = el('div', 'st');
      [
        [p.public_repos, 'Public repos'],
        [p.followers, 'Followers'],
        [new Date(p.created_at).getFullYear(), 'On GitHub since']
      ].forEach((x) => {
        const d = el('div');
        d.appendChild(el('b', null, x[0]));
        d.appendChild(el('span', null, x[1]));
        st.appendChild(d);
      });
      box.appendChild(st);
      const ul = el('ul');
      r.filter((x) => !x.fork && String(x.html_url).startsWith('https://github.com/'))
        .slice(0, 4)
        .forEach((x) => {
          const li = el('li');
          const l = el('a');
          l.href = x.html_url;
          l.target = '_blank';
          l.rel = 'noopener noreferrer';
          l.appendChild(el('span', null, x.name + (x.language ? `  /  ${x.language}` : '')));
          l.appendChild(el('small', null, `pushed ${ago(x.pushed_at)}`));
          li.appendChild(l);
          ul.appendChild(li);
        });
      if (ul.children.length) box.appendChild(ul);
      box.hidden = false;
      const eng = getEngine();
      if (eng) eng.notifySectionAction('online', 'githubLoaded', p.public_repos);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }
    function load() {
      try {
        const c = JSON.parse(sessionStorage.getItem(KEY) || 'null');
        if (c && Date.now() - c.t < 6e5) {
          draw(c.p, c.r);
          return;
        }
      } catch {}
      const ctl = window.AbortController ? new AbortController() : null;
      const to = setTimeout(() => ctl && ctl.abort(), 6000);
      const o = ctl ? { signal: ctl.signal } : {};
      Promise.all([fetch(`https://api.github.com/users/${u}`, o), fetch(`https://api.github.com/users/${u}/repos?sort=pushed&per_page=8`, o)])
        .then((rs) => {
          if (!rs[0].ok || !rs[1].ok) throw 0;
          return Promise.all([rs[0].json(), rs[1].json()]);
        })
        .then((d) => {
          clearTimeout(to);
          try {
            sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), p: d[0], r: d[1] }));
          } catch {}
          draw(d[0], d[1]);
        })
        .catch(() => clearTimeout(to));
    }
    const sec = $('#online');
    if ('IntersectionObserver' in window && sec) {
      const gio = new IntersectionObserver(
        (es) => {
          if (es[0].isIntersecting) {
            gio.disconnect();
            load();
          }
        },
        { rootMargin: '600px 0px' }
      );
      gio.observe(sec);
    } else load();
  })();

  // Contact extras (Email / Copy / Share)
  (function initContactExtras() {
    const cl = $('.c-links');
    if (!cl) return;
    const IC = {
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
      copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
      file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'
    };
    const ic = (n) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
    function mk(label, href, ext, dl, icon) {
      const a = D.createElement('a');
      a.className = 'btn lg';
      a.href = href;
      if (icon) a.insertAdjacentHTML('afterbegin', ic(icon));
      if (ext) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      if (dl) a.setAttribute('download', '');
      a.appendChild(el('span', null, label));
      return a;
    }
    if (CONTACT_CFG.email) {
      cl.appendChild(mk('Email', `mailto:${CONTACT_CFG.email}`, false, false, 'mail'));
      const cb = D.createElement('button');
      cb.type = 'button';
      cb.className = 'btn lg';
      cb.insertAdjacentHTML('afterbegin', ic('copy'));
      cb.appendChild(el('span', null, 'Copy email'));
      cb.addEventListener('click', () => copy(CONTACT_CFG.email, 'EMAIL COPIED'));
      cl.appendChild(cb);
      const nt = $('.c-note');
      if (nt) nt.textContent = 'Best way to reach me is email, or the links above.';
    }
    if (CONTACT_CFG.resume) cl.appendChild(mk('Resume', CONTACT_CFG.resume, false, true, 'file'));
    if (CONTACT_CFG.linkedin) cl.appendChild(mk('LinkedIn', CONTACT_CFG.linkedin, true));

    const sb = D.createElement('button');
    sb.type = 'button';
    sb.className = 'btn lg';
    sb.insertAdjacentHTML('afterbegin', ic('share'));
    sb.appendChild(el('span', null, 'Share'));
    sb.addEventListener('click', () => share(D.title, location.href.split('#')[0]));
    cl.appendChild(sb);
  })();

  return {
    skillInspector,
    getActiveSkillIdx: () => activeSkillIdx,
    selectSkill,
    selectProject
  };
}
