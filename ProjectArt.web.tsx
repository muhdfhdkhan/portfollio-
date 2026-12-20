import React, { useMemo } from 'react';
import type { ProjectArtProps } from './ProjectArt';

type Point = [number, number];

type ClusterSpec = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rings: number;
  rot: number;
  accentEvery: number;
  accentStart: number;
};

type Ring = { d: string; accent: boolean; fill: boolean };
type Label = { x: number; y: number; text: string };
type ArtModel = {
  viewBox: string;
  clusters: Ring[][];
  crosses: Point[];
  dots: Point[];
  labels: Label[];
};

function mulberry32(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Closed Catmull-Rom spline converted to cubic Beziers. */
function smoothClosedPath(points: Point[]): string {
  const count = points.length;
  const fmt = (value: number) => value.toFixed(1);
  let d = `M ${fmt(points[0][0])} ${fmt(points[0][1])}`;
  for (let i = 0; i < count; i += 1) {
    const p0 = points[(i - 1 + count) % count];
    const p1 = points[i];
    const p2 = points[(i + 1) % count];
    const p3 = points[(i + 2) % count];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${fmt(c1x)} ${fmt(c1y)}, ${fmt(c2x)} ${fmt(c2y)}, ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  return `${d} Z`;
}

/** Nested organic contour rings, like elevation lines on a topographic map. */
function buildCluster(spec: ClusterSpec, rng: () => number, steps: number): Ring[] {
  const harmonics = [
    { k: 2, a: 0.06 + rng() * 0.07, p: rng() * Math.PI * 2 },
    { k: 3, a: 0.05 + rng() * 0.07, p: rng() * Math.PI * 2 },
    { k: 4, a: 0.025 + rng() * 0.045, p: rng() * Math.PI * 2 },
    { k: 6, a: 0.012 + rng() * 0.028, p: rng() * Math.PI * 2 },
  ];
  const cos = Math.cos(spec.rot);
  const sin = Math.sin(spec.rot);
  const rings: Ring[] = [];

  for (let i = 0; i < spec.rings; i += 1) {
    const t = (i + 1) / spec.rings;
    const radius = 0.08 + 0.92 * Math.pow(t, 0.94);
    const ampScale = 0.22 + 0.78 * t;
    const points: Point[] = [];
    for (let s = 0; s < steps; s += 1) {
      const theta = (s / steps) * Math.PI * 2;
      let radial = 1;
      for (const h of harmonics) radial += h.a * ampScale * Math.sin(h.k * theta + h.p + i * 0.09);
      const x = Math.cos(theta) * spec.rx * radius * radial;
      const y = Math.sin(theta) * spec.ry * radius * radial;
      points.push([spec.cx + x * cos - y * sin, spec.cy + x * sin + y * cos]);
    }
    rings.push({
      d: smoothClosedPath(points),
      accent: i >= spec.accentStart && (i - spec.accentStart) % spec.accentEvery === 0,
      fill: i === 0,
    });
  }
  return rings;
}

function buildArt(seed: number, variant: 'cover' | 'case'): ArtModel {
  if (variant === 'cover') {
    const rng = mulberry32(seed * 7919 + 17);
    const jitter = (range: number) => (rng() - 0.5) * 2 * range;
    const clusters = [
      buildCluster({ cx: 262 + jitter(14), cy: 158 + jitter(12), rx: 172 + jitter(8), ry: 150 + jitter(8), rings: 12, rot: -0.28 + jitter(0.16), accentEvery: 4, accentStart: 1 }, rng, 24),
      buildCluster({ cx: 32 + jitter(10), cy: 302 + jitter(16), rx: 104 + jitter(10), ry: 92 + jitter(10), rings: 6, rot: 0.45 + jitter(0.2), accentEvery: 3, accentStart: 2 }, rng, 18),
    ];
    const seedRng = mulberry32(seed * 131 + 5);
    const crosses: Point[] = [
      [44 + Math.round(seedRng() * 16), 88 + Math.round(seedRng() * 14)],
      [338 + Math.round(seedRng() * 18), 308 + Math.round(seedRng() * 20)],
    ];
    const dots: Point[] = [
      [Math.round(170 + seedRng() * 60), Math.round(58 + seedRng() * 34)],
      [Math.round(304 + seedRng() * 34), Math.round(228 + seedRng() * 28)],
    ];
    return {
      viewBox: '0 0 400 500',
      clusters,
      crosses,
      dots,
      labels: [
        { x: 24, y: 120, text: '31.4187° N' },
        { x: 24, y: 132, text: '73.0791° E' },
      ],
    };
  }

  const rng = mulberry32(seed * 104729 + 71);
  const jitter = (range: number) => (rng() - 0.5) * 2 * range;
  const clusters = [
    buildCluster({ cx: 304 + jitter(18), cy: 238 + jitter(18), rx: 220 + jitter(12), ry: 196 + jitter(12), rings: 14, rot: -0.22 + jitter(0.2), accentEvery: 5, accentStart: 1 }, rng, 26),
    buildCluster({ cx: 92 + jitter(14), cy: 502 + jitter(14), rx: 154 + jitter(12), ry: 132 + jitter(12), rings: 8, rot: 0.5 + jitter(0.2), accentEvery: 4, accentStart: 2 }, rng, 20),
    buildCluster({ cx: 452 + jitter(10), cy: 566 + jitter(10), rx: 96 + jitter(8), ry: 84 + jitter(8), rings: 5, rot: -0.6 + jitter(0.25), accentEvery: 3, accentStart: 1 }, rng, 16),
  ];
  const seedRng = mulberry32(seed * 197 + 11);
  const crosses: Point[] = [
    [58 + Math.round(seedRng() * 22), 126 + Math.round(seedRng() * 20)],
    [436 + Math.round(seedRng() * 22), 414 + Math.round(seedRng() * 24)],
  ];
  const dots: Point[] = [
    [Math.round(196 + seedRng() * 70), Math.round(84 + seedRng() * 44)],
    [Math.round(330 + seedRng() * 44), Math.round(330 + seedRng() * 34)],
  ];
  return {
    viewBox: '0 0 520 620',
    clusters,
    crosses,
    dots,
    labels: [
      { x: 28, y: 590, text: '31.4187° N / 73.0791° E' },
    ],
  };
}

/**
 * Procedural contour-line artwork. Each project seed produces its own
 * topographic composition, so every cover and opened case has a distinct
 * visual without shipping heavy bitmap screenshots.
 */
export default function ProjectArt({ seed, variant, color }: ProjectArtProps) {
  const model = useMemo(() => buildArt(seed, variant), [seed, variant]);
  return (
    <svg
      className={`project-art project-art--${variant}`}
      viewBox={model.viewBox}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      style={color ? { color } : undefined}
    >
      <g className="project-art__clusters">
        {model.clusters.map((rings, clusterIndex) => (
          <g key={clusterIndex}>
            {rings.map((ring, ringIndex) => (
              <path
                key={ringIndex}
                d={ring.d}
                className={ring.fill ? 'project-art__fill' : ring.accent ? 'project-art__line project-art__line--accent' : 'project-art__line'}
                style={ring.fill ? undefined : { opacity: ring.accent ? 0.9 : 0.62 }}
              />
            ))}
          </g>
        ))}
      </g>
      <g className="project-art__marks">
        {model.crosses.map(([x, y], index) => (
          <g key={index} transform={`translate(${x} ${y})`}>
            <line x1="-7" y1="0" x2="7" y2="0" />
            <line x1="0" y1="-7" x2="0" y2="7" />
            <circle r="11" />
          </g>
        ))}
        {model.dots.map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r="3" className="project-art__fill" />
        ))}
        {model.labels.map((label, index) => (
          <text key={index} x={label.x} y={label.y} className="project-art__label">{label.text}</text>
        ))}
      </g>
    </svg>
  );
}
