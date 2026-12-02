import * as THREE from 'three';
import { regionUv, type Region } from './atlas';

/**
 * Geometry builders for a model made in code (the skiff): lofted bodies,
 * flat plates and boxes, each painted from a region of one atlas. Every
 * builder returns non-indexed geometry with position, normal and uv, ready to
 * merge into one mesh.
 */

/** A cross-section of a lofted body: half-width `w`, bottom `yb` and top `yt` at `x`; `a` overrides where it sits across its region. */
export interface Section {
  x: number;
  w: number;
  yb: number;
  yt: number;
  a?: number;
}

function sgnPow(v: number, p: number): number {
  return Math.sign(v) * Math.pow(Math.abs(v), p);
}

/** Key sections smoothed into `steps` sections per span (Catmull-Rom through every field). */
export function smoothSections(keys: readonly Section[], steps: number): Section[] {
  const out: Section[] = [];
  const at = (i: number) => keys[Math.max(0, Math.min(keys.length - 1, i))];
  const cr = (p0: number, p1: number, p2: number, p3: number, t: number) =>
    0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  for (let i = 0; i < keys.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push({ x: cr(p0.x, p1.x, p2.x, p3.x, t), w: cr(p0.w, p1.w, p2.w, p3.w, t), yb: cr(p0.yb, p1.yb, p2.yb, p3.yb, t), yt: cr(p0.yt, p1.yt, p2.yt, p3.yt, t) });
    }
  }
  out.push({ ...keys[keys.length - 1] });
  return out;
}

/** A point of a section's outline: a superellipse (exponent n: 2 round, higher boxier), `b` round it from the keel. */
export function sectionPoint(s: Section, n: number, b: number): { y: number; z: number } {
  const th = -Math.PI / 2 + b * Math.PI * 2;
  const ym = (s.yb + s.yt) / 2;
  const h = (s.yt - s.yb) / 2;
  return { z: s.w * sgnPow(Math.cos(th), 2 / n), y: ym + h * sgnPow(Math.sin(th), 2 / n) };
}

/** How far out (z) a lofted body's surface is at `x`, `y` (0 above or below it). */
export function surfaceZ(sections: readonly Section[], n: number, x: number, y: number): number {
  let i = 0;
  while (i < sections.length - 2 && sections[i + 1].x < x) i++;
  const [p, q] = [sections[i], sections[i + 1]];
  const t = Math.max(0, Math.min(1, (x - p.x) / (q.x - p.x)));
  const w = p.w + (q.w - p.w) * t;
  const yb = p.yb + (q.yb - p.yb) * t;
  const yt = p.yt + (q.yt - p.yt) * t;
  const s = Math.abs((y - (yb + yt) / 2) / ((yt - yb) / 2));
  if (s >= 1) return 0;
  return w * Math.pow(Math.sqrt(1 - Math.pow(s, n)), 2 / n);
}

export interface LoftOptions {
  /** Points round each section. */
  around: number;
  /** The superellipse's exponent. */
  n: number;
  /** Where the side's paint comes from: across = along the body, down = round it from the keel (0), up the +z side (0.25), over the top (0.5), down the -z side. */
  region: Region;
  /** Flat faces closing the first and last sections, painted flat on (z across, top to bottom down). */
  startCap?: Region;
  endCap?: Region;
  /** Each span shaded on its own (a hard edge at every section: an engine's lip and rim). Smooth by default. */
  hard?: boolean;
}

/** A body lofted along x through `sections`. */
export function loft(sections: readonly Section[], o: LoftOptions): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const x0 = sections[0].x;
  const x1 = sections[sections.length - 1].x;
  const across = (s: Section) => s.a ?? (s.x - x0) / (x1 - x0);
  const band = (list: readonly Section[]) => {
    const R = o.around + 1;
    const pos = new Float32Array(list.length * R * 3);
    const uv = new Float32Array(list.length * R * 2);
    for (let i = 0; i < list.length; i++) {
      for (let j = 0; j < R; j++) {
        const b = j / o.around;
        const p = sectionPoint(list[i], o.n, b);
        const k = i * R + j;
        pos.set([list[i].x, p.y, p.z], k * 3);
        uv.set(regionUv(o.region, across(list[i]), b), k * 2);
      }
    }
    // Outward winding: along +x, then round (keel, +z, top), so (i,j) (i+1,j) (i,j+1) faces out.
    const index: number[] = [];
    for (let i = 0; i < list.length - 1; i++)
      for (let j = 0; j < o.around; j++) {
        const v00 = i * R + j;
        const v01 = v00 + 1;
        const v10 = v00 + R;
        const v11 = v10 + 1;
        index.push(v00, v10, v01, v01, v10, v11);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    parts.push(g.toNonIndexed());
    g.dispose();
  };
  if (o.hard) for (let i = 0; i < sections.length - 1; i++) band([sections[i], sections[i + 1]]);
  else band(sections);
  if (o.startCap) parts.push(cap(sections[0], o.n, o.around, o.startCap, -1));
  if (o.endCap) parts.push(cap(sections[sections.length - 1], o.n, o.around, o.endCap, 1));
  return merge(parts);
}

/** A flat face closing a section, facing `dir` along x. */
function cap(s: Section, n: number, around: number, region: Region, dir: 1 | -1): THREE.BufferGeometry {
  const b = new Builder();
  const ym = (s.yb + s.yt) / 2;
  // Painted as seen from outside: from behind (+x) the -z side is on the right, from in front the +z side.
  const uvAt = (y: number, z: number) => regionUv(region, 0.5 + (dir > 0 ? -z : z) / (2 * Math.max(s.w, 1e-6)), (s.yt - y) / Math.max(s.yt - s.yb, 1e-6));
  const nrm: Vec = [dir, 0, 0];
  for (let j = 0; j < around; j++) {
    const p = sectionPoint(s, n, j / around);
    const q = sectionPoint(s, n, (j + 1) / around);
    b.tri([s.x, ym, 0], [s.x, p.y, p.z], [s.x, q.y, q.z], nrm, uvAt(ym, 0), uvAt(p.y, p.z), uvAt(q.y, q.z));
  }
  return b.geometry();
}

type Vec = [number, number, number];

/** Collects flat-shaded triangles, each wound to face `normal`. */
export class Builder {
  private readonly pos: number[] = [];
  private readonly nrm: number[] = [];
  private readonly uv: number[] = [];

  tri(a: Vec, b: Vec, c: Vec, normal: Vec, ua: [number, number], ub: [number, number], uc: [number, number]): void {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const cx = e1[1] * e2[2] - e1[2] * e2[1];
    const cy = e1[2] * e2[0] - e1[0] * e2[2];
    const cz = e1[0] * e2[1] - e1[1] * e2[0];
    if (cx * normal[0] + cy * normal[1] + cz * normal[2] < 0) {
      this.pos.push(...a, ...c, ...b);
      this.uv.push(...ua, ...uc, ...ub);
    } else {
      this.pos.push(...a, ...b, ...c);
      this.uv.push(...ua, ...ub, ...uc);
    }
    for (let i = 0; i < 3; i++) this.nrm.push(...normal);
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    return g;
  }
}

/**
 * A flat plate (a wing): a convex outline in (x, z), `t` thick, centred on y = 0. Painted from above over the
 * outline's bounds (across = x, down = z); the bottom shares the top's paint and each edge takes the colour at its ends.
 */
export function slab(outline: ReadonlyArray<readonly [number, number]>, t: number, region: Region): THREE.BufferGeometry {
  const xs = outline.map((p) => p[0]);
  const zs = outline.map((p) => p[1]);
  const [xMin, xMax, zMin, zMax] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const uvAt = (p: readonly [number, number]) => regionUv(region, (p[0] - xMin) / (xMax - xMin), (p[1] - zMin) / (zMax - zMin));
  const cx = xs.reduce((s, v) => s + v, 0) / xs.length;
  const cz = zs.reduce((s, v) => s + v, 0) / zs.length;
  const b = new Builder();
  const h = t / 2;
  for (const [y, ny] of [[h, 1], [-h, -1]] as const) {
    for (let k = 1; k < outline.length - 1; k++) {
      const [p, q, r] = [outline[0], outline[k], outline[k + 1]];
      b.tri([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], [0, ny, 0], uvAt(p), uvAt(q), uvAt(r));
    }
  }
  for (let k = 0; k < outline.length; k++) {
    const p = outline[k];
    const q = outline[(k + 1) % outline.length];
    let nx = q[1] - p[1];
    let nz = -(q[0] - p[0]);
    const mx = (p[0] + q[0]) / 2 - cx;
    const mz = (p[1] + q[1]) / 2 - cz;
    if (nx * mx + nz * mz < 0) [nx, nz] = [-nx, -nz];
    const len = Math.hypot(nx, nz) || 1;
    const nrm: Vec = [nx / len, 0, nz / len];
    b.tri([p[0], h, p[1]], [q[0], h, q[1]], [q[0], -h, q[1]], nrm, uvAt(p), uvAt(q), uvAt(q));
    b.tri([p[0], h, p[1]], [q[0], -h, q[1]], [p[0], -h, p[1]], nrm, uvAt(p), uvAt(q), uvAt(p));
  }
  return b.geometry();
}

/** Squeezes a stock geometry's 0..1 UVs into an atlas region. */
export function fitUv(g: THREE.BufferGeometry, region: Region): THREE.BufferGeometry {
  const uv = g.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const [u, v] = regionUv(region, uv.getX(i), 1 - uv.getY(i));
    uv.setXY(i, u, v);
  }
  return g;
}

const UP = new THREE.Vector3(0, 1, 0);

/** A box centred at `at`, turned by `yaw` (round y) then `roll` (round x), painted whole from `region` on every face. */
export function box(at: Vec, size: Vec, region: Region, yaw = 0, roll = 0): THREE.BufferGeometry {
  const g = fitUv(new THREE.BoxGeometry(size[0], size[1], size[2]), region);
  g.rotateX(roll);
  g.rotateY(yaw);
  g.translate(at[0], at[1], at[2]);
  return toFlat(g);
}

/** A beam from `a` to `b`, `t` thick (and `depth` across z, if not square): a leg's strut or its cover. */
export function beam(a: Vec, b: Vec, t: number, region: Region, depth = t): THREE.BufferGeometry {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const g = fitUv(new THREE.BoxGeometry(t, dir.length(), depth), region);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return toFlat(g);
}

/** A landing pad: a squat square frustum, `w` (x) by `d` (z), `h` tall, its foot at `at`. */
export function pad(at: Vec, w: number, d: number, h: number, region: Region): THREE.BufferGeometry {
  const g = fitUv(new THREE.CylinderGeometry(Math.SQRT1_2 * 0.72, Math.SQRT1_2, h, 4, 1), region);
  g.rotateY(Math.PI / 4);
  g.scale(w, 1, d);
  g.translate(at[0], at[1] + h / 2, at[2]);
  return toFlat(g);
}

function toFlat(g: THREE.BufferGeometry): THREE.BufferGeometry {
  if (!g.index) return g;
  const flat = g.toNonIndexed();
  g.dispose();
  flat.clearGroups();
  return flat;
}

/** The same part on the other side (z mirrored), wound to still face out. */
export function mirrorZ(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const m = g.clone();
  const pos = m.getAttribute('position') as THREE.BufferAttribute;
  const nrm = m.getAttribute('normal') as THREE.BufferAttribute;
  const uv = m.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    pos.setZ(i, -pos.getZ(i));
    nrm.setZ(i, -nrm.getZ(i));
  }
  // Swap each triangle's second and third corners.
  for (const attr of [pos, nrm, uv]) {
    const s = attr.itemSize;
    const arr = attr.array as Float32Array;
    for (let t = 0; t < attr.count; t += 3)
      for (let c = 0; c < s; c++) {
        const i1 = (t + 1) * s + c;
        const i2 = (t + 2) * s + c;
        const tmp = arr[i1];
        arr[i1] = arr[i2];
        arr[i2] = tmp;
      }
  }
  return m;
}

/** One geometry from many (every part non-indexed, position + normal + uv). */
export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const flats = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  const count = flats.reduce((n, f) => n + f.getAttribute('position').count, 0);
  const pos = new Float32Array(count * 3);
  const nrm = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  let at = 0;
  for (const f of flats) {
    pos.set(f.getAttribute('position').array as Float32Array, at * 3);
    nrm.set(f.getAttribute('normal').array as Float32Array, at * 3);
    uv.set(f.getAttribute('uv').array as Float32Array, at * 2);
    at += f.getAttribute('position').count;
  }
  for (const f of flats) f.dispose();
  for (const p of parts) p.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
