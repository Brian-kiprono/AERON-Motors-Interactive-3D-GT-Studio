import { useCallback, useEffect, useState } from 'react';
import { AeronViewport3D } from './components/AeronViewport3D';
import { CinematicChapters } from './components/CinematicChapters';
import { ComparisonSection } from './components/ComparisonSection';
import { ConfiguratorRail } from './components/ConfiguratorRail';
import { SavedBuildsDrawer } from './components/SavedBuildsDrawer';
import { SpecificationsSection } from './components/SpecificationsSection';
import { ViewportBottomDock } from './components/ViewportBottomDock';
import {
  calculateConfigurationMetrics,
  DEFAULT_CONFIGURATION,
  ENVIRONMENT_OPTIONS,
  INTERIOR_OPTIONS,
  PAINT_OPTIONS,
  PERFORMANCE_OPTIONS,
  WHEEL_OPTIONS,
} from './data/vehicles';
import {
  CameraViewId,
  CinematicChapter,
  ConfigTabId,
  EnvironmentId,
  InteriorId,
  PaintId,
  PerformanceId,
  SavedConfiguration,
  VehicleConfiguration,
  VehicleInteractiveState,
  WheelId,
} from './types/configurator';

const STORAGE_KEY = 'aeron_gt_saved_builds_v1';

function encodeConfigHash(cfg: VehicleConfiguration): string {
  return `#build=${cfg.paintId}.${cfg.wheelId}.${cfg.interiorId}.${cfg.performanceId}.${cfg.environmentId}`;
}

function parseConfigFromHash(): VehicleConfiguration | null {
  try {
    const hash = window.location.hash;
    if (!hash.startsWith('#build=')) return null;
    const parts = hash.slice(7).split('.');
    if (parts.length !== 5) return null;
    const [paintId, wheelId, interiorId, performanceId, environmentId] = parts;
    const validPaint = PAINT_OPTIONS.some((p) => p.id === paintId);
    const validWheel = WHEEL_OPTIONS.some((w) => w.id === wheelId);
    const validInt = INTERIOR_OPTIONS.some((i) => i.id === interiorId);
    const validPerf = PERFORMANCE_OPTIONS.some((p) => p.id === performanceId);
    const validEnv = ENVIRONMENT_OPTIONS.some((e) => e.id === environmentId);
    if (!validPaint || !validWheel || !validInt || !validPerf || !validEnv) return null;
    return {
      paintId: paintId as PaintId,
      wheelId: wheelId as WheelId,
      interiorId: interiorId as InteriorId,
      performanceId: performanceId as PerformanceId,
      environmentId: environmentId as EnvironmentId,
    };
  } catch {
    return null;
  }
}

export default function App() {
  const [config, setConfig] = useState<VehicleConfiguration>(
    () => parseConfigFromHash() ?? DEFAULT_CONFIGURATION,
  );
  const [activeTab, setActiveTab] = useState<ConfigTabId>('exterior');
  const [cameraView, setCameraView] = useState<CameraViewId>('hero');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const [interactive, setInteractive] = useState<VehicleInteractiveState>({
    doorsOpen: false,
    wingDeployed: false,
    headlightsOn: true,
    autoRotate: false,
  });

  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [scrollSyncEnabled, setScrollSyncEnabled] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [savedBuilds, setSavedBuilds] = useState<SavedConfiguration[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedBuilds));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedBuilds]);

  // Keyboard shortcut 'H' to toggle bottom dock visibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleChangeConfig = useCallback((partial: Partial<VehicleConfiguration>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
    if (partial.interiorId) {
      setCameraView('cockpit');
      setCameraTrigger((n) => n + 1);
      setInteractive((prev) => ({ ...prev, doorsOpen: true }));
    }
  }, []);

  const handleSelectCamera = useCallback((view: CameraViewId) => {
    setActiveChapterId(null);
    setCameraView(view);
    setCameraTrigger((n) => n + 1);
    if (view === 'cockpit') {
      setInteractive((prev) => ({ ...prev, doorsOpen: true }));
    }
  }, []);

  const handleToggleInteractive = useCallback((key: keyof VehicleInteractiveState) => {
    setInteractive((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleReset = useCallback(() => {
    setConfig(DEFAULT_CONFIGURATION);
    setInteractive({
      doorsOpen: false,
      wingDeployed: false,
      headlightsOn: true,
      autoRotate: false,
    });
    setCameraView('hero');
    setCameraTrigger((n) => n + 1);
    setActiveChapterId(null);
  }, []);

  const handleActivateChapter = useCallback((chapter: CinematicChapter) => {
    setActiveChapterId(chapter.id);
    setConfig((prev) => ({ ...prev, environmentId: chapter.environmentId }));
    setCameraView(chapter.cameraView);
    setCameraTrigger((n) => n + 1);
    setInteractive((prev) => ({
      ...prev,
      doorsOpen: chapter.doorsOpen,
      wingDeployed: chapter.wingDeployed,
      headlightsOn: chapter.headlightsOn,
    }));
  }, []);

  const handleSaveBuild = useCallback(
    (name: string) => {
      const metrics = calculateConfigurationMetrics(config);
      const entry: SavedConfiguration = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        createdAt: new Date().toISOString(),
        config: { ...config },
        totalPriceKsh: metrics.totalPriceKsh,
      };
      setSavedBuilds((prev) => [entry, ...prev]);
    },
    [config],
  );

  const handleDeleteBuild = useCallback((id: string) => {
    setSavedBuilds((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleCopyShareLink = useCallback(
    (targetConfig: VehicleConfiguration = config) => {
      const hash = encodeConfigHash(targetConfig);
      const url = `${window.location.origin}${window.location.pathname}${hash}`;
      window.history.replaceState(null, '', hash);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    },
    [config],
  );

  const liveMetrics = calculateConfigurationMetrics(config);

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F4F5F7] flex flex-col">
      {/* Top Bar Contract: [1-line Brand] — [4 nav links] — [1 primary action] */}
      <header className="sticky top-0 z-40 h-16 bg-[#0B0D10]/95 border-b border-white/10 px-6 lg:px-8 flex items-center justify-between gap-8">
        <a
          href="#configurator"
          className="text-lg font-bold tracking-[0.18em] text-white font-display whitespace-nowrap shrink-0"
        >
          AERON
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400">
          <a
            href="#configurator"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Configurator
          </a>
          <a
            href="#showcase"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Showcase
          </a>
          <a
            href="#compare"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Compare
          </a>
          <a
            href="#specifications"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Specifications
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-[#0B0D10] bg-white hover:bg-zinc-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Save Build{savedBuilds.length > 0 ? ` (${savedBuilds.length})` : ''}
          </button>
        </div>
      </header>

      {/* Main 3D Configurator + Sticky Cinematic Presentation Stage */}
      <main id="configurator" className="flex-1">
        <div className="flex flex-col lg:flex-row">
          {/* ~70% Primary 3D Vehicle Viewport (Sticky on Desktop for Configurator + Showcase Tour) */}
          <div className="relative w-full lg:flex-1 h-[54vh] min-h-[380px] lg:h-[calc(100vh-64px)] lg:sticky lg:top-16 bg-[#101318]">
            <AeronViewport3D
              config={config}
              interactive={interactive}
              cameraView={cameraView}
              cameraTrigger={cameraTrigger}
              onUserOrbitStart={() => {
                setScrollSyncEnabled(false);
                setInteractive((prev) =>
                  prev.autoRotate ? { ...prev, autoRotate: false } : prev,
                );
              }}
            />

            {/* Minimal Top-Left Unboxed Model Title & Live Specs */}
            <div className="pointer-events-none absolute top-4 left-5 z-10">
              <p className="text-xs font-medium text-zinc-300 tracking-wide">
                AERON GT <span aria-hidden="true">·</span>{' '}
                <span className="font-mono-tabular">{liveMetrics.performance.powerHp} hp</span>{' '}
                <span aria-hidden="true">·</span>{' '}
                <span className="font-mono-tabular">{liveMetrics.adjustedRangeKm} km WLTP</span>
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                Drag to orbit · Scroll to zoom · Press H to toggle controls
              </p>
            </div>

            {/* Unified Collapsible Bottom View / Environment / Hardware Dock */}
            <ViewportBottomDock
              cameraView={cameraView}
              environmentId={config.environmentId}
              interactive={interactive}
              collapsed={dockCollapsed}
              onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
              onSelectCamera={handleSelectCamera}
              onSelectEnvironment={(envId) => handleChangeConfig({ environmentId: envId })}
              onToggleInteractive={handleToggleInteractive}
            />
          </div>

          {/* ~30% Right Architectural Rail: Configurator Controls + Cinematic Chapters */}
          <div className="w-full lg:w-[410px] xl:w-[440px] shrink-0 flex flex-col">
            <ConfiguratorRail
              config={config}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onChangeConfig={handleChangeConfig}
              onReset={handleReset}
              onSaveClick={() => setDrawerOpen(true)}
              onCopyShareLink={() => handleCopyShareLink(config)}
              savedCount={savedBuilds.length}
              copiedLink={copiedLink}
            />

            <CinematicChapters
              activeChapterId={activeChapterId}
              scrollSyncEnabled={scrollSyncEnabled}
              onToggleScrollSync={() => setScrollSyncEnabled((prev) => !prev)}
              onActivateChapter={handleActivateChapter}
            />
          </div>
        </div>

        {/* Full Lineup & Side-by-Side Comparison Platform */}
        <ComparisonSection
          config={config}
          onConfigureGT={() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setCameraView('hero');
            setCameraTrigger((n) => n + 1);
          }}
        />

        {/* Dynamic Engineering Specification Dossier */}
        <SpecificationsSection config={config} />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-white/10 bg-[#080A0D] py-10 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-zinc-500">
          <div className="space-y-1">
            <p className="text-sm font-semibold tracking-[0.16em] text-white font-display">
              AERON MOTORS
            </p>
            <p>
              Illustrative concept vehicle configurator and performance specifications. Prices shown in Kenyan Shillings (KSh).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-zinc-400">
            <a href="#configurator" className="hover:text-white transition-colors">
              Configurator
            </a>
            <a href="#showcase" className="hover:text-white transition-colors">
              Showcase
            </a>
            <a href="#compare" className="hover:text-white transition-colors">
              Compare
            </a>
            <a href="#specifications" className="hover:text-white transition-colors">
              Specifications
            </a>
          </div>
        </div>
      </footer>

      {/* Saved Builds & Export Slide-Over Drawer */}
      <SavedBuildsDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentConfig={config}
        savedBuilds={savedBuilds}
        onSaveBuild={handleSaveBuild}
        onLoadBuild={(loaded) => {
          setConfig(loaded);
          setCameraView('hero');
          setCameraTrigger((n) => n + 1);
        }}
        onDeleteBuild={handleDeleteBuild}
        onCopyShareLink={handleCopyShareLink}
      />
    </div>
  );
}
