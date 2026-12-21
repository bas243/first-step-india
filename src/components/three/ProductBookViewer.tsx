import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SITE_BRAND_LABEL } from '../../config/site';
import { isSoftwareWebGL } from '../../utils/device';
import {
  createContactShadowTexture,
  createCoverTexture,
  createPageEdgesTexture,
  createSpineTexture,
} from './bookTextures';

interface ProductBookViewerProps {
  className?: string;
}

function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  leftRadius = radius
) {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const rr = Math.min(radius, hw, hh);
  const rl = Math.min(leftRadius, hw, hh);
  shape.moveTo(-hw + rl, -hh);
  shape.lineTo(hw - rr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  shape.lineTo(hw, hh - rr);
  shape.quadraticCurveTo(hw, hh, hw - rr, hh);
  shape.lineTo(-hw + rl, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rl);
  shape.lineTo(-hw, -hh + rl);
  shape.quadraticCurveTo(-hw, -hh, -hw + rl, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });
  geo.center();
  return geo;
}

export function ProductBookViewer({ className = '' }: ProductBookViewerProps) {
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.15, 6.2);

    const hemi = new THREE.HemisphereLight(0xc9f8e2, 0x0b3d2e, 1.1);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff6e8, 2.2);
    key.position.set(4, 5, 5.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x34d399, 1.5);
    rim.position.set(-4.5, 2, -3);
    scene.add(rim);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const coverTex = createCoverTexture(SITE_BRAND_LABEL, maxAniso);
    const spineTex = createSpineTexture(SITE_BRAND_LABEL, maxAniso);
    const pageEdgeTex = createPageEdgesTexture(maxAniso);
    const shadowTex = createContactShadowTexture();

    const coverMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d543e,
      roughness: 0.2,
      metalness: 0.1,
      clearcoat: 0.9,
      clearcoatRoughness: 0.16,
    });
    const artMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.3,
      metalness: 0.08,
    });
    const backArtMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b3d2e,
      roughness: 0.32,
      metalness: 0.12,
      clearcoat: 0.6,
    });
    const spineMat = new THREE.MeshPhysicalMaterial({
      map: spineTex,
      roughness: 0.24,
      metalness: 0.14,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
    });
    const spineCapMat = new THREE.MeshStandardMaterial({
      color: 0x093b2c,
      roughness: 0.48,
      metalness: 0.1,
    });
    const pagesMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTex,
      color: 0xffffff,
      roughness: 0.85,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      roughness: 0.24,
      metalness: 0.82,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0x10905a,
      roughness: 0.62,
    });

    const book = new THREE.Group();
    const w = 2.05;
    const h = 2.75;
    const coverDepth = 0.06;
    const bevel = 0.025;
    const coverHalfThick = coverDepth / 2 + bevel; // 0.055
    const coverCenterZ = 0.15; // symmetric covers -> outer faces at ±0.205, inner at ±0.095
    const outerHalfThick = coverCenterZ + coverHalfThick; // 0.205
    const bookInnerSpan = (coverCenterZ - coverHalfThick) * 2; // 0.19

    const shellGeo = createRoundedBoxGeometry(w, h, coverDepth, 0.11, 0.015);
    const frontCover = new THREE.Mesh(shellGeo, coverMat);
    frontCover.position.set(0, 0, coverCenterZ);
    book.add(frontCover);

    const backCover = new THREE.Mesh(shellGeo, backArtMat);
    backCover.position.set(0, 0, -coverCenterZ);
    book.add(backCover);

    const artGeo = new THREE.PlaneGeometry(w - 0.08, h - 0.08);
    const artMesh = new THREE.Mesh(artGeo, artMat);
    artMesh.position.set(0, 0, outerHalfThick + 0.003);
    book.add(artMesh);

    const spineGeo = new THREE.CylinderGeometry(
      outerHalfThick,
      outerHalfThick,
      h + bevel * 2,
      28,
      1,
      false,
      Math.PI,
      Math.PI
    );
    const spine = new THREE.Mesh(spineGeo, [spineMat, spineCapMat, spineCapMat]);
    spine.position.set(-w / 2, 0, 0);
    book.add(spine);

    const bandGeo = new THREE.TorusGeometry(outerHalfThick + 0.004, 0.011, 12, 28, Math.PI);
    [-1.02, 1.02].forEach((by) => {
      const band = new THREE.Mesh(bandGeo, trimMat);
      band.position.set(-w / 2, by, 0);
      band.rotation.z = Math.PI / 2;
      band.rotation.x = Math.PI / 2;
      book.add(band);
    });

    const pagesGeo = new THREE.BoxGeometry(w - 0.08, h - 0.09, bookInnerSpan - 0.004);
    const pages = new THREE.Mesh(pagesGeo, pagesMat);
    pages.position.set(0.015, 0, 0);
    book.add(pages);

    const ribbonShape = new THREE.Shape();
    ribbonShape.moveTo(-0.06, 0.15);
    ribbonShape.lineTo(0.06, 0.15);
    ribbonShape.lineTo(0.06, -0.14);
    ribbonShape.lineTo(0, -0.07);
    ribbonShape.lineTo(-0.06, -0.14);
    ribbonShape.closePath();
    const ribbonGeo = new THREE.ShapeGeometry(ribbonShape);
    const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbon.position.set(0.32, -h / 2 - 0.04, 0.01);
    book.add(ribbon);

    // Subtle brushed edge guards (tucked neatly inside rounded right corners)
    const cornerGeo = new THREE.BoxGeometry(0.16, 0.036, coverHalfThick * 2 + 0.004);
    const trCorner = new THREE.Mesh(cornerGeo, trimMat);
    trCorner.position.set(w / 2 - 0.16, h / 2 + bevel - 0.01, coverCenterZ);
    book.add(trCorner);
    const brCorner = new THREE.Mesh(cornerGeo, trimMat);
    brCorner.position.set(w / 2 - 0.16, -h / 2 - bevel + 0.01, coverCenterZ);
    book.add(brCorner);

    scene.add(book);

    const shadowGeo = new THREE.PlaneGeometry(3.8, 2.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -1.78, 0);
    scene.add(shadow);

    if (!softwareGl) {
      renderer.compile(scene, camera);
    }

    // Drag to rotate interaction
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetYaw = -0.34;
    let targetPitch = 0.08;
    let currentYaw = targetYaw;
    let currentPitch = targetPitch;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetYaw += dx * 0.0085;
      targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.006, -0.55, 0.55);
    };

    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
      renderer.domElement.style.cursor = 'grab';
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      if (disposed || !container) return;
      const wNew = Math.max(container.clientWidth, 1);
      const hNew = Math.max(container.clientHeight, 1);
      camera.aspect = wNew / hNew;
      camera.updateProjectionMatrix();
      renderer.setSize(wNew, hNew);
    };
    window.addEventListener('resize', onResize);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            timeoutId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 90);
          }
        };
        timeoutId = window.setTimeout(poll, 6);
      } else {
        timeoutId = window.setTimeout(cb, 95);
      }
    }

    let lastTime = performance.now();
    let elapsed = 0;

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      elapsed += dt;

      if (!dragging) {
        targetYaw += dt * 0.09;
      }

      currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, 6, dt);
      currentPitch = THREE.MathUtils.damp(currentPitch, targetPitch, 6, dt);
      book.rotation.y = currentYaw;
      book.rotation.x = currentPitch;
      book.position.y = Math.sin(elapsed * 1.15) * 0.08;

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
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);

      shellGeo.dispose();
      artGeo.dispose();
      spineGeo.dispose();
      bandGeo.dispose();
      pagesGeo.dispose();
      ribbonGeo.dispose();
      cornerGeo.dispose();
      shadowGeo.dispose();

      coverTex.dispose();
      spineTex.dispose();
      pageEdgeTex.dispose();
      shadowTex.dispose();

      coverMat.dispose();
      artMat.dispose();
      backArtMat.dispose();
      spineMat.dispose();
      spineCapMat.dispose();
      pagesMat.dispose();
      trimMat.dispose();
      ribbonMat.dispose();
      shadowMat.dispose();
      envTarget.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="product-3d-book"
      role="img"
      aria-label={`Interactive 3D view of ${SITE_BRAND_LABEL} Interview Mastery Book. Drag to rotate.`}
      className={`h-full w-full relative select-none ${className}`}
    />
  );
}
