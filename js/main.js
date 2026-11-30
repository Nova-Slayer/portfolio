import { UniverseEngine } from './three-engine.js';
import { buildAboutScene, buildHeroScene, buildPreviewScene } from './scenes-1.js';
import { buildProjectsScene, buildSkillsScene } from './scenes-2.js';
import {
  buildContactScene,
  buildFocusScene,
  buildJourneyScene,
  buildOnlineScene
} from './scenes-3.js';
import { initPortfolioUI } from './ui.js';

let engine = null;

const ui = initPortfolioUI({
  getEngine: () => engine,
  setThemeCallback: (themeObj) => {
    if (engine) engine.setTheme(themeObj);
  },
  setLiteCallback: (on) => {
    if (engine) engine.setLite(on);
  }
});

function startUniverse() {
  const host = document.getElementById('bg');
  if (!host) return;

  try {
    engine = new UniverseEngine(host, {
      onHoverTarget: (hit) => {
        if (window.__set3DHoverTarget) window.__set3DHoverTarget(hit);
      },
      onReady: () => {
        ui.measure();
      }
    });
    window.__engine = engine;

    engine.registerSectors([
      buildHeroScene,
      buildPreviewScene,
      buildAboutScene,
      buildSkillsScene,
      buildProjectsScene,
      buildJourneyScene,
      buildFocusScene,
      buildOnlineScene,
      buildContactScene
    ]);

    // Sync initial theme from DOM
    const activeSw = document.querySelector('.sw[aria-pressed="true"]');
    const themeName = activeSw ? activeSw.dataset.theme : 'nova';
    import('./data.js').then(({ THEMES }) => {
      if (engine && THEMES[themeName]) engine.setTheme(THEMES[themeName]);
    });

    // Staggered idle pre-warming of sections 2..9 so first paint stays instant
    // while avoiding hitching during rapid initial scroll.
    const schedulePrewarm = () => {
      if (!engine || engine.disposed) return;
      const didWork = engine.prewarmNextSector();
      if (didWork) {
        if ('requestIdleCallback' in window) {
          window.requestIdleCallback(() => setTimeout(schedulePrewarm, 140), { timeout: 600 });
        } else {
          setTimeout(schedulePrewarm, 220);
        }
      }
    };
    setTimeout(schedulePrewarm, 900);
  } catch (err) {
    try {
      console.warn('3D universe unavailable, falling back gracefully', err);
    } catch {}
    document.body.classList.add('nogl');
    document.querySelectorAll('[data-lite]').forEach((b) => {
      b.hidden = true;
    });
  }
}

const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
const minPreloaderWait = new Promise((r) => setTimeout(r, RM ? 220 : 2100));

requestAnimationFrame(() => {
  setTimeout(() => {
    startUniverse();
    Promise.all([fontsReady, minPreloaderWait]).then(() => {
      ui.releasePreloader();
    });
  }, 40);
});

if (window.ResizeObserver) {
  let roTimer = 0;
  new ResizeObserver(() => {
    clearTimeout(roTimer);
    roTimer = setTimeout(() => ui.measure(), 120);
  }).observe(document.body);
}

window.addEventListener('load', () => ui.measure());
window.addEventListener('pagehide', () => {
  if (engine) engine.dispose();
});
