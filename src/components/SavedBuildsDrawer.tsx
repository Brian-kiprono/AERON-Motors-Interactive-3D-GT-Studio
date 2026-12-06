import React, { useState } from 'react';
import { Download, Trash2, X, Check, Share2 } from 'lucide-react';
import {
  calculateConfigurationMetrics,
  formatKsh,
  getSelectedOptions,
} from '../data/vehicles';
import { SavedConfiguration, VehicleConfiguration } from '../types/configurator';

interface SavedBuildsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentConfig: VehicleConfiguration;
  savedBuilds: SavedConfiguration[];
  onSaveBuild: (name: string) => void;
  onLoadBuild: (config: VehicleConfiguration) => void;
  onDeleteBuild: (id: string) => void;
  onCopyShareLink: (cfg: VehicleConfiguration) => void;
}

export const SavedBuildsDrawer: React.FC<SavedBuildsDrawerProps> = ({
  isOpen,
  onClose,
  currentConfig,
  savedBuilds,
  onSaveBuild,
  onLoadBuild,
  onDeleteBuild,
  onCopyShareLink,
}) => {
  const [buildName, setBuildName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentMetrics = calculateConfigurationMetrics(currentConfig);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const label =
      buildName.trim() ||
      `GT ${currentMetrics.paint.name} · ${currentMetrics.performance.name}`;
    onSaveBuild(label);
    setBuildName('');
  };

  const handleExportJson = () => {
    const payload = {
      brand: 'AERON Motors',
      model: 'AERON GT',
      exportedAt: new Date().toISOString(),
      configuration: {
        exterior: currentMetrics.paint.name,
        wheels: currentMetrics.wheel.name,
        interior: currentMetrics.interior.name,
        performance: currentMetrics.performance.name,
        environment: currentMetrics.environment.name,
      },
      estimatedTotalKsh: currentMetrics.totalPriceKsh,
      specs: {
        powerHp: currentMetrics.performance.powerHp,
        zeroToHundredSec: currentMetrics.performance.zeroToHundredSec,
        wltpRangeKm: currentMetrics.adjustedRangeKm,
        curbWeightKg: currentMetrics.adjustedWeightKg,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aeron-gt-${currentConfig.paintId}-${currentConfig.performanceId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Configurations"
    >
      <div className="w-full max-w-md bg-[#0E1116] border-l border-white/12 h-full flex flex-col text-[#F4F5F7]">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Saved Configurations</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Store, reload, or export your custom AERON GT builds
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved configurations drawer"
            className="p-2 text-zinc-400 hover:text-white rounded-md hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 border-b border-white/10 space-y-4">
          <div className="p-4 rounded-lg bg-[#141820] border border-white/8 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Active Build</span>
              <span className="font-mono-tabular font-semibold text-amber-300">
                {formatKsh(currentMetrics.totalPriceKsh)}
              </span>
            </div>
            <p className="text-xs text-zinc-300">
              {currentMetrics.paint.name} · {currentMetrics.wheel.name} ·{' '}
              {currentMetrics.interior.name} · {currentMetrics.performance.name}
            </p>
          </div>

          <form onSubmit={handleCreate} className="flex gap-2">
            <input
              type="text"
              value={buildName}
              onChange={(e) => setBuildName(e.target.value)}
              placeholder="Name this build (optional)"
              className="flex-1 px-3 py-2 text-xs bg-[#161B24] text-white placeholder-zinc-500 border border-white/12 rounded-md focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-[#0B0D10] bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              Save
            </button>
          </form>

          <button
            type="button"
            onClick={handleExportJson}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-[#171C25] hover:bg-[#202633] border border-white/10 rounded-md transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Build Spec (JSON)</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto studio-scroll p-6 space-y-3">
          {savedBuilds.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-white/10 rounded-lg p-6">
              <p className="text-sm font-medium text-zinc-300">No saved builds yet</p>
              <p className="mt-1 text-xs text-zinc-500">
                Save your current configuration above to revisit or compare variations later.
              </p>
            </div>
          ) : (
            savedBuilds.map((item) => {
              const opts = getSelectedOptions(item.config);
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-lg bg-[#131720] border border-white/10 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{item.name}</p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-xs font-mono-tabular font-semibold text-amber-300 shrink-0">
                      {formatKsh(item.totalPriceKsh)}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {opts.paint.name} · {opts.wheel.name} · {opts.interior.name} ·{' '}
                    {opts.performance.name}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadBuild(item.config);
                        onClose();
                      }}
                      className="flex-1 px-3 py-1.5 text-xs font-medium text-[#0B0D10] bg-white hover:bg-zinc-200 rounded transition-colors cursor-pointer"
                    >
                      Load in 3D
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCopyShareLink(item.config);
                        setCopiedId(item.id);
                        setTimeout(() => setCopiedId(null), 1800);
                      }}
                      aria-label={`Copy share link for ${item.name}`}
                      className="px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white bg-[#1A202B] border border-white/10 rounded transition-colors cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBuild(item.id)}
                      aria-label={`Delete ${item.name}`}
                      className="px-2.5 py-1.5 text-xs text-zinc-400 hover:text-rose-400 bg-[#1A202B] border border-white/10 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
