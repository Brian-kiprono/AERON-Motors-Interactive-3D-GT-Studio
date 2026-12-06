import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { CAMERA_VIEWS, getSelectedOptions } from '../data/vehicles';
import { buildAeronGT, AeronGTVehicle } from '../three/buildAeronGT';
import { createProceduralTextures } from '../three/textures';
import {
  CameraViewId,
  EnvironmentId,
  VehicleConfiguration,
  VehicleInteractiveState,
} from '../types/configurator';

interface AeronViewport3DProps {
  config: VehicleConfiguration;
  interactive: VehicleInteractiveState;
  cameraView: CameraViewId;
  cameraTrigger: number;
  onUserOrbitStart?: () => void;
  className?: string;
}

// Pre-allocated math helpers (Zero GC in render loop)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const AeronViewport3D: React.FC<AeronViewport3DProps> = ({
  config,
  interactive,
  cameraView,
  cameraTrigger,
  onUserOrbitStart,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Refs synced from React props without re-mounting WebGL
  const configRef = useRef(config);
  const interactiveRef = useRef(interactive);
  const onOrbitStartRef = useRef(onUserOrbitStart);
  onOrbitStartRef.current = onUserOrbitStart;

  const sceneApiRef = useRef<{
    applyConfig: (cfg: VehicleConfiguration) => void;
    applyInteractive: (state: VehicleInteractiveState) => void;
    goToCameraView: (viewId: CameraViewId) => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 600);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Scene & Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#101318');
    scene.fog = new THREE.FogExp2('#101318', 0.032);

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 800) / (container.clientHeight || 600),
      0.1,
      100,
    );
    const initialCam = CAMERA_VIEWS[0];
    camera.position.set(...initialCam.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.minDistance = 2.0;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.035;
    controls.enablePan = false;
    controls.autoRotate = !isSoftwareGl && interactiveRef.current.autoRotate;
    controls.autoRotateSpeed = 0.65;
    controls.update();

    // Studio IBL Environment Map via PMREMGenerator + RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdbe8ff, 0x1d2128, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.6);
    keyLight.position.set(5.5, 7.5, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    const d = 4.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb6d3ff, 1.35);
    rimLight.position.set(-5.0, 3.8, -5.5);
    scene.add(rimLight);

    let overheadRectLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      overheadRectLight = new THREE.RectAreaLight(0xffffff, 3.4, 5.2, 2.2);
      overheadRectLight.position.set(0, 3.6, 0.2);
      overheadRectLight.lookAt(0, 0.5, 0);
      scene.add(overheadRectLight);
    }

    // Procedural Textures
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());

    // Studio Ground Floor & Architectural Turntable Plinth
    const floorGeo = new THREE.CircleGeometry(28, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e25,
      map: textures.floorGridMap,
      roughness: 0.42,
      metalness: 0.12,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.02;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const plinthGeo = new THREE.CylinderGeometry(3.25, 3.35, 0.02, 72);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x16191f,
      roughness: 0.34,
      metalness: 0.22,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = -0.01;
    plinthMesh.receiveShadow = true;
    scene.add(plinthMesh);

    const plinthRingGeo = new THREE.RingGeometry(3.22, 3.255, 72);
    plinthRingGeo.rotateX(-Math.PI / 2);
    const plinthRingMat = new THREE.MeshStandardMaterial({
      color: 0x4b5563,
      emissive: 0x1e293b,
      emissiveIntensity: 0.5,
      roughness: 0.3,
    });
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.position.y = 0.001;
    scene.add(plinthRing);

    // Overhead Architectural Studio Light Strips (Visible in glass/paint reflections)
    const ceilingRig = new THREE.Group();
    const stripGeo = new THREE.BoxGeometry(0.14, 0.03, 4.6);
    const stripMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf4f7fb,
      emissiveIntensity: 2.2,
    });
    [-0.95, 0, 0.95].forEach((sx) => {
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.position.set(sx, 3.65, 0);
      ceilingRig.add(strip);
    });
    scene.add(ceilingRig);

    // Contact Shadow Grounding Plane directly beneath AERON GT
    const contactGeo = new THREE.PlaneGeometry(3.1, 5.7);
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(contactGeo, contactMat);
    contactShadow.position.y = 0.003;
    scene.add(contactShadow);

    // Night Headlight Floor Projection Glow
    const beamGlowGeo = new THREE.PlaneGeometry(2.6, 3.8);
    beamGlowGeo.rotateX(-Math.PI / 2);
    const beamGlowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      color: 0xdbeafe,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beamGlow = new THREE.Mesh(beamGlowGeo, beamGlowMat);
    beamGlow.position.set(0, 0.004, 4.1);
    scene.add(beamGlow);

    // Build Flagship AERON GT 3D Vehicle
    const initialOpts = getSelectedOptions(configRef.current);
    const vehicle: AeronGTVehicle = buildAeronGT(
      textures,
      initialOpts.paint,
      initialOpts.wheel,
      initialOpts.interior,
      initialOpts.performance,
      isSoftwareGl,
    );
    scene.add(vehicle.root);

    // Pre-compile shaders on real GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // State & Environment Management
    let activeEnv: EnvironmentId = configRef.current.environmentId;
    let prevPaintId = configRef.current.paintId;
    let prevWheelId = configRef.current.wheelId;
    let prevInteriorId = configRef.current.interiorId;
    let prevPerfId = configRef.current.performanceId;

    function applyEnvironment(envId: EnvironmentId) {
      activeEnv = envId;
      const isNight = envId === 'night';
      const isDay = envId === 'daylight';

      if (isDay) {
        scene.background = new THREE.Color('#ced6df');
        scene.fog = new THREE.FogExp2('#ced6df', 0.022);
        hemiLight.color.set('#f0f7ff');
        hemiLight.groundColor.set('#646d78');
        hemiLight.intensity = 1.45;
        keyLight.color.set('#fff5e4');
        keyLight.intensity = 3.1;
        keyLight.position.set(6.5, 9.0, 5.5);
        rimLight.color.set('#b7d2f2');
        rimLight.intensity = 0.9;
        if (overheadRectLight) overheadRectLight.intensity = 1.2;
        ceilingRig.visible = false;
        floorMat.color.set('#8f98a3');
        floorMat.roughness = 0.65;
        plinthMat.color.set('#555d68');
        plinthRingMat.emissiveIntensity = 0.1;
        contactMat.opacity = 0.72;
        renderer.toneMappingExposure = 1.06;
      } else if (isNight) {
        scene.background = new THREE.Color('#06080c');
        scene.fog = new THREE.FogExp2('#06080c', 0.042);
        hemiLight.color.set('#46638f');
        hemiLight.groundColor.set('#0a0c10');
        hemiLight.intensity = 0.52;
        keyLight.color.set('#a8c7ff');
        keyLight.intensity = 1.45;
        keyLight.position.set(-4.5, 6.2, 4.5);
        rimLight.color.set('#ffb469');
        rimLight.intensity = 1.65;
        if (overheadRectLight) overheadRectLight.intensity = 1.6;
        ceilingRig.visible = true;
        stripMat.emissiveIntensity = 0.75;
        floorMat.color.set('#0b0e14');
        floorMat.roughness = 0.18;
        plinthMat.color.set('#0c0f14');
        plinthRingMat.emissive.set('#f59e0b');
        plinthRingMat.emissiveIntensity = 0.85;
        contactMat.opacity = 0.92;
        renderer.toneMappingExposure = 1.22;
      } else {
        // Studio
        scene.background = new THREE.Color('#101318');
        scene.fog = new THREE.FogExp2('#101318', 0.032);
        hemiLight.color.set('#dbe8ff');
        hemiLight.groundColor.set('#1d2128');
        hemiLight.intensity = 0.9;
        keyLight.color.set('#fff5e8');
        keyLight.intensity = 2.6;
        keyLight.position.set(5.5, 7.5, 4.5);
        rimLight.color.set('#b6d3ff');
        rimLight.intensity = 1.35;
        if (overheadRectLight) overheadRectLight.intensity = 3.4;
        ceilingRig.visible = true;
        stripMat.emissiveIntensity = 2.2;
        floorMat.color.set('#1a1e25');
        floorMat.roughness = 0.42;
        plinthMat.color.set('#16191f');
        plinthRingMat.emissive.set('#1e293b');
        plinthRingMat.emissiveIntensity = 0.5;
        contactMat.opacity = 0.85;
        renderer.toneMappingExposure = 1.12;
      }

      const lightsOn = interactiveRef.current.headlightsOn;
      vehicle.setLights(lightsOn, isNight);
      beamGlowMat.opacity = isNight && lightsOn ? 0.22 : 0;
    }

    applyEnvironment(configRef.current.environmentId);

    // Camera transition state
    let cameraAnimating = false;
    _camGoalPos.set(...initialCam.position);
    _camGoalTarget.set(...initialCam.target);

    // Render-on-demand scheduler with Software WebGL pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min((now - lastTime) / 1000, 0.08);
        lastTime = now;

        let needsMoreFrames = false;

        // Smooth camera preset transition
        if (cameraAnimating) {
          if (isSoftwareGl) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            cameraAnimating = false;
          } else {
            const dampAlpha = 1 - Math.exp(-5.5 * dt);
            camera.position.lerp(_camGoalPos, dampAlpha);
            controls.target.lerp(_camGoalTarget, dampAlpha);
            if (
              camera.position.distanceTo(_camGoalPos) < 0.015 &&
              controls.target.distanceTo(_camGoalTarget) < 0.015
            ) {
              camera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              cameraAnimating = false;
            } else {
              needsMoreFrames = true;
            }
          }
        }

        // OrbitControls damping / autoRotate
        const controlsMoved = controls.update();
        if (!isSoftwareGl && (controls.autoRotate || controlsMoved)) {
          needsMoreFrames = true;
        }

        // Vehicle kinematics (doors, wing, ride drop)
        const state = interactiveRef.current;
        const kinematicsStep = isSoftwareGl ? 0.5 : Math.max(dt, 0.016);
        const kinematicsBusy = vehicle.updateKinematics(
          kinematicsStep,
          state.doorsOpen,
          state.wingDeployed,
          0,
        );
        if (kinematicsBusy) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    // Cancel camera preset when user manually interacts with OrbitControls
    const onControlStart = () => {
      cameraAnimating = false;
      onOrbitStartRef.current?.();
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // ResizeObserver for crisp responsive viewport
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    // Expose imperative bridge for prop changes
    sceneApiRef.current = {
      applyConfig: (cfg: VehicleConfiguration) => {
        const opts = getSelectedOptions(cfg);
        if (cfg.paintId !== prevPaintId) {
          prevPaintId = cfg.paintId;
          vehicle.applyPaint(opts.paint);
        }
        if (cfg.wheelId !== prevWheelId) {
          prevWheelId = cfg.wheelId;
          vehicle.applyWheel(opts.wheel);
        }
        if (cfg.interiorId !== prevInteriorId) {
          prevInteriorId = cfg.interiorId;
          vehicle.applyInterior(opts.interior);
        }
        if (cfg.performanceId !== prevPerfId) {
          prevPerfId = cfg.performanceId;
          vehicle.applyPerformance(opts.performance);
        }
        if (cfg.environmentId !== activeEnv) {
          applyEnvironment(cfg.environmentId);
        }
        requestRender();
      },
      applyInteractive: (state: VehicleInteractiveState) => {
        controls.autoRotate = !isSoftwareGl && state.autoRotate;
        const isNight = activeEnv === 'night';
        vehicle.setLights(state.headlightsOn, isNight);
        beamGlowMat.opacity = isNight && state.headlightsOn ? 0.22 : 0;
        requestRender();
      },
      goToCameraView: (viewId: CameraViewId) => {
        const preset = CAMERA_VIEWS.find((v) => v.id === viewId) ?? CAMERA_VIEWS[0];
        _camGoalPos.set(...preset.position);
        _camGoalTarget.set(...preset.target);
        cameraAnimating = true;
        requestRender();
      },
      requestRender,
    };

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      vehicle.dispose();
      textures.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      plinthRingGeo.dispose();
      plinthRingMat.dispose();
      stripGeo.dispose();
      stripMat.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      beamGlowGeo.dispose();
      beamGlowMat.dispose();
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneApiRef.current = null;
    };
  }, []);

  // Sync configuration props to Three.js scene
  useEffect(() => {
    configRef.current = config;
    sceneApiRef.current?.applyConfig(config);
  }, [config]);

  // Sync interactive controls to Three.js scene
  useEffect(() => {
    interactiveRef.current = interactive;
    sceneApiRef.current?.applyInteractive(interactive);
  }, [interactive]);

  // Sync camera preset changes
  useEffect(() => {
    sceneApiRef.current?.goToCameraView(cameraView);
  }, [cameraView, cameraTrigger]);

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#101318] ${className}`}>
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0D10]/95 text-center p-6 z-20">
          <p className="text-base font-medium text-white">3D Viewport Paused</p>
          <p className="mt-1 text-sm text-zinc-400">
            WebGL context was interrupted. Refresh or restore graphics acceleration to resume 3D inspection.
          </p>
        </div>
      )}
    </div>
  );
};
