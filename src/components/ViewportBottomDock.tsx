import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  DoorOpen,
  Lightbulb,
  RotateCw,
  Sun,
  Moon,
  Aperture,
  Wind,
} from 'lucide-react';
import { CAMERA_VIEWS, ENVIRONMENT_OPTIONS } from '../data/vehicles';
import {
  CameraViewId,
  EnvironmentId,
  VehicleInteractiveState,
} from '../types/configurator';

interface ViewportBottomDockProps {
  cameraView: CameraViewId;
  environmentId: EnvironmentId;
  interactive: VehicleInteractiveState;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectCamera: (view: CameraViewId) => void;
  onSelectEnvironment: (env: EnvironmentId) => void;
  onToggleInteractive: (key: keyof VehicleInteractiveState) => void;
}

export const ViewportBottomDock: React.FC<ViewportBottomDockProps> = ({
  cameraView,
  environmentId,
  interactive,
  collapsed,
  onToggleCollapse,
  onSelectCamera,
  onSelectEnvironment,
  onToggleInteractive,
}) => {
  const envIcons: Record<EnvironmentId, React.ReactNode> = {
    studio: <Aperture className="w-3.5 h-3.5" />,
    daylight: <Sun className="w-3.5 h-3.5" />,
    night: <Moon className="w-3.5 h-3.5" />,
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-3">
      {/* Collapse / Cinema Mode Toggle Tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-zinc-200 hover:text-white bg-[#141820]/95 border border-white/12 rounded-md transition-colors cursor-pointer whitespace-nowrap"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {/* Main Dock Container — NO backdrop-blur over WebGL canvas */}
      <div
        className={`pointer-events-auto w-full max-w-[820px] rounded-xl bg-[#11151D]/95 border border-white/12 px-3 py-2.5 transition-all duration-200 ${
          collapsed
            ? 'translate-y-[130%] opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Camera Angle Presets */}
          <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
            {CAMERA_VIEWS.map((view) => {
              const active = cameraView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => onSelectCamera(view.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#0B0D10]'
                      : 'text-zinc-300 hover:text-white hover:bg-white/8'
                  }`}
                >
                  {view.label}
                </button>
              );
            })}
          </div>

          <div className="hidden md:block w-px h-5 bg-white/12" aria-hidden="true" />

          {/* Environment Switcher */}
          <div className="flex items-center gap-1">
            {ENVIRONMENT_OPTIONS.map((env) => {
              const active = environmentId === env.id;
              return (
                <button
                  key={env.id}
                  type="button"
                  onClick={() => onSelectEnvironment(env.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-[#0B0D10] font-semibold'
                      : 'text-zinc-300 hover:text-white hover:bg-white/8'
                  }`}
                >
                  {envIcons[env.id]}
                  <span>{env.name}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:block w-px h-5 bg-white/12" aria-hidden="true" />

          {/* Interactive Vehicle Hardware Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleInteractive('doorsOpen')}
              title="Open or close coupe doors"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                interactive.doorsOpen
                  ? 'bg-white/18 text-amber-300 border border-amber-400/40'
                  : 'text-zinc-300 hover:text-white hover:bg-white/8 border border-transparent'
              }`}
            >
              <DoorOpen className="w-3.5 h-3.5" />
              <span>Doors</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleInteractive('wingDeployed')}
              title="Deploy active rear aero"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                interactive.wingDeployed
                  ? 'bg-white/18 text-amber-300 border border-amber-400/40'
                  : 'text-zinc-300 hover:text-white hover:bg-white/8 border border-transparent'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Aero</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleInteractive('headlightsOn')}
              title="Toggle matrix LED headlamps & OLED bar"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                interactive.headlightsOn
                  ? 'bg-white/18 text-amber-300 border border-amber-400/40'
                  : 'text-zinc-300 hover:text-white hover:bg-white/8 border border-transparent'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Lights</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleInteractive('autoRotate')}
              title="Toggle gentle turntable rotation"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                interactive.autoRotate
                  ? 'bg-white/18 text-amber-300 border border-amber-400/40'
                  : 'text-zinc-300 hover:text-white hover:bg-white/8 border border-transparent'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Orbit</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
