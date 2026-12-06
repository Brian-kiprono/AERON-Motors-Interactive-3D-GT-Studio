import * as THREE from 'three';
import { WheelOption } from '../types/configurator';
import { ProceduralTextureSet } from './textures';

export interface WheelAssemblyResult {
  wheelGroups: THREE.Group[]; // 4 wheel root groups: FL, FR, RL, RR
  caliperMaterial: THREE.MeshPhysicalMaterial;
  rebuildWheels: (wheelOpt: WheelOption) => void;
  disposeWheels: () => void;
}

const TIRE_OUTER_RADIUS = 0.355;

/**
 * Builds a realistic Michelin Pilot-style profiled tire + stepped alloy rim barrel
 * + ventilated cross-drilled brake disc + 6-piston monoblock caliper + swappable 3D spoke geometry.
 */
export function createWheelSystem(
  textures: ProceduralTextureSet,
  initialWheel: WheelOption,
  initialCaliperHex: string,
): WheelAssemblyResult {
  const caliperMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialCaliperHex),
    metalness: 0.62,
    roughness: 0.28,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const tireMaterial = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.78,
    metalness: 0.04,
    bumpMap: textures.tireTreadBump,
    bumpScale: 0.008,
  });

  const rotorMaterial = new THREE.MeshStandardMaterial({
    map: textures.brakeRotorMap,
    roughnessMap: textures.brakeRotorRoughness,
    metalness: 0.88,
    roughness: 0.28,
  });

  const rotorHatMaterial = new THREE.MeshStandardMaterial({
    color: 0x202329,
    metalness: 0.75,
    roughness: 0.42,
  });

  const rimPrimaryMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialWheel.rimColor),
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.8,
    clearcoatRoughness: 0.08,
  });

  const rimAccentMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialWheel.accentColor),
    metalness: 0.55,
    roughness: 0.32,
  });

  const carbonShroudMaterial = new THREE.MeshPhysicalMaterial({
    map: textures.carbonMap,
    bumpMap: textures.carbonBump,
    bumpScale: 0.003,
    metalness: 0.25,
    roughness: 0.32,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });

  const chromeHardwareMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8dee6,
    metalness: 0.95,
    roughness: 0.15,
  });

  // Axle positions [x, y, z, width, isLeft, isFront]
  const axleSpecs: Array<{
    name: string;
    x: number;
    y: number;
    z: number;
    width: number;
    isLeft: boolean;
    isFront: boolean;
  }> = [
    { name: 'Wheel_FL', x: 0.855, y: TIRE_OUTER_RADIUS, z: 1.47, width: 0.265, isLeft: true, isFront: true },
    { name: 'Wheel_FR', x: -0.855, y: TIRE_OUTER_RADIUS, z: 1.47, width: 0.265, isLeft: false, isFront: true },
    { name: 'Wheel_RL', x: 0.875, y: TIRE_OUTER_RADIUS, z: -1.47, width: 0.305, isLeft: true, isFront: false },
    { name: 'Wheel_RR', x: -0.875, y: TIRE_OUTER_RADIUS, z: -1.47, width: 0.305, isLeft: false, isFront: false },
  ];

  const wheelGroups: THREE.Group[] = [];
  const dynamicGeometries: THREE.BufferGeometry[] = [];

  function clearDynamicGeometries() {
    while (dynamicGeometries.length > 0) {
      dynamicGeometries.pop()?.dispose();
    }
  }

  function createTireGeometry(width: number, rimRadius: number): THREE.BufferGeometry {
    const hw = width / 2;
    const rOuter = TIRE_OUTER_RADIUS;
    const rShoulder = rOuter - 0.014;
    const rBead = rimRadius - 0.004;

    // LatheGeometry revolves around Y axis; we rotate Z by PI/2 afterwards so axle aligns with X
    const profile = [
      new THREE.Vector2(rBead, -hw * 0.88),
      new THREE.Vector2(rBead + (rOuter - rBead) * 0.42, -hw * 1.03),
      new THREE.Vector2(rShoulder, -hw * 0.96),
      new THREE.Vector2(rOuter, -hw * 0.82),
      new THREE.Vector2(rOuter, 0),
      new THREE.Vector2(rOuter, hw * 0.82),
      new THREE.Vector2(rShoulder, hw * 0.96),
      new THREE.Vector2(rBead + (rOuter - rBead) * 0.42, hw * 1.03),
      new THREE.Vector2(rBead, hw * 0.88),
    ];
    const geo = new THREE.LatheGeometry(profile, 48);
    geo.rotateZ(Math.PI / 2);
    geo.computeVertexNormals();
    dynamicGeometries.push(geo);
    return geo;
  }

  function createBarrelGeometry(width: number, rimRadius: number): THREE.BufferGeometry {
    const hw = width * 0.46;
    const lip = rimRadius;
    const inner = rimRadius - 0.022;
    const profile = [
      new THREE.Vector2(inner, -hw),
      new THREE.Vector2(lip, -hw),
      new THREE.Vector2(lip, -hw + 0.016),
      new THREE.Vector2(inner, -hw + 0.022),
      new THREE.Vector2(inner - 0.01, 0),
      new THREE.Vector2(inner, hw - 0.026),
      new THREE.Vector2(lip, hw - 0.015),
      new THREE.Vector2(lip, hw),
      new THREE.Vector2(inner, hw),
    ];
    const geo = new THREE.LatheGeometry(profile, 44);
    geo.rotateZ(Math.PI / 2);
    geo.computeVertexNormals();
    dynamicGeometries.push(geo);
    return geo;
  }

  function createBrakeCaliperMesh(isFront: boolean, isLeft: boolean): THREE.Group {
    const group = new THREE.Group();
    const shape = new THREE.Shape();
    const span = isFront ? 0.13 : 0.11;
    shape.moveTo(-0.045, -span);
    shape.quadraticCurveTo(0.055, -span * 0.92, 0.062, 0);
    shape.quadraticCurveTo(0.055, span * 0.92, -0.045, span);
    shape.quadraticCurveTo(-0.075, 0, -0.045, -span);

    const calGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.062,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.007,
      bevelSegments: 2,
    });
    calGeo.center();
    const calMesh = new THREE.Mesh(calGeo, caliperMaterial);
    calMesh.rotation.y = Math.PI / 2;
    const sign = isLeft ? 1 : -1;
    // Position caliper toward center of wheelbase (rear of front rotor, front of rear rotor)
    const angleZ = isFront ? -0.45 : 0.45;
    const radius = isFront ? 0.185 : 0.172;
    calMesh.position.set(sign * 0.032, Math.sin(angleZ) * radius + 0.05, -Math.cos(angleZ) * radius * (isFront ? 1 : -1));
    calMesh.rotation.x = isFront ? -0.4 : 0.4;
    calMesh.castShadow = true;
    group.add(calMesh);
    dynamicGeometries.push(calGeo);
    return group;
  }

  function createSpokesForStyle(
    style: WheelOption['spokeStyle'],
    rimRadius: number,
    width: number,
    isLeft: boolean,
  ): THREE.Group {
    const spokesGroup = new THREE.Group();
    const faceX = (isLeft ? 1 : -1) * (width * 0.41);
    const hubDepth = isLeft ? -1 : 1;

    // Central hub bell
    const hubGeo = new THREE.CylinderGeometry(0.056, 0.062, 0.042, 24);
    hubGeo.rotateZ(Math.PI / 2);
    const hubMesh = new THREE.Mesh(hubGeo, rimAccentMaterial);
    hubMesh.position.set(faceX + hubDepth * 0.015, 0, 0);
    spokesGroup.add(hubMesh);
    dynamicGeometries.push(hubGeo);

    // Center cap / center lock nut
    const capGeo = new THREE.CylinderGeometry(0.03, 0.034, 0.018, 20);
    capGeo.rotateZ(Math.PI / 2);
    const capMesh = new THREE.Mesh(
      capGeo,
      style === 'carbon-blade' ? rimAccentMaterial : chromeHardwareMaterial,
    );
    capMesh.position.set(faceX + hubDepth * -0.004, 0, 0);
    spokesGroup.add(capMesh);
    dynamicGeometries.push(capGeo);

    if (style === 'turbine') {
      // 10 directional sculpted aero turbine blades
      const bladeCount = 10;
      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(0.048, -0.012);
      bladeShape.quadraticCurveTo(rimRadius * 0.55, -0.026, rimRadius - 0.014, -0.01);
      bladeShape.lineTo(rimRadius - 0.014, 0.018);
      bladeShape.quadraticCurveTo(rimRadius * 0.52, 0.002, 0.048, 0.013);
      bladeShape.closePath();

      const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.003,
        bevelSize: 0.0025,
        bevelSegments: 2,
      });
      dynamicGeometries.push(bladeGeo);

      // Outer machined turbine ring accent
      const ringGeo = new THREE.TorusGeometry(rimRadius - 0.026, 0.007, 10, 40);
      ringGeo.rotateY(Math.PI / 2);
      const ringMesh = new THREE.Mesh(ringGeo, rimPrimaryMaterial);
      ringMesh.position.set(faceX + hubDepth * 0.004, 0, 0);
      spokesGroup.add(ringMesh);
      dynamicGeometries.push(ringGeo);

      for (let i = 0; i < bladeCount; i++) {
        const angle = (i / bladeCount) * Math.PI * 2;
        const pivot = new THREE.Group();
        pivot.rotation.x = angle;

        const blade = new THREE.Mesh(bladeGeo, i % 2 === 0 ? rimPrimaryMaterial : rimAccentMaterial);
        blade.rotation.y = Math.PI / 2;
        blade.rotation.x = 0.22 * (isLeft ? 1 : -1); // directional aero twist
        blade.position.set(faceX + hubDepth * 0.008, 0, 0);
        blade.castShadow = true;
        pivot.add(blade);
        spokesGroup.add(pivot);
      }
    } else if (style === 'split5') {
      // 5 sculpted forged Y-split spokes exposing brake assembly
      const spokeCount = 5;
      const branchShape = new THREE.Shape();
      branchShape.moveTo(0.048, -0.016);
      branchShape.lineTo(rimRadius * 0.45, -0.013);
      branchShape.lineTo(rimRadius - 0.014, -0.048);
      branchShape.lineTo(rimRadius - 0.014, -0.028);
      branchShape.lineTo(rimRadius * 0.46, 0.0);
      branchShape.lineTo(rimRadius - 0.014, 0.028);
      branchShape.lineTo(rimRadius - 0.014, 0.048);
      branchShape.lineTo(rimRadius * 0.45, 0.013);
      branchShape.lineTo(0.048, 0.016);
      branchShape.closePath();

      const yGeo = new THREE.ExtrudeGeometry(branchShape, {
        depth: 0.018,
        bevelEnabled: true,
        bevelThickness: 0.0035,
        bevelSize: 0.0025,
        bevelSegments: 2,
      });
      dynamicGeometries.push(yGeo);

      for (let i = 0; i < spokeCount; i++) {
        const angle = (i / spokeCount) * Math.PI * 2;
        const pivot = new THREE.Group();
        pivot.rotation.x = angle;

        const ySpoke = new THREE.Mesh(yGeo, rimPrimaryMaterial);
        ySpoke.rotation.y = Math.PI / 2;
        ySpoke.position.set(faceX + hubDepth * 0.012, 0, 0);
        ySpoke.castShadow = true;
        pivot.add(ySpoke);
        spokesGroup.add(pivot);
      }

      // 5 recessed lug bolts
      const lugGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.018, 8);
      lugGeo.rotateZ(Math.PI / 2);
      dynamicGeometries.push(lugGeo);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + Math.PI / 5;
        const lug = new THREE.Mesh(lugGeo, chromeHardwareMaterial);
        lug.position.set(faceX + hubDepth * 0.006, Math.sin(a) * 0.042, Math.cos(a) * 0.042);
        spokesGroup.add(lug);
      }
    } else {
      // Carbon-Blade Track 21": 7 forged matte spokes + overlapping twill carbon aero shrouds
      const spokeCount = 7;
      const spokeShape = new THREE.Shape();
      spokeShape.moveTo(0.048, -0.015);
      spokeShape.lineTo(rimRadius - 0.012, -0.01);
      spokeShape.lineTo(rimRadius - 0.012, 0.01);
      spokeShape.lineTo(0.048, 0.015);
      spokeShape.closePath();

      const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
        depth: 0.02,
        bevelEnabled: true,
        bevelThickness: 0.003,
        bevelSize: 0.002,
        bevelSegments: 2,
      });
      dynamicGeometries.push(spokeGeo);

      const shroudShape = new THREE.Shape();
      shroudShape.moveTo(rimRadius * 0.36, 0.01);
      shroudShape.lineTo(rimRadius - 0.018, 0.012);
      shroudShape.quadraticCurveTo(rimRadius - 0.016, 0.068, rimRadius * 0.65, 0.066);
      shroudShape.lineTo(rimRadius * 0.36, 0.032);
      shroudShape.closePath();

      const shroudGeo = new THREE.ExtrudeGeometry(shroudShape, {
        depth: 0.007,
        bevelEnabled: true,
        bevelThickness: 0.0015,
        bevelSize: 0.0015,
        bevelSegments: 1,
      });
      dynamicGeometries.push(shroudGeo);

      for (let i = 0; i < spokeCount; i++) {
        const angle = (i / spokeCount) * Math.PI * 2;
        const pivot = new THREE.Group();
        pivot.rotation.x = angle;

        const spoke = new THREE.Mesh(spokeGeo, rimPrimaryMaterial);
        spoke.rotation.y = Math.PI / 2;
        spoke.position.set(faceX + hubDepth * 0.014, 0, 0);
        spoke.castShadow = true;
        pivot.add(spoke);

        const shroud = new THREE.Mesh(shroudGeo, carbonShroudMaterial);
        shroud.rotation.y = Math.PI / 2;
        shroud.position.set(faceX + hubDepth * 0.005, 0, 0);
        pivot.add(shroud);

        spokesGroup.add(pivot);
      }
    }

    return spokesGroup;
  }

  function buildAllWheels(wheelOpt: WheelOption) {
    clearDynamicGeometries();

    rimPrimaryMaterial.color.set(wheelOpt.rimColor);
    rimAccentMaterial.color.set(wheelOpt.accentColor);

    const rimRadius = wheelOpt.sizeInches === 21 ? 0.282 : 0.265;

    if (wheelGroups.length === 0) {
      axleSpecs.forEach((spec) => {
        const root = new THREE.Group();
        root.name = spec.name;
        root.position.set(spec.x, spec.y, spec.z);
        wheelGroups.push(root);
      });
    }

    axleSpecs.forEach((spec, idx) => {
      const root = wheelGroups[idx];
      while (root.children.length > 0) {
        root.remove(root.children[0]);
      }

      const sign = spec.isLeft ? 1 : -1;

      // 1. Tire
      const tireMesh = new THREE.Mesh(createTireGeometry(spec.width, rimRadius), tireMaterial);
      tireMesh.castShadow = true;
      tireMesh.receiveShadow = true;
      root.add(tireMesh);

      // 2. Alloy Barrel
      const barrelMesh = new THREE.Mesh(createBarrelGeometry(spec.width, rimRadius), rimAccentMaterial);
      barrelMesh.castShadow = true;
      root.add(barrelMesh);

      // 3. Cross-Drilled Brake Disc Rotor
      const rotorRadius = spec.isFront ? 0.205 : 0.19;
      const rotorGeo = new THREE.CylinderGeometry(rotorRadius, rotorRadius, 0.024, 36);
      rotorGeo.rotateZ(Math.PI / 2);
      dynamicGeometries.push(rotorGeo);
      const rotorMesh = new THREE.Mesh(rotorGeo, rotorMaterial);
      rotorMesh.position.set(sign * (spec.width * 0.18), 0, 0);
      root.add(rotorMesh);

      const hatGeo = new THREE.CylinderGeometry(0.088, 0.095, 0.036, 24);
      hatGeo.rotateZ(Math.PI / 2);
      dynamicGeometries.push(hatGeo);
      const hatMesh = new THREE.Mesh(hatGeo, rotorHatMaterial);
      hatMesh.position.set(sign * (spec.width * 0.22), 0, 0);
      root.add(hatMesh);

      // 4. Fixed Multi-Piston Brake Caliper
      const caliperGroup = createBrakeCaliperMesh(spec.isFront, spec.isLeft);
      root.add(caliperGroup);

      // 5. Swappable Spokes
      const spokesGroup = createSpokesForStyle(wheelOpt.spokeStyle, rimRadius, spec.width, spec.isLeft);
      root.add(spokesGroup);
    });
  }

  buildAllWheels(initialWheel);

  return {
    wheelGroups,
    caliperMaterial,
    rebuildWheels: (wheelOpt: WheelOption) => {
      buildAllWheels(wheelOpt);
    },
    disposeWheels: () => {
      clearDynamicGeometries();
      caliperMaterial.dispose();
      tireMaterial.dispose();
      rotorMaterial.dispose();
      rotorHatMaterial.dispose();
      rimPrimaryMaterial.dispose();
      rimAccentMaterial.dispose();
      carbonShroudMaterial.dispose();
      chromeHardwareMaterial.dispose();
    },
  };
}
