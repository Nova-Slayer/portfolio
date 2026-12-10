import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  BRAND_PROFILE,
  PROJECTS,
  SKILL_NODES,
  SOCIAL_CHANNELS,
  TECH_NODES,
  SERVICES,
  JOURNEY_STEPS,
  type ProjectItem,
  type SocialChannel,
} from './data/portfolioData';
import { detectDeviceCapabilities, type DeviceCapabilities } from './lib/utils';
import {
  setCameraFocusOffset,
  worldMotion,
  type AboutSpatialTab,
  type ProjectFilterKey,
  type SkillsSpatialTab,
} from './state/worldStore';
import { ambientAudio } from './audio/ambientAudio';
import { Preloader } from './components/ui/Preloader';
import { TopNavigation } from './components/ui/TopNavigation';
import { ScrollProgressBar } from './components/ui/ScrollProgressBar';
import { CustomCursor } from './components/ui/CustomCursor';
import { Fallback2DWorld } from './components/ui/Fallback2DWorld';
import { WorldSections } from './components/ui/WorldSections';
import { ProjectInspectorModal } from './components/ui/ProjectInspectorModal';
import { FloatingDock } from './components/21st/FloatingDock';
import { CommandPalette } from './components/ui/CommandPalette';
import { StudioToast } from './components/ui/StudioToast';
import { SpatialHudControls } from './components/ui/SpatialHudControls';
import type { SpatialSelectionState, SpatialWorldHandlers } from './world/SpatialInfoWorld';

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
  const [commandOpen, setCommandOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [aboutTab, setAboutTab] = useState<AboutSpatialTab>('bio');
  const [skillsTab, setSkillsTab] = useState<SkillsSpatialTab>('skills');
  const [selectedSkillIndex, setSelectedSkillIndex] = useState(0);
  const [selectedTechIndex, setSelectedTechIndex] = useState(0);
  const [selectedServiceIndex, setSelectedServiceIndex] = useState(0);
  const [projectFilter, setProjectFilter] = useState<ProjectFilterKey>('all');
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [selectedJourneyIndex, setSelectedJourneyIndex] = useState(0);
  const [selectedContactId, setSelectedContactId] = useState('github');
  const [istTime, setIstTime] = useState(() => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
    } catch {
      return 'IST';
    }
  });

  useEffect(() => {
    const syncTime = () => {
      if (document.hidden) return;
      try {
        setIstTime(
          new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }).format(new Date())
        );
      } catch {
        // noop
      }
    };
    const timer = window.setInterval(syncTime, 30000);
    document.addEventListener('visibilitychange', syncTime);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', syncTime);
    };
  }, []);

  const notify = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  useEffect(() => {
    const onResize = () => {
      setCapabilities(detectDeviceCapabilities());
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!capabilities.isFinePointer) return;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      worldMotion.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      worldMotion.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [capabilities.isFinePointer]);

  // Global Ctrl+K / Cmd+K / '/' shortcut for Quick Command Menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      const inEditable = Boolean(
        target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')
      );

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setInspectedProject(null);
        setCommandOpen((prev) => !prev);
        return;
      }

      if (e.key === '/' && !inEditable && !inspectedProject && !commandOpen) {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }

      if (!inEditable && !inspectedProject && !commandOpen && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        if (worldMotion.activeZone === 1) {
          const next = worldMotion.aboutTab === 'bio' ? 'profile' : 'bio';
          worldMotion.aboutTab = next;
          setAboutTab(next);
          ambientAudio.playSelect();
        } else if (worldMotion.activeZone === 2) {
          if (worldMotion.skillsTab === 'stack') {
            const next = (worldMotion.selectedTechIndex + dir + TECH_NODES.length) % TECH_NODES.length;
            worldMotion.selectedTechIndex = next;
            setSelectedTechIndex(next);
          } else if (worldMotion.skillsTab === 'services') {
            const next = (worldMotion.selectedServiceIndex + dir + SERVICES.length) % SERVICES.length;
            worldMotion.selectedServiceIndex = next;
            setSelectedServiceIndex(next);
          } else {
            const next = (worldMotion.selectedSkillIndex + dir + SKILL_NODES.length) % SKILL_NODES.length;
            worldMotion.selectedSkillIndex = next;
            setSelectedSkillIndex(next);
          }
          ambientAudio.playSelect();
        } else if (worldMotion.activeZone === 3) {
          const activeFilter = worldMotion.projectFilter;
          const filtered =
            activeFilter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.group === activeFilter);
          const pool = filtered.length > 0 ? filtered : PROJECTS;
          const currentProj = PROJECTS[worldMotion.selectedProjectIndex] ?? pool[0];
          const curInPool = Math.max(0, pool.findIndex((p) => p.id === currentProj.id));
          const targetProj = pool[(curInPool + dir + pool.length) % pool.length] ?? PROJECTS[0];
          const nextIdx = Math.max(0, PROJECTS.findIndex((p) => p.id === targetProj.id));
          worldMotion.selectedProjectIndex = nextIdx;
          setSelectedProjectIndex(nextIdx);
          ambientAudio.playSelect();
        } else if (worldMotion.activeZone === 4) {
          const next = (worldMotion.selectedJourneyIndex + dir + JOURNEY_STEPS.length) % JOURNEY_STEPS.length;
          worldMotion.selectedJourneyIndex = next;
          setSelectedJourneyIndex(next);
          ambientAudio.playSelect();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, inspectedProject]);

  const use3D = capabilities.webglAvailable && !lite2D && !contextLost;

  useEffect(() => {
    worldMotion.entered = !preloaderVisible;
    if (preloaderVisible) {
      setEntranceSettled(false);
      return;
    }
    const t = window.setTimeout(() => setEntranceSettled(true), 1450);
    return () => window.clearTimeout(t);
  }, [preloaderVisible]);

  useEffect(() => {
    const minDelay = 880;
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
  }, [use3D, worldReady]);

  useEffect(() => {
    return () => {
      ambientAudio.dispose();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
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
    setCommandOpen(false);
    setInspectedProject(PROJECTS.find((p) => p.id === project.id) ?? project);
  }, []);

  const handleOpenCommands = useCallback(() => {
    setInspectedProject(null);
    setCommandOpen(true);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    ambientAudio.playSelect();
    try {
      await navigator.clipboard.writeText(BRAND_PROFILE.email);
      notify('Email copied to clipboard');
    } catch {
      notify(BRAND_PROFILE.email);
    }
  }, [notify]);

  const handleSelectAboutTab = useCallback((tab: AboutSpatialTab) => {
    worldMotion.aboutTab = tab;
    setAboutTab(tab);
  }, []);

  const handleSelectSkillsTab = useCallback((tab: SkillsSpatialTab) => {
    worldMotion.skillsTab = tab;
    setSkillsTab(tab);
  }, []);

  const handleSelectSkillIndex = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(SKILL_NODES.length - 1, idx));
    worldMotion.skillsTab = 'skills';
    worldMotion.selectedSkillIndex = clamped;
    worldMotion.hoveredSkillId = SKILL_NODES[clamped]?.id ?? null;
    setSkillsTab('skills');
    setSelectedSkillIndex(clamped);
    setCameraFocusOffset([-0.22, 0.08, -0.15], [0, 0, 0], 2200);
  }, []);

  const handleSelectTechIndex = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(TECH_NODES.length - 1, idx));
    worldMotion.skillsTab = 'stack';
    worldMotion.selectedTechIndex = clamped;
    setSkillsTab('stack');
    setSelectedTechIndex(clamped);
  }, []);

  const handleSelectServiceIndex = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(SERVICES.length - 1, idx));
    worldMotion.skillsTab = 'services';
    worldMotion.selectedServiceIndex = clamped;
    setSkillsTab('services');
    setSelectedServiceIndex(clamped);
  }, []);

  const handleSelectProjectFilter = useCallback(
    (filter: ProjectFilterKey) => {
      worldMotion.projectFilter = filter;
      setProjectFilter(filter);
      const filtered = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.group === filter);
      if (filtered.length > 0) {
        const currentProj = PROJECTS[selectedProjectIndex];
        if (!currentProj || !filtered.some((p) => p.id === currentProj.id)) {
          const nextIdx = PROJECTS.findIndex((p) => p.id === filtered[0].id);
          if (nextIdx >= 0) {
            worldMotion.selectedProjectIndex = nextIdx;
            setSelectedProjectIndex(nextIdx);
          }
        }
      }
    },
    [selectedProjectIndex]
  );

  const handleSelectProjectIndex = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(PROJECTS.length - 1, idx));
    worldMotion.selectedProjectIndex = clamped;
    worldMotion.hoveredProjectId = PROJECTS[clamped]?.id ?? null;
    setSelectedProjectIndex(clamped);
  }, []);

  const handleSelectJourneyIndex = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(JOURNEY_STEPS.length - 1, idx));
    worldMotion.selectedJourneyIndex = clamped;
    setSelectedJourneyIndex(clamped);
  }, []);

  const handleHighlightContact = useCallback((social: SocialChannel) => {
    const idx = SOCIAL_CHANNELS.findIndex((c) => c.id === social.id);
    if (idx >= 0) worldMotion.selectedContactIndex = idx;
    setSelectedContactId(social.id);
  }, []);

  const handleSelectContact = useCallback(
    (social: SocialChannel) => {
      handleHighlightContact(social);
      if (social.id === 'email') {
        void handleCopyEmail();
        return;
      }
      if (social.href.startsWith('http')) {
        ambientAudio.playSelect();
        const opened = window.open(social.href, '_blank', 'noopener,noreferrer');
        if (!opened) {
          // Reliable fallback if mobile popup blocker intercepts synthetic WebGL tap
          const a = document.createElement('a');
          a.href = social.href;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          document.body.appendChild(a);
          a.click();
          a.remove();
        }
      }
    },
    [handleCopyEmail, handleHighlightContact]
  );

  const spatialSelection = useMemo<SpatialSelectionState>(
    () => ({
      aboutTab,
      skillsTab,
      selectedSkillIndex,
      selectedTechIndex,
      selectedServiceIndex,
      projectFilter,
      selectedProjectIndex,
      selectedJourneyIndex,
      selectedContactId,
      istTime,
    }),
    [
      aboutTab,
      skillsTab,
      selectedSkillIndex,
      selectedTechIndex,
      selectedServiceIndex,
      projectFilter,
      selectedProjectIndex,
      selectedJourneyIndex,
      selectedContactId,
      istTime,
    ]
  );

  const spatialHandlers = useMemo<SpatialWorldHandlers>(
    () => ({
      onSelectSkillIndex: handleSelectSkillIndex,
      onSelectProject: (project, openModal) => {
        const idx = PROJECTS.findIndex((p) => p.id === project.id);
        if (idx >= 0) handleSelectProjectIndex(idx);
        if (openModal) handleInspectProject(project);
      },
      onSelectJourneyIndex: handleSelectJourneyIndex,
      onSelectContact: handleSelectContact,
      onSelectAboutTab: handleSelectAboutTab,
      onCopyEmail: () => {
        void handleCopyEmail();
      },
    }),
    [
      handleCopyEmail,
      handleInspectProject,
      handleSelectAboutTab,
      handleSelectContact,
      handleSelectJourneyIndex,
      handleSelectProjectIndex,
      handleSelectSkillIndex,
    ]
  );

  return (
    <MotionConfig reducedMotion="never">
      <div className="relative min-h-screen text-zinc-100">
        <a href="#main-world" className="skip-link">
          Skip to content
        </a>

        <Preloader
          visible={preloaderVisible}
          reducedMotion={false}
        />

        <CustomCursor
          enabled={capabilities.isFinePointer}
        />

        <ScrollProgressBar
          activeZone={activeZone}
          entered={!preloaderVisible}
          settled={entranceSettled}
        />

        <TopNavigation
          activeZone={activeZone}
          audioEnabled={audioEnabled}
          onToggleAudio={handleToggleAudio}
          lite2D={lite2D}
          webglAvailable={capabilities.webglAvailable && !contextLost}
          onToggleLite2D={handleToggleLite2D}
          onOpenCommands={handleOpenCommands}
          entered={!preloaderVisible}
          settled={entranceSettled}
        />

        {use3D ? (
          <Suspense fallback={<Fallback2DWorld />}>
            <NovaWorldCanvas
              capabilities={capabilities}
              onWorldReady={() => setWorldReady(true)}
              onContextLost={() => setContextLost(true)}
              modalOpen={Boolean(inspectedProject) || commandOpen}
              spatialSelection={spatialSelection}
              spatialHandlers={spatialHandlers}
            />
          </Suspense>
        ) : (
          <Fallback2DWorld />
        )}

        <main id="main-world" className="pointer-events-none relative z-10 overflow-x-clip">
          <WorldSections
            onZoneChange={setActiveZone}
            onInspectProject={handleInspectProject}
            onOpenCommands={handleOpenCommands}
            onNotify={notify}
            heroReady={!preloaderVisible}
            heroSettled={entranceSettled}
            reducedMotion={false}
            webglAvailable={use3D}
            use3D={use3D}
            modalOpen={Boolean(inspectedProject) || commandOpen}
          />
        </main>

        {use3D && (
          <SpatialHudControls
            activeZone={activeZone}
            entered={!preloaderVisible}
            settled={entranceSettled}
            selection={spatialSelection}
            onSelectAboutTab={handleSelectAboutTab}
            onSelectSkillsTab={handleSelectSkillsTab}
            onSelectSkillIndex={handleSelectSkillIndex}
            onSelectTechIndex={handleSelectTechIndex}
            onSelectServiceIndex={handleSelectServiceIndex}
            onSelectProjectFilter={handleSelectProjectFilter}
            onSelectProjectIndex={handleSelectProjectIndex}
            onInspectProject={handleInspectProject}
            onSelectJourneyIndex={handleSelectJourneyIndex}
            onHighlightContact={handleHighlightContact}
            onCopyEmail={handleCopyEmail}
          />
        )}

        <FloatingDock
          activeZone={activeZone}
          onOpenCommands={handleOpenCommands}
          entered={!preloaderVisible}
          settled={entranceSettled}
        />

        <ProjectInspectorModal
          project={inspectedProject}
          onClose={() => setInspectedProject(null)}
          onSelectProject={handleInspectProject}
          onNotify={notify}
          webglAvailable={use3D}
          reducedMotion={false}
        />

        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          onInspectProject={handleInspectProject}
          audioEnabled={audioEnabled}
          onToggleAudio={handleToggleAudio}
          lite2D={lite2D}
          webglAvailable={capabilities.webglAvailable && !contextLost}
          onToggleLite2D={handleToggleLite2D}
          onNotify={notify}
          reducedMotion={false}
        />

        <StudioToast message={toastMessage} />
      </div>
    </MotionConfig>
  );
}

export default App;
