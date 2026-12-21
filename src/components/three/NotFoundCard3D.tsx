import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isSoftwareWebGL } from '../../utils/device';

function createNotFoundCardTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 460;
  const ctx = canvas.getContext('2d')!;

  // Paper card surface
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 768, 460);

  // Subtle folded top-right corner
  ctx.fillStyle = '#E8F5EE';
  ctx.beginPath();
  ctx.moveTo(668, 0);
  ctx.lineTo(768, 100);
  ctx.lineTo(668, 100);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0B3D2E';
  ctx.beginPath();
  ctx.moveTo(668, 0);
  ctx.lineTo(768, 0);
  ctx.lineTo(768, 100);
  ctx.closePath();
  ctx.fill();

  // Thin emerald border line
  ctx.strokeStyle = 'rgba(15, 31, 26, 0.14)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 762, 454);

  // Label
  ctx.fillStyle = '#10905A';
  ctx.font = '600 24px "DM Sans", sans-serif';
  ctx.fillText('STATUS · 404', 56, 86);

  // Main Headline
  ctx.fillStyle = '#0F1F1A';
  ctx.font = '700 66px "Bricolage Grotesque", sans-serif';
  ctx.fillText('Not shortlisted', 56, 224);

  // Divider
  ctx.fillStyle = '#10905A';
  ctx.fillRect(56, 268, 92, 6);

  // Subtitle
  ctx.fillStyle = '#5B6B64';
  ctx.font = '500 28px "DM Sans", sans-serif';
  ctx.fillText('We checked every folder twice —', 56, 336);
  ctx.fillText('this page didn’t turn up.', 56, 378);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function NotFoundCard3D({ className = '' }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const softwareGl = isSoftwareWebGL();
    let disposed = false;
    let frameId = 0;
    let timeoutId = 0;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !softwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);

    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    renderer.setSize(w, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 30);
    camera.position.set(0, 0, 5.2);

    scene.add(new THREE.AmbientLight(0xffffff, 0.92));
    const dir = new THREE.DirectionalLight(0xfff5e4, 1.15);
    dir.position.set(3, 4, 5);
    scene.add(dir);
    const rim = new THREE.DirectionalLight(0x34d399, 0.65);
    rim.position.set(-3, -2, -2);
    scene.add(rim);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const cardTex = createNotFoundCardTexture(maxAniso);

    const bodyGeo = new THREE.BoxGeometry(3.2, 1.92, 0.08);
    const sideMat = new THREE.MeshStandardMaterial({ color: 0xdcece3, roughness: 0.7 });
    const faceMat = new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.45 });
    const backMat = new THREE.MeshStandardMaterial({ color: 0x0b3d2e, roughness: 0.5 });

    const card = new THREE.Mesh(bodyGeo, [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      faceMat,
      backMat,
    ]);
    scene.add(card);

    let pointerX = 0;
    let pointerY = 0;
    const onMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (disposed || !container) return;
      const nw = Math.max(container.clientWidth, 1);
      const nh = Math.max(container.clientHeight, 1);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let last = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      timeoutId = window.setTimeout(cb, 95);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;
      elapsed += dt;

      card.rotation.y = THREE.MathUtils.damp(
        card.rotation.y,
        Math.sin(elapsed * 0.7) * 0.16 + pointerX * 0.25,
        4,
        dt
      );
      card.rotation.x = THREE.MathUtils.damp(
        card.rotation.x,
        Math.cos(elapsed * 0.6) * 0.06 - pointerY * 0.14,
        4,
        dt
      );
      card.position.y = Math.sin(elapsed * 1.1) * 0.1;

      renderer.render(scene, camera);
      if (softwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      bodyGeo.dispose();
      cardTex.dispose();
      sideMat.dispose();
      faceMat.dispose();
      backMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="not-found-3d-card"
      role="img"
      aria-label="Floating 3D question card reading Not shortlisted"
      className={`w-full h-full relative select-none ${className}`}
    />
  );
}
