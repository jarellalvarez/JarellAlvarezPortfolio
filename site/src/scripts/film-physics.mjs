// Mattress lab physics for /makersights/film: the "bowling ball next to a wine glass" commercial, as a toy.
// The mattress top is a grid of springy cells (a damped wave), the ball is a point mass with a soft contact,
// and the glass is a tilt that follows the slope under it. Foam soaks up the wave; springs pass it along.
// Fictional, illustrative feels only: no real product data.

export const GX = 18, GY = 12;          // cells across and deep
export const CELL = 10;                  // px of slope per cell, for the tilt angle
export const FEELS = {
  A: { name: 'Hybrid', c2: 1400, damp: 9, k: 300 },
  B: { name: 'Foam', c2: 900, damp: 28, k: 260 },
  C: { name: 'Springs', c2: 2200, damp: 1.6, k: 360 },
};
const G = 1400, DT = 1 / 240, SHAKE = 7;

export function bed(feel, glass = [13, 6]) {
  const n = GX * GY;
  return { feel, h: new Float32Array(n), v: new Float32Array(n), f: new Float32Array(n), ball: null,
    glass: { x: glass[0], y: glass[1], th: 0, w: 0, shake: 0, down: false, fall: 0, dir: 1, maxTh: 0 } };
}

// z: how high above the bed the ball starts. Higher drops hit harder
export function drop(b, gx, gy, z = 70) {
  if (Math.hypot(gx - b.glass.x, gy - b.glass.y) < 2) gx = b.glass.x - 2; // never right on top of the glass
  b.ball = { x: gx, y: gy, z, vz: 0, rest: false }; }

export function reset(b) { b.h.fill(0); b.v.fill(0); b.ball = null; Object.assign(b.glass, { th: 0, w: 0, shake: 0, down: false, fall: 0, maxTh: 0 }); }

// returns events from this step: 'thud' on the ball's first hit, 'tip' when the glass goes over
export function step(b, dt) {
  const ev = new Set(), { h, v, f } = b, { c2, damp, k } = b.feel;
  for (let s = 0, N = Math.max(1, Math.round(dt / DT)); s < N; s++) {
    f.fill(0);
    const ball = b.ball;
    if (ball) {
      const ix = Math.round(ball.x), iy = Math.round(ball.y), surf = -h[iy * GX + ix];
      ball.vz -= G * DT;
      if (ball.z < surf) {
        const p = surf - ball.z, F = 900 * p - 30 * Math.min(0, ball.vz);
        if (!ball.hit) { ball.hit = true; ev.add('thud'); }
        ball.vz += F * DT;
        // the ball's weight spreads over the cells under it
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const X = ix + dx, Y = iy + dy; if (X < 1 || Y < 1 || X >= GX - 1 || Y >= GY - 1) continue;
          f[Y * GX + X] += F * 0.9 * Math.exp(-(dx * dx + dy * dy) / 1.6);
        }
      }
      ball.z += ball.vz * DT;
    }
    for (let y = 1; y < GY - 1; y++) for (let x = 1; x < GX - 1; x++) {
      const i = y * GX + x, lap = h[i - 1] + h[i + 1] + h[i - GX] + h[i + GX] - 4 * h[i];
      v[i] += (c2 * lap - k * h[i] - damp * v[i] + f[i]) * DT;
    }
    for (let i = 0; i < h.length; i++) h[i] += v[i] * DT;
    const gl = b.glass;
    if (!gl.down) {
      // it leans with the slope and rattles with the bounce; enough shaking at its base and over it goes
      const i = gl.y * GX + gl.x, slope = (h[i + 1] - h[i - 1]) / 2;
      gl.w += (180 * (Math.atan(slope / CELL) * 2.2 - gl.th) - 7 * gl.w + 3 * (v[i + 1] - v[i - 1])) * DT;
      gl.th += gl.w * DT; gl.shake += Math.abs(v[i]) * DT; gl.maxTh = Math.max(gl.maxTh, Math.abs(gl.th));
      if (gl.shake > SHAKE) { gl.down = true; gl.dir = Math.sign(gl.th) || 1; ev.add('tip'); }
    } else gl.fall = Math.min(1, gl.fall + DT * 3);
  }
  return ev;
}

// run one drop to the end, for tests and tuning
export function trial(feel, gx, gy, secs = 3, z = 70) {
  const b = bed(feel); drop(b, gx, gy, z);
  for (let t = 0; t < secs; t += 1 / 60) step(b, 1 / 60);
  return b.glass;
}
