export type PaintId =
  | 'titanium-silver'
  | 'obsidian-matte'
  | 'abyssal-blue'
  | 'verde-monza'
  | 'solaris-copper'
  | 'alabaster-pearl';

export type WheelId = 'sport-20' | 'forged-21' | 'track-carbon-21';

export type InteriorId =
  | 'obsidian-black'
  | 'saddle-cognac'
  | 'chalk-ivory'
  | 'crimson-alcantara';

export type PerformanceId = 'standard' | 'dynamic-s' | 'track-carbon';

export type EnvironmentId = 'studio' | 'daylight' | 'night';

export type CameraViewId =
  | 'hero'
  | 'profile'
  | 'front'
  | 'rear'
  | 'cockpit'
  | 'top';

export type ConfigTabId = 'exterior' | 'wheels' | 'interior' | 'performance' | 'summary';

export interface PaintOption {
  id: PaintId;
  name: string;
  finish: string;
  hex: string;
  swatchGradient: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  priceDelta: number;
  description: string;
}

export interface WheelOption {
  id: WheelId;
  name: string;
  sizeInches: number;
  finish: string;
  rimColor: string;
  accentColor: string;
  spokeStyle: 'turbine' | 'split5' | 'carbon-blade';
  weightDeltaKg: number;
  rangeDeltaKm: number;
  priceDelta: number;
  description: string;
}

export interface InteriorOption {
  id: InteriorId;
  name: string;
  material: string;
  seatHex: string;
  bolsterHex: string;
  stitchHex: string;
  trimHex: string;
  trimMetalness: number;
  trimRoughness: number;
  seatRoughness: number;
  ambientHex: string;
  priceDelta: number;
  description: string;
}

export interface PerformanceOption {
  id: PerformanceId;
  name: string;
  drivetrain: string;
  powerKw: number;
  powerHp: number;
  torqueNm: number;
  zeroToHundredSec: number;
  topSpeedKmh: number;
  rangeKm: number;
  caliperHex: string;
  rideDropMeters: number;
  aeroPackage: 'lip' | 'sport' | 'gt-wing';
  priceDelta: number;
  description: string;
}

export interface VehicleConfiguration {
  paintId: PaintId;
  wheelId: WheelId;
  interiorId: InteriorId;
  performanceId: PerformanceId;
  environmentId: EnvironmentId;
}

export interface VehicleInteractiveState {
  doorsOpen: boolean;
  wingDeployed: boolean;
  headlightsOn: boolean;
  autoRotate: boolean;
}

export interface SavedConfiguration {
  id: string;
  name: string;
  createdAt: string;
  config: VehicleConfiguration;
  totalPriceKsh: number;
}

export interface LineupVehicle {
  id: 'aeron-gt' | 'aeron-s4' | 'aeron-x7';
  name: string;
  category: string;
  tagline: string;
  basePriceKsh: number;
  imageUrl?: string;
  isInteractive3D: boolean;
  specs: {
    powertrain: string;
    powerHp: number;
    powerKw: number;
    torqueNm: number;
    zeroToHundredSec: number;
    topSpeedKmh: number;
    wltpRangeKm: number;
    batteryKwh: number;
    charge10to80Min: number;
    dragCoefficient: number;
    curbWeightKg: number;
    lengthMm: number;
    wheelbaseMm: number;
    seats: number;
  };
}

export interface CinematicChapter {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  cameraView: CameraViewId;
  environmentId: EnvironmentId;
  doorsOpen: boolean;
  wingDeployed: boolean;
  headlightsOn: boolean;
  metricLabel: string;
  metricValue: string;
}
