import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  getIllustrativeScenarioData,
  getScenarioCameraTarget,
  getScenarioMacroSummary,
  type ScenarioCameraPreset,
  type ScenarioKey,
  type ThemeMode,
} from '../../utils/portfolioLogic';

export interface SelectedScenarioCell {
  key: string;
  dimension: string;
  metricName: string;
  metricLabel: string;
  scorecardWeight: string;
  thresholdRule: string;
  yearLabel: string;
  value: number;
  scenario: ScenarioKey;
}

interface ScenarioSurface3DProps {
  scenario: ScenarioKey;
  theme: ThemeMode;
  cameraPreset: ScenarioCameraPreset;
  showRibbons: boolean;
  autoOrbit: boolean;
  selectedCellKey: string | null;
  onSelectCell: (cell: SelectedScenarioCell | null) => void;
  isVisible: boolean;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
  burstTrigger?: number;
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();

function StudioEnv() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    room.dispose();
    pmrem.dispose();
    return () => {
      scene.environment = null;
      envRT.dispose();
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

function getScenarioAccentPalette(scenario: ScenarioKey) {
  if (scenario === 'Bull') {
    return {
      primary: '#10B981',
      secondary: '#34D399',
      emissive: '#059669',
      y1: '#94A3B8',
      y2: '#34D399',
      y3: '#10B981',
    };
  }
  if (scenario === 'Bear') {
    return {
      primary: '#F97362',
      secondary: '#FBBF24',
      emissive: '#DC2626',
      y1: '#94A3B8',
      y2: '#FBBF24',
      y3: '#F97362',
    };
  }
  return {
    primary: '#10B981',
    secondary: '#38BDF8',
    emissive: '#059669',
    y1: '#94A3B8',
    y2: '#38BDF8',
    y3: '#10B981',
  };
}

function createScenarioBoardTexture(
  scenario: ScenarioKey,
  selectedCellKey: string | null,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const macro = getScenarioMacroSummary(scenario);
  const rows = getIllustrativeScenarioData(scenario);
  const palette = getScenarioAccentPalette(scenario);

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 1024, 640);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.96)');
    grad.addColorStop(0.55, 'rgba(9, 13, 22, 0.98)');
    grad.addColorStop(
      1,
      scenario === 'Bear' ? 'rgba(45, 21, 24, 0.95)' : 'rgba(16, 42, 36, 0.95)'
    );

    drawRoundedRect(ctx, 12, 12, 1000, 616, 34);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = palette.primary;
    ctx.stroke();

    drawRoundedRect(ctx, 26, 26, 972, 588, 24);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.stroke();

    // Header Bar
    ctx.fillStyle = 'rgba(30, 41, 59, 0.84)';
    drawRoundedRect(ctx, 44, 42, 936, 68, 14);
    ctx.fill();

    const dotColors = [palette.primary, palette.secondary, '#64748B'];
    dotColors.forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(78 + i * 24, 76, 7, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    ctx.font = 'bold 20px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'left';
    ctx.fillText(
      `CAMBODIA SME FORECAST · TABLE 6 (${macro.reportLabel.toUpperCase()} ${macro.growthRate})`,
      160,
      83
    );

    // Right Macro Pill
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    drawRoundedRect(ctx, 684, 54, 278, 44, 10);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = palette.primary;
    ctx.stroke();
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.secondary;
    ctx.fillText(`2027F: ${macro.rev2027} · NI ${macro.netIncome2Yr}`, 698, 82);

    // Chart Grid Lines (Scorecard Index 100..20)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1.5;
    const scoreTicks = ['100', '80', '60', '40', '20'];
    for (let i = 0; i < 5; i++) {
      const y = 165 + i * 70;
      ctx.beginPath();
      ctx.moveTo(82, y);
      ctx.lineTo(948, y);
      ctx.stroke();

      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94A3B8';
      ctx.textAlign = 'left';
      ctx.fillText(scoreTicks[i], 46, y + 5);
    }

    // 4 Ratio Family X-Axis Group Labels at bottom of board
    ctx.textAlign = 'center';
    const xCenters = [212, 412, 612, 812];
    rows.forEach((row, idx) => {
      const isDimSelected = selectedCellKey?.startsWith(row.dimension) ?? false;
      ctx.font = isDimSelected
        ? 'bold 16px "JetBrains Mono", monospace'
        : '600 15px "JetBrains Mono", monospace';
      ctx.fillStyle = isDimSelected ? palette.secondary : '#E2E8F0';
      ctx.fillText(`${row.code} (${row.scorecardWeight})`, xCenters[idx], 548);

      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.primary;
      ctx.fillText(`${row.y1Metric.split(' ')[0]} → ${row.y3Metric}`, xCenters[idx], 572);
    });

    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(
      `BARS PER RATIO: FY25 BASE (SLATE) · FY26F (MID) · FY27F TARGET (GLOW) · STATUS: ${macro.status.toUpperCase()}`,
      512,
      600
    );
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createRatioBadgeTexture(
  code: string,
  metricValue: string,
  subtitle: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const bgGrad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
    bgGrad.addColorStop(0, 'rgba(30, 41, 59, 0.97)');
    bgGrad.addColorStop(1, 'rgba(9, 13, 22, 0.99)');

    drawRoundedRect(ctx, 24, 24, 464, 464, 68);
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = accentHex;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 195, 102, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = accentHex;
    ctx.stroke();

    const [valPart, unitPart] = metricValue.split(' ');
    ctx.font = 'bold 58px "JetBrains Mono", monospace';
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(valPart ?? metricValue, 256, unitPart ? 180 : 195);

    if (unitPart) {
      ctx.font = 'bold 28px "JetBrains Mono", monospace';
      ctx.fillStyle = accentHex;
      ctx.fillText(unitPart, 256, 234);
    }

    ctx.font = 'bold 34px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(code, 256, 368);

    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = accentHex;
    ctx.fillText(subtitle, 256, 414);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function SoftwareTransitionPacer({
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
    let framesRemaining = 12;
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

function ProceduralGear({
  outerRadius,
  thickness,
  teethCount,
  bodyColor,
  hubColor,
  emissive = '#000000',
  emissiveIntensity = 0,
  gearRef,
  position,
}: {
  outerRadius: number;
  thickness: number;
  teethCount: number;
  bodyColor: string;
  hubColor: string;
  emissive?: string;
  emissiveIntensity?: number;
  gearRef: React.RefObject<THREE.Group | null>;
  position: [number, number, number];
}) {
  const teethAngles = useMemo(
    () => Array.from({ length: teethCount }, (_, i) => (i / teethCount) * Math.PI * 2),
    [teethCount]
  );

  return (
    <group position={position}>
      {/* Fixed Physical Steel Axle Shaft connecting gear to backplate */}
      <mesh position={[0, 0, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[outerRadius * 0.16, outerRadius * 0.16, 0.34, 16]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.18} />
      </mesh>
      <group ref={gearRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[outerRadius * 0.82, outerRadius * 0.82, thickness, 28]} />
          <meshStandardMaterial
            color={bodyColor}
            metalness={0.72}
            roughness={0.25}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[outerRadius * 0.36, outerRadius * 0.36, thickness * 1.32, 20]} />
          <meshStandardMaterial color={hubColor} metalness={0.85} roughness={0.2} />
        </mesh>
        {teethAngles.map((angle, idx) => (
          <mesh
            key={idx}
            position={[
              Math.cos(angle) * (outerRadius * 0.86),
              Math.sin(angle) * (outerRadius * 0.86),
              0,
            ]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[outerRadius * 0.28, outerRadius * 0.22, thickness * 0.92]} />
            <meshStandardMaterial
              color={bodyColor}
              metalness={0.72}
              roughness={0.25}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Logical, realistic 3D Financial Intelligence Command Room Architecture
 */
function ForecastCommandRoomArchitecture({ accentColor }: { accentColor: string }) {
  const wallPanels = [-6.0, -3.6, -1.2, 1.2, 3.6, 6.0];
  const serverBlades = [0, 1, 2, 3, 4, 5];

  return (
    <group>
      {/* 1. Architectural Studio Floor & Raised Command Platform Dais */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.22, 0]}>
        <planeGeometry args={[48, 36]} />
        <meshStandardMaterial color="#0A101D" roughness={0.72} metalness={0.22} />
      </mesh>
      <gridHelper args={[32, 32, accentColor, '#172338']} position={[0, -2.2, 0]} />

      <mesh position={[0, -2.16, 0.25]}>
        <cylinderGeometry args={[5.4, 5.7, 0.1, 64]} />
        <meshStandardMaterial color="#131E32" metalness={0.62} roughness={0.34} />
      </mesh>
      <mesh position={[0, -2.11, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.42, 0.025, 12, 64]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.65} />
      </mesh>

      {/* 2. Architectural Slate Back Wall with Panelized Columns & Recessed LED Coves */}
      <group position={[0, 1.4, -3.35]}>
        <mesh position={[0, 0, -0.15]}>
          <boxGeometry args={[18, 7.6, 0.2]} />
          <meshStandardMaterial color="#0C1424" roughness={0.8} metalness={0.18} />
        </mesh>

        {wallPanels.map((xPos, idx) => (
          <group key={idx} position={[xPos, 0, 0]}>
            <mesh>
              <boxGeometry args={[2.22, 6.8, 0.12]} />
              <meshStandardMaterial color="#131F35" roughness={0.65} metalness={0.28} />
            </mesh>
            <mesh position={[1.16, 0, -0.02]}>
              <boxGeometry args={[0.04, 6.8, 0.1]} />
              <meshStandardMaterial
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={0.28}
              />
            </mesh>
          </group>
        ))}

        <mesh position={[0, 3.55, 0.35]}>
          <boxGeometry args={[18, 0.28, 0.9]} />
          <meshStandardMaterial color="#17243B" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 3.4, 0.72]}>
          <boxGeometry args={[15.5, 0.04, 0.06]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>

        <mesh position={[0, -3.45, 0.12]}>
          <boxGeometry args={[18, 0.24, 0.24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.68} roughness={0.3} />
        </mesh>
        <mesh position={[0, -3.32, 0.25]}>
          <boxGeometry args={[15.5, 0.03, 0.04]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
      </group>

      {/* 3. Left & Right Enterprise Financial Data Server Rack Cabinets */}
      {[-5.65, 5.65].map((xPos, rackIdx) => (
        <group
          key={rackIdx}
          position={[xPos, -0.1, -2.35]}
          rotation={[0, rackIdx === 0 ? 0.24 : -0.24, 0]}
        >
          <mesh>
            <boxGeometry args={[1.55, 4.2, 0.95]} />
            <meshStandardMaterial color="#111A2E" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.49]}>
            <boxGeometry args={[1.42, 3.95, 0.04]} />
            <meshPhysicalMaterial
              color="#0B1322"
              metalness={0.3}
              roughness={0.15}
              transmission={0.4}
              transparent
              opacity={0.88}
            />
          </mesh>
          {serverBlades.map((bIdx) => {
            const yBlade = -1.4 + bIdx * 0.54;
            return (
              <group key={bIdx} position={[0, yBlade, 0.46]}>
                <mesh>
                  <boxGeometry args={[1.24, 0.34, 0.06]} />
                  <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.25} />
                </mesh>
                <mesh position={[-0.46, 0, 0.04]}>
                  <boxGeometry args={[0.18, 0.05, 0.02]} />
                  <meshBasicMaterial color={accentColor} />
                </mesh>
                <mesh position={[0.42, 0, 0.04]}>
                  <sphereGeometry args={[0.032, 8, 8]} />
                  <meshBasicMaterial color={bIdx % 2 === 0 ? accentColor : '#38BDF8'} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* 4. Grounded Physical Side Console Pedestals & Gear Housing Backplate */}
      <group position={[-3.45, -1.7, 0.75]}>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.42, 0.62, 0.72, 24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0.85, 0.02, -0.18]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[1.6, 0.12, 0.32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
        </mesh>
      </group>

      <group position={[3.55, -1.7, 0.65]}>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.45, 0.65, 0.72, 24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[1.15, 1.25, 0.14, 32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.16, 0.028, 12, 48]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0.08, 1.05, -0.26]}>
          <boxGeometry args={[2.55, 1.65, 0.12]} />
          <meshStandardMaterial color="#162238" metalness={0.72} roughness={0.3} />
        </mesh>
        <mesh position={[0.08, 0.55, -0.26]}>
          <boxGeometry args={[0.48, 0.75, 0.16]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[-0.9, 0.02, -0.14]} rotation={[0, -0.2, 0]}>
          <boxGeometry args={[1.7, 0.12, 0.32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
        </mesh>
      </group>

      {/* 5. Dual VESA Structural Monitor Columns + Stanchion Arms for 4 Ratio Displays */}
      {[-1.45, 1.45].map((xCol, idx) => (
        <mesh key={idx} position={[xCol, -1.1, -0.06]}>
          <boxGeometry args={[0.24, 1.15, 0.18]} />
          <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}

      <mesh position={[-1.72, 2.68, -0.12]}>
        <cylinderGeometry args={[0.055, 0.055, 0.75, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[1.72, 2.68, -0.12]}>
        <cylinderGeometry args={[0.055, 0.055, 0.75, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[-3.15, 2.15, 0.04]} rotation={[0, 0, -0.75]}>
        <cylinderGeometry args={[0.055, 0.055, 1.15, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[3.15, 2.15, 0.04]} rotation={[0, 0, 0.75]}>
        <cylinderGeometry args={[0.055, 0.055, 1.15, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
      </mesh>
    </group>
  );
}

const FLOATING_CARD_POSITIONS: [number, number, number][] = [
  [-3.7, 2.38, 0.15],
  [-1.72, 3.02, -0.05],
  [1.72, 3.02, -0.05],
  [3.7, 2.38, 0.15],
];

function HolographicScenarioRig({
  scenario,
  cameraPreset,
  showRibbons,
  autoOrbit,
  selectedCellKey,
  onSelectCell,
  isVisible,
  isSoftwareGl,
  reducedMotion,
  burstTrigger = 0,
}: ScenarioSurface3DProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const mainBoardGroupRef = useRef<THREE.Group | null>(null);
  const barMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const floatingCardRefs = useRef<(THREE.Group | null)[]>([]);
  const mainGearRef = useRef<THREE.Group | null>(null);
  const accentGearRef = useRef<THREE.Group | null>(null);
  const whiteGearRef = useRef<THREE.Group | null>(null);
  const pulseMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rimLightRef = useRef<THREE.PointLight | null>(null);

  const transitioningCamRef = useRef(false);
  const simTimeRef = useRef(0);
  const burstIntensityRef = useRef(0);

  const { gl, camera, invalidate } = useThree();
  const maxAniso = gl.capabilities.getMaxAnisotropy();

  const data = useMemo(() => getIllustrativeScenarioData(scenario), [scenario]);
  const macro = useMemo(() => getScenarioMacroSummary(scenario), [scenario]);
  const palette = useMemo(() => getScenarioAccentPalette(scenario), [scenario]);

  useEffect(() => {
    burstIntensityRef.current = 0.85;
    invalidate();
  }, [scenario, burstTrigger, invalidate]);

  const cells = useMemo(() => {
    const out: {
      key: string;
      dimension: string;
      metricName: string;
      metricLabel: string;
      scorecardWeight: string;
      thresholdRule: string;
      yearLabel: string;
      value: number;
      boardX: number;
      targetHeight: number;
      dimIdx: number;
      yearIdx: number;
    }[] = [];

    const yearTitles = ['2025 Base', '2026 Forecast', '2027 Forecast'] as const;
    const groupCenters = [-1.56, -0.52, 0.52, 1.56];

    data.forEach((row, dimIdx) => {
      const vals = [row.y1, row.y2, row.y3];
      const metrics = [row.y1Metric, row.y2Metric, row.y3Metric];
      vals.forEach((val, yearIdx) => {
        out.push({
          key: `${row.dimension}-y${yearIdx + 1}`,
          dimension: row.dimension,
          metricName: row.metricName,
          metricLabel: metrics[yearIdx],
          scorecardWeight: row.scorecardWeight,
          thresholdRule: row.thresholdRule,
          yearLabel: yearTitles[yearIdx],
          value: val,
          boardX: groupCenters[dimIdx] + (yearIdx - 1) * 0.27,
          targetHeight: Math.max(0.28, (val / 100) * 1.92),
          dimIdx,
          yearIdx,
        });
      });
    });
    return out;
  }, [data]);

  const boardTexture = useMemo(
    () => createScenarioBoardTexture(scenario, selectedCellKey, maxAniso),
    [scenario, selectedCellKey, maxAniso]
  );

  useEffect(() => {
    return () => {
      boardTexture.dispose();
    };
  }, [boardTexture]);

  const ratioBadgeTextures = useMemo(() => {
    return data.map((row) =>
      createRatioBadgeTexture(
        `${row.code} · 2027F`,
        row.y3Metric,
        `WEIGHT ${row.scorecardWeight}`,
        palette.primary,
        maxAniso
      )
    );
  }, [data, palette.primary, maxAniso]);

  const netIncomeCardTexture = useMemo(
    () =>
      createRatioBadgeTexture(
        '2-YR NET INC',
        macro.netIncome2Yr,
        `2027F REV ${macro.rev2027}`,
        palette.primary,
        maxAniso
      ),
    [macro.netIncome2Yr, macro.rev2027, palette.primary, maxAniso]
  );

  useEffect(() => {
    return () => {
      ratioBadgeTextures.forEach((t) => t.dispose());
      netIncomeCardTexture.dispose();
    };
  }, [ratioBadgeTextures, netIncomeCardTexture]);

  const barUnitGeo = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.22, 1, 0.22);
    geo.translate(0, 0.5, 0);
    return geo;
  }, []);

  const trajectoryLine = useMemo(() => {
    const groupCenters = [-1.56, -0.52, 0.52, 1.56];
    const points = data.map((row, dimIdx) => {
      const xPos = groupCenters[dimIdx] + 0.27;
      const h3 = Math.max(0.28, (row.y3 / 100) * 1.92);
      return new THREE.Vector3(xPos, -0.92 + h3 + 0.18, 0.34);
    });
    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.04, 10, false);
    const lastPt = points[points.length - 1];
    return { points, tubeGeo, lastPt };
  }, [data]);

  const conduitPipes = useMemo(() => {
    const definitions: [number, number, number][][] = [
      [
        [-3.45, -0.45, 0.75],
        [-2.95, -0.05, 0.3],
        [-2.62, 0.35, -0.04],
      ],
      [
        [3.55, -0.35, 0.65],
        [3.0, 0.05, 0.25],
        [2.62, 0.45, -0.04],
      ],
      [
        [-1.72, 3.02, -0.05],
        [-1.45, 2.78, -0.06],
        [-1.25, 2.62, -0.04],
      ],
      [
        [1.72, 3.02, -0.05],
        [1.45, 2.78, -0.06],
        [1.25, 2.62, -0.04],
      ],
    ];
    const curves = definitions.map(
      (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))
    );
    const tubeGeos = curves.map((curve) => new THREE.TubeGeometry(curve, 36, 0.038, 10, false));
    const pulses: {
      curveIndex: number;
      offset: number;
      speed: number;
      initialPos: [number, number, number];
    }[] = [];
    curves.forEach((curve, cIdx) => {
      for (let i = 0; i < 4; i++) {
        const offset = i / 4;
        const pt = curve.getPointAt(offset);
        pulses.push({
          curveIndex: cIdx,
          offset,
          speed: 0.25 + (cIdx % 2) * 0.05,
          initialPos: [pt.x, pt.y, pt.z],
        });
      }
    });
    return { curves, tubeGeos, pulses };
  }, []);

  useEffect(() => {
    return () => {
      barUnitGeo.dispose();
      trajectoryLine.tubeGeo.dispose();
      conduitPipes.tubeGeos.forEach((g) => g.dispose());
    };
  }, [barUnitGeo, trajectoryLine, conduitPipes]);

  useEffect(() => {
    transitioningCamRef.current = true;
    invalidate();
  }, [cameraPreset, invalidate]);

  useEffect(() => {
    if (isVisible) {
      invalidate();
    }
  }, [scenario, showRibbons, selectedCellKey, autoOrbit, isVisible, invalidate]);

  useFrame((_, rawDelta) => {
    if (!isVisible) return;
    const dt = Math.min(rawDelta, 0.1);
    let moving = false;

    if (transitioningCamRef.current && controlsRef.current) {
      const preset = getScenarioCameraTarget(cameraPreset);
      _camPos.set(...preset.position);
      _camTarget.set(...preset.target);

      if (reducedMotion) {
        camera.position.copy(_camPos);
        controlsRef.current.target.copy(_camTarget);
        transitioningCamRef.current = false;
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPos.x, 7, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPos.y, 7, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, 7, dt);
        controlsRef.current.target.x = THREE.MathUtils.damp(
          controlsRef.current.target.x,
          _camTarget.x,
          7,
          dt
        );
        controlsRef.current.target.y = THREE.MathUtils.damp(
          controlsRef.current.target.y,
          _camTarget.y,
          7,
          dt
        );
        controlsRef.current.target.z = THREE.MathUtils.damp(
          controlsRef.current.target.z,
          _camTarget.z,
          7,
          dt
        );

        if (
          camera.position.distanceTo(_camPos) < 0.03 &&
          controlsRef.current.target.distanceTo(_camTarget) < 0.02
        ) {
          transitioningCamRef.current = false;
        } else {
          moving = true;
        }
      }
      controlsRef.current.update();
    }

    cells.forEach((cell, idx) => {
      const mesh = barMeshRefs.current[idx];
      if (!mesh) return;
      const nextH = reducedMotion
        ? cell.targetHeight
        : THREE.MathUtils.damp(mesh.scale.y, cell.targetHeight, 8, dt);
      if (Math.abs(nextH - cell.targetHeight) > 0.004) {
        moving = true;
      }
      mesh.scale.y = nextH;
    });

    if (!isSoftwareGl && !reducedMotion) {
      simTimeRef.current += dt * (1 + burstIntensityRef.current * 2.0);
      const t = simTimeRef.current;

      if (burstIntensityRef.current > 0.005) {
        burstIntensityRef.current = Math.max(0, burstIntensityRef.current - dt * 0.9);
      }

      if (rimLightRef.current) {
        rimLightRef.current.intensity = 3.0 + burstIntensityRef.current * 3.8;
      }

      const gearBoost = 1 + burstIntensityRef.current * 2.5;
      if (mainGearRef.current) mainGearRef.current.rotation.z -= dt * 0.9 * gearBoost;
      if (accentGearRef.current) accentGearRef.current.rotation.z += dt * 1.35 * gearBoost;
      if (whiteGearRef.current) whiteGearRef.current.rotation.z += dt * 1.65 * gearBoost;

      conduitPipes.pulses.forEach((p, idx) => {
        const mesh = pulseMeshRefs.current[idx];
        if (!mesh) return;
        const progress = (p.offset + t * p.speed) % 1;
        const pt = conduitPipes.curves[p.curveIndex].getPointAt(progress);
        mesh.position.copy(pt);
      });

      moving = true;
    }

    if (moving && !isSoftwareGl) {
      invalidate();
    }
  });

  const coinStacks = useMemo(() => {
    if (scenario === 'Bull') return [6, 9, 12];
    if (scenario === 'Bear') return [5, 5, 5];
    return [6, 8, 10];
  }, [scenario]);

  return (
    <>
      <StudioEnv />
      <color attach="background" args={['#0A101D']} />
      <fogExp2 attach="fog" args={['#0A101D', 0.024]} />

      <ambientLight color="#DBEAFE" intensity={0.75} />
      <directionalLight position={[6, 11, 8]} intensity={2.2} color="#FFFFFF" />
      <pointLight
        ref={rimLightRef}
        position={[0, 2.4, -2.1]}
        color={palette.primary}
        intensity={3.0}
        distance={24}
      />
      <directionalLight position={[-7, 4, -4]} intensity={1.2} color="#38BDF8" />

      {/* Realistic 3D Financial Intelligence Command Room Architecture */}
      <ForecastCommandRoomArchitecture accentColor={palette.primary} />

      {/* 1. Sleek Executive Console Pedestal Base */}
      <group position={[0, -1.75, 0.4]}>
        <mesh position={[0, -0.22, -0.4]}>
          <cylinderGeometry args={[0.92, 1.38, 0.5, 32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[5.5, 0.16, 2.05]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[5.58, 0.045, 2.12]} />
          <meshStandardMaterial
            color={palette.primary}
            emissive={palette.emissive}
            emissiveIntensity={0.65}
            metalness={0.4}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.23, 0.56]} rotation={[-0.36, 0, 0]}>
          <boxGeometry args={[1.85, 0.06, 0.72]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.26, 0.56]} rotation={[-0.36 - Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.68, 0.58]} />
          <meshBasicMaterial color={palette.primary} transparent opacity={0.42} />
        </mesh>
      </group>

      {/* 2. Upright Forecast Glass Monitor + 12 Interactive Extruded 3D Ratio Bars */}
      <group ref={mainBoardGroupRef} position={[0, 1.02, 0]}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelectCell(null);
          }}
        >
          <boxGeometry args={[5.35, 3.32, 0.14]} />
          <meshPhysicalMaterial
            color="#0F172A"
            metalness={0.2}
            roughness={0.14}
            clearcoat={0.6}
            transparent
            opacity={0.96}
          />
        </mesh>

        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[5.48, 3.45, 0.1]} />
          <meshStandardMaterial color="#334155" metalness={0.68} roughness={0.3} />
        </mesh>

        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[5.18, 3.18]} />
          <meshBasicMaterial map={boardTexture} transparent />
        </mesh>

        {/* 12 Extruded 3D Forecast Bars */}
        {cells.map((cell, idx) => {
          const isSelected = selectedCellKey === cell.key;
          const isDimmed = selectedCellKey !== null && !isSelected;
          const barColor =
            cell.yearIdx === 0 ? palette.y1 : cell.yearIdx === 1 ? palette.y2 : palette.y3;

          return (
            <mesh
              key={cell.key}
              ref={(el) => {
                barMeshRefs.current[idx] = el;
              }}
              geometry={barUnitGeo}
              position={[cell.boardX, -0.92, 0.16]}
              scale={[1, cell.targetHeight, 1]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectCell(
                  isSelected
                    ? null
                    : {
                        key: cell.key,
                        dimension: cell.dimension,
                        metricName: cell.metricName,
                        metricLabel: cell.metricLabel,
                        scorecardWeight: cell.scorecardWeight,
                        thresholdRule: cell.thresholdRule,
                        yearLabel: cell.yearLabel,
                        value: cell.value,
                        scenario,
                      }
                );
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <meshStandardMaterial
                color={isSelected ? '#FFFFFF' : barColor}
                emissive={
                  isSelected
                    ? palette.primary
                    : cell.yearIdx === 2
                    ? palette.emissive
                    : '#1E293B'
                }
                emissiveIntensity={isSelected ? 0.9 : cell.yearIdx === 2 ? 0.55 : 0.18}
                metalness={cell.yearIdx === 2 ? 0.45 : 0.28}
                roughness={0.2}
                transparent={isDimmed}
                opacity={isDimmed ? 0.4 : 1}
              />
            </mesh>
          );
        })}

        {/* 3D Glowing Trajectory Trend Tube across the 2027F Target Peaks */}
        {showRibbons && (
          <group>
            <mesh geometry={trajectoryLine.tubeGeo}>
              <meshStandardMaterial
                color={palette.secondary}
                emissive={palette.primary}
                emissiveIntensity={0.85}
                roughness={0.18}
              />
            </mesh>
            {trajectoryLine.points.map((pt, idx) => (
              <mesh key={idx} position={pt}>
                <sphereGeometry args={[0.085, 14, 14]} />
                <meshStandardMaterial
                  color="#F8FAFC"
                  emissive={palette.primary}
                  emissiveIntensity={0.85}
                />
              </mesh>
            ))}
            <mesh
              position={[
                trajectoryLine.lastPt.x + 0.15,
                trajectoryLine.lastPt.y + 0.1,
                trajectoryLine.lastPt.z,
              ]}
              rotation={[0, 0, -Math.PI / 5]}
            >
              <coneGeometry args={[0.11, 0.25, 14]} />
              <meshStandardMaterial
                color={palette.primary}
                emissive={palette.emissive}
                emissiveIntensity={0.65}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* 3. 4 Stanchion-Mounted Satellite Ratio Displays (Real 2027F CR, D/E, NPM, T/O Metrics) */}
      {FLOATING_CARD_POSITIONS.map((pos, idx) => (
        <group
          key={idx}
          ref={(el) => {
            floatingCardRefs.current[idx] = el;
          }}
          position={pos}
        >
          <mesh>
            <boxGeometry args={[1.12, 1.12, 0.08]} />
            <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0, -0.02]}>
            <ringGeometry args={[0.63, 0.68, 32]} />
            <meshBasicMaterial
              color={palette.primary}
              side={THREE.DoubleSide}
              transparent
              opacity={0.65}
            />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[1.04, 1.04]} />
            <meshBasicMaterial map={ratioBadgeTextures[idx]} transparent />
          </mesh>
        </group>
      ))}

      {/* 4. Left Capital Wing: Pedestal-Mounted Coin Cylinders + Stanchion-Mounted 2-Yr Net Income Display */}
      <group position={[-3.45, -1.15, 0.75]}>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[1.12, 1.26, 0.2, 32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.15, 0.03, 16, 48]} />
          <meshStandardMaterial
            color={palette.primary}
            emissive={palette.emissive}
            emissiveIntensity={0.65}
          />
        </mesh>

        {coinStacks.map((count, stackIdx) => {
          const x = -0.46 + stackIdx * 0.46;
          const z = stackIdx === 1 ? -0.18 : 0.14;
          return (
            <group key={stackIdx} position={[x, 0, z]}>
              {Array.from({ length: count }).map((_, coinIdx) => {
                const isAccent = coinIdx === count - 1 || coinIdx % 3 === 0;
                return (
                  <mesh key={coinIdx} position={[0, coinIdx * 0.095 + 0.04, 0]}>
                    <cylinderGeometry args={[0.31, 0.31, 0.078, 24]} />
                    <meshStandardMaterial
                      color={isAccent ? palette.primary : '#E2E8F0'}
                      emissive={isAccent ? palette.emissive : '#000000'}
                      emissiveIntensity={isAccent ? 0.48 : 0}
                      metalness={isAccent ? 0.45 : 0.88}
                      roughness={0.2}
                    />
                  </mesh>
                );
              })}
            </group>
          );
        })}

        <mesh position={[0, 0.85, -0.35]}>
          <cylinderGeometry args={[0.04, 0.04, 1.65, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 1.72, -0.32]}>
          <planeGeometry args={[0.94, 0.94]} />
          <meshBasicMaterial map={netIncomeCardTexture} transparent side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 5. Right Credit Risk Stress-Test Wing: Axle-Mounted Interlocking 3D Gears */}
      <group position={[3.55, -0.45, 0.65]}>
        <ProceduralGear
          gearRef={mainGearRef}
          position={[0, 0.18, 0]}
          outerRadius={0.86}
          thickness={0.22}
          teethCount={12}
          bodyColor="#334155"
          hubColor="#F8FAFC"
        />
        <ProceduralGear
          gearRef={accentGearRef}
          position={[0.96, -0.42, 0.12]}
          outerRadius={0.56}
          thickness={0.22}
          teethCount={9}
          bodyColor={palette.primary}
          hubColor="#1E293B"
          emissive={palette.emissive}
          emissiveIntensity={0.55}
        />
        <ProceduralGear
          gearRef={whiteGearRef}
          position={[-0.78, -0.58, -0.08]}
          outerRadius={0.46}
          thickness={0.18}
          teethCount={8}
          bodyColor="#F8FAFC"
          hubColor={palette.primary}
        />
      </group>

      {/* 6. Translucent Glass Conduits + Flowing Energy Pulse Spheres */}
      {conduitPipes.tubeGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshPhysicalMaterial
            color={palette.primary}
            emissive={palette.emissive}
            emissiveIntensity={0.32}
            roughness={0.2}
            transmission={isSoftwareGl ? 0 : 0.6}
            transparent
            opacity={0.45}
          />
        </mesh>
      ))}

      {conduitPipes.pulses.map((p, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            pulseMeshRefs.current[idx] = el;
          }}
          position={p.initialPos}
        >
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshBasicMaterial color={palette.secondary} />
        </mesh>
      ))}

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        minDistance={4.8}
        maxDistance={15}
        enablePan={false}
        enableDamping={!isSoftwareGl}
        dampingFactor={0.06}
        autoRotate={autoOrbit && isVisible && !isSoftwareGl && !reducedMotion}
        autoRotateSpeed={0.5}
        minPolarAngle={Math.PI * 0.14}
        maxPolarAngle={Math.PI * 0.49}
        onStart={() => {
          transitioningCamRef.current = false;
        }}
        onChange={() => invalidate()}
      />
    </>
  );
}

export default function ScenarioSurface3D(props: ScenarioSurface3DProps) {
  const {
    isSoftwareGl,
    isVisible,
    reducedMotion,
    scenario,
    theme,
    cameraPreset,
    showRibbons,
    selectedCellKey,
    burstTrigger = 0,
  } = props;

  return (
    <Canvas
      dpr={isSoftwareGl ? 1 : [1, 1.5]}
      frameloop="demand"
      camera={{ position: [0, 1.85, 11.1], fov: 40, near: 0.1, far: 55 }}
      gl={{
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <HolographicScenarioRig {...props} />
      {isSoftwareGl && isVisible && !reducedMotion && (
        <SoftwareTransitionPacer
          active
          triggerKey={`${scenario}-${theme}-${cameraPreset}-${showRibbons}-${selectedCellKey ?? 'none'}-${burstTrigger}`}
        />
      )}
    </Canvas>
  );
}
