import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  BarChart3,
  Zap,
  Eye,
  TrendingUp,
  Play,
  Pause,
  DollarSign,
  Cpu,
  Box,
  Compass
} from 'lucide-react';

/**
 * Corporate & Fintech Palette:
 * - Emerald Green: #10B981 / #34D399 / #059669 / #064E3B
 * - Slate Gray:    #94A3B8 / #64748B / #334155 / #1E293B
 * - Matte Black:   #090D16 / #0F172A / #111827
 * - Crisp White:   #FFFFFF / #F8FAFC / #E2E8F0
 */

const NODE_INSPECT_DATA = {
  powerBi: {
    id: 'powerBi',
    badge: 'POWER BI • EXECUTIVE CORE',
    title: 'Enterprise Financial Intelligence Hub',
    metric: '+42.8% YoY Growth',
    subMetric: 'EBITDA Margin: 28.4% | Variance: -1.2%',
    description:
      'Consolidates multi-entity general ledgers into real-time Power BI DAX models for instant cash-flow, revenue forecasting, and executive margin visibility.',
    tags: ['Power BI', 'DAX Modeling', 'Revenue Forecast', 'Executive KPIs']
  },
  finance: {
    id: 'finance',
    badge: 'CORPORATE FINANCE & IFRS',
    title: 'Treasury, Ledger & ACCA / IFRS Governance',
    metric: '99.6% Audit Precision',
    subMetric: 'ACCA / IFRS Standards • SME & Enterprise Capital',
    description:
      'Combines rigorous financial accounting principles with automated variance tracking, working-capital optimization, and crystal-clear balance sheet reconciliation.',
    tags: ['ACCA / IFRS', 'Cash Flow', 'Financial Modeling', 'Variance Control']
  },
  powerPlatform: {
    id: 'powerPlatform',
    badge: 'MICROSOFT POWER PLATFORM',
    title: 'Power Apps, Power Automate & Dataverse',
    metric: '1,840+ Hrs/Yr Saved',
    subMetric: 'Zero-Touch Approvals & Live Dataverse Sync',
    description:
      'End-to-end low-code automation ecosystem replacing manual spreadsheet workflows with governed Power Apps intake forms, Dataverse tables, and automated Power Automate approval pipelines.',
    tags: ['Power Apps', 'Power Automate', 'Dataverse', 'ETL Pipelines']
  },
  analytics: {
    id: 'analytics',
    badge: 'QUANTITATIVE ADVISORY',
    title: 'Decision Intelligence & Scenario Modeling',
    metric: '3.4x ROI Multiplier',
    subMetric: 'Predictive Forecasting & Automated Reporting',
    description:
      'Bridges corporate financial strategy with interactive BI storytelling, variance diagnostics, and automated executive decision support.',
    tags: ['Predictive BI', 'Scenario Analysis', 'Data Governance']
  }
};

const CAMERA_PRESETS = {
  overview: {
    label: 'Executive Studio',
    pos: [0, 2.35, 11.4],
    target: [0, 0.55, 0],
    nodeKey: 'powerBi'
  },
  isometric: {
    label: '3/4 Isometric',
    pos: [7.6, 5.4, 8.2],
    target: [0, 0.35, 0.2],
    nodeKey: 'powerBi'
  },
  biFocus: {
    label: 'Power BI Core',
    pos: [0, 1.35, 5.85],
    target: [0, 1.05, 0],
    nodeKey: 'powerBi'
  },
  financeFocus: {
    label: 'Finance & ACCA',
    pos: [-4.6, 1.35, 5.6],
    target: [-2.6, 0.1, 0.6],
    nodeKey: 'finance'
  },
  automationFocus: {
    label: 'Power Platform',
    pos: [4.8, 1.55, 5.7],
    target: [2.6, 0.35, 0.4],
    nodeKey: 'powerPlatform'
  }
};

export default function App() {
  const mountRef = useRef(null);

  // UI & Inspection States
  const [activePreset, setActivePreset] = useState('overview');
  const [isPlaying, setIsPlaying] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [flowSpeed, setFlowSpeed] = useState(1);

  // Mutable animation state ref
  const stateRef = useRef({
    isPlaying: true,
    autoOrbit: false,
    flowSpeed: 1,
    targetCamPos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    targetLookAt: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
    isUserDragging: false,
    spherical: new THREE.Spherical(11.65, Math.PI / 2.28, 0),
    burstIntensity: 0
  });

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.autoOrbit = autoOrbit;
  }, [autoOrbit]);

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
    }
  }, []);

  const triggerPipelineSync = () => {
    stateRef.current.burstIntensity = 1.0;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Renderer & Photorealistic ACES Tone Mapping
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);
    scene.fog = new THREE.FogExp2(0x090d16, 0.026);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    container.appendChild(renderer.domElement);

    // 2. Procedural Studio Environment Map (PMREM) for Realistic PBR Metallic & Glass Reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b1120);

    // Studio softboxes inside reflection environment
    const addSoftbox = (color, pos, scale) => {
      const box = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
      );
      box.position.set(...pos);
      box.scale.set(...scale);
      box.lookAt(0, 0, 0);
      envScene.add(box);
    };
    addSoftbox(0xffffff, [0, 12, 6], [18, 8, 1]);
    addSoftbox(0x10b981, [-12, 4, 4], [10, 10, 1]);
    addSoftbox(0xe2e8f0, [12, 6, -4], [12, 8, 1]);
    addSoftbox(0x059669, [0, -8, 8], [14, 6, 1]);

    const envRenderTarget = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envRenderTarget.texture;

    // 3. Studio Three-Point & Emerald Rim Lighting
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x0f172a, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(7, 13, 9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    const d = 9;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const emeraldCoreLight = new THREE.PointLight(0x10b981, 3.6, 20);
    emeraldCoreLight.position.set(0, 2.2, 2.2);
    scene.add(emeraldCoreLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 1.15);
    rimLight.position.set(-8, 5, -7);
    scene.add(rimLight);

    // 4. High-DPI Procedural Textures (Crisp Typography & Corporate Charts)
    const createMainPowerBITexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1000;
      const ctx = canvas.getContext('2d');

      // Deep Matte Slate Glass Gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 1600, 1000);
      bgGrad.addColorStop(0, 'rgba(13, 19, 33, 0.96)');
      bgGrad.addColorStop(0.5, 'rgba(17, 24, 39, 0.95)');
      bgGrad.addColorStop(1, 'rgba(9, 13, 22, 0.98)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1600, 1000);

      // Subtle Diagonal Architectural Grid Pattern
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
      ctx.fillText('POWER BI', 64, 92);

      // Vertical Divider
      ctx.fillStyle = '#334155';
      ctx.fillRect(345, 50, 3, 48);

      ctx.fillStyle = '#34D399';
      ctx.font = '700 28px Inter, system-ui, sans-serif';
      ctx.fillText('ENTERPRISE FINANCE & BI DIVISION', 375, 88);

      // Corporate Status Pill Top Right
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.beginPath();
      ctx.roundRect(1085, 44, 450, 58, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 22px Inter, system-ui, sans-serif';
      ctx.fillText('POWER PLATFORM • LIVE TELEMETRY', 1115, 80);

      // KPI Metric Cards Row
      const drawKpiCard = (x, y, w, h, label, value, delta, highlight) => {
        ctx.fillStyle = highlight ? 'rgba(6, 78, 59, 0.45)' : 'rgba(30, 41, 59, 0.52)';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 16);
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

      drawKpiCard(64, 138, 345, 145, 'REVENUE FORECAST', '$14.82M', '▲ +42.8% YoY', true);
      drawKpiCard(435, 138, 345, 145, 'EBITDA MARGIN', '28.4%', '▲ +310 bps vs Plan', false);
      drawKpiCard(806, 138, 345, 145, 'OPEX VARIANCE', '-1.24%', '● Favorable Control', false);
      drawKpiCard(1177, 138, 358, 145, 'ACCA / IFRS AUDIT', '99.6%', '✓ Verified Ledger', true);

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

      // X-Axis Fiscal Quarters
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 22px Inter, system-ui, sans-serif';
      const labels = ['Q1 FY25', 'Q2 FY25', 'Q3 FY25', 'Q4 FY25', 'Q1 FY26', 'Q2 FY26', 'Q3 FY26', 'Q4 PROJ'];
      labels.forEach((lbl, idx) => {
        ctx.fillText(lbl, 115 + idx * 176, 945);
      });

      const tex = new THREE.CanvasTexture(canvas);
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      return tex;
    };

    const createAppTileTexture = (iconType, title, subtitle, accentColor) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      // Matte Dark Glass Tile
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, 'rgba(20, 29, 47, 0.96)');
      grad.addColorStop(1, 'rgba(9, 13, 22, 0.98)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(18, 18, 476, 476, 72);
      ctx.fill();

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 10;
      ctx.stroke();

      // Draw Crisp Vector Icon Emblem
      ctx.save();
      ctx.translate(256, 185);
      if (iconType === 'powerbi') {
        ctx.fillStyle = '#64748B';
        ctx.beginPath();
        ctx.roundRect(-65, -20, 32, 90, 8);
        ctx.fill();
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.roundRect(-16, -50, 32, 120, 8);
        ctx.fill();
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.roundRect(33, -80, 32, 150, 8);
        ctx.fill();
      } else if (iconType === 'powerapps') {
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.roundRect(-55, -55, 75, 75, 14);
        ctx.fill();
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.roundRect(-15, -15, 75, 75, 14);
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
        const nodes = [
          [0, 0],
          [-58, -42],
          [58, -42],
          [-58, 42],
          [58, 42]
        ];
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 8;
        nodes.slice(1).forEach(([nx, ny]) => {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(nx, ny);
          ctx.stroke();
        });
        nodes.forEach(([nx, ny], idx) => {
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
        ctx.fillText('IFRS', 0, 16);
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

      // Title & Subtitle
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 42px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, 256, 355);

      ctx.fillStyle = accentColor;
      ctx.font = '700 28px Inter, system-ui, sans-serif';
      ctx.fillText(subtitle, 256, 408);

      const tex = new THREE.CanvasTexture(canvas);
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      return tex;
    };

    // Helper for rounded-rectangle 3D extruded tile geometry
    const createRoundedBoxShape = (w, h, r) => {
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
    };

    // Track clickable raycast objects
    const interactiveTargets = [];
    const registerInteractive = (mesh, nodeKey, label) => {
      mesh.userData = { nodeKey, label };
      interactiveTargets.push(mesh);
    };

    // 5. Studio Reflective Floor & Architectural Grid
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.24,
      metalness: 0.82
    });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -2.35;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const gridHelper = new THREE.GridHelper(36, 36, 0x10b981, 0x1e293b);
    gridHelper.position.y = -2.34;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.32;
    scene.add(gridHelper);

    // Subtle Glass Architectural Backdrop Partition (Pinterest Studio Aesthetic)
    const backdropWall = new THREE.Mesh(
      new THREE.BoxGeometry(14, 7.5, 0.14),
      new THREE.MeshPhysicalMaterial({
        color: 0x1e293b,
        roughness: 0.18,
        metalness: 0.2,
        transmission: 0.45,
        transparent: true,
        opacity: 0.32
      })
    );
    backdropWall.position.set(0, 1.4, -2.4);
    scene.add(backdropWall);

    // 6. Executive Matte-Black & Brushed-Steel Workstation Console
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(0, -1.75, 0.45);
    scene.add(consoleGroup);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 1.15, 1.2, 36),
      new THREE.MeshStandardMaterial({
        color: 0x111827,
        roughness: 0.28,
        metalness: 0.85
      })
    );
    pedestal.position.y = -0.05;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    consoleGroup.add(pedestal);

    // Brushed Steel & Matte Black Desk Surface
    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.16, 2.25),
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.22,
        metalness: 0.88
      })
    );
    deskTop.position.y = 0.56;
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    consoleGroup.add(deskTop);

    // Crisp White Top Inlay
    const whiteInlay = new THREE.Mesh(
      new THREE.BoxGeometry(5.95, 0.03, 2.0),
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.3,
        metalness: 0.2
      })
    );
    whiteInlay.position.y = 0.65;
    consoleGroup.add(whiteInlay);

    // Emerald LED Edge Strip
    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(6.26, 0.045, 2.31),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 1.1
      })
    );
    ledStrip.position.y = 0.49;
    consoleGroup.add(ledStrip);

    // Executive Command Tablet on Desk
    const tabletBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.07, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.18, metalness: 0.92 })
    );
    tabletBody.position.set(0, 0.72, 0.18);
    tabletBody.rotation.x = 0.22;
    tabletBody.castShadow = true;
    consoleGroup.add(tabletBody);

    const tabletGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.76, 1.12),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.55,
        roughness: 0.1
      })
    );
    tabletGlass.position.set(0, 0.76, 0.17);
    tabletGlass.rotation.x = -Math.PI / 2 + 0.22;
    consoleGroup.add(tabletGlass);
    registerInteractive(tabletBody, 'powerBi', 'Executive Command Console');

    // 7. Central Power BI Glassmorphic Dashboard & Extruded 3D Chart
    const mainBoardGroup = new THREE.Group();
    mainBoardGroup.position.set(0, 1.12, 0);
    scene.add(mainBoardGroup);

    const panelW = 5.75;
    const panelH = 3.55;
    const mainPanel = new THREE.Mesh(
      new THREE.BoxGeometry(panelW, panelH, 0.12),
      new THREE.MeshPhysicalMaterial({
        map: createMainPowerBITexture(),
        color: 0xffffff,
        roughness: 0.14,
        metalness: 0.08,
        transmission: 0.18,
        transparent: true,
        opacity: 0.98
      })
    );
    mainPanel.castShadow = true;
    mainBoardGroup.add(mainPanel);
    registerInteractive(mainPanel, 'powerBi', 'Power BI • Enterprise Finance');

    // Brushed Aluminum Bezel Frame
    const bezelFrame = new THREE.Mesh(
      new THREE.BoxGeometry(panelW + 0.16, panelH + 0.16, 0.08),
      new THREE.MeshStandardMaterial({
        color: 0x64748b,
        roughness: 0.22,
        metalness: 0.9
      })
    );
    bezelFrame.position.z = -0.04;
    mainBoardGroup.add(bezelFrame);

    // 3D Extruded Financial Bars (Alternating Crisp White, Slate & Luminous Emerald)
    const barHeights = [0.52, 0.88, 0.68, 1.15, 0.92, 1.44, 1.24, 1.78];
    const bars = [];
    const barBaseY = -1.35;
    const barStartX = -2.22;
    const barGap = 0.635;

    barHeights.forEach((h, idx) => {
      const isEmerald = idx % 2 === 1 || idx === barHeights.length - 1;
      const barMat = new THREE.MeshPhysicalMaterial({
        color: isEmerald ? 0x10b981 : 0xf8fafc,
        emissive: isEmerald ? 0x059669 : 0x334155,
        emissiveIntensity: isEmerald ? 0.52 : 0.18,
        roughness: 0.18,
        metalness: 0.35,
        clearcoat: 0.8
      });

      const geo = new THREE.BoxGeometry(0.36, 1, 0.24);
      geo.translate(0, 0.5, 0);

      const barMesh = new THREE.Mesh(geo, barMat);
      barMesh.position.set(barStartX + idx * barGap, barBaseY, 0.18);
      barMesh.scale.y = h;
      barMesh.castShadow = true;
      mainBoardGroup.add(barMesh);
      registerInteractive(barMesh, 'powerBi', `Q${(idx % 4) + 1} Financial Performance`);
      bars.push({ mesh: barMesh, baseH: h, phase: idx * 0.6 });
    });

    // Smooth 3D Spline Trendline & Data Spheres
    const curvePts = barHeights.map(
      (h, idx) => new THREE.Vector3(barStartX + idx * barGap, barBaseY + h + 0.24, 0.34)
    );
    const trendCurve = new THREE.CatmullRomCurve3(curvePts);
    const trendTube = new THREE.Mesh(
      new THREE.TubeGeometry(trendCurve, 64, 0.032, 12, false),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.4,
        roughness: 0.1
      })
    );
    mainBoardGroup.add(trendTube);

    const trendSpheres = curvePts.map((pt, idx) => {
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 18, 18),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0x10b981,
          emissiveIntensity: 1.5
        })
      );
      sphere.position.copy(pt);
      mainBoardGroup.add(sphere);
      return { mesh: sphere, phase: idx * 0.6 };
    });

    // 8. Floating Glassmorphic App Tiles (Power Platform & Academic Badges)
    const tileConfigs = [
      {
        icon: 'powerbi',
        title: 'POWER BI',
        sub: 'DAX & Reporting',
        pos: [-2.15, 3.55, 0.22],
        accent: '#34D399',
        nodeKey: 'powerBi'
      },
      {
        icon: 'powerapps',
        title: 'POWER APPS',
        sub: 'Finance Portals',
        pos: [-0.72, 3.72, 0.25],
        accent: '#10B981',
        nodeKey: 'powerPlatform'
      },
      {
        icon: 'automate',
        title: 'AUTOMATE',
        sub: 'Cloud Workflows',
        pos: [0.72, 3.72, 0.25],
        accent: '#34D399',
        nodeKey: 'powerPlatform'
      },
      {
        icon: 'dataverse',
        title: 'DATAVERSE',
        sub: 'Enterprise Data',
        pos: [2.15, 3.55, 0.22],
        accent: '#E2E8F0',
        nodeKey: 'powerPlatform'
      },
      {
        icon: 'acca',
        title: 'ACCA / IFRS',
        sub: 'Audit & Ledger',
        pos: [-3.95, 2.35, 0.45],
        accent: '#10B981',
        nodeKey: 'finance'
      },
      {
        icon: 'forecast',
        title: 'FORECAST AI',
        sub: 'Variance & ROI',
        pos: [3.95, 2.35, 0.45],
        accent: '#34D399',
        nodeKey: 'analytics'
      }
    ];

    const roundedTileGeo = new THREE.ExtrudeGeometry(createRoundedBoxShape(1.16, 1.16, 0.16), {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02
    });
    roundedTileGeo.center();

    const floatingTiles = tileConfigs.map((cfg, idx) => {
      const group = new THREE.Group();
      group.position.set(...cfg.pos);

      const tileMesh = new THREE.Mesh(
        roundedTileGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x1e293b,
          roughness: 0.18,
          metalness: 0.75,
          clearcoat: 1.0
        })
      );
      tileMesh.castShadow = true;
      group.add(tileMesh);

      const facePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 1.1),
        new THREE.MeshBasicMaterial({
          map: createAppTileTexture(cfg.icon, cfg.title, cfg.sub, cfg.accent),
          transparent: true
        })
      );
      facePlane.position.z = 0.085;
      group.add(facePlane);

      registerInteractive(tileMesh, cfg.nodeKey, `${cfg.title} • ${cfg.sub}`);
      registerInteractive(facePlane, cfg.nodeKey, `${cfg.title} • ${cfg.sub}`);

      scene.add(group);
      return { group, baseY: cfg.pos[1], phase: idx * 0.95 };
    });

    // 9. Left Wing: Photorealistic Finance Coins & Crystalline Ledger Prism
    const financeWing = new THREE.Group();
    financeWing.position.set(-3.75, -1.25, 0.85);
    scene.add(financeWing);

    const buildCoinStack = (x, z, count, isEmerald) => {
      const stack = new THREE.Group();
      stack.position.set(x, 0, z);
      const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.095, 36);
      const coinMat = new THREE.MeshStandardMaterial({
        color: isEmerald ? 0x10b981 : 0xf8fafc,
        emissive: isEmerald ? 0x064e3b : 0x1e293b,
        emissiveIntensity: 0.3,
        roughness: 0.18,
        metalness: 0.92
      });

      for (let i = 0; i < count; i++) {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        coin.position.y = i * 0.115;
        coin.castShadow = true;
        coin.receiveShadow = true;
        registerInteractive(coin, 'finance', 'Corporate Treasury & Capital Stack');
        stack.add(coin);
      }
      financeWing.add(stack);
      return stack;
    };

    const stackA = buildCoinStack(-0.55, 0.15, 8, true);
    const stackB = buildCoinStack(0.32, 0.42, 6, false);
    const stackC = buildCoinStack(0.15, -0.45, 10, true);

    // Floating Crystalline Emerald Octahedron (Financial Ledger Core)
    const ledgerCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.58, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.35,
        roughness: 0.08,
        metalness: 0.15,
        transmission: 0.65,
        thickness: 0.8,
        ior: 1.5
      })
    );
    ledgerCrystal.position.set(-0.1, 1.85, 0.1);
    ledgerCrystal.castShadow = true;
    financeWing.add(ledgerCrystal);
    registerInteractive(ledgerCrystal, 'finance', 'ACCA / IFRS Ledger Core');

    // 10. Right Wing: Precision-Machined Interlocking Power Automate Gears
    const automationWing = new THREE.Group();
    automationWing.position.set(3.8, -0.45, 0.75);
    scene.add(automationWing);

    const buildPrecisionGear = (radius, teeth, thickness, colorHex, emissiveHex) => {
      const gear = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: emissiveHex,
        emissiveIntensity: 0.25,
        roughness: 0.2,
        metalness: 0.9
      });

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.8, radius * 0.8, thickness, 32), bodyMat);
      rim.rotation.x = Math.PI / 2;
      rim.castShadow = true;
      gear.add(rim);

      const innerCore = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.36, radius * 0.36, thickness + 0.04, 24),
        new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.35, metalness: 0.92 })
      );
      innerCore.rotation.x = Math.PI / 2;
      gear.add(innerCore);

      const emeraldBearing = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.38, 0.025, 12, 28),
        new THREE.MeshStandardMaterial({
          color: 0x10b981,
          emissive: 0x10b981,
          emissiveIntensity: 0.9
        })
      );
      emeraldBearing.position.z = thickness * 0.52;
      gear.add(emeraldBearing);

      const toothGeo = new THREE.BoxGeometry(radius * 0.25, radius * 0.26, thickness);
      for (let i = 0; i < teeth; i++) {
        const angle = (i / teeth) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeo, bodyMat);
        tooth.position.set(Math.cos(angle) * radius * 0.88, Math.sin(angle) * radius * 0.88, 0);
        tooth.rotation.z = angle;
        tooth.castShadow = true;
        registerInteractive(tooth, 'powerPlatform', 'Power Automate Workflow Engine');
        gear.add(tooth);
      }

      registerInteractive(rim, 'powerPlatform', 'Power Automate Workflow Engine');
      return gear;
    };

    const primaryGear = buildPrecisionGear(0.78, 12, 0.2, 0x94a3b8, 0x1e293b);
    primaryGear.position.set(0, 0.48, 0);
    automationWing.add(primaryGear);

    const secondaryEmeraldGear = buildPrecisionGear(0.54, 9, 0.2, 0x10b981, 0x059669);
    secondaryEmeraldGear.position.set(-0.88, -0.35, 0.08);
    automationWing.add(secondaryEmeraldGear);

    const tertiaryWhiteGear = buildPrecisionGear(0.46, 8, 0.18, 0xf8fafc, 0x334155);
    tertiaryWhiteGear.position.set(0.78, -0.45, -0.05);
    automationWing.add(tertiaryWhiteGear);

    // 11. Fiber-Optic Glass Conduits & High-Speed Data Stream Pulses
    const conduitCurves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.15, 2.95, 0.2),
        new THREE.Vector3(-2.15, 2.55, 0.05),
        new THREE.Vector3(-1.35, 2.55, 0.0),
        new THREE.Vector3(-1.35, 2.88, 0.0)
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.72, 3.12, 0.22),
        new THREE.Vector3(-0.72, 2.75, 0.05),
        new THREE.Vector3(-0.45, 2.75, 0.0),
        new THREE.Vector3(-0.45, 2.88, 0.0)
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.72, 3.12, 0.22),
        new THREE.Vector3(0.72, 2.75, 0.05),
        new THREE.Vector3(0.45, 2.75, 0.0),
        new THREE.Vector3(0.45, 2.88, 0.0)
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.15, 2.95, 0.2),
        new THREE.Vector3(2.15, 2.55, 0.05),
        new THREE.Vector3(1.35, 2.55, 0.0),
        new THREE.Vector3(1.35, 2.88, 0.0)
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.65, -0.25, 0.7),
        new THREE.Vector3(-2.35, -0.25, 0.25),
        new THREE.Vector3(-2.35, 0.45, 0.05),
        new THREE.Vector3(-2.88, 0.45, 0.0)
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.65, 0.05, 0.65),
        new THREE.Vector3(2.35, 0.05, 0.25),
        new THREE.Vector3(2.35, 0.75, 0.05),
        new THREE.Vector3(2.88, 0.75, 0.0)
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1.05, 0.35),
        new THREE.Vector3(0, -0.7, 0.1),
        new THREE.Vector3(0, -0.65, 0.0)
      ])
    ];

    const streamPulses = [];
    const pulseGeo = new THREE.SphereGeometry(0.052, 12, 12);
    const emeraldPulseMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const whitePulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    conduitCurves.forEach((curve) => {
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.042, 10, false),
        new THREE.MeshPhysicalMaterial({
          color: 0x10b981,
          emissive: 0x059669,
          emissiveIntensity: 0.3,
          transparent: true,
          opacity: 0.34,
          roughness: 0.08
        })
      );
      scene.add(tube);

      for (let i = 0; i < 6; i++) {
        const mesh = new THREE.Mesh(pulseGeo, i % 3 === 0 ? whitePulseMat : emeraldPulseMat);
        scene.add(mesh);
        streamPulses.push({
          mesh,
          curve,
          progress: i / 6,
          speed: 0.26 + Math.random() * 0.14
        });
      }
    });

    // Ambient Floating Data Dust
    const dustCount = 180;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 20;
      dustPos[i * 3 + 1] = (Math.random() - 0.25) * 11;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 15;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const ambientDust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        color: 0x34d399,
        size: 0.05,
        transparent: true,
        opacity: 0.5
      })
    );
    scene.add(ambientDust);

    // 12. Raycasting for 3D Hover & Direct Node Click Inspection + Orbit Controls
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let prevX = 0;
    let prevY = 0;

    const getNormalizedCoords = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      return { clientX, clientY };
    };

    const onPointerDown = (e) => {
      stateRef.current.isUserDragging = true;
      const { clientX, clientY } = getNormalizedCoords(e);
      downX = prevX = clientX;
      downY = prevY = clientY;
    };

    const onPointerMove = (e) => {
      const { clientX, clientY } = getNormalizedCoords(e);

      if (stateRef.current.isUserDragging) {
        const deltaX = clientX - prevX;
        const deltaY = clientY - prevY;
        prevX = clientX;
        prevY = clientY;

        stateRef.current.spherical.theta -= deltaX * 0.0065;
        stateRef.current.spherical.phi = Math.max(
          0.32,
          Math.min(Math.PI / 1.85, stateRef.current.spherical.phi - deltaY * 0.0065)
        );
        stateRef.current.targetCamPos.setFromSpherical(stateRef.current.spherical);
      } else if (!e.touches) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveTargets, false);
        if (hits.length > 0 && hits[0].object.userData?.label) {
          renderer.domElement.style.cursor = 'pointer';
        } else {
          renderer.domElement.style.cursor = 'grab';
        }
      }
    };

    const onPointerUp = (e) => {
      stateRef.current.isUserDragging = false;
      const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
      const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
      const dist = Math.hypot(clientX - downX, clientY - downY);

      // Treat short tap/click (< 6px drag) as a pipeline sync pulse trigger
      if (dist < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveTargets, false);
        if (hits.length > 0 && hits[0].object.userData?.nodeKey) {
          triggerPipelineSync();
        }
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      stateRef.current.spherical.radius = Math.max(
        4.4,
        Math.min(18.5, stateRef.current.spherical.radius + e.deltaY * 0.008)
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

    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth || window.innerWidth;
      const newH = container.clientHeight || window.innerHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };
    window.addEventListener('resize', handleResize);

    // 13. 60fps Studio Render Loop
    let frameId;
    const clock = new THREE.Clock();
    let simTime = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (stateRef.current.burstIntensity > 0) {
        stateRef.current.burstIntensity = Math.max(0, stateRef.current.burstIntensity - delta * 0.85);
      }

      const speedMult = stateRef.current.isPlaying
        ? stateRef.current.flowSpeed + stateRef.current.burstIntensity * 3.4
        : 0;

      simTime += delta * speedMult;

      // Optional Gentle Executive Auto-Orbit
      if (stateRef.current.autoOrbit && !stateRef.current.isUserDragging && stateRef.current.isPlaying) {
        stateRef.current.spherical.theta += delta * 0.22;
        stateRef.current.targetCamPos.setFromSpherical(stateRef.current.spherical);
      }

      camera.position.lerp(stateRef.current.targetCamPos, 0.065);
      camera.lookAt(stateRef.current.targetLookAt);

      // Subtle Hover on Main Dashboard
      mainBoardGroup.position.y = 1.12 + Math.sin(simTime * 1.35) * 0.045;

      // Animate 3D Power BI Bars & Trendline Nodes
      bars.forEach((b, idx) => {
        const wave = Math.sin(simTime * 2.1 + b.phase) * 0.13;
        const boost = stateRef.current.burstIntensity * 0.24;
        const h = Math.max(0.24, b.baseH + wave + boost);
        b.mesh.scale.y = h;

        if (trendSpheres[idx]) {
          trendSpheres[idx].mesh.position.y = barBaseY + h + 0.24;
          const pulse = 1 + Math.sin(simTime * 4 + idx) * 0.2 + stateRef.current.burstIntensity * 0.45;
          trendSpheres[idx].mesh.scale.setScalar(pulse);
        }
      });

      // Float Power Platform & Academic Glass Tiles
      floatingTiles.forEach((t) => {
        t.group.position.y = t.baseY + Math.sin(simTime * 1.75 + t.phase) * 0.08;
      });

      // Rotate Interlocking Gears
      primaryGear.rotation.z -= delta * 0.72 * speedMult;
      secondaryEmeraldGear.rotation.z += delta * 0.98 * speedMult;
      tertiaryWhiteGear.rotation.z += delta * 1.12 * speedMult;

      // Rotate & Hover Financial Ledger Crystal + Coins
      ledgerCrystal.rotation.y += delta * 0.85 * speedMult;
      ledgerCrystal.position.y = 1.85 + Math.sin(simTime * 1.8) * 0.09;
      stackA.rotation.y = Math.sin(simTime * 0.7) * 0.12;
      stackB.rotation.y = -Math.sin(simTime * 0.7) * 0.12;

      // Advance Fiber-Optic Conduit Pulses
      streamPulses.forEach((p) => {
        p.progress = (p.progress + delta * p.speed * speedMult) % 1;
        p.mesh.position.copy(p.curve.getPointAt(p.progress));
        p.mesh.scale.setScalar(1 + stateRef.current.burstIntensity * 0.85);
      });

      ambientDust.rotation.y = simTime * 0.035;
      emeraldCoreLight.intensity =
        3.4 + Math.sin(simTime * 2.4) * 0.55 + stateRef.current.burstIntensity * 3.8;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      domElem.removeEventListener('mousedown', onPointerDown);
      domElem.removeEventListener('touchstart', onPointerDown);
      domElem.removeEventListener('wheel', onWheel);
      envRenderTarget.dispose();
      pmremGenerator.dispose();
      if (container && domElem.parentNode === container) {
        container.removeChild(domElem);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#090D16] text-slate-100 font-sans select-none">
      {/* Full-Viewport 3D WebGL Canvas */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Bottom Interactive Studio Dock */}
      <footer className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 w-[95%] max-w-5xl pointer-events-none z-10">
        <div className="pointer-events-auto bg-slate-950/88 backdrop-blur-xl border border-slate-800/90 p-2.5 sm:p-3 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-wrap items-center justify-between gap-2">
          {/* Camera Perspective Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.entries(CAMERA_PRESETS).map(([key, item]) => {
              const isSelected = activePreset === key;
              return (
                <button
                  key={key}
                  onClick={() => handleCameraPreset(key)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.45)]'
                      : 'bg-slate-900/95 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                  }`}
                >
                  {key === 'overview' && <Eye className="w-3.5 h-3.5" />}
                  {key === 'isometric' && <Box className="w-3.5 h-3.5" />}
                  {key === 'biFocus' && <TrendingUp className="w-3.5 h-3.5" />}
                  {key === 'financeFocus' && <DollarSign className="w-3.5 h-3.5" />}
                  {key === 'automationFocus' && <Cpu className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Simulation & Pipeline Controls */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={() => setAutoOrbit((o) => !o)}
              title="Toggle Studio Auto-Orbit"
              className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                autoOrbit
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Orbit</span>
            </button>

            <button
              onClick={() => setIsPlaying((p) => !p)}
              title={isPlaying ? 'Pause Simulation' : 'Resume Simulation'}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-emerald-400" />
              ) : (
                <Play className="w-4 h-4 text-emerald-400" />
              )}
            </button>

            <button
              onClick={() => setFlowSpeed((s) => (s === 1 ? 2 : 1))}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-300 border border-slate-800 transition-colors"
            >
              {flowSpeed}x
            </button>

            <button
              onClick={triggerPipelineSync}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-950 text-xs font-extrabold transition-all flex items-center gap-1.5 shadow-md active:scale-95"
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