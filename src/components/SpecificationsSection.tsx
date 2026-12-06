import React from 'react';
import { calculateConfigurationMetrics, formatKsh } from '../data/vehicles';
import { VehicleConfiguration } from '../types/configurator';

interface SpecificationsSectionProps {
  config: VehicleConfiguration;
}

export const SpecificationsSection: React.FC<SpecificationsSectionProps> = ({ config }) => {
  const { paint, wheel, interior, performance, totalPriceKsh, adjustedRangeKm, adjustedWeightKg } =
    calculateConfigurationMetrics(config);

  const specGroups = [
    {
      title: '01. Electric Powertrain & Thermal Architecture',
      rows: [
        { label: 'Architecture', value: '800V Silicon-Carbide Inverter' },
        { label: 'Drive Configuration', value: performance.drivetrain },
        { label: 'Peak Output', value: `${performance.powerHp} hp / ${performance.powerKw} kW` },
        { label: 'Peak Torque', value: `${performance.torqueNm.toLocaleString()} Nm` },
        { label: '0–100 km/h', value: `${performance.zeroToHundredSec.toFixed(1)} seconds` },
        { label: 'Top Track Speed', value: `${performance.topSpeedKmh} km/h` },
      ],
    },
    {
      title: '02. Battery, Range & High-Speed Charging',
      rows: [
        { label: 'Usable Capacity', value: '108.0 kWh Solid-Bus Lithium' },
        { label: 'WLTP Combined Range', value: `${adjustedRangeKm} km` },
        { label: 'Peak DC Fast Charge', value: '350 kW (10–80% in 18 min)' },
        { label: 'Onboard AC Charger', value: '22 kW Three-Phase' },
        { label: 'Heat Management', value: 'Dual-loop predictive heat pump' },
      ],
    },
    {
      title: '03. Chassis, Braking & Aerodynamics',
      rows: [
        { label: 'Suspension', value: 'Dual-chamber adaptive air + rear-axle steer' },
        { label: 'Front / Rear Wheels', value: `${wheel.name} (${wheel.sizeInches}")` },
        { label: 'Braking Hardware', value: '410 mm cross-drilled discs · 6-piston front' },
        { label: 'Drag Coefficient', value: '0.21 Cd' },
        { label: 'Active Aero', value: performance.aeroPackage === 'gt-wing' ? 'Swan-neck Carbon GT Wing' : 'Deployable Kammback Lip' },
      ],
    },
    {
      title: '04. Dimensions, Finish & Valuation',
      rows: [
        { label: 'Length × Width × Height', value: '4,960 × 1,980 × 1,290 mm' },
        { label: 'Wheelbase', value: '2,940 mm' },
        { label: 'Curb Weight', value: `${adjustedWeightKg.toLocaleString()} kg` },
        { label: 'Configured Exterior / Cabin', value: `${paint.name} / ${interior.name}` },
        { label: 'Configured Valuation', value: formatKsh(totalPriceKsh) },
      ],
    },
  ];

  return (
    <section
      id="specifications"
      className="border-t border-white/10 bg-[#0E1116] py-20 px-6 lg:px-12"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-400">Technical Dossier</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
              AERON GT Engineering Specifications
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
              Every figure reflects your live configuration, dynamically factoring in wheel aerodynamics, unsprung mass reduction, and powertrain calibration.
            </p>
          </div>
          <div className="text-left md:text-right">
            <p className="text-xs text-zinc-400">Active Spec Valuation</p>
            <p className="mt-1 text-2xl font-semibold text-white font-mono-tabular">
              {formatKsh(totalPriceKsh)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {specGroups.map((group) => (
            <div
              key={group.title}
              className="rounded-xl border border-white/10 bg-[#12161E] p-6 space-y-4"
            >
              <h3 className="text-sm font-semibold text-white">{group.title}</h3>
              <dl className="divide-y divide-white/8 text-xs sm:text-sm">
                {group.rows.map((row) => (
                  <div key={row.label} className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-zinc-400">{row.label}</dt>
                    <dd className="text-zinc-100 font-mono-tabular text-right">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
