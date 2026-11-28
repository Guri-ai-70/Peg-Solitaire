// A one-cell version of pickups/collect-burst for a peg being taken: about half the size, 0.6x the time,
// centered on the peg (no floor). The pop follows Sprite Fusion's open-source pickup
// (https://www.spritefusion.com/pixel-art-vfx/pickup), MIT License, Copyright (c) 2026 Hugo Duprez.
import { Lights, Rng, fit, ease, TAU, WHITE } from "../../core/index.js";
import { glint } from "./_lib.js";

export const meta = {
  name: "Peg sparkle",
  desc: "A small amber pop for a peg being removed: a white flash, a thin ring snapping out, a few twinkles that curve, hang and wink out within one cell.",
  tags: ["pickup", "sparkle", "small", "one-shot"],
  size: [56, 56],
  origin: [28, 28],
  duration: 0.8,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: ["#1d1107", "#5a3212", "#a86a26", "#d99a4e", "#e8b765", "#f0c674", "#fff3b0", "#ffffff"], seed: 3 },
};

const CY = 0;

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), lights = new Lights();
  lights.add(0, CY, 16, C[5], 0.8, 0.2);
  lights.add(0, CY, 7, WHITE, 0.7, 0.05);
  const stars = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * TAU + R.range(-0.25, 0.25), sp = R.range(120, 175) * (i % 3 === 0 ? 1.1 : 0.88);
    return { x: 0, y: CY, a, sp, turn: (i % 2 ? 1 : -1) * R.range(4, 8), life: R.range(0.42, 0.66), age: 0, size: i % 3 === 0 ? 2 : R.range(1, 1.5), tr: [], c: i % 4 === 0 ? WHITE : i % 2 ? C[6] : C[5], ph: R.range(0, TAU) };
  });
  const motes = Array.from({ length: 4 }, () => ({ x: R.range(-4, 4), y: CY + R.range(-2, 3), vy: -R.range(8, 18), life: R.range(0.3, 0.5), d: R.range(0.03, 0.15), w: R.range(0, TAU) }));
  let t = 0;
  return {
    update(dt) {
      t += dt;
      for (const s of stars) {
        if (s.age > s.life) continue;
        s.age += dt;
        s.tr.unshift([s.x, s.y]);
        if (s.tr.length > 3) s.tr.pop();
        s.a += s.turn * dt * Math.max(0, 1 - s.age * 2.5);
        s.sp -= s.sp * 7.2 * dt;
        s.x += Math.cos(s.a) * s.sp * dt;
        s.y += Math.sin(s.a) * s.sp * dt + 4 * s.age * dt;
      }
      lights.update(dt);
    },
    draw(p) {
      // the flash: a white dot and a short cross of light
      if (t < 0.045) p.circle(0, CY, 3 * (1 - t / 0.045) + 1, WHITE);
      if (t < 0.1) {
        const k = 1 - t / 0.1, L = 12 * ease.outCubic(Math.min(1, t / 0.02 + 0.4)) * k;
        for (const [dx, dy, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 0.7], [0, -1, 0.7]])
          p.line(0, CY, dx * L * l, CY + dy * L * l, (u) => (u < 0.3 ? WHITE : u < 0.65 ? C[6] : C[5]), (u) => (u < 0.5 ? 1 : (1 - u) * 2) * (0.5 + k));
        p.glow(0, CY, 10 * k + 3, C[5], 0.6 * k);
      }
      // a thin ring snapping out, a softer one after it
      const u1 = t / 0.2;
      if (u1 < 1) {
        const r = 2 + 11 * ease.outExpo(u1);
        p.ring(0, CY, r, 1, u1 < 0.3 ? WHITE : C[6], 1.3 - u1 * 1.2);
        p.glowRing(0, CY, r, 3, C[5], 0.4 * (1 - u1));
      }
      const u2 = (t - 0.03) / 0.3;
      if (u2 > 0 && u2 < 1) {
        const r = 1 + 8 * ease.outCubic(u2);
        p.ring(0, CY, r, Math.max(1, 2 * (1 - u2)), C[5], 1 - u2);
      }
      // twinkles with short trails, flickering as they wink out
      for (const s of stars) {
        if (s.age > s.life) continue;
        const k = 1 - s.age / s.life, tw = 0.65 + 0.35 * Math.sin(s.age * 40 + s.ph);
        s.tr.forEach(([x, y], i) => i > 0 && p.dot(x, y, i < 2 ? C[5] : C[4], (1 - i / 3) * k * 1.4));
        if (k < 0.3 && Math.sin(s.age * 60 + s.ph) < 0) continue;
        glint(p, s.x, s.y, Math.round(s.size * tw * Math.min(1, k * 2.5)), s.c, 0.4 * k);
      }
      for (const m of motes) {
        const a = t - m.d;
        if (a < 0 || a > m.life) continue;
        const k = 1 - a / m.life, x = m.x + Math.sin(a * 9 + m.w), y = m.y + m.vy * a;
        p.dot(x, y, k > 0.5 ? C[6] : C[5], k * 1.5);
        p.glow(x + 0.5, y + 0.5, 2, C[5], 0.3 * k);
      }
      lights.draw(p);
    },
  };
}
