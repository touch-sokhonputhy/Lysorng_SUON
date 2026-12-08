import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  computeDivisionNodes3D,
  getArchCameraTarget,
  type ArchCameraPreset,
  type DivisionNode3D,
  type ThemeMode,
} from '../../utils/portfolioLogic';

export interface Architecture3DSceneProps {
  theme: ThemeMode;
  cameraPreset: ArchCameraPreset;
  selectedDivisionId: string | null;
  onSelectDivision: (division: DivisionNode3D | null) => void;
  isVisible: boolean;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
  autoOrbit: boolean;
  isPlaying?: boolean;
  flowSpeed?: 1 | 2;
  burstTrigger?: number;
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();

/**
 * Procedural Studio Environment Map (PMREM) with 4 Studio Softboxes
 * for realistic PBR metallic & glass reflections (from power_platform_finance_bi_3d_ecosystem__1__).
 */
function StudioSoftboxEnv() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b1120);

    const softboxes: { color: number; pos: [number, number, number]; scale: [number, number, number] }[] = [
      { color: 0xffffff, pos: [0, 12, 6], scale: [18, 8, 1] },
      { color: 0x10b981, pos: [-12, 4, 4], scale: [10, 10, 1] },
      { color: 0xe2e8f0, pos: [12, 6, -4], scale: [12, 8, 1] },
      { color: 0x059669, pos: [0, -8, 8], scale: [14, 6, 1] },
    ];

    const disposables: { geo: THREE.BufferGeometry; mat: THREE.Material }[] = [];

    for (const sb of softboxes) {
      const geo = new THREE.PlaneGeometry(1, 1);
      const mat = new THREE.MeshBasicMaterial({ color: sb.color, side: THREE.DoubleSide });
      const box = new THREE.Mesh(geo, mat);
      box.position.set(...sb.pos);
      box.scale.set(...sb.scale);
      box.lookAt(0, 0, 0);
      envScene.add(box);
      disposables.push({ geo, mat });
    }

    const envRenderTarget = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envRenderTarget.texture;

    for (const d of disposables) {
      d.geo.dispose();
      d.mat.dispose();
    }
    pmremGenerator.dispose();

    return () => {
      scene.environment = null;
      envRenderTarget.dispose();
    };
  }, [gl, scene]);

  return null;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * High-DPI 1600x1000 Main Power BI Dashboard Texture with 4 KPI Metric Cards Row
 * + 8 Real Comin Asia Division Labels (from power_platform_finance_bi_3d_ecosystem__1__).
 */
function createMainPowerBITexture(
  nodes: DivisionNode3D[],
  selectedDivisionId: string | null,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep Matte Slate Glass Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 1600, 1000);
    bgGrad.addColorStop(0, 'rgba(13, 19, 33, 0.96)');
    bgGrad.addColorStop(0.5, 'rgba(17, 24, 39, 0.95)');
    bgGrad.addColorStop(1, 'rgba(9, 13, 22, 0.98)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1600, 1000);

    // Subtle Vertical Architectural Grid Pattern
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < 1600; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1000);
      ctx.stroke();
    }

    // Outer Luminous Emerald Frame
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.65)';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 1576, 976);

    // Top Header Bar
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 50px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('POWER BI', 64, 92);

    // Vertical Divider
    ctx.fillStyle = '#334155';
    ctx.fillRect(345, 50, 3, 48);

    ctx.fillStyle = '#34D399';
    ctx.font = '700 28px Inter, system-ui, sans-serif';
    ctx.fillText('ENTERPRISE FINANCE & BI DIVISION', 375, 88);

    // Corporate Status Pill Top Right
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    drawRoundedRect(ctx, 1085, 44, 450, 58, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 22px Inter, system-ui, sans-serif';
    ctx.fillText('POWER PLATFORM • LIVE TELEMETRY', 1115, 80);

    // KPI Metric Cards Row (Verified Portfolio Metrics + Executive Telemetry)
    const drawKpiCard = (
      x: number,
      y: number,
      w: number,
      h: number,
      label: string,
      value: string,
      delta: string,
      highlight: boolean
    ) => {
      ctx.fillStyle = highlight ? 'rgba(6, 78, 59, 0.45)' : 'rgba(30, 41, 59, 0.52)';
      drawRoundedRect(ctx, x, y, w, h, 16);
      ctx.fill();
      ctx.strokeStyle = highlight ? '#10B981' : 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 20px Inter, system-ui, sans-serif';
      ctx.fillText(label, x + 26, y + 40);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 42px Inter, system-ui, sans-serif';
      ctx.fillText(value, x + 26, y + 92);

      ctx.fillStyle = highlight ? '#34D399' : '#E2E8F0';
      ctx.font = '700 20px Inter, system-ui, sans-serif';
      ctx.fillText(delta, x + 26, y + 126);
    };

    drawKpiCard(64, 138, 345, 145, 'FORMS DIGITIZED', '36 Forms', '▲ 8 EPC Divisions', true);
    drawKpiCard(435, 138, 345, 145, 'REPORTING TIME', '-75% Cut', '▲ Multi-Entity BI', false);
    drawKpiCard(806, 138, 345, 145, 'STUDENTS TRAINED', '3,000+', '● IFA & Corporate', false);
    drawKpiCard(1177, 138, 358, 145, 'ACCA / FIA & SAP', 'FA1 + API', '✓ Verified Ledger', true);

    // Chart Plot Reference Grid Lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const y = 365 + i * 125;
      ctx.beginPath();
      ctx.moveTo(64, y);
      ctx.lineTo(1535, y);
      ctx.stroke();
    }

    // X-Axis Labels (8 Comin Asia Divisions)
    ctx.textAlign = 'center';
    nodes.forEach((node, idx) => {
      const isSel = selectedDivisionId === node.id;
      ctx.fillStyle = isSel ? '#34D399' : '#94A3B8';
      ctx.font = isSel ? '800 25px Inter, system-ui, sans-serif' : '700 22px Inter, system-ui, sans-serif';
      ctx.fillText(node.shortCode, 175 + idx * 178, 932);
    });

    const activeNode = nodes.find((n) => n.id === selectedDivisionId);
    ctx.fillStyle = '#34D399';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      activeNode
        ? `ACTIVE DIVISION: ${activeNode.name.toUpperCase()} • ${activeNode.metricBadge} • SAP B1 SERVICE LAYER`
        : '8 DIVISIONS INTEGRATED • POWER APPS + AUTOMATE + SHAREPOINT + SAP B1 SERVICE LAYER',
      800,
      972
    );
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

type AppTileIconType = 'powerbi' | 'powerapps' | 'automate' | 'dataverse' | 'acca' | 'forecast';

/**
 * High-DPI 512x512 App Tile Texture with crisp vector icon emblems
 * (from power_platform_finance_bi_3d_ecosystem__1__).
 */
function createAppTileTexture(
  iconType: AppTileIconType,
  title: string,
  subtitle: string,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, 'rgba(20, 29, 47, 0.96)');
    grad.addColorStop(1, 'rgba(9, 13, 22, 0.98)');
    ctx.fillStyle = grad;
    drawRoundedRect(ctx, 18, 18, 476, 476, 72);
    ctx.fill();

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.save();
    ctx.translate(256, 185);
    if (iconType === 'powerbi') {
      ctx.fillStyle = '#64748B';
      drawRoundedRect(ctx, -65, -20, 32, 90, 8);
      ctx.fill();
      ctx.fillStyle = '#E2E8F0';
      drawRoundedRect(ctx, -16, -50, 32, 120, 8);
      ctx.fill();
      ctx.fillStyle = '#10B981';
      drawRoundedRect(ctx, 33, -80, 32, 150, 8);
      ctx.fill();
    } else if (iconType === 'powerapps') {
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#10B981';
      drawRoundedRect(ctx, -55, -55, 75, 75, 14);
      ctx.fill();
      ctx.fillStyle = '#F8FAFC';
      drawRoundedRect(ctx, -15, -15, 75, 75, 14);
      ctx.fill();
    } else if (iconType === 'automate') {
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-60, -45);
      ctx.lineTo(15, -45);
      ctx.lineTo(65, 0);
      ctx.lineTo(15, 45);
      ctx.lineTo(-60, 45);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.stroke();
    } else if (iconType === 'dataverse') {
      const pts: [number, number][] = [
        [0, 0],
        [-58, -42],
        [58, -42],
        [-58, 42],
        [58, 42],
      ];
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 8;
      pts.slice(1).forEach(([nx, ny]) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(nx, ny);
        ctx.stroke();
      });
      pts.forEach(([nx, ny], idx) => {
        ctx.fillStyle = idx === 0 ? '#10B981' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(nx, ny, idx === 0 ? 22 : 15, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (iconType === 'acca') {
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 10;
      ctx.strokeRect(-58, -58, 116, 116);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 44px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ACCA', 0, 16);
    } else if (iconType === 'forecast') {
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-60, 40);
      ctx.lineTo(-20, 0);
      ctx.lineTo(15, 22);
      ctx.lineTo(60, -42);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(28, -42);
      ctx.lineTo(60, -42);
      ctx.lineTo(60, -10);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 42px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 355);

    ctx.fillStyle = accentColor;
    ctx.font = '700 28px Inter, system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 408);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createRoundedBoxShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x, y + r);
  shape.lineTo(x, y + h - r);
  shape.quadraticCurveTo(x, y + h, x + r, y + h);
  shape.lineTo(x + w - r, y + h);
  shape.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
  shape.lineTo(x + w, y + r);
  shape.quadraticCurveTo(x + w, y, x + w - r, y);
  shape.lineTo(x + r, y);
  shape.quadraticCurveTo(x, y, x, y + r);
  return shape;
}

/**
 * Software-WebGL frame pacer (afterDraw fenceSync) for headless Chromium safety.
 */
function SoftwareArchPacer({
  active,
  triggerKey,
}: {
  active: boolean;
  triggerKey: string;
}) {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let framesRemaining = 10;
    let timerId = 0;

    const step = () => {
      if (cancelled || framesRemaining <= 0) return;
      framesRemaining -= 1;
      invalidate();
      const context = gl.getContext() as WebGL2RenderingContext;
      if (typeof context.fenceSync === 'function') {
        const sync = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
        context.flush();
        const poll = () => {
          if (cancelled) {
            if (sync) context.deleteSync(sync);
            return;
          }
          const st = sync ? context.getSyncParameter(sync, context.SYNC_STATUS) : context.SIGNALED;
          if (st === context.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) context.deleteSync(sync);
            timerId = window.setTimeout(step, 80);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(step, 85);
      }
    };

    step();
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [active, triggerKey, gl, invalidate]);

  return null;
}

/**
 * Precision-Machined Interlocking Gear with Emerald Bearing Torus Ring
 * (from power_platform_finance_bi_3d_ecosystem__1__).
 */
function PrecisionGear({
  gearRef,
  position,
  radius,
  teeth,
  thickness,
  colorHex,
  emissiveHex,
}: {
  gearRef: React.RefObject<THREE.Group | null>;
  position: [number, number, number];
  radius: number;
  teeth: number;
  thickness: number;
  colorHex: string;
  emissiveHex: string;
}) {
  const toothPositions = useMemo(() => {
    return Array.from({ length: teeth }, (_, i) => {
      const angle = (i / teeth) * Math.PI * 2;
      return {
        angle,
        x: Math.cos(angle) * radius * 0.88,
        y: Math.sin(angle) * radius * 0.88,
      };
    });
  }, [radius, teeth]);

  return (
    <group ref={gearRef} position={position}>
      {/* Outer Machined Rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.8, radius * 0.8, thickness, 32]} />
        <meshStandardMaterial
          color={colorHex}
          emissive={emissiveHex}
          emissiveIntensity={0.25}
          roughness={0.2}
          metalness={0.9}
        />
      </mesh>

      {/* Matte Black Inner Core */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.36, radius * 0.36, thickness + 0.04, 24]} />
        <meshStandardMaterial color="#090D16" roughness={0.35} metalness={0.92} />
      </mesh>

      {/* Luminous Emerald Bearing Ring */}
      <mesh position={[0, 0, thickness * 0.52]}>
        <torusGeometry args={[radius * 0.38, 0.025, 12, 28]} />
        <meshStandardMaterial
          color="#10B981"
          emissive="#10B981"
          emissiveIntensity={0.9}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Precision Gear Teeth */}
      {toothPositions.map((t, i) => (
        <mesh key={i} position={[t.x, t.y, 0]} rotation={[0, 0, t.angle]}>
          <boxGeometry args={[radius * 0.25, radius * 0.26, thickness]} />
          <meshStandardMaterial
            color={colorHex}
            emissive={emissiveHex}
            emissiveIntensity={0.25}
            roughness={0.2}
            metalness={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

const TILE_CONFIGS: {
  icon: AppTileIconType;
  title: string;
  sub: string;
  pos: [number, number, number];
  accent: string;
}[] = [
  {
    icon: 'powerbi',
    title: 'POWER BI',
    sub: 'DAX & Reporting',
    pos: [-2.15, 3.55, 0.22],
    accent: '#34D399',
  },
  {
    icon: 'powerapps',
    title: 'POWER APPS',
    sub: '36 Digital Forms',
    pos: [-0.72, 3.72, 0.25],
    accent: '#10B981',
  },
  {
    icon: 'automate',
    title: 'AUTOMATE',
    sub: 'Cloud Workflows',
    pos: [0.72, 3.72, 0.25],
    accent: '#34D399',
  },
  {
    icon: 'dataverse',
    title: 'SAP B1 API',
    sub: 'Service Layer',
    pos: [2.15, 3.55, 0.22],
    accent: '#E2E8F0',
  },
  {
    icon: 'acca',
    title: 'ACCA / FIA',
    sub: 'Audit & Ledger',
    pos: [-3.95, 2.35, 0.45],
    accent: '#10B981',
  },
  {
    icon: 'forecast',
    title: 'FORECAST BI',
    sub: '-75% Turnaround',
    pos: [3.95, 2.35, 0.45],
    accent: '#34D399',
  },
];

const BAR_BASE_HEIGHTS = [0.58, 0.92, 0.72, 1.18, 0.96, 1.46, 1.26, 1.78];
const BAR_BASE_Y = -1.35;
const BAR_START_X = -2.22;
const BAR_GAP = 0.635;

function StudioEcosystemRig({
  cameraPreset,
  selectedDivisionId,
  onSelectDivision,
  isVisible,
  isSoftwareGl,
  reducedMotion,
  autoOrbit,
  isPlaying = true,
  flowSpeed = 1,
  burstTrigger = 0,
}: Architecture3DSceneProps) {
  const { gl, camera, invalidate } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const transitioningCamRef = useRef(false);

  const mainBoardGroupRef = useRef<THREE.Group | null>(null);
  const barMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const trendNodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const floatingTileRefs = useRef<(THREE.Group | null)[]>([]);
  const primaryGearRef = useRef<THREE.Group | null>(null);
  const secondaryEmeraldGearRef = useRef<THREE.Group | null>(null);
  const tertiaryWhiteGearRef = useRef<THREE.Group | null>(null);
  const ledgerCrystalRef = useRef<THREE.Mesh | null>(null);
  const coinStackARef = useRef<THREE.Group | null>(null);
  const coinStackBRef = useRef<THREE.Group | null>(null);
  const pulseMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const dustPointsRef = useRef<THREE.Points | null>(null);
  const coreLightRef = useRef<THREE.PointLight | null>(null);

  const simTimeRef = useRef(0);
  const burstIntensityRef = useRef(0);

  const nodes = useMemo(() => computeDivisionNodes3D(2.62), []);
  const maxAniso = useMemo(() => gl.capabilities.getMaxAnisotropy() || 1, [gl]);

  // Trigger pipeline burst when burstTrigger increments
  useEffect(() => {
    if (burstTrigger > 0) {
      burstIntensityRef.current = 1.0;
      invalidate();
    }
  }, [burstTrigger, invalidate]);

  // Camera preset transition trigger
  useEffect(() => {
    transitioningCamRef.current = true;
    invalidate();
  }, [cameraPreset, selectedDivisionId, invalidate]);

  // High-DPI Main Power BI Dashboard Texture
  const boardTexture = useMemo(
    () => createMainPowerBITexture(nodes, selectedDivisionId, maxAniso),
    [nodes, selectedDivisionId, maxAniso]
  );
  useEffect(() => {
    return () => boardTexture.dispose();
  }, [boardTexture]);

  // 6 Floating Extruded Tile Textures & Shared Extruded Geometry
  const tileTextures = useMemo(
    () =>
      TILE_CONFIGS.map((cfg) =>
        createAppTileTexture(cfg.icon, cfg.title, cfg.sub, cfg.accent, maxAniso)
      ),
    [maxAniso]
  );
  useEffect(() => {
    return () => {
      tileTextures.forEach((t) => t.dispose());
    };
  }, [tileTextures]);

  const roundedTileGeo = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(createRoundedBoxShape(1.16, 1.16, 0.16), {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    });
    geo.center();
    return geo;
  }, []);
  useEffect(() => {
    return () => roundedTileGeo.dispose();
  }, [roundedTileGeo]);

  // Bottom-anchored 3D bar geometry
  const barBoxGeo = useMemo(() => {
    const g = new THREE.BoxGeometry(0.36, 1, 0.24);
    g.translate(0, 0.5, 0);
    return g;
  }, []);
  useEffect(() => {
    return () => barBoxGeo.dispose();
  }, [barBoxGeo]);

  // Smooth 3D Spline Trendline Geometry
  const trendTubeGeo = useMemo(() => {
    const pts = BAR_BASE_HEIGHTS.map(
      (h, idx) => new THREE.Vector3(BAR_START_X + idx * BAR_GAP, BAR_BASE_Y + h + 0.24, 0.34)
    );
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 64, 0.032, 12, false);
  }, []);
  useEffect(() => {
    return () => trendTubeGeo.dispose();
  }, [trendTubeGeo]);

  // 7 Fiber-Optic Glass Conduits & High-Speed Stream Pulses
  const conduitData = useMemo(() => {
    const curves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.15, 2.95, 0.2),
        new THREE.Vector3(-2.15, 2.55, 0.05),
        new THREE.Vector3(-1.35, 2.55, 0.0),
        new THREE.Vector3(-1.35, 2.88, 0.0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.72, 3.12, 0.22),
        new THREE.Vector3(-0.72, 2.75, 0.05),
        new THREE.Vector3(-0.45, 2.75, 0.0),
        new THREE.Vector3(-0.45, 2.88, 0.0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.72, 3.12, 0.22),
        new THREE.Vector3(0.72, 2.75, 0.05),
        new THREE.Vector3(0.45, 2.75, 0.0),
        new THREE.Vector3(0.45, 2.88, 0.0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.15, 2.95, 0.2),
        new THREE.Vector3(2.15, 2.55, 0.05),
        new THREE.Vector3(1.35, 2.55, 0.0),
        new THREE.Vector3(1.35, 2.88, 0.0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.65, -0.25, 0.7),
        new THREE.Vector3(-2.35, -0.25, 0.25),
        new THREE.Vector3(-2.35, 0.45, 0.05),
        new THREE.Vector3(-2.88, 0.45, 0.0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.65, 0.05, 0.65),
        new THREE.Vector3(2.35, 0.05, 0.25),
        new THREE.Vector3(2.35, 0.75, 0.05),
        new THREE.Vector3(2.88, 0.75, 0.0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1.05, 0.35),
        new THREE.Vector3(0, -0.7, 0.1),
        new THREE.Vector3(0, -0.65, 0.0),
      ]),
    ];

    const tubeGeos = curves.map((c) => new THREE.TubeGeometry(c, 36, 0.042, 10, false));
    const pulses: {
      curve: THREE.CatmullRomCurve3;
      progress: number;
      speed: number;
      isWhite: boolean;
      initialPos: [number, number, number];
    }[] = [];

    curves.forEach((curve, cIdx) => {
      for (let i = 0; i < 4; i++) {
        const progress = i / 4;
        const pt = curve.getPointAt(progress);
        pulses.push({
          curve,
          progress,
          speed: 0.26 + ((cIdx * 3 + i) % 5) * 0.03,
          isWhite: i % 2 === 0,
          initialPos: [pt.x, pt.y, pt.z],
        });
      }
    });

    return { tubeGeos, pulses };
  }, []);

  useEffect(() => {
    return () => {
      conduitData.tubeGeos.forEach((g) => g.dispose());
    };
  }, [conduitData]);

  // Ambient Floating Data Dust
  const dustGeo = useMemo(() => {
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      positions[i * 3] = (r1 - 0.5) * 20;
      positions[i * 3 + 1] = (r2 - 0.25) * 11;
      positions[i * 3 + 2] = (r3 - 0.5) * 15;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);
  useEffect(() => {
    return () => dustGeo.dispose();
  }, [dustGeo]);

  // Coin Stacks Configuration (Left Wing)
  const coinStacks = useMemo(
    () => [
      { id: 'stackA', x: -0.55, z: 0.15, count: 8, isEmerald: true },
      { id: 'stackB', x: 0.32, z: 0.42, count: 6, isEmerald: false },
      { id: 'stackC', x: 0.15, z: -0.45, count: 10, isEmerald: true },
    ],
    []
  );

  // Demand-driven continuous request loop for hardware WebGL when visible
  useEffect(() => {
    if (!isVisible || isSoftwareGl || reducedMotion || !isPlaying) return;
    let rafId = 0;
    const tick = () => {
      invalidate();
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isVisible, isSoftwareGl, reducedMotion, isPlaying, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);

    // Smooth camera preset interpolation
    if (transitioningCamRef.current && controlsRef.current) {
      const targetRig = getArchCameraTarget(cameraPreset);
      _camPos.set(...targetRig.position);
      _camTarget.set(...targetRig.target);

      const lerpAlpha = isSoftwareGl || reducedMotion ? 0.48 : 1 - Math.exp(-6.5 * dt);
      camera.position.lerp(_camPos, lerpAlpha);
      controlsRef.current.target.lerp(_camTarget, lerpAlpha);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(_camPos) < 0.03 &&
        controlsRef.current.target.distanceTo(_camTarget) < 0.03
      ) {
        camera.position.copy(_camPos);
        controlsRef.current.target.copy(_camTarget);
        controlsRef.current.update();
        transitioningCamRef.current = false;
      } else {
        invalidate();
      }
    }

    if (burstIntensityRef.current > 0) {
      burstIntensityRef.current = Math.max(0, burstIntensityRef.current - dt * 0.85);
    }

    const activePlay = isPlaying && !reducedMotion;
    const speedMult = activePlay ? flowSpeed + burstIntensityRef.current * 3.4 : 0;
    simTimeRef.current += dt * speedMult;
    const t = simTimeRef.current;

    // Subtle Hover on Main Power BI Dashboard
    if (mainBoardGroupRef.current) {
      mainBoardGroupRef.current.position.y = 1.12 + (activePlay ? Math.sin(t * 1.35) * 0.045 : 0);
    }

    // Animate 3D Extruded Power BI Bars & Trendline Spheres
    for (let i = 0; i < BAR_BASE_HEIGHTS.length; i++) {
      const baseH = BAR_BASE_HEIGHTS[i];
      const node = nodes[i];
      const isSel = selectedDivisionId === node?.id;
      const wave = activePlay ? Math.sin(t * 2.1 + i * 0.6) * 0.13 : 0;
      const boost = burstIntensityRef.current * 0.24 + (isSel ? 0.18 : 0);
      const h = Math.max(0.24, baseH + wave + boost);

      const barMesh = barMeshRefs.current[i];
      if (barMesh) {
        barMesh.scale.y = h;
      }
      const sphereMesh = trendNodeRefs.current[i];
      if (sphereMesh) {
        sphereMesh.position.y = BAR_BASE_Y + h + 0.24;
        const pulse =
          1 +
          (activePlay ? Math.sin(t * 4 + i) * 0.18 : 0) +
          burstIntensityRef.current * 0.45 +
          (isSel ? 0.25 : 0);
        sphereMesh.scale.setScalar(pulse);
      }
    }

    // Float 6 Glassmorphic App Tiles
    for (let i = 0; i < TILE_CONFIGS.length; i++) {
      const tileGroup = floatingTileRefs.current[i];
      if (tileGroup) {
        tileGroup.position.y =
          TILE_CONFIGS[i].pos[1] + (activePlay ? Math.sin(t * 1.75 + i * 0.95) * 0.08 : 0);
      }
    }

    // Rotate Precision-Machined Interlocking Gears
    if (primaryGearRef.current) {
      primaryGearRef.current.rotation.z -= dt * 0.72 * speedMult;
    }
    if (secondaryEmeraldGearRef.current) {
      secondaryEmeraldGearRef.current.rotation.z += dt * 0.98 * speedMult;
    }
    if (tertiaryWhiteGearRef.current) {
      tertiaryWhiteGearRef.current.rotation.z += dt * 1.12 * speedMult;
    }

    // Rotate & Hover Financial Ledger Crystal + Coin Stacks
    if (ledgerCrystalRef.current) {
      ledgerCrystalRef.current.rotation.y += dt * 0.85 * speedMult;
      ledgerCrystalRef.current.position.y = 1.85 + (activePlay ? Math.sin(t * 1.8) * 0.09 : 0);
    }
    if (coinStackARef.current) {
      coinStackARef.current.rotation.y = activePlay ? Math.sin(t * 0.7) * 0.12 : 0;
    }
    if (coinStackBRef.current) {
      coinStackBRef.current.rotation.y = activePlay ? -Math.sin(t * 0.7) * 0.12 : 0;
    }

    // Advance Fiber-Optic Conduit Pulses
    for (let i = 0; i < conduitData.pulses.length; i++) {
      const p = conduitData.pulses[i];
      const mesh = pulseMeshRefs.current[i];
      if (mesh) {
        if (speedMult > 0) {
          p.progress = (p.progress + dt * p.speed * speedMult) % 1;
        }
        const pt = p.curve.getPointAt(p.progress);
        mesh.position.copy(pt);
        mesh.scale.setScalar(1 + burstIntensityRef.current * 0.85);
      }
    }

    if (dustPointsRef.current) {
      dustPointsRef.current.rotation.y = t * 0.035;
    }

    if (coreLightRef.current) {
      coreLightRef.current.intensity =
        3.4 + (activePlay ? Math.sin(t * 2.4) * 0.55 : 0) + burstIntensityRef.current * 3.8;
    }
  });

  return (
    <>
      <color attach="background" args={['#090D16']} />
      <fogExp2 attach="fog" args={['#090D16', 0.026]} />
      <StudioSoftboxEnv />

      {/* Studio Three-Point & Emerald Rim Lighting */}
      <hemisphereLight args={['#F8FAFC', '#0F172A', 0.65]} />
      <directionalLight position={[7, 13, 9]} intensity={1.85} color="#FFFFFF" />
      <pointLight
        ref={coreLightRef}
        position={[0, 2.2, 2.2]}
        intensity={3.6}
        distance={20}
        color="#10B981"
      />
      <directionalLight position={[-8, 5, -7]} intensity={1.15} color="#34D399" />

      {/* Studio Reflective Floor & Architectural Grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.35, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial color="#090D16" roughness={0.24} metalness={0.82} />
      </mesh>
      <gridHelper args={[36, 36, '#10B981', '#1E293B']} position={[0, -2.34, 0]} />

      {/* Frosted Glass Architectural Backdrop Partition */}
      <mesh position={[0, 1.4, -2.4]}>
        <boxGeometry args={[14, 7.5, 0.14]} />
        <meshPhysicalMaterial
          color="#1E293B"
          roughness={0.18}
          metalness={0.2}
          transmission={isSoftwareGl ? 0 : 0.45}
          transparent
          opacity={0.32}
        />
      </mesh>

      {/* Executive Matte-Black & Brushed-Steel Workstation Console */}
      <group position={[0, -1.75, 0.45]}>
        {/* Pedestal */}
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.68, 1.15, 1.2, 36]} />
          <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.85} />
        </mesh>

        {/* Brushed Steel & Matte Black Desk Surface */}
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[6.2, 0.16, 2.25]} />
          <meshStandardMaterial color="#1E293B" roughness={0.22} metalness={0.88} />
        </mesh>

        {/* Crisp White Top Inlay */}
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[5.95, 0.03, 2.0]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.3} metalness={0.2} />
        </mesh>

        {/* Emerald LED Edge Strip */}
        <mesh position={[0, 0.49, 0]}>
          <boxGeometry args={[6.26, 0.045, 2.31]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#10B981"
            emissiveIntensity={1.1}
            roughness={0.2}
          />
        </mesh>

        {/* Executive Command Tablet on Desk */}
        <mesh
          position={[0, 0.72, 0.18]}
          rotation={[0.22, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            burstIntensityRef.current = 1.0;
            invalidate();
          }}
        >
          <boxGeometry args={[1.9, 0.07, 1.25]} />
          <meshStandardMaterial color="#090D16" roughness={0.18} metalness={0.92} />
        </mesh>
        <mesh position={[0, 0.76, 0.17]} rotation={[-Math.PI / 2 + 0.22, 0, 0]}>
          <planeGeometry args={[1.76, 1.12]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#059669"
            emissiveIntensity={0.55}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* Central Power BI Glassmorphic Dashboard & Extruded 3D Chart */}
      <group ref={mainBoardGroupRef} position={[0, 1.12, 0]}>
        {/* Main Glass Panel with High-DPI Power BI Canvas Texture */}
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelectDivision(null);
          }}
        >
          <boxGeometry args={[5.75, 3.55, 0.12]} />
          <meshPhysicalMaterial
            map={boardTexture}
            color="#FFFFFF"
            roughness={0.14}
            metalness={0.08}
            clearcoat={0.65}
            transparent
            opacity={0.98}
          />
        </mesh>

        {/* Brushed Aluminum Bezel Frame */}
        <mesh position={[0, 0, -0.04]}>
          <boxGeometry args={[5.91, 3.71, 0.08]} />
          <meshStandardMaterial color="#64748B" roughness={0.22} metalness={0.9} />
        </mesh>

        {/* 3D Extruded Financial Bars (Alternating Crisp White & Luminous Emerald) */}
        {BAR_BASE_HEIGHTS.map((h, idx) => {
          const node = nodes[idx];
          const isSelected = selectedDivisionId === node?.id;
          const isEmerald = idx % 2 === 1 || idx === BAR_BASE_HEIGHTS.length - 1 || isSelected;
          return (
            <mesh
              key={node?.id ?? idx}
              ref={(el) => {
                barMeshRefs.current[idx] = el;
              }}
              geometry={barBoxGeo}
              position={[BAR_START_X + idx * BAR_GAP, BAR_BASE_Y, 0.18]}
              scale={[1, h, 1]}
              onClick={(e) => {
                e.stopPropagation();
                if (node) {
                  onSelectDivision(isSelected ? null : node);
                }
                burstIntensityRef.current = 0.85;
                invalidate();
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <meshPhysicalMaterial
                color={isSelected ? '#34D399' : isEmerald ? '#10B981' : '#F8FAFC'}
                emissive={isSelected ? '#10B981' : isEmerald ? '#059669' : '#334155'}
                emissiveIntensity={isSelected ? 0.85 : isEmerald ? 0.52 : 0.18}
                roughness={0.18}
                metalness={0.35}
                clearcoat={0.8}
              />
            </mesh>
          );
        })}

        {/* Smooth 3D Spline Trendline & Data Spheres */}
        <mesh geometry={trendTubeGeo}>
          <meshStandardMaterial
            color="#34D399"
            emissive="#10B981"
            emissiveIntensity={1.4}
            roughness={0.1}
          />
        </mesh>

        {BAR_BASE_HEIGHTS.map((h, idx) => (
          <mesh
            key={`trend-node-${idx}`}
            ref={(el) => {
              trendNodeRefs.current[idx] = el;
            }}
            position={[BAR_START_X + idx * BAR_GAP, BAR_BASE_Y + h + 0.24, 0.34]}
          >
            <sphereGeometry args={[0.068, 18, 18]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#10B981"
              emissiveIntensity={1.5}
              roughness={0.15}
            />
          </mesh>
        ))}
      </group>

      {/* 6 Floating Glassmorphic App Tiles (Power BI, Power Apps, Automate, SAP B1 API, ACCA/FIA, Forecast BI) */}
      {TILE_CONFIGS.map((cfg, idx) => (
        <group
          key={cfg.title}
          ref={(el) => {
            floatingTileRefs.current[idx] = el;
          }}
          position={cfg.pos}
          onClick={(e) => {
            e.stopPropagation();
            burstIntensityRef.current = 1.0;
            invalidate();
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh geometry={roundedTileGeo}>
            <meshPhysicalMaterial
              color="#1E293B"
              roughness={0.18}
              metalness={0.75}
              clearcoat={1.0}
            />
          </mesh>
          <mesh position={[0, 0, 0.085]}>
            <planeGeometry args={[1.1, 1.1]} />
            <meshBasicMaterial map={tileTextures[idx]} transparent />
          </mesh>
        </group>
      ))}

      {/* Left Wing: Photorealistic Finance Coins & Crystalline Ledger Octahedron */}
      <group
        position={[-3.75, -1.25, 0.85]}
        onClick={(e) => {
          e.stopPropagation();
          const finNode = nodes.find((n) => n.id === 'fin') ?? nodes[0] ?? null;
          onSelectDivision(finNode);
          burstIntensityRef.current = 1.0;
          invalidate();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {coinStacks.map((st, sIdx) => (
          <group
            key={st.id}
            ref={sIdx === 0 ? coinStackARef : sIdx === 1 ? coinStackBRef : undefined}
            position={[st.x, 0, st.z]}
          >
            {Array.from({ length: st.count }, (_, cIdx) => (
              <mesh key={cIdx} position={[0, cIdx * 0.115, 0]}>
                <cylinderGeometry args={[0.42, 0.42, 0.095, 36]} />
                <meshStandardMaterial
                  color={st.isEmerald ? '#10B981' : '#F8FAFC'}
                  emissive={st.isEmerald ? '#064E3B' : '#1E293B'}
                  emissiveIntensity={0.3}
                  roughness={0.18}
                  metalness={0.92}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Floating Crystalline Emerald Octahedron (ACCA / IFRS Ledger Core) */}
        <mesh ref={ledgerCrystalRef} position={[-0.1, 1.85, 0.1]}>
          <octahedronGeometry args={[0.58, 0]} />
          <meshPhysicalMaterial
            color="#10B981"
            emissive="#059669"
            emissiveIntensity={0.35}
            roughness={0.08}
            metalness={0.15}
            transmission={isSoftwareGl ? 0 : 0.65}
            transparent
            opacity={isSoftwareGl ? 0.78 : 1}
            thickness={0.8}
            ior={1.5}
          />
        </mesh>
      </group>

      {/* Right Wing: Precision-Machined Interlocking Power Automate Gears */}
      <group
        position={[3.8, -0.45, 0.75]}
        onClick={(e) => {
          e.stopPropagation();
          burstIntensityRef.current = 1.0;
          invalidate();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <PrecisionGear
          gearRef={primaryGearRef}
          position={[0, 0.48, 0]}
          radius={0.78}
          teeth={12}
          thickness={0.2}
          colorHex="#94A3B8"
          emissiveHex="#1E293B"
        />
        <PrecisionGear
          gearRef={secondaryEmeraldGearRef}
          position={[-0.88, -0.35, 0.08]}
          radius={0.54}
          teeth={9}
          thickness={0.2}
          colorHex="#10B981"
          emissiveHex="#059669"
        />
        <PrecisionGear
          gearRef={tertiaryWhiteGearRef}
          position={[0.78, -0.45, -0.05]}
          radius={0.46}
          teeth={8}
          thickness={0.18}
          colorHex="#F8FAFC"
          emissiveHex="#334155"
        />
      </group>

      {/* 7 Fiber-Optic Glass Conduits & High-Speed Data Stream Pulses */}
      {conduitData.tubeGeos.map((geo, idx) => (
        <mesh key={`conduit-${idx}`} geometry={geo}>
          <meshPhysicalMaterial
            color="#10B981"
            emissive="#059669"
            emissiveIntensity={0.3}
            transparent
            opacity={0.34}
            roughness={0.08}
          />
        </mesh>
      ))}

      {conduitData.pulses.map((p, idx) => (
        <mesh
          key={`pulse-${idx}`}
          ref={(el) => {
            pulseMeshRefs.current[idx] = el;
          }}
          position={p.initialPos}
        >
          <sphereGeometry args={[0.052, 12, 12]} />
          <meshBasicMaterial color={p.isWhite ? '#FFFFFF' : '#34D399'} />
        </mesh>
      ))}

      {/* Ambient Floating Data Dust */}
      <points ref={dustPointsRef} geometry={dustGeo}>
        <pointsMaterial color="#34D399" size={0.05} transparent opacity={0.5} />
      </points>

      <OrbitControls
        ref={controlsRef}
        enableZoom
        minDistance={4.4}
        maxDistance={18.5}
        enablePan={false}
        enableDamping={!isSoftwareGl}
        dampingFactor={0.065}
        autoRotate={autoOrbit && !isSoftwareGl && !reducedMotion && isPlaying}
        autoRotateSpeed={0.45}
        minPolarAngle={0.32}
        maxPolarAngle={Math.PI / 1.85}
        onStart={() => {
          transitioningCamRef.current = false;
        }}
        onChange={() => invalidate()}
      />
    </>
  );
}

export default function Architecture3DScene(props: Architecture3DSceneProps) {
  const {
    isSoftwareGl,
    isVisible,
    reducedMotion,
    theme,
    cameraPreset,
    selectedDivisionId,
    burstTrigger = 0,
  } = props;

  return (
    <Canvas
      dpr={isSoftwareGl ? 1 : [1, 2]}
      frameloop="demand"
      camera={{ position: [0, 2.35, 11.4], fov: 42, near: 0.1, far: 100 }}
      gl={{
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.22,
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <StudioEcosystemRig {...props} />
      {isSoftwareGl && isVisible && !reducedMotion && (
        <SoftwareArchPacer
          active
          triggerKey={`${theme}-${cameraPreset}-${selectedDivisionId ?? 'all'}-${burstTrigger}`}
        />
      )}
    </Canvas>
  );
}
