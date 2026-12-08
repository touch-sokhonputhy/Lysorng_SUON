import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  computeDivisionNodes3D,
  getArchCameraTarget,
  type ArchCameraPreset,
  type DivisionNode3D,
  type ThemeMode,
} from '../../utils/portfolioLogic';

interface Architecture3DSceneProps {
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

/**
 * Generates the high-res 1024x640 Power BI Holographic Glass Board texture
 * populated with Suon Lysorng's real Comin Asia metrics (8 Divisions, 36 Forms, -50% Turnaround).
 */
function createPowerBIBoardTexture(
  nodes: DivisionNode3D[],
  selectedDivisionId: string | null,
  theme: ThemeMode,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 1024, 640);
    if (theme === 'dark') {
      grad.addColorStop(0, 'rgba(15, 23, 42, 0.96)');
      grad.addColorStop(0.5, 'rgba(9, 13, 22, 0.98)');
      grad.addColorStop(1, 'rgba(16, 42, 36, 0.95)');
    } else {
      grad.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
      grad.addColorStop(0.5, 'rgba(17, 24, 39, 0.96)');
      grad.addColorStop(1, 'rgba(13, 45, 38, 0.94)');
    }
    drawRoundedRect(ctx, 12, 12, 1000, 616, 34);
    ctx.fillStyle = grad;
    ctx.fill();

    // Glowing emerald border
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#10B981';
    ctx.stroke();

    // Inner subtle slate frame
    drawRoundedRect(ctx, 26, 26, 972, 588, 24);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.stroke();

    // Top Header Bar
    ctx.fillStyle = 'rgba(30, 41, 59, 0.84)';
    drawRoundedRect(ctx, 44, 42, 936, 68, 14);
    ctx.fill();

    // Traffic / Status Indicator Dots
    const dotColors = ['#10B981', '#34D399', '#64748B'];
    dotColors.forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(78 + i * 24, 76, 7, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    // Header Title
    ctx.font = 'bold 21px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'left';
    ctx.fillText('POWER BI · COMIN ASIA FINANCE & BI ECOSYSTEM', 162, 83);

    // Live Metric Pill right
    ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    drawRoundedRect(ctx, 736, 54, 224, 44, 10);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#10B981';
    ctx.stroke();
    ctx.font = 'bold 17px "JetBrains Mono", monospace';
    ctx.fillStyle = '#34D399';
    ctx.fillText('36 FORMS · -50% TIME', 752, 82);

    // Chart Grid Lines inside the board
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1.5;
    for (let y = 165; y <= 515; y += 70) {
      ctx.beginPath();
      ctx.moveTo(74, y);
      ctx.lineTo(950, y);
      ctx.stroke();
    }

    // Left Axis Labels
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#94A3B8';
    ctx.textAlign = 'left';
    const yLabels = ['SAP GL', 'API', 'FLOW', 'APPS', 'BASE'];
    yLabels.forEach((lbl, idx) => {
      ctx.fillText(lbl, 46, 170 + idx * 70);
    });

    // Bottom X-axis labels for the 8 real Comin Asia divisions
    ctx.textAlign = 'center';
    nodes.forEach((node, idx) => {
      const xPos = 148 + idx * 104;
      const isSel = selectedDivisionId === node.id;
      ctx.font = isSel ? 'bold 17px "JetBrains Mono", monospace' : '600 15px "JetBrains Mono", monospace';
      ctx.fillStyle = isSel ? '#34D399' : '#CBD5E1';
      ctx.fillText(node.shortCode, xPos, 560);
    });

    // Selected Division Banner at bottom of holographic screen
    const activeNode = nodes.find((n) => n.id === selectedDivisionId);
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#34D399';
    ctx.textAlign = 'center';
    ctx.fillText(
      activeNode
        ? `ACTIVE MODULE: ${activeNode.name.toUpperCase()} · ${activeNode.metricBadge} · SAP B1 SERVICE LAYER`
        : '8 DIVISIONS INTEGRATED · POWER APPS + AUTOMATE + SHAREPOINT + SAP B1 CORE',
      512,
      592
    );
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates high-res satellite display textures for Power Platform & SAP nodes
 */
function createBadgeTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  iconType: 'apps' | 'automate' | 'sap' | 'sharepoint' | 'finance',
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

    // Inner ring glow
    ctx.beginPath();
    ctx.arc(256, 205, 96, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = accentHex;
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = '#F8FAFC';
    ctx.fillStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (iconType === 'apps') {
      ctx.beginPath();
      ctx.moveTo(256, 135);
      ctx.lineTo(318, 205);
      ctx.lineTo(256, 275);
      ctx.lineTo(194, 205);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(256, 205, 22, 0, Math.PI * 2);
      ctx.fill();
    } else if (iconType === 'automate') {
      ctx.beginPath();
      ctx.moveTo(195, 165);
      ctx.lineTo(260, 165);
      ctx.lineTo(308, 205);
      ctx.lineTo(260, 245);
      ctx.lineTo(195, 245);
      ctx.lineTo(238, 205);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (iconType === 'sap') {
      for (let i = 0; i < 3; i++) {
        const y = 160 + i * 44;
        drawRoundedRect(ctx, 186, y, 140, 30, 12);
        ctx.fill();
        ctx.stroke();
      }
    } else if (iconType === 'sharepoint') {
      ctx.beginPath();
      ctx.arc(256, 195, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(212, 238, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(300, 238, 22, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.font = 'bold 104px "Inter", system-ui, sans-serif';
      ctx.fillStyle = '#34D399';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 256, 210);
    }
    ctx.restore();

    ctx.font = 'bold 36px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 372);

    ctx.font = '600 23px "JetBrains Mono", monospace';
    ctx.fillStyle = '#34D399';
    ctx.fillText(subtitle, 256, 418);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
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
 * Reusable 3D procedural gear component with physical axle shaft
 */
function ProceduralGear({
  outerRadius,
  thickness,
  teethCount,
  bodyColor,
  hubColor,
  metalness = 0.72,
  roughness = 0.25,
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
  metalness?: number;
  roughness?: number;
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
            metalness={metalness}
            roughness={roughness}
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
              metalness={metalness}
              roughness={roughness}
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
 * Logical, realistic 3D Enterprise BI & SAP Data Command Room Environment:
 * - Architectural acoustic slate back wall with vertical reveals, ceiling soffit, and recessed LED light coves
 * - Left SharePoint Data Server Rack & Right SAP Business One ERP Server Rack Cabinet with status LEDs
 * - Grounded central circular architectural platform dais + side console wing pedestals & VESA mounting arms
 */
function EnterpriseCommandRoomArchitecture({ accentColor = '#10B981' }: { accentColor?: string }) {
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

      {/* Circular Raised Architectural Dais under the Command Station */}
      <mesh position={[0, -2.16, 0.25]}>
        <cylinderGeometry args={[5.4, 5.7, 0.1, 64]} />
        <meshStandardMaterial color="#131E32" metalness={0.62} roughness={0.34} />
      </mesh>
      <mesh position={[0, -2.11, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.42, 0.025, 12, 64]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.65} />
      </mesh>

      {/* 2. Architectural Slate Back Wall with Panelized Acoustic Columns & Recessed LED Coves */}
      <group position={[0, 1.4, -3.35]}>
        {/* Main Back Wall Backing */}
        <mesh position={[0, 0, -0.15]}>
          <boxGeometry args={[18, 7.6, 0.2]} />
          <meshStandardMaterial color="#0C1424" roughness={0.8} metalness={0.18} />
        </mesh>

        {/* 6 Architectural Slate Wall Panels with vertical reveals */}
        {wallPanels.map((xPos, idx) => (
          <group key={idx} position={[xPos, 0, 0]}>
            <mesh>
              <boxGeometry args={[2.22, 6.8, 0.12]} />
              <meshStandardMaterial color="#131F35" roughness={0.65} metalness={0.28} />
            </mesh>
            {/* Vertical Recessed Metallic Reveal Strip */}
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

        {/* Upper Architectural Ceiling Soffit & Linear LED Cove Strip */}
        <mesh position={[0, 3.55, 0.35]}>
          <boxGeometry args={[18, 0.28, 0.9]} />
          <meshStandardMaterial color="#17243B" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 3.4, 0.72]}>
          <boxGeometry args={[15.5, 0.04, 0.06]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>

        {/* Lower Architectural Baseboard & Floor LED Cove */}
        <mesh position={[0, -3.45, 0.12]}>
          <boxGeometry args={[18, 0.24, 0.24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.68} roughness={0.3} />
        </mesh>
        <mesh position={[0, -3.32, 0.25]}>
          <boxGeometry args={[15.5, 0.03, 0.04]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
      </group>

      {/* 3. Left & Right Enterprise Data Server Rack Cabinets (SharePoint & SAP B1 Service Layer Bays) */}
      {[-5.65, 5.65].map((xPos, rackIdx) => (
        <group
          key={rackIdx}
          position={[xPos, -0.1, -2.35]}
          rotation={[0, rackIdx === 0 ? 0.24 : -0.24, 0]}
        >
          {/* Server Cabinet Chassis */}
          <mesh>
            <boxGeometry args={[1.55, 4.2, 0.95]} />
            <meshStandardMaterial color="#111A2E" metalness={0.75} roughness={0.28} />
          </mesh>
          {/* Smoked Glass Front Door Frame */}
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
          {/* Horizontal Server Blade Units + Status LED Indicators */}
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
                  <meshBasicMaterial color={bIdx % 2 === 0 ? '#34D399' : '#38BDF8'} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* 4. Grounded Physical Side Console Pedestals & Structural Mounting Arms */}
      {/* Left Finance Wing Floor Pedestal & Bridge Arm */}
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

      {/* Right Automation Wing Floor Pedestal, Bridge Arm & Gear Housing Backplate */}
      <group position={[3.55, -1.7, 0.65]}>
        {/* Pedestal Column resting on floor */}
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.45, 0.65, 0.72, 24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.28} />
        </mesh>
        {/* Top Deck under Gear Assembly */}
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[1.15, 1.25, 0.14, 32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.16, 0.028, 12, 48]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.6} />
        </mesh>
        {/* Structural Gear-Housing Backplate Frame supporting the 3 gear axles */}
        <mesh position={[0.08, 1.05, -0.26]}>
          <boxGeometry args={[2.55, 1.65, 0.12]} />
          <meshStandardMaterial color="#162238" metalness={0.72} roughness={0.3} />
        </mesh>
        <mesh position={[0.08, 0.55, -0.26]}>
          <boxGeometry args={[0.48, 0.75, 0.16]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Bridge Arm to Central Console */}
        <mesh position={[-0.9, 0.02, -0.14]} rotation={[0, -0.2, 0]}>
          <boxGeometry args={[1.7, 0.12, 0.32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
        </mesh>
      </group>

      {/* 5. Dual VESA Structural Monitor Columns connecting Central Console Deck to Upright Display */}
      {[-1.45, 1.45].map((xCol, idx) => (
        <mesh key={idx} position={[xCol, -1.1, -0.06]}>
          <boxGeometry args={[0.24, 1.15, 0.18]} />
          <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}

      {/* 6. Articulating Structural Mounting Stanchions supporting the 4 Satellite Display Cards */}
      {/* Top-Left Card Stanchion */}
      <mesh position={[-1.72, 2.68, -0.12]}>
        <cylinderGeometry args={[0.055, 0.055, 0.75, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Top-Right Card Stanchion */}
      <mesh position={[1.72, 2.68, -0.12]}>
        <cylinderGeometry args={[0.055, 0.055, 0.75, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Far-Left Card Stanchion */}
      <mesh position={[-3.15, 2.15, 0.04]} rotation={[0, 0, -0.75]}>
        <cylinderGeometry args={[0.055, 0.055, 1.15, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Far-Right Card Stanchion */}
      <mesh position={[3.15, 2.15, 0.04]} rotation={[0, 0, 0.75]}>
        <cylinderGeometry args={[0.055, 0.055, 1.15, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
      </mesh>
    </group>
  );
}

interface FloatingCardSpec {
  id: string;
  title: string;
  subtitle: string;
  accentHex: string;
  iconType: 'apps' | 'automate' | 'sap' | 'sharepoint';
  basePos: [number, number, number];
  phase: number;
}

const FLOATING_ECOSYSTEM_CARDS: FloatingCardSpec[] = [
  {
    id: 'power-apps',
    title: 'POWER APPS',
    subtitle: '36 Digital Forms',
    accentHex: '#10B981',
    iconType: 'apps',
    basePos: [-1.72, 3.02, -0.05],
    phase: 0.4,
  },
  {
    id: 'power-automate',
    title: 'AUTOMATE',
    subtitle: 'Approval Workflows',
    accentHex: '#34D399',
    iconType: 'automate',
    basePos: [1.72, 3.02, -0.05],
    phase: 1.7,
  },
  {
    id: 'sap-b1',
    title: 'SAP B1 CORE',
    subtitle: 'Service Layer API',
    accentHex: '#10B981',
    iconType: 'sap',
    basePos: [3.7, 2.38, 0.15],
    phase: 2.9,
  },
  {
    id: 'sharepoint',
    title: 'SHAREPOINT',
    subtitle: '8-Division Lists',
    accentHex: '#34D399',
    iconType: 'sharepoint',
    basePos: [-3.7, 2.38, 0.15],
    phase: 4.1,
  },
];

function HolographicEcosystemRig({
  theme,
  cameraPreset,
  selectedDivisionId,
  onSelectDivision,
  isSoftwareGl,
  reducedMotion,
  autoOrbit,
  isPlaying = true,
  flowSpeed = 1,
  burstTrigger = 0,
}: Omit<Architecture3DSceneProps, 'isVisible'>) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const mainBoardGroupRef = useRef<THREE.Group | null>(null);
  const barMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const trendNodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const floatingCardRefs = useRef<(THREE.Group | null)[]>([]);
  const haloRefs = useRef<(THREE.Mesh | null)[]>([]);
  const mainGearRef = useRef<THREE.Group | null>(null);
  const emeraldGearRef = useRef<THREE.Group | null>(null);
  const whiteGearRef = useRef<THREE.Group | null>(null);
  const financeMiniCardRef = useRef<THREE.Mesh | null>(null);
  const pulseMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const dustPointsRef = useRef<THREE.Points | null>(null);
  const rimLightRef = useRef<THREE.PointLight | null>(null);
  const leftFloatingGyroRef = useRef<THREE.Group | null>(null);
  const rightFloatingGyroRef = useRef<THREE.Group | null>(null);
  const leftGyroRingRef = useRef<THREE.Mesh | null>(null);
  const rightGyroRingRef = useRef<THREE.Mesh | null>(null);

  const transitioningCamRef = useRef(false);
  const simTimeRef = useRef(0);
  const burstIntensityRef = useRef(0);

  const { gl, camera, invalidate } = useThree();
  const maxAniso = gl.capabilities.getMaxAnisotropy();

  const divisionNodes = useMemo(() => computeDivisionNodes3D(2.62), []);

  useEffect(() => {
    if (burstTrigger > 0) {
      burstIntensityRef.current = 1.0;
      invalidate();
    }
  }, [burstTrigger, invalidate]);

  const boardTexture = useMemo(
    () => createPowerBIBoardTexture(divisionNodes, selectedDivisionId, theme, maxAniso),
    [divisionNodes, selectedDivisionId, theme, maxAniso]
  );

  useEffect(() => {
    return () => {
      boardTexture.dispose();
    };
  }, [boardTexture]);

  const badgeTextures = useMemo(() => {
    return FLOATING_ECOSYSTEM_CARDS.map((card) =>
      createBadgeTexture(card.title, card.subtitle, card.accentHex, card.iconType, maxAniso)
    );
  }, [maxAniso]);

  const financeCardTexture = useMemo(
    () => createBadgeTexture('$142.8M', 'SME PORTFOLIO', '#10B981', 'finance', maxAniso),
    [maxAniso]
  );

  useEffect(() => {
    return () => {
      badgeTextures.forEach((t) => t.dispose());
      financeCardTexture.dispose();
    };
  }, [badgeTextures, financeCardTexture]);

  const barUnitGeo = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.42, 1, 0.24);
    geo.translate(0, 0.5, 0);
    return geo;
  }, []);

  const trendLineData = useMemo(() => {
    const points = divisionNodes.map((node, i) => {
      const xPos = -1.96 + i * 0.56;
      const yPos = -0.98 + node.height + 0.22;
      return new THREE.Vector3(xPos, yPos, 0.34);
    });
    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.042, 12, false);
    const lastPt = points[points.length - 1];
    return { points, tubeGeo, lastPt };
  }, [divisionNodes]);

  const conduitPipes = useMemo(() => {
    const definitions: [number, number, number][][] = [
      // Left Finance Coin Stacks -> Left Frame Edge of Power BI Board
      [
        [-3.45, -0.45, 0.75],
        [-2.95, -0.05, 0.3],
        [-2.62, 0.35, -0.04],
      ],
      // Right Automation Gears -> Right Frame Edge of Power BI Board
      [
        [3.55, -0.35, 0.65],
        [3.0, 0.05, 0.25],
        [2.62, 0.45, -0.04],
      ],
      // Power Apps -> Top-Left Frame Edge of Power BI Board
      [
        [-1.72, 3.02, -0.05],
        [-1.45, 2.78, -0.06],
        [-1.25, 2.62, -0.04],
      ],
      // Power Automate -> Top-Right Frame Edge of Power BI Board
      [
        [1.72, 3.02, -0.05],
        [1.45, 2.78, -0.06],
        [1.25, 2.62, -0.04],
      ],
      // SAP B1 Core -> Automation Gears
      [
        [3.7, 2.38, 0.15],
        [3.88, 1.1, 0.42],
        [3.55, 0.15, 0.65],
      ],
    ];

    const curves = definitions.map(
      (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))
    );
    const tubeGeos = curves.map((curve) => new THREE.TubeGeometry(curve, 44, 0.038, 10, false));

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
          speed: 0.24 + (cIdx % 2) * 0.04,
          initialPos: [pt.x, pt.y, pt.z],
        });
      }
    });

    return { curves, tubeGeos, pulses };
  }, []);

  const dustData = useMemo(() => {
    const count = 80;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const seed3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);
      const r3 = seed3 - Math.floor(seed3);

      positions[i * 3] = (r1 - 0.5) * 14;
      positions[i * 3 + 1] = r2 * 6.0 - 1.5;
      positions[i * 3 + 2] = (r3 - 0.5) * 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      barUnitGeo.dispose();
      trendLineData.tubeGeo.dispose();
      conduitPipes.tubeGeos.forEach((g) => g.dispose());
      dustData.dispose();
    };
  }, [barUnitGeo, trendLineData, conduitPipes, dustData]);

  useEffect(() => {
    transitioningCamRef.current = true;
    invalidate();
  }, [cameraPreset, invalidate]);

  useEffect(() => {
    invalidate();
  }, [selectedDivisionId, theme, autoOrbit, isPlaying, flowSpeed, invalidate]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    let needsMoreFrames = false;

    if (transitioningCamRef.current && controlsRef.current) {
      const targetCam = getArchCameraTarget(cameraPreset);
      _camPos.set(...targetCam.position);
      _camTarget.set(...targetCam.target);

      if (reducedMotion) {
        camera.position.copy(_camPos);
        controlsRef.current.target.copy(_camTarget);
        transitioningCamRef.current = false;
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPos.x, 6.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPos.y, 6.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, 6.5, dt);
        controlsRef.current.target.x = THREE.MathUtils.damp(
          controlsRef.current.target.x,
          _camTarget.x,
          6.5,
          dt
        );
        controlsRef.current.target.y = THREE.MathUtils.damp(
          controlsRef.current.target.y,
          _camTarget.y,
          6.5,
          dt
        );
        controlsRef.current.target.z = THREE.MathUtils.damp(
          controlsRef.current.target.z,
          _camTarget.z,
          6.5,
          dt
        );

        if (
          camera.position.distanceTo(_camPos) < 0.03 &&
          controlsRef.current.target.distanceTo(_camTarget) < 0.02
        ) {
          transitioningCamRef.current = false;
        } else {
          needsMoreFrames = true;
        }
      }
      controlsRef.current.update();
    }

    const activeAnim = (isPlaying && !isSoftwareGl && !reducedMotion) || burstIntensityRef.current > 0.01;
    if (activeAnim) {
      const effectiveSpeed = flowSpeed * (1 + burstIntensityRef.current * 2.4);
      simTimeRef.current += dt * effectiveSpeed;
      const t = simTimeRef.current;

      if (burstIntensityRef.current > 0.005) {
        burstIntensityRef.current = Math.max(0, burstIntensityRef.current - dt * 0.9);
      }

      if (rimLightRef.current) {
        rimLightRef.current.intensity = 3.2 + burstIntensityRef.current * 4.2;
      }

      // Subtle pointer-reactive parallax tilt on the central holographic monitor
      if (mainBoardGroupRef.current) {
        const targetRotY = state.pointer.x * 0.045;
        const targetRotX = -state.pointer.y * 0.03;
        mainBoardGroupRef.current.rotation.y = THREE.MathUtils.damp(
          mainBoardGroupRef.current.rotation.y,
          targetRotY,
          5,
          dt
        );
        mainBoardGroupRef.current.rotation.x = THREE.MathUtils.damp(
          mainBoardGroupRef.current.rotation.x,
          targetRotX,
          5,
          dt
        );
      }

      divisionNodes.forEach((node, idx) => {
        const barMesh = barMeshRefs.current[idx];
        const isSel = selectedDivisionId === node.id;
        const pulseScale =
          1 +
          Math.sin(t * 2.5 + idx * 0.65) * (0.05 + burstIntensityRef.current * 0.14) +
          (isSel ? 0.14 : 0);
        if (barMesh) {
          barMesh.scale.y = node.height * pulseScale;
        }
        const tNode = trendNodeRefs.current[idx];
        if (tNode) {
          const s =
            1 +
            Math.sin(t * 3.8 + idx) * 0.16 +
            burstIntensityRef.current * 0.35 +
            (isSel ? 0.25 : 0);
          tNode.scale.setScalar(s);
        }
      });

      FLOATING_ECOSYSTEM_CARDS.forEach((spec, idx) => {
        const cardGroup = floatingCardRefs.current[idx];
        if (cardGroup) {
          cardGroup.position.y = spec.basePos[1] + Math.sin(t * 1.6 + spec.phase) * 0.045;
          cardGroup.rotation.y = THREE.MathUtils.damp(
            cardGroup.rotation.y,
            Math.sin(t * 1.1 + spec.phase) * 0.06 + state.pointer.x * 0.08,
            5,
            dt
          );
        }
        const halo = haloRefs.current[idx];
        if (halo) {
          const hs = 1 + Math.sin(t * 2.8 + spec.phase) * 0.05 + burstIntensityRef.current * 0.12;
          halo.scale.setScalar(hs);
        }
      });

      // Interactive 3D Floating Gyroscope Nodes (natural floating, rotation, depth)
      if (leftFloatingGyroRef.current) {
        leftFloatingGyroRef.current.position.y = 1.52 + Math.sin(t * 1.8) * 0.11;
        leftFloatingGyroRef.current.rotation.y += dt * 0.85;
        leftFloatingGyroRef.current.rotation.x = Math.sin(t * 1.2) * 0.25 + state.pointer.y * 0.18;
      }
      if (leftGyroRingRef.current) {
        leftGyroRingRef.current.rotation.z -= dt * 1.4;
      }
      if (rightFloatingGyroRef.current) {
        rightFloatingGyroRef.current.position.y = 1.52 + Math.cos(t * 1.75) * 0.11;
        rightFloatingGyroRef.current.rotation.y -= dt * 0.9;
        rightFloatingGyroRef.current.rotation.x = Math.cos(t * 1.25) * 0.25 - state.pointer.y * 0.18;
      }
      if (rightGyroRingRef.current) {
        rightGyroRingRef.current.rotation.z += dt * 1.45;
      }

      const gearMultiplier = 1 + burstIntensityRef.current * 2.8;
      if (mainGearRef.current) mainGearRef.current.rotation.z -= dt * 0.95 * gearMultiplier;
      if (emeraldGearRef.current) emeraldGearRef.current.rotation.z += dt * 1.38 * gearMultiplier;
      if (whiteGearRef.current) whiteGearRef.current.rotation.z += dt * 1.72 * gearMultiplier;

      conduitPipes.pulses.forEach((p, idx) => {
        const mesh = pulseMeshRefs.current[idx];
        if (!mesh) return;
        const progress = (p.offset + t * p.speed) % 1;
        const pt = conduitPipes.curves[p.curveIndex].getPointAt(progress);
        mesh.position.copy(pt);
        const s = 1 + Math.sin((t * 6 + idx) % Math.PI) * 0.28 + burstIntensityRef.current * 0.55;
        mesh.scale.setScalar(s);
      });

      if (dustPointsRef.current) {
        dustPointsRef.current.rotation.y = t * 0.025;
      }

      needsMoreFrames = true;
    }

    if (needsMoreFrames && !isSoftwareGl) {
      invalidate();
    }
  });

  const bgFogColor = '#0A101D';
  const coinHeights = [5, 8, 11];

  return (
    <>
      <StudioEnv />
      <color attach="background" args={[bgFogColor]} />
      <fogExp2 attach="fog" args={[bgFogColor, 0.024]} />

      {/* Realistic Studio & Command Room Architectural Lighting */}
      <ambientLight color="#DBEAFE" intensity={0.75} />
      <directionalLight position={[6, 11, 8]} intensity={2.2} color="#FFFFFF" />
      <pointLight
        ref={rimLightRef}
        position={[0, 2.4, -2.1]}
        color="#10B981"
        intensity={3.2}
        distance={24}
      />
      <directionalLight position={[-7, 4, -4]} intensity={1.2} color="#38BDF8" />
      <pointLight position={[0, -1.1, 2.6]} color="#34D399" intensity={1.5} distance={14} />

      {/* Realistic 3D Enterprise BI & SAP Data Command Room Background & Structural Mounts */}
      <EnterpriseCommandRoomArchitecture accentColor="#10B981" />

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
            color="#10B981"
            emissive="#059669"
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
          <meshBasicMaterial color="#10B981" transparent opacity={0.42} />
        </mesh>
      </group>

      {/* 2. Central Power BI Upright Glass Monitor + 8 Interactive Extruded 3D Division Bars */}
      <group ref={mainBoardGroupRef} position={[0, 1.05, 0]}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelectDivision(null);
          }}
        >
          <boxGeometry args={[5.35, 3.32, 0.14]} />
          <meshPhysicalMaterial
            color="#0F172A"
            metalness={0.2}
            roughness={0.14}
            transmission={0.35}
            transparent
            opacity={0.95}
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

        {/* 8 Extruded 3D Rising Bars on the Board Face */}
        {divisionNodes.map((node, idx) => {
          const xPos = -1.96 + idx * 0.56;
          const isSelected = selectedDivisionId === node.id;
          const isDimmed = selectedDivisionId !== null && !isSelected;
          const isEmeraldBar = idx % 2 === 1 || isSelected;

          return (
            <mesh
              key={node.id}
              ref={(el) => {
                barMeshRefs.current[idx] = el;
              }}
              geometry={barUnitGeo}
              position={[xPos, -0.98, 0.16]}
              scale={[1, node.height, 1]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectDivision(isSelected ? null : node);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <meshStandardMaterial
                color={isSelected ? '#34D399' : isEmeraldBar ? '#10B981' : '#E2E8F0'}
                emissive={isSelected ? '#10B981' : isEmeraldBar ? '#059669' : '#1E293B'}
                emissiveIntensity={isSelected ? 0.85 : isEmeraldBar ? 0.5 : 0.18}
                metalness={isEmeraldBar ? 0.4 : 0.25}
                roughness={0.2}
                transparent={isDimmed}
                opacity={isDimmed ? 0.42 : 1}
              />
            </mesh>
          );
        })}

        {/* 3D Glowing Emerald Trend Line Tube + Pulsing Nodes + Peak Arrow Cone */}
        <mesh geometry={trendLineData.tubeGeo}>
          <meshStandardMaterial
            color="#34D399"
            emissive="#10B981"
            emissiveIntensity={0.85}
            roughness={0.18}
            metalness={0.3}
          />
        </mesh>

        {trendLineData.points.map((pt, idx) => {
          const node = divisionNodes[idx];
          const isSelected = selectedDivisionId === node.id;
          return (
            <mesh
              key={node.id}
              ref={(el) => {
                trendNodeRefs.current[idx] = el;
              }}
              position={pt}
              onClick={(e) => {
                e.stopPropagation();
                onSelectDivision(isSelected ? null : node);
              }}
            >
              <sphereGeometry args={[0.088, 16, 16]} />
              <meshStandardMaterial
                color="#F8FAFC"
                emissive={isSelected ? '#34D399' : '#10B981'}
                emissiveIntensity={isSelected ? 1.1 : 0.7}
                roughness={0.15}
              />
            </mesh>
          );
        })}

        <mesh
          position={[
            trendLineData.lastPt.x + 0.16,
            trendLineData.lastPt.y + 0.12,
            trendLineData.lastPt.z,
          ]}
          rotation={[0, 0, -Math.PI / 5]}
        >
          <coneGeometry args={[0.12, 0.28, 16]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#059669"
            emissiveIntensity={0.65}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* 3. Stanchion-Mounted Power Platform & SAP Business One Satellite Display Panels */}
      {FLOATING_ECOSYSTEM_CARDS.map((card, idx) => (
        <group
          key={card.id}
          ref={(el) => {
            floatingCardRefs.current[idx] = el;
          }}
          position={card.basePos}
        >
          <mesh>
            <boxGeometry args={[1.14, 1.14, 0.08]} />
            <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.26} />
          </mesh>
          <mesh
            ref={(el) => {
              haloRefs.current[idx] = el;
            }}
            position={[0, 0, -0.02]}
          >
            <ringGeometry args={[0.64, 0.69, 32]} />
            <meshBasicMaterial color="#10B981" side={THREE.DoubleSide} transparent opacity={0.68} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[1.06, 1.06]} />
            <meshBasicMaterial map={badgeTextures[idx]} transparent />
          </mesh>
        </group>
      ))}

      {/* 4. Left Finance Wing: Pedestal-Mounted Coin Cylinders + Stanchion-Mounted Portfolio Display */}
      <group position={[-3.45, -1.15, 0.75]}>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[1.12, 1.26, 0.2, 32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.15, 0.03, 16, 48]} />
          <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.65} />
        </mesh>

        {coinHeights.map((count, stackIdx) => {
          const x = -0.46 + stackIdx * 0.46;
          const z = stackIdx === 1 ? -0.18 : 0.14;
          return (
            <group key={stackIdx} position={[x, 0, z]}>
              {Array.from({ length: count }).map((_, coinIdx) => {
                const isTopOrAccent = coinIdx === count - 1 || coinIdx % 3 === 0;
                return (
                  <mesh key={coinIdx} position={[0, coinIdx * 0.095 + 0.04, 0]}>
                    <cylinderGeometry args={[0.31, 0.31, 0.078, 24]} />
                    <meshStandardMaterial
                      color={isTopOrAccent ? '#10B981' : '#E2E8F0'}
                      emissive={isTopOrAccent ? '#059669' : '#000000'}
                      emissiveIntensity={isTopOrAccent ? 0.48 : 0}
                      metalness={isTopOrAccent ? 0.45 : 0.88}
                      roughness={0.2}
                    />
                  </mesh>
                );
              })}
            </group>
          );
        })}

        {/* Physical Support Pole for Mini Finance Badge */}
        <mesh position={[0, 0.85, -0.35]}>
          <cylinderGeometry args={[0.04, 0.04, 1.65, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh ref={financeMiniCardRef} position={[0, 1.68, -0.32]}>
          <planeGeometry args={[0.92, 0.92]} />
          <meshBasicMaterial map={financeCardTexture} transparent side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 5. Right Automation Wing: Axle-Mounted Counter-Rotating Interlocking 3D Gears */}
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
          gearRef={emeraldGearRef}
          position={[0.96, -0.42, 0.12]}
          outerRadius={0.56}
          thickness={0.22}
          teethCount={9}
          bodyColor="#10B981"
          hubColor="#1E293B"
          emissive="#059669"
          emissiveIntensity={0.55}
        />
        <ProceduralGear
          gearRef={whiteGearRef}
          position={[-0.78, -0.58, -0.08]}
          outerRadius={0.46}
          thickness={0.18}
          teethCount={8}
          bodyColor="#F8FAFC"
          hubColor="#10B981"
        />
      </group>

      {/* 6. Translucent Emerald Glass Conduits + 20 Flowing Energy Pulse Particles */}
      {conduitPipes.tubeGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshPhysicalMaterial
            color="#10B981"
            emissive="#059669"
            emissiveIntensity={0.32}
            roughness={0.2}
            transmission={0.6}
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
          <meshBasicMaterial color="#6EE7B7" />
        </mesh>
      ))}

      {/* 7. Interactive 3D Floating Precision Gyroscope Telemetry Nodes */}
      <group
        ref={leftFloatingGyroRef}
        position={[-2.95, 1.52, 0.88]}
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
        {/* Primary Crystalline Octahedron Core */}
        <mesh>
          <octahedronGeometry args={[0.21, 0]} />
          <meshStandardMaterial
            color="#34D399"
            emissive="#10B981"
            emissiveIntensity={0.75}
            metalness={0.45}
            roughness={0.16}
          />
        </mesh>
        {/* Secondary Brushed Titanium Gimbal Ring */}
        <mesh ref={leftGyroRingRef} rotation={[Math.PI / 3, 0.3, 0]}>
          <torusGeometry args={[0.34, 0.024, 14, 36]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.88} roughness={0.18} />
        </mesh>
        {/* Accent Emerald Outer Ring */}
        <mesh rotation={[-Math.PI / 4, 0, Math.PI / 6]}>
          <torusGeometry args={[0.42, 0.016, 12, 36]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#059669"
            emissiveIntensity={0.6}
            metalness={0.5}
            roughness={0.22}
          />
        </mesh>
      </group>

      <group
        ref={rightFloatingGyroRef}
        position={[2.95, 1.52, 0.88]}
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
        <mesh>
          <octahedronGeometry args={[0.21, 0]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={0.72}
            metalness={0.45}
            roughness={0.16}
          />
        </mesh>
        <mesh ref={rightGyroRingRef} rotation={[-Math.PI / 3, -0.3, 0]}>
          <torusGeometry args={[0.34, 0.024, 14, 36]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh rotation={[Math.PI / 4, 0, -Math.PI / 6]}>
          <torusGeometry args={[0.42, 0.016, 12, 36]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#059669"
            emissiveIntensity={0.6}
            metalness={0.5}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* 8. Subtle Ambient Data Dust Particles */}
      <points ref={dustPointsRef} geometry={dustData}>
        <pointsMaterial color="#34D399" size={0.048} transparent opacity={0.45} />
      </points>

      <OrbitControls
        ref={controlsRef}
        enableZoom
        minDistance={4.8}
        maxDistance={16}
        enablePan={false}
        enableDamping={!isSoftwareGl}
        dampingFactor={0.06}
        autoRotate={autoOrbit && !isSoftwareGl && !reducedMotion}
        autoRotateSpeed={0.45}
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
      dpr={isSoftwareGl ? 1 : [1, 1.5]}
      frameloop="demand"
      camera={{ position: [0, 1.85, 11.2], fov: 40, near: 0.1, far: 60 }}
      gl={{
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <HolographicEcosystemRig {...props} />
      {isSoftwareGl && isVisible && !reducedMotion && (
        <SoftwareArchPacer
          active
          triggerKey={`${theme}-${cameraPreset}-${selectedDivisionId ?? 'all'}-${burstTrigger}`}
        />
      )}
    </Canvas>
  );
}
