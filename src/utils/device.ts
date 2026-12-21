/**
 * Detects whether the visitor's device should use the lightweight CSS-only fallback
 * instead of initializing the live WebGL 3D scene.
 */

export interface DeviceHints {
  prefersReducedMotion: boolean;
  saveData: boolean;
  hardwareConcurrency: number;
  force3d: boolean;
}

export function readDeviceHints(): DeviceHints {
  if (typeof window === 'undefined') {
    return {
      prefersReducedMotion: false,
      saveData: false,
      hardwareConcurrency: 8,
      force3d: false,
    };
  }

  const prefersReducedMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const conn = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  const saveData = Boolean(conn?.saveData);
  const hardwareConcurrency = navigator.hardwareConcurrency ?? 8;
  const params = new URLSearchParams(window.location.search);
  const force3d = params.get('force3d') === '1';

  return { prefersReducedMotion, saveData, hardwareConcurrency, force3d };
}

export function shouldUseStatic3DFallback(hints: DeviceHints): boolean {
  if (hints.prefersReducedMotion) return true;
  if (hints.saveData) return true;
  if (hints.force3d) return false;
  return hints.hardwareConcurrency <= 4;
}

export function isSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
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
