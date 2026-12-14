import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildConstellation, buildSkyline } from './artwork';
import type { SceneKind, WorkflowState } from './model';

export type StageController = {
  setState: (state: WorkflowState) => void;
  highlight: (id: string | null) => void;
  dispose: () => void;
};

export function mountStage(
  root: HTMLElement,
  kind: SceneKind,
  onHover: (route: string | null) => void,
  onPick: (route: string | null) => void,
): StageController | undefined {
  const canvasElement = root.querySelector('canvas');
  if (!canvasElement) return;
  const canvas = canvasElement;
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!context) return;

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  scene.background = null;
  scene.add(new THREE.HemisphereLight('#ffffff', '#b7bab7', 1.53));
  const key = new THREE.DirectionalLight('#ffffff', 1.84);
  key.position.set(-4, 7, 5);
  const rim = new THREE.DirectionalLight('#f5f5f3', .54);
  rim.position.set(5, 4, -6);
  scene.add(key, rim);

  const mint = new THREE.Color(getComputedStyle(root).getPropertyValue('--mint').trim() || '#5ee3bf');
  const constellation = kind === 'constellation';
  const artwork = constellation ? buildConstellation(scene, mint) : buildSkyline(scene, mint);
  const labels = Array.from(root.querySelectorAll<HTMLElement>('[data-anchor]')).map(element => ({
    element, point: artwork.anchors.get(element.dataset.anchor ?? ''),
  }));

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const camera = new THREE.OrthographicCamera(-5, 5, 3, -3, .1, 80);
  const angle = constellation ? .31 : .23;
  const polar = constellation ? .88 : .87;
  const target = new THREE.Vector3(0, constellation ? .63 : .25, 0);
  camera.position.setFromSphericalCoords(15, polar, angle).add(target);
  camera.lookAt(target);

  const controls = constellation ? null : new OrbitControls(camera, canvas);
  if (controls) {
    controls.target.copy(target);
    controls.enableDamping = !motion.matches;
    controls.dampingFactor = .085;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = polar;
    controls.maxPolarAngle = polar;
    controls.minAzimuthAngle = angle - .55;
    controls.maxAzimuthAngle = angle + .55;
    controls.rotateSpeed = .67;
    controls.touches.ONE = THREE.TOUCH.ROTATE;
    controls.update();
    // The browser keeps vertical gestures and pinch zoom.
    canvas.style.touchAction = 'pan-y pinch-zoom';
  }

  let visible = false;
  let stopped = false;
  let lost = false;
  let frame = 0;
  let last = 0;
  let progress = 0;
  let flowSeconds = 0;
  let labelsNeedProjection = true;
  let state: WorkflowState = 'before';
  let active: string | null = null;
  let hovered: string | null = null;
  let pointerStart: { x: number; y: number; id: number } | null = null;
  const ray = new THREE.Raycaster();
  const normalized = new THREE.Vector2();
  const projected = new THREE.Vector3();

  function canDraw() {
    return visible && !stopped && !lost && !document.hidden;
  }

  function schedule() {
    if (!frame && canDraw()) frame = requestAnimationFrame(render);
  }

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }

  function render(now: number) {
    frame = 0;
    if (!canDraw()) return;
    const bounds = root.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight || !bounds.width || !bounds.height) return;

    const delta = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const goal = state === 'after' ? 1 : 0;
    const step = delta / (constellation ? 1.05 : .78);
    progress = goal > progress ? Math.min(goal, progress + step) : Math.max(goal, progress - step);
    const eased = progress * progress * (3 - 2 * progress);
    const flow = constellation && goal === 1 && progress === 1 && !motion.matches;
    if (flow) flowSeconds += delta;
    artwork.update(eased, active, flow ? flowSeconds : null);
    const moving = controls?.update();
    renderer.render(scene, camera);
    root.dataset.renderer = 'webgl';

    if (!constellation || labelsNeedProjection) {
      for (const { element, point } of labels) {
        if (!point) continue;
        projected.copy(point).project(camera);
        element.style.setProperty('--anchor-x', `${(projected.x * .5 + .5) * 100}%`);
        element.style.setProperty('--anchor-y', `${(-projected.y * .5 + .5) * 100}%`);
      }
      labelsNeedProjection = false;
    }

    if (moving || progress !== goal || flow) schedule();
    if (!frame) last = 0;
  }

  function resize() {
    const { width, height } = root.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    const frustumHeight = Math.max(constellation ? 6.75 : 6.65, (constellation ? 10.4 : 9.35) / aspect);
    camera.top = frustumHeight / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    labelsNeedProjection = true;
    renderer.setSize(width, height, false);
    schedule();
  }

  function setHover(route: string | null) {
    if (route === hovered) return;
    hovered = route;
    canvas.dataset.pointing = route ? 'true' : 'false';
    onHover(route);
  }

  function routeAt(event: PointerEvent) {
    if (!artwork.routesAt) return null;
    const rect = root.getBoundingClientRect();
    normalized.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
    ray.setFromCamera(normalized, camera);
    return artwork.routesAt(ray, state);
  }

  function pointerDown(event: PointerEvent) {
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    setHover(null);

  }

  function pointerMove(event: PointerEvent) {
    if (event.pointerType === 'mouse' && !event.buttons) setHover(routeAt(event));
  }

  function pointerUp(event: PointerEvent) {
    const start = pointerStart;
    pointerStart = null;
    if (event.button !== 0 || start?.id !== event.pointerId ||
        Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) return;
    const route = routeAt(event);
    if (event.pointerType === 'mouse') setHover(route);
    else onPick(route);
  }

  function pointerCancel() {
    pointerStart = null;
    setHover(null);
  }

  function setMotion() {
    if (controls) controls.enableDamping = !motion.matches;
    if (motion.matches) progress = state === 'after' ? 1 : 0;
    schedule();
  }

  function visibility() {
    if (document.hidden) cancel();
    else schedule();
  }

  function contextLost(event: Event) {
    event.preventDefault();
    lost = true;
    cancel();
    root.removeAttribute('data-renderer');
  }

  function contextRestored() {
    lost = false;
    schedule();
  }

  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else cancel();
  });
  const observer = new ResizeObserver(resize);
  viewport.observe(root);
  observer.observe(root);
  resize();
  controls?.addEventListener('change', schedule);
  canvas.addEventListener('pointerdown', pointerDown, true);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerleave', pointerCancel);
  canvas.addEventListener('pointercancel', pointerCancel);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('webglcontextlost', contextLost);
  canvas.addEventListener('webglcontextrestored', contextRestored);
  motion.addEventListener('change', setMotion);
  document.addEventListener('visibilitychange', visibility);

  return {
    setState(next) {
      if (next === state) return;
      state = next;
      if (next === 'before') flowSeconds = 0;
      const bounds = root.getBoundingClientRect();
      if (!visible || bounds.bottom <= 0 || bounds.top >= window.innerHeight || motion.matches) {
        progress = next === 'after' ? 1 : 0;
      }
      schedule();
    },
    highlight(route) {
      active = route;
      schedule();
    },
    dispose() {
      stopped = true;
      cancel();
      viewport.disconnect();
      observer.disconnect();
      controls?.removeEventListener('change', schedule);
      controls?.dispose();
      document.removeEventListener('visibilitychange', visibility);
      motion.removeEventListener('change', setMotion);
      canvas.removeEventListener('pointerdown', pointerDown, true);
      canvas.removeEventListener('pointermove', pointerMove);
      canvas.removeEventListener('pointerleave', pointerCancel);
      canvas.removeEventListener('pointercancel', pointerCancel);
      canvas.removeEventListener('pointerup', pointerUp);
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      const geometry = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse(object => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return;
        geometry.add(object.geometry);
        for (const item of [object.material].flat()) materials.add(item);
      });
      geometry.forEach(item => item.dispose());
      materials.forEach(item => {
        if (item instanceof THREE.MeshBasicMaterial) item.map?.dispose();
        item.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      root.removeAttribute('data-renderer');
    },
  };
}
