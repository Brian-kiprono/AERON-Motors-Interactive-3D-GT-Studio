import {
  CameraViewId,
  CinematicChapter,
  EnvironmentId,
  InteriorOption,
  LineupVehicle,
  PaintOption,
  PerformanceOption,
  VehicleConfiguration,
  WheelOption,
} from '../types/configurator';

export const AERON_GT_BASE_PRICE_KSH = 12_500_000;

export const DEFAULT_CONFIGURATION: VehicleConfiguration = {
  paintId: 'titanium-silver',
  wheelId: 'sport-20',
  interiorId: 'obsidian-black',
  performanceId: 'standard',
  environmentId: 'studio',
};

export const PAINT_OPTIONS: PaintOption[] = [
  {
    id: 'titanium-silver',
    name: 'Titanium Silver',
    finish: 'Liquid Metallic',
    hex: '#b5bcc4',
    swatchGradient: 'linear-gradient(135deg, #dce2e8 0%, #8e97a1 55%, #555c65 100%)',
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    priceDelta: 0,
    description: 'Fine aluminum flake suspension formulated to accentuate sculpted fender creases under studio light.',
  },
  {
    id: 'obsidian-matte',
    name: 'Obsidian Stealth',
    finish: 'Satin Matte',
    hex: '#1c2026',
    swatchGradient: 'linear-gradient(135deg, #323842 0%, #16191e 65%, #0b0d10 100%)',
    metalness: 0.55,
    roughness: 0.44,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    priceDelta: 420_000,
    description: 'Low-sheen architectural graphite finish with ceramic satin protective clearcoat.',
  },
  {
    id: 'abyssal-blue',
    name: 'Abyssal Midnight',
    finish: 'Deep Pearlescent',
    hex: '#163254',
    swatchGradient: 'linear-gradient(135deg, #2d5c94 0%, #142c4a 55%, #0a1829 100%)',
    metalness: 0.82,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    priceDelta: 340_000,
    description: 'Multi-layer cobalt pearl depth shifting from slate navy in shade to sapphire along highlights.',
  },
  {
    id: 'verde-monza',
    name: 'Verde Monza',
    finish: 'Emerald Metallic',
    hex: '#1b4738',
    swatchGradient: 'linear-gradient(135deg, #2d735c 0%, #194435 58%, #0d241c 100%)',
    metalness: 0.78,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    priceDelta: 380_000,
    description: 'Heritage grand touring British-emerald pigment with warm bronze metallic undertone.',
  },
  {
    id: 'solaris-copper',
    name: 'Solaris Copper',
    finish: 'Tri-Coat Satin',
    hex: '#b86135',
    swatchGradient: 'linear-gradient(135deg, #e08b5c 0%, #ad562b 58%, #632f15 100%)',
    metalness: 0.85,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    priceDelta: 490_000,
    description: 'Warm anodized copper tri-coat engineered for dramatic contrast with forged carbon aero.',
  },
  {
    id: 'alabaster-pearl',
    name: 'Alabaster Pearl',
    finish: 'Ceramic Pearl',
    hex: '#e7e9ec',
    swatchGradient: 'linear-gradient(135deg, #ffffff 0%, #e1e5ea 60%, #b7bec7 100%)',
    metalness: 0.25,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    priceDelta: 260_000,
    description: 'High-clarity mineral white over mica flake base, highlighting the panoramic dark glasshouse.',
  },
];

export const WHEEL_OPTIONS: WheelOption[] = [
  {
    id: 'sport-20',
    name: 'Sport 20-inch',
    sizeInches: 20,
    finish: 'Machined Silver / Satin Anthracite',
    rimColor: '#c5ccd4',
    accentColor: '#252930',
    spokeStyle: 'turbine',
    weightDeltaKg: 0,
    rangeDeltaKm: 0,
    priceDelta: 0,
    description: '10-blade directional aero turbine geometry optimized for low drag and quiet grand touring.',
  },
  {
    id: 'forged-21',
    name: 'Forged Split-5 21-inch',
    sizeInches: 21,
    finish: 'Brushed Gunmetal Alloy',
    rimColor: '#7b838e',
    accentColor: '#17191d',
    spokeStyle: 'split5',
    weightDeltaKg: -6,
    rangeDeltaKm: -18,
    priceDelta: 650_000,
    description: 'CNC-milled monoblock Y-spoke forged wheel exposing larger cross-drilled performance rotors.',
  },
  {
    id: 'track-carbon-21',
    name: 'Carbon-Blade Track 21-inch',
    sizeInches: 21,
    finish: 'Forged Matte Black / Carbon Shroud',
    rimColor: '#23272e',
    accentColor: '#b38b4d',
    spokeStyle: 'carbon-blade',
    weightDeltaKg: -14,
    rangeDeltaKm: -8,
    priceDelta: 1_280_000,
    description: 'Ultra-lightweight forged magnesium hub with structural twill carbon aero blades and center lock.',
  },
];

export const INTERIOR_OPTIONS: InteriorOption[] = [
  {
    id: 'obsidian-black',
    name: 'Obsidian Black',
    material: 'Nappa Leather & Microfiber',
    seatHex: '#1d2026',
    bolsterHex: '#13151a',
    stitchHex: '#9aa3b0',
    trimHex: '#2c313a',
    trimMetalness: 0.65,
    trimRoughness: 0.35,
    seatRoughness: 0.68,
    ambientHex: '#dbe8ff',
    priceDelta: 0,
    description: 'Deep charcoal sport-contoured seating with micro-perforated bolsters and brushed dark aluminum console.',
  },
  {
    id: 'saddle-cognac',
    name: 'Saddle Cognac',
    material: 'Full-Grain Aniline Hide',
    seatHex: '#8d5331',
    bolsterHex: '#633820',
    stitchHex: '#e6c8a8',
    trimHex: '#3c2a1e',
    trimMetalness: 0.12,
    trimRoughness: 0.58,
    seatRoughness: 0.52,
    ambientHex: '#ffb96b',
    priceDelta: 480_000,
    description: 'Warm heritage tan leather paired with open-pore smoked oak veneer and warm amber light blades.',
  },
  {
    id: 'chalk-ivory',
    name: 'Chalk Ivory',
    material: 'Nordic Bio-Attributed Leather',
    seatHex: '#d9d5cc',
    bolsterHex: '#b8b3a8',
    stitchHex: '#4b5058',
    trimHex: '#7d838b',
    trimMetalness: 0.72,
    trimRoughness: 0.28,
    seatRoughness: 0.58,
    ambientHex: '#e8f1ff',
    priceDelta: 410_000,
    description: 'Architectural light stone upholstery contrasted with satin titanium switchgear and slate carpets.',
  },
  {
    id: 'crimson-alcantara',
    name: 'Corsa Slate & Crimson',
    material: 'Race Alcantara & Twill Carbon',
    seatHex: '#232429',
    bolsterHex: '#7b1e26',
    stitchHex: '#e13b47',
    trimHex: '#1a1c20',
    trimMetalness: 0.3,
    trimRoughness: 0.24,
    seatRoughness: 0.85,
    ambientHex: '#ff4858',
    priceDelta: 620_000,
    description: 'High-grip motorsport Alcantara centers, crimson lateral bolsters, and matte woven carbon console.',
  },
];

export const PERFORMANCE_OPTIONS: PerformanceOption[] = [
  {
    id: 'standard',
    name: 'Standard',
    drivetrain: 'Dual-Motor All-Wheel Drive',
    powerKw: 440,
    powerHp: 590,
    torqueNm: 780,
    zeroToHundredSec: 3.4,
    topSpeedKmh: 255,
    rangeKm: 640,
    caliperHex: '#7e8691',
    rideDropMeters: 0,
    aeroPackage: 'lip',
    priceDelta: 0,
    description: 'Balanced 800V dual-motor calibration with adaptive air damping and flush integrated rear deck spoiler.',
  },
  {
    id: 'dynamic-s',
    name: 'Dynamic S',
    drivetrain: 'Tri-Motor Torque Vectoring',
    powerKw: 560,
    powerHp: 751,
    torqueNm: 990,
    zeroToHundredSec: 2.7,
    topSpeedKmh: 285,
    rangeKm: 605,
    caliperHex: '#d4742c',
    rideDropMeters: 0.015,
    aeroPackage: 'sport',
    priceDelta: 1_450_000,
    description: 'Twin rear permanent-magnet motors, 15 mm lowered sport stance, copper 6-piston calipers, and extended carbon splitter.',
  },
  {
    id: 'track-carbon',
    name: 'Track Carbon',
    drivetrain: 'Tri-Motor Peak Calibration',
    powerKw: 640,
    powerHp: 858,
    torqueNm: 1140,
    zeroToHundredSec: 2.3,
    topSpeedKmh: 315,
    rangeKm: 570,
    caliperHex: '#c92a2a',
    rideDropMeters: 0.025,
    aeroPackage: 'gt-wing',
    priceDelta: 2_600_000,
    description: 'Full carbon aerodynamic suite with active swan-neck GT rear wing, front dive planes, and carbon-ceramic brakes.',
  },
];

export const ENVIRONMENT_OPTIONS: {
  id: EnvironmentId;
  name: string;
  subtitle: string;
}[] = [
  { id: 'studio', name: 'Studio', subtitle: 'Softbox architectural pavilion' },
  { id: 'daylight', name: 'Daylight', subtitle: 'Open coastal concrete courtyard' },
  { id: 'night', name: 'Night', subtitle: 'Midnight illumination showcase' },
];

export const CAMERA_VIEWS: {
  id: CameraViewId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}[] = [
  { id: 'hero', label: '3/4 Hero', position: [3.95, 1.55, 4.15], target: [0, 0.58, 0.05] },
  { id: 'profile', label: 'Profile', position: [5.4, 1.15, 0.05], target: [0, 0.62, 0] },
  { id: 'front', label: 'Front', position: [0.0, 1.22, 5.2], target: [0, 0.6, 0.2] },
  { id: 'rear', label: 'Rear', position: [0.0, 1.28, -5.2], target: [0, 0.64, -0.2] },
  { id: 'cockpit', label: 'Cockpit', position: [1.45, 1.48, 0.65], target: [0, 0.72, 0.35] },
  { id: 'top', label: 'Overhead', position: [0.01, 5.8, 0.8], target: [0, 0.45, 0] },
];

export const CINEMATIC_CHAPTERS: CinematicChapter[] = [
  {
    id: 'aerodynamics',
    index: '01',
    title: 'Aerodynamic Sculpture',
    subtitle: '0.21 Cd Wind-Tunnel Silhouette',
    description:
      'Every surface on the AERON GT is shaped to guide laminar airflow cleanly from the low-slung splitter across sculpted haunches to the integrated rear Venturi diffuser.',
    cameraView: 'hero',
    environmentId: 'studio',
    doorsOpen: false,
    wingDeployed: false,
    headlightsOn: true,
    metricLabel: 'Drag Coefficient',
    metricValue: '0.21 Cd',
  },
  {
    id: 'chassis',
    index: '02',
    title: 'Forged Unsprung Precision',
    subtitle: 'Carbon-Ceramic Stopping Power',
    description:
      'Step-lipped 20 and 21-inch wheel architectures house cross-drilled 410 mm rotors and fixed multi-piston monoblock calipers tuned for sustained thermal stability.',
    cameraView: 'profile',
    environmentId: 'daylight',
    doorsOpen: false,
    wingDeployed: true,
    headlightsOn: false,
    metricLabel: '100–0 km/h Braking',
    metricValue: '29.8 m',
  },
  {
    id: 'illumination',
    index: '03',
    title: 'Matrix Blade Illumination',
    subtitle: 'Adaptive Laser & OLED Signature',
    description:
      'Micro-etched polycarbonate daytime blades and a continuous full-width rear OLED light ribbon adapt dynamically to cornering angle and road surface reflection.',
    cameraView: 'rear',
    environmentId: 'night',
    doorsOpen: false,
    wingDeployed: true,
    headlightsOn: true,
    metricLabel: 'Projection Reach',
    metricValue: '650 m',
  },
  {
    id: 'cockpit',
    index: '04',
    title: 'Driver-Centric Cockpit',
    subtitle: 'Curved Telemetry & Tactile Craft',
    description:
      'Wide-opening coupe doors reveal sculpted sport bolsters, an anodized aluminum center bridge, and a panoramic digital binnacle wrapped in sustainable hides.',
    cameraView: 'cockpit',
    environmentId: 'studio',
    doorsOpen: true,
    wingDeployed: false,
    headlightsOn: true,
    metricLabel: 'Cabin Architecture',
    metricValue: '800V Dual-Display',
  },
];

export const LINEUP_VEHICLES: LineupVehicle[] = [
  {
    id: 'aeron-gt',
    name: 'AERON GT',
    category: 'Flagship Grand Tourer',
    tagline: 'Sculpted electric coupe engineered for long-distance velocity.',
    basePriceKsh: AERON_GT_BASE_PRICE_KSH,
    isInteractive3D: true,
    specs: {
      powertrain: '800V Dual / Tri-Motor AWD',
      powerHp: 590,
      powerKw: 440,
      torqueNm: 780,
      zeroToHundredSec: 3.4,
      topSpeedKmh: 255,
      wltpRangeKm: 640,
      batteryKwh: 108,
      charge10to80Min: 18,
      dragCoefficient: 0.21,
      curbWeightKg: 2140,
      lengthMm: 4960,
      wheelbaseMm: 2940,
      seats: 4,
    },
  },
  {
    id: 'aeron-s4',
    name: 'AERON S4',
    category: 'Executive Sport Sedan',
    tagline: 'Four-door architectural poise with effortless continent-crossing range.',
    basePriceKsh: 10_400_000,
    imageUrl: '/src/assets/images/aeron_s4_sedan_1796563361333.jpg',
    isInteractive3D: false,
    specs: {
      powertrain: '800V Dual-Motor AWD',
      powerHp: 510,
      powerKw: 380,
      torqueNm: 690,
      zeroToHundredSec: 3.9,
      topSpeedKmh: 245,
      wltpRangeKm: 695,
      batteryKwh: 108,
      charge10to80Min: 19,
      dragCoefficient: 0.2,
      curbWeightKg: 2195,
      lengthMm: 5040,
      wheelbaseMm: 3010,
      seats: 5,
    },
  },
  {
    id: 'aeron-x7',
    name: 'AERON X7',
    category: 'All-Terrain Performance SUV',
    tagline: 'Commanding ground clearance, air suspension, and seven-seat modularity.',
    basePriceKsh: 14_200_000,
    imageUrl: '/src/assets/images/aeron_x7_suv_1796563362360.jpg',
    isInteractive3D: false,
    specs: {
      powertrain: '800V Tri-Motor AWD',
      powerHp: 680,
      powerKw: 507,
      torqueNm: 960,
      zeroToHundredSec: 3.3,
      topSpeedKmh: 250,
      wltpRangeKm: 585,
      batteryKwh: 122,
      charge10to80Min: 22,
      dragCoefficient: 0.26,
      curbWeightKg: 2580,
      lengthMm: 5110,
      wheelbaseMm: 3080,
      seats: 7,
    },
  },
];

export function getSelectedOptions(config: VehicleConfiguration) {
  const paint = PAINT_OPTIONS.find((p) => p.id === config.paintId) ?? PAINT_OPTIONS[0];
  const wheel = WHEEL_OPTIONS.find((w) => w.id === config.wheelId) ?? WHEEL_OPTIONS[0];
  const interior = INTERIOR_OPTIONS.find((i) => i.id === config.interiorId) ?? INTERIOR_OPTIONS[0];
  const performance =
    PERFORMANCE_OPTIONS.find((p) => p.id === config.performanceId) ?? PERFORMANCE_OPTIONS[0];
  const environment =
    ENVIRONMENT_OPTIONS.find((e) => e.id === config.environmentId) ?? ENVIRONMENT_OPTIONS[0];

  return { paint, wheel, interior, performance, environment };
}

export function calculateConfigurationMetrics(config: VehicleConfiguration) {
  const { paint, wheel, interior, performance, environment } = getSelectedOptions(config);

  const totalPriceKsh =
    AERON_GT_BASE_PRICE_KSH +
    paint.priceDelta +
    wheel.priceDelta +
    interior.priceDelta +
    performance.priceDelta;

  const adjustedRangeKm = performance.rangeKm + wheel.rangeDeltaKm;
  const adjustedWeightKg = 2140 + wheel.weightDeltaKg + (performance.id === 'track-carbon' ? -35 : 0);

  return {
    paint,
    wheel,
    interior,
    performance,
    environment,
    totalPriceKsh,
    adjustedRangeKm,
    adjustedWeightKg,
  };
}

export function formatKsh(amount: number): string {
  return `KSh ${amount.toLocaleString('en-KE')}`;
}
