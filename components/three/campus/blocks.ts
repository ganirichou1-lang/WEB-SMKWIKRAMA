/*
 * Blok kelas khas SMK Wikrama: deretan kelas dengan selasar terbuka di
 * depan, kolom oranye tiap bay, pagar roster putih berlis oranye, balok
 * tepi oranye tebal di setiap lantai, dan atap limasan genteng merah.
 *
 * Koordinat lokal blok: x = memanjang, z+ = sisi selasar (menghadap lapangan).
 */
import * as THREE from 'three';
import type { Ctx, Stack } from './ctx';
import { Builder, hipRoofGeo } from './geom';
import { PALETTE, type WallColor } from './palette';

export const BAY = 3.4;
export const FLOOR_H = 3.4;
export const SLAB = 0.32;
export const WALL_H = FLOOR_H - SLAB;
const FACADE_U = BAY * 2;

export type RoofKind = 'hip' | 'garden' | 'flat' | 'none';

export type BlockCfg = {
  x: number;
  z: number;
  rotY?: number;
  bays: number;
  depth: number;
  /** Kedalaman selasar. 0 = tanpa selasar (fasad tertutup). */
  corridor?: number;
  floors: number;
  walls: WallColor[];
  roof: RoofKind;
  roofColor?: string;
  pitch?: number;
  overhang?: number;
  appear: number;
  roofAppear?: number;
  delay?: number;
  openEnds?: boolean;
  floorExtra?: (b: Builder, i: number, L: number, D: number) => void;
  top?: (top: THREE.Group, L: number, D: number) => void;
};

function band(b: Builder, L: number, D: number, h: number, t: number, y: number, key = 'orange') {
  b.box(key, L + t * 2, h, t, 0, y, D / 2 + t / 2);
  b.box(key, L + t * 2, h, t, 0, y, -D / 2 - t / 2);
  b.box(key, t, h, D, -L / 2 - t / 2, y, 0);
  b.box(key, t, h, D, L / 2 + t / 2, y, 0);
}

function floorGeometry(b: Builder, i: number, L: number, D: number, C: number, wall: WallColor, openEnds: boolean) {
  const zf = D / 2;
  const zb = -D / 2;
  const hasCorr = C > 0.5;
  const zr = hasCorr ? zf - C : zf;
  const yW = SLAB + WALL_H / 2;

  b.box('slab', L, SLAB, D, 0, SLAB / 2, 0);
  // balok tepi oranye tebal
  band(b, L, D, 0.56, 0.14, 0.18);

  const front = hasCorr ? `facade:${wall}:corridor` : `facade:${wall}:outer`;
  b.box(front, L, WALL_H, 0.2, 0, yW, zr - 0.1, { unitU: FACADE_U, unitV: WALL_H });
  b.box(`facade:${wall}:outer`, L, WALL_H, 0.2, 0, yW, zb + 0.1, { unitU: FACADE_U, unitV: WALL_H });
  const R = zr - zb;
  for (const sx of [-1, 1]) {
    b.box(`facade:${wall}:outer`, 0.2, WALL_H, R - 0.4, sx * (L / 2 - 0.1), yW, (zr + zb) / 2, {
      unitU: FACADE_U,
      unitV: WALL_H,
    });
  }
  if (!hasCorr) return;

  // kolom oranye di tepi selasar
  const bays = Math.round(L / BAY);
  for (let k = 0; k <= bays; k++) {
    const x = THREE.MathUtils.clamp(-L / 2 + k * BAY, -L / 2 + 0.2, L / 2 - 0.2);
    b.box('orange', 0.38, WALL_H, 0.38, x, yW, zf - 0.2);
  }
  if (i > 0) {
    // pagar roster putih + lis atas oranye
    b.box('roster', L, 0.8, 0.12, 0, SLAB + 0.4, zf - 0.14, { unitU: 1.6, unitV: 0.8 });
    b.box('orange', L, 0.12, 0.28, 0, SLAB + 0.86, zf - 0.14);
    if (!openEnds) {
      for (const sx of [-1, 1]) {
        b.box('roster', 0.12, 0.8, C - 0.4, sx * (L / 2 - 0.08), SLAB + 0.4, zf - C / 2 - 0.1, { unitU: 1.6, unitV: 0.8 });
        b.box('orange', 0.28, 0.12, C - 0.4, sx * (L / 2 - 0.08), SLAB + 0.86, zf - C / 2 - 0.1);
      }
    }
  } else {
    // bibir selasar lantai dasar
    b.box('pavingDark', L, 0.2, 0.5, 0, 0.1, zf + 0.25);
  }
}

function roofGeometry(b: Builder, cfg: BlockCfg, L: number, D: number) {
  if (cfg.roof === 'hip') {
    const over = cfg.overhang ?? 1.0;
    b.box('slab', L + 0.1, 0.5, D + 0.1, 0, 0.25, 0);
    band(b, L, D, 0.5, 0.16, 0.25);
    const RW = L + over * 2;
    const RD = D + over * 2;
    const rh = (Math.min(RW, RD) / 2) * (cfg.pitch ?? 0.58);
    const rg = hipRoofGeo(RW, RD, rh, 1.2);
    b.add(`roof:${cfg.roofColor ?? PALETTE.roof}`, rg, 0, 0.5, 0);
    rg.dispose();
    // lis atap putih + plafon teritis
    b.box('white', RW, 0.24, 0.1, 0, 0.4, RD / 2 - 0.05);
    b.box('white', RW, 0.24, 0.1, 0, 0.4, -RD / 2 + 0.05);
    b.box('white', 0.1, 0.24, RD, RW / 2 - 0.05, 0.4, 0);
    b.box('white', 0.1, 0.24, RD, -RW / 2 + 0.05, 0.4, 0);
    b.box('slab', RW - 0.1, 0.05, RD - 0.1, 0, 0.47, 0);
    return;
  }
  // atap datar: pelat + pinggiran
  b.box('slab', L + 0.1, 0.42, D + 0.1, 0, 0.21, 0);
  band(b, L, D, 0.5, 0.16, 0.25);
  if (cfg.roof === 'garden') {
    b.box('deck', L - 0.3, 0.06, D - 0.3, 0, 0.45, 0);
    // tembok pembatas belakang & roster depan
    b.box('orange', L + 0.32, 1.0, 0.22, 0, 0.92, -D / 2 - 0.05);
    b.box('roster', L, 0.8, 0.12, 0, 0.82, D / 2 - 0.06, { unitU: 1.6, unitV: 0.8 });
    b.box('orange', L + 0.32, 0.12, 0.3, 0, 1.28, D / 2 - 0.06);
    for (const sx of [-1, 1]) {
      b.box('roster', 0.12, 0.8, D - 0.4, sx * (L / 2 - 0.06), 0.82, 0, { unitU: 1.6, unitV: 0.8 });
      b.box('orange', 0.3, 0.12, D, sx * (L / 2 - 0.06), 1.28, 0);
    }
  } else {
    b.box(cfg.roofColor ? 'roofBrown' : 'stoneDark', L - 0.2, 0.1, D - 0.2, 0, 0.47, 0);
    for (const sz of [-1, 1]) b.box('orange', L + 0.32, 0.7, 0.2, 0, 0.75, sz * (D / 2 + 0.06));
    for (const sx of [-1, 1]) b.box('orange', 0.2, 0.7, D, sx * (L / 2 + 0.06), 0.75, 0);
  }
}

export function buildBlock(ctx: Ctx, cfg: BlockCfg) {
  const L = cfg.bays * BAY;
  const D = cfg.depth;
  const C = cfg.corridor ?? 2.6;
  const g = new THREE.Group();
  g.position.set(cfg.x, 0, cfg.z);
  g.rotation.y = cfg.rotY ?? 0;
  const delay = cfg.delay ?? 0;
  const stack: Stack = { h: FLOOR_H, floors: [], roof: null };

  for (let i = 0; i < cfg.floors; i++) {
    const b = new Builder();
    floorGeometry(b, i, L, D, C, cfg.walls[Math.min(i, cfg.walls.length - 1)], cfg.openEnds ?? false);
    cfg.floorExtra?.(b, i, L, D);
    const fg = ctx.make(b);
    g.add(fg);
    stack.floors.push({ g: fg, s: ctx.springs.add({ appear: cfg.appear, delay: delay + i * 0.16, k: 170, c: 15 }) });
  }

  const top = new THREE.Group();
  if (cfg.roof !== 'none') {
    const b = new Builder();
    roofGeometry(b, cfg, L, D);
    top.add(ctx.make(b));
  }
  cfg.top?.(top, L, D);
  if (top.children.length) {
    g.add(top);
    stack.roof = {
      g: top,
      s: ctx.springs.add({ appear: cfg.roofAppear ?? cfg.appear, delay: delay + cfg.floors * 0.16, k: 170, c: 15 }),
    };
  }
  ctx.stacks.push(stack);
  ctx.world.add(g);
  return { group: g, L, D, top };
}

/** Menara: tumpukan lantai dengan isi bebas (menara tangga bata, menara jendela kisi). */
export function buildTower(
  ctx: Ctx,
  cfg: {
    x: number;
    z: number;
    rotY?: number;
    floors: number;
    appear: number;
    delay?: number;
    floor: (b: Builder, i: number) => void;
    roof?: (b: Builder) => void;
  },
) {
  const g = new THREE.Group();
  g.position.set(cfg.x, 0, cfg.z);
  g.rotation.y = cfg.rotY ?? 0;
  const delay = cfg.delay ?? 0;
  const stack: Stack = { h: FLOOR_H, floors: [], roof: null };
  for (let i = 0; i < cfg.floors; i++) {
    const b = new Builder();
    cfg.floor(b, i);
    const fg = ctx.make(b);
    g.add(fg);
    stack.floors.push({ g: fg, s: ctx.springs.add({ appear: cfg.appear, delay: delay + i * 0.16, k: 170, c: 15 }) });
  }
  if (cfg.roof) {
    const b = new Builder();
    cfg.roof(b);
    const rg = new THREE.Group();
    rg.add(ctx.make(b));
    g.add(rg);
    stack.roof = { g: rg, s: ctx.springs.add({ appear: cfg.appear, delay: delay + cfg.floors * 0.16, k: 170, c: 15 }) };
  }
  ctx.stacks.push(stack);
  ctx.world.add(g);
  return g;
}

export { band };
