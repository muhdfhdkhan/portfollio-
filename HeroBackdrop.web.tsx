import React, { useMemo } from 'react';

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
  steps: number;
  seed: number;
};

type Ring = { d: string; accent: boolean };
type Cluster = { cx: number; cy: number; rings: Ring[] };

const VIEWBOX = { width: 1440, height: 900 };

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

/** Nested organic contour rings, echoing the project cover artwork. */
function buildCluster(spec: ClusterSpec): Cluster {
  const rng = mulberry32(spec.seed);
  const harmonics = [
    { k: 2, a: 0.055 + rng() * 0.065, p: rng() * Math.PI * 2 },
    { k: 3, a: 0.045 + rng() * 0.06, p: rng() * Math.PI * 2 },
    { k: 4, a: 0.025 + rng() * 0.04, p: rng() * Math.PI * 2 },
    { k: 6, a: 0.012 + rng() * 0.026, p: rng() * Math.PI * 2 },
  ];
  const cos = Math.cos(spec.rot);
  const sin = Math.sin(spec.rot);
  const rings: Ring[] = [];

  for (let i = 0; i < spec.rings; i += 1) {
    const t = (i + 1) / spec.rings;
    const radius = 0.08 + 0.92 * Math.pow(t, 0.94);
    const ampScale = 0.22 + 0.78 * t;
    const points: Point[] = [];
    for (let s = 0; s < spec.steps; s += 1) {
      const theta = (s / spec.steps) * Math.PI * 2;
      let radial = 1;
      for (const h of harmonics) radial += h.a * ampScale * Math.sin(h.k * theta + h.p + i * 0.085);
      const x = Math.cos(theta) * spec.rx * radius * radial;
      const y = Math.sin(theta) * spec.ry * radius * radial;
      points.push([spec.cx + x * cos - y * sin, spec.cy + x * sin + y * cos]);
    }
    rings.push({
      d: smoothClosedPath(points),
      accent: i >= spec.accentStart && (i - spec.accentStart) % spec.accentEvery === 0,
    });
  }
  return { cx: spec.cx, cy: spec.cy, rings };
}

function buildHeroBackdrop() {
  const mainSpec: ClusterSpec = {
    cx: 930, cy: 420, rx: 500, ry: 390, rings: 18, rot: -0.22,
    accentEvery: 4, accentStart: 2, steps: 40, seed: 2026,
  };
  const lowerLeftSpec: ClusterSpec = {
    cx: 110, cy: 810, rx: 270, ry: 205, rings: 8, rot: 0.5,
    accentEvery: 3, accentStart: 1, steps: 24, seed: 311,
  };
  const upperLeftSpec: ClusterSpec = {
    cx: 60, cy: 30, rx: 190, ry: 130, rings: 5, rot: -0.5,
    accentEvery: 3, accentStart: 0, steps: 20, seed: 97,
  };
  return [buildCluster(mainSpec), buildCluster(lowerLeftSpec), buildCluster(upperLeftSpec)];
}

/**
 * Ambient contour-line field for the hero. It is purposefully unbounded:
 * paper-thin topographic lines, a glowing core and soft colour washes bleed
 * into the section background instead of living inside a card. Colours are
 * driven by CSS variables on #hero so dark and light themes stay legible.
 */
export default function HeroBackdrop() {
  const clusters = useMemo(buildHeroBackdrop, []);
  const [main] = clusters;

  return (
    <div id="hero-backdrop" className="hero-backdrop" aria-hidden="true">
      <div className="hero-backdrop__wash hero-backdrop__wash--a" />
      <div className="hero-backdrop__wash hero-backdrop__wash--b" />
      <div className="hero-backdrop__dots" />
      <svg
        className="hero-backdrop__lines"
        viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
      >
        {clusters.map((cluster, clusterIndex) => (
          <g key={clusterIndex} className="hero-backdrop__cluster">
            {cluster.rings.map((ring, ringIndex) => (
              <path
                key={ringIndex}
                d={ring.d}
                className={ring.accent ? 'hero-backdrop__line hero-backdrop__line--accent' : 'hero-backdrop__line'}
              />
            ))}
          </g>
        ))}
        <g className="hero-backdrop__core">
          <circle cx={main.cx} cy={main.cy} r={92} className="hero-backdrop__core-halo" />
          <circle cx={main.cx} cy={main.cy} r={64} className="hero-backdrop__core-disc" />
        </g>
        <g className="hero-backdrop__marks">
          <g transform="translate(1198 178)">
            <circle r="12" />
            <path d="M -7 0 H 7 M 0 -7 V 7" />
          </g>
          <g transform="translate(462 704)">
            <circle r="12" />
            <path d="M -7 0 H 7 M 0 -7 V 7" />
          </g>
          <circle cx="1048" cy="626" r="4" className="hero-backdrop__dot" />
          <circle cx="588" cy="172" r="4" className="hero-backdrop__dot" />
        </g>
      </svg>
    </div>
  );
}
