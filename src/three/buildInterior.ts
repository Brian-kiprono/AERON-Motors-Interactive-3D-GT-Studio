import * as THREE from 'three';
import { InteriorOption } from '../types/configurator';
import { ProceduralTextureSet } from './textures';

export interface InteriorAssemblyResult {
  interiorGroup: THREE.Group;
  applyInteriorOption: (opt: InteriorOption) => void;
  setAmbientGlow: (isNight: boolean) => void;
  disposeInterior: () => void;
}

export function createInteriorSystem(
  textures: ProceduralTextureSet,
  initialInterior: InteriorOption,
): InteriorAssemblyResult {
  const interiorGroup = new THREE.Group();
  interiorGroup.name = 'Interior_Root';

  const geometries: THREE.BufferGeometry[] = [];

  const seatMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialInterior.seatHex),
    roughness: initialInterior.seatRoughness,
    metalness: 0.05,
    bumpMap: textures.leatherBump,
    bumpScale: 0.004,
  });

  const bolsterMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialInterior.bolsterHex),
    roughness: Math.min(initialInterior.seatRoughness + 0.08, 0.92),
    metalness: 0.06,
    bumpMap: textures.leatherBump,
    bumpScale: 0.003,
  });

  const stitchMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialInterior.stitchHex),
    roughness: 0.45,
    metalness: 0.1,
  });

  const trimInlayMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialInterior.trimHex),
    metalness: initialInterior.trimMetalness,
    roughness: initialInterior.trimRoughness,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
  });

  const darkCabinMaterial = new THREE.MeshStandardMaterial({
    color: 0x111317,
    roughness: 0.85,
    metalness: 0.08,
  });

  const aluminumAccentMaterial = new THREE.MeshStandardMaterial({
    color: 0xc8cfd8,
    metalness: 0.92,
    roughness: 0.2,
  });

  const ambientMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialInterior.ambientHex),
    emissive: new THREE.Color(initialInterior.ambientHex),
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const screenMaterial = new THREE.MeshStandardMaterial({
    map: textures.cockpitScreenMap,
    emissiveMap: textures.cockpitScreenMap,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.85,
    roughness: 0.15,
    metalness: 0.1,
  });

  // 1. Cabin Floor Tub & Rear Bulkhead
  const floorGeo = new THREE.BoxGeometry(1.52, 0.04, 2.05);
  geometries.push(floorGeo);
  const floorMesh = new THREE.Mesh(floorGeo, darkCabinMaterial);
  floorMesh.position.set(0, 0.22, -0.05);
  floorMesh.receiveShadow = true;
  interiorGroup.add(floorMesh);

  // Inner cabin side sills
  [-0.75, 0.75].forEach((sx) => {
    const sillGeo = new THREE.BoxGeometry(0.08, 0.28, 1.95);
    geometries.push(sillGeo);
    const sill = new THREE.Mesh(sillGeo, darkCabinMaterial);
    sill.position.set(sx, 0.34, -0.05);
    interiorGroup.add(sill);
  });

  // 2. Sculpted Sport Bucket Seats (Front + Rear 2+2)
  const seatsGroup = new THREE.Group();
  seatsGroup.name = 'Interior_Seats';

  function buildSportSeat(xPos: number, zPos: number, scale = 1.0): THREE.Group {
    const seat = new THREE.Group();

    // Base cushion center
    const cushionShape = new THREE.Shape();
    cushionShape.moveTo(-0.22, -0.18);
    cushionShape.lineTo(0.22, -0.18);
    cushionShape.quadraticCurveTo(0.24, 0.0, 0.2, 0.22);
    cushionShape.lineTo(-0.2, 0.22);
    cushionShape.quadraticCurveTo(-0.24, 0.0, -0.22, -0.18);

    const cushionGeo = new THREE.ExtrudeGeometry(cushionShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    cushionGeo.rotateX(Math.PI / 2);
    geometries.push(cushionGeo);
    const cushion = new THREE.Mesh(cushionGeo, seatMaterial);
    cushion.position.set(0, 0.34, 0);
    cushion.rotation.x = -0.08;
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    seat.add(cushion);

    // Side thigh bolsters
    const thighGeo = new THREE.CapsuleGeometry(0.048, 0.34, 6, 12);
    thighGeo.rotateX(Math.PI / 2);
    geometries.push(thighGeo);
    [-0.195, 0.195].forEach((bx) => {
      const bolster = new THREE.Mesh(thighGeo, bolsterMaterial);
      bolster.position.set(bx, 0.34, 0.02);
      bolster.rotation.x = -0.08;
      seat.add(bolster);
    });

    // Sculpted Backrest
    const backShape = new THREE.Shape();
    backShape.moveTo(-0.2, 0);
    backShape.lineTo(0.2, 0);
    backShape.quadraticCurveTo(0.23, 0.28, 0.19, 0.48);
    backShape.quadraticCurveTo(0.14, 0.65, 0.095, 0.72);
    backShape.lineTo(-0.095, 0.72);
    backShape.quadraticCurveTo(-0.14, 0.65, -0.19, 0.48);
    backShape.quadraticCurveTo(-0.23, 0.28, -0.2, 0);

    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    geometries.push(backGeo);
    const backrest = new THREE.Mesh(backGeo, seatMaterial);
    backrest.position.set(0, 0.33, -0.18);
    backrest.rotation.x = -0.24; // reclined GT posture
    backrest.castShadow = true;
    backrest.receiveShadow = true;
    seat.add(backrest);

    // Backrest lateral bolsters
    const sideBackGeo = new THREE.CapsuleGeometry(0.045, 0.44, 6, 12);
    geometries.push(sideBackGeo);
    [-0.195, 0.195].forEach((bx) => {
      const sb = new THREE.Mesh(sideBackGeo, bolsterMaterial);
      sb.position.set(bx, 0.56, -0.21);
      sb.rotation.x = -0.24;
      seat.add(sb);
    });

    // Integrated sculpted headrest cushion + aluminum collar
    const headGeo = new THREE.CapsuleGeometry(0.078, 0.09, 8, 14);
    headGeo.scale(1.15, 1.0, 0.65);
    geometries.push(headGeo);
    const headrest = new THREE.Mesh(headGeo, bolsterMaterial);
    headrest.position.set(0, 0.99, -0.34);
    headrest.rotation.x = -0.18;
    seat.add(headrest);

    // Contrast stitching stripe along center
    const stitchGeo = new THREE.BoxGeometry(0.014, 0.46, 0.012);
    geometries.push(stitchGeo);
    [-0.08, 0.08].forEach((sx) => {
      const st = new THREE.Mesh(stitchGeo, stitchMaterial);
      st.position.set(sx, 0.58, -0.15);
      st.rotation.x = -0.24;
      seat.add(st);
    });

    seat.scale.setScalar(scale);
    seat.position.set(xPos, 0, zPos);
    return seat;
  }

  // Front driver & passenger sport buckets
  seatsGroup.add(buildSportSeat(0.39, -0.02, 1.0));
  seatsGroup.add(buildSportSeat(-0.39, -0.02, 1.0));
  // Rear 2+2 coupe seats
  seatsGroup.add(buildSportSeat(0.35, -0.78, 0.86));
  seatsGroup.add(buildSportSeat(-0.35, -0.78, 0.86));
  interiorGroup.add(seatsGroup);

  // 3. Sweeping Wing Dashboard & Curved Telemetry Display
  const dashGroup = new THREE.Group();
  dashGroup.name = 'Interior_Dashboard';

  // Sculpted upper cowl dash pad
  const dashShape = new THREE.Shape();
  dashShape.moveTo(-0.78, 0);
  dashShape.quadraticCurveTo(0, 0.14, 0.78, 0);
  dashShape.lineTo(0.76, -0.28);
  dashShape.quadraticCurveTo(0, -0.18, -0.76, -0.28);
  dashShape.closePath();

  const dashGeo = new THREE.ExtrudeGeometry(dashShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  dashGeo.rotateX(Math.PI / 2);
  geometries.push(dashGeo);
  const dashPad = new THREE.Mesh(dashGeo, darkCabinMaterial);
  dashPad.position.set(0, 0.78, 0.62);
  dashPad.castShadow = true;
  dashGroup.add(dashPad);

  // Dashboard decorative trim inlay strip
  const inlayGeo = new THREE.BoxGeometry(1.44, 0.045, 0.05);
  geometries.push(inlayGeo);
  const dashInlay = new THREE.Mesh(inlayGeo, trimInlayMaterial);
  dashInlay.position.set(0, 0.68, 0.45);
  dashGroup.add(dashInlay);

  // Ambient Light Blade across dashboard
  const ambDashGeo = new THREE.BoxGeometry(1.46, 0.01, 0.015);
  geometries.push(ambDashGeo);
  const ambDash = new THREE.Mesh(ambDashGeo, ambientMaterial);
  ambDash.position.set(0, 0.71, 0.445);
  dashGroup.add(ambDash);

  // Curved Panoramic Cockpit Display (Driver cluster + Center Infotainment)
  const screenGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.15, 32, 1, true, -0.34, 0.68);
  geometries.push(screenGeo);
  // Flip normals inward toward driver or scale -1 on X/Z
  const screenPlaneGeo = new THREE.PlaneGeometry(0.92, 0.145, 24, 1);
  // Gently curve the plane horizontally
  const spPos = screenPlaneGeo.attributes.position;
  for (let i = 0; i < spPos.count; i++) {
    const px = spPos.getX(i);
    spPos.setZ(i, -(px * px) * 0.16);
  }
  screenPlaneGeo.computeVertexNormals();
  geometries.push(screenPlaneGeo);

  const screenMesh = new THREE.Mesh(screenPlaneGeo, screenMaterial);
  screenMesh.position.set(0.14, 0.76, 0.43);
  screenMesh.rotation.y = Math.PI; // Face rearward toward driver (-Z)
  screenMesh.rotation.x = 0.14;
  dashGroup.add(screenMesh);

  // Screen aluminum bezel
  const bezelGeo = new THREE.BoxGeometry(0.95, 0.165, 0.018);
  geometries.push(bezelGeo);
  const bezel = new THREE.Mesh(bezelGeo, aluminumAccentMaterial);
  bezel.position.set(0.14, 0.76, 0.44);
  bezel.rotation.x = -0.14;
  dashGroup.add(bezel);

  interiorGroup.add(dashGroup);

  // 4. Floating Center Console Bridge
  const consoleGroup = new THREE.Group();
  consoleGroup.name = 'Interior_Console';

  const consoleBodyGeo = new THREE.BoxGeometry(0.24, 0.24, 1.38);
  geometries.push(consoleBodyGeo);
  const consoleBody = new THREE.Mesh(consoleBodyGeo, darkCabinMaterial);
  consoleBody.position.set(0, 0.38, -0.12);
  consoleGroup.add(consoleBody);

  const consoleTopGeo = new THREE.BoxGeometry(0.22, 0.025, 1.15);
  geometries.push(consoleTopGeo);
  const consoleTop = new THREE.Mesh(consoleTopGeo, trimInlayMaterial);
  consoleTop.position.set(0, 0.505, -0.04);
  consoleGroup.add(consoleTop);

  // Anodized rotary drive selector & console ambient strips
  const dialGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.024, 24);
  geometries.push(dialGeo);
  const dial = new THREE.Mesh(dialGeo, aluminumAccentMaterial);
  dial.position.set(0, 0.525, 0.2);
  consoleGroup.add(dial);

  [-0.112, 0.112].forEach((cx) => {
    const stripGeo = new THREE.BoxGeometry(0.008, 0.01, 1.08);
    geometries.push(stripGeo);
    const strip = new THREE.Mesh(stripGeo, ambientMaterial);
    strip.position.set(cx, 0.495, -0.04);
    consoleGroup.add(strip);
  });

  interiorGroup.add(consoleGroup);

  // 5. Flat-Bottom Performance Steering Wheel (Driver side +X = +0.39)
  const steeringGroup = new THREE.Group();
  steeringGroup.name = 'Interior_Steering';
  steeringGroup.position.set(0.39, 0.71, 0.28);
  steeringGroup.rotation.x = 0.28; // tilted toward driver

  // Column stalk
  const colGeo = new THREE.CylinderGeometry(0.042, 0.048, 0.24, 16);
  colGeo.rotateX(Math.PI / 2);
  geometries.push(colGeo);
  const col = new THREE.Mesh(colGeo, darkCabinMaterial);
  col.position.set(0, 0, 0.1);
  steeringGroup.add(col);

  // Steering rim (slightly squashed vertically for flat-bottom sport profile)
  const rimGeo = new THREE.TorusGeometry(0.155, 0.019, 14, 36);
  rimGeo.scale(1.04, 0.92, 1);
  geometries.push(rimGeo);
  const rim = new THREE.Mesh(rimGeo, bolsterMaterial);
  steeringGroup.add(rim);

  // 12 o'clock centering marker ring
  const markerGeo = new THREE.TorusGeometry(0.155, 0.021, 8, 12, 0.14);
  markerGeo.scale(1.04, 0.92, 1);
  markerGeo.rotateZ(Math.PI / 2 - 0.07);
  geometries.push(markerGeo);
  const marker = new THREE.Mesh(markerGeo, stitchMaterial);
  steeringGroup.add(marker);

  // Center airbag hub + horizontal spokes
  const airbagGeo = new THREE.CylinderGeometry(0.056, 0.06, 0.036, 20);
  airbagGeo.rotateX(Math.PI / 2);
  geometries.push(airbagGeo);
  const airbag = new THREE.Mesh(airbagGeo, darkCabinMaterial);
  steeringGroup.add(airbag);

  const spokeHGeo = new THREE.BoxGeometry(0.28, 0.034, 0.018);
  geometries.push(spokeHGeo);
  const spokeH = new THREE.Mesh(spokeHGeo, aluminumAccentMaterial);
  steeringGroup.add(spokeH);

  // Shift paddles
  [-0.085, 0.085].forEach((px) => {
    const padGeo = new THREE.BoxGeometry(0.026, 0.09, 0.008);
    geometries.push(padGeo);
    const paddle = new THREE.Mesh(padGeo, aluminumAccentMaterial);
    paddle.position.set(px, 0.015, 0.032);
    steeringGroup.add(paddle);
  });

  interiorGroup.add(steeringGroup);

  return {
    interiorGroup,
    applyInteriorOption: (opt: InteriorOption) => {
      seatMaterial.color.set(opt.seatHex);
      seatMaterial.roughness = opt.seatRoughness;
      bolsterMaterial.color.set(opt.bolsterHex);
      bolsterMaterial.roughness = Math.min(opt.seatRoughness + 0.08, 0.92);
      stitchMaterial.color.set(opt.stitchHex);
      trimInlayMaterial.color.set(opt.trimHex);
      trimInlayMaterial.metalness = opt.trimMetalness;
      trimInlayMaterial.roughness = opt.trimRoughness;
      ambientMaterial.color.set(opt.ambientHex);
      ambientMaterial.emissive.set(opt.ambientHex);
    },
    setAmbientGlow: (isNight: boolean) => {
      ambientMaterial.emissiveIntensity = isNight ? 2.8 : 1.25;
      screenMaterial.emissiveIntensity = isNight ? 1.2 : 0.8;
    },
    disposeInterior: () => {
      geometries.forEach((g) => g.dispose());
      seatMaterial.dispose();
      bolsterMaterial.dispose();
      stitchMaterial.dispose();
      trimInlayMaterial.dispose();
      darkCabinMaterial.dispose();
      aluminumAccentMaterial.dispose();
      ambientMaterial.dispose();
      screenMaterial.dispose();
    },
  };
}
