import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type TvPartId =
  | 'display'
  | 'diffuser'
  | 'backlight'
  | 'smps'
  | 'motherboard'
  | 'chassis';

export interface MaterialInspectSpec {
  partId: TvPartId;
  componentName: string;
  materialName: string;
  finishSummary: string;
  metalness: number;
  roughness: number;
  inspectionTip: string;
}

export interface TvPartMeta {
  id: TvPartId;
  code: string;
  title: string;
  subtitle: string;
  commonFaults: [string, string, string];
  serviceSlug: string;
  serviceTitle: string;
  accentHex: string;
  baseZ: number;
  explodeZ: number;
}

export const TV_PART_SPECS: TvPartMeta[] = [
  {
    id: 'display',
    code: '01',
    title: '4K OLED / LCD Display Panel & Bezel',
    subtitle: 'Ultra-thin glass matrix, COF driver tabs & anodized aluminum frame',
    commonFaults: [
      'Vertical or horizontal lines across image',
      'Half-screen faded contrast or double flicker',
      'Sound plays cleanly with zero picture',
    ],
    serviceSlug: 'display-panel-repair',
    serviceTitle: 'Display & Panel Repair',
    accentHex: '#166aea',
    baseZ: 0.24,
    explodeZ: 2.35,
  },
  {
    id: 'diffuser',
    code: '02',
    title: 'Optical Diffuser & Prism Stack',
    subtitle: 'Light-guide dispersion plates ensuring corner-to-corner brightness',
    commonFaults: [
      'Bright circular white spots on screen',
      'Uneven warm tint or dark edge shadows',
      'Heat-warped diffuser film after LED overheat',
    ],
    serviceSlug: 'backlight-repair',
    serviceTitle: 'Backlight Repair',
    accentHex: '#3b82f6',
    baseZ: 0.14,
    explodeZ: 1.45,
  },
  {
    id: 'backlight',
    code: '03',
    title: 'LED Backlight Array Strips',
    subtitle: 'Matched high-lumen LED light bars & aluminum thermal reflector tray',
    commonFaults: [
      'Black screen while TV sound still plays',
      'Screen flashes once on startup then goes dark',
      'Flickering brightness across bottom half',
    ],
    serviceSlug: 'backlight-repair',
    serviceTitle: 'Backlight Repair',
    accentHex: '#f59e0b',
    baseZ: 0.04,
    explodeZ: 0.55,
  },
  {
    id: 'smps',
    code: '04',
    title: 'SMPS Power Supply Board',
    subtitle: 'Surge protection, switching transformer, MOSFETs & 12V/24V standby rails',
    commonFaults: [
      'TV completely dead with no red indicator light',
      'Clicking relay noise without powering on',
      'Sudden power-off after Lucknow voltage surge',
    ],
    serviceSlug: 'power-dead-tv-repair',
    serviceTitle: 'Power & Dead TV Repair',
    accentHex: '#ea580c',
    baseZ: -0.06,
    explodeZ: -0.45,
  },
  {
    id: 'motherboard',
    code: '05',
    title: 'Smart Motherboard & T-Con Logic',
    subtitle: 'Main SoC processor, eMMC memory, Wi-Fi module, HDMI ports & LVDS cable',
    commonFaults: [
      'Stuck on brand startup logo or reboot loop',
      'No Signal on HDMI 1 / HDMI 2 / Wi-Fi drop',
      'Red LED blinking error diagnostic codes',
    ],
    serviceSlug: 'motherboard-repair',
    serviceTitle: 'Motherboard Repair',
    accentHex: '#059669',
    baseZ: -0.1,
    explodeZ: -1.3,
  },
  {
    id: 'chassis',
    code: '06',
    title: 'Rear Chassis, Speakers & Stand',
    subtitle: 'Vented back enclosure, stereo acoustic drivers & VESA steel pedestal',
    commonFaults: [
      'Crackling or muted built-in TV speakers',
      'Tilted or loose VESA wall-mount anchors',
      'Overheating vents & loose power socket',
    ],
    serviceSlug: 'sound-speaker-repair',
    serviceTitle: 'Sound & Speaker Repair',
    accentHex: '#514b3d',
    baseZ: -0.22,
    explodeZ: -2.25,
  },
];

function createScreenTestTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 576);
  grad.addColorStop(0, '#070b14');
  grad.addColorStop(0.55, '#0f1c36');
  grad.addColorStop(1, '#091224');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 576);

  // Optical calibration grid
  ctx.strokeStyle = 'rgba(210, 221, 243, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 576);
    ctx.stroke();
  }
  for (let y = 0; y <= 576; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // SMPTE color calibration bars
  const bars = ['#ffffff', '#facc15', '#22d3ee', '#22c55e', '#e879f9', '#ef4444', '#166aea'];
  const barW = 54;
  const startX = (1024 - bars.length * barW) / 2;
  bars.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(startX + i * barW, 200, barW - 2, 110);
  });

  // Concentric alignment circle
  ctx.strokeStyle = '#166aea';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(512, 288, 220, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(512, 288, 160, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TV REPAIR HUB · 4K PANEL DIAGNOSTICS', 512, 145);
  ctx.fillStyle = '#93c5fd';
  ctx.font = '500 16px monospace';
  ctx.fillText('OPTICAL UNIFORMITY & LVDS RAIL VERIFIED', 512, 430);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPcbTexture(
  baseColor: string,
  traceColor: string,
  label: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = traceColor;
  ctx.lineWidth = 2;
  for (let i = 24; i < 488; i += 22) {
    ctx.beginPath();
    ctx.moveTo(20, i);
    ctx.lineTo(190, i);
    ctx.lineTo(230, i + (i % 44 === 0 ? 12 : -12));
    ctx.lineTo(492, i + (i % 44 === 0 ? 12 : -12));
    ctx.stroke();
  }

  // Gold solder pads
  ctx.fillStyle = '#eab308';
  for (let x = 40; x < 480; x += 48) {
    for (let y = 40; y < 480; y += 64) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(label, 28, 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
  grad.addColorStop(0.55, 'rgba(22, 106, 234, 0.12)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedFrameShape(w: number, h: number, thickness: number): THREE.Shape {
  const outer = new THREE.Shape();
  outer.moveTo(-w / 2, -h / 2);
  outer.lineTo(w / 2, -h / 2);
  outer.lineTo(w / 2, h / 2);
  outer.lineTo(-w / 2, h / 2);
  outer.closePath();

  const inner = new THREE.Path();
  const iw = w - thickness * 2;
  const ih = h - thickness * 2;
  inner.moveTo(-iw / 2, -ih / 2);
  inner.lineTo(-iw / 2, ih / 2);
  inner.lineTo(iw / 2, ih / 2);
  inner.lineTo(iw / 2, -ih / 2);
  inner.closePath();
  outer.holes.push(inner);
  return outer;
}

export interface BuiltTvAssembly {
  root: THREE.Group;
  groups: Record<TvPartId, THREE.Group>;
  materialsByPart: Record<TvPartId, THREE.MeshStandardMaterial[]>;
  ledEmissives: THREE.MeshStandardMaterial[];
  ledDiodeMat: THREE.MeshStandardMaterial;
  ledShadowTargets: THREE.Object3D[];
  moboShadowTargets: THREE.Object3D[];
  contactShadowMat: THREE.MeshBasicMaterial;
  hitTargets: THREE.Object3D[];
  dispose: () => void;
}

export function buildTvBreakdownAssembly(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltTvAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const tvW = 5.4;
  const tvH = 3.1;
  const centerY = 1.95;

  const screenTex = track(createScreenTestTexture(maxAnisotropy));
  const smpsTex = track(
    createPcbTexture('#a16207', 'rgba(253, 224, 71, 0.35)', 'SMPS 240V -> 12V', maxAnisotropy)
  );
  const moboTex = track(
    createPcbTexture('#0f3d2e', 'rgba(74, 222, 128, 0.35)', 'SMART SOC MAIN', maxAnisotropy)
  );
  const shadowTex = track(createContactShadowTexture());

  // Soft grounded contact shadow beneath TV stand at y = 0.01
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    })
  );
  const shadowPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(6.6, 3.2)), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.01;
  root.add(shadowPlane);

  const groups = {} as Record<TvPartId, THREE.Group>;
  const materialsByPart: Record<TvPartId, THREE.MeshStandardMaterial[]> = {
    display: [],
    diffuser: [],
    backlight: [],
    smps: [],
    motherboard: [],
    chassis: [],
  };
  const ledEmissives: THREE.MeshStandardMaterial[] = [];
  const ledShadowTargets: THREE.Object3D[] = [];
  const moboShadowTargets: THREE.Object3D[] = [];
  const hitTargets: THREE.Object3D[] = [];

  const registerGroup = (id: TvPartId, group: THREE.Group, baseZ: number) => {
    group.position.set(0, centerY, baseZ);
    group.userData.partId = id;
    root.add(group);
    groups[id] = group;
  };

  const tagMesh = (
    mesh: THREE.Object3D,
    id: TvPartId,
    mat: THREE.MeshStandardMaterial | undefined,
    spec: Omit<MaterialInspectSpec, 'partId' | 'metalness' | 'roughness'>
  ) => {
    mesh.userData.partId = id;
    mesh.userData.materialSpec = {
      partId: id,
      metalness: mat ? Number(mat.metalness.toFixed(2)) : 0,
      roughness: mat ? Number(mat.roughness.toFixed(2)) : 0.5,
      ...spec,
    } satisfies MaterialInspectSpec;
    mesh.layers.enable(1);
    hitTargets.push(mesh);
    if (mat) materialsByPart[id].push(mat);
  };

  // =========================================================================
  // 1. DISPLAY PANEL & BEZEL GROUP
  // =========================================================================
  const displayGroup = new THREE.Group();
  const bezelShape = createRoundedFrameShape(tvW, tvH, 0.1);
  const bezelGeo = track(
    new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    })
  );
  bezelGeo.center();
  const bezelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#18181b',
      metalness: 0.85,
      roughness: 0.25,
    })
  );
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.castShadow = true;
  tagMesh(bezelMesh, 'display', bezelMat, {
    componentName: 'Anodized Slim Outer Bezel',
    materialName: 'Brushed Gunmetal Aluminum',
    finishSummary: 'Chamfered Alloy Frame',
    inspectionTip: 'Holds glass substrate & delicate COF side tabs tightly aligned.',
  });
  displayGroup.add(bezelMesh);

  const screenMat = track(
    new THREE.MeshStandardMaterial({
      map: screenTex,
      roughness: 0.18,
      metalness: 0.1,
      emissive: new THREE.Color('#0c2142'),
      emissiveIntensity: 0.35,
    })
  );
  const screenMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(tvW - 0.18, tvH - 0.18)),
    screenMat
  );
  screenMesh.position.z = 0.015;
  tagMesh(screenMesh, 'display', screenMat, {
    componentName: '4K Liquid Crystal / OLED Matrix',
    materialName: 'Polarized Thin-Film Glass Substrate',
    finishSummary: 'Anti-Glare Optical Surface',
    inspectionTip: 'COF bonding lines & half-screen fading are restored via precision bonding.',
  });
  displayGroup.add(screenMesh);

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.05,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: isSoftwareGl ? 0.16 : 0.22,
      depthWrite: false,
    })
  );
  const glassMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(tvW - 0.18, tvH - 0.18)),
    glassMat
  );
  glassMesh.position.z = 0.04;
  glassMesh.renderOrder = 4;
  displayGroup.add(glassMesh);

  const chinMat = track(
    new THREE.MeshStandardMaterial({ color: '#166aea', metalness: 0.6, roughness: 0.3 })
  );
  const chinBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.04, 0.04)), chinMat);
  chinBar.position.set(0, -tvH / 2 + 0.04, 0.04);
  tagMesh(chinBar, 'display', chinMat, {
    componentName: 'IR Sensor & Standby LED Bar',
    materialName: 'Anodized Trim + Translucent Lens',
    finishSummary: 'Satin Indicator Trim',
    inspectionTip: 'Blinking red diagnostic code signals SMPS or motherboard rail protection.',
  });
  displayGroup.add(chinBar);

  registerGroup('display', displayGroup, TV_PART_SPECS[0].baseZ);

  // =========================================================================
  // 2. OPTICAL DIFFUSER & PRISM STACK
  // =========================================================================
  const diffuserGroup = new THREE.Group();
  const diffuserMat = track(
    new THREE.MeshStandardMaterial({
      color: '#e8f0ff',
      roughness: 0.72,
      metalness: 0.05,
      transparent: true,
      opacity: 0.86,
      emissive: new THREE.Color('#166aea'),
      emissiveIntensity: 0.08,
    })
  );
  const diffuserSheet = new THREE.Mesh(
    track(new THREE.BoxGeometry(tvW - 0.24, tvH - 0.24, 0.025)),
    diffuserMat
  );
  diffuserSheet.castShadow = true;
  tagMesh(diffuserSheet, 'diffuser', diffuserMat, {
    componentName: 'Optical Light-Guide Diffuser Sheet',
    materialName: 'Frosted Polycarbonate / Acrylic Plate',
    finishSummary: 'Micro-Prism Translucent Dispersion',
    inspectionTip: 'Evenly spreads backlight diode intensity; checked for heat warping & halos.',
  });
  diffuserGroup.add(diffuserSheet);

  const prismMat = track(
    new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.32,
      metalness: 0.5,
    })
  );
  const prismTrim = new THREE.Mesh(
    track(
      mergeGeometries([
        new THREE.BoxGeometry(tvW - 0.2, 0.04, 0.04).translate(0, (tvH - 0.22) / 2, 0),
        new THREE.BoxGeometry(tvW - 0.2, 0.04, 0.04).translate(0, -(tvH - 0.22) / 2, 0),
      ])!
    ),
    prismMat
  );
  tagMesh(prismTrim, 'diffuser', prismMat, {
    componentName: 'Diffuser Retention Rails',
    materialName: 'Brushed Steel Clamping Strip',
    finishSummary: 'Semi-Satin Metallic Edge Guide',
    inspectionTip: 'Keeps brightness uniformity across edges without light leakage.',
  });
  diffuserGroup.add(prismTrim);

  registerGroup('diffuser', diffuserGroup, TV_PART_SPECS[1].baseZ);

  // =========================================================================
  // 3. LED BACKLIGHT ARRAY STRIPS (Reflector + 5 Bars + 30 Instanced LEDs)
  // =========================================================================
  const backlightGroup = new THREE.Group();
  const reflectorMat = track(
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.78, metalness: 0.08 })
  );
  const reflectorPlate = new THREE.Mesh(
    track(new THREE.BoxGeometry(tvW - 0.28, tvH - 0.28, 0.02)),
    reflectorMat
  );
  reflectorPlate.castShadow = true;
  reflectorPlate.receiveShadow = true;
  ledShadowTargets.push(reflectorPlate);
  tagMesh(reflectorPlate, 'backlight', reflectorMat, {
    componentName: 'PTFE Backlight Reflector Liner',
    materialName: '96% Reflectance White Polymer Film',
    finishSummary: 'Matte Optical Diffuse Liner',
    inspectionTip: 'Bounces LED light forward; yellowed spots indicate aged high-current LEDs.',
  });
  backlightGroup.add(reflectorPlate);

  const stripMat = track(
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.28, metalness: 0.85 })
  );
  const barGeos: THREE.BufferGeometry[] = [];
  const rowsY = [-0.96, -0.48, 0, 0.48, 0.96];
  rowsY.forEach((ry) => {
    barGeos.push(new THREE.BoxGeometry(tvW - 0.58, 0.08, 0.032).translate(0, ry, 0.022));
  });
  const stripsMesh = new THREE.Mesh(track(mergeGeometries(barGeos)!), stripMat);
  stripsMesh.castShadow = true;
  stripsMesh.receiveShadow = true;
  ledShadowTargets.push(stripsMesh);
  tagMesh(stripsMesh, 'backlight', stripMat, {
    componentName: 'Aluminum MCPCB LED Strips (×5)',
    materialName: 'Thermal-Conductive Metal-Core PCB',
    finishSummary: 'Brushed Heat-Spreader Aluminum',
    inspectionTip: 'Swapped as complete matched sets with thermal tape so new LEDs stay cool.',
  });
  backlightGroup.add(stripsMesh);

  const diodeGeo = track(
    new THREE.SphereGeometry(0.056, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65)
  );
  diodeGeo.rotateX(Math.PI / 2);
  const diodeMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: new THREE.Color('#93c5fd'),
      emissiveIntensity: 1.4,
      roughness: 0.15,
      metalness: 0.1,
    })
  );
  ledEmissives.push(diodeMat);
  const ledInstances = new THREE.InstancedMesh(diodeGeo, diodeMat, 30);
  ledInstances.castShadow = true;
  ledInstances.receiveShadow = true;
  ledShadowTargets.push(ledInstances);
  const dummy = new THREE.Object3D();
  let idx = 0;
  rowsY.forEach((ry) => {
    for (let col = 0; col < 6; col++) {
      const rx = -1.9 + col * 0.76;
      dummy.position.set(rx, ry, 0.038);
      dummy.updateMatrix();
      ledInstances.setMatrixAt(idx++, dummy.matrix);
    }
  });
  ledInstances.instanceMatrix.needsUpdate = true;
  ledInstances.computeBoundingSphere();
  tagMesh(ledInstances, 'backlight', diodeMat, {
    componentName: '3V / 6V High-Lumen SMD LED Diodes',
    materialName: 'PMMA Wide-Angle Lens + Blue-Pump Phosphor',
    finishSummary: 'High-Clarity Optical Emissive Dome',
    inspectionTip: 'One open/shorted LED breaks the string—causing sound-only with dark screen.',
  });
  backlightGroup.add(ledInstances);

  registerGroup('backlight', backlightGroup, TV_PART_SPECS[2].baseZ);

  // =========================================================================
  // 4. SMPS POWER SUPPLY BOARD
  // =========================================================================
  const smpsGroup = new THREE.Group();
  const smpsBoardMat = track(
    new THREE.MeshStandardMaterial({ map: smpsTex, roughness: 0.45, metalness: 0.12 })
  );
  const smpsBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.75, 1.35, 0.03)),
    smpsBoardMat
  );
  smpsBoard.position.set(-1.15, 0.05, 0);
  smpsBoard.castShadow = true;
  smpsBoard.receiveShadow = true;
  tagMesh(smpsBoard, 'smps', smpsBoardMat, {
    componentName: 'SMPS Power Supply FR-4 PCB',
    materialName: 'High-Voltage Phenolic / FR-4 Laminate',
    finishSummary: 'Amber Solder-Resist Copper PCB',
    inspectionTip: 'Converts 240V AC into regulated 12V & LED boost rails; handles surge faults.',
  });
  smpsGroup.add(smpsBoard);

  const xfMat = track(
    new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.35, metalness: 0.15 })
  );
  const xfBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.34, 0.18)), xfMat);
  xfBody.position.set(-1.15, 0.12, 0.1);
  xfBody.castShadow = true;
  tagMesh(xfBody, 'smps', xfMat, {
    componentName: 'Ferrite Switching Transformer',
    materialName: 'MnZn Ferrite Core + Polyimide Tape',
    finishSummary: 'Insulated High-Frequency Winding',
    inspectionTip: 'Clicking standby noise means secondary load short or feedback optocoupler fault.',
  });
  smpsGroup.add(xfBody);

  const capBodyMat = track(
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.32, metalness: 0.55 })
  );
  [-1.68, -1.5, -0.72, -0.56].forEach((cx, i) => {
    const cap = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.065, 0.065, i < 2 ? 0.24 : 0.16, 20)),
      capBodyMat
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.set(cx, i < 2 ? 0.35 : -0.25, i < 2 ? 0.12 : 0.09);
    tagMesh(cap, 'smps', capBodyMat, {
      componentName: '105°C Electrolytic Filter Capacitors',
      materialName: 'Aluminum Can + PVC Heat-Shrink Sleeve',
      finishSummary: 'Brushed Vent-Top Metallic Shell',
      inspectionTip: 'Bulging or dried caps cause delayed startup, flickering, or dead TV state.',
    });
    smpsGroup.add(cap);
  });

  const heatsinkMat = track(
    new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.22, metalness: 0.92 })
  );
  const finGeos: THREE.BufferGeometry[] = [];
  for (let f = 0; f < 5; f++) {
    finGeos.push(
      new THREE.BoxGeometry(0.55, 0.025, 0.14).translate(-1.15, -0.34 + f * 0.055, 0.08)
    );
  }
  const smpsHeatsink = new THREE.Mesh(track(mergeGeometries(finGeos)!), heatsinkMat);
  tagMesh(smpsHeatsink, 'smps', heatsinkMat, {
    componentName: 'Power MOSFET Finned Heatsink',
    materialName: 'Extruded 6063 Aluminum',
    finishSummary: 'High-Conductivity Brushed Metal',
    inspectionTip: 'Cools primary PWM MOSFETs & Schottky rectifiers; short causes blown fuse.',
  });
  smpsGroup.add(smpsHeatsink);

  const copperMat = track(
    new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.25, metalness: 0.88 })
  );
  const choke = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.085, 0.032, 12, 24)),
    copperMat
  );
  choke.position.set(-1.62, -0.28, 0.07);
  tagMesh(choke, 'smps', copperMat, {
    componentName: 'EMI Line Filter Copper Toroid',
    materialName: 'Enameled Oxygen-Free Copper Wire',
    finishSummary: 'Burnished Metallic Coil',
    inspectionTip: 'Suppresses Lucknow grid voltage spikes before reaching rectifier diodes.',
  });
  smpsGroup.add(choke);

  registerGroup('smps', smpsGroup, TV_PART_SPECS[3].baseZ);

  // =========================================================================
  // 5. SMART TV MOTHERBOARD & T-CON LOGIC BOARD
  // =========================================================================
  const moboGroup = new THREE.Group();
  const moboBoardMat = track(
    new THREE.MeshStandardMaterial({ map: moboTex, roughness: 0.42, metalness: 0.14 })
  );
  const moboBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.9, 1.35, 0.03)),
    moboBoardMat
  );
  moboBoard.position.set(1.1, 0.08, 0);
  moboBoard.castShadow = true;
  moboBoard.receiveShadow = true;
  moboShadowTargets.push(moboBoard);
  tagMesh(moboBoard, 'motherboard', moboBoardMat, {
    componentName: 'Smart TV Main Logic Motherboard',
    materialName: 'Multi-Layer FR-4 Copper PCB',
    finishSummary: 'Emerald Solder-Mask · Gold Pads',
    inspectionTip: 'Houses eMMC Android/webOS flash, 1.8V/3.3V bucks & CPU; fixes logo-stuck loops.',
  });
  moboGroup.add(moboBoard);

  const socMat = track(
    new THREE.MeshStandardMaterial({ color: '#166aea', roughness: 0.24, metalness: 0.88 })
  );
  const socHeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.46, 0.11)), socMat);
  socHeat.position.set(1.05, 0.15, 0.065);
  socHeat.castShadow = true;
  socHeat.receiveShadow = true;
  moboShadowTargets.push(socHeat);
  tagMesh(socHeat, 'motherboard', socMat, {
    componentName: 'Quad-Core SoC Processor Heatsink',
    materialName: 'Blue Anodized Aluminum Alloy',
    finishSummary: 'Thermal Fin Satin Alloy',
    inspectionTip: 'Cooler bond prevents BGA solder cracks and sudden TV freezing or reboots.',
  });
  moboGroup.add(socHeat);

  const shieldMat = track(
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.2, metalness: 0.94 })
  );
  const tunerBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.42, 0.1)), shieldMat);
  tunerBox.position.set(1.75, -0.25, 0.06);
  tunerBox.castShadow = true;
  tunerBox.receiveShadow = true;
  moboShadowTargets.push(tunerBox);
  tagMesh(tunerBox, 'motherboard', shieldMat, {
    componentName: 'RF Tuner & Dual-Band Wi-Fi Shield',
    materialName: 'Nickel-Plated Stamped Steel',
    finishSummary: 'Polished EMI Isolation Can',
    inspectionTip: 'Shields Wi-Fi/Bluetooth IC; micro-soldered when TV drops wireless network.',
  });
  moboGroup.add(tunerBox);

  const portMat = track(
    new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.18, metalness: 0.92 })
  );
  for (let p = 0; p < 4; p++) {
    const port = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.08, 0.075)), portMat);
    port.position.set(1.96, 0.45 - p * 0.15, 0.05);
    port.castShadow = true;
    port.receiveShadow = true;
    moboShadowTargets.push(port);
    tagMesh(port, 'motherboard', portMat, {
      componentName: `HDMI 2.1 & USB Input Port #${p + 1}`,
      materialName: '24K Gold-Flash Phosphor Bronze Contacts',
      finishSummary: 'High-Conductivity Gold Plating',
      inspectionTip: 'Damaged HDMI ESD diodes or loose pins cause "No Signal" errors on HDMI inputs.',
    });
    moboGroup.add(port);
  }

  const tconBoard = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.34, 0.025)), moboBoardMat);
  tconBoard.position.set(0, -1.05, 0);
  tconBoard.castShadow = true;
  tconBoard.receiveShadow = true;
  moboShadowTargets.push(tconBoard);
  tagMesh(tconBoard, 'motherboard', moboBoardMat, {
    componentName: 'T-Con Display Timing Controller',
    materialName: 'High-Speed Differential FR-4 PCB',
    finishSummary: 'Fine-Pitch Timing Driver Board',
    inspectionTip: 'Generates VGH/VGL gate voltages; faulty IC causes double image or blank raster.',
  });
  moboGroup.add(tconBoard);

  const lvdsCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.75, -0.45, 0.03),
    new THREE.Vector3(0.42, -0.78, 0.09),
    new THREE.Vector3(0.15, -1.02, 0.03),
  ]);
  const ribbonMat = track(
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55, metalness: 0.05 })
  );
  const lvdsCable = new THREE.Mesh(
    track(new THREE.TubeGeometry(lvdsCurve, 20, 0.028, 8, false)),
    ribbonMat
  );
  lvdsCable.castShadow = true;
  lvdsCable.receiveShadow = true;
  moboShadowTargets.push(lvdsCable);
  tagMesh(lvdsCable, 'motherboard', ribbonMat, {
    componentName: 'Shielded LVDS / V-by-One Data Harness',
    materialName: 'Flexible FFC Dielectric Sleeve',
    finishSummary: 'Low-EMI Ribbon Interconnect',
    inspectionTip: 'Carries 4K video clock signals to T-Con; oxidized latches cause color distortion.',
  });
  moboGroup.add(lvdsCable);

  registerGroup('motherboard', moboGroup, TV_PART_SPECS[4].baseZ);

  // =========================================================================
  // 6. REAR CHASSIS, DUAL SPEAKERS & STEEL PEDESTAL STAND
  // =========================================================================
  const chassisGroup = new THREE.Group();
  const shellMat = track(
    new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.62, metalness: 0.25 })
  );
  const rearShell = new THREE.Mesh(
    track(new THREE.BoxGeometry(tvW - 0.06, tvH - 0.06, 0.06)),
    shellMat
  );
  rearShell.castShadow = true;
  rearShell.receiveShadow = true;
  tagMesh(rearShell, 'chassis', shellMat, {
    componentName: 'Stamped Rear Backplane Chassis',
    materialName: 'Powder-Coated Galvanized Steel',
    finishSummary: 'Matte Structural Metal Shell',
    inspectionTip: 'Acts as rigid heat sink & VESA wall-mount structural anchor.',
  });
  chassisGroup.add(rearShell);

  const coverMat = track(
    new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.72, metalness: 0.15 })
  );
  const rearBay = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 2.0, 0.09)), coverMat);
  rearBay.position.set(0, -0.15, -0.06);
  tagMesh(rearBay, 'chassis', coverMat, {
    componentName: 'Vented Rear Electronics Cover',
    materialName: 'Flame-Retardant ABS-PC Polymer',
    finishSummary: 'Textured Matte Thermal Venting',
    inspectionTip: 'Provides passive airflow over SMPS and SoC heatsinks.',
  });
  chassisGroup.add(rearBay);

  const spkMat = track(
    new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.48, metalness: 0.45 })
  );
  [-1.55, 1.55].forEach((sx, sIdx) => {
    const spk = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.34, 0.08)), spkMat);
    spk.position.set(sx, -1.2, 0.02);
    tagMesh(spk, 'chassis', spkMat, {
      componentName: `Stereo Acoustic Enclosure (${sIdx === 0 ? 'Left' : 'Right'})`,
      materialName: 'Damped Acoustic Polymer Housing',
      finishSummary: 'Bass-Ported Speaker Module',
      inspectionTip: 'Torn diaphragm cones cause buzzing audio; swapped with OEM impedance drivers.',
    });
    chassisGroup.add(spk);

    const cone = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.11, 0.06, 0.04, 18)),
      copperMat
    );
    cone.rotation.x = Math.PI / 2;
    cone.position.set(sx, -1.2, 0.06);
    tagMesh(cone, 'chassis', copperMat, {
      componentName: 'Neodymium Speaker Voice Coil',
      materialName: 'Copper Voice Coil + Ferrite Magnet',
      finishSummary: 'High-Sensitivity Driver Cone',
      inspectionTip: 'Checked for audio amplifier IC distortion and blown voice coils.',
    });
    chassisGroup.add(cone);
  });

  const standMat = track(
    new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.2, metalness: 0.92 })
  );
  const neck = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.65, 0.12)), standMat);
  neck.position.set(0, -1.62, -0.06);
  neck.castShadow = true;
  tagMesh(neck, 'chassis', standMat, {
    componentName: 'Reinforced Pedestal Neck',
    materialName: 'Die-Cast Brushed Aluminum',
    finishSummary: 'Satin Structural Metal',
    inspectionTip: 'Supports 43" to 75" weight balance cleanly on table mounts.',
  });
  chassisGroup.add(neck);

  const footBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.06, 0.72)), standMat);
  footBase.position.set(0, -1.92, 0.08);
  footBase.castShadow = true;
  tagMesh(footBase, 'chassis', standMat, {
    componentName: 'Grounded Table Pedestal Base',
    materialName: 'Brushed Steel Load Plate',
    finishSummary: 'Low-Center-of-Gravity Alloy Foot',
    inspectionTip: 'Removable when installing swivel VESA wall-mount brackets.',
  });
  chassisGroup.add(footBase);

  registerGroup('chassis', chassisGroup, TV_PART_SPECS[5].baseZ);

  return {
    root,
    groups,
    materialsByPart,
    ledEmissives,
    ledDiodeMat: diodeMat,
    ledShadowTargets,
    moboShadowTargets,
    contactShadowMat: shadowMat,
    hitTargets,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
