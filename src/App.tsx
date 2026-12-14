import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { PROJECTS, type ProjectItem } from './data/portfolioData';
import { detectDeviceCapabilities, type DeviceCapabilities } from './lib/utils';
import { worldMotion } from './state/worldStore';
import { ambientAudio } from './audio/ambientAudio';
import { Preloader } from './components/ui/Preloader';
import { TopNavigation } from './components/ui/TopNavigation';
import { ScrollProgressBar } from './components/ui/ScrollProgressBar';
import { CustomCursor } from './components/ui/CustomCursor';
import { Fallback2DWorld } from './components/ui/Fallback2DWorld';
import { WorldSections } from './components/ui/WorldSections';
import { ProjectInspectorModal } from './components/ui/ProjectInspectorModal';
import { FloatingDock } from './components/21st/FloatingDock';

const NovaWorldCanvas = lazy(() => import('./world/NovaWorldCanvas'));

export function App() {
  const [capabilities, setCapabilities] = useState<DeviceCapabilities>(() =>
    detectDeviceCapabilities()
  );
  const [lite2D, setLite2D] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [worldReady, setWorldReady] = useState(false);
  const [preloaderVisible, setPreloaderVisible] = useState(true);
  const [entranceSettled, setEntranceSettled] = useState(false);

  const [activeZone, setActiveZone] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        setCapabilities(detectDeviceCapabilities());
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (!capabilities.isFinePointer || capabilities.prefersReducedMotion) return;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      worldMotion.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      worldMotion.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [capabilities.isFinePointer, capabilities.prefersReducedMotion]);

  const use3D = capabilities.webglAvailable && !lite2D && !contextLost;

  useEffect(() => {
    worldMotion.entered = !preloaderVisible;
    if (preloaderVisible) {
      setEntranceSettled(false);
      return;
    }
    const settleDelay = capabilities.prefersReducedMotion ? 100 : 1450;
    const t = window.setTimeout(() => setEntranceSettled(true), settleDelay);
    return () => window.clearTimeout(t);
  }, [capabilities.prefersReducedMotion, preloaderVisible]);

  useEffect(() => {
    const minDelay = capabilities.prefersReducedMotion ? 100 : 880;
    const fallbackCap = window.setTimeout(() => {
      setPreloaderVisible(false);
    }, 2200);

    if (worldReady || !use3D) {
      const t = window.setTimeout(() => setPreloaderVisible(false), minDelay);
      return () => {
        window.clearTimeout(t);
        window.clearTimeout(fallbackCap);
      };
    }

    return () => window.clearTimeout(fallbackCap);
  }, [capabilities.prefersReducedMotion, use3D, worldReady]);

  useEffect(() => {
    return () => {
      ambientAudio.dispose();
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    const next = ambientAudio.toggle();
    setAudioEnabled(next);
  }, []);

  const handleToggleLite2D = useCallback(() => {
    setLite2D((prev) => !prev);
  }, []);

  const handleInspectProject = useCallback((project: ProjectItem) => {
    setInspectedProject(PROJECTS.find((p) => p.id === project.id) ?? project);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen text-zinc-100">
      <a href="#main-world" className="skip-link">
        Skip to content
      </a>

      <Preloader
        visible={preloaderVisible}
        reducedMotion={capabilities.prefersReducedMotion}
      />

      <CustomCursor
        enabled={capabilities.isFinePointer && !capabilities.prefersReducedMotion}
      />

      <ScrollProgressBar activeZone={activeZone} entered={!preloaderVisible} settled={entranceSettled} />

      <TopNavigation
        activeZone={activeZone}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        lite2D={lite2D}
        webglAvailable={capabilities.webglAvailable && !contextLost}
        onToggleLite2D={handleToggleLite2D}
        entered={!preloaderVisible}
        settled={entranceSettled}
      />

      {use3D ? (
        <Suspense fallback={<Fallback2DWorld />}>
          <NovaWorldCanvas
            capabilities={capabilities}
            onWorldReady={() => setWorldReady(true)}
            onContextLost={() => setContextLost(true)}
            onContextRestored={() => setContextLost(false)}
          />
        </Suspense>
      ) : (
        <Fallback2DWorld />
      )}

      <main id="main-world" className="pointer-events-none relative z-10 overflow-x-clip">
        <WorldSections
          onZoneChange={setActiveZone}
          onInspectProject={handleInspectProject}
          heroReady={!preloaderVisible}
          heroSettled={entranceSettled}
          reducedMotion={capabilities.prefersReducedMotion}
          webglAvailable={use3D}
          modalOpen={Boolean(inspectedProject)}
        />
      </main>

      <FloatingDock activeZone={activeZone} entered={!preloaderVisible} settled={entranceSettled} />

        <ProjectInspectorModal
          project={inspectedProject}
          onClose={() => setInspectedProject(null)}
          webglAvailable={use3D}
          reducedMotion={capabilities.prefersReducedMotion}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
