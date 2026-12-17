/*
 * Diorama kampus SMK Wikrama Bogor, Jl. Raya Wangun.
 *
 * Tata letak mengikuti foto dan video tur sekolah: lapangan basket hijau
 * dengan area kunci merah di tengah, dikelilingi blok kelas 3-5 lantai
 * (dinding krem & hijau limau, balok oranye, roster putih), menara tangga
 * bata merah marun, menara jendela kisi, taman atap berpayung hijau,
 * menara pandang beratap piramida, gedung putih bersudut di timur laut,
 * dinding batu "SMK WIKRAMA KOTA BOGOR" bertangga merah di pintu masuk,
 * dan gerbang hitam di tepi jalan.
 *
 * Satuan: meter. x = timur, z = selatan (arah jalan raya), y = atas.
 * Tahun muncul tiap bagian hanyalah ilustrasi pertumbuhan sekolah.
 */
import * as THREE from 'three';
import { band, buildBlock, buildTower, FLOOR_H, SLAB, WALL_H } from './blocks';
import { Ctx } from './ctx';
import { Builder, hipRoofGeo } from './geom';
import { PALETTE } from './palette';
import {
  addFlag,
  addTree,
  bushesInto,
  crownInto,
  fountainInto,
  gudangInto,
  hoopInto,
  islandInto,
  lookoutInto,
  makeAngkots,
  makeClouds,
  pergolaInto,
  planterRowInto,
  signPlane,
  treeInto,
  umbrellaInto,
  villaInto,
  type TreeKind,
} from './props';
import { scaleAll, scaleY } from './springs';
import { disposeTextures } from './textures';

export type CampusFrame = {
  year: number;
  delayScale: number;
  reduce: boolean;
  glow: THREE.Color;
  glowAmt: number;
};

export type Campus = {
  root: THREE.Group;
  /** Mengembalikan true bila ada bagian yang sedang tumbuh/menyusut (bayangan perlu digambar ulang). */
  update(dt: number, time: number, f: CampusFrame): boolean;
  dispose(): void;
};

const ISLAND = { cx: 3, cz: 5, w: 122, d: 78, r: 12 };
const ROAD_Z = 37;
const SERIF = '"Times New Roman", Times, Georgia, serif';

export function createCampus(): Campus {
  const ctx = new Ctx();
  const root = new THREE.Group();
  root.add(ctx.world);
  const W = ctx.world;

  /* ---------------- 1. Tanah, Jalan Raya Wangun ---------------- */
  {
    const b = new Builder();
    islandInto(b, ISLAND.w, ISLAND.d, ISLAND.r);
    const rz = ROAD_Z - ISLAND.cz;
    b.box('asphalt', 104, 0.1, 8, 0, 0.05, rz);
    for (let x = -50; x <= 50; x += 5) b.box('line', 2.2, 0.02, 0.18, x, 0.11, rz);
    b.box('line', 104, 0.02, 0.14, 0, 0.11, rz - 3.7);
    b.box('line', 104, 0.02, 0.14, 0, 0.11, rz + 3.7);
    b.box('pavingDark', 104, 0.16, 1.8, 0, 0.08, rz - 4.9);
    const g = ctx.make(b);
    g.position.set(ISLAND.cx, 0, ISLAND.cz);
    W.add(g);
    ctx.springs.add({ appear: 1, delay: 0, k: 120, c: 14, apply: scaleAll(g) });
  }

  /* ---------------- 2. Rumah warga di sekitar sekolah ---------------- */
  {
    const b = new Builder();
    const houses: [number, number, number, number, number, string, string][] = [
      [-51, -24, 8, 8, 2, 'houseA', PALETTE.roof],
      [-51, -11, 7, 8, 1, 'houseB', PALETTE.roofDark],
      [-50.5, 1, 8, 9, 2, 'houseC', PALETTE.roofBrown],
      [-51.5, 14, 6, 8, 1, 'houseA', PALETTE.roof],
      [36, -3, 8, 8, 2, 'houseB', PALETTE.roof],
      [46.5, -4, 7, 8, 1, 'houseA', PALETTE.roofBrown],
      [56.5, -2, 7, 9, 2, 'houseC', PALETTE.roofDark],
      [37, 10, 8, 9, 1, 'houseA', PALETTE.roofDark],
      [48, 11, 8, 8, 2, 'houseB', PALETTE.roof],
      [58, 12, 6, 7, 1, 'houseC', PALETTE.roof],
      [40, 23, 9, 7, 2, 'houseC', PALETTE.roof],
      [52, 24, 7, 8, 1, 'houseA', PALETTE.roofBrown],
      [-40, -29.5, 7, 6, 1, 'houseB', PALETTE.roofDark],
      [56, -27, 8, 6, 2, 'houseA', PALETTE.roof],
    ];
    for (const [x, z, w, d, fl, wall, roof] of houses) {
      const h = fl * 3;
      b.box(wall, w, h, d, x, h / 2, z);
      b.box('pavingDark', w + 0.4, 0.3, d + 0.4, x, 0.15, z);
      for (let f = 0; f < fl; f++) {
        const y = f * 3 + 1.7;
        for (const sz of [-1, 1]) {
          b.box('glass', 1.3, 1.1, 0.08, x - w * 0.22, y, z + sz * (d / 2 + 0.02));
          b.box('glass', 1.3, 1.1, 0.08, x + w * 0.22, y, z + sz * (d / 2 + 0.02));
        }
        for (const sx of [-1, 1]) b.box('glass', 0.08, 1.1, 1.3, x + sx * (w / 2 + 0.02), y, z);
      }
      b.box('door', 1, 2.1, 0.1, x, 1.05, z + d / 2 + 0.04);
      const rg = hipRoofGeo(w + 1.2, d + 1.2, Math.min(w, d) * 0.32, 1.2);
      b.add(`roof:${roof}`, rg, x, h, z);
      rg.dispose();
    }
    const g = ctx.make(b);
    W.add(g);
    ctx.springs.add({ appear: 1, delay: 0.3, k: 150, c: 14, apply: scaleY(g) });
  }

  /* ---------------- 3. Pohon lama di sekeliling ---------------- */
  const oldTrees: [number, number, TreeKind, number][] = [
    [-46, -29, 'round', 1.05], [-31, -28.5, 'round', 0.9], [-19, -29.5, 'cone', 1], [-6, -29, 'round', 1.1],
    [6, -29.5, 'round', 0.95], [18, -29, 'cone', 1.1], [30, -29, 'round', 1], [42, -29.5, 'round', 0.9],
    [59, -17, 'cone', 1], [-41, -18, 'round', 0.95], [-42, -6, 'cone', 1], [-41, 6, 'round', 1],
    [33.5, 4, 'round', 0.85], [44, 5, 'cone', 0.9], [59, 4, 'round', 0.9], [33.5, 17, 'round', 1],
    [47, 30, 'round', 0.9], [-44, 29.6, 'round', 0.9], [-35, 29.6, 'cone', 0.9], [-4, 28.5, 'round', 0.85],
    [6, 28.8, 'round', 0.8], [16, 28.5, 'cone', 0.85], [26, 28.8, 'round', 0.9], [-56, -6, 'cone', 0.9],
  ];
  oldTrees.forEach(([x, z, kind, s], i) =>
    addTree(ctx, W, x, z, { kind, s, appear: 1, delay: 0.35 + i * 0.03 }),
  );

  /* ---------------- 4. Masa lalu: gudang KUD & Villa Andhika ---------------- */
  {
    const b = new Builder();
    gudangInto(b);
    const g = ctx.make(b);
    const kud = signPlane('kud', 2.4, 0.8, {
      w: 256,
      h: 86,
      bg: '#2F7D4F',
      lines: [{ text: 'KUD', size: 58, color: '#FFFFFF', y: 46, weight: '700' }],
      font: '"Segoe UI", Arial, sans-serif',
    });
    kud.position.set(0, 3.08, 3.22);
    g.add(kud);
    g.position.set(-2, 0, -1);
    W.add(g);
    ctx.springs.add({ appear: 1996, vanish: 2001, delay: 0.1, k: 170, c: 15, apply: scaleY(g) });
  }
  {
    const b = new Builder();
    villaInto(b);
    const g = ctx.make(b);
    g.position.set(11, 0, 3);
    g.rotation.y = -0.25;
    W.add(g);
    ctx.springs.add({ appear: 1998, vanish: 2001, delay: 0.1, k: 170, c: 15, apply: scaleY(g) });
  }

  /* ---------------- 5. Kampus Raya Wangun (2001) ---------------- */
  // halaman, lapangan, jalan setapak
  {
    const b = new Builder();
    b.box('paving', 44, 0.1, 25, -2.5, 0.05, 0.5);
    b.box('redFloor', 13.4, 0.1, 4.4, -18.2, 0.06, 23.2);
    b.box('paving', 6.4, 0.1, 6, -18.3, 0.05, 28.4);
    b.box('paving', 6.2, 0.1, 10, -8.6, 0.05, 20.5);
    b.box('court', 32, 0.06, 20, -2, 0.13, 0);
    const cw = 33;
    const cd = 21;
    b.box('curb', cw + 0.5, 0.2, 0.5, -2, 0.1, cd / 2);
    b.box('curb', cw + 0.5, 0.2, 0.5, -2, 0.1, -cd / 2);
    b.box('curb', 0.5, 0.2, cd, -2 - cw / 2, 0.1, 0);
    b.box('curb', 0.5, 0.2, cd, -2 + cw / 2, 0.1, 0);
    b.box('yellow', cw + 1.4, 0.02, 0.16, -2, 0.11, cd / 2 + 0.45);
    b.box('yellow', cw + 1.4, 0.02, 0.16, -2, 0.11, -cd / 2 - 0.45);
    b.box('yellow', 0.16, 0.02, cd + 0.9, -2 - cw / 2 - 0.45, 0.11, 0);
    b.box('yellow', 0.16, 0.02, cd + 0.9, -2 + cw / 2 + 0.45, 0.11, 0);
    hoopInto(b, -15.5, 0, 1);
    hoopInto(b, 11.5, 0, -1);
    const g = ctx.make(b);
    W.add(g);
    ctx.springs.add({ appear: 2001, delay: 0.05, k: 150, c: 15, apply: scaleY(g) });
  }

  // Blok barat (menghadap lapangan ke timur)
  buildBlock(ctx, {
    x: -29.5, z: -2, rotY: Math.PI / 2, bays: 6, depth: 10, floors: 3,
    walls: ['lime', 'cream'], roof: 'hip', roofColor: PALETTE.roof, appear: 2001, delay: 0.25,
  });

  // Blok utara barat (4 lantai, atap limasan)
  buildBlock(ctx, {
    x: -16, z: -17.5, bays: 5, depth: 11, floors: 4,
    walls: ['lime', 'cream'], roof: 'hip', roofColor: PALETTE.roof, appear: 2001, delay: 0.35,
  });

  // Menara tengah berjendela kisi besar, menjulang di atas atap
  buildTower(ctx, {
    x: -7.5, z: -15.3, floors: 5, appear: 2001, delay: 0.45,
    floor: b => {
      const w = 5.2;
      const d = 7.4;
      b.box('slab', w, SLAB, d, 0, SLAB / 2, 0);
      band(b, w, d, 0.56, 0.14, 0.18);
      b.box('wall:mint', w - 0.2, WALL_H, d - 0.2, 0, SLAB + WALL_H / 2, 0);
      b.box('gridWin', w - 1.2, WALL_H - 0.5, 0.1, 0, SLAB + WALL_H / 2 + 0.1, d / 2 - 0.05, {
        unitU: w - 1.2,
        unitV: WALL_H - 0.5,
      });
      b.box('white', 0.14, WALL_H - 0.3, 0.16, -(w - 1.2) / 2 - 0.07, SLAB + WALL_H / 2 + 0.1, d / 2 - 0.04);
      b.box('white', 0.14, WALL_H - 0.3, 0.16, (w - 1.2) / 2 + 0.07, SLAB + WALL_H / 2 + 0.1, d / 2 - 0.04);
    },
    roof: b => {
      b.box('slab', 5.3, 0.5, 7.5, 0, 0.25, 0);
      band(b, 5.2, 7.4, 0.5, 0.16, 0.25);
      const rg = hipRoofGeo(7.2, 9.4, 2.3, 1.2);
      b.add(`roof:${PALETTE.roofDark}`, rg, 0, 0.5, 0);
      rg.dispose();
      b.box('slab', 7.1, 0.05, 9.3, 0, 0.47, 0);
    },
  });

  // Blok utara tengah dengan taman atap (pergola putih + payung hijau)
  buildBlock(ctx, {
    x: -0.7, z: -17.5, bays: 4, depth: 11, floors: 4,
    walls: ['lime', 'cream'], roof: 'garden', appear: 2001, delay: 0.5,
    top: (top, L, D) => {
      const b = new Builder();
      pergolaInto(b, -L / 2 + 1, L / 2 - 1.2, -D / 2 + 1, -0.6, 0.48, 2.7);
      umbrellaInto(b, -4, 0.48, 2.6);
      umbrellaInto(b, -0.6, 0.48, 3.1);
      umbrellaInto(b, 2.8, 0.48, 2.5);
      umbrellaInto(b, 5.2, 0.48, 1.1, 0.9);
      planterRowInto(b, -L / 2 + 0.6, L / 2 - 0.6, D / 2 - 0.8, 0.48, 5);
      const g = ctx.make(b);
      top.add(g);
      ctx.springs.add({ appear: 2012, delay: 0.7, k: 140, c: 12, apply: scaleAll(g) });
    },
  });

  // Menara tangga bata merah marun berkerawang
  buildTower(ctx, {
    x: 7.8, z: -16.5, floors: 5, appear: 2001, delay: 0.55,
    floor: b => {
      const w = 3.4;
      const d = 9;
      b.box('brick', w, FLOOR_H, d, 0, FLOOR_H / 2, 0, { unitU: 2, unitV: 2 });
      band(b, w, d, 0.5, 0.14, 0.2);
      b.box('glass', 0.7, 2.2, 0.06, 0, 1.9, d / 2 + 0.03);
    },
    roof: b => {
      b.box('slab', 3.6, 0.4, 9.2, 0, 0.2, 0);
      band(b, 3.4, 9, 0.7, 0.16, 0.35);
    },
  });

  // Blok utara timur dengan taman atap & menara pandang
  buildBlock(ctx, {
    x: 14.6, z: -17.5, bays: 3, depth: 11, floors: 4,
    walls: ['lime', 'cream'], roof: 'garden', appear: 2001, delay: 0.6,
    top: (top, L, D) => {
      const b = new Builder();
      lookoutInto(b, L / 2 - 2.6, 0.42, -1.6);
      const g = ctx.make(b);
      top.add(g);
      const green = new Builder();
      treeInto(green, 'small', 1.1, 'leaf2', 7, -L / 2 + 1.6, 0.48, -D / 2 + 1.6);
      treeInto(green, 'small', 1.3, 'leaf1', 9, -L / 2 + 3.6, 0.48, -D / 2 + 1.4);
      treeInto(green, 'small', 1.0, 'leaf3', 13, -L / 2 + 1.5, 0.48, 1.8);
      planterRowInto(green, -L / 2 + 0.6, L / 2 - 5, D / 2 - 0.8, 0.48, 9);
      const gg = ctx.make(green);
      top.add(gg);
      ctx.springs.add({ appear: 2012, delay: 0.8, k: 140, c: 12, apply: scaleAll(gg) });
    },
  });

  // Gedung pintu masuk: dinding batu alam "SMK WIKRAMA KOTA BOGOR"
  const lobby = buildBlock(ctx, {
    x: -18.2, z: 15, bays: 4, depth: 6, corridor: 0, floors: 3,
    walls: ['cream'], roof: 'hip', roofColor: PALETTE.roofDark, pitch: 0.5, appear: 2001, delay: 0.3,
    floorExtra: (b, i, L, D) => {
      const zf = D / 2;
      if (i === 0) {
        // kusen pintu cokelat tua + pintu kaca
        b.box('glass', 4.2, 2.7, 0.08, 0, 0.6 + 1.35, zf + 0.05);
        b.box('frame', 0.3, 3.1, 0.3, -2.2, 0.6 + 1.55, zf + 0.12);
        b.box('frame', 0.3, 3.1, 0.3, 2.2, 0.6 + 1.55, zf + 0.12);
        b.box('frame', 4.7, 0.35, 0.3, 0, 0.6 + 3.0, zf + 0.12);
        // lantai teras & anak tangga merah
        b.box('steps', 4.6, 0.6, 1.5, 0, 0.3, zf + 0.75);
        for (let k = 0; k < 4; k++) {
          const h = 0.6 - k * 0.15;
          b.box('steps', 5.6, h, 0.42, 0, h / 2, zf + 1.5 + 0.21 + k * 0.42);
        }
      }
      if (i === 1) {
        // balkon dengan pagar besi hitam
        b.box('slab', 4.6, 0.22, 1.5, 0, 0.11, zf + 0.75);
        b.box('iron', 4.6, 0.08, 0.08, 0, 1.05, zf + 1.46);
        for (const sx of [-1, 1]) b.box('iron', 0.08, 0.08, 1.5, sx * 2.26, 1.05, zf + 0.75);
        for (let k = 0; k <= 22; k++) b.box('iron', 0.035, 0.95, 0.035, -2.25 + k * (4.5 / 22), 0.55, zf + 1.46);
        b.box('frame', 4.7, 0.3, 0.3, 0, 2.95, zf + 0.12);
        b.box('glass', 3.6, 2.2, 0.08, 0, 1.4, zf + 0.04);
      }
    },
  });
  {
    // pilar batu (kiri tinggi, kanan berisi tulisan)
    const b = new Builder();
    b.box('stone', 2.4, 11.2, 1.4, -3.4, 5.6, 3.55, { unitU: 2.5, unitV: 2.5 });
    b.box('stone', 3.4, 6.6, 1.4, 3.9, 3.3, 3.55, { unitU: 2.5, unitV: 2.5 });
    b.box('frame', 0.24, 11.2, 0.3, -4.72, 5.6, 3.6);
    b.box('frame', 0.24, 6.6, 0.3, 5.72, 3.3, 3.6);
    const g = ctx.make(b);
    const sign = signPlane('wikrama-stone', 3.2, 1.25, {
      w: 640,
      h: 250,
      font: SERIF,
      lines: [
        { text: 'SMK WIKRAMA', size: 72, color: '#F7F5EE', y: 100, weight: '700', spacing: 2 },
        { text: 'KOTA BOGOR', size: 46, color: '#F7F5EE', y: 182, weight: '700', spacing: 5 },
      ],
    });
    sign.position.set(3.9, 2.5, 4.27);
    g.add(sign);
    lobby.group.add(g);
    ctx.springs.add({ appear: 2001, delay: 0.95, k: 160, c: 14, apply: scaleY(g) });
  }

  // Gedung cokelat beratap datar (barat daya)
  buildBlock(ctx, {
    x: -38, z: 21.5, bays: 5, depth: 13, floors: 2,
    walls: ['cream'], roof: 'flat', roofColor: 'brown', appear: 2001, delay: 0.2,
  });

  // Gerbang depan di tepi jalan, pagar, kolam air mancur
  {
    const b = new Builder();
    const gx = -26;
    const gz = 30.1;
    b.box('orange', 7.4, 0.8, 2.2, gx, 0.4, gz);
    b.box('black', 7.2, 2.6, 0.5, gx, 0.8 + 1.3, gz + 0.8);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('black', 0.3, 5.2, 0.3, gx + sx * 3.5, 2.6, gz + sz * 0.95);
    for (let k = 0; k < 18; k++) b.box('wood', 0.12, 1.9, 0.12, gx - 3.1 + k * 0.365, 4.2, gz + 0.6);
    b.box('orange', 7.6, 0.3, 2.4, gx, 5.3, gz);
    const rg = hipRoofGeo(8.6, 3.8, 1.3, 1.2);
    b.add(`roof:${PALETTE.roofDark}`, rg, gx, 5.45, gz);
    rg.dispose();
    // pagar depan
    const fz = 31.2;
    for (const [x0, x1] of [[-49, -29.8], [-14.2, 55]] as const) {
      b.box('houseB', x1 - x0, 1.9, 0.3, (x0 + x1) / 2, 0.95, fz);
      b.box('orange', x1 - x0, 0.16, 0.42, (x0 + x1) / 2, 1.98, fz);
      for (let x = x0; x <= x1 + 0.01; x += 4) b.box('orange', 0.5, 2.3, 0.5, x, 1.15, fz);
    }
    // pagar besi hitam berkisi (setengah terbuka)
    b.box('black', 0.4, 2.6, 0.4, -22.3, 1.3, fz);
    b.box('black', 0.4, 2.6, 0.4, -14.2, 1.3, fz);
    for (let k = 0; k <= 20; k++) b.box('iron', 0.05, 2.1, 0.05, -18.2 + k * 0.2, 1.15, fz - 0.45);
    b.box('iron', 4.1, 0.1, 0.08, -16.2, 2.2, fz - 0.45);
    b.box('iron', 4.1, 0.1, 0.08, -16.2, 1.1, fz - 0.45);
    b.box('iron', 4.1, 0.1, 0.08, -16.2, 0.15, fz - 0.45);
    fountainInto(b, -8.6, 21);
    const g = ctx.make(b);
    const sign = signPlane('wikrama-gate', 6.4, 1.6, {
      w: 1024,
      h: 256,
      bg: PALETTE.black,
      ring: true,
      font: SERIF,
      lines: [
        { text: 'SMK WIKRAMA', size: 104, color: '#F2F0E8', y: 96, weight: '700', spacing: 3 },
        { text: 'KOTA BOGOR', size: 60, color: '#F2F0E8', y: 196, weight: '700', spacing: 6 },
      ],
    });
    sign.position.set(gx, 2.15, gz + 1.06);
    g.add(sign);
    W.add(g);
    ctx.springs.add({ appear: 2001, delay: 0.4, k: 150, c: 14, apply: scaleY(g) });
  }

  // Tiang bendera di sudut lapangan
  const flag = addFlag(ctx, W, -20.6, -10, 2001, 1.0);

  // Pohon tinggi ramping di tepi lapangan
  [[-21.6, -8], [-21.4, -2.5], [-21.7, 3], [-21.5, 8.4], [-3, 13.6], [3.5, 13.8], [10, 13.5]].forEach(([x, z], i) =>
    addTree(ctx, W, x, z, { kind: 'slender', s: 1 + (i % 3) * 0.08, leaf: ((i % 3) + 1) as 1 | 2 | 3, appear: 2001, delay: 0.7 + i * 0.06 }),
  );

  /* ---------------- 6. Perluasan (2011) ---------------- */
  // Blok timur
  buildBlock(ctx, {
    x: 24, z: -0.5, rotY: -Math.PI / 2, bays: 6, depth: 9, floors: 3,
    walls: ['cream'], roof: 'hip', roofColor: PALETTE.roof, appear: 2011, delay: 0.2,
  });
  // Blok selatan: lantai atas bata merah, tangga luar oranye
  buildBlock(ctx, {
    x: 6.5, z: 21, rotY: Math.PI, bays: 7, depth: 9, floors: 2,
    walls: ['cream', 'red'], roof: 'hip', roofColor: PALETTE.roof, pitch: 0.42, appear: 2011, delay: 0.3, openEnds: true,
    floorExtra: (b, i, L, D) => {
      if (i !== 0) return;
      const x = -L / 2 - 0.95;
      const z0 = D / 2 - 1.3 - 5.1;
      const rise = FLOOR_H / 16;
      for (let k = 0; k < 16; k++) b.box('orange', 1.4, rise * (k + 1), 0.32, x, (rise * (k + 1)) / 2, z0 + (k + 0.5) * 0.32);
      b.box('orange', 1.4, 0.24, 1.4, x, FLOOR_H - 0.12, D / 2 - 0.6);
      const len = Math.hypot(5.1, FLOOR_H);
      const ang = Math.atan2(FLOOR_H, 5.1);
      b.box('white', 0.07, 0.07, len, x - 0.72, 1.0 + FLOOR_H / 2, z0 + 2.55, { rx: -ang });
      b.box('white', 0.07, 0.07, len, x - 0.72, 0.5 + FLOOR_H / 2, z0 + 2.55, { rx: -ang });
      for (let k = 0; k <= 5; k++) b.box('white', 0.06, 1.0, 0.06, x - 0.72, rise * (k * 3.2) + 0.5, z0 + k * 1.02);
    },
  });
  // Paviliun kecil beratap piramida di sudut tenggara lapangan
  buildTower(ctx, {
    x: 17.2, z: 13.2, floors: 2, appear: 2011, delay: 0.6,
    floor: (b, i) => {
      const w = 4.4;
      b.box('slab', w, SLAB, w, 0, SLAB / 2, 0);
      band(b, w, w, 0.5, 0.14, 0.18);
      if (i === 0) {
        b.box('facade:lime:outer', w - 0.2, WALL_H, w - 0.2, 0, SLAB + WALL_H / 2, 0, { unitU: 6.8, unitV: WALL_H });
      } else {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('orange', 0.3, WALL_H, 0.3, (sx * (w - 0.4)) / 2, SLAB + WALL_H / 2, (sz * (w - 0.4)) / 2);
        b.box('roster', w - 0.4, 0.8, 0.1, 0, SLAB + 0.4, -(w - 0.4) / 2, { unitU: 1.6, unitV: 0.8 });
        for (const sx of [-1, 1]) b.box('roster', 0.1, 0.8, w - 0.4, (sx * (w - 0.4)) / 2, SLAB + 0.4, 0, { unitU: 1.6, unitV: 0.8 });
        b.box('wall:lime', w - 0.8, WALL_H * 0.6, 0.15, 0, SLAB + WALL_H * 0.3, -(w - 0.8) / 2);
      }
    },
    roof: b => {
      b.box('orange', 4.7, 0.35, 4.7, 0, 0.17, 0);
      const rg = hipRoofGeo(6.2, 6.2, 2.3, 1.2);
      b.add(`roof:${PALETTE.roof}`, rg, 0, 0.35, 0);
      rg.dispose();
    },
  });

  /* ---------------- 7. Sekolah hijau Adiwiyata (2012) ---------------- */
  [
    [-13, 25, 'round', 0.7], [-24, 25.5, 'round', 0.65], [-3.5, 26, 'cone', 0.7], [19.5, 26.8, 'round', 0.7],
    [-37, 10.5, 'round', 0.8], [-23, -26.5, 'cone', 0.8], [27, 12.5, 'small', 1.6], [-26.5, 10.6, 'small', 1.5],
  ].forEach(([x, z, kind, s], i) =>
    addTree(ctx, W, x as number, z as number, { kind: kind as TreeKind, s: s as number, appear: 2012, delay: 0.3 + i * 0.07 }),
  );
  {
    const b = new Builder();
    const pts: [number, number][] = [];
    for (let x = -14; x <= 12; x += 1.6) pts.push([x, 11.6]);
    for (let z = -8; z <= 9; z += 1.7) pts.push([-19.6, z]);
    for (let x = -24; x <= -12.5; x += 1.5) if (x < -21.8 || x > -14.8) pts.push([x, 25.8]);
    bushesInto(b, pts, 0.1, 0.5, 21);
    const g = ctx.make(b);
    W.add(g);
    ctx.springs.add({ appear: 2012, delay: 0.45, k: 160, c: 11, apply: scaleY(g) });
  }

  /* ---------------- 8. Sayap timur laut & gedung putih (2013 / 2021) ---------------- */
  buildBlock(ctx, {
    x: 35.6, z: -18, bays: 8, depth: 11, floors: 3,
    walls: ['cream'], roof: 'none', appear: 2013, roofAppear: 2021, delay: 0.2,
    top: (top, L, D) => {
      const b = new Builder();
      crownInto(b, L, D);
      top.add(ctx.make(b));
    },
  });

  /* ---------------- 9. Langit & jalan ---------------- */
  const clouds = makeClouds(ctx, root, ISLAND.cx, ISLAND.cz);
  const cars = makeAngkots(ctx, W, ROAD_Z, -48, 54);

  return {
    root,
    update(dt, time, f) {
      const moving = ctx.springs.step(dt, time, f.year, f.delayScale, f.reduce);
      ctx.updateStacks();
      if (!f.reduce) {
        flag.wave(time);
        clouds.update(dt, time);
        cars.update(dt);
      }
      for (const g of ctx.mats.glow) g.mat.emissive.copy(f.glow).multiplyScalar(f.glowAmt * g.amt);
      return moving;
    },
    dispose() {
      const geos = new Set<THREE.BufferGeometry>();
      const mats = new Set<THREE.Material>();
      root.traverse(o => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          geos.add(m.geometry);
          (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => mats.add(x));
        }
      });
      geos.forEach(g => g.dispose());
      mats.forEach(m => m.dispose());
      ctx.mats.dispose();
      disposeTextures();
    },
  };
}
