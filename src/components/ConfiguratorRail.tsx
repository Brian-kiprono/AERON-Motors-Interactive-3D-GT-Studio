import React from 'react';
import { Check, RotateCcw, Bookmark, Share2 } from 'lucide-react';
import {
  AERON_GT_BASE_PRICE_KSH,
  calculateConfigurationMetrics,
  ENVIRONMENT_OPTIONS,
  formatKsh,
  INTERIOR_OPTIONS,
  PAINT_OPTIONS,
  PERFORMANCE_OPTIONS,
  WHEEL_OPTIONS,
} from '../data/vehicles';
import { ConfigTabId, VehicleConfiguration } from '../types/configurator';

interface ConfiguratorRailProps {
  config: VehicleConfiguration;
  activeTab: ConfigTabId;
  onTabChange: (tab: ConfigTabId) => void;
  onChangeConfig: (partial: Partial<VehicleConfiguration>) => void;
  onReset: () => void;
  onSaveClick: () => void;
  onCopyShareLink: () => void;
  savedCount: number;
  copiedLink: boolean;
}

const TABS: { id: ConfigTabId; label: string }[] = [
  { id: 'exterior', label: 'Paint' },
  { id: 'wheels', label: 'Wheels' },
  { id: 'interior', label: 'Interior' },
  { id: 'performance', label: 'Performance' },
  { id: 'summary', label: 'Summary' },
];

export const ConfiguratorRail: React.FC<ConfiguratorRailProps> = ({
  config,
  activeTab,
  onTabChange,
  onChangeConfig,
  onReset,
  onSaveClick,
  onCopyShareLink,
  savedCount,
  copiedLink,
}) => {
  const { paint, wheel, interior, performance, environment, totalPriceKsh, adjustedRangeKm } =
    calculateConfigurationMetrics(config);

  return (
    <aside className="flex flex-col bg-[#0E1116] border-t lg:border-t-0 lg:border-l border-white/10 text-[#F4F5F7]">
      {/* Header & Dynamic Key Telemetry Strip */}
      <div className="px-6 pt-6 pb-4 border-b border-white/10">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">AERON GT</h1>
            <p className="mt-0.5 text-xs text-zinc-400">
              Flagship 800V Grand Tourer · Concept configuration
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            title="Reset to default configuration"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white border border-white/10 hover:border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Live Calculated Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-3 pt-3 border-t border-white/8">
          <div>
            <p className="text-[11px] text-zinc-400">Output</p>
            <p className="mt-0.5 text-sm font-semibold text-white font-mono-tabular">
              {performance.powerHp} hp
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-400">0–100 km/h</p>
            <p className="mt-0.5 text-sm font-semibold text-white font-mono-tabular">
              {performance.zeroToHundredSec.toFixed(1)} s
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-400">WLTP Range</p>
            <p className="mt-0.5 text-sm font-semibold text-white font-mono-tabular">
              {adjustedRangeKm} km
            </p>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="px-6 pt-3 pb-2 border-b border-white/10">
        <div className="flex items-center gap-1 p-1 bg-[#161A22] rounded-lg overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex-1 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#0B0D10] shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Option Selector Body */}
      <div className="p-6 space-y-4">
        {activeTab === 'exterior' && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-white">Exterior Finish</h2>
              <span className="text-xs text-zinc-400">{paint.finish}</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {PAINT_OPTIONS.map((opt) => {
                const selected = config.paintId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeConfig({ paintId: opt.id })}
                    className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer flex items-center gap-3.5 ${
                      selected
                        ? 'bg-[#171C24] border-amber-400/70'
                        : 'bg-[#12161D] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <span
                      className="w-9 h-9 rounded-full shrink-0 border border-white/20 shadow-inner"
                      style={{ background: opt.swatchGradient }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-white truncate">
                          {opt.name}
                        </span>
                        <span className="text-xs font-mono-tabular text-zinc-300 shrink-0">
                          {opt.priceDelta === 0 ? 'Included' : `+${formatKsh(opt.priceDelta)}`}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-400 truncate">{opt.finish}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-xs leading-relaxed text-zinc-400 pt-1">{paint.description}</p>
          </div>
        )}

        {activeTab === 'wheels' && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-white">Forged & Aero Wheels</h2>
              <span className="text-xs text-zinc-400">{wheel.sizeInches}-inch staggered</span>
            </div>

            <div className="space-y-2.5">
              {WHEEL_OPTIONS.map((opt) => {
                const selected = config.wheelId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeConfig({ wheelId: opt.id })}
                    className={`w-full text-left p-3.5 rounded-lg border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#171C24] border-amber-400/70'
                        : 'bg-[#12161D] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-7 h-7 rounded-full border-2 shrink-0 flex items-center justify-center"
                          style={{
                            borderColor: opt.rimColor,
                            backgroundColor: opt.accentColor,
                          }}
                        >
                          <span className="w-2 h-2 rounded-full bg-white/70" />
                        </span>
                        <span className="text-sm font-medium text-white truncate">{opt.name}</span>
                      </div>
                      <span className="text-xs font-mono-tabular text-zinc-300 shrink-0">
                        {opt.priceDelta === 0 ? 'Included' : `+${formatKsh(opt.priceDelta)}`}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-zinc-400 leading-relaxed">{opt.description}</p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-zinc-400 font-mono-tabular">
                      <span>{opt.finish}</span>
                      {opt.weightDeltaKg !== 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{opt.weightDeltaKg} kg unsprung</span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'interior' && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-white">Cockpit & Upholstery</h2>
              <span className="text-xs text-zinc-400">{interior.material}</span>
            </div>

            <div className="space-y-2.5">
              {INTERIOR_OPTIONS.map((opt) => {
                const selected = config.interiorId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeConfig({ interiorId: opt.id })}
                    className={`w-full text-left p-3.5 rounded-lg border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#171C24] border-amber-400/70'
                        : 'bg-[#12161D] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-md overflow-hidden border border-white/15 shrink-0 grid grid-cols-2">
                          <span style={{ backgroundColor: opt.seatHex }} />
                          <span style={{ backgroundColor: opt.bolsterHex }} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">{opt.name}</p>
                          <p className="text-[11px] text-zinc-400 truncate">{opt.material}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono-tabular text-zinc-300 shrink-0">
                        {opt.priceDelta === 0 ? 'Included' : `+${formatKsh(opt.priceDelta)}`}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-zinc-400 leading-relaxed">{opt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-white">Powertrain & Aero Suite</h2>
              <span className="text-xs text-zinc-400">{performance.drivetrain}</span>
            </div>

            <div className="space-y-2.5">
              {PERFORMANCE_OPTIONS.map((opt) => {
                const selected = config.performanceId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeConfig({ performanceId: opt.id })}
                    className={`w-full text-left p-3.5 rounded-lg border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#171C24] border-amber-400/70'
                        : 'bg-[#12161D] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0"
                          style={{ backgroundColor: opt.caliperHex }}
                        />
                        <span className="text-sm font-semibold text-white">{opt.name}</span>
                      </div>
                      <span className="text-xs font-mono-tabular text-zinc-300 shrink-0">
                        {opt.priceDelta === 0 ? 'Included' : `+${formatKsh(opt.priceDelta)}`}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2 text-xs text-zinc-300 font-mono-tabular">
                      <span>{opt.powerHp} hp</span>
                      <span aria-hidden="true">·</span>
                      <span>{opt.zeroToHundredSec.toFixed(1)}s 0–100</span>
                      <span aria-hidden="true">·</span>
                      <span>{opt.topSpeedKmh} km/h</span>
                    </div>

                    <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{opt.description}</p>
                  </button>
                );
              })}
            </div>

            {/* Environment Quick Switch inside rail too */}
            <div className="pt-2 border-t border-white/10">
              <p className="text-xs font-medium text-zinc-300 mb-2">Studio Environment</p>
              <div className="grid grid-cols-3 gap-2">
                {ENVIRONMENT_OPTIONS.map((env) => (
                  <button
                    key={env.id}
                    type="button"
                    onClick={() => onChangeConfig({ environmentId: env.id })}
                    className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      config.environmentId === env.id
                        ? 'bg-white text-[#0B0D10] border-white'
                        : 'bg-[#12161D] text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {env.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-white">Itemized Configuration</h2>
            <div className="divide-y divide-white/8 text-xs border border-white/10 rounded-lg bg-[#12161D]">
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-zinc-400">AERON GT Base Vehicle</span>
                <span className="font-mono-tabular text-white">
                  {formatKsh(AERON_GT_BASE_PRICE_KSH)}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-zinc-400">Exterior · {paint.name}</span>
                <span className="font-mono-tabular text-zinc-200">
                  {paint.priceDelta === 0 ? 'Included' : `+${formatKsh(paint.priceDelta)}`}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-zinc-400">Wheels · {wheel.name}</span>
                <span className="font-mono-tabular text-zinc-200">
                  {wheel.priceDelta === 0 ? 'Included' : `+${formatKsh(wheel.priceDelta)}`}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-zinc-400">Interior · {interior.name}</span>
                <span className="font-mono-tabular text-zinc-200">
                  {interior.priceDelta === 0 ? 'Included' : `+${formatKsh(interior.priceDelta)}`}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-zinc-400">Performance · {performance.name}</span>
                <span className="font-mono-tabular text-zinc-200">
                  {performance.priceDelta === 0
                    ? 'Included'
                    : `+${formatKsh(performance.priceDelta)}`}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-zinc-400">Environment · {environment.name}</span>
                <span className="font-mono-tabular text-zinc-400">Preview</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Configuration Summary Card */}
      <div className="mt-auto border-t border-white/10 bg-[#11151C] p-6 space-y-4">
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-zinc-400">
            <span>Exterior</span>
            <span className="text-zinc-200 font-medium">{paint.name}</span>
          </div>
          <div className="flex items-center justify-between text-zinc-400">
            <span>Wheels</span>
            <span className="text-zinc-200 font-medium">{wheel.name}</span>
          </div>
          <div className="flex items-center justify-between text-zinc-400">
            <span>Interior</span>
            <span className="text-zinc-200 font-medium">{interior.name}</span>
          </div>
          <div className="flex items-center justify-between text-zinc-400">
            <span>Environment</span>
            <span className="text-zinc-200 font-medium">{environment.name}</span>
          </div>
          <div className="flex items-center justify-between text-zinc-400">
            <span>Performance</span>
            <span className="text-zinc-200 font-medium">{performance.name}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-white/10 flex items-baseline justify-between gap-2">
          <div>
            <p className="text-xs text-zinc-400">Estimated total</p>
            <p className="text-[11px] text-zinc-500 mt-0.5">Illustrative concept price only</p>
          </div>
          <p className="text-xl font-semibold text-white font-mono-tabular tracking-tight">
            {formatKsh(totalPriceKsh)}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onSaveClick}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B0D10] bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Save Build{savedCount > 0 ? ` (${savedCount})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={onCopyShareLink}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-zinc-200 hover:text-white bg-[#1A202B] hover:bg-[#222938] border border-white/10 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};
