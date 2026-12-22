import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import mark from "./wavys-mark.json";
import { createSoftwareAssembly } from "./software-assembly";

export type WavysSceneController = { reset: () => void; dispose: () => void };
type SceneStatus = "ready" | "fallback";

/** The official alpha contours are extruded in world space, including every island and hole. */
export function createWavysScene(root: HTMLElement, onStatus: (state: SceneStatus) => void): WavysSceneController {
  const host = root.querySelector<HTMLElement>(".wavys-three-stage");
  if (!host) throw new Error("Missing 3D stage");
  const detailed = host.getBoundingClientRect().width >= 600 && window.matchMedia("(pointer: fine)").matches;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x080d0b, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 70);
  camera.position.set(0, 3.8, 8.6);
  camera.lookAt(0, 0.05, 0);

  const createEnvironment = () => {
    const room = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(renderer);
    try { return generator.fromScene(room, 0.035); }
    finally { room.dispose(); generator.dispose(); }
  };
  let environment: THREE.WebGLRenderTarget;
  try { environment = createEnvironment(); }
  catch (error) { renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); throw error; }
  scene.environment = environment.texture;
  scene.environmentIntensity = 1.2;

  const key = new THREE.DirectionalLight(0xf5fff9, 3.5);
  key.position.set(-3, 6, 6);
  key.castShadow = false;
  key.shadow.mapSize.set(detailed ? 1024 : 512, detailed ? 1024 : 512);
  key.shadow.camera.left = -5; key.shadow.camera.right = 5;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
  key.shadow.normalBias = 0.035;
  key.shadow.bias = -0.0002;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x5ad2d0, 3);
  rim.position.set(4, 0, -4);
  scene.add(rim);
  const greenBounce = new THREE.PointLight(0x01fd91, 12, 12, 2);
  greenBounce.position.set(1, -2, 2.5);
  scene.add(greenBounce);

  const greenMetal = new THREE.MeshPhysicalMaterial({
    color: 0x04cc7c, metalness: 0.82, roughness: 0.19,
    clearcoat: 1, clearcoatRoughness: 0.11,
    envMapIntensity: 1.2,
  });
  const cutMetal = new THREE.MeshPhysicalMaterial({
    color: 0x668b79, metalness: 1, roughness: 0.21,
    clearcoat: 0.7, clearcoatRoughness: 0.13, envMapIntensity: 1.5,
  });
  const chassisMetal = new THREE.MeshPhysicalMaterial({
    color: 0x1b3027, metalness: 1, roughness: 0.24,
    clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.8,
  });
  const innerMetal = new THREE.MeshPhysicalMaterial({
    color: 0x70e8bd, metalness: 0.92, roughness: 0.14,
    clearcoat: 1, clearcoatRoughness: 0.09, envMapIntensity: 1.3,
  });
  const brand = new THREE.Group();
  const scale = 4.25 / mark.height;
  const toPoint = ([x, y]: number[]) => new THREE.Vector2((x - mark.width / 2) * scale, (mark.height / 2 - y) * scale);
  const geometries = new Set<THREE.BufferGeometry>();
  mark.shapes.forEach((contour, index) => {
    let shape: THREE.Shape;
    if (index === 0) {
      // Keep the two straight sides and reconstruct the official waves as continuous curves.
      // Pixel-edge stairs are unsuitable for polished metal: their normals create false seams.
      const points = contour.outer;
      const left = Math.min(...points.map((p) => p[0]));
      const right = Math.max(...points.map((p) => p[0]));
      const topLeft = points.findIndex((p) => p[0] === left && p[1] < mark.height / 2);
      const topRight = points.findIndex((p) => p[0] === right && p[1] < mark.height / 2);
      const bottomRight = points.findIndex((p) => p[0] === right && p[1] > mark.height / 2);
      const bottomLeft = points.findIndex((p) => p[0] === left && p[1] > mark.height / 2);
      const section = (start: number, end: number) => {
        const result = [points[start]];
        for (let i = (start + 1) % points.length; i !== end; i = (i + 1) % points.length) {
          if (Math.hypot(points[i][0] - result[result.length - 1][0], points[i][1] - result[result.length - 1][1]) > 9) result.push(points[i]);
        }
        result.push(points[end]);
        return result.map(toPoint);
      };
      const upper = section(topLeft, topRight);
      const lower = section(bottomRight, bottomLeft);
      shape = new THREE.Shape();
      shape.moveTo(upper[0].x, upper[0].y);
      shape.splineThru(upper.slice(1));
      shape.lineTo(lower[0].x, lower[0].y);
      shape.splineThru(lower.slice(1));
      shape.closePath();
    } else {
      shape = new THREE.Shape(contour.outer.map(toPoint));
    }
    contour.holes.forEach((hole) => shape.holes.push(new THREE.Path(hole.map(toPoint))));
    const main = new THREE.ExtrudeGeometry(shape, {
      depth: index === 0 ? 0.4 : 0.48,
      bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.045,
      bevelSegments: detailed ? 6 : 5, steps: 1, curveSegments: detailed ? 16 : 12,
    });
    main.translate(0, 0, -0.2 + index * 0.045);
    geometries.add(main);
    const body = new THREE.Mesh(main, [index === 2 ? innerMetal : greenMetal, cutMetal]);
    body.castShadow = true;
    body.receiveShadow = true;
    brand.add(body);

    const backing = new THREE.ExtrudeGeometry(shape, {
      depth: 0.12, bevelEnabled: true, bevelSize: 0.025,
      bevelThickness: 0.025, bevelSegments: 3, steps: 1, curveSegments: detailed ? 16 : 12,
    });
    backing.translate(0, 0, -0.46);
    geometries.add(backing);
    const chassis = new THREE.Mesh(backing, chassisMetal);
    chassis.scale.set(1.025, 1.025, 1);
    chassis.castShadow = true;
    brand.add(chassis);
  });
  const assembly = createSoftwareAssembly(brand);
  root.dataset.sceneContent = "interface-code-integration";
  const model = assembly.model;
  scene.add(model);
  // Fit the whole rotating stack around its pivot, allowing for perspective.
  // A flat width fit clips near corners as perspective brings them toward the camera.
  model.updateMatrixWorld(true);
  const framingPoint = new THREE.Vector3();
  let framingRadius = 0;
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const positions = object.geometry.getAttribute("position");
    for (let index = 0; index < positions.count; index++) {
      framingPoint.fromBufferAttribute(positions, index).applyMatrix4(object.matrixWorld);
      framingRadius = Math.max(framingRadius, framingPoint.length());
    }
  });
  framingRadius += 0.38; // Cursor translation, camera target and the layers opening in depth.

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");
  const base = { x: 0.025, y: -0.24, z: -0.035 };
  const target = { ...base, xOffset: 0, yOffset: 0 };
  const offset = { x: 0, y: 0 };
  const hover = { x: 0, y: 0 };
  model.rotation.set(reducedMotion.matches ? base.x : 0.08, reducedMotion.matches ? base.y : -0.65, base.z);
  model.scale.setScalar(reducedMotion.matches ? 1 : 0.9);
  let frame = 0;
  let disposed = false;
  let contextLost = false;
  let visible = true;
  let ready = false;
  let lastTime = performance.now();
  let drag: { id: number; x: number; y: number; startX: number; startY: number; committed: boolean } | null = null;
  const scope = root.closest<HTMLElement>(".studio-hero") ?? root;

  const canRender = () => !disposed && !contextLost && visible && !document.hidden;
  const updateTarget = () => {
    target.x = base.x + offset.x - hover.y * 0.36;
    target.y = base.y + offset.y + hover.x * 0.72;
    target.z = base.z - hover.x * 0.055;
    target.xOffset = hover.x * 0.06;
    target.yOffset = hover.y * -0.045;
  };

  function render(time: number) {
    frame = 0;
    if (!canRender()) return;
    const delta = Math.min((time - lastTime) / 1000, 0.045);
    lastTime = time;
    const snap = reducedMotion.matches;
    model.rotation.x = snap ? target.x : THREE.MathUtils.damp(model.rotation.x, target.x, 7, delta);
    model.rotation.y = snap ? target.y : THREE.MathUtils.damp(model.rotation.y, target.y, 7, delta);
    model.rotation.z = snap ? target.z : THREE.MathUtils.damp(model.rotation.z, target.z, 7, delta);
    model.position.x = snap ? target.xOffset : THREE.MathUtils.damp(model.position.x, target.xOffset, 6, delta);
    model.position.y = snap ? target.yOffset : THREE.MathUtils.damp(model.position.y, target.yOffset, 6, delta);
    model.scale.setScalar(snap ? 1 : THREE.MathUtils.damp(model.scale.x, 1, 6, delta));
    const assemblyMoving = assembly.update(time, delta, Math.max(Math.abs(hover.x), Math.abs(hover.y), drag ? 1 : 0), snap);
    renderer.render(scene, camera);
    root.dataset.rotation = [model.rotation.x, model.rotation.y, model.rotation.z].map((n) => n.toFixed(3)).join(",");
    if (!ready) {
      ready = true;
      root.dataset.triangles = String(renderer.info.render.triangles);
      onStatus("ready");
    }
    const unsettled = Math.abs(model.rotation.x - target.x) + Math.abs(model.rotation.y - target.y) + Math.abs(model.rotation.z - target.z) + Math.abs(model.scale.x - 1) + Math.abs(model.position.x - target.xOffset) + Math.abs(model.position.y - target.yOffset);
    if (!snap && (unsettled > 0.0003 || assemblyMoving)) frame = requestAnimationFrame(render);
  }

  function draw() {
    if (frame || !canRender()) return;
    lastTime = performance.now() - 16;
    frame = requestAnimationFrame(render);
  }
  function stop() { if (frame) cancelAnimationFrame(frame); frame = 0; }
  function reset() {
    offset.x = offset.y = hover.x = hover.y = 0;
    updateTarget();
    draw();
  }

  const resize = () => {
    const width = host.clientWidth, height = host.clientHeight;
    if (width <= 0 || height <= 0 || disposed) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 600 ? 1.35 : 1.7));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const verticalAngle = THREE.MathUtils.degToRad(camera.fov / 2);
    const horizontalAngle = Math.atan(Math.tan(verticalAngle) * camera.aspect);
    const distance = framingRadius * 1.025 / Math.sin(Math.min(verticalAngle, horizontalAngle));
    camera.position.set(0, 0.1, 1).normalize().multiplyScalar(distance);
    camera.position.y += 0.08;
    camera.lookAt(0, 0.08, 0);
    camera.updateProjectionMatrix();
    draw();
  };
  const onHover = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || drag || !finePointer.matches || reducedMotion.matches) return;
    const bounds = scope.getBoundingClientRect();
    hover.x = THREE.MathUtils.clamp(((event.clientX - bounds.left) / bounds.width - 0.5) * 2, -1, 1);
    hover.y = THREE.MathUtils.clamp(((event.clientY - bounds.top) / bounds.height - 0.5) * 2, -1, 1);
    assembly.energize();
    updateTarget();
    draw();
  };
  const onLeave = () => {
    if (drag) return;
    hover.x = hover.y = 0;
    updateTarget();
    draw();
  };
  const onDown = (event: PointerEvent) => {
    if (event.button !== 0 || (event.target instanceof Element && event.target.closest("button"))) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: offset.x, startY: offset.y, committed: event.pointerType === "mouse" };
    root.setPointerCapture(event.pointerId);
    root.dataset.dragging = "true";
  };
  const onDrag = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.committed) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { onUp(event); return; }
      if (Math.abs(dx) < 6) return;
      drag.committed = true;
    }
    if (event.cancelable) event.preventDefault();
    hover.x = hover.y = 0;
    offset.y = drag.startY + dx * 0.009;
    offset.x = THREE.MathUtils.clamp(drag.startX + dy * 0.005, -0.8, 0.8);
    assembly.energize();
    updateTarget();
    draw();
  };
  function onUp(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId);
    drag = null;
    root.dataset.dragging = "false";
    draw();
  }
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Home") { event.preventDefault(); reset(); return; }
    if (!event.key.startsWith("Arrow")) return;
    event.preventDefault();
    hover.x = hover.y = 0;
    if (event.key === "ArrowLeft") offset.y -= 0.24;
    if (event.key === "ArrowRight") offset.y += 0.24;
    if (event.key === "ArrowUp") offset.x = Math.max(-0.8, offset.x - 0.16);
    if (event.key === "ArrowDown") offset.x = Math.min(0.8, offset.x + 0.16);
    assembly.energize();
    updateTarget();
    draw();
  };
  const onVisibility = () => { if (document.hidden) stop(); else draw(); };
  const onReducedMotion = () => { reset(); };
  const onContextLost = (event: Event) => { event.preventDefault(); contextLost = true; ready = false; stop(); onStatus("fallback"); };
  const onContextRestored = () => {
    contextLost = false;
    try {
      const restored = createEnvironment();
      const previous = environment;
      environment = restored;
      scene.environment = restored.texture;
      previous.dispose();
      renderer.shadowMap.needsUpdate = true;
      key.shadow.needsUpdate = true;
      resize();
      draw();
    } catch {
      contextLost = true;
      onStatus("fallback");
    }
  };

  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) draw(); else stop(); }, { threshold: 0.02 });
  intersection.observe(root);
  const resizing = new ResizeObserver(resize);
  resizing.observe(host);
  scope.addEventListener("pointermove", onHover, { passive: true });
  scope.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onDrag, { passive: false });
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  root.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);
  reducedMotion.addEventListener("change", onReducedMotion);
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);
  renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);
  resize();

  return {
    reset,
    dispose() {
      disposed = true;
      stop();
      intersection.disconnect(); resizing.disconnect();
      scope.removeEventListener("pointermove", onHover); scope.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown); root.removeEventListener("pointermove", onDrag);
      root.removeEventListener("pointerup", onUp); root.removeEventListener("pointercancel", onUp); root.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onReducedMotion);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      geometries.forEach((geometry) => geometry.dispose());
      assembly.dispose();
      greenMetal.dispose(); cutMetal.dispose(); chassisMetal.dispose(); innerMetal.dispose();
      environment.dispose(); key.shadow.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      scene.clear();
    },
  };
}
