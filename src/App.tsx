import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  PROJECTS,
  SERVICES,
  SKILL_NODES,
  TECH_NODES,
  type ProjectItem,
  type ServiceItem,
  type SkillNode,
  type TechNode,
} from './data/portfolioData';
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

  const [activeZone, setActiveZone] = useState(0);
  const [progress, setProgress] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);

  const [selectedSkill, setSelectedSkill] = useState<SkillNode>(SKILL_NODES[0]);
  const [selectedTech, setSelectedTech] = useState<TechNode>(TECH_NODES[0]);
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(null);
  const [activeService, setActiveService] = useState<ServiceItem>(SERVICES[0]);

  useEffect(() => {
    const onResize = () => {
      setCapabilities(detectDeviceCapabilities());
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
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
  }, [preloaderVisible]);

  useEffect(() => {
    const minDelay = capabilities.prefersReducedMotion ? 120 : 1150;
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

  return (
    <div className="relative min-h-screen text-slate-100">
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

      <ScrollProgressBar progress={progress} activeZone={activeZone} />

      <TopNavigation
        activeZone={activeZone}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        lite2D={lite2D}
        webglAvailable={capabilities.webglAvailable && !contextLost}
        onToggleLite2D={handleToggleLite2D}
      />

      {/* Single continuous 3D world OR clean 2D fallback */}
      {use3D ? (
        <Suspense fallback={<Fallback2DWorld progress={progress} />}>
          <NovaWorldCanvas
            capabilities={capabilities}
            selectedSkillId={selectedSkill.id}
            onSelectSkill={setSelectedSkill}
            selectedTechId={selectedTech.id}
            onSelectTech={setSelectedTech}
            activeProjectId={inspectedProject?.id ?? null}
            onInspectProject={setInspectedProject}
            activeServiceId={activeService.id}
            onSelectService={setActiveService}
            onWorldReady={() => setWorldReady(true)}
            onContextLost={() => setContextLost(true)}
          />
        </Suspense>
      ) : (
        <Fallback2DWorld progress={progress} />
      )}

      <main id="main-world" className="pointer-events-none relative z-10">
        <WorldSections
          activeZone={activeZone}
          onZoneChange={setActiveZone}
          onProgressChange={setProgress}
          selectedSkill={selectedSkill}
          onSelectSkill={setSelectedSkill}
          selectedTech={selectedTech}
          onSelectTech={setSelectedTech}
          onInspectProject={(proj) =>
            setInspectedProject(PROJECTS.find((p) => p.id === proj.id) ?? proj)
          }
          activeService={activeService}
          onSelectService={setActiveService}
          heroReady={!preloaderVisible}
          reducedMotion={capabilities.prefersReducedMotion}
        />
      </main>

      <FloatingDock activeZone={activeZone} />

      <ProjectInspectorModal
        project={inspectedProject}
        onClose={() => setInspectedProject(null)}
        webglAvailable={use3D}
        reducedMotion={capabilities.prefersReducedMotion}
      />
    </div>
  );
}

export default App;
