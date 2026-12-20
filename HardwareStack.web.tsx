import React, { useEffect, useRef, useState } from 'react';
import type * as ThreeTypes from 'three';
import HardwareStackFallback from './HardwareStack.native';
import type { HardwareStackProps } from './HardwareStack.types';

type ThreeModule = typeof import('three');

export default function HardwareStack({ reduceMotion, focus, theme }: HardwareStackProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeLayerRef = useRef(focus);
  activeLayerRef.current = focus;
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const lowPower = (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 2)
      || (nav.deviceMemory !== undefined && nav.deviceMemory <= 2)
      || nav.connection?.saveData === true;

    if (lowPower || !containerRef.current) {
      setFallback(true);
      return;
    }

    import('three').then((THREE) => {
      if (cancelled || !containerRef.current) return;
      try {
        cleanup = createHardwareScene(THREE, containerRef.current, reduceMotion, activeLayerRef, theme);
      } catch {
        setFallback(true);
      }
    }).catch(() => setFallback(true));

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reduceMotion, theme]);

  if (fallback) return <HardwareStackFallback reduceMotion focus={focus} theme={theme} />;
  return (
    <div
      ref={containerRef}
      className="hardware-stack-canvas"
      role="img"
      aria-label="Interactive exploded computer stack. Motherboard layers, CPU socket, processor and spinning cooling fan. Drag to rotate."
    />
  );
}

function createHardwareScene(THREE: ThreeModule, container: HTMLDivElement, reduced: boolean, activeLayerRef: { current: number }, theme: 'light' | 'dark') {
  const palette = theme === 'dark'
    ? { pcb: 0xd2471f, pcbAlt: 0xe25a24, edge: 0xff8a5c, rim: 0xffb08f, led: 0xff8a5c, copper: 0xe08040 }
    : { pcb: 0xc2431c, pcbAlt: 0xd4501f, edge: 0xd94722, rim: 0xffc6aa, led: 0xd94722, copper: 0xc26231 };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xfff4ec, 0x3a1a12, 0.85));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(5, 9, 6);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xffcbb2, 0.55);
  fillLight.position.set(-6, 3, -4);
  scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(palette.rim, 0.75);
  rimLight.position.set(0, -4, 6);
  scene.add(rimLight);

  const materials = {
    pcb: new THREE.MeshStandardMaterial({ color: palette.pcb, roughness: 0.55, metalness: 0.15 }),
    pcbAlt: new THREE.MeshStandardMaterial({ color: palette.pcbAlt, roughness: 0.55, metalness: 0.15 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd4af55, roughness: 0.35, metalness: 0.7 }),
    silver: new THREE.MeshStandardMaterial({ color: 0xd9dee5, roughness: 0.3, metalness: 0.75 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x9aa4b0, roughness: 0.35, metalness: 0.8 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x15191e, roughness: 0.5, metalness: 0.3 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0c0e11, roughness: 0.6, metalness: 0.2 }),
    gray: new THREE.MeshStandardMaterial({ color: 0x8b95a1, roughness: 0.45, metalness: 0.55 }),
    blade: new THREE.MeshStandardMaterial({ color: 0x6f7885, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide }),
    copper: new THREE.MeshStandardMaterial({ color: palette.copper, roughness: 0.3, metalness: 0.85 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x2b3138, roughness: 0.45, metalness: 0.6 }),
    capacitor: new THREE.MeshStandardMaterial({ color: 0xe6ebf1, roughness: 0.35, metalness: 0.5 }),
    capacitorCool: new THREE.MeshStandardMaterial({ color: 0xa7bbd0, roughness: 0.35, metalness: 0.5 }),
    led: new THREE.MeshBasicMaterial({ color: palette.led }),
  };

  const width = 4.6;
  const depth = 3.4;
  const boardThickness = 0.14;
  const random = seededRandom(11);
  const root = new THREE.Group();
  scene.add(root);
  const layers: ThreeTypes.Group[] = [];
  const layerY = [-1.4, -0.47, 0.46, 1.5];
  let fanSpin: ThreeTypes.Group | null = null;
  let driveSpin: ThreeTypes.Group | null = null;

  const box = (w: number, h: number, d: number, material: ThreeTypes.Material, x: number, y: number, z: number, parent: ThreeTypes.Object3D) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const cylinder = (r: number, h: number, material: ThreeTypes.Material, x: number, y: number, z: number, parent: ThreeTypes.Object3D, segments = 24) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, segments), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const makeLayer = (material: ThreeTypes.Material) => {
    const group = new THREE.Group();
    const board = box(width, boardThickness, depth, material, 0, 0, 0, group);
    const edgeMaterial = new THREE.LineBasicMaterial({ color: palette.edge, transparent: true, opacity: 0.42 });
    group.add(new THREE.LineSegments(new THREE.EdgesGeometry(board.geometry), edgeMaterial));
    group.userData.edgeMaterial = edgeMaterial;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
      const hole = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 8, 20), materials.gold);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(x * (width / 2 - 0.2), boardThickness / 2 + 0.005, z * (depth / 2 - 0.2));
      group.add(hole);
    });
    return { group, top: boardThickness / 2 };
  };
  const capacitor = (parent: ThreeTypes.Object3D, x: number, z: number, top: number) => {
    const radius = 0.07 + random() * 0.04;
    const height = 0.12 + random() * 0.1;
    cylinder(radius, height, random() < 0.5 ? materials.capacitor : materials.capacitorCool, x, top + height / 2, z, parent, 18);
    cylinder(radius * 0.8, 0.01, materials.dark, x, top + height + 0.003, z, parent, 18);
  };
  const chip = (parent: ThreeTypes.Object3D, x: number, z: number, top: number) => {
    const w = 0.15 + random() * 0.22;
    const d = 0.12 + random() * 0.2;
    const h = 0.05 + random() * 0.05;
    box(w, h, d, materials.dark, x, top + h / 2, z, parent);
    box(w * 0.9, 0.004, 0.02, materials.steel, x, top + h + 0.003, z - d * 0.2, parent);
  };
  const traces = (parent: ThreeTypes.Object3D, count: number, exclusions: { x: number; z: number; w: number; d: number }[], top: number) => {
    for (let i = 0; i < count; i++) {
      const horizontal = random() < 0.5;
      const length = 0.3 + random() * 0.9;
      const x = (random() - 0.5) * (width - 0.8);
      const z = (random() - 0.5) * (depth - 0.8);
      if (exclusions.some((e) => Math.abs(x - e.x) < e.w / 2 + length / 2 && Math.abs(z - e.z) < e.d / 2 + length / 2)) continue;
      box(horizontal ? length : 0.018, 0.006, horizontal ? 0.018 : length, materials.gold, x, top + 0.004, z, parent);
    }
  };
  const scatter = (parent: ThreeTypes.Object3D, count: number, exclusions: { x: number; z: number; w: number; d: number }[], top: number) => {
    let placed = 0;
    let tries = 0;
    while (placed < count && tries < 800) {
      tries++;
      const x = (random() - 0.5) * (width - 0.7);
      const z = (random() - 0.5) * (depth - 0.7);
      if (exclusions.some((e) => Math.abs(x - e.x) < e.w / 2 + 0.16 && Math.abs(z - e.z) < e.d / 2 + 0.16)) continue;
      if (random() < 0.5) capacitor(parent, x, z, top);
      else chip(parent, x, z, top);
      placed++;
    }
  };
  const pinRow = (parent: ThreeTypes.Object3D, cx: number, cz: number, size: number, top: number, count: number) => {
    const step = size / count;
    for (let i = 0; i < count; i++) {
      const offset = -size / 2 + step * (i + 0.5);
      box(0.035, 0.03, 0.07, materials.gold, cx + offset, top + 0.015, cz - size / 2 - 0.035, parent);
      box(0.035, 0.03, 0.07, materials.gold, cx + offset, top + 0.015, cz + size / 2 + 0.035, parent);
      box(0.07, 0.03, 0.035, materials.gold, cx - size / 2 - 0.035, top + 0.015, cz + offset, parent);
      box(0.07, 0.03, 0.035, materials.gold, cx + size / 2 + 0.035, top + 0.015, cz + offset, parent);
    }
  };

  // Bottom board: I/O, RAM slots and blue cooling fins.
  {
    const { group: layer, top } = makeLayer(materials.pcbAlt);
    const excluded: { x: number; z: number; w: number; d: number }[] = [];
    const front = depth / 2 - 0.3;
    box(0.5, 0.42, 0.55, materials.silver, -2.0, top + 0.21, front, layer);
    [[-0.12, 0.1, 0x2b6fe0], [0.12, 0.1, 0x31c46b], [-0.12, -0.1, 0xf0a020], [0.12, -0.1, 0xe08a2a]].forEach(([x, y, color]) => {
      const portMaterial = new THREE.MeshStandardMaterial({ color, roughness: 0.4 });
      const port = cylinder(0.06, 0.04, portMaterial, -2.0 + x, top + 0.21 + y, front + 0.28, layer, 16);
      port.rotation.x = Math.PI / 2;
    });
    excluded.push({ x: -2, z: front, w: 0.6, d: 0.7 });
    const portTongues = [0x2b6fe0, 0xf4f4f4, 0x2b6fe0, 0xf0c020];
    for (let i = 0; i < 4; i++) {
      const x = -1.35 + i * 0.5;
      box(0.45, 0.46, 0.6, materials.silver, x, top + 0.23, front - 0.02, layer);
      for (let row = 0; row < 2; row++) {
        box(0.32, 0.12, 0.02, materials.black, x, top + 0.13 + row * 0.22, front + 0.285, layer);
        const tongueMaterial = new THREE.MeshStandardMaterial({ color: portTongues[(i + row) % portTongues.length], roughness: 0.5 });
        box(0.26, 0.04, 0.012, tongueMaterial, x, top + 0.13 + row * 0.22, front + 0.295, layer);
      }
      excluded.push({ x, z: front, w: 0.5, d: 0.7 });
    }
    box(0.35, 0.4, 0.5, materials.steel, 0.7, top + 0.2, front, layer);
    const coax = cylinder(0.07, 0.1, materials.gold, 0.7, top + 0.2, front + 0.28, layer, 16);
    coax.rotation.x = Math.PI / 2;
    excluded.push({ x: 0.7, z: front, w: 0.45, d: 0.6 });
    for (let i = 0; i < 9; i++) box(0.09, 0.4, 0.9, materials.blue, -1.7 + i * 0.13, top + 0.2, -0.45, layer);
    excluded.push({ x: -1.15, z: -0.45, w: 1.3, d: 1.0 });
    box(1.6, 0.22, 0.45, materials.black, -0.3, top + 0.11, 0.35, layer);
    excluded.push({ x: -0.3, z: 0.35, w: 1.7, d: 0.55 });
    for (let i = 0; i < 3; i++) {
      const z = -1.05 + i * 0.4;
      box(2.4, 0.2, 0.2, materials.dark, 1.0, top + 0.1, z, layer);
      box(2.3, 0.025, 0.07, materials.silver, 1.0, top + 0.21, z, layer);
      box(0.06, 0.12, 0.26, materials.gray, 2.22, top + 0.1, z, layer);
    }
    excluded.push({ x: 1, z: -0.45, w: 2.6, d: 1.4 });
    // Compact hard drive module with a visible rotating platter.
    const driveX = 1.45;
    const driveZ = 0.38;
    box(1.15, 0.13, 0.96, materials.dark, driveX, top + 0.065, driveZ, layer);
    driveSpin = new THREE.Group();
    driveSpin.position.set(driveX, top + 0.14, driveZ);
    layer.add(driveSpin);
    cylinder(0.31, 0.025, materials.silver, 0, 0, 0, driveSpin, 48);
    const platterRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 40), materials.steel);
    platterRing.rotation.x = Math.PI / 2;
    platterRing.position.y = 0.015;
    driveSpin.add(platterRing);
    cylinder(0.075, 0.032, materials.gold, 0, 0.018, 0, driveSpin, 24);
    box(0.34, 0.025, 0.035, materials.steel, 0.18, 0.04, 0.12, driveSpin);
    excluded.push({ x: driveX, z: driveZ, w: 1.3, d: 1.1 });
    box(width * 0.96, 0.025, 0.025, materials.led, 0, boardThickness / 2 + 0.005, depth / 2 + 0.005, layer);
    box(0.025, 0.025, depth * 0.96, materials.led, -width / 2 - 0.005, boardThickness / 2 + 0.005, 0, layer);
    traces(layer, 40, excluded, top);
    scatter(layer, 22, excluded, top);
    layer.position.y = layerY[0];
    root.add(layer);
    layers.push(layer);
  }

  // CPU socket layer.
  {
    const { group: layer, top } = makeLayer(materials.pcb);
    const excluded = [{ x: 0.2, z: 0, w: 1.9, d: 1.9 }];
    const socketShape = new THREE.Shape();
    socketShape.moveTo(-0.9, -0.9); socketShape.lineTo(0.9, -0.9); socketShape.lineTo(0.9, 0.9); socketShape.lineTo(-0.9, 0.9); socketShape.lineTo(-0.9, -0.9);
    const socketHole = new THREE.Path();
    socketHole.moveTo(-0.62, -0.62); socketHole.lineTo(-0.62, 0.62); socketHole.lineTo(0.62, 0.62); socketHole.lineTo(0.62, -0.62); socketHole.lineTo(-0.62, -0.62);
    socketShape.holes.push(socketHole);
    const socket = new THREE.Mesh(new THREE.ExtrudeGeometry(socketShape, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2 }), materials.silver);
    socket.rotation.x = -Math.PI / 2;
    socket.position.set(0.2, top, 0);
    layer.add(socket);
    box(1.24, 0.03, 1.24, materials.dark, 0.2, top + 0.02, 0, layer);
    const lever = cylinder(0.03, 1.5, materials.steel, 1.25, top + 0.12, 0, layer, 10);
    lever.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) box(0.22, 0.16, 0.22, materials.black, -1.9, top + 0.08, -1.0 + i * 0.28, layer);
    excluded.push({ x: -1.9, z: -0.7, w: 0.3, d: 0.9 }, { x: 1.25, z: 0, w: 0.3, d: 1.6 });
    traces(layer, 45, excluded, top);
    scatter(layer, 26, excluded, top);
    layer.position.y = layerY[1];
    root.add(layer);
    layers.push(layer);
  }

  // Processor package and pin rows.
  {
    const { group: layer, top } = makeLayer(materials.pcbAlt);
    const excluded = [{ x: -0.2, z: 0.1, w: 1.9, d: 1.9 }, { x: 1.55, z: -0.7, w: 0.9, d: 0.7 }];
    box(1.5, 0.08, 1.5, materials.pcb, -0.2, top + 0.04, 0.1, layer);
    box(1.4, 0.16, 1.4, materials.black, -0.2, top + 0.16, 0.1, layer);
    box(1.0, 0.012, 1.0, materials.dark, -0.2, top + 0.248, 0.1, layer);
    pinRow(layer, -0.2, 0.1, 1.5, top, 20);
    box(0.8, 0.1, 0.55, materials.dark, 1.55, top + 0.05, -0.7, layer);
    box(0.7, 0.01, 0.45, materials.steel, 1.55, top + 0.105, -0.7, layer);
    for (let i = 0; i < 12; i++) box(0.04, 0.12, 0.04, materials.gold, 0.6 + i * 0.1, top + 0.06, -1.45, layer);
    excluded.push({ x: 1.2, z: -1.45, w: 1.4, d: 0.2 });
    for (let i = 0; i < 4; i++) box(0.2, 0.16, 0.28, materials.black, -1.9, top + 0.08, 0.7 + i * 0.3, layer);
    excluded.push({ x: -1.9, z: 1.05, w: 0.3, d: 1.3 });
    traces(layer, 45, excluded, top);
    scatter(layer, 26, excluded, top);
    layer.position.y = layerY[2];
    root.add(layer);
    layers.push(layer);
  }

  // Top cooler with copper heat pipes and the nine-blade fan.
  {
    const { group: layer, top } = makeLayer(materials.pcb);
    const excluded = [{ x: 0.1, z: 0, w: 2.4, d: 2.4 }];
    for (let i = 0; i < 4; i++) box(0.42, 0.34, 0.55, materials.gray, -1.85 + i * 0.2, top + 0.17 + i * 0.12, -1.1 + i * 0.18, layer);
    box(0.4, 0.5, 0.7, materials.steel, -2.05, top + 0.25, 0.4, layer);
    excluded.push({ x: -1.7, z: -0.8, w: 1, d: 1 }, { x: -2.05, z: 0.4, w: 0.5, d: 0.8 });
    for (let i = 0; i < 4; i++) box(0.16, 0.2, 0.2, materials.black, 1.85, top + 0.1, -1.0 + i * 0.26, layer);
    excluded.push({ x: 1.85, z: -0.6, w: 0.3, d: 1.1 });

    const heatsink = new THREE.Group();
    heatsink.position.set(0.1, top, 0);
    layer.add(heatsink);
    box(2.1, 0.08, 2.1, materials.steel, 0, 0.04, 0, heatsink);
    for (let i = 0; i < 16; i++) box(0.045, 0.42, 2.05, materials.silver, -0.98 + i * 0.13, 0.29, 0, heatsink);
    const heatPipeOne = cylinder(0.045, 2.4, materials.copper, 0, 0.24, 0.3, heatsink, 14);
    heatPipeOne.rotation.z = Math.PI / 2;
    const heatPipeTwo = cylinder(0.045, 2.4, materials.copper, 0, 0.36, -0.3, heatsink, 14);
    heatPipeTwo.rotation.z = Math.PI / 2;

    const fanShape = new THREE.Shape();
    fanShape.moveTo(-1.1, -1.1); fanShape.lineTo(1.1, -1.1); fanShape.lineTo(1.1, 1.1); fanShape.lineTo(-1.1, 1.1); fanShape.lineTo(-1.1, -1.1);
    const fanHole = new THREE.Path();
    fanHole.absarc(0, 0, 0.98, 0, Math.PI * 2, true);
    fanShape.holes.push(fanHole);
    const fanFrame = new THREE.Mesh(new THREE.ExtrudeGeometry(fanShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 48 }), materials.silver);
    fanFrame.rotation.x = -Math.PI / 2;
    fanFrame.position.set(0, 0.5, 0);
    heatsink.add(fanFrame);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
      cylinder(0.07, 0.05, materials.steel, x * 0.98, 0.66, z * 0.98, heatsink, 6);
      cylinder(0.03, 0.015, materials.dark, x * 0.98, 0.69, z * 0.98, heatsink, 6);
    });

    const fanRoot = new THREE.Group();
    fanRoot.rotation.x = -Math.PI / 2;
    fanRoot.position.set(0, 0.54, 0);
    heatsink.add(fanRoot);
    fanSpin = new THREE.Group();
    fanRoot.add(fanSpin);
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0.14, -0.08);
    bladeShape.bezierCurveTo(0.45, -0.32, 0.85, -0.25, 0.93, 0.1);
    bladeShape.bezierCurveTo(0.75, 0.42, 0.38, 0.38, 0.14, 0.14);
    bladeShape.lineTo(0.14, -0.08);
    const bladeGeometry = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.02, bevelEnabled: false, curveSegments: 16 });
    for (let i = 0; i < 9; i++) {
      const wrap = new THREE.Group();
      wrap.rotation.z = (i / 9) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeometry, materials.blade);
      blade.rotation.x = 0.45;
      wrap.add(blade);
      fanSpin.add(wrap);
    }
    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 40), materials.silver);
    fanHub.rotation.x = Math.PI / 2;
    fanHub.position.z = 0.03;
    fanSpin.add(fanHub);
    const fanCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 40), materials.steel);
    fanCap.rotation.x = Math.PI / 2;
    fanCap.position.z = 0.09;
    fanSpin.add(fanCap);

    traces(layer, 45, excluded, top);
    scatter(layer, 20, excluded, top);
    layer.position.y = layerY[3];
    root.add(layer);
    layers.push(layer);
  }

  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
    const connector = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 3, 6),
      new THREE.MeshBasicMaterial({ color: palette.edge, transparent: true, opacity: 0.2 }),
    );
    connector.position.set(x * (width / 2 - 0.2), 0.05, z * (depth / 2 - 0.2));
    root.add(connector);
  });

  // Re-pivot the exploded stack around its own center so auto-rotation and
  // drag tilt stay centered, then fit the camera to the projected silhouette so
  // the stack fills its stage instead of floating small inside a fixed frame.
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const stackRadius = Math.hypot(size.x / 2, size.z / 2);
  const stackHalfHeight = size.y / 2 + 0.22; // includes the focused-layer lift
  const pivot = new THREE.Group();
  pivot.position.copy(center).negate();
  root.children.slice().forEach((child) => {
    root.remove(child);
    pivot.add(child);
  });
  root.add(pivot);
  root.position.copy(center);

  const viewDirection = new THREE.Vector3(0, 0.46, 0.9).normalize();
  const elevationSin = Math.abs(viewDirection.y);
  const elevationCos = Math.sqrt(Math.max(0, 1 - viewDirection.y * viewDirection.y));
  const projectedHalfHeight = stackRadius * elevationSin + stackHalfHeight * elevationCos;
  const fitMargin = 1.06;

  const resize = () => {
    const rect = container.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const halfVertical = THREE.MathUtils.degToRad(camera.fov) / 2;
    const tanVertical = Math.tan(halfVertical);
    const tanHorizontal = tanVertical * camera.aspect;
    const distance = Math.max(stackRadius / tanHorizontal, projectedHalfHeight / tanVertical) * fitMargin;
    camera.position.copy(center).addScaledVector(viewDirection, distance);
    camera.near = Math.max(0.1, distance - stackRadius * 2.4);
    camera.far = distance + stackRadius * 3;
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : undefined;
  resizeObserver?.observe(container);
  window.addEventListener('resize', resize);
  resize();

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let tilt = 0;
  const canvas = renderer.domElement;
  const pointerDown = (event: PointerEvent) => {
    if (reduced) return;
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  };
  const pointerMove = (event: PointerEvent) => {
    if (!dragging || reduced) return;
    root.rotation.y += (event.clientX - lastX) * 0.01;
    tilt = Math.max(-0.5, Math.min(0.5, tilt + (event.clientY - lastY) * 0.004));
    lastX = event.clientX;
    lastY = event.clientY;
  };
  const pointerUp = () => { dragging = false; };
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerUp);

  const clock = new THREE.Clock();
  let visible = true;
  let raf = 0;
  const render = () => {
    if (document.hidden || !visible) {
      raf = 0;
      return;
    }
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    if (!reduced) {
      if (!dragging) root.rotation.y += 0.45 * delta;
      root.rotation.x += (tilt - root.rotation.x) * 0.1;
      if (!dragging) tilt *= 0.97;
      if (fanSpin) fanSpin.rotation.z -= 9 * delta;
      const activeLayer = Math.max(0, Math.min(layers.length - 1, activeLayerRef.current));
      layers.forEach((layer, index) => {
        const targetLift = index === activeLayer ? 0.18 : 0;
        const currentLift = Number(layer.userData.focusLift ?? 0);
        const nextLift = currentLift + (targetLift - currentLift) * 0.08;
        layer.userData.focusLift = nextLift;
        layer.position.y = layerY[index] + Math.sin(elapsed * 1.3 + index * 1.1) * 0.04 + nextLift;
        const edgeMaterial = layer.userData.edgeMaterial as ThreeTypes.LineBasicMaterial | undefined;
        if (edgeMaterial) edgeMaterial.opacity = index === activeLayer ? 0.94 : 0.28;
      });
      if (driveSpin) driveSpin.rotation.y += 2.2 * delta;
    }
    renderer.render(scene, camera);
    raf = window.requestAnimationFrame(render);
  };
  const start = () => { if (!reduced && !raf && visible && !document.hidden) raf = window.requestAnimationFrame(render); };
  const stop = () => { if (raf) window.cancelAnimationFrame(raf); raf = 0; };
  const visibilityChange = () => document.hidden ? stop() : start();
  document.addEventListener('visibilitychange', visibilityChange);
  const intersectionObserver = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible) start(); else stop();
  }) : undefined;
  intersectionObserver?.observe(container);
  if (reduced) renderer.render(scene, camera);
  else start();

  return () => {
    stop();
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', visibilityChange);
    canvas.removeEventListener('pointerdown', pointerDown);
    canvas.removeEventListener('pointermove', pointerMove);
    canvas.removeEventListener('pointerup', pointerUp);
    canvas.removeEventListener('pointercancel', pointerUp);
    root.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
        object.geometry.dispose();
        const material = object.material;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material.dispose();
      }
    });
    Object.values(materials).forEach((material) => material.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value |= 0;
    value = value + 0x6d2b79f5 | 0;
    let t = Math.imul(value ^ value >>> 15, 1 | value);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
