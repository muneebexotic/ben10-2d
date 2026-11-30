import * as THREE from 'three';

/**
 * The Lantern's plating, painted on a canvas once per level: square plates with
 * bevelled seams and rivets, and a few hatches. The colour comes from the
 * vertices (each block its own shade); the texture carries light and dark only.
 */
export function plateTexture(size = 256): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = '#e8e8e8';
  g.fillRect(0, 0, size, size);
  const n = 4;
  const s = size / n;
  // Faint brushed streaks across each plate.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 220; i++) {
    g.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.08})`;
    g.fillRect(rnd() * size, rnd() * size, 20 + rnd() * 40, 1);
  }
  for (let py = 0; py < n; py++)
    for (let px = 0; px < n; px++) {
      const x = px * s;
      const y = py * s;
      // Each plate a touch lighter or darker than its neighbours.
      const t = 0.86 + rnd() * 0.14;
      g.fillStyle = `rgba(0,0,0,${(1 - t).toFixed(3)})`;
      g.fillRect(x, y, s, s);
      // Bevel: light top-left edge, dark bottom-right edge, a dark seam.
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fillRect(x + 2, y + 2, s - 4, 2);
      g.fillRect(x + 2, y + 2, 2, s - 4);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(x + 2, y + s - 4, s - 4, 2);
      g.fillRect(x + s - 4, y + 2, 2, s - 4);
      g.fillStyle = 'rgba(0,0,0,0.6)';
      g.fillRect(x, y, s, 1.5);
      g.fillRect(x, y, 1.5, s);
      // Rivets in the corners.
      for (const [rx, ry] of [[7, 7], [s - 7, 7], [7, s - 7], [s - 7, s - 7]]) {
        g.fillStyle = 'rgba(0,0,0,0.45)';
        g.beginPath();
        g.arc(x + rx + 0.6, y + ry + 0.6, 2.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.7)';
        g.beginPath();
        g.arc(x + rx - 0.4, y + ry - 0.4, 1.4, 0, Math.PI * 2);
        g.fill();
      }
      // Now and then a hatch or a vent grille.
      const r = rnd();
      if (r < 0.18) {
        g.strokeStyle = 'rgba(0,0,0,0.45)';
        g.lineWidth = 2;
        g.strokeRect(x + s * 0.28, y + s * 0.28, s * 0.44, s * 0.44);
      } else if (r < 0.3) {
        g.fillStyle = 'rgba(0,0,0,0.4)';
        for (let k = 0; k < 4; k++) g.fillRect(x + s * 0.25, y + s * 0.3 + k * 6, s * 0.5, 2);
      }
    }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** A soft round glow (white in the middle, clear at the edge), for halos and lamp glows as additive sprites. */
export function glowTexture(size = 128): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.18, 'rgba(255,255,255,0.75)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** The cel-shading ramp for the toon materials: three flat bands, like the HD chapters' one hard shadow. */
export function toonRamp(): THREE.DataTexture {
  const data = new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}
