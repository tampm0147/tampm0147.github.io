import React, { useEffect, useEffectEvent, useRef, useState } from 'react';
import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Spherical,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Minus, Plus, RotateCcw, RotateCw, Undo } from 'lucide-react';
import { IconButton } from '../ui.jsx';
import { RAMP } from '../../utils/ramp.js';
import { boundsOf, niceStep, ticks } from '../../utils/terrain.js';

const EXTENT = 60; // the longer side of every surface, in scene units
const HOME = { radius: 98, phi: 0.98, theta: 0.5 };
const COLORS = RAMP.map((hex) => new Color(hex));

function heightColor(ratio, target) {
  const place = Math.min(0.99999, Math.max(0, ratio)) * (COLORS.length - 1);
  const i = Math.floor(place);
  return target.lerpColors(COLORS[i], COLORS[i + 1], place - i);
}

// Ground coordinates to scene coordinates: east to the right, north away from the viewer
function placer(surface) {
  const bounds = boundsOf(surface);
  const scale = EXTENT / (Math.max(bounds.maxE - bounds.minE, bounds.maxN - bounds.minN) || 1);
  const [midE, midN] = [(bounds.minE + bounds.maxE) / 2, (bounds.minN + bounds.maxN) / 2];
  return { bounds, scale, at: (e, n, h) => [(e - midE) * scale, (h - bounds.minH) * scale, (midN - n) * scale] };
}

function buildTerrain(surface, triangles) {
  const { east, north, height } = surface;
  const { bounds, at } = placer(surface);
  const positions = new Float32Array(height.length * 3);
  const colors = new Float32Array(height.length * 3);
  const color = new Color();
  for (let i = 0; i < height.length; i++) {
    positions.set(at(east[i], north[i], height[i]), i * 3);
    heightColor((height[i] - bounds.minH) / (bounds.maxH - bounds.minH || 1), color).toArray(colors, i * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.setIndex(new BufferAttribute(Uint32Array.from(triangles), 1));
  geometry.computeVertexNormals();

  const face = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    side: DoubleSide,
    flatShading: !surface.simulated, // shows the triangles between measured points for what they are
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const wire = new MeshBasicMaterial({ vertexColors: true, wireframe: true });
  const size = Math.min(0.9, Math.max(0.18, 28 / Math.sqrt(height.length)));
  return {
    geometry,
    mesh: new Mesh(geometry, face),
    wireframe: new Mesh(geometry, wire),
    points: new Points(geometry, new PointsMaterial({ size, vertexColors: true })),
  };
}

// Coordinate grid at the foot of the terrain, on round values
function buildGrid(surface) {
  const { bounds, at } = placer(surface);
  const step = niceStep(Math.max(bounds.maxE - bounds.minE, bounds.maxN - bounds.minN), 8);
  const line = [];
  for (const e of ticks(bounds.minE, bounds.maxE, (bounds.maxE - bounds.minE) / step)) {
    line.push(...at(e, bounds.minN, bounds.minH), ...at(e, bounds.maxN, bounds.minH));
  }
  for (const n of ticks(bounds.minN, bounds.maxN, (bounds.maxN - bounds.minN) / step)) {
    line.push(...at(bounds.minE, n, bounds.minH), ...at(bounds.maxE, n, bounds.minH));
  }
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(Float32Array.from(line), 3));
  const grid = new LineSegments(geometry, new LineBasicMaterial({ color: '#4d6c96' }));
  grid.position.y = -2.5;
  return grid;
}

function discard(object) {
  object.traverse((item) => {
    item.geometry?.dispose();
    item.material?.dispose();
  });
  object.removeFromParent();
}

// mode      'surface' | 'wireframe' | 'points'
// section   { axis, value, lines } drawn on the terrain; probe { distance, height } marks one place on it
export default function SurfaceCanvas({ surface, triangles, mode, exaggeration, spin, onSpinEnd, section, probe, label }) {
  const holderRef = useRef(null);
  const arrowRef = useRef(null);
  const [stage, setStage] = useState(null);
  const [failed, setFailed] = useState(false);
  const spinEnded = useEffectEvent(onSpinEnd);

  // Renderer, camera and controls live as long as the tab is open
  useEffect(() => {
    const holder = holderRef.current;
    if (!holder) return undefined; // a former attempt found no WebGL
    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.className = 'block w-full h-full';
    holder.append(renderer.domElement);

    const scene = new Scene();
    const terrain = new Group();
    const sun = new DirectionalLight('#ffffff', 2.4);
    sun.position.set(-40, 55, -30); // from the north-west, as relief is shaded on maps
    scene.add(new AmbientLight('#ffffff', 1.1), sun, terrain);

    const camera = new PerspectiveCamera(40, 1, 1, 600);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.maxPolarAngle = 1.5;
    controls.minDistance = 12;
    controls.maxDistance = 220;
    controls.autoRotateSpeed = 0.7;
    const goHome = () => {
      controls.target.set(0, 4, 0);
      camera.position.setFromSpherical(new Spherical(HOME.radius, HOME.phi, HOME.theta)).add(controls.target);
      controls.update();
    };

    // Frames are drawn on demand: after a change, or continuously while the model turns
    let pending = 0;
    let onScreen = true;
    const draw = () => {
      pending = 0;
      if (controls.autoRotate) controls.update();
      renderer.render(scene, camera);
      if (arrowRef.current) arrowRef.current.style.rotate = `${controls.getAzimuthalAngle()}rad`;
      if (controls.autoRotate && onScreen) redraw();
    };
    const redraw = () => {
      pending ||= requestAnimationFrame(draw);
    };
    controls.addEventListener('change', redraw);
    controls.addEventListener('start', () => spinEnded());
    renderer.domElement.addEventListener('webglcontextrestored', redraw);

    const resize = () => {
      const { clientWidth, clientHeight } = holder;
      if (!clientWidth || !clientHeight) return;
      camera.aspect = clientWidth / clientHeight;
      // Keeps the whole model in view on tall, narrow screens
      camera.fov = camera.aspect < 1.35 ? Math.min(80, 54 / camera.aspect) : 40;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight, false);
      redraw();
    };
    const resized = new ResizeObserver(resize);
    resized.observe(holder);
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) redraw();
    });
    seen.observe(holder);
    goHome();
    resize();

    const turn = (theta, phi, zoom = 1) => {
      const place = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      place.theta += theta;
      place.phi = Math.min(controls.maxPolarAngle, Math.max(0.05, place.phi + phi));
      place.radius = Math.min(controls.maxDistance, Math.max(controls.minDistance, place.radius * zoom));
      camera.position.setFromSpherical(place).add(controls.target);
      controls.update();
    };
    setStage({ terrain, controls, redraw, turn, goHome });

    return () => {
      cancelAnimationFrame(pending);
      resized.disconnect();
      seen.disconnect();
      controls.dispose();
      discard(scene);
      renderer.dispose();
      renderer.getContext().getExtension('WEBGL_lose_context')?.loseContext(); // browsers allow few contexts
      renderer.domElement.remove();
      setStage(null);
    };
  }, []);

  useEffect(() => {
    if (!stage) return undefined;
    const { mesh, wireframe, points } = buildTerrain(surface, triangles);
    const grid = buildGrid(surface);
    stage.terrain.add(mesh, wireframe, points, grid);
    stage.shapes = { surface: mesh, wireframe, points };
    return () => [mesh, wireframe, points, grid].forEach(discard);
  }, [stage, surface, triangles]);

  useEffect(() => {
    if (!stage) return;
    for (const [name, shape] of Object.entries(stage.shapes)) shape.visible = name === mode;
    stage.terrain.scale.y = exaggeration;
    stage.redraw();
  }, [stage, surface, triangles, mode, exaggeration]);

  useEffect(() => {
    if (!stage) return;
    stage.controls.autoRotate = spin;
    stage.redraw();
  }, [stage, spin]);

  useEffect(() => {
    if (!stage || !section) return undefined;
    const { bounds, at } = placer(surface);
    const place = ([distance, height]) =>
      section.axis === 'ew' ? at(bounds.minE + distance, section.value, height) : at(section.value, bounds.minN + distance, height);
    const line = section.lines.flatMap((points) => points.slice(1).flatMap((point, i) => [...place(points[i]), ...place(point)]));
    const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(Float32Array.from(line), 3));
    const drawn = new LineSegments(geometry, new LineBasicMaterial({ color: '#f5a623', depthTest: false }));
    drawn.renderOrder = 2;
    stage.terrain.add(drawn);
    stage.redraw();
    return () => discard(drawn);
  }, [stage, surface, section]);

  useEffect(() => {
    if (!stage || !probe) return undefined;
    const { bounds, at } = placer(surface);
    const [e, n] =
      section.axis === 'ew' ? [bounds.minE + probe.distance, section.value] : [section.value, bounds.minN + probe.distance];
    const ball = new Mesh(new SphereGeometry(0.8, 16, 12), new MeshBasicMaterial({ color: '#f5a623', depthTest: false }));
    ball.position.set(...at(e, n, probe.height));
    ball.scale.y = 1 / exaggeration; // stays round
    ball.renderOrder = 3;
    stage.terrain.add(ball);
    stage.redraw();
    return () => {
      discard(ball);
      stage.redraw();
    };
  }, [stage, surface, section, probe, exaggeration]);

  const move = (...change) => {
    onSpinEnd();
    stage?.turn(...change);
  };
  const KEYS = {
    ArrowLeft: [-0.15, 0],
    ArrowRight: [0.15, 0],
    ArrowUp: [0, -0.1],
    ArrowDown: [0, 0.1],
    '+': [0, 0, 0.85],
    '=': [0, 0, 0.85],
    '-': [0, 0, 1.18],
  };

  if (failed) {
    return (
      <div className="h-full grid place-items-center p-6 text-center">
        <p className="max-w-sm text-sm">
          Trình duyệt này chưa bật WebGL nên không vẽ được mô hình 3D. Thống kê cao độ và mặt cắt bên dưới vẫn dùng bình
          thường.
        </p>
      </div>
    );
  }
  return (
    <>
      <div
        ref={holderRef}
        role="application"
        tabIndex={0}
        aria-label={`${label}. Dùng phím mũi tên để xoay, phím cộng và trừ để thu phóng.`}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        onKeyDown={(event) => {
          if (!KEYS[event.key] || event.ctrlKey || event.metaKey) return;
          event.preventDefault();
          move(...KEYS[event.key]);
        }}
      />
      <div className="absolute top-3 left-3 grid justify-items-center gap-0.5 text-xs font-semibold text-ink pointer-events-none" aria-hidden="true">
        <svg ref={arrowRef} viewBox="0 0 24 24" className="w-9 h-9">
          <path d="M12 2 17 20 12 16.5 7 20Z" fill="#e8edf5" />
          <path d="M12 2 12 16.5 7 20Z" fill="#4d6c96" />
        </svg>
        Bắc
      </div>
      <div className="absolute top-3 right-3 flex flex-col gap-2">
        <IconButton variant="secondary" icon={Plus} label="Phóng to" onClick={() => move(0, 0, 0.8)} />
        <IconButton variant="secondary" icon={Minus} label="Thu nhỏ" onClick={() => move(0, 0, 1.25)} />
        <IconButton variant="secondary" icon={RotateCcw} label="Xoay sang trái" onClick={() => move(-0.35, 0)} />
        <IconButton variant="secondary" icon={RotateCw} label="Xoay sang phải" onClick={() => move(0.35, 0)} />
        <IconButton
          variant="secondary"
          icon={Undo}
          label="Về góc nhìn ban đầu"
          onClick={() => {
            onSpinEnd();
            stage?.goHome();
          }}
        />
      </div>
    </>
  );
}
