import * as THREE from 'three';

export interface ProceduralTextureSet {
  carbonMap: THREE.CanvasTexture;
  carbonBump: THREE.CanvasTexture;
  tireTreadBump: THREE.CanvasTexture;
  brakeRotorMap: THREE.CanvasTexture;
  brakeRotorRoughness: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  cockpitScreenMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  floorGridMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const anisotropy = Math.min(maxAnisotropy || 4, 8);

  // 1. Twill Carbon Fiber Weave (Color + Bump)
  const carbonCanvas = document.createElement('canvas');
  carbonCanvas.width = 128;
  carbonCanvas.height = 128;
  const cCtx = carbonCanvas.getContext('2d')!;
  cCtx.fillStyle = '#14161a';
  cCtx.fillRect(0, 0, 128, 128);
  const cell = 16;
  for (let y = 0; y < 128; y += cell) {
    for (let x = 0; x < 128; x += cell) {
      const diag = ((x / cell + y / cell) % 2) === 0;
      const grad = cCtx.createLinearGradient(x, y, x + cell, y + cell);
      if (diag) {
        grad.addColorStop(0, '#2a2e36');
        grad.addColorStop(0.5, '#1b1e24');
        grad.addColorStop(1, '#101216');
      } else {
        grad.addColorStop(0, '#121418');
        grad.addColorStop(0.5, '#242830');
        grad.addColorStop(1, '#15181d');
      }
      cCtx.fillStyle = grad;
      cCtx.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
    }
  }
  const carbonMap = new THREE.CanvasTexture(carbonCanvas);
  carbonMap.colorSpace = THREE.SRGBColorSpace;
  carbonMap.wrapS = THREE.RepeatWrapping;
  carbonMap.wrapT = THREE.RepeatWrapping;
  carbonMap.repeat.set(14, 14);
  carbonMap.anisotropy = anisotropy;

  const carbonBump = new THREE.CanvasTexture(carbonCanvas);
  carbonBump.wrapS = THREE.RepeatWrapping;
  carbonBump.wrapT = THREE.RepeatWrapping;
  carbonBump.repeat.set(14, 14);
  carbonBump.anisotropy = anisotropy;

  // 2. Performance Tire Tread Bump Texture
  const treadCanvas = document.createElement('canvas');
  treadCanvas.width = 256;
  treadCanvas.height = 256;
  const tCtx = treadCanvas.getContext('2d')!;
  tCtx.fillStyle = '#888888';
  tCtx.fillRect(0, 0, 256, 256);
  // Circumferential rain channels
  tCtx.fillStyle = '#1c1c1c';
  [54, 102, 154, 202].forEach((x) => {
    tCtx.fillRect(x - 5, 0, 10, 256);
  });
  // Angled shoulder sipes
  tCtx.strokeStyle = '#252525';
  tCtx.lineWidth = 5;
  for (let y = -32; y < 288; y += 22) {
    tCtx.beginPath();
    tCtx.moveTo(8, y);
    tCtx.lineTo(50, y + 14);
    tCtx.stroke();

    tCtx.beginPath();
    tCtx.moveTo(248, y);
    tCtx.lineTo(206, y + 14);
    tCtx.stroke();

    tCtx.beginPath();
    tCtx.moveTo(110, y + 8);
    tCtx.lineTo(146, y - 4);
    tCtx.stroke();
  }
  const tireTreadBump = new THREE.CanvasTexture(treadCanvas);
  tireTreadBump.wrapS = THREE.RepeatWrapping;
  tireTreadBump.wrapT = THREE.RepeatWrapping;
  tireTreadBump.repeat.set(1, 18);
  tireTreadBump.anisotropy = anisotropy;

  // 3. Cross-Drilled Ventilated Brake Rotor Texture
  const rotorCanvas = document.createElement('canvas');
  rotorCanvas.width = 512;
  rotorCanvas.height = 512;
  const rCtx = rotorCanvas.getContext('2d')!;
  rCtx.fillStyle = '#8e959e';
  rCtx.fillRect(0, 0, 512, 512);
  const cx = 256;
  const cy = 256;
  // Concentric brushed lathe rings
  for (let r = 100; r < 248; r += 2) {
    const shade = 135 + Math.sin(r * 0.7) * 14;
    rCtx.strokeStyle = `rgb(${shade},${shade + 3},${shade + 7})`;
    rCtx.lineWidth = 1.4;
    rCtx.beginPath();
    rCtx.arc(cx, cy, r, 0, Math.PI * 2);
    rCtx.stroke();
  }
  // Cross-drilled cooling holes + curved slots
  const spokes = 18;
  for (let i = 0; i < spokes; i++) {
    const baseAngle = (i / spokes) * Math.PI * 2;
    for (let j = 0; j < 4; j++) {
      const r = 132 + j * 27;
      const a = baseAngle + j * 0.085;
      const hx = cx + Math.cos(a) * r;
      const hy = cy + Math.sin(a) * r;
      rCtx.fillStyle = '#1d2025';
      rCtx.beginPath();
      rCtx.arc(hx, hy, 4.2, 0, Math.PI * 2);
      rCtx.fill();
    }
  }
  const brakeRotorMap = new THREE.CanvasTexture(rotorCanvas);
  brakeRotorMap.colorSpace = THREE.SRGBColorSpace;
  brakeRotorMap.anisotropy = anisotropy;

  const brakeRotorRoughness = new THREE.CanvasTexture(rotorCanvas);
  brakeRotorRoughness.anisotropy = anisotropy;

  // 4. Micro-perforated Leather / Alcantara Grain Bump
  const leatherCanvas = document.createElement('canvas');
  leatherCanvas.width = 128;
  leatherCanvas.height = 128;
  const lCtx = leatherCanvas.getContext('2d')!;
  lCtx.fillStyle = '#808080';
  lCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      const offsetX = (y / 8) % 2 === 0 ? 0 : 4;
      lCtx.fillStyle = '#484848';
      lCtx.beginPath();
      lCtx.arc((x + offsetX) % 128, y + 2, 1.3, 0, Math.PI * 2);
      lCtx.fill();
    }
  }
  const leatherBump = new THREE.CanvasTexture(leatherCanvas);
  leatherBump.wrapS = THREE.RepeatWrapping;
  leatherBump.wrapT = THREE.RepeatWrapping;
  leatherBump.repeat.set(8, 8);

  // 5. Cockpit Digital Instrument & Telemetry Display
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1024;
  screenCanvas.height = 256;
  const sCtx = screenCanvas.getContext('2d')!;
  const sGrad = sCtx.createLinearGradient(0, 0, 1024, 256);
  sGrad.addColorStop(0, '#090c12');
  sGrad.addColorStop(0.5, '#101520');
  sGrad.addColorStop(1, '#090c12');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 1024, 256);

  // Left driver cluster ring & speed readout
  sCtx.strokeStyle = '#38bdf8';
  sCtx.lineWidth = 4;
  sCtx.beginPath();
  sCtx.arc(210, 132, 74, Math.PI * 0.78, Math.PI * 2.22);
  sCtx.stroke();

  sCtx.fillStyle = '#f8fafc';
  sCtx.font = '600 54px sans-serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('0', 210, 144);
  sCtx.fillStyle = '#94a3b8';
  sCtx.font = '500 15px sans-serif';
  sCtx.fillText('KM/H · READY', 210, 174);

  // Center navigation & telemetry card
  sCtx.strokeStyle = 'rgba(255,255,255,0.12)';
  sCtx.lineWidth = 2;
  sCtx.strokeRect(410, 32, 420, 192);
  sCtx.fillStyle = '#f59e0b';
  sCtx.font = '600 18px sans-serif';
  sCtx.textAlign = 'left';
  sCtx.fillText('AERON OS · GT TELEMETRY', 438, 72);
  sCtx.fillStyle = '#e2e8f0';
  sCtx.font = '500 22px sans-serif';
  sCtx.fillText('800V Architecture · 94% SoC', 438, 120);
  sCtx.fillStyle = '#94a3b8';
  sCtx.font = '400 16px sans-serif';
  sCtx.fillText('Range: 640 km WLTP  |  Aero: Dynamic', 438, 158);
  // Subtle route curve graphic
  sCtx.strokeStyle = '#38bdf8';
  sCtx.lineWidth = 3;
  sCtx.beginPath();
  sCtx.moveTo(438, 200);
  sCtx.bezierCurveTo(530, 170, 620, 212, 790, 182);
  sCtx.stroke();

  const cockpitScreenMap = new THREE.CanvasTexture(screenCanvas);
  cockpitScreenMap.colorSpace = THREE.SRGBColorSpace;
  cockpitScreenMap.anisotropy = anisotropy;

  // 6. Soft Radial Ground Contact Shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 512;
  shadowCanvas.height = 512;
  const shCtx = shadowCanvas.getContext('2d')!;
  shCtx.clearRect(0, 0, 512, 512);
  // Elongated dark core shadow beneath chassis + 4 darker tire contact patches
  const coreGrad = shCtx.createRadialGradient(256, 256, 40, 256, 256, 240);
  coreGrad.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
  coreGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.62)');
  coreGrad.addColorStop(0.82, 'rgba(0, 0, 0, 0.18)');
  coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  shCtx.fillStyle = coreGrad;
  shCtx.fillRect(0, 0, 512, 512);

  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);
  contactShadowMap.anisotropy = anisotropy;

  // 7. Architectural Studio Turntable & Floor Micro-Texture
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d')!;
  fCtx.fillStyle = '#1b1e24';
  fCtx.fillRect(0, 0, 512, 512);
  // Subtle mineral concrete grain
  for (let i = 0; i < 4500; i++) {
    const gx = Math.random() * 512;
    const gy = Math.random() * 512;
    const val = 22 + Math.floor(Math.random() * 18);
    fCtx.fillStyle = `rgb(${val},${val + 2},${val + 5})`;
    fCtx.fillRect(gx, gy, 2, 2);
  }
  // Architectural slab joint lines
  fCtx.strokeStyle = 'rgba(255,255,255,0.035)';
  fCtx.lineWidth = 1.5;
  fCtx.strokeRect(1, 1, 510, 510);
  fCtx.beginPath();
  fCtx.moveTo(256, 0);
  fCtx.lineTo(256, 512);
  fCtx.moveTo(0, 256);
  fCtx.lineTo(512, 256);
  fCtx.stroke();

  const floorGridMap = new THREE.CanvasTexture(floorCanvas);
  floorGridMap.colorSpace = THREE.SRGBColorSpace;
  floorGridMap.wrapS = THREE.RepeatWrapping;
  floorGridMap.wrapT = THREE.RepeatWrapping;
  floorGridMap.repeat.set(12, 12);
  floorGridMap.anisotropy = anisotropy;

  return {
    carbonMap,
    carbonBump,
    tireTreadBump,
    brakeRotorMap,
    brakeRotorRoughness,
    leatherBump,
    cockpitScreenMap,
    contactShadowMap,
    floorGridMap,
    dispose: () => {
      carbonMap.dispose();
      carbonBump.dispose();
      tireTreadBump.dispose();
      brakeRotorMap.dispose();
      brakeRotorRoughness.dispose();
      leatherBump.dispose();
      cockpitScreenMap.dispose();
      contactShadowMap.dispose();
      floorGridMap.dispose();
    },
  };
}
