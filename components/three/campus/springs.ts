/*
 * Pegas (spring) untuk animasi muncul/hilang. Setiap bagian gedung punya
 * tahun muncul (appear) dan tahun hilang (vanish). Saat tahun di linimasa
 * berubah, target pegas berpindah 0 <-> 1 setelah jeda (delay), lalu
 * nilainya memantul sedikit seperti per.
 */
import type * as THREE from 'three';

export type Spring = {
  appear: number;
  vanish: number;
  delay: number;
  k: number;
  c: number;
  x: number;
  v: number;
  target: number;
  pending: number;
  flipAt: number;
  apply?: (x: number) => void;
};

export class Springs {
  readonly list: Spring[] = [];

  add(o: Partial<Spring> & { appear: number }): Spring {
    const s: Spring = {
      x: 0,
      v: 0,
      target: 0,
      pending: 0,
      flipAt: 0,
      ...o,
      // nilai undefined dari pemanggil tidak boleh menimpa bawaan
      vanish: o.vanish ?? Infinity,
      delay: o.delay ?? 0,
      k: o.k ?? 150,
      c: o.c ?? 15,
    };
    this.list.push(s);
    return s;
  }

  /** Mengembalikan true bila masih ada pegas yang bergerak. */
  step(dt: number, time: number, year: number, delayScale: number, reduce: boolean) {
    let moving = false;
    for (const s of this.list) {
      const want = year >= s.appear && year < s.vanish ? 1 : 0;
      if (want !== s.pending) {
        s.pending = want;
        s.flipAt = time;
      }
      const wait = (want ? s.delay : s.delay * 0.35) * delayScale;
      if (time - s.flipAt >= wait) s.target = s.pending;
      if (reduce) {
        if (s.x !== s.target) moving = true;
        s.x = s.target;
        s.v = 0;
      } else {
        const a = s.k * (s.target - s.x) - s.c * s.v;
        s.v += a * dt;
        s.x += s.v * dt;
        if (s.target === 0 && s.x < 0) {
          s.x = 0;
          s.v = 0;
        }
        if (Math.abs(s.v) > 1e-3 || Math.abs(s.target - s.x) > 1e-3) moving = true;
        else s.x = s.target;
      }
      if (s.target !== s.pending) moving = true;
      s.apply?.(s.x);
    }
    return moving;
  }
}

export const scaleAll = (o: THREE.Object3D) => (x: number) => {
  o.scale.setScalar(Math.max(x, 0.0001));
  o.visible = x > 0.004;
};

export const scaleY = (o: THREE.Object3D) => (x: number) => {
  o.scale.y = Math.max(x, 0.0001);
  o.visible = x > 0.004;
};
