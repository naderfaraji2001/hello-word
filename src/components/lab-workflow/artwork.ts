import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { nodes, routeForNode, routesForState, skylineAccentBefore, themes, type NodeId, type WorkflowState } from './model';

export type Artwork = {
  anchors: Map<string, THREE.Vector3>;
  update: (progress: number, active: string | null, flowSeconds: number | null) => void;
  routesAt?: (ray: THREE.Raycaster, state: WorkflowState) => string | null;
};

type Vector = readonly [number, number, number];

function outlined(geometry: THREE.BufferGeometry, fill: THREE.Material, edge: THREE.Material, scale: Vector) {
  const shape = new THREE.Group();
  const rim = new THREE.Mesh(geometry, edge);
  rim.scale.set(...scale);
  shape.add(new THREE.Mesh(geometry, fill), rim);
  return shape;
}

function place(parent: THREE.Object3D, child: THREE.Object3D, [x, y, z]: Vector) {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}

function detail(parent: THREE.Object3D, size: Vector, position: Vector, material: THREE.Material) {
  return place(parent, new THREE.Mesh(new THREE.BoxGeometry(...size), material), position);
}

function shadow(parent: THREE.Object3D, width: number, depth: number, strength = .14) {
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying vec2 p; uniform float strength; void main(){float a=1.0-smoothstep(.12,.50,length(p-.5));gl_FragColor=vec4(.18,.19,.18,a*strength);}',
    uniforms: { strength: { value: strength } },
  }));
  shade.rotation.x = -Math.PI / 2;
  place(parent, shade, [.14, .008, .09]);
}

// Unmarked shapes let the existing labels identify each system.
const constellationForms: Record<Exclude<NodeId, 'warehouse'>, readonly {
  size: Vector;
  center: Vector;
  bevel: number;
}[]> = {
  lab: [
    { size: [1.89, .54, 1.25], center: [0, .28, 0], bevel: .235 },
    { size: [1.31, .37, .91], center: [0, .64, -.06], bevel: .18 },
  ],
  spreadsheet: [
    { size: [1.61, .22, 1.05], center: [-.05, .12, .08], bevel: .093 },
    { size: [1.61, .22, 1.05], center: [.05, .33, 0], bevel: .093 },
    { size: [1.61, .22, 1.05], center: [.11, .54, -.08], bevel: .093 },
  ],
  service: [{ size: [1.68, .73, 1.04], center: [0, .375, 0], bevel: .36 }],
  clinical: [{ size: [1.06, .88, .85], center: [0, .45, 0], bevel: .34 }],
  billing: [
    { size: [1.47, .34, .73], center: [0, .18, 0], bevel: .155 },
    { size: [.63, .50, .66], center: [.25, .47, -.02], bevel: .24 },
  ],
  reporting: [
    { size: [1.32, .31, .99], center: [0, .165, 0], bevel: .14 },
    { size: [.93, .31, .82], center: [.13, .44, -.04], bevel: .14 },
    { size: [.58, .31, .62], center: [.25, .715, -.09], bevel: .14 },
  ],
};

const constellationFootHeight = .105;
const constellationFootprints: Record<NodeId, readonly [number, number]> = {
  lab: [2.02, 1.37], service: [1.80, 1.16], spreadsheet: [1.81, 1.23],
  clinical: [1.17, .97], billing: [1.56, .85], reporting: [1.44, 1.09],
  warehouse: [1.10, 1.10],
};

function constellationNode(id: NodeId, tone: ReturnType<typeof surfaces>, surface: THREE.Material) {
  const group = new THREE.Group();
  const edge = tone.edge;
  group.rotation.y = id === 'spreadsheet' ? -.22 : nodes[id].position[0] < 0 ? .42 : -.42;

  if (id === 'warehouse') {
    const geometry = new THREE.CapsuleGeometry(.48, .01, 12, 40).scale(1, .41, 1);
    for (const y of [.21, .53]) {
      place(group, outlined(geometry, surface, edge, [1.014, 1.032, 1.014]), [0, y, 0]);
    }
  } else {
    for (const { size: [width, height, depth], center, bevel } of constellationForms[id]) {
      const geometry = new RoundedBoxGeometry(width, height, depth, 5, bevel);
      const contour = .013;
      place(group, outlined(geometry, surface, edge, [
        1 + contour / width, 1 + contour / height, 1 + contour / depth,
      ]), center);
    }
  }

  const wide = id === 'lab' || id === 'spreadsheet' || id === 'service';
  for (const part of group.children) part.position.y += constellationFootHeight;
  const [width, depth] = constellationFootprints[id];
  place(group, block([width, constellationFootHeight, depth], tone.inset, edge), [0, .061, 0]);
  shadow(group, wide ? 2.40 : 1.84, wide ? 1.76 : 1.46, .17);
  return group;
}

function constellationGround() {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(13, 10.8), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 surfaceUV;
      void main() {
        surfaceUV = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 surfaceUV;
      void main() {
        vec2 centered = surfaceUV * 2.0 - 1.0;
        vec2 cells = centered * vec2(10.0, 8.3);
        vec2 distanceToLine = abs(fract(cells + 0.5) - 0.5);
        vec2 pixels = distanceToLine / max(fwidth(cells), vec2(0.001));
        float line = 1.0 - smoothstep(0.05, 0.9, min(pixels.x, pixels.y));
        float fade = 1.0 - smoothstep(0.42, 0.96, length(centered));
        gl_FragColor = vec4(0.42, 0.48, 0.45, line * fade * 0.19);
      }
    `,
  }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.02;
  // Draw the translucent grid beneath the contact shadows.
  ground.renderOrder = -1;
  return ground;
}

export function buildConstellation(scene: THREE.Scene, mint: THREE.Color): Artwork {
  scene.add(constellationGround());
  const anchors = new Map<string, THREE.Vector3>();
  const tone = surfaces(mint);
  const white = tone.white.color;
  const beforeAccent = new THREE.Color(skylineAccentBefore);
  const afterAccent = mint.clone().lerp(white, .18);
  const bodies = (Object.keys(nodes) as NodeId[]).map(id => {
    const { position: [x, z], state } = nodes[id];
    const pigment = tone.white.clone();
    const base = constellationNode(id, tone, pigment);
    place(scene, base, [x, 0, z]);
    const rear = z < 0;
    const labelHeight = rear ? 1.52 : id === 'spreadsheet' ? -.60 : -.53;
    anchors.set(id, new THREE.Vector3(x, labelHeight, z));
    return { id, state, base, pigment };
  });

  const gray = new THREE.Color('#656c69');
  const hitMaterial = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
  const routeHeight = .028;
  const routeSegments = 64;
  const routeSides = 8;
  const flowShape = new THREE.SphereGeometry(.059, 16, 10);
  const flowPaint = new THREE.MeshBasicMaterial({ color: '#087a62' });

  function groundPoint([x, z]: readonly [number, number]) {
    return new THREE.Vector3(x, routeHeight, z);
  }

  const paths = (['before', 'after'] as const).flatMap(state => routesForState(state).map(route => {
    const start = groundPoint(nodes[route.from].position);
    const end = groundPoint(nodes[route.to].position);
    const control = start.clone().lerp(end, .5);
    control.x += route.bend[0];
    control.z += route.bend[1];
    const curve = new THREE.QuadraticBezierCurve3(start, control, end);
    const improved = route.kind === 'improved';
    const material = new THREE.MeshBasicMaterial({
      color: improved ? mint : gray, transparent: true, depthWrite: false,
    });
    const mesh = new THREE.Group();
    const radius = improved ? .035 : .021;
    const length = curve.getLength();
    let line: THREE.TubeGeometry | null = null;

    if (route.kind === 'manual' || route.kind === 'missing') {
      function dashSection(from: number, to: number) {
        const span = to - from;
        const count = Math.max(1, Math.round(span / .34));
        const step = span / count;
        const gap = step * .38;
        for (let i = 0; i < count; i++) {
          const left = from + i * step + gap / 2;
          const right = left + step - gap;
          const points = [left, (left + right) / 2, right].map(distance => curve.getPointAt(distance / length));
          const dash = new THREE.CatmullRomCurve3(points);
          mesh.add(new THREE.Mesh(new THREE.TubeGeometry(dash, 6, radius, 6), material));
        }
      }

      if (route.kind === 'missing') {
        const center = curve.getPointAt(.5);
        const tangent = curve.getTangentAt(.5).normalize();
        const across = new THREE.Vector3(-tangent.z, 0, tangent.x);
        dashSection(0, length / 2 - .20);
        dashSection(length / 2 + .20, length);
        for (const direction of [-1, 1]) {
          const arm = tangent.clone().addScaledVector(across, direction).multiplyScalar(.12);
          const stroke = new THREE.LineCurve3(center.clone().sub(arm), center.clone().add(arm));
          mesh.add(new THREE.Mesh(new THREE.TubeGeometry(stroke, 1, .026, 8), material));
        }
      } else {
        dashSection(0, length);
      }
    } else {
      line = new THREE.TubeGeometry(curve, routeSegments, radius, routeSides);
      mesh.add(new THREE.Mesh(line, material));
    }

    const dots = improved ? Array.from({ length: length > 4 ? 2 : 1 }, () => {
      const dot = new THREE.Mesh(flowShape, flowPaint);
      dot.visible = false;
      mesh.add(dot);
      return dot;
    }) : [];
    const hit = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, .16, 6), hitMaterial);
    scene.add(mesh, hit);
    return { state, route, hit, mesh, material, curve, length, line, dots };
  }));

  return {
    anchors,
    routesAt(ray, state) {
      const hits = paths.filter(path => path.state === state).map(path => path.hit);
      const routeHit = ray.intersectObjects(hits, false)[0];
      for (const body of bodies) {
        if (!body.base.visible || (body.state && body.state !== state)) continue;
        // Ignore the shadow plane, which extends beyond the visible solid.
        const parts = body.base.children.filter(part => part instanceof THREE.Group);
        if (ray.intersectObjects(parts, true).length) {
          return routeForNode(body.id, state)?.id ?? body.id;
        }
      }
      return paths.find(path => path.hit === routeHit?.object)?.route.id ?? null;
    },
    update(progress, active, flowSeconds) {
      for (const { id, state, base, pigment } of bodies) {
        const amount = state === 'after' ? progress : state === 'before' ? 1 - progress : 1;
        base.visible = amount > .015;
        base.scale.setScalar(Math.max(.015, amount));
        pigment.color.copy(white);
        if (id === 'spreadsheet') pigment.color.copy(beforeAccent);
        if (id === 'service') pigment.color.lerp(afterAccent, progress);
      }
      for (const [index, path] of paths.entries()) {
        const after = path.state === 'after';
        const amount = after ? progress : 1 - progress;
        path.mesh.visible = amount > 0;
        path.material.opacity = (after && path.line ? 1 : amount) * (active && path.route.id !== active ? .45 : 1);
        if (after && path.line) {
          path.line.setDrawRange(0, Math.floor(amount * routeSegments) * routeSides * 6);
        }

        for (const [dotIndex, dot] of path.dots.entries()) {
          dot.visible = flowSeconds !== null && progress === 1 && (!active || path.route.id === active);
          if (!dot.visible || flowSeconds === null) continue;
          const phase = index * .23 + dotIndex / path.dots.length;
          const position = (flowSeconds * .64 / path.length + phase) % 1;
          path.curve.getPointAt(position, dot.position);
          dot.position.y += .025;
          dot.scale.setScalar(Math.min(1, position * 12, (1 - position) * 12));
        }
      }
    },
  };
}

function surfaces(mint: THREE.Color) {
  return {
    white: new THREE.MeshStandardMaterial({ color: '#fcfcfb', roughness: 1 }),
    inset: new THREE.MeshStandardMaterial({ color: '#e8e9e7', roughness: 1 }),
    edge: new THREE.MeshBasicMaterial({ color: '#343735', side: THREE.BackSide }),
    mint: new THREE.MeshBasicMaterial({ color: mint }),
  };
}

function block([w, h, d]: Vector, material: THREE.Material, edge: THREE.Material, round = .065) {
  const geometry = new RoundedBoxGeometry(w, h, d, 3, Math.min(w / 3, h / 3, d / 3, round));
  return outlined(geometry, material, edge, [1 + .016 / w, 1 + .016 / h, 1 + .016 / d]);
}

function ring(radius: number, width: number, color: string, y = .015) {
  const line = new THREE.Mesh(new THREE.TorusGeometry(radius, width, 5, 112), new THREE.MeshBasicMaterial({ color }));
  line.rotation.x = -Math.PI / 2;
  line.position.y = y;
  return line;
}

function groundRings(radius: number) {
  return [ring(radius, .009, '#c3c6c0'), ring(radius - .28, .006, '#d9dad6')];
}

export function buildSkyline(scene: THREE.Scene, mint: THREE.Color): Artwork {
  const tone = surfaces(mint);
  const anchors = new Map<string, THREE.Vector3>();
  scene.add(...groundRings(4.25), ring(.38, .009, '#adb2aa'));

  for (const angle of [-Math.PI / 2, .55, 2.6]) {
    const start = new THREE.Vector3(Math.cos(angle) * .48, .016, Math.sin(angle) * .48);
    const end = new THREE.Vector3(Math.cos(angle) * 3.97, .016, Math.sin(angle) * 3.97);
    const guide = new THREE.BufferGeometry().setFromPoints([start, end]);
    scene.add(new THREE.Line(guide, new THREE.LineBasicMaterial({ color: '#bfc3bb' })));
  }

  const columnGeometry = new THREE.CapsuleGeometry(.24, 1.02, 8, 27);
  const footGeometry = new THREE.CylinderGeometry(.29, .30, .105, 32);
  const accentBefore = new THREE.Color(skylineAccentBefore);
  const accentAfter = mint.clone().lerp(tone.white.color, .18);
  const clusters = themes.map(({ id, angle, accent }, index) => {
    const outward = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    const tangent = new THREE.Vector3(-outward.z, 0, outward.x);
    const anchor = outward.clone().multiplyScalar(3.43);
    anchor.y = .02;
    anchors.set(id, anchor);

    const brace = block([2.05, .085, index === 2 ? .76 : .22], tone.inset, tone.edge);
    brace.rotation.y = Math.atan2(-tangent.z, tangent.x);
    brace.position.copy(outward.clone().multiplyScalar(2.24));
    brace.position.y = .062;
    detail(brace, [1.87, .022, .045], [0, .049, .017], tone.mint);
    scene.add(brace);

    const columns = [-1, 0, 1].map((slot, number) => {
      const object = new THREE.Group();
      const featured = number === accent.column;
      const fill = featured ? tone.white.clone() : tone.white;
      const column = outlined(columnGeometry, fill, tone.edge, [1.032, 1.008, 1.032]);
      const pivot = new THREE.Group();
      const foot = outlined(footGeometry, tone.inset, tone.edge, [1.027, 1.06, 1.027]);
      const band = ring(.249, .018, mint.getStyle(), .26);
      place(object, foot, [0, .061, 0]);
      place(object, pivot, [0, .10, 0]);
      place(pivot, column, [0, .75, 0]);
      object.add(band);
      shadow(object, .94, .71, .17);
      scene.add(object);

      const scattered = outward.clone().multiplyScalar([2.39, 1.69, 2.77][number]);
      scattered.addScaledVector(tangent, slot * .94);
      const grouped = outward.clone().multiplyScalar(2.23);
      grouped.addScaledVector(tangent, slot * .62);
      return { object, column, pivot, fill, band, scattered, grouped, slot, accent: featured ? accent : null };
    });

    return { columns, brace };
  });

  return {
    anchors,
    update(progress) {
      for (const { columns, brace } of clusters) {
        brace.visible = progress > .015;
        brace.scale.x = Math.max(.015, progress);
        for (const { object, column, pivot, fill, band, scattered, grouped, slot, accent } of columns) {
          object.position.lerpVectors(scattered, grouped, progress);
          pivot.rotation.z = slot * -.12 * (1 - progress);
          if (accent) {
            const height = THREE.MathUtils.lerp(accent.before, accent.after, progress);
            column.scale.y = height;
            column.position.y = .75 * height;
            fill.color.copy(accentBefore).lerp(accentAfter, progress);
          }
          band.visible = progress > .57;
          band.scale.setScalar(Math.max(.01, (progress - .57) / .43));
        }
      }
    },
  };
}
