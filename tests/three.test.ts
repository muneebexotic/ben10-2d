import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { emptyFrustum, laneFrustum } from '../src/three/laneCamera';
import { cellsCovered, mergeSolids } from '../src/three/terrain';
import { CHAPTER_11 } from '../src/levels/chapter11';
import { TILE } from '../src/config/constants';

/** Where a lane point (game px) lands in normalised device coordinates through a frustum. */
function ndc(view: { x: number; y: number; width: number; height: number }, eye: { dist: number; lift: number; side: number }, px: number, py: number): THREE.Vector3 {
  const f = laneFrustum(view, eye, 0.5, 3000, emptyFrustum());
  const cam = new THREE.PerspectiveCamera();
  cam.position.set(f.eyeX, f.eyeY, f.eyeZ);
  cam.updateMatrixWorld(true);
  cam.projectionMatrix.makePerspective(f.left, f.right, f.top, f.bottom, f.near, f.far);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  return new THREE.Vector3(px / TILE, -py / TILE, 0).project(cam);
}

describe('the lane camera (Chapters 11-12)', () => {
  const view = { x: 1200, y: 300, width: 512, height: 288 };
  const eyes = [
    { dist: 30, lift: 3.5, side: 0 },
    { dist: 120, lift: -40, side: 8 },
    { dist: 8, lift: 20, side: -15 },
  ];

  it('frames the lane exactly, wherever the eye sits: the view\'s corners land on the screen\'s corners', () => {
    for (const eye of eyes) {
      const tl = ndc(view, eye, view.x, view.y);
      const br = ndc(view, eye, view.x + view.width, view.y + view.height);
      const mid = ndc(view, eye, view.x + view.width / 2, view.y + view.height / 2);
      expect(tl.x).toBeCloseTo(-1, 5);
      expect(tl.y).toBeCloseTo(1, 5);
      expect(br.x).toBeCloseTo(1, 5);
      expect(br.y).toBeCloseTo(-1, 5);
      expect(mid.x).toBeCloseTo(0, 5);
      expect(mid.y).toBeCloseTo(0, 5);
    }
  });

  it('a point behind the lane moves with the eye (parallax) while a point on it does not', () => {
    const a = { dist: 30, lift: 3.5, side: 0 };
    const b = { dist: 30, lift: 3.5, side: 10 };
    const onLane = [ndc(view, a, 1400, 400), ndc(view, b, 1400, 400)];
    expect(onLane[0].x).toBeCloseTo(onLane[1].x, 6);
    const project = (eye: typeof a) => {
      const f = laneFrustum(view, eye, 0.5, 3000, emptyFrustum());
      const cam = new THREE.PerspectiveCamera();
      cam.position.set(f.eyeX, f.eyeY, f.eyeZ);
      cam.updateMatrixWorld(true);
      cam.projectionMatrix.makePerspective(f.left, f.right, f.top, f.bottom, f.near, f.far);
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      return new THREE.Vector3(1400 / TILE, -400 / TILE, -60).project(cam);
    };
    expect(Math.abs(project(a).x - project(b).x)).toBeGreaterThan(0.1);
  });
});

describe('the 3D terrain', () => {
  it('covers every solid cell of Chapter 11 exactly once, in far fewer blocks than rows of runs', () => {
    const blocks = mergeSolids(CHAPTER_11.solids, CHAPTER_11.height);
    const covered = cellsCovered(blocks);
    let solidCells = 0;
    for (const s of CHAPTER_11.solids) {
      const h = s.h ?? CHAPTER_11.height - s.top;
      for (let y = s.top; y < s.top + h; y++)
        for (let x = s.x; x < s.x + s.w; x++) {
          solidCells++;
          expect(covered.get(`${x},${y}`)).toBe(1);
        }
    }
    expect(covered.size).toBe(solidCells);
    expect(blocks.length).toBeLessThan(CHAPTER_11.solids.length / 2);
  });
});
