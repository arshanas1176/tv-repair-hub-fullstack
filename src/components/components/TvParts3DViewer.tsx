import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PhosphorIcon } from './PhosphorIcon';
import {
  BuiltTvAssembly,
  MaterialInspectSpec,
  TV_PART_SPECS,
  TvPartId,
  buildTvBreakdownAssembly,
} from './tvPartsScene';

interface TvParts3DViewerProps {
  onBookPart?: (serviceTitle: string) => void;
}

type CameraPresetKey = 'assembled' | 'exploded' | 'power' | 'backlight';
type LightingPresetKey = 'studio' | 'dark_led' | 'pcb_inspect';
type ShadowLevel = 0 | 0.45 | 1;
type DockTab = 'assembly' | 'lighting';

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { label: string; explode: number; pos: [number, number, number]; target: [number, number, number] }
> = {
  assembled: {
    label: 'Front Assembled',
    explode: 0.0,
    pos: [2.6, 2.35, 6.2],
    target: [0, 1.9, 0],
  },
  exploded: {
    label: 'Full 3D Exploded',
    explode: 0.92,
    pos: [5.4, 2.8, 5.8],
    target: [0, 1.9, 0.1],
  },
  power: {
    label: 'SMPS & Motherboard',
    explode: 0.85,
    pos: [3.2, 2.1, -4.6],
    target: [0, 1.9, -0.8],
  },
  backlight: {
    label: 'LED Backlight Strips',
    explode: 0.88,
    pos: [-4.2, 2.25, 4.4],
    target: [0, 1.9, 0.5],
  },
};

const LIGHTING_PRESETS: Record<
  LightingPresetKey,
  {
    label: string;
    bgHex: string;
    keyColor: string;
    keyIntensity: number;
    hemiIntensity: number;
    rimIntensity: number;
    exposure: number;
    ledEmissive: number;
    azimuthDeg: number;
  }
> = {
  studio: {
    label: 'Studio Bench',
    bgHex: '#f6f9ff',
    keyColor: '#fff7ed',
    keyIntensity: 1.85,
    hemiIntensity: 0.95,
    rimIntensity: 0.8,
    exposure: 1.08,
    ledEmissive: 1.4,
    azimuthDeg: 40,
  },
  dark_led: {
    label: 'Dark LED Test',
    bgHex: '#0a1120',
    keyColor: '#e2e8f0',
    keyIntensity: 0.72,
    hemiIntensity: 0.28,
    rimIntensity: 0.65,
    exposure: 1.15,
    ledEmissive: 2.8,
    azimuthDeg: 34,
  },
  pcb_inspect: {
    label: 'PCB Macro Light',
    bgHex: '#eef4ff',
    keyColor: '#ffffff',
    keyIntensity: 2.45,
    hemiIntensity: 0.62,
    rimIntensity: 1.25,
    exposure: 1.12,
    ledEmissive: 1.1,
    azimuthDeg: 146,
  },
};

const SHADOW_LEVEL_OPTIONS: { value: ShadowLevel; label: string }[] = [
  { value: 0, label: 'Off' },
  { value: 0.45, label: 'Soft 45%' },
  { value: 1, label: 'Crisp 100%' },
];

// Module-level reusable math helpers (zero GC inside frame loop)
const _projVec = new THREE.Vector3();
const _offsetVec = new THREE.Vector3();
const _spherical = new THREE.Spherical();

export const TvParts3DViewer: React.FC<TvParts3DViewerProps> = ({ onBookPart }) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [selectedPart, setSelectedPart] = useState<TvPartId>('smps');
  const [selectedMaterialSpec, setSelectedMaterialSpec] = useState<MaterialInspectSpec | null>(null);
  const [hoveredTooltip, setHoveredTooltip] = useState<{
    spec: MaterialInspectSpec;
    x: number;
    y: number;
  } | null>(null);
  const [explodeRatio, setExplodeRatio] = useState<number>(0.78);
  const [yawDeg, setYawDeg] = useState<number>(43);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [softwareGlMode, setSoftwareGlMode] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('exploded');
  const [controlsCollapsed, setControlsCollapsed] = useState<boolean>(false);
  const [dockTab, setDockTab] = useState<DockTab>('assembly');

  // Interactive lighting & LED / Motherboard shadow controls
  const [lightingPreset, setLightingPreset] = useState<LightingPresetKey>('studio');
  const [keyIntensity, setKeyIntensity] = useState<number>(1.85);
  const [lightAzimuthDeg, setLightAzimuthDeg] = useState<number>(40);
  const [ledBrightness, setLedBrightness] = useState<number>(1.4);
  const [shadowIntensity, setShadowIntensity] = useState<ShadowLevel>(1);
  const [ledShadowsEnabled, setLedShadowsEnabled] = useState<boolean>(true);
  const [moboShadowsEnabled, setMoboShadowsEnabled] = useState<boolean>(true);

  // Refs bridging React controls into stable single-init Three.js loop
  const targetExplodeRef = useRef<number>(0.78);
  const selectedPartRef = useRef<TvPartId>('smps');
  const hoveredPartRef = useRef<TvPartId | null>(null);
  const autoRotateRef = useRef<boolean>(false);
  const camGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(5.4, 2.8, 5.8),
    target: new THREE.Vector3(0, 1.9, 0.1),
  });

  const rigRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    keyLight: THREE.DirectionalLight;
    hemiFill: THREE.HemisphereLight;
    rimLight: THREE.DirectionalLight;
    gridHelper: THREE.GridHelper;
    tvAssembly: BuiltTvAssembly;
    isSoftwareGl: boolean;
  } | null>(null);

  const rotateByDeltaRef = useRef<(deltaDeg: number) => void>(() => {});
  const setYawExactRef = useRef<(deg: number) => void>(() => {});
  const triggerRenderRef = useRef<() => void>(() => {});

  const syncLightingAndShadows = (
    presetKey: LightingPresetKey,
    keyInt: number,
    azimuthDeg: number,
    ledGlow: number,
    shadowLvl: ShadowLevel,
    ledShadowOn: boolean,
    moboShadowOn: boolean
  ) => {
    const rig = rigRef.current;
    if (!rig) return;
    const preset = LIGHTING_PRESETS[presetKey];

    rig.scene.background = new THREE.Color(preset.bgHex);
    if (rig.scene.fog instanceof THREE.Fog) {
      rig.scene.fog.color.set(preset.bgHex);
    }

    const gridMat = rig.gridHelper.material as THREE.LineBasicMaterial;
    gridMat.transparent = true;
    gridMat.opacity = presetKey === 'dark_led' ? 0.22 : 0.85;

    rig.keyLight.color.set(preset.keyColor);
    rig.keyLight.intensity = keyInt;
    const azRad = THREE.MathUtils.degToRad(azimuthDeg);
    rig.keyLight.position.set(Math.sin(azRad) * 8.5, 8.8, Math.cos(azRad) * 8.5);

    rig.hemiFill.intensity = preset.hemiIntensity;
    rig.rimLight.intensity = preset.rimIntensity;
    rig.renderer.toneMappingExposure = preset.exposure;
    rig.tvAssembly.ledDiodeMat.emissiveIntensity = ledGlow;

    rig.keyLight.castShadow = !rig.isSoftwareGl && shadowLvl > 0;
    rig.keyLight.shadow.intensity = shadowLvl;
    rig.tvAssembly.contactShadowMat.opacity = shadowLvl * 0.75;

    const ledActive = shadowLvl > 0 && ledShadowOn;
    rig.tvAssembly.ledShadowTargets.forEach((obj) => {
      obj.castShadow = ledActive;
      obj.receiveShadow = ledActive;
    });

    const moboActive = shadowLvl > 0 && moboShadowOn;
    rig.tvAssembly.moboShadowTargets.forEach((obj) => {
      obj.castShadow = moboActive;
      obj.receiveShadow = moboActive;
    });

    triggerRenderRef.current();
  };

  useEffect(() => {
    targetExplodeRef.current = explodeRatio;
    triggerRenderRef.current();
  }, [explodeRatio]);

  useEffect(() => {
    selectedPartRef.current = selectedPart;
    triggerRenderRef.current();
  }, [selectedPart]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    triggerRenderRef.current();
  }, [autoRotate]);

  useEffect(() => {
    syncLightingAndShadows(
      lightingPreset,
      keyIntensity,
      lightAzimuthDeg,
      ledBrightness,
      shadowIntensity,
      ledShadowsEnabled,
      moboShadowsEnabled
    );
  }, [
    lightingPreset,
    keyIntensity,
    lightAzimuthDeg,
    ledBrightness,
    shadowIntensity,
    ledShadowsEnabled,
    moboShadowsEnabled,
  ]);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();
    setSoftwareGlMode(isSoftwareGl);

    const width = mountEl.clientWidth || 960;
    const height = mountEl.clientHeight || 560;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f6f9ff');
    scene.fog = new THREE.Fog('#f6f9ff', 14, 34);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(5.4, 2.8, 5.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.9, 0.1);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.4;

    // Warm/cool studio rig (max 1 shadow caster)
    const keyLight = new THREE.DirectionalLight('#fff7ed', 1.85);
    keyLight.position.set(6, 9, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiFill = new THREE.HemisphereLight('#dce9ff', '#514b3d', 0.95);
    scene.add(hemiFill);

    const rimLight = new THREE.DirectionalLight('#93c5fd', 0.8);
    rimLight.position.set(-6, 4, -6);
    scene.add(rimLight);

    const gridHelper = new THREE.GridHelper(18, 24, '#cbd5e1', '#e2e8f0');
    (gridHelper.material as THREE.Material).polygonOffset = true;
    (gridHelper.material as THREE.Material).polygonOffsetFactor = -1;
    (gridHelper.material as THREE.Material).polygonOffsetUnits = -1;
    scene.add(gridHelper);

    const tvAssembly: BuiltTvAssembly = buildTvBreakdownAssembly(
      renderer.capabilities.getMaxAnisotropy(),
      isSoftwareGl
    );
    scene.add(tvAssembly.root);

    rigRef.current = {
      renderer,
      scene,
      keyLight,
      hemiFill,
      rimLight,
      gridHelper,
      tvAssembly,
      isSoftwareGl,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();

    let currentExplode = targetExplodeRef.current;
    let lastClockMs = performance.now();
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const syncYawReadout = () => {
      _offsetVec.copy(camera.position).sub(controls.target);
      _spherical.setFromVector3(_offsetVec);
      setYawDeg(Math.round(THREE.MathUtils.radToDeg(_spherical.theta)));
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const nowMs = performance.now();
        const delta = Math.min((nowMs - lastClockMs) / 1000, 0.1);
        lastClockMs = nowMs;

        let needsAnotherFrame = false;

        // Smoothly damp exploded view separation along Z
        const targetExp = targetExplodeRef.current;
        if (Math.abs(currentExplode - targetExp) > 0.001) {
          currentExplode = THREE.MathUtils.damp(currentExplode, targetExp, 7.5, delta);
          needsAnotherFrame = true;
        } else {
          currentExplode = targetExp;
        }

        TV_PART_SPECS.forEach((spec) => {
          const grp = tvAssembly.groups[spec.id];
          grp.position.z = THREE.MathUtils.lerp(spec.baseZ, spec.explodeZ, currentExplode);

          const isSel = selectedPartRef.current === spec.id;
          const isHov = hoveredPartRef.current === spec.id;
          tvAssembly.materialsByPart[spec.id].forEach((mat) => {
            if (tvAssembly.ledEmissives.includes(mat)) return;
            if (isSel) {
              mat.emissive.setHex(0x166aea);
              mat.emissiveIntensity = 0.24;
            } else if (isHov) {
              mat.emissive.setHex(0x60a5fa);
              mat.emissiveIntensity = 0.16;
            } else {
              mat.emissive.setHex(0x000000);
              mat.emissiveIntensity = 0;
            }
          });
        });

        // Smooth camera preset / interactive rotation transition
        if (camGoalRef.current.active) {
          const alpha = 1 - Math.exp(-7.0 * delta);
          camera.position.lerp(camGoalRef.current.pos, alpha);
          controls.target.lerp(camGoalRef.current.target, alpha);
          if (
            camera.position.distanceTo(camGoalRef.current.pos) < 0.03 &&
            controls.target.distanceTo(camGoalRef.current.target) < 0.03
          ) {
            camera.position.copy(camGoalRef.current.pos);
            controls.target.copy(camGoalRef.current.target);
            camGoalRef.current.active = false;
          } else {
            needsAnotherFrame = true;
          }
        }

        // Only enable OrbitControls autoRotate on real GPUs when toggled on
        controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
        if (controls.autoRotate) {
          needsAnotherFrame = true;
        }

        const ctrlMoving = controls.update();
        if (ctrlMoving && controls.enableDamping) {
          needsAnotherFrame = true;
        }

        syncYawReadout();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsAnotherFrame) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    rotateByDeltaRef.current = (deltaDeg: number) => {
      _offsetVec.copy(camera.position).sub(controls.target);
      _spherical.setFromVector3(_offsetVec);
      _spherical.theta += THREE.MathUtils.degToRad(deltaDeg);
      _offsetVec.setFromSpherical(_spherical);
      camGoalRef.current.pos.copy(controls.target).add(_offsetVec);
      camGoalRef.current.target.copy(controls.target);
      camGoalRef.current.active = true;
      setAutoRotate(false);
      requestRender();
    };

    setYawExactRef.current = (deg: number) => {
      _offsetVec.copy(camera.position).sub(controls.target);
      _spherical.setFromVector3(_offsetVec);
      _spherical.theta = THREE.MathUtils.degToRad(deg);
      _offsetVec.setFromSpherical(_spherical);
      camera.position.copy(controls.target).add(_offsetVec);
      camGoalRef.current.active = false;
      setAutoRotate(false);
      requestRender();
    };

    triggerRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      camGoalRef.current.active = false;
      setAutoRotate(false);
    });

    // Raycast hover + world-to-screen tooltip positioning
    let lastRaycastMs = 0;
    let downX = 0;
    let downY = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      return rect;
    };

    const projectToOverlay = (worldPoint: THREE.Vector3, rect: DOMRect) => {
      _projVec.copy(worldPoint).project(camera);
      const sx = ((_projVec.x + 1) / 2) * rect.width;
      const sy = ((-_projVec.y + 1) / 2) * rect.height;
      return {
        x: Math.max(8, Math.min(rect.width - (window.innerWidth < 640 ? 264 : 310), sx + 14)),
        y: Math.max(window.innerWidth < 640 ? 92 : 76, Math.min(rect.height - (window.innerWidth < 640 ? 220 : 230), sy - 24)),
      };
    };

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - downX, ev.clientY - downY);
      if (dist > 6) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(tvAssembly.hitTargets, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const partId = hitObj.userData.partId as TvPartId | undefined;
        const matSpec = hitObj.userData.materialSpec as MaterialInspectSpec | undefined;
        if (partId) {
          setSelectedPart(partId);
          selectedPartRef.current = partId;
          if (matSpec) setSelectedMaterialSpec(matSpec);
          requestRender();
        }
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastMs < 55) return;
      lastRaycastMs = now;
      const rect = updatePointer(ev);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(tvAssembly.hitTargets, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const nextHover = (hitObj.userData.partId as TvPartId | undefined) || null;
        const matSpec = hitObj.userData.materialSpec as MaterialInspectSpec | undefined;
        const coords = projectToOverlay(hits[0].point, rect);
        if (matSpec) {
          setHoveredTooltip({ spec: matSpec, x: coords.x, y: coords.y });
        }
        if (nextHover !== hoveredPartRef.current) {
          hoveredPartRef.current = nextHover;
          renderer.domElement.style.cursor = 'pointer';
          requestRender();
        }
      } else {
        setHoveredTooltip(null);
        if (hoveredPartRef.current !== null) {
          hoveredPartRef.current = null;
          renderer.domElement.style.cursor = 'grab';
          requestRender();
        }
      }
    };

    const onPointerLeave = () => {
      setHoveredTooltip(null);
      if (hoveredPartRef.current !== null) {
        hoveredPartRef.current = null;
        requestRender();
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth || 960;
      const h = mountEl.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mountEl);

    requestRender();

    return () => {
      disposed = true;
      rigRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      tvAssembly.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  const applyLightingPreset = (key: LightingPresetKey) => {
    const preset = LIGHTING_PRESETS[key];
    setLightingPreset(key);
    setKeyIntensity(preset.keyIntensity);
    setLedBrightness(preset.ledEmissive);
    setLightAzimuthDeg(preset.azimuthDeg);
  };

  const inspectLitComponent = (target: 'backlight' | 'motherboard') => {
    if (target === 'backlight') {
      setLightAzimuthDeg(36);
      setExplodeRatio(0.9);
      targetExplodeRef.current = 0.9;
      setSelectedPart('backlight');
      selectedPartRef.current = 'backlight';
      camGoalRef.current.pos.set(-3.8, 2.25, 4.3);
      camGoalRef.current.target.set(0, 1.9, 0.5);
      camGoalRef.current.active = true;
    } else {
      setLightAzimuthDeg(146);
      setExplodeRatio(0.9);
      targetExplodeRef.current = 0.9;
      setSelectedPart('motherboard');
      selectedPartRef.current = 'motherboard';
      camGoalRef.current.pos.set(3.1, 2.2, -4.2);
      camGoalRef.current.target.set(0.7, 1.9, -1.0);
      camGoalRef.current.active = true;
    }
    setAutoRotate(false);
    triggerRenderRef.current();
  };

  const applyPreset = (key: CameraPresetKey) => {
    const preset = CAMERA_PRESETS[key];
    setActivePreset(key);
    setExplodeRatio(preset.explode);
    targetExplodeRef.current = preset.explode;
    setAutoRotate(false);
    camGoalRef.current.pos.set(...preset.pos);
    camGoalRef.current.target.set(...preset.target);
    camGoalRef.current.active = true;
    if (key === 'power') setSelectedPart('smps');
    if (key === 'backlight') setSelectedPart('backlight');
    if (key === 'assembled') setSelectedPart('display');
    triggerRenderRef.current();
  };

  const focusPart = (partId: TvPartId) => {
    setSelectedPart(partId);
    selectedPartRef.current = partId;
    setSelectedMaterialSpec(null);
    setAutoRotate(false);
    if (partId === 'smps' || partId === 'motherboard' || partId === 'chassis') {
      camGoalRef.current.pos.set(partId === 'smps' ? -3.4 : 3.4, 2.2, -4.4);
      camGoalRef.current.target.set(0, 1.9, -0.8);
      camGoalRef.current.active = true;
    } else {
      camGoalRef.current.pos.set(3.8, 2.4, 4.9);
      camGoalRef.current.target.set(0, 1.9, 0.7);
      camGoalRef.current.active = true;
    }
    if (explodeRatio < 0.65) {
      setExplodeRatio(0.85);
      targetExplodeRef.current = 0.85;
    }
    triggerRenderRef.current();
  };

  const activePartMeta = TV_PART_SPECS.find((p) => p.id === selectedPart) || TV_PART_SPECS[0];

  return (
    <div className="space-y-5">
      {/* Main 3D Interactive Canvas Container + Floating Material Inspection Tooltip + Bottom Control Dock */}
      <div className="tv-3d-stage relative w-full h-[760px] sm:h-[700px] md:h-[670px] border border-[#d2ddf3] bg-[#f6f9ff] overflow-hidden shadow-xl">
        {/* Isolated Three.js Mount Point */}
        <div ref={canvasMountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Minimal Top-Left Part & Lighting Indicator (solid surface, zero backdrop-blur) */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 sm:right-auto bg-white/95 border border-[#d2ddf3] px-3 py-2 sm:px-4 sm:py-2.5 max-w-[380px] sm:max-w-[min(380px,calc(100%-24px))] z-10">
          <div className="text-[12px] font-medium text-[#166aea]">
            {hoveredTooltip
              ? `Material Inspection · ${hoveredTooltip.spec.componentName}`
              : `Assembly ${activePartMeta.code} · Yaw ${yawDeg}° · ${LIGHTING_PRESETS[lightingPreset].label}`}
          </div>
          <div className="text-[15px] font-semibold text-[#000000]">
            {hoveredTooltip ? hoveredTooltip.spec.materialName : activePartMeta.title}
          </div>
          <div className="text-[11px] font-mono text-[#514b3d] mt-0.5">
            Key {keyIntensity.toFixed(2)} · Shadows {Math.round(shadowIntensity * 100)}% · LED{' '}
            {ledShadowsEnabled && shadowIntensity > 0 ? 'Shadow On' : 'Off'} · Mobo{' '}
            {moboShadowsEnabled && shadowIntensity > 0 ? 'Shadow On' : 'Off'}
          </div>
        </div>

        {/* Dynamic World-to-Screen Material Inspection Tooltip (for LEDs, Motherboards & Sub-parts) */}
        {hoveredTooltip && (
          <div
            className="pointer-events-none absolute z-20 w-[min(260px,calc(100%-16px))] sm:w-[294px] bg-white border-2 border-[#166aea] p-3 sm:p-3.5 shadow-xl transition-transform duration-75"
            style={{
              transform: `translate3d(${hoveredTooltip.x}px, ${hoveredTooltip.y}px, 0)`,
            }}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono font-semibold text-[#166aea]">
              <span>MATERIAL SPEC</span>
              <span>
                M:{hoveredTooltip.spec.metalness} · R:{hoveredTooltip.spec.roughness}
              </span>
            </div>
            <div className="text-[14px] font-semibold text-[#000000] mt-1">
              {hoveredTooltip.spec.componentName}
            </div>
            <div className="text-[12px] font-medium text-[#514b3d]">
              {hoveredTooltip.spec.materialName} ({hoveredTooltip.spec.finishSummary})
            </div>
            <div className="text-[12px] text-[#000000] mt-2 pt-2 border-t border-[#d2ddf3] leading-snug">
              {hoveredTooltip.spec.inspectionTip}
            </div>
          </div>
        )}

        {/* Collapsible Bottom Control Dock (Zero Left/Right Side Occlusion) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-16px)] sm:w-[min(980px,95%)] flex flex-col items-center">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => {
                setDockTab('assembly');
                setControlsCollapsed(false);
              }}
              className={`px-3.5 py-1.5 border border-b-0 text-[12px] font-medium cursor-pointer transition-colors ${
                !controlsCollapsed && dockTab === 'assembly'
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                  : 'bg-white text-[#000000] border-[#d2ddf3] hover:text-[#166aea]'
              }`}
            >
              Assembly &amp; Rotate
            </button>
            <button
              type="button"
              onClick={() => {
                setDockTab('lighting');
                setControlsCollapsed(false);
              }}
              className={`px-3.5 py-1.5 border border-b-0 border-l-0 text-[12px] font-medium cursor-pointer transition-colors ${
                !controlsCollapsed && dockTab === 'lighting'
                  ? 'bg-[#166aea] text-[#ffffff] border-[#166aea]'
                  : 'bg-white text-[#000000] border-[#d2ddf3] hover:text-[#166aea]'
              }`}
            >
              Lighting &amp; Shadows
            </button>
            <button
              type="button"
              onClick={() => setControlsCollapsed((prev) => !prev)}
              className="px-3.5 py-1.5 bg-white border border-b-0 border-l-0 border-[#d2ddf3] text-[12px] font-medium text-[#514b3d] hover:text-[#000000] cursor-pointer"
            >
              {controlsCollapsed ? 'Expand' : 'Hide'}
            </button>
          </div>

          {!controlsCollapsed && dockTab === 'assembly' && (
            <div className="w-full min-w-0 bg-white border border-[#d2ddf3] p-2.5 sm:p-4 space-y-3 shadow-lg">
              {/* Row 1: Explode Slider + Interactive Rotation Controls */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <label className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-[13px] font-medium text-[#000000] whitespace-nowrap">
                    Explode {Math.round(explodeRatio * 100)}%
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={explodeRatio}
                    onChange={(e) => setExplodeRatio(Number(e.target.value))}
                    aria-label="Explode 3D TV Layers"
                    className="w-full accent-[#166aea] cursor-pointer"
                  />
                </label>

                <label className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-[13px] font-medium text-[#000000] whitespace-nowrap">
                    Rotate {yawDeg}°
                  </span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={yawDeg}
                    onChange={(e) => setYawExactRef.current(Number(e.target.value))}
                    aria-label="Rotate 3D TV angle"
                    className="w-full accent-[#166aea] cursor-pointer"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => rotateByDeltaRef.current(-45)}
                    className="h-8 px-2.5 text-[12px] font-medium border border-[#d2ddf3] bg-[#f6f9ff] text-[#000000] hover:border-[#166aea] cursor-pointer"
                  >
                    -45°
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateByDeltaRef.current(45)}
                    className="h-8 px-2.5 text-[12px] font-medium border border-[#d2ddf3] bg-[#f6f9ff] text-[#000000] hover:border-[#166aea] cursor-pointer"
                  >
                    +45°
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateByDeltaRef.current(180)}
                    className="h-8 px-2.5 text-[12px] font-medium border border-[#d2ddf3] bg-[#f6f9ff] text-[#000000] hover:border-[#166aea] cursor-pointer"
                  >
                    Flip 180°
                  </button>
                  {!softwareGlMode && (
                    <button
                      type="button"
                      onClick={() => setAutoRotate((prev) => !prev)}
                      className={`h-8 px-2.5 text-[12px] font-medium border cursor-pointer ${
                        autoRotate
                          ? 'bg-[#166aea] text-[#ffffff] border-[#166aea]'
                          : 'bg-white text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
                      }`}
                    >
                      {autoRotate ? 'Spin On' : 'Auto-Spin'}
                    </button>
                  )}
                </div>
              </div>

              {/* Row 2: Camera View Presets */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#d2ddf3]">
                <span className="text-[12px] text-[#514b3d]">
                  Hover LEDs or Motherboard in 3D for material tooltips
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyPreset(key)}
                      className={`h-8 px-3 text-[12px] font-medium border cursor-pointer transition-colors ${
                        activePreset === key
                          ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                          : 'bg-[#f6f9ff] text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
                      }`}
                    >
                      {CAMERA_PRESETS[key].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 3: 6 Interactive Part Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-[#d2ddf3]">
                {TV_PART_SPECS.map((part) => {
                  const isSel = selectedPart === part.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => focusPart(part.id)}
                      className={`px-3 py-2 text-left border text-[12px] cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                          : 'bg-white text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
                      }`}
                    >
                      <div className={isSel ? 'text-[#93c5fd] font-mono' : 'text-[#166aea] font-mono'}>
                        {part.code}
                      </div>
                      <div className="font-medium truncate">
                        {part.title.split(' ')[0]} {part.title.split(' ')[1]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!controlsCollapsed && dockTab === 'lighting' && (
            <div className="w-full min-w-0 bg-white border border-[#d2ddf3] p-2.5 sm:p-4 space-y-3 shadow-lg">
              {/* Row 1: Lighting Rig Presets & Quick LED / Motherboard Beam Focus */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12px] font-medium text-[#514b3d] mr-1">Environment:</span>
                  {(Object.keys(LIGHTING_PRESETS) as LightingPresetKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyLightingPreset(key)}
                      className={`h-8 px-3 text-[12px] font-medium border cursor-pointer transition-colors ${
                        lightingPreset === key
                          ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                          : 'bg-[#f6f9ff] text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
                      }`}
                    >
                      {LIGHTING_PRESETS[key].label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => inspectLitComponent('backlight')}
                    className="h-8 px-3 text-[12px] font-medium border border-[#d2ddf3] bg-white text-[#000000] hover:border-[#166aea] cursor-pointer"
                  >
                    Aim Light at LEDs
                  </button>
                  <button
                    type="button"
                    onClick={() => inspectLitComponent('motherboard')}
                    className="h-8 px-3 text-[12px] font-medium border border-[#d2ddf3] bg-white text-[#000000] hover:border-[#166aea] cursor-pointer"
                  >
                    Aim Light at Motherboard
                  </button>
                </div>
              </div>

              {/* Row 2: Key Intensity, Light Azimuth Angle & LED Diode Glow Sliders */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#d2ddf3]">
                <label className="flex items-center gap-3">
                  <span className="text-[12px] font-medium text-[#000000] whitespace-nowrap min-w-[96px]">
                    Key Light {keyIntensity.toFixed(2)}
                  </span>
                  <input
                    type="range"
                    min={0.3}
                    max={3.0}
                    step={0.05}
                    value={keyIntensity}
                    onChange={(e) => setKeyIntensity(Number(e.target.value))}
                    aria-label="Key Light Intensity"
                    className="w-full accent-[#166aea] cursor-pointer"
                  />
                </label>

                <label className="flex items-center gap-3">
                  <span className="text-[12px] font-medium text-[#000000] whitespace-nowrap min-w-[104px]">
                    Light Angle {lightAzimuthDeg}°
                  </span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={2}
                    value={lightAzimuthDeg}
                    onChange={(e) => setLightAzimuthDeg(Number(e.target.value))}
                    aria-label="Key Light Azimuth Angle"
                    className="w-full accent-[#166aea] cursor-pointer"
                  />
                </label>

                <label className="flex items-center gap-3">
                  <span className="text-[12px] font-medium text-[#000000] whitespace-nowrap min-w-[96px]">
                    LED Glow {ledBrightness.toFixed(1)}
                  </span>
                  <input
                    type="range"
                    min={0.2}
                    max={3.2}
                    step={0.1}
                    value={ledBrightness}
                    onChange={(e) => setLedBrightness(Number(e.target.value))}
                    aria-label="LED Backlight Glow Intensity"
                    className="w-full accent-[#166aea] cursor-pointer"
                  />
                </label>
              </div>

              {/* Row 3: Shadow Intensity Selector + Dedicated LED & Motherboard Shadow Toggles */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#d2ddf3]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12px] font-medium text-[#514b3d] mr-1">
                    Shadow Intensity:
                  </span>
                  {SHADOW_LEVEL_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setShadowIntensity(opt.value)}
                      className={`h-8 px-3 text-[12px] font-medium border cursor-pointer transition-colors ${
                        shadowIntensity === opt.value
                          ? 'bg-[#166aea] text-[#ffffff] border-[#166aea]'
                          : 'bg-[#f6f9ff] text-[#000000] border-[#d2ddf3] hover:border-[#166aea]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLedShadowsEnabled((prev) => !prev)}
                    aria-pressed={ledShadowsEnabled}
                    className={`h-8 px-3 text-[12px] font-medium border cursor-pointer transition-colors ${
                      ledShadowsEnabled && shadowIntensity > 0
                        ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                        : 'bg-white text-[#514b3d] border-[#d2ddf3] hover:border-[#166aea]'
                    }`}
                  >
                    LED Array Shadows: {ledShadowsEnabled ? 'ON' : 'OFF'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setMoboShadowsEnabled((prev) => !prev)}
                    aria-pressed={moboShadowsEnabled}
                    className={`h-8 px-3 text-[12px] font-medium border cursor-pointer transition-colors ${
                      moboShadowsEnabled && shadowIntensity > 0
                        ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                        : 'bg-white text-[#514b3d] border-[#d2ddf3] hover:border-[#166aea]'
                    }`}
                  >
                    Motherboard Shadows: {moboShadowsEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Selected Component & Pinned Material Inspection Card Below 3D Viewport */}
      <div className="wix-card p-7 md:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-[820px]">
            <div className="text-[14px] font-medium text-[#166aea]">
              Assembly {activePartMeta.code} · Drag / Use Yaw Controls · Hover LEDs &amp; Boards for Material Specs
            </div>
            <h3 className="text-[24px] md:text-[28px] font-medium text-[#000000]">
              {activePartMeta.title}
            </h3>
            <p className="text-[16px] text-[#514b3d]">{activePartMeta.subtitle}</p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onBookPart?.(activePartMeta.serviceTitle)}
              className="wix-btn-primary"
            >
              <span>Book {activePartMeta.serviceTitle}</span>
              <PhosphorIcon name="ArrowRight" size={24} className="text-[#ffffff]" />
            </button>
          </div>
        </div>

        {selectedMaterialSpec && (
          <div className="p-4 bg-[#eef4ff] border border-[#166aea] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="text-[12px] font-mono font-semibold text-[#166aea]">
                INSPECTED COMPONENT · METALNESS {selectedMaterialSpec.metalness} · ROUGHNESS{' '}
                {selectedMaterialSpec.roughness}
              </div>
              <div className="text-[16px] font-semibold text-[#000000]">
                {selectedMaterialSpec.componentName} — {selectedMaterialSpec.materialName}
              </div>
              <div className="text-[14px] text-[#514b3d]">
                {selectedMaterialSpec.inspectionTip}
              </div>
            </div>
            <span className="text-[13px] font-medium text-[#166aea] whitespace-nowrap">
              {selectedMaterialSpec.finishSummary}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {activePartMeta.commonFaults.map((f) => (
            <div
              key={f}
              className="flex items-start gap-2 text-[14px] text-[#000000] bg-[#f6f9ff] border border-[#d2ddf3] p-3"
            >
              <PhosphorIcon name="CheckCircle" size={18} className="text-[#166aea] shrink-0 mt-0.5" />
              <span>{f}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
