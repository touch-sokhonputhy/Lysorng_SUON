/**
 * Client capability probes for WebGL, software WebGL renderers, low-end devices,
 * and reduced-motion preferences.
 */

export interface RenderCapabilities {
  hasWebGL: boolean;
  isSoftwareGl: boolean;
  isLowEndDevice: boolean;
  isTouchDevice: boolean;
}

let cachedCapabilities: RenderCapabilities | null = null;

export function detectRenderCapabilities(): RenderCapabilities {
  if (cachedCapabilities) return cachedCapabilities;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      hasWebGL: false,
      isSoftwareGl: true,
      isLowEndDevice: false,
      isTouchDevice: false,
    };
  }

  let hasWebGL = false;
  let isSoftwareGl = false;

  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);

    if (gl) {
      hasWebGL = true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const rendererStr = String(gl.getParameter(param) || '');
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    hasWebGL = false;
    isSoftwareGl = true;
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 4;
  const memory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;
  const isVerySmallViewport = window.innerWidth < 420;
  // Note: Never classify software WebGL as low-end fallback; software WebGL renders the
  // exact same scene at lower cost (dpr=1, paced frames) per Three.js guidelines.
  const isLowEndDevice = cores <= 2 || memory <= 2 || isVerySmallViewport;

  const isTouchDevice =
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches;

  cachedCapabilities = {
    hasWebGL,
    isSoftwareGl,
    isLowEndDevice,
    isTouchDevice,
  };

  return cachedCapabilities;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
