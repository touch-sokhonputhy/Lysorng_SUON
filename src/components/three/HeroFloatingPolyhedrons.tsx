import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectRenderCapabilities, prefersReducedMotion } from '../../utils/device';
import {
  computePolyhedronFrameState,
  getHeroPolyhedronSpecs,
  type HeroPolyhedronSpec,
  type PolyhedronKind,
  type ThemeMode,
} from '../../utils/portfolioLogic';

export interface HeroFloatingPolyhedronsProps {
  theme: ThemeMode;
  /** Mutable normalized pointer coordinates in [-1, 1] updated on HeroSection pointermove */
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number }>;
}

function createPolyhedronGeometry(kind: PolyhedronKind, radius: number): THREE.BufferGeometry {
  switch (kind) {
    case 'icosahedron':
      return new THREE.IcosahedronGeometry(radius, 0);
    case 'octahedron':
      return new THREE.OctahedronGeometry(radius, 0);
    case 'dodecahedron':
      return new THREE.DodecahedronGeometry(radius, 0);
    case 'tetrahedron':
      return new THREE.TetrahedronGeometry(radius, 0);
  }
}

interface PolyhedronNode {
  spec: HeroPolyhedronSpec;
  group: THREE.Group;
  surfaceMesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  wireSegments: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineBasicMaterial>;
  corePoint: THREE.Mesh<THREE.OctahedronGeometry, THREE.MeshBasicMaterial>;
}

/**
 * Lightweight, interactive Three.js floating 3D polyhedrons for HeroSection.
 * - Uses faceted low-poly geometric primitives (Icosahedron, Octahedron, Dodecahedron, Tetrahedron)
 *   with dual-layer surface + edge-wireframe construction and directional + mouse-reactive lighting.
 * - Smoothly damps pointer parallax and depth tilt at 60fps with zero React state re-renders.
 * - Respects `prefers-reduced-motion`: renders a single static frame and halts the animation loop.
 * - Automatically pauses rendering when scrolled off-screen or when the tab is hidden,
 *   and cleanly disposes all Three.js geometries, materials, and WebGL resources on unmount.
 */
export function HeroFloatingPolyhedrons({ theme, pointerNdcRef }: HeroFloatingPolyhedronsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean>(() => detectRenderCapabilities().hasWebGL);
  const specs = useMemo(() => getHeroPolyhedronSpecs(theme), [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const caps = detectRenderCapabilities();
    if (!container || !caps.hasWebGL) {
      setWebglReady(false);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !caps.isSoftwareGl,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    setWebglReady(true);
    const initialWidth = Math.max(1, container.clientWidth);
    const initialHeight = Math.max(1, container.clientHeight);

    renderer.setPixelRatio(caps.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialWidth, initialHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('data-testid', 'hero-polyhedrons-canvas');
    renderer.domElement.className = 'h-full w-full block pointer-events-none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, initialWidth / initialHeight, 0.1, 30);
    camera.position.set(0, 0, 5.6);

    // Subtle multi-point studio lighting + mouse-reactive depth point light
    const isDark = theme === 'dark';
    const ambientLight = new THREE.AmbientLight(isDark ? 0x1e293b : 0xf1f5f9, isDark ? 1.45 : 1.8);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(isDark ? 0x34d399 : 0x0f766e, isDark ? 1.85 : 1.35);
    keyLight.position.set(4.5, 4.2, 4.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(isDark ? 0x38bdf8 : 0x0f2942, isDark ? 1.25 : 0.95);
    rimLight.position.set(-5.0, -3.2, 2.5);
    scene.add(rimLight);

    const pointerLight = new THREE.PointLight(isDark ? 0x10b981 : 0x0f766e, isDark ? 2.1 : 1.2, 9.5, 1.6);
    pointerLight.position.set(0, 0, 2.4);
    scene.add(pointerLight);

    // Construct the 6 geometric polyhedron primitives
    const nodes: PolyhedronNode[] = specs.map((spec) => {
      const group = new THREE.Group();
      group.position.set(...spec.basePosition);
      group.rotation.set(...spec.initialRotation);

      const baseGeo = createPolyhedronGeometry(spec.kind, spec.radius);
      const surfaceMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(spec.surfaceColor),
        roughness: 0.32,
        metalness: 0.58,
        flatShading: true,
        transparent: true,
        opacity: spec.opacity,
      });
      const surfaceMesh = new THREE.Mesh(baseGeo, surfaceMat);
      group.add(surfaceMesh);

      const edgesGeo = new THREE.EdgesGeometry(baseGeo);
      const wireMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(spec.wireColor),
        transparent: true,
        opacity: Math.min(0.85, spec.opacity + 0.28),
      });
      const wireSegments = new THREE.LineSegments(edgesGeo, wireMat);
      wireSegments.scale.setScalar(1.035);
      group.add(wireSegments);

      const coreGeo = new THREE.OctahedronGeometry(spec.radius * 0.24, 0);
      const coreMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(spec.wireColor),
        transparent: true,
        opacity: Math.min(0.75, spec.opacity + 0.18),
      });
      const corePoint = new THREE.Mesh(coreGeo, coreMat);
      group.add(corePoint);

      scene.add(group);
      return {
        spec,
        group,
        surfaceMesh,
        wireSegments,
        corePoint,
      };
    });

    const reduced = prefersReducedMotion();
    const dampedPointer = { x: 0, y: 0 };
    const startTime = performance.now();
    let rafId: number | null = null;
    let timeoutId: number | null = null;
    let isHeroVisible = true;
    let isDisposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            timeoutId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 85);
          }
        };
        timeoutId = window.setTimeout(poll, 6);
      } else {
        timeoutId = window.setTimeout(cb, 90);
      }
    };

    const scheduleNextFrame = () => {
      if (isDisposed || reduced || !isHeroVisible || document.hidden) return;
      if (caps.isSoftwareGl) {
        afterDraw(() => {
          if (!isDisposed && isHeroVisible && !document.hidden) {
            renderFrame(performance.now());
          }
        });
      } else {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const renderFrame = (now: number) => {
      rafId = null;
      timeoutId = null;
      const elapsedSec = (now - startTime) * 0.001;

      // Smoothly damp pointer coordinates for natural inertia
      const targetX = pointerNdcRef.current.x;
      const targetY = pointerNdcRef.current.y;
      dampedPointer.x += (targetX - dampedPointer.x) * 0.075;
      dampedPointer.y += (targetY - dampedPointer.y) * 0.075;

      // Move the interactive specular point light with the cursor
      pointerLight.position.x = dampedPointer.x * 4.2;
      pointerLight.position.y = dampedPointer.y * 2.6;

      for (const node of nodes) {
        const frame = computePolyhedronFrameState(node.spec, elapsedSec, dampedPointer, reduced);
        node.group.position.set(...frame.position);
        node.group.rotation.set(...frame.rotation);
      }

      renderer.render(scene, camera);
      scheduleNextFrame();
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const startLoopIfAllowed = () => {
      if (reduced) {
        renderFrame(performance.now());
        return;
      }
      if (rafId === null && timeoutId === null && isHeroVisible && !document.hidden) {
        renderFrame(performance.now());
      }
    };

    // Always render initial frame immediately
    startLoopIfAllowed();

    // Pause animation loop when scrolled off-screen to preserve battery & GPU
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isHeroVisible = Boolean(entry?.isIntersecting);
          if (isHeroVisible) {
            startLoopIfAllowed();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.02 }
      );
      observer.observe(container);
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoopIfAllowed();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      isDisposed = true;
      stopLoop();
      if (observer) {
        observer.disconnect();
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);

      for (const node of nodes) {
        node.surfaceMesh.geometry.dispose();
        node.surfaceMesh.material.dispose();
        node.wireSegments.geometry.dispose();
        node.wireSegments.material.dispose();
        node.corePoint.geometry.dispose();
        node.corePoint.material.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [pointerNdcRef, specs, theme]);

  return (
    <div
      ref={containerRef}
      data-testid="hero-floating-polyhedrons"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {!webglReady && (
        <svg
          data-testid="hero-polyhedrons-fallback"
          className="h-full w-full opacity-30"
          viewBox="0 0 1440 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <polygon
            points="160,150 205,122 248,152 232,204 176,204"
            stroke="#10B981"
            strokeWidth="1.2"
            fill="rgba(16,185,129,0.08)"
          />
          <polygon
            points="1270,165 1315,130 1360,165 1315,215"
            stroke="#38BDF8"
            strokeWidth="1.2"
            fill="rgba(56,189,248,0.08)"
          />
          <polygon
            points="1240,610 1285,575 1330,610 1312,658 1258,658"
            stroke="#10B981"
            strokeWidth="1.2"
            fill="rgba(16,185,129,0.07)"
          />
        </svg>
      )}
    </div>
  );
}
