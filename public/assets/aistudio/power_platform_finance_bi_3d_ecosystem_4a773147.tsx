import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  BarChart3,
  Zap,
  RotateCcw,
  Eye,
  TrendingUp,
  Layers,
  Play,
  Pause,
  Sparkles,
  DollarSign,
  Cpu
} from 'lucide-react';

/**
 * Corporate Color Palette:
 * - Emerald Green: #10B981 / #34D399 / #059669
 * - Slate Gray: #1E293B / #334155 / #94A3B8
 * - Matte Black: #090D16 / #0F172A
 * - Crisp White: #F8FAFC / #FFFFFF
 */

const CAMERA_PRESETS = {
  overview: { label: 'Executive Overview', pos: [0, 2.2, 11.5], target: [0, 0.5, 0] },
  biFocus: { label: 'Power BI Dashboard', pos: [0, 1.4, 6.2], target: [0, 1.0, 0] },
  financeFocus: { label: 'Finance & ROI', pos: [-4.5, 1.2, 5.8], target: [-2.2, 0.2, 0.5] },
  automationFocus: { label: 'Power Automate', pos: [4.8, 1.6, 5.8], target: [2.4, 0.5, 0.3] }
};

export default function App() {
  const mountRef = useRef(null);

  // Interactive UI States
  const [activePreset, setActivePreset] = useState('overview');
  const [isPlaying, setIsPlaying] = useState(true);
  const [flowSpeed, setFlowSpeed] = useState(1);
  const [burstCounter, setBurstCounter] = useState(0);
  const [activeNodeInfo, setActiveNodeInfo] = useState({
    title: 'Power BI Enterprise Hub',
    metric: '+42.8% YoY ROI',
    subtitle: 'Real-time Financial Forecasting & Automated Dataverse Pipelines'
  });

  // Mutable refs for animation loop synchronization without re-mounting WebGL
  const stateRef = useRef({
    isPlaying: true,
    flowSpeed: 1,
    targetCamPos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    targetLookAt: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
    isUserDragging: false,
    spherical: new THREE.Spherical(11.7, Math.PI / 2.25, 0),
    burstIntensity: 0
  });

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.flowSpeed = flowSpeed;
  }, [flowSpeed]);

  const handleCameraPreset = useCallback((presetKey) => {
    setActivePreset(presetKey);
    const preset = CAMERA_PRESETS[presetKey];
    if (preset) {
      const vec = new THREE.Vector3(...preset.pos);
      stateRef.current.targetCamPos.copy(vec);
      stateRef.current.targetLookAt.set(...preset.target);
      stateRef.current.spherical.setFromVector3(vec);

      if (presetKey === 'overview') {
        setActiveNodeInfo({
          title: 'Power Platform Ecosystem',
          metric: '$14.2M Net Impact',
          subtitle: 'Unified Power BI, Power Apps, Power Automate & Dataverse Telemetry'
        });
      } else if (presetKey === 'biFocus') {
        setActiveNodeInfo({
          title: 'Power BI Financial Core',
          metric: '+42% ROI Forecast',
          subtitle: 'Live Multi-Dimensional Revenue Analytics & Executive KPIs'
        });
      } else if (presetKey === 'financeFocus') {
        setActiveNodeInfo({
          title: 'Corporate Treasury & Capital',
          metric: '99.4% Margin Accuracy',
          subtitle: 'Automated Ledger Reconciliation & Cash Flow Modeling'
        });
      } else if (presetKey === 'automationFocus') {
        setActiveNodeInfo({
          title: 'Power Automate Engine',
          metric: '1,840 Hrs/Mo Saved',
          subtitle: 'Zero-Touch Approval Workflows & Real-Time Data Sync'
        });
      }
    }
  }, []);

  const triggerDataBurst = () => {
    stateRef.current.burstIntensity = 1.0;
    setBurstCounter((c) => c + 1);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene, Camera & Renderer Setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16); // Matte Black-Slate
    scene.fog = new THREE.FogExp2(0x090d16, 0.032);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // 2. Corporate Studio Lighting (Emerald, Crisp White, Cool Slate)
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const emeraldRimLight = new THREE.PointLight(0x10b981, 3.2, 22);
    emeraldRimLight.position.set(0, 2.5, 2.5);
    scene.add(emeraldRimLight);

    const coolBackLight = new THREE.DirectionalLight(0x94a3b8, 0.9);
    coolBackLight.position.set(-8, 6, -6);
    scene.add(coolBackLight);

    // 3. Helper: Dynamic Canvas Texture Generator for Crisp Corporate Typography & Icons
    const createDashboardTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');

      // Glassmorphic Matte Black & Slate Background
      const grad = ctx.createLinearGradient(0, 0, 1024, 640);
      grad.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
      grad.addColorStop(1, 'rgba(9, 13, 22, 0.97)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 640);

      // Subtle Emerald Border
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 1008, 624);

      // Header Bar
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 38px Inter, system-ui, sans-serif';
      ctx.fillText('POWER BI', 48, 72);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 20px Inter, system-ui, sans-serif';
      ctx.fillText('EXECUTIVE FINANCE & ANALYTICS', 250, 70);

      // Status Pills
      const drawPill = (x, y, w, h, bg, border, text, textColor) => {
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 10);
        ctx.fill();
        ctx.strokeStyle = border;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = textColor;
        ctx.font = 'bold 20px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(text, x + w / 2, y + 31);
        ctx.textAlign = 'left';
      };

      drawPill(48, 102, 150, 46, 'rgba(16, 185, 129, 0.22)', '#10B981', 'FINANCE', '#34D399');
      drawPill(216, 102, 230, 46, 'rgba(51, 65, 85, 0.55)', '#64748B', 'REVENUE FORECAST', '#F8FAFC');
      drawPill(464, 102, 165, 46, 'rgba(16, 185, 129, 0.3)', '#34D399', '+42% ROI', '#FFFFFF');

      // Subtle Horizontal Grid Lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const y = 210 + i * 85;
        ctx.beginPath();
        ctx.moveTo(48, y);
        ctx.lineTo(976, y);
        ctx.stroke();
      }

      // Bottom Footer Axis Labels
      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 18px Inter, system-ui, sans-serif';
      const quarters = ['Q1 FY25', 'Q2 FY25', 'Q3 FY25', 'Q4 FY25', 'Q1 FY26', 'Q2 FY26', 'Q3 FY26', 'Q4 PROJ'];
      quarters.forEach((q, idx) => {
        ctx.fillText(q, 72 + idx * 112, 592);
      });

      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      return tex;
    };

    const createBadgeTexture = (title, subtitle, accent = '#10B981') => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.beginPath();
      ctx.roundRect(24, 24, 464, 464, 64);
      ctx.fill();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 10;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 54px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, 256, 245);

      ctx.fillStyle = accent;
      ctx.font = 'bold 34px Inter, system-ui, sans-serif';
      ctx.fillText(subtitle, 256, 310);

      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      return tex;
    };

    // 4. Architectural Floor Grid & Sleek Executive Pedestal
    const gridHelper = new THREE.GridHelper(36, 36, 0x10b981, 0x1e293b);
    gridHelper.position.y = -2.35;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.35;
    scene.add(gridHelper);

    const floorPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({
        color: 0x090d16,
        roughness: 0.35,
        metalness: 0.7
      })
    );
    floorPlane.rotation.x = -Math.PI / 2;
    floorPlane.position.y = -2.36;
    floorPlane.receiveShadow = true;
    scene.add(floorPlane);

    // Sleek Executive Console Base (Slate Gray, Matte Black & Emerald Glow Trim)
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(0, -1.75, 0.4);
    scene.add(consoleGroup);

    const pedestalPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 1.05, 1.2, 32),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.8 })
    );
    pedestalPillar.position.y = -0.1;
    consoleGroup.add(pedestalPillar);

    const consoleDeck = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.16, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.25, metalness: 0.75 })
    );
    consoleDeck.position.y = 0.52;
    consoleGroup.add(consoleDeck);

    const consoleTrim = new THREE.Mesh(
      new THREE.BoxGeometry(5.68, 0.05, 2.18),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 0.85
      })
    );
    consoleTrim.position.y = 0.46;
    consoleGroup.add(consoleTrim);

    // Center Interactive Tablet on Console
    const tabletMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.08, 1.15),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.9 })
    );
    tabletMesh.position.set(0, 0.64, 0.15);
    tabletMesh.rotation.x = 0.22;
    consoleGroup.add(tabletMesh);

    const tabletScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 1.0),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.28 })
    );
    tabletScreen.position.set(0, 0.685, 0.14);
    tabletScreen.rotation.x = -Math.PI / 2 + 0.22;
    consoleGroup.add(tabletScreen);

    // 5. Central Power BI Holographic Glass Panel & Animated 3D Bars + Trend Line
    const mainBoardGroup = new THREE.Group();
    mainBoardGroup.position.set(0, 1.05, 0);
    scene.add(mainBoardGroup);

    // Glass Panel Frame
    const panelWidth = 5.4;
    const panelHeight = 3.35;
    const panelGeo = new THREE.BoxGeometry(panelWidth, panelHeight, 0.12);
    const panelMat = new THREE.MeshPhysicalMaterial({
      map: createDashboardTexture(),
      color: 0xffffff,
      roughness: 0.15,
      metalness: 0.1,
      transmission: 0.25,
      transparent: true,
      opacity: 0.96
    });
    const mainPanel = new THREE.Mesh(panelGeo, panelMat);
    mainBoardGroup.add(mainPanel);

    // Outer Metallic Slate Frame
    const frameRim = new THREE.Mesh(
      new THREE.BoxGeometry(panelWidth + 0.14, panelHeight + 0.14, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.25, metalness: 0.85 })
    );
    frameRim.position.z = -0.04;
    mainBoardGroup.add(frameRim);

    // 3D Extruded Rising Bar Chart inside Power BI Panel
    const barValues = [0.55, 0.95, 0.72, 1.25, 0.92, 1.58, 1.28, 1.95];
    const bars = [];
    const barBaseY = -1.18;
    const barStartX = -2.1;
    const barSpacing = 0.6;

    barValues.forEach((targetH, idx) => {
      const isHighlight = idx % 2 === 1 || idx === barValues.length - 1;
      const barMat = new THREE.MeshStandardMaterial({
        color: isHighlight ? 0x10b981 : 0xe2e8f0,
        emissive: isHighlight ? 0x059669 : 0x334155,
        emissiveIntensity: isHighlight ? 0.55 : 0.2,
        roughness: 0.2,
        metalness: 0.5
      });

      const barGeo = new THREE.BoxGeometry(0.34, 1, 0.22);
      // Shift geometry origin to bottom so scaling grows upward cleanly
      barGeo.translate(0, 0.5, 0);

      const barMesh = new THREE.Mesh(barGeo, barMat);
      barMesh.position.set(barStartX + idx * barSpacing, barBaseY, 0.16);
      barMesh.scale.y = targetH;
      mainBoardGroup.add(barMesh);
      bars.push({ mesh: barMesh, baseH: targetH, phase: idx * 0.65 });
    });

    // 3D Glowing Trend Line & Data Nodes above Bars
    const trendPoints = barValues.map(
      (h, idx) => new THREE.Vector3(barStartX + idx * barSpacing, barBaseY + h + 0.28, 0.32)
    );
    const trendCurve = new THREE.CatmullRomCurve3(trendPoints);
    const trendTubeGeo = new THREE.TubeGeometry(trendCurve, 64, 0.032, 12, false);
    const trendTubeMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.3,
      roughness: 0.1
    });
    const trendTube = new THREE.Mesh(trendTubeGeo, trendTubeMat);
    mainBoardGroup.add(trendTube);

    // Trend Arrow Head at Peak
    const arrowCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.28, 16),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x34d399,
        emissiveIntensity: 1.2
      })
    );
    const lastPt = trendPoints[trendPoints.length - 1];
    arrowCone.position.set(lastPt.x + 0.12, lastPt.y + 0.14, lastPt.z);
    arrowCone.rotation.z = -Math.PI / 4;
    mainBoardGroup.add(arrowCone);

    // Glowing Sphere Vertices on Trend Line
    const trendNodes = [];
    trendPoints.forEach((pt, idx) => {
      const nodeMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 16, 16),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0x10b981,
          emissiveIntensity: 1.4
        })
      );
      nodeMesh.position.copy(pt);
      mainBoardGroup.add(nodeMesh);
      trendNodes.push({ mesh: nodeMesh, baseY: pt.y, phase: idx * 0.65 });
    });

    // 6. Power Platform Ecosystem Floating Nodes (Top & Side Holographic Modules)
    const floatingNodesGroup = new THREE.Group();
    scene.add(floatingNodesGroup);

    const nodeConfigs = [
      {
        title: 'POWER APPS',
        subtitle: 'Custom UI',
        pos: [-1.6, 3.45, 0.2],
        accent: '#34D399'
      },
      {
        title: 'AUTOMATE',
        subtitle: 'Cloud Flows',
        pos: [1.6, 3.45, 0.2],
        accent: '#10B981'
      },
      {
        title: 'DATAVERSE',
        subtitle: 'Unified Data',
        pos: [3.65, 2.75, 0.3],
        accent: '#E2E8F0'
      },
      {
        title: 'KPI SPARK',
        subtitle: 'Live Margin',
        pos: [-3.65, 2.75, 0.3],
        accent: '#34D399'
      }
    ];

    const ecosystemCards = nodeConfigs.map((cfg, i) => {
      const cardGroup = new THREE.Group();
      cardGroup.position.set(...cfg.pos);

      const cardMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 1.18, 0.14),
        new THREE.MeshPhysicalMaterial({
          map: createBadgeTexture(cfg.title, cfg.subtitle, cfg.accent),
          roughness: 0.2,
          metalness: 0.3,
          transparent: true,
          opacity: 0.95
        })
      );
      cardGroup.add(cardMesh);

      // Subtle glowing halo ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.72, 32),
        new THREE.MeshBasicMaterial({
          color: 0x10b981,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.45
        })
      );
      ring.position.z = -0.05;
      cardGroup.add(ring);

      floatingNodesGroup.add(cardGroup);
      return { group: cardGroup, baseY: cfg.pos[1], phase: i * 1.1 };
    });

    // 7. Finance Elements: Stacked Silver & Emerald Coins + Floating Holographic $ Symbols
    const financeGroup = new THREE.Group();
    financeGroup.position.set(-3.45, -1.15, 0.75);
    scene.add(financeGroup);

    const createCoinStack = (x, z, count, isEmerald) => {
      const stack = new THREE.Group();
      stack.position.set(x, 0, z);
      const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.11, 32);
      const coinMat = new THREE.MeshStandardMaterial({
        color: isEmerald ? 0x10b981 : 0xe2e8f0,
        emissive: isEmerald ? 0x059669 : 0x1e293b,
        emissiveIntensity: isEmerald ? 0.35 : 0.15,
        roughness: 0.22,
        metalness: 0.88
      });

      for (let i = 0; i < count; i++) {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        coin.position.y = i * 0.13;
        coin.castShadow = true;
        stack.add(coin);
      }
      financeGroup.add(stack);
      return stack;
    };

    const coinStack1 = createCoinStack(-0.45, 0.1, 7, true);
    const coinStack2 = createCoinStack(0.35, 0.35, 5, false);
    const coinStack3 = createCoinStack(0.1, -0.45, 9, true);

    // Floating Mini Finance Card on Left
    const miniChartCard = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 1.05, 0.08),
      new THREE.MeshPhysicalMaterial({
        map: createBadgeTexture('$14.2M', 'NET REVENUE', '#34D399'),
        transparent: true,
        opacity: 0.94,
        roughness: 0.15
      })
    );
    miniChartCard.position.set(-0.15, 1.85, 0.15);
    miniChartCard.rotation.y = 0.25;
    financeGroup.add(miniChartCard);

    // 8. Power Automate Elements: Precision Interlocking 3D Gears on Right
    const automationGroup = new THREE.Group();
    automationGroup.position.set(3.55, -0.45, 0.65);
    scene.add(automationGroup);

    const createGearMesh = (radius, teethCount, thickness, colorHex, emissiveHex) => {
      const gearGroup = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, thickness, 28),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: emissiveHex,
          emissiveIntensity: 0.25,
          roughness: 0.28,
          metalness: 0.85
        })
      );
      body.rotation.x = Math.PI / 2;
      gearGroup.add(body);

      // Inner Hub Cutout Look
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.34, radius * 0.34, thickness + 0.03, 24),
        new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.4, metalness: 0.9 })
      );
      hub.rotation.x = Math.PI / 2;
      gearGroup.add(hub);

      // Gear Teeth
      const toothGeo = new THREE.BoxGeometry(radius * 0.26, radius * 0.28, thickness);
      const toothMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: emissiveHex,
        emissiveIntensity: 0.3,
        roughness: 0.25,
        metalness: 0.85
      });

      for (let i = 0; i < teethCount; i++) {
        const angle = (i / teethCount) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeo, toothMat);
        tooth.position.set(Math.cos(angle) * radius * 0.88, Math.sin(angle) * radius * 0.88, 0);
        tooth.rotation.z = angle;
        gearGroup.add(tooth);
      }

      return gearGroup;
    };

    const mainGear = createGearMesh(0.75, 12, 0.18, 0x94a3b8, 0x1e293b);
    mainGear.position.set(0, 0.45, 0);
    automationGroup.add(mainGear);

    const emeraldGear = createGearMesh(0.52, 9, 0.18, 0x10b981, 0x059669);
    emeraldGear.position.set(-0.85, -0.35, 0.08);
    automationGroup.add(emeraldGear);

    const whiteGear = createGearMesh(0.45, 8, 0.16, 0xf8fafc, 0x334155);
    whiteGear.position.set(0.75, -0.45, -0.05);
    automationGroup.add(whiteGear);

    // 9. Glowing Data Conduits & Animated Data Stream Particles
    const conduitPaths = [
      // Top Power Apps to Power BI
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.6, 2.85, 0.15),
        new THREE.Vector3(-1.6, 2.35, 0.05),
        new THREE.Vector3(-0.75, 2.35, 0.0),
        new THREE.Vector3(-0.75, 2.7, 0.0)
      ]),
      // Top Automate to Power BI
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.6, 2.85, 0.15),
        new THREE.Vector3(1.6, 2.35, 0.05),
        new THREE.Vector3(0.75, 2.35, 0.0),
        new THREE.Vector3(0.75, 2.7, 0.0)
      ]),
      // Finance Coins to Power BI
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.3, -0.3, 0.6),
        new THREE.Vector3(-2.1, -0.3, 0.25),
        new THREE.Vector3(-2.1, 0.4, 0.05),
        new THREE.Vector3(-2.7, 0.4, 0.0)
      ]),
      // Automation Gears to Power BI
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.3, 0.0, 0.55),
        new THREE.Vector3(2.2, 0.0, 0.25),
        new THREE.Vector3(2.2, 0.7, 0.05),
        new THREE.Vector3(2.7, 0.7, 0.0)
      ]),
      // Console Base to Power BI Core
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1.1, 0.3),
        new THREE.Vector3(0, -0.65, 0.1),
        new THREE.Vector3(0, -0.62, 0.0)
      ])
    ];

    const streamParticles = [];
    const particleGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });

    conduitPaths.forEach((curve) => {
      // Translucent Glass Pipe
      const pipeGeo = new THREE.TubeGeometry(curve, 32, 0.045, 10, false);
      const pipeMat = new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.38,
        roughness: 0.1
      });
      const pipeMesh = new THREE.Mesh(pipeGeo, pipeMat);
      scene.add(pipeMesh);

      // Spawn 6 flowing energy pulses per conduit
      for (let p = 0; p < 6; p++) {
        const pMesh = new THREE.Mesh(particleGeo, particleMat);
        scene.add(pMesh);
        streamParticles.push({
          mesh: pMesh,
          curve,
          progress: p / 6,
          speed: 0.28 + Math.random() * 0.15
        });
      }
    });

    // Ambient Floating Corporate Data Dust
    const dustCount = 160;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 18;
      dustPositions[i * 3 + 1] = (Math.random() - 0.3) * 10;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x34d399,
      size: 0.055,
      transparent: true,
      opacity: 0.55
    });
    const ambientDust = new THREE.Points(dustGeo, dustMat);
    scene.add(ambientDust);

    // 10. Interactive Mouse & Touch Orbit Controls
    let prevX = 0;
    let prevY = 0;

    const onPointerDown = (e) => {
      stateRef.current.isUserDragging = true;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      prevX = clientX;
      prevY = clientY;
    };

    const onPointerMove = (e) => {
      if (!stateRef.current.isUserDragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const deltaX = clientX - prevX;
      const deltaY = clientY - prevY;
      prevX = clientX;
      prevY = clientY;

      stateRef.current.spherical.theta -= deltaX * 0.0065;
      stateRef.current.spherical.phi = Math.max(
        0.35,
        Math.min(Math.PI / 1.85, stateRef.current.spherical.phi - deltaY * 0.0065)
      );

      stateRef.current.targetCamPos.setFromSpherical(stateRef.current.spherical);
    };

    const onPointerUp = () => {
      stateRef.current.isUserDragging = false;
    };

    const onWheel = (e) => {
      e.preventDefault();
      stateRef.current.spherical.radius = Math.max(
        4.5,
        Math.min(18, stateRef.current.spherical.radius + e.deltaY * 0.008)
      );
      stateRef.current.targetCamPos.setFromSpherical(stateRef.current.spherical);
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    domElem.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);
    domElem.addEventListener('wheel', onWheel, { passive: false });

    // 11. Responsive Window Resize Handler
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth || window.innerWidth;
      const newH = container.clientHeight || window.innerHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };
    window.addEventListener('resize', handleResize);

    // 12. Main 60fps Animation Loop
    let animationFrameId;
    const clock = new THREE.Clock();
    let elapsedSimTime = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      // Decay burst pulse smoothly
      if (stateRef.current.burstIntensity > 0) {
        stateRef.current.burstIntensity = Math.max(0, stateRef.current.burstIntensity - delta * 0.85);
      }

      const activeSpeed = stateRef.current.isPlaying
        ? stateRef.current.flowSpeed + stateRef.current.burstIntensity * 3.2
        : 0;

      elapsedSimTime += delta * activeSpeed;

      // Smooth Camera Interpolation
      camera.position.lerp(stateRef.current.targetCamPos, 0.065);
      camera.lookAt(stateRef.current.targetLookAt);

      // Gentle Breathing Float on Main Power BI Dashboard
      mainBoardGroup.position.y = 1.05 + Math.sin(elapsedSimTime * 1.4) * 0.055;

      // Animate 3D Power BI Bars & Trend Line Nodes
      bars.forEach((b, idx) => {
        const wave = Math.sin(elapsedSimTime * 2.2 + b.phase) * 0.14;
        const burstBoost = stateRef.current.burstIntensity * 0.25;
        const currentH = Math.max(0.25, b.baseH + wave + burstBoost);
        b.mesh.scale.y = currentH;

        if (trendNodes[idx]) {
          trendNodes[idx].mesh.position.y = barBaseY + currentH + 0.28;
          const pulseScale = 1 + Math.sin(elapsedSimTime * 4 + idx) * 0.2 + stateRef.current.burstIntensity * 0.5;
          trendNodes[idx].mesh.scale.setScalar(pulseScale);
        }
      });

      // Float Ecosystem Cards
      ecosystemCards.forEach((card) => {
        card.group.position.y = card.baseY + Math.sin(elapsedSimTime * 1.8 + card.phase) * 0.09;
      });

      // Rotate Interlocking Power Automate Gears
      mainGear.rotation.z -= delta * 0.75 * activeSpeed;
      emeraldGear.rotation.z += delta * 1.0 * activeSpeed;
      whiteGear.rotation.z += delta * 1.12 * activeSpeed;

      // Subtle Coin & Finance Card Hover
      miniChartCard.position.y = 1.85 + Math.sin(elapsedSimTime * 1.6) * 0.07;
      coinStack1.rotation.y = Math.sin(elapsedSimTime * 0.8) * 0.15;
      coinStack2.rotation.y = -Math.sin(elapsedSimTime * 0.8) * 0.15;

      // Advance Glowing Data Stream Particles Along Conduits
      streamParticles.forEach((p) => {
        p.progress = (p.progress + delta * p.speed * activeSpeed) % 1;
        const pt = p.curve.getPointAt(p.progress);
        p.mesh.position.copy(pt);
        const s = 1 + stateRef.current.burstIntensity * 0.85;
        p.mesh.scale.setScalar(s);
      });

      // Subtle Ambient Dust Drift
      ambientDust.rotation.y = elapsedSimTime * 0.04;

      // Dynamic Emerald Rim Pulse
      emeraldRimLight.intensity = 3.0 + Math.sin(elapsedSimTime * 2.5) * 0.6 + stateRef.current.burstIntensity * 3.5;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      domElem.removeEventListener('mousedown', onPointerDown);
      domElem.removeEventListener('touchstart', onPointerDown);
      domElem.removeEventListener('wheel', onWheel);
      if (container && domElem.parentNode === container) {
        container.removeChild(domElem);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#090D16] text-slate-100 font-sans select-none">
      {/* Fullscreen 3D WebGL Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Corporate Brand & Live Telemetry Header */}
      <header className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3.5 bg-slate-950/80 backdrop-blur-md border border-slate-800/90 px-4 py-3 rounded-2xl shadow-2xl">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold tracking-wide text-white">
                POWER PLATFORM <span className="text-emerald-400">BI & FINANCE</span>
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live 3D
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Drag to orbit • Scroll to zoom • Select view presets below
            </p>
          </div>
        </div>

        {/* Dynamic Active Focus KPI Card */}
        <div className="pointer-events-auto bg-slate-950/80 backdrop-blur-md border border-emerald-500/30 px-4 py-3 rounded-2xl shadow-2xl max-w-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {activeNodeInfo.title}
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {activeNodeInfo.metric}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            {activeNodeInfo.subtitle}
          </p>
        </div>
      </header>

      {/* Bottom Interactive Studio Control Dock */}
      <footer className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 w-[94%] max-w-4xl pointer-events-none">
        <div className="pointer-events-auto bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 p-2.5 sm:p-3 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.75)] flex flex-wrap items-center justify-between gap-2">
          {/* Camera Perspective Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.entries(CAMERA_PRESETS).map(([key, item]) => {
              const isSelected = activePreset === key;
              return (
                <button
                  key={key}
                  onClick={() => handleCameraPreset(key)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.45)]'
                      : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                  }`}
                >
                  {key === 'overview' && <Eye className="w-3.5 h-3.5" />}
                  {key === 'biFocus' && <TrendingUp className="w-3.5 h-3.5" />}
                  {key === 'financeFocus' && <DollarSign className="w-3.5 h-3.5" />}
                  {key === 'automationFocus' && <Cpu className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Simulation Controls: Play/Pause, Flow Speed, Data Sync Burst */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={() => setIsPlaying((p) => !p)}
              title={isPlaying ? 'Pause Animation' : 'Resume Animation'}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4 text-emerald-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
            </button>

            <button
              onClick={() => setFlowSpeed((s) => (s === 1 ? 2 : 1))}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-800 transition-colors"
            >
              {flowSpeed}x Speed
            </button>

            <button
              onClick={triggerDataBurst}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-950 text-xs font-bold transition-all flex items-center gap-1.5 shadow-md active:scale-95"
            >
              <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
              <span>Sync Pipeline</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}