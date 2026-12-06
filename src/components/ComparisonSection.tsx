import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  calculateConfigurationMetrics,
  formatKsh,
  LINEUP_VEHICLES,
} from '../data/vehicles';
import { LineupVehicle, VehicleConfiguration } from '../types/configurator';

interface ComparisonSectionProps {
  config: VehicleConfiguration;
  onConfigureGT: () => void;
}

export const ComparisonSection: React.FC<ComparisonSectionProps> = ({
  config,
  onConfigureGT,
}) => {
  const [modelAId, setModelAId] = useState<LineupVehicle['id']>('aeron-gt');
  const [modelBId, setModelBId] = useState<LineupVehicle['id']>('aeron-x7');

  const gtMetrics = calculateConfigurationMetrics(config);

  const getResolvedVehicle = (id: LineupVehicle['id']): LineupVehicle => {
    const base = LINEUP_VEHICLES.find((v) => v.id === id) ?? LINEUP_VEHICLES[0];
    if (base.id !== 'aeron-gt') return base;
    return {
      ...base,
      basePriceKsh: gtMetrics.totalPriceKsh,
      specs: {
        ...base.specs,
        powertrain: gtMetrics.performance.drivetrain,
        powerHp: gtMetrics.performance.powerHp,
        powerKw: gtMetrics.performance.powerKw,
        torqueNm: gtMetrics.performance.torqueNm,
        zeroToHundredSec: gtMetrics.performance.zeroToHundredSec,
        topSpeedKmh: gtMetrics.performance.topSpeedKmh,
        wltpRangeKm: gtMetrics.adjustedRangeKm,
        curbWeightKg: gtMetrics.adjustedWeightKg,
      },
    };
  };

  const modelA = getResolvedVehicle(modelAId);
  const modelB = getResolvedVehicle(modelBId);

  const comparisonRows: Array<{
    label: string;
    valA: string;
    valB: string;
    numA: number;
    numB: number;
    higherIsBetter?: boolean;
    lowerIsBetter?: boolean;
  }> = [
    {
      label: 'Powertrain Architecture',
      valA: modelA.specs.powertrain,
      valB: modelB.specs.powertrain,
      numA: 0,
      numB: 0,
    },
    {
      label: 'Peak System Output',
      valA: `${modelA.specs.powerHp} hp (${modelA.specs.powerKw} kW)`,
      valB: `${modelB.specs.powerHp} hp (${modelB.specs.powerKw} kW)`,
      numA: modelA.specs.powerHp,
      numB: modelB.specs.powerHp,
      higherIsBetter: true,
    },
    {
      label: 'Peak Torque',
      valA: `${modelA.specs.torqueNm.toLocaleString()} Nm`,
      valB: `${modelB.specs.torqueNm.toLocaleString()} Nm`,
      numA: modelA.specs.torqueNm,
      numB: modelB.specs.torqueNm,
      higherIsBetter: true,
    },
    {
      label: '0–100 km/h Acceleration',
      valA: `${modelA.specs.zeroToHundredSec.toFixed(1)} s`,
      valB: `${modelB.specs.zeroToHundredSec.toFixed(1)} s`,
      numA: modelA.specs.zeroToHundredSec,
      numB: modelB.specs.zeroToHundredSec,
      lowerIsBetter: true,
    },
    {
      label: 'Top Track Speed',
      valA: `${modelA.specs.topSpeedKmh} km/h`,
      valB: `${modelB.specs.topSpeedKmh} km/h`,
      numA: modelA.specs.topSpeedKmh,
      numB: modelB.specs.topSpeedKmh,
      higherIsBetter: true,
    },
    {
      label: 'WLTP Combined Range',
      valA: `${modelA.specs.wltpRangeKm} km`,
      valB: `${modelB.specs.wltpRangeKm} km`,
      numA: modelA.specs.wltpRangeKm,
      numB: modelB.specs.wltpRangeKm,
      higherIsBetter: true,
    },
    {
      label: 'Usable Battery Pack',
      valA: `${modelA.specs.batteryKwh} kWh`,
      valB: `${modelB.specs.batteryKwh} kWh`,
      numA: modelA.specs.batteryKwh,
      numB: modelB.specs.batteryKwh,
    },
    {
      label: '10–80% DC Fast Charge',
      valA: `${modelA.specs.charge10to80Min} min`,
      valB: `${modelB.specs.charge10to80Min} min`,
      numA: modelA.specs.charge10to80Min,
      numB: modelB.specs.charge10to80Min,
      lowerIsBetter: true,
    },
    {
      label: 'Drag Coefficient',
      valA: `${modelA.specs.dragCoefficient.toFixed(2)} Cd`,
      valB: `${modelB.specs.dragCoefficient.toFixed(2)} Cd`,
      numA: modelA.specs.dragCoefficient,
      numB: modelB.specs.dragCoefficient,
      lowerIsBetter: true,
    },
    {
      label: 'Curb Weight',
      valA: `${modelA.specs.curbWeightKg.toLocaleString()} kg`,
      valB: `${modelB.specs.curbWeightKg.toLocaleString()} kg`,
      numA: modelA.specs.curbWeightKg,
      numB: modelB.specs.curbWeightKg,
      lowerIsBetter: true,
    },
    {
      label: 'Wheelbase / Seating',
      valA: `${modelA.specs.wheelbaseMm} mm · ${modelA.specs.seats} seats`,
      valB: `${modelB.specs.wheelbaseMm} mm · ${modelB.specs.seats} seats`,
      numA: 0,
      numB: 0,
    },
    {
      label: 'Indicative Price',
      valA: formatKsh(modelA.basePriceKsh),
      valB: formatKsh(modelB.basePriceKsh),
      numA: modelA.basePriceKsh,
      numB: modelB.basePriceKsh,
    },
  ];

  return (
    <section id="compare" className="border-t border-white/10 bg-[#0B0D10] py-20 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-amber-400">AERON Model Architecture</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
            Three electric silhouettes built on one 800V platform
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
            Compare your live AERON GT specification directly against the AERON S4 executive sedan and AERON X7 performance SUV.
          </p>
        </div>

        {/* 3-Model Lineup Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LINEUP_VEHICLES.map((v) => {
            const resolved = getResolvedVehicle(v.id);
            return (
              <div
                key={v.id}
                className="flex flex-col rounded-xl border border-white/10 bg-[#11141B] overflow-hidden"
              >
                <div className="aspect-[16/9] bg-[#161B24] relative overflow-hidden">
                  {v.imageUrl ? (
                    <img
                      src={v.imageUrl}
                      alt={`${v.name} — ${v.category}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between p-5 bg-gradient-to-br from-[#1B2230] via-[#12161E] to-[#0B0D10]">
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span>Interactive 3D Flagship</span>
                        <span className="font-mono-tabular text-amber-400">Live Config</span>
                      </div>
                      <div>
                        <p className="text-2xl font-semibold text-white tracking-tight">
                          {v.name}
                        </p>
                        <p className="text-xs text-zinc-400 mt-1">
                          {gtMetrics.paint.name} · {gtMetrics.wheel.name}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-xs text-zinc-400">{v.category}</p>
                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <h3 className="text-lg font-semibold text-white">{v.name}</h3>
                      <span className="text-sm font-mono-tabular text-zinc-200">
                        {formatKsh(resolved.basePriceKsh)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-zinc-400 leading-relaxed">{v.tagline}</p>
                  </div>

                  <div className="pt-3 border-t border-white/8 flex items-center justify-between text-xs font-mono-tabular text-zinc-300">
                    <span>{resolved.specs.powerHp} hp</span>
                    <span>{resolved.specs.zeroToHundredSec.toFixed(1)}s 0–100</span>
                    <span>{resolved.specs.wltpRangeKm} km</span>
                  </div>

                  {v.isInteractive3D ? (
                    <button
                      type="button"
                      onClick={onConfigureGT}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B0D10] bg-white hover:bg-zinc-200 rounded-md transition-colors cursor-pointer"
                    >
                      <span>Configure in 3D Studio</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setModelAId('aeron-gt');
                        setModelBId(v.id);
                        document.getElementById('compare-matrix')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:text-white bg-[#191E28] hover:bg-[#222836] border border-white/10 rounded-md transition-colors cursor-pointer"
                    >
                      <span>Compare vs AERON GT</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Side-by-Side Comparison Matrix */}
        <div
          id="compare-matrix"
          className="rounded-xl border border-white/10 bg-[#10131A] overflow-hidden"
        >
          <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white">Head-to-Head Specification Matrix</h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                AERON GT metrics update live as you adjust performance and wheel packages above.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <select
                aria-label="Select first vehicle to compare"
                value={modelAId}
                onChange={(e) => setModelAId(e.target.value as LineupVehicle['id'])}
                className="px-3 py-2 text-xs font-medium bg-[#181C25] text-white border border-white/15 rounded-md focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {LINEUP_VEHICLES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
              <span className="text-xs text-zinc-500">vs</span>
              <select
                aria-label="Select second vehicle to compare"
                value={modelBId}
                onChange={(e) => setModelBId(e.target.value as LineupVehicle['id'])}
                className="px-3 py-2 text-xs font-medium bg-[#181C25] text-white border border-white/15 rounded-md focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {LINEUP_VEHICLES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-[#141821]">
                  <th className="py-3.5 px-6 text-xs font-medium text-zinc-400 w-1/3">
                    Specification
                  </th>
                  <th className="py-3.5 px-6 text-xs font-semibold text-white w-1/3">
                    {modelA.name}
                    {modelA.id === 'aeron-gt' && (
                      <span className="ml-2 text-[11px] font-normal text-amber-400">
                        ({gtMetrics.performance.name})
                      </span>
                    )}
                  </th>
                  <th className="py-3.5 px-6 text-xs font-semibold text-white w-1/3">
                    {modelB.name}
                    {modelB.id === 'aeron-gt' && (
                      <span className="ml-2 text-[11px] font-normal text-amber-400">
                        ({gtMetrics.performance.name})
                      </span>
                    )}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {comparisonRows.map((row) => {
                  const aLeads =
                    (row.higherIsBetter && row.numA > row.numB) ||
                    (row.lowerIsBetter && row.numA < row.numB);
                  const bLeads =
                    (row.higherIsBetter && row.numB > row.numA) ||
                    (row.lowerIsBetter && row.numB < row.numA);

                  return (
                    <tr key={row.label} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-6 text-xs text-zinc-400">{row.label}</td>
                      <td
                        className={`py-3.5 px-6 text-xs sm:text-sm font-mono-tabular ${
                          aLeads ? 'text-amber-300 font-semibold' : 'text-zinc-200'
                        }`}
                      >
                        {row.valA}
                      </td>
                      <td
                        className={`py-3.5 px-6 text-xs sm:text-sm font-mono-tabular ${
                          bLeads ? 'text-amber-300 font-semibold' : 'text-zinc-200'
                        }`}
                      >
                        {row.valB}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
