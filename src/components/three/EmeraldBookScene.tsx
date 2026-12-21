import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SAMPLE_QUESTIONS } from '../../data/products';
import { SITE_BRAND_LABEL } from '../../config/site';
import { isSoftwareWebGL } from '../../utils/device';
import {
  createContactShadowTexture,
  createCoverTexture,
  createGlowSpriteTexture,
  createHaloTexture,
  createPageEdgesTexture,
  createQuestionCardTexture,
  createSamplePageTexture,
  createSpineTexture,
} from './bookTextures';

interface EmeraldBookSceneProps {
  /** Normalized scroll story progress 0..1 */
  scrollProgressRef: React.MutableRefObject<number>;
  /** Mode: 'hero' gently floats right-side book; 'story' drives the 5-scene camera choreography */
  mode?: 'hero' | 'story';
  /** Called when user clicks a floating 3D question card */
  onSelectQuestion?: (questionId: string) => void;
  className?: string;
}

// Reusable scratch math objects (zero allocations in animation loop)
const _pointer = new THREE.Vector2(0, 0);
const _targetPos = new THREE.Vector3();
const _lookAtPos = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3();
const _cardTarget = new THREE.Vector3();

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

export function EmeraldBookScene({
  scrollProgressRef,
  mode = 'hero',
  onSelectQuestion,
  className = '',
}: EmeraldBookSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelectQuestion);
  const modeRef = useRef(mode);

  useEffect(() => {
    onSelectRef.current = onSelectQuestion;
  }, [onSelectQuestion]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const softwareGl = isSoftwareWebGL();
    let disposed = false;
    let frameId = 0;
    let timeoutId = 0;

    // Renderer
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
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = !softwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x0b3d2e, 0);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Scene & Fog
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b3d2e, 0.048);

    // Studio environment map for crisp emerald glass & brushed trim reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Camera (initialize directly at hero framing so first frame never clips cards)
    const initAspect = width / height;
    const initHeroZ = modeRef.current === 'hero' ? (initAspect < 0.95 ? 11.8 : initAspect < 1.35 ? 11.4 : 10.0) : 7.6;
    const camera = new THREE.PerspectiveCamera(36, initAspect, 0.1, 60);
    camera.position.set(0, 0.16, initHeroZ);
    _currentLookAt.set(0, 0.1, 0);

    // 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xa7f3d0, 0x062119, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.1);
    keyLight.position.set(4.5, 5.2, 5.5);
    if (!softwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 1.85);
    rimLight.position.set(-4.2, 2.4, -3.5);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0x34d399, 3.2, 12, 1.6);
    accentPoint.position.set(1.8, -0.5, 3.2);
    scene.add(accentPoint);

    // Textures
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const coverTex = createCoverTexture(SITE_BRAND_LABEL, maxAniso);
    const spineTex = createSpineTexture(SITE_BRAND_LABEL, maxAniso);
    const pageEdgeTex = createPageEdgesTexture(maxAniso);
    const samplePageTex = createSamplePageTexture(maxAniso);
    const glowTex = createGlowSpriteTexture();
    const haloTex = createHaloTexture();
    const contactShadowTex = createContactShadowTexture();

    // Shared Materials
    const backCoverMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b4a36,
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.2,
    });

    const frontGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f5c43,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      emissive: 0x052e22,
      emissiveIntensity: 0.35,
    });

    const coverArtMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.32,
      metalness: 0.1,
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

    const pageBlockMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTex,
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.0,
    });

    const innerPageMat = new THREE.MeshStandardMaterial({
      color: 0xfaf7ef,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const samplePageMat = new THREE.MeshStandardMaterial({
      map: samplePageTex,
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const metalTrimMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      roughness: 0.24,
      metalness: 0.86,
    });

    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0x10905a,
      roughness: 0.6,
      metalness: 0.05,
    });

    // Composite 3D Book Assembly (pivot at center)
    const bookRoot = new THREE.Group();
    const bookW = 2.05;
    const bookH = 2.75;
    const coverDepth = 0.06;
    const bevel = 0.025;
    const coverHalfThick = coverDepth / 2 + bevel; // 0.055
    const coverCenterZ = 0.15; // symmetric front/back covers -> outer faces at ±0.205, inner at ±0.095
    const outerHalfThick = coverCenterZ + coverHalfThick; // 0.205
    const bookInnerSpan = (coverCenterZ - coverHalfThick) * 2; // 0.19

    // 1. Back cover (square spine-side left edge, smoothly rounded outer right corners)
    const coverGeo = createRoundedBoxGeometry(bookW, bookH, coverDepth, 0.11, 0.015);
    const backCover = new THREE.Mesh(coverGeo, backCoverMat);
    backCover.position.set(0, 0, -coverCenterZ);
    bookRoot.add(backCover);

    // 2. Curved spine (rotation.y = 0 so arc bulges cleanly along -X, flush with both covers)
    const spineGeo = new THREE.CylinderGeometry(
      outerHalfThick,
      outerHalfThick,
      bookH + bevel * 2,
      28,
      1,
      false,
      Math.PI,
      Math.PI
    );
    const spine = new THREE.Mesh(spineGeo, [spineMat, spineCapMat, spineCapMat]);
    spine.position.set(-bookW / 2, 0, 0);
    bookRoot.add(spine);

    // 3. Spine metallic bands (top and bottom only so spine title reads cleanly)
    const bandGeo = new THREE.TorusGeometry(outerHalfThick + 0.004, 0.011, 12, 28, Math.PI);
    [-1.02, 1.02].forEach((by) => {
      const band = new THREE.Mesh(bandGeo, metalTrimMat);
      band.position.set(-bookW / 2, by, 0);
      band.rotation.z = Math.PI / 2;
      band.rotation.x = Math.PI / 2;
      bookRoot.add(band);
    });

    // 4. Stacked ivory page block (snugly tucked between inner cover faces)
    const blockGeo = new THREE.BoxGeometry(bookW - 0.08, bookH - 0.09, bookInnerSpan - 0.004);
    const pageBlock = new THREE.Mesh(blockGeo, pageBlockMat);
    pageBlock.position.set(0.015, 0, 0);
    bookRoot.add(pageBlock);

    // 5. Right-side open sample page (visible when front cover opens)
    const rightSampleGeo = new THREE.PlaneGeometry(bookW - 0.16, bookH - 0.18);
    const rightSampleMesh = new THREE.Mesh(rightSampleGeo, samplePageMat);
    rightSampleMesh.position.set(0.02, 0, bookInnerSpan / 2 - 0.001);
    bookRoot.add(rightSampleMesh);

    // 6. Subtle bookmark ribbon peeking flush from bottom page block
    const ribbonShape = new THREE.Shape();
    ribbonShape.moveTo(-0.06, 0.16);
    ribbonShape.lineTo(0.06, 0.16);
    ribbonShape.lineTo(0.06, -0.14);
    ribbonShape.lineTo(0, -0.07);
    ribbonShape.lineTo(-0.06, -0.14);
    ribbonShape.closePath();
    const ribbonGeo = new THREE.ShapeGeometry(ribbonShape);
    const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbon.position.set(0.32, -bookH / 2 - 0.04, 0.01);
    bookRoot.add(ribbon);

    // 7. Fanning inner pages hinged at spine
    const pagePivotGroup: THREE.Group[] = [];
    const fanPageGeo = new THREE.PlaneGeometry(bookW - 0.18, bookH - 0.2);
    fanPageGeo.translate((bookW - 0.18) / 2, 0, 0);

    for (let i = 0; i < 4; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(-bookW / 2 + 0.02, 0, bookInnerSpan / 2 - 0.018 + i * 0.004);
      const sheet = new THREE.Mesh(fanPageGeo, i === 3 ? samplePageMat : innerPageMat);
      pivot.add(sheet);
      bookRoot.add(pivot);
      pagePivotGroup.push(pivot);
    }

    // 8. Hinged front cover assembly (symmetric with back cover)
    const frontCoverPivot = new THREE.Group();
    frontCoverPivot.position.set(-bookW / 2, 0, coverCenterZ);

    const frontCoverShell = new THREE.Mesh(coverGeo, frontGlassMat);
    frontCoverShell.position.set(bookW / 2, 0, 0);
    frontCoverPivot.add(frontCoverShell);

    // Cover front art plate
    const artGeo = new THREE.PlaneGeometry(bookW - 0.08, bookH - 0.08);
    const artMesh = new THREE.Mesh(artGeo, coverArtMat);
    artMesh.position.set(bookW / 2, 0, coverHalfThick + 0.003);
    frontCoverPivot.add(artMesh);

    // Brushed metallic edge guards (tucked neatly inside rounded right corners)
    const cornerGeo = new THREE.BoxGeometry(0.16, 0.036, coverHalfThick * 2 + 0.004);
    const topRightTrim = new THREE.Mesh(cornerGeo, metalTrimMat);
    topRightTrim.position.set(bookW - 0.16, bookH / 2 + bevel - 0.01, 0);
    frontCoverPivot.add(topRightTrim);
    const bottomRightTrim = new THREE.Mesh(cornerGeo, metalTrimMat);
    bottomRightTrim.position.set(bookW - 0.16, -bookH / 2 - bevel + 0.01, 0);
    frontCoverPivot.add(bottomRightTrim);

    bookRoot.add(frontCoverPivot);

    // 9. Soft radial emerald aura behind/under book
    const haloGeo = new THREE.PlaneGeometry(6.8, 6.8);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.78,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(0, -0.2, -1.8);
    bookRoot.add(halo);

    // 10. Soft radial contact shadow beneath book (no hard oval edge)
    const shadowDiscGeo = new THREE.PlaneGeometry(4.4, 3.2);
    const shadowDiscMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.set(0, -1.92, 0);
    scene.add(shadowDisc);

    scene.add(bookRoot);

    // Floating rounded Question Cards (5 real cards)
    interface CardEntry {
      mesh: THREE.Mesh;
      basePos: THREE.Vector3;
      checklistPos: THREE.Vector3;
      baseRot: THREE.Euler;
      phase: number;
      questionId: string;
    }

    const cardGeo = createRoundedBoxGeometry(1.62, 0.76, 0.025, 0.08);
    const cardFaceGeo = new THREE.PlaneGeometry(1.56, 0.72);
    const cardBaseMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b4a36,
      roughness: 0.25,
      metalness: 0.14,
      clearcoat: 0.65,
    });

    const cardAnchors = [
      { pos: new THREE.Vector3(-1.74, 0.92, 0.45), rot: new THREE.Euler(0.06, 0.24, -0.04) },
      { pos: new THREE.Vector3(1.76, 1.02, 0.3), rot: new THREE.Euler(-0.04, -0.25, 0.05) },
      { pos: new THREE.Vector3(-1.76, -0.78, 0.65), rot: new THREE.Euler(0.07, 0.26, 0.03) },
      { pos: new THREE.Vector3(1.74, -0.72, 0.7), rot: new THREE.Euler(-0.06, -0.22, -0.04) },
      { pos: new THREE.Vector3(0.02, 1.92, -0.35), rot: new THREE.Euler(0.1, 0.02, 0.01) },
    ];

    const cards: CardEntry[] = [];
    const cardTextures: THREE.CanvasTexture[] = [];
    const raycastTargets: THREE.Object3D[] = [];

    SAMPLE_QUESTIONS.slice(0, 5).forEach((q, idx) => {
      const cardTex = createQuestionCardTexture(`0${idx + 1}`, q.shortLabel, q.category, maxAniso);
      cardTextures.push(cardTex);
      const faceMat = new THREE.MeshStandardMaterial({
        map: cardTex,
        roughness: 0.4,
        metalness: 0.05,
        emissive: 0x0a3b2a,
        emissiveIntensity: 0.25,
      });

      const mesh = new THREE.Mesh(cardGeo, cardBaseMat);
      const face = new THREE.Mesh(cardFaceGeo, faceMat);
      face.position.z = 0.04;
      mesh.add(face);
      mesh.userData = { questionId: q.id };
      face.userData = { questionId: q.id };

      const anchor = cardAnchors[idx];
      mesh.position.copy(anchor.pos);
      mesh.rotation.copy(anchor.rot);
      scene.add(mesh);
      raycastTargets.push(face);

      cards.push({
        mesh,
        basePos: anchor.pos.clone(),
        checklistPos: new THREE.Vector3(1.55, 1.25 - idx * 0.68, 0.85),
        baseRot: anchor.rot.clone(),
        phase: idx * 1.37,
        questionId: q.id,
      });
    });

    // Mint Firefly Particles
    const particleCount = 72;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 11.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
      speeds[i] = 0.22 + Math.random() * 0.45;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      map: glowTex,
      size: 0.16,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.72,
      color: 0x6ee7b7,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pre-compile shaders on real GPU
    if (!softwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster & Pointer Parallax
    const raycaster = new THREE.Raycaster();
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetPointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      targetPointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        targetPointerX = THREE.MathUtils.clamp(e.gamma / 30, -1, 1) * 0.65;
        targetPointerY = THREE.MathUtils.clamp((e.beta - 45) / 30, -1, 1) * 0.45;
      }
    };

    const handleCanvasClick = (e: MouseEvent) => {
      if (!onSelectRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      if (hits.length > 0) {
        const qId = hits[0].object.userData?.questionId;
        if (typeof qId === 'string') {
          onSelectRef.current(qId);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    renderer.domElement.addEventListener('click', handleCanvasClick);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const handleResize = () => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Software WebGL afterDraw pacing helper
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
            timeoutId = window.setTimeout(cb, 85);
          }
        };
        timeoutId = window.setTimeout(poll, 6);
      } else {
        timeoutId = window.setTimeout(cb, 90);
      }
    }

    // Main animation loop (time-based damping)
    let lastTime = performance.now();
    let elapsed = 0;
    let smoothProgress = 0;

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      elapsed += dt;

      // Damped pointer parallax
      pointerX = THREE.MathUtils.damp(pointerX, targetPointerX, 4.5, dt);
      pointerY = THREE.MathUtils.damp(pointerY, targetPointerY, 4.5, dt);

      const rawProgress = modeRef.current === 'hero' ? 0 : scrollProgressRef.current;
      smoothProgress = THREE.MathUtils.damp(smoothProgress, rawProgress, 5.2, dt);
      const p = smoothProgress;

      // Scene 1 -> 5 choreography
      let targetCoverAngle = 0; // 0 = closed, -2.55 = open
      let targetBookRotY = -0.32;
      let targetBookRotX = 0.1;
      let targetBookX = modeRef.current === 'hero' ? 0.15 : 0;
      let checklistBlend = 0;
      let fanSpread = 0;

      const aspect = camera.aspect;
      const heroZ = aspect < 0.95 ? 11.8 : aspect < 1.35 ? 11.4 : 10.0;

      if (modeRef.current === 'hero') {
        _targetPos.set(pointerX * 0.38, 0.16 + pointerY * 0.18, heroZ);
        _lookAtPos.set(0, 0.1, 0);
        targetBookRotY = -0.3 + Math.sin(elapsed * 0.45) * 0.07 + pointerX * 0.16;
        targetBookRotX = 0.07 + Math.cos(elapsed * 0.38) * 0.03 - pointerY * 0.08;
        targetBookX = 0;
      } else if (p < 0.22) {
        // Scene 1: Book closed, dramatic hero stance
        _targetPos.set(pointerX * 0.35, 0.2 + pointerY * 0.18, 7.1);
        _lookAtPos.set(0, 0, 0);
        targetCoverAngle = 0;
        targetBookRotY = -0.3 + pointerX * 0.16;
        targetBookRotX = 0.08 - pointerY * 0.08;
        targetBookX = -0.15;
      } else if (p < 0.44) {
        // Scene 2: Book opens and pages fan out
        const t = THREE.MathUtils.smoothstep(p, 0.22, 0.44);
        targetCoverAngle = -2.35 * t;
        fanSpread = t;
        targetBookRotY = THREE.MathUtils.lerp(-0.3, 0.08, t) + pointerX * 0.1;
        targetBookRotX = THREE.MathUtils.lerp(0.08, 0.14, t);
        targetBookX = THREE.MathUtils.lerp(-0.15, 0.35, t);
        _targetPos.set(THREE.MathUtils.lerp(0, 0.4, t), THREE.MathUtils.lerp(0.2, 0.35, t), THREE.MathUtils.lerp(7.1, 6.3, t));
        _lookAtPos.set(0.2, 0, 0);
      } else if (p < 0.64) {
        // Scene 3: Camera pushes into sample answer page
        const t = THREE.MathUtils.smoothstep(p, 0.44, 0.6);
        targetCoverAngle = -2.45;
        fanSpread = 0.45;
        targetBookRotY = THREE.MathUtils.lerp(0.08, -0.05, t);
        targetBookRotX = 0.06;
        targetBookX = 0.55;
        _targetPos.set(THREE.MathUtils.lerp(0.4, 0.72, t), THREE.MathUtils.lerp(0.35, 0.18, t), THREE.MathUtils.lerp(6.3, 4.35, t));
        _lookAtPos.set(0.55, 0.05, 0);
      } else if (p < 0.84) {
        // Scene 4: Cards assemble into a checklist stack
        checklistBlend = THREE.MathUtils.smoothstep(p, 0.64, 0.76);
        targetCoverAngle = -2.25;
        fanSpread = 0.25;
        targetBookRotY = 0.22;
        targetBookRotX = 0.05;
        targetBookX = -1.35;
        _targetPos.set(0.2, 0.15, 6.95);
        _lookAtPos.set(0.2, 0, 0);
      } else {
        // Scene 5: Book returns upright and gently closes
        const t = THREE.MathUtils.smoothstep(p, 0.84, 0.98);
        targetCoverAngle = THREE.MathUtils.lerp(-2.25, 0, t);
        checklistBlend = 1 - t;
        fanSpread = 0.25 * (1 - t);
        targetBookRotY = THREE.MathUtils.lerp(0.22, -0.26, t) + pointerX * 0.14;
        targetBookRotX = 0.08 - pointerY * 0.06;
        targetBookX = THREE.MathUtils.lerp(-1.35, 0, t);
        _targetPos.set(0, 0.18, THREE.MathUtils.lerp(6.95, 6.45, t));
        _lookAtPos.set(0, 0, 0);
      }

      // Apply damped transforms to book & camera
      bookRoot.position.y = Math.sin(elapsed * 1.1) * 0.11;
      bookRoot.position.x = THREE.MathUtils.damp(bookRoot.position.x, targetBookX, 5, dt);
      bookRoot.rotation.y = THREE.MathUtils.damp(bookRoot.rotation.y, targetBookRotY, 4.5, dt);
      bookRoot.rotation.x = THREE.MathUtils.damp(bookRoot.rotation.x, targetBookRotX, 4.5, dt);

      frontCoverPivot.rotation.y = THREE.MathUtils.damp(frontCoverPivot.rotation.y, targetCoverAngle, 5.2, dt);

      // Fan inner sheets cleanly
      pagePivotGroup.forEach((pivot, i) => {
        const goal = -fanSpread * (0.28 + i * 0.42);
        pivot.rotation.y = THREE.MathUtils.damp(pivot.rotation.y, goal, 5.2, dt);
      });

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 4.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 4.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 4.2, dt);
      _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _lookAtPos.x, 4.8, dt);
      _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _lookAtPos.y, 4.8, dt);
      _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _lookAtPos.z, 4.8, dt);
      camera.lookAt(_currentLookAt);

      // Animate floating question cards (orbit <-> checklist stack)
      cards.forEach((card, idx) => {
        const bobY = Math.sin(elapsed * 0.95 + card.phase) * 0.12;
        const driftX = Math.cos(elapsed * 0.65 + card.phase) * 0.06;

        _cardTarget.lerpVectors(card.basePos, card.checklistPos, checklistBlend);
        _cardTarget.y += bobY * (1 - checklistBlend * 0.8);
        _cardTarget.x += driftX * (1 - checklistBlend * 0.8) + pointerX * 0.12 * (idx % 2 === 0 ? 1 : -1);

        // Gently tuck cards slightly wider during close-up Scene 3
        if (modeRef.current === 'story' && p > 0.42 && p < 0.65) {
          _cardTarget.x += idx % 2 === 0 ? -1.4 : 1.4;
        }

        card.mesh.position.x = THREE.MathUtils.damp(card.mesh.position.x, _cardTarget.x, 4.5, dt);
        card.mesh.position.y = THREE.MathUtils.damp(card.mesh.position.y, _cardTarget.y, 4.5, dt);
        card.mesh.position.z = THREE.MathUtils.damp(card.mesh.position.z, _cardTarget.z, 4.5, dt);

        const rX = THREE.MathUtils.lerp(card.baseRot.x, 0, checklistBlend);
        const rY = THREE.MathUtils.lerp(card.baseRot.y, -0.18, checklistBlend) + pointerX * 0.05;
        const rZ = THREE.MathUtils.lerp(card.baseRot.z, 0, checklistBlend);
        card.mesh.rotation.x = THREE.MathUtils.damp(card.mesh.rotation.x, rX, 4.5, dt);
        card.mesh.rotation.y = THREE.MathUtils.damp(card.mesh.rotation.y, rY, 4.5, dt);
        card.mesh.rotation.z = THREE.MathUtils.damp(card.mesh.rotation.z, rZ, 4.5, dt);

        const baseScale = modeRef.current === 'hero' ? 0.68 : 0.88;
        const s = THREE.MathUtils.lerp(baseScale, 0.62, checklistBlend);
        card.mesh.scale.setScalar(s);
      });

      // Drift mint firefly particles upward gently
      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let py = posAttr.getY(i) + speeds[i] * dt * 0.35;
        if (py > 3.6) py = -3.4;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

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
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      coverGeo.dispose();
      spineGeo.dispose();
      bandGeo.dispose();
      blockGeo.dispose();
      rightSampleGeo.dispose();
      ribbonGeo.dispose();
      fanPageGeo.dispose();
      artGeo.dispose();
      cornerGeo.dispose();
      haloGeo.dispose();
      shadowDiscGeo.dispose();
      cardGeo.dispose();
      cardFaceGeo.dispose();
      particleGeo.dispose();

      coverTex.dispose();
      spineTex.dispose();
      pageEdgeTex.dispose();
      samplePageTex.dispose();
      glowTex.dispose();
      haloTex.dispose();
      contactShadowTex.dispose();
      cardTextures.forEach((t) => t.dispose());

      backCoverMat.dispose();
      frontGlassMat.dispose();
      coverArtMat.dispose();
      spineMat.dispose();
      spineCapMat.dispose();
      pageBlockMat.dispose();
      innerPageMat.dispose();
      samplePageMat.dispose();
      metalTrimMat.dispose();
      ribbonMat.dispose();
      haloMat.dispose();
      shadowDiscMat.dispose();
      cardBaseMat.dispose();
      particleMat.dispose();
      envTarget.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={mountRef}
      data-testid="emerald-3d-canvas"
      role="img"
      aria-label={`Interactive 3D edition of the ${SITE_BRAND_LABEL} Interview Mastery Book surrounded by floating interview question cards`}
      className={`w-full h-full relative select-none ${className}`}
    />
  );
}
