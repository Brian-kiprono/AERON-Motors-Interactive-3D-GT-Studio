import * as THREE from 'three';
import {
  InteriorOption,
  PaintOption,
  PerformanceOption,
  WheelOption,
} from '../types/configurator';
import { createInteriorSystem, InteriorAssemblyResult } from './buildInterior';
import { createWheelSystem, WheelAssemblyResult } from './buildWheels';
import { ProceduralTextureSet } from './textures';

export interface AeronGTVehicle {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  paintMaterial: THREE.MeshPhysicalMaterial;
  glassMaterial: THREE.MeshPhysicalMaterial;
  wheelSystem: WheelAssemblyResult;
  interiorSystem: InteriorAssemblyResult;
  applyPaint: (paint: PaintOption) => void;
  applyWheel: (wheel: WheelOption) => void;
  applyInterior: (interior: InteriorOption) => void;
  applyPerformance: (perf: PerformanceOption) => void;
  setLights: (on: boolean, isNight: boolean) => void;
  updateKinematics: (
    dt: number,
    doorsOpen: boolean,
    wingDeployed: boolean,
    wheelSpinDelta: number,
  ) => boolean; // returns true if still animating
  dispose: () => void;
}

/**
 * Builds an indexed BufferGeometry from a 2D grid of Vector3 points [u][v].
 */
function buildGridGeometry(
  grid: THREE.Vector3[][],
  flipWinding = false,
): THREE.BufferGeometry {
  const rows = grid.length;
  const cols = grid[0].length;
  const positions = new Float32Array(rows * cols * 3);
  const uvs = new Float32Array(rows * cols * 2);

  let pIdx = 0;
  let uvIdx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const pt = grid[r][c];
      positions[pIdx++] = pt.x;
      positions[pIdx++] = pt.y;
      positions[pIdx++] = pt.z;
      uvs[uvIdx++] = c / (cols - 1);
      uvs[uvIdx++] = r / (rows - 1);
    }
  }

  const indices: number[] = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = (r + 1) * cols + c;
      const d = r * cols + (c + 1);
      const e = (r + 1) * cols + (c + 1);
      if (!flipWinding) {
        indices.push(a, b, d);
        indices.push(b, e, d);
      } else {
        indices.push(a, d, b);
        indices.push(b, d, e);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates outer fender arch cutout Y height at longitudinal z.
 * Returns minimum Y allowed on outer flank so panel cleanly arches over the wheel.
 */
function getArchCutoutY(z: number, sillY: number): number {
  const frontZ = 1.47;
  const rearZ = -1.47;
  const centerY = 0.355;

  const dzF = z - frontZ;
  const rF = 0.408;
  if (Math.abs(dzF) < rF) {
    const h = Math.sqrt(rF * rF - dzF * dzF);
    return Math.max(sillY, centerY + h);
  }

  const dzR = z - rearZ;
  const rR = 0.415;
  if (Math.abs(dzR) < rR) {
    const h = Math.sqrt(rR * rR - dzR * dzR);
    return Math.max(sillY, centerY + h);
  }

  return sillY;
}

export function buildAeronGT(
  textures: ProceduralTextureSet,
  initialPaint: PaintOption,
  initialWheel: WheelOption,
  initialInterior: InteriorOption,
  initialPerf: PerformanceOption,
  isSoftwareGl: boolean,
): AeronGTVehicle {
  const root = new THREE.Group();
  root.name = 'AERON_GT';

  // Sprung chassis group (moves vertically for sport ride-height drop)
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'Body_SprungChassis';
  root.add(bodyGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // === CORE PBR MATERIALS ===
  const paintMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialPaint.hex),
    metalness: initialPaint.metalness,
    roughness: initialPaint.roughness,
    clearcoat: initialPaint.clearcoat,
    clearcoatRoughness: initialPaint.clearcoatRoughness,
    envMapIntensity: 1.35,
  });
  materials.push(paintMaterial);

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x0e141c,
    metalness: 0.1,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.52,
    transparent: true,
    opacity: isSoftwareGl ? 0.52 : 0.46,
    depthWrite: false,
    envMapIntensity: 1.6,
    side: THREE.DoubleSide,
  });
  materials.push(glassMaterial);

  const carbonMaterial = new THREE.MeshPhysicalMaterial({
    map: textures.carbonMap,
    bumpMap: textures.carbonBump,
    bumpScale: 0.0025,
    color: 0xffffff,
    metalness: 0.25,
    roughness: 0.28,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });
  materials.push(carbonMaterial);

  const glossBlackMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x0c0e12,
    metalness: 0.4,
    roughness: 0.14,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
  });
  materials.push(glossBlackMaterial);

  const satinTrimMaterial = new THREE.MeshStandardMaterial({
    color: 0x171a20,
    metalness: 0.3,
    roughness: 0.55,
  });
  materials.push(satinTrimMaterial);

  const wheelLinerMaterial = new THREE.MeshStandardMaterial({
    color: 0x090a0c,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  materials.push(wheelLinerMaterial);

  const chromeTrimMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4dbe4,
    metalness: 0.95,
    roughness: 0.14,
  });
  materials.push(chromeTrimMaterial);

  const drlEmissiveMat = new THREE.MeshStandardMaterial({
    color: 0xf8fbff,
    emissive: 0xdcebff,
    emissiveIntensity: 3.2,
    roughness: 0.1,
  });
  materials.push(drlEmissiveMat);

  const taillightEmissiveMat = new THREE.MeshStandardMaterial({
    color: 0xd91c2b,
    emissive: 0xff1c2d,
    emissiveIntensity: 2.8,
    roughness: 0.12,
  });
  materials.push(taillightEmissiveMat);

  // =========================================================================
  // 1. SCULPTED FRONT CLAMSHELL HOOD & NOSE FASCIA (Body_Paint)
  // =========================================================================
  const hoodGroup = new THREE.Group();
  hoodGroup.name = 'Body_Paint_FrontHood';
  bodyGroup.add(hoodGroup);

  const hoodRows = 28;
  const hoodCols = 25;
  const hoodGrid: THREE.Vector3[][] = [];

  for (let r = 0; r < hoodRows; r++) {
    const u = r / (hoodRows - 1); // 0 = cowl (z=0.76), 1 = nose tip (z=2.48)
    const z = lerp(0.76, 2.48, u);

    // Width profile across hood span
    const halfW =
      u < 0.72
        ? lerp(0.82, 0.74, Math.pow(u / 0.72, 1.3))
        : lerp(0.74, 0.54, Math.pow((u - 0.72) / 0.28, 1.35));

    // Base crown Y along centerline
    const centerY =
      u < 0.86
        ? lerp(0.835, 0.535, Math.pow(u / 0.86, 1.15))
        : lerp(0.535, 0.415, Math.pow((u - 0.86) / 0.14, 1.1));

    const row: THREE.Vector3[] = [];
    for (let c = 0; c < hoodCols; c++) {
      const v = (c / (hoodCols - 1)) * 2 - 1; // -1 (right) to +1 (left)
      const absV = Math.abs(v);
      const x = v * halfW;

      // Sculpted twin aero power-domes + gentle hood drop toward edges
      const dome = Math.exp(-Math.pow((absV - 0.48) / 0.24, 2)) * 0.028 * (1 - u * 0.55);
      const centerChannel = -Math.exp(-Math.pow(absV / 0.22, 2)) * 0.015 * smoothstep(0.1, 0.9, u);
      const edgeRoll = -Math.pow(absV, 2.6) * lerp(0.04, 0.085, u);

      const y = centerY + dome + centerChannel + edgeRoll;
      row.push(new THREE.Vector3(x, y, z));
    }
    hoodGrid.push(row);
  }
  const hoodGeo = buildGridGeometry(hoodGrid, false);
  geometries.push(hoodGeo);
  const hoodMesh = new THREE.Mesh(hoodGeo, paintMaterial);
  hoodMesh.castShadow = true;
  hoodMesh.receiveShadow = true;
  hoodGroup.add(hoodMesh);

  // Lower front bumper nose fascia & recessed aero intake cheeks
  const noseGrid: THREE.Vector3[][] = [];
  const noseRows = 10;
  const noseCols = 25;
  for (let r = 0; r < noseRows; r++) {
    const u = r / (noseRows - 1); // 0 = upper nose lip, 1 = splitter top
    const row: THREE.Vector3[] = [];
    for (let c = 0; c < noseCols; c++) {
      const v = (c / (noseCols - 1)) * 2 - 1;
      const absV = Math.abs(v);
      const halfW = lerp(0.54, 0.86, smoothstep(0.35, 1.0, absV));
      const x = v * lerp(halfW, halfW * 1.04, u * 0.4);
      const topY = lerp(0.415, 0.34, Math.pow(absV, 2));
      const botY = 0.165;
      const y = lerp(topY, botY, u);
      // Recessed central grille pocket + forward protruding outer cheeks
      const cheek = smoothstep(0.45, 0.85, absV) * 0.04;
      const centerRecess = (1 - smoothstep(0.0, 0.52, absV)) * Math.sin(u * Math.PI) * -0.055;
      const zBase = lerp(2.48, 2.34, Math.pow(absV, 1.8));
      const z = zBase - u * 0.045 + cheek + centerRecess;
      row.push(new THREE.Vector3(x, y, z));
    }
    noseGrid.push(row);
  }
  const noseGeo = buildGridGeometry(noseGrid, false);
  geometries.push(noseGeo);
  const noseMesh = new THREE.Mesh(noseGeo, glossBlackMaterial);
  noseMesh.castShadow = true;
  noseMesh.receiveShadow = true;
  hoodGroup.add(noseMesh);

  // =========================================================================
  // 2. SCULPTED FRONT & REAR FENDERS (WITH TRUE WHEEL-ARCH CUTOUTS)
  // =========================================================================
  function buildSideFenderSection(
    isLeft: boolean,
    zStart: number,
    zEnd: number,
    isFront: boolean,
  ): THREE.Mesh {
    const sign = isLeft ? 1 : -1;
    const rows = 26;
    const cols = 12;
    const grid: THREE.Vector3[][] = [];

    for (let r = 0; r < rows; r++) {
      const u = r / (rows - 1);
      const z = lerp(zStart, zEnd, u);
      const archMinY = getArchCutoutY(z, isFront ? 0.165 : 0.175);

      // Shoulder height along z
      let topY: number;
      let outerX: number;
      let topX: number;

      if (isFront) {
        // Front fender spans z = 2.36 -> 0.72
        const t = (2.36 - z) / (2.36 - 0.72);
        topY = lerp(0.50, 0.815, Math.pow(t, 0.72)) + Math.exp(-Math.pow((z - 1.47) / 0.42, 2)) * 0.04;
        const flare = Math.exp(-Math.pow((z - 1.47) / 0.45, 2)) * 0.075;
        outerX = lerp(0.79, 0.945, smoothstep(0.0, 0.5, t)) + flare;
        topX = lerp(0.56, 0.81, smoothstep(0.0, 0.7, t));
      } else {
        // Rear haunch spans z = -0.58 -> -2.42
        const t = (-0.58 - z) / (-0.58 - -2.42);
        const haunch = Math.exp(-Math.pow((z + 1.47) / 0.55, 2));
        topY = lerp(0.84, 0.91, smoothstep(0.0, 0.6, t)) + haunch * 0.035;
        topY = lerp(topY, 0.87, smoothstep(0.75, 1.0, t));
        outerX = lerp(0.955, 1.015, haunch) * lerp(1.0, 0.86, Math.pow(t, 2.2));
        topX = lerp(0.80, 0.74, t);
      }

      const row: THREE.Vector3[] = [];
      for (let c = 0; c < cols; c++) {
        const v = c / (cols - 1); // 0 = inner top edge, 1 = bottom arch/rocker edge
        let y: number;
        let xMag: number;

        if (v < 0.35) {
          // Crown from hood/deck edge out to shoulder crease
          const sv = v / 0.35;
          xMag = lerp(topX, outerX * 0.985, sv);
          y = lerp(topY, topY - 0.055, sv * sv);
        } else {
          // Sculpted flank curving down to arch cutout or rocker
          const sv = (v - 0.35) / 0.65;
          y = lerp(topY - 0.055, archMinY, sv);
          // Slight outward barrel belly then inward rocker tuck
          const belly = Math.sin(sv * Math.PI) * 0.038;
          const tuck = sv > 0.7 ? (sv - 0.7) * 0.14 : 0;
          xMag = outerX + belly - tuck;
        }
        row.push(new THREE.Vector3(sign * xMag, y, z));
      }
      grid.push(row);
    }

    // Winding depends on side so outward normals always point away from vehicle centerline
    const geo = buildGridGeometry(grid, isLeft ? true : false);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, paintMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Front Left & Right Fenders
  bodyGroup.add(buildSideFenderSection(true, 2.36, 0.72, true));
  bodyGroup.add(buildSideFenderSection(false, 2.36, 0.72, true));
  // Rear Left & Right Muscular Haunches
  bodyGroup.add(buildSideFenderSection(true, -0.58, -2.42, false));
  bodyGroup.add(buildSideFenderSection(false, -0.58, -2.42, false));

  // =========================================================================
  // 3. WHEEL ARCH FLARE LIPS & INNER WHEELHOUSE LINERS
  // =========================================================================
  const archSpecs = [
    { x: 0.94, z: 1.47, r: 0.412, isLeft: true },
    { x: -0.94, z: 1.47, r: 0.412, isLeft: false },
    { x: 0.965, z: -1.47, r: 0.42, isLeft: true },
    { x: -0.965, z: -1.47, r: 0.42, isLeft: false },
  ];

  archSpecs.forEach((arch) => {
    // Flared carbon/gloss arch rim collar
    const lipGeo = new THREE.TorusGeometry(arch.r, 0.022, 10, 32, Math.PI * 1.08);
    lipGeo.rotateY(Math.PI / 2);
    geometries.push(lipGeo);
    const lipMesh = new THREE.Mesh(lipGeo, glossBlackMaterial);
    lipMesh.position.set(arch.x, 0.355, arch.z);
    lipMesh.rotation.x = -Math.PI * 0.04;
    lipMesh.castShadow = true;
    bodyGroup.add(lipMesh);

    // Dark recessed wheel-well barrel liner
    const linerGeo = new THREE.CylinderGeometry(
      arch.r - 0.01,
      arch.r - 0.01,
      0.38,
      28,
      1,
      true,
      0,
      Math.PI * 1.15,
    );
    linerGeo.rotateZ(Math.PI / 2);
    linerGeo.rotateX(-Math.PI * 0.075);
    geometries.push(linerGeo);
    const linerMesh = new THREE.Mesh(linerGeo, wheelLinerMaterial);
    linerMesh.position.set(arch.x - (arch.isLeft ? 0.18 : -0.18), 0.355, arch.z);
    bodyGroup.add(linerMesh);
  });

  // =========================================================================
  // 4. ROCKER SILLS, UNDERBODY TRAY & REAR KAMM-BACK DECK
  // =========================================================================
  // Structural underbody floorpan
  const underbodyGeo = new THREE.BoxGeometry(1.66, 0.06, 4.45);
  geometries.push(underbodyGeo);
  const underbodyMesh = new THREE.Mesh(underbodyGeo, wheelLinerMaterial);
  underbodyMesh.position.set(0, 0.17, 0.0);
  bodyGroup.add(underbodyMesh);

  // Rocker sills beneath doors (Left & Right)
  [-0.905, 0.905].forEach((rx) => {
    const rockerGeo = new THREE.BoxGeometry(0.14, 0.12, 1.38);
    geometries.push(rockerGeo);
    const rocker = new THREE.Mesh(rockerGeo, paintMaterial);
    rocker.position.set(rx, 0.21, 0.07);
    rocker.castShadow = true;
    rocker.receiveShadow = true;
    bodyGroup.add(rocker);
  });

  // Rear Decklid & Kammback Transom (bridges left/right rear haunches)
  const deckGrid: THREE.Vector3[][] = [];
  for (let r = 0; r < 10; r++) {
    const u = r / 9; // 0 = rear glass base (z=-1.92), 1 = tail edge (z=-2.44)
    const z = lerp(-1.92, -2.44, u);
    const halfW = lerp(0.75, 0.72, u);
    const yBase = lerp(0.955, 0.885, Math.pow(u, 1.2));
    const row: THREE.Vector3[] = [];
    for (let c = 0; c < 17; c++) {
      const v = (c / 16) * 2 - 1;
      const x = v * halfW;
      const camber = (1 - v * v) * 0.025;
      row.push(new THREE.Vector3(x, yBase + camber, z));
    }
    deckGrid.push(row);
  }
  const deckGeo = buildGridGeometry(deckGrid, true);
  geometries.push(deckGeo);
  const deckMesh = new THREE.Mesh(deckGeo, paintMaterial);
  deckMesh.castShadow = true;
  deckMesh.receiveShadow = true;
  bodyGroup.add(deckMesh);

  // Rear vertical bumper transom (painted upper + dark diffuser housing)
  const rearFasciaGrid: THREE.Vector3[][] = [];
  for (let r = 0; r < 8; r++) {
    const u = r / 7; // 0 = top tail lip, 1 = bottom diffuser edge
    const y = lerp(0.885, 0.26, u);
    const row: THREE.Vector3[] = [];
    for (let c = 0; c < 21; c++) {
      const v = (c / 20) * 2 - 1;
      const absV = Math.abs(v);
      const halfW = lerp(0.75, 0.88, smoothstep(0.4, 1.0, absV));
      const x = v * lerp(halfW, halfW * 0.96, u);
      const curveZ = lerp(-2.45, -2.35, Math.pow(absV, 2.0)) + u * 0.08;
      row.push(new THREE.Vector3(x, y, curveZ));
    }
    rearFasciaGrid.push(row);
  }
  const rearFasciaGeo = buildGridGeometry(rearFasciaGrid, true);
  geometries.push(rearFasciaGeo);
  const rearFasciaMesh = new THREE.Mesh(rearFasciaGeo, glossBlackMaterial);
  rearFasciaMesh.castShadow = true;
  bodyGroup.add(rearFasciaMesh);

  // =========================================================================
  // 5. ARTICULATED SCULPTED COUPE DOORS (LEFT & RIGHT) + WING MIRRORS
  // =========================================================================
  const doorHingeL = new THREE.Group();
  doorHingeL.name = 'Door_Left';
  doorHingeL.position.set(0.92, 0.48, 0.72);
  bodyGroup.add(doorHingeL);

  const doorHingeR = new THREE.Group();
  doorHingeR.name = 'Door_Right';
  doorHingeR.position.set(-0.92, 0.48, 0.72);
  bodyGroup.add(doorHingeR);

  function populateDoor(hinge: THREE.Group, isLeft: boolean) {
    const sign = isLeft ? 1 : -1;
    // Build outer sculpted door panel in local coords relative to hinge (0.92*sign, 0.48, 0.72)
    const dRows = 16;
    const dCols = 11;
    const dGrid: THREE.Vector3[][] = [];

    for (let r = 0; r < dRows; r++) {
      const u = r / (dRows - 1); // 0 = front shutline (zLocal=0), 1 = rear shutline (zLocal=-1.30)
      const zLocal = lerp(0, -1.30, u);
      const topYLocal = lerp(0.335, 0.365, u); // 0.815 -> 0.845 world Y
      const botYLocal = -0.21; // 0.27 world Y (clears rocker sill cleanly)

      // Aerodynamic waist cove behind front fender
      const cove = Math.exp(-Math.pow((u - 0.24) / 0.22, 2)) * -0.042;
      const rearHaunchBlend = smoothstep(0.65, 1.0, u) * 0.025;

      const row: THREE.Vector3[] = [];
      for (let c = 0; c < dCols; c++) {
        const v = c / (dCols - 1); // 0 = top beltline, 1 = bottom edge
        const yLocal = lerp(topYLocal, botYLocal, v);
        const barrel = Math.sin(v * Math.PI) * 0.042;
        const beltCrease = v < 0.25 ? -0.025 * (1 - v / 0.25) : 0;
        const lowerCut = smoothstep(0.35, 0.85, v) * cove;
        const xLocal = sign * (0.022 + barrel + beltCrease + lowerCut + rearHaunchBlend);
        row.push(new THREE.Vector3(xLocal, yLocal, zLocal));
      }
      dGrid.push(row);
    }

    const doorSkinGeo = buildGridGeometry(dGrid, isLeft ? true : false);
    geometries.push(doorSkinGeo);
    const doorSkin = new THREE.Mesh(doorSkinGeo, paintMaterial);
    doorSkin.castShadow = true;
    doorSkin.receiveShadow = true;
    hinge.add(doorSkin);

    // Inner door structural card (dark upholstered inner panel)
    const innerGeo = new THREE.BoxGeometry(0.055, 0.48, 1.24);
    geometries.push(innerGeo);
    const innerCard = new THREE.Mesh(innerGeo, satinTrimMaterial);
    innerCard.position.set(-sign * 0.035, 0.06, -0.65);
    hinge.add(innerCard);

    // Flush pop-out satin aluminum door handle
    const handleGeo = new THREE.BoxGeometry(0.018, 0.024, 0.16);
    geometries.push(handleGeo);
    const handle = new THREE.Mesh(handleGeo, chromeTrimMaterial);
    handle.position.set(sign * 0.034, 0.22, -0.96);
    hinge.add(handle);

    // Frameless curved door side glass
    const dGlassGrid: THREE.Vector3[][] = [];
    for (let r = 0; r < 8; r++) {
      const u = r / 7;
      const zLocal = lerp(-0.08, -1.24, u);
      const botY = lerp(0.335, 0.365, u);
      const topY = lerp(0.45, 0.785, smoothstep(0.0, 0.42, u)) * (1 - smoothstep(0.85, 1.0, u) * 0.03);
      const row: THREE.Vector3[] = [];
      for (let c = 0; c < 4; c++) {
        const v = c / 3;
        const y = lerp(topY, botY, v);
        // Tumblehome inward lean as glass rises toward roof cantrail
        const xIn = lerp(-0.24, 0.0, v) + smoothstep(0.6, 1.0, u) * 0.02 * (1 - v);
        row.push(new THREE.Vector3(sign * xIn, y, zLocal));
      }
      dGlassGrid.push(row);
    }
    const dGlassGeo = buildGridGeometry(dGlassGrid, isLeft ? true : false);
    geometries.push(dGlassGeo);
    const dGlass = new THREE.Mesh(dGlassGeo, glassMaterial);
    hinge.add(dGlass);

    // Sculpted aerodynamic wing mirror on door shoulder
    const stalkGeo = new THREE.BoxGeometry(0.11, 0.022, 0.045);
    geometries.push(stalkGeo);
    const stalk = new THREE.Mesh(stalkGeo, glossBlackMaterial);
    stalk.position.set(sign * 0.065, 0.335, -0.22);
    stalk.rotation.z = sign * 0.25;
    hinge.add(stalk);

    const mirrorCapGeo = new THREE.CapsuleGeometry(0.042, 0.095, 6, 14);
    mirrorCapGeo.rotateZ(Math.PI / 2);
    mirrorCapGeo.scale(1.0, 0.68, 1.25);
    geometries.push(mirrorCapGeo);
    const mirrorCap = new THREE.Mesh(mirrorCapGeo, carbonMaterial);
    mirrorCap.position.set(sign * 0.14, 0.365, -0.25);
    mirrorCap.rotation.y = sign * -0.18;
    mirrorCap.castShadow = true;
    hinge.add(mirrorCap);
  }

  populateDoor(doorHingeL, true);
  populateDoor(doorHingeR, false);

  // =========================================================================
  // 6. ROOF CANTRAIL ARCHES & PANORAMIC GLASSHOUSE (Glass_Canopy)
  // =========================================================================
  const roofCurvePoints = [
    { z: 0.78, y: 0.82, halfW: 0.76 }, // Windshield cowl base
    { z: 0.45, y: 1.08, halfW: 0.70 }, // Mid A-pillar
    { z: 0.12, y: 1.265, halfW: 0.65 }, // Windshield header
    { z: -0.35, y: 1.29, halfW: 0.64 }, // Peak roof
    { z: -0.95, y: 1.24, halfW: 0.64 }, // Rear headroom
    { z: -1.55, y: 1.11, halfW: 0.66 }, // Fastback C-pillar
    { z: -2.05, y: 0.96, halfW: 0.72 }, // Rear glass base
  ];

  const roofZSpline = new THREE.CatmullRomCurve3(
    roofCurvePoints.map((p) => new THREE.Vector3(p.halfW, p.y, p.z)),
  );

  // Left & Right painted cantrail arches (A-pillar -> Roof rail -> C-pillar buttress)
  [-1, 1].forEach((sign) => {
    const isLeft = sign === 1;
    const cantrailGrid: THREE.Vector3[][] = [];
    const steps = 28;
    for (let r = 0; r < steps; r++) {
      const t = r / (steps - 1);
      const pt = roofZSpline.getPoint(t);
      const railW = lerp(0.055, 0.085, smoothstep(0.6, 1.0, t));
      const row: THREE.Vector3[] = [
        new THREE.Vector3(sign * (pt.x - railW), pt.y + 0.012, pt.z),
        new THREE.Vector3(sign * (pt.x - railW * 0.3), pt.y + 0.018, pt.z),
        new THREE.Vector3(sign * (pt.x + 0.01), pt.y - 0.012, pt.z),
        new THREE.Vector3(sign * (pt.x + 0.015), pt.y - 0.042, pt.z),
      ];
      cantrailGrid.push(row);
    }
    const cantrailGeo = buildGridGeometry(cantrailGrid, isLeft ? true : false);
    geometries.push(cantrailGeo);
    const cantrailMesh = new THREE.Mesh(cantrailGeo, paintMaterial);
    cantrailMesh.castShadow = true;
    bodyGroup.add(cantrailMesh);
  });

  // Panoramic Glass Canopy (Windshield + Glass Roof + Fastback Rear Glass)
  const canopyGrid: THREE.Vector3[][] = [];
  const canopySteps = 32;
  const canopyCols = 13;
  for (let r = 0; r < canopySteps; r++) {
    const t = r / (canopySteps - 1);
    const pt = roofZSpline.getPoint(t);
    const innerHalfW = pt.x - 0.032;
    const row: THREE.Vector3[] = [];
    for (let c = 0; c < canopyCols; c++) {
      const v = (c / (canopyCols - 1)) * 2 - 1;
      const x = v * innerHalfW;
      // Subtle spherical roof crown
      const crown = (1 - v * v) * lerp(0.025, 0.042, Math.sin(t * Math.PI));
      row.push(new THREE.Vector3(x, pt.y + crown, pt.z));
    }
    canopyGrid.push(row);
  }
  const canopyGeo = buildGridGeometry(canopyGrid, true);
  geometries.push(canopyGeo);
  const canopyMesh = new THREE.Mesh(canopyGeo, glassMaterial);
  canopyMesh.name = 'Glass_Canopy';
  canopyMesh.renderOrder = 5;
  bodyGroup.add(canopyMesh);

  // Rear Tapered Side Quarter Windows (behind door B-pillar)
  [-1, 1].forEach((sign) => {
    const isLeft = sign === 1;
    const qGrid: THREE.Vector3[][] = [];
    for (let r = 0; r < 6; r++) {
      const u = r / 5;
      const z = lerp(-0.58, -1.48, u);
      const botY = lerp(0.845, 0.90, u);
      const topY = lerp(1.23, 0.98, Math.pow(u, 0.85));
      const row: THREE.Vector3[] = [];
      for (let c = 0; c < 3; c++) {
        const v = c / 2;
        const y = lerp(topY, botY, v);
        const xMag = lerp(0.66, 0.88, v) * lerp(1.0, 0.88, u * 0.6);
        row.push(new THREE.Vector3(sign * xMag, y, z));
      }
      qGrid.push(row);
    }
    const qGeo = buildGridGeometry(qGrid, isLeft ? true : false);
    geometries.push(qGeo);
    const qMesh = new THREE.Mesh(qGeo, glassMaterial);
    qMesh.renderOrder = 5;
    bodyGroup.add(qMesh);
  });

  // =========================================================================
  // 7. HEADLIGHTS & TAILLIGHTS (RECESSED PROJECTORS + MATRIX DRL + OLED BAR)
  // =========================================================================
  const lightsGroup = new THREE.Group();
  lightsGroup.name = 'Lights_Assemblies';
  bodyGroup.add(lightsGroup);

  [-1, 1].forEach((sign) => {
    // Front Recessed Headlight Pod
    const podGeo = new THREE.BoxGeometry(0.28, 0.068, 0.16);
    geometries.push(podGeo);
    const pod = new THREE.Mesh(podGeo, glossBlackMaterial);
    pod.position.set(sign * 0.60, 0.455, 2.28);
    pod.rotation.y = sign * -0.26;
    pod.rotation.x = 0.12;
    lightsGroup.add(pod);

    // Sculpted Matrix DRL Light Blade
    const drlGeo = new THREE.BoxGeometry(0.27, 0.013, 0.032);
    geometries.push(drlGeo);
    const drl = new THREE.Mesh(drlGeo, drlEmissiveMat);
    drl.position.set(sign * 0.60, 0.468, 2.35);
    drl.rotation.y = sign * -0.26;
    lightsGroup.add(drl);

    // Vertical outer air-curtain DRL fang
    const fangGeo = new THREE.BoxGeometry(0.014, 0.09, 0.024);
    geometries.push(fangGeo);
    const fang = new THREE.Mesh(fangGeo, drlEmissiveMat);
    fang.position.set(sign * 0.72, 0.415, 2.30);
    fang.rotation.y = sign * -0.35;
    lightsGroup.add(fang);

    // Twin crystalline projector lenses inside pod
    [-0.055, 0.055].forEach((ox) => {
      const lensGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16);
      lensGeo.rotateX(Math.PI / 2);
      geometries.push(lensGeo);
      const lens = new THREE.Mesh(lensGeo, drlEmissiveMat);
      lens.position.set(sign * 0.60 + ox, 0.448, 2.345);
      lens.rotation.y = sign * -0.26;
      lightsGroup.add(lens);
    });
  });

  // Front thin horizontal nose signature light bar
  const frontBarGeo = new THREE.BoxGeometry(0.86, 0.009, 0.018);
  geometries.push(frontBarGeo);
  const frontBar = new THREE.Mesh(frontBarGeo, drlEmissiveMat);
  frontBar.position.set(0, 0.44, 2.465);
  lightsGroup.add(frontBar);

  // Full-width Rear Crystalline OLED Light Ribbon + Vertical Blade Fins
  const rearBarGeo = new THREE.BoxGeometry(1.52, 0.022, 0.032);
  geometries.push(rearBarGeo);
  const rearBar = new THREE.Mesh(rearBarGeo, taillightEmissiveMat);
  rearBar.position.set(0, 0.785, -2.425);
  lightsGroup.add(rearBar);

  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) < 2) continue; // leave clean center space for AERON badge bar
    const finGeo = new THREE.BoxGeometry(0.016, 0.045, 0.035);
    geometries.push(finGeo);
    const fin = new THREE.Mesh(finGeo, taillightEmissiveMat);
    fin.position.set(i * 0.13, 0.785, -2.42);
    lightsGroup.add(fin);
  }

  // =========================================================================
  // 8. CARBON AERO SUITE (SPLITTER, SIDE SKIRTS, DIFFUSER, ACTIVE GT WING)
  // =========================================================================
  const aeroGroup = new THREE.Group();
  aeroGroup.name = 'Carbon_Aero_Trim';
  bodyGroup.add(aeroGroup);

  // Front Carbon Splitter Blade
  const splitterShape = new THREE.Shape();
  splitterShape.moveTo(-0.88, 0);
  splitterShape.lineTo(0.88, 0);
  splitterShape.quadraticCurveTo(0.82, 0.24, 0.56, 0.30);
  splitterShape.quadraticCurveTo(0, 0.34, -0.56, 0.30);
  splitterShape.quadraticCurveTo(-0.82, 0.24, -0.88, 0);

  const splitterGeo = new THREE.ExtrudeGeometry(splitterShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  splitterGeo.rotateX(Math.PI / 2);
  geometries.push(splitterGeo);
  const frontSplitter = new THREE.Mesh(splitterGeo, carbonMaterial);
  frontSplitter.position.set(0, 0.165, 2.24);
  frontSplitter.castShadow = true;
  aeroGroup.add(frontSplitter);

  // Sport / Track Front Dive Canards (toggled by performance package)
  const canardsGroup = new THREE.Group();
  [-1, 1].forEach((sign) => {
    const canardGeo = new THREE.BoxGeometry(0.09, 0.014, 0.19);
    geometries.push(canardGeo);
    const canard = new THREE.Mesh(canardGeo, carbonMaterial);
    canard.position.set(sign * 0.83, 0.25, 2.22);
    canard.rotation.z = sign * 0.25;
    canard.rotation.y = sign * -0.25;
    canardsGroup.add(canard);
  });
  aeroGroup.add(canardsGroup);

  // Carbon Side Skirts
  [-0.935, 0.935].forEach((sx) => {
    const skirtGeo = new THREE.BoxGeometry(0.08, 0.025, 1.88);
    geometries.push(skirtGeo);
    const skirt = new THREE.Mesh(skirtGeo, carbonMaterial);
    skirt.position.set(sx, 0.145, 0.0);
    skirt.castShadow = true;
    aeroGroup.add(skirt);
  });

  // Rear Carbon Venturi Diffuser + 6 Vertical Strakes
  const diffuserBaseGeo = new THREE.BoxGeometry(1.52, 0.04, 0.34);
  geometries.push(diffuserBaseGeo);
  const diffuserBase = new THREE.Mesh(diffuserBaseGeo, carbonMaterial);
  diffuserBase.position.set(0, 0.21, -2.26);
  diffuserBase.rotation.x = 0.22;
  aeroGroup.add(diffuserBase);

  [-0.58, -0.35, -0.12, 0.12, 0.35, 0.58].forEach((fx) => {
    const strakeGeo = new THREE.BoxGeometry(0.014, 0.12, 0.28);
    geometries.push(strakeGeo);
    const strake = new THREE.Mesh(strakeGeo, carbonMaterial);
    strake.position.set(fx, 0.23, -2.30);
    strake.rotation.x = 0.18;
    aeroGroup.add(strake);
  });

  // Active Deployable Decklid Spoiler Lip (Standard & Dynamic S)
  const activeLipPivot = new THREE.Group();
  activeLipPivot.position.set(0, 0.90, -2.38);
  aeroGroup.add(activeLipPivot);

  const lipBladeGeo = new THREE.BoxGeometry(1.38, 0.018, 0.14);
  geometries.push(lipBladeGeo);
  const lipBlade = new THREE.Mesh(lipBladeGeo, carbonMaterial);
  lipBlade.position.set(0, 0.01, -0.02);
  lipBlade.castShadow = true;
  activeLipPivot.add(lipBlade);

  // Swan-Neck Carbon GT Wing (Track Carbon Edition)
  const gtWingGroup = new THREE.Group();
  gtWingGroup.position.set(0, 0.91, -2.30);
  aeroGroup.add(gtWingGroup);

  [-0.32, 0.32].forEach((px) => {
    const pylonGeo = new THREE.BoxGeometry(0.02, 0.22, 0.11);
    geometries.push(pylonGeo);
    const pylon = new THREE.Mesh(pylonGeo, glossBlackMaterial);
    pylon.position.set(px, 0.11, -0.02);
    pylon.rotation.x = -0.22;
    pylon.castShadow = true;
    gtWingGroup.add(pylon);
  });

  const wingAirfoilPivot = new THREE.Group();
  wingAirfoilPivot.position.set(0, 0.22, -0.06);
  gtWingGroup.add(wingAirfoilPivot);

  const wingSpanGeo = new THREE.BoxGeometry(1.66, 0.024, 0.24);
  geometries.push(wingSpanGeo);
  const wingSpan = new THREE.Mesh(wingSpanGeo, carbonMaterial);
  wingSpan.castShadow = true;
  wingAirfoilPivot.add(wingSpan);

  [-0.83, 0.83].forEach((ex) => {
    const endplateGeo = new THREE.BoxGeometry(0.016, 0.14, 0.30);
    geometries.push(endplateGeo);
    const endplate = new THREE.Mesh(endplateGeo, carbonMaterial);
    endplate.position.set(ex, -0.01, 0);
    endplate.castShadow = true;
    wingAirfoilPivot.add(endplate);
  });

  // =========================================================================
  // 9. WHEELS, BRAKES & INTERIOR SUB-SYSTEMS
  // =========================================================================
  const wheelSystem = createWheelSystem(textures, initialWheel, initialPerf.caliperHex);
  wheelSystem.wheelGroups.forEach((wg) => root.add(wg));

  const interiorSystem = createInteriorSystem(textures, initialInterior);
  bodyGroup.add(interiorSystem.interiorGroup);

  // Performance state tracking
  let targetRideDrop = initialPerf.rideDropMeters;
  let currentRideDrop = initialPerf.rideDropMeters;
  let currentDoorAngle = 0;
  let currentWingFactor = 0;

  function applyPerformance(perf: PerformanceOption) {
    targetRideDrop = perf.rideDropMeters;
    wheelSystem.caliperMaterial.color.set(perf.caliperHex);
    canardsGroup.visible = perf.aeroPackage === 'sport' || perf.aeroPackage === 'gt-wing';
    gtWingGroup.visible = perf.aeroPackage === 'gt-wing';
    activeLipPivot.visible = perf.aeroPackage !== 'gt-wing';
  }
  applyPerformance(initialPerf);

  return {
    root,
    bodyGroup,
    paintMaterial,
    glassMaterial,
    wheelSystem,
    interiorSystem,
    applyPaint: (paint: PaintOption) => {
      paintMaterial.color.set(paint.hex);
      paintMaterial.metalness = paint.metalness;
      paintMaterial.roughness = paint.roughness;
      paintMaterial.clearcoat = paint.clearcoat;
      paintMaterial.clearcoatRoughness = paint.clearcoatRoughness;
    },
    applyWheel: (wheel: WheelOption) => {
      wheelSystem.rebuildWheels(wheel);
    },
    applyInterior: (interior: InteriorOption) => {
      interiorSystem.applyInteriorOption(interior);
    },
    applyPerformance,
    setLights: (on: boolean, isNight: boolean) => {
      const drlIntensity = on ? (isNight ? 4.8 : 2.8) : 0.35;
      const tailIntensity = on ? (isNight ? 4.2 : 2.2) : 0.35;
      drlEmissiveMat.emissiveIntensity = drlIntensity;
      taillightEmissiveMat.emissiveIntensity = tailIntensity;
      interiorSystem.setAmbientGlow(isNight);
    },
    updateKinematics: (
      dt: number,
      doorsOpen: boolean,
      wingDeployed: boolean,
      wheelSpinDelta: number,
    ) => {
      const targetDoor = doorsOpen ? 1 : 0;
      const targetWing = wingDeployed ? 1 : 0;

      currentDoorAngle = THREE.MathUtils.damp(currentDoorAngle, targetDoor, 5.5, dt);
      currentWingFactor = THREE.MathUtils.damp(currentWingFactor, targetWing, 6.0, dt);
      currentRideDrop = THREE.MathUtils.damp(currentRideDrop, targetRideDrop, 6.0, dt);

      // Apply sprung chassis ride-height drop
      bodyGroup.position.y = -currentRideDrop;

      // Swan-wing dihedral coupe door swing
      const swingRad = currentDoorAngle * 0.88; // ~50 deg outward
      const liftRad = currentDoorAngle * 0.14; // slight upward dihedral pitch
      doorHingeL.rotation.y = -swingRad;
      doorHingeL.rotation.x = liftRad * 0.65;
      doorHingeL.rotation.z = -liftRad * 0.35;
      doorHingeR.rotation.y = swingRad;
      doorHingeR.rotation.x = liftRad * 0.65;
      doorHingeR.rotation.z = liftRad * 0.35;

      // Active lip & GT wing DRS tilt
      activeLipPivot.position.y = 0.90 + currentWingFactor * 0.065;
      activeLipPivot.rotation.x = -currentWingFactor * 0.24;
      wingAirfoilPivot.rotation.x = -currentWingFactor * 0.22;

      // Optional wheel rolling
      if (Math.abs(wheelSpinDelta) > 0.0001) {
        wheelSystem.wheelGroups.forEach((wg) => {
          // Rotate only tire/rim/rotor children, keep caliper (index 3) stationary!
          wg.children.forEach((child, idx) => {
            if (idx !== 3) {
              child.rotation.x += wheelSpinDelta;
            }
          });
        });
      }

      const animating =
        Math.abs(currentDoorAngle - targetDoor) > 0.001 ||
        Math.abs(currentWingFactor - targetWing) > 0.001 ||
        Math.abs(currentRideDrop - targetRideDrop) > 0.0005;

      return animating;
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      wheelSystem.disposeWheels();
      interiorSystem.disposeInterior();
    },
  };
}
