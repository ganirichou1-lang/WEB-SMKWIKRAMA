/*
 * Elemen pendukung kampus: pohon, bendera, ring basket, payung taman atap,
 * menara pandang, kolam air mancur, gerbang, gedung putih "origami",
 * pulau diorama, awan, angkot hijau Bogor, dan bangunan masa lalu.
 */
import * as THREE from 'three';
import type { Ctx } from './ctx';
import { Builder, hipRoofGeo } from './geom';
import { PALETTE } from './palette';
import { scaleAll, scaleY } from './springs';
import { flagTexture, signTexture } from './textures';

/* ------------------------------------------------------------------ */
/* Geometri dasar yang dipakai ulang (selalu di-clone oleh Builder)     */
/* ------------------------------------------------------------------ */
const ICO = new THREE.IcosahedronGeometry(1, 0);
const ICO1 = new THREE.IcosahedronGeometry(1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 8);
const TRUNK = new THREE.CylinderGeometry(0.7, 1, 1, 7);
const CONE = new THREE.ConeGeometry(1, 1, 8);
const HEX = new THREE.CylinderGeometry(1, 1, 1, 6);
const UMB = new THREE.ConeGeometry(1, 1, 8, 1, true);
const TORUS = new THREE.TorusGeometry(0.23, 0.025, 6, 16);

export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Pt = [number, number];

/* ------------------------------------------------------------------ */
/* Pohon                                                                */
/* ------------------------------------------------------------------ */
export type TreeKind = 'slender' | 'round' | 'cone' | 'small';

export function treeInto(b: Builder, kind: TreeKind, s: number, leaf: string, seed: number, x = 0, y = 0, z = 0) {
  const r = rng(seed);
  if (kind === 'slender') {
    // pohon tinggi ramping di tepi lapangan (seperti di foto halaman sekolah)
    b.add('trunk', TRUNK, x, y + 4.6 * s, z, { sx: 0.24 * s, sy: 9.2 * s, sz: 0.24 * s });
    b.add(leaf, ICO, x - 0.3 * s, y + 7.2 * s, z + 0.2 * s, { sx: 1.9 * s, sy: 1.7 * s, sz: 1.9 * s, ry: r() * 3 });
    b.add(leaf, ICO, x, y + 9.2 * s, z, { sx: 2.2 * s, sy: 2.6 * s, sz: 2.2 * s, ry: r() * 3 });
    b.add(leaf, ICO, x + 0.3 * s, y + 11.6 * s, z - 0.2 * s, { sx: 1.5 * s, sy: 2.1 * s, sz: 1.5 * s, ry: r() * 3 });
  } else if (kind === 'round') {
    b.add('trunk', TRUNK, x, y + 1.7 * s, z, { sx: 0.34 * s, sy: 3.4 * s, sz: 0.34 * s });
    b.add(leaf, ICO, x, y + 5 * s, z, { sx: 3.1 * s, sy: 2.7 * s, sz: 3.1 * s, ry: r() * 3 });
    b.add(leaf, ICO, x + 1.5 * s, y + 6.2 * s, z + 0.7 * s, { sx: 2.3 * s, sy: 2.1 * s, sz: 2.3 * s, ry: r() * 3 });
    b.add(leaf, ICO, x - 1.6 * s, y + 5.7 * s, z - 0.9 * s, { sx: 2.1 * s, sy: 1.9 * s, sz: 2.1 * s, ry: r() * 3 });
  } else if (kind === 'cone') {
    b.add('trunk', TRUNK, x, y + 1.1 * s, z, { sx: 0.26 * s, sy: 2.2 * s, sz: 0.26 * s });
    b.add(leaf, CONE, x, y + 3.6 * s, z, { sx: 2.2 * s, sy: 4 * s, sz: 2.2 * s, ry: r() * 3 });
    b.add(leaf, CONE, x, y + 5.8 * s, z, { sx: 1.6 * s, sy: 3.2 * s, sz: 1.6 * s, ry: r() * 3 });
  } else {
    b.add('trunk', TRUNK, x, y + 0.6 * s, z, { sx: 0.13 * s, sy: 1.2 * s, sz: 0.13 * s });
    b.add(leaf, ICO, x, y + 1.9 * s, z, { sx: 1.15 * s, sy: 1.05 * s, sz: 1.15 * s, ry: r() * 3 });
  }
}

export function addTree(
  ctx: Ctx,
  parent: THREE.Object3D,
  x: number,
  z: number,
  o: { kind: TreeKind; s?: number; leaf?: 1 | 2 | 3; appear: number; vanish?: number; delay?: number; y?: number },
) {
  const seed = Math.round(Math.abs(x * 31.7 + z * 17.3)) + 3;
  const b = new Builder();
  treeInto(b, o.kind, o.s ?? 1, `leaf${o.leaf ?? (1 + (seed % 3))}`, seed);
  const g = ctx.make(b);
  g.position.set(x, o.y ?? 0, z);
  g.rotation.y = rng(seed)() * Math.PI * 2;
  parent.add(g);
  ctx.springs.add({ appear: o.appear, vanish: o.vanish, delay: o.delay ?? 0, k: 160, c: 12, apply: scaleAll(g) });
  return g;
}

/** Semak bulat kecil, digabung satu mesh per kelompok. */
export function bushesInto(b: Builder, pts: Pt[], y: number, size: number, seed: number) {
  const r = rng(seed);
  for (const [x, z] of pts) {
    const s = size * (0.75 + r() * 0.5);
    b.add('bush', ICO, x, y + s * 0.6, z, { sx: s, sy: s * 0.8, sz: s, ry: r() * 3 });
  }
}

/* ------------------------------------------------------------------ */
/* Bendera merah putih                                                  */
/* ------------------------------------------------------------------ */
export function addFlag(ctx: Ctx, parent: THREE.Object3D, x: number, z: number, appear: number, delay: number) {
  const g = new THREE.Group();
  const b = new Builder();
  b.box('paving', 1.6, 0.4, 1.6, 0, 0.2, 0);
  b.box('white', 1.1, 0.3, 1.1, 0, 0.55, 0);
  b.add('pole', CYL, 0, 6.3, 0, { sx: 0.08, sy: 11.6, sz: 0.08 });
  b.add('pole', ICO1, 0, 12.15, 0, { sx: 0.17, sy: 0.17, sz: 0.17 });
  g.add(ctx.make(b));

  const geo = new THREE.PlaneGeometry(2.4, 1.6, 16, 8);
  geo.translate(1.2, 0, 0);
  const base = Float32Array.from(geo.attributes.position.array as Float32Array);
  const mat = new THREE.MeshStandardMaterial({ map: flagTexture(), side: THREE.DoubleSide, roughness: 0.8 });
  const flag = new THREE.Mesh(geo, mat);
  flag.position.set(0.09, 11.1, 0);
  g.add(flag);
  g.position.set(x, 0, z);
  parent.add(g);
  ctx.springs.add({ appear, delay, k: 150, c: 13, apply: scaleY(g) });

  return {
    wave(time: number) {
      if (!g.visible) return;
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const amp = (bx / 2.4) * 0.26;
        arr[i * 3 + 2] = Math.sin(bx * 2.4 - time * 5) * amp + Math.sin(by * 1.6 + time * 3) * amp * 0.25;
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}

/* ------------------------------------------------------------------ */
/* Lapangan: ring basket + gawang futsal                                */
/* ------------------------------------------------------------------ */
export function hoopInto(b: Builder, x: number, z: number, dir: 1 | -1) {
  // dir = arah papan menghadap (+x atau -x)
  const px = x - dir * 1.3;
  b.box('pole', 0.22, 3.6, 0.22, px, 1.8, z);
  b.box('pole', 1.2, 0.16, 0.16, x - dir * 0.7, 3.4, z);
  b.box('white', 0.08, 1.05, 1.8, x, 3.55, z);
  b.box('orange', 0.09, 0.46, 0.6, x + dir * 0.01, 3.4, z);
  b.add('orange', TORUS, x + dir * 0.3, 3.05, z, { rx: Math.PI / 2 });
  // gawang futsal di bawah ring
  const gx = x + dir * 0.4;
  for (const sz of [-1, 1]) b.box('white', 0.1, 2, 0.1, gx, 1, z + sz * 1.5);
  b.box('white', 0.1, 0.1, 3.1, gx, 2, z);
  for (const sz of [-1, 1]) b.box('white', 0.9, 0.06, 0.06, gx - dir * 0.45, 0.06, z + sz * 1.5);
}

/* ------------------------------------------------------------------ */
/* Taman atap: payung hijau, pergola putih, pot tanaman                 */
/* ------------------------------------------------------------------ */
export function umbrellaInto(b: Builder, x: number, y: number, z: number, s = 1) {
  b.box('pole', 0.07, 2.3 * s, 0.07, x, y + 1.15 * s, z);
  b.add('umbrella', UMB, x, y + 2.35 * s, z, { sx: 1.45 * s, sy: 0.55 * s, sz: 1.45 * s, ry: 0.2 });
  b.add('white', HEX, x, y + 0.72, z, { sx: 0.55, sy: 0.06, sz: 0.55 });
  b.box('white', 0.08, 0.7, 0.08, x, y + 0.35, z);
}

export function pergolaInto(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h = 2.7) {
  const nx = Math.max(2, Math.round((x1 - x0) / 3) + 1);
  const nz = Math.max(2, Math.round((z1 - z0) / 3) + 1);
  for (let i = 0; i < nx; i++) {
    for (let k = 0; k < nz; k++) {
      const px = x0 + ((x1 - x0) * i) / (nx - 1);
      const pz = z0 + ((z1 - z0) * k) / (nz - 1);
      b.box('white', 0.16, h, 0.16, px, y + h / 2, pz);
    }
  }
  for (let k = 0; k < nz; k++) b.box('white', x1 - x0 + 0.4, 0.16, 0.14, (x0 + x1) / 2, y + h, z0 + ((z1 - z0) * k) / (nz - 1));
  const rafters = Math.round((x1 - x0) / 0.7);
  for (let i = 0; i <= rafters; i++) b.box('white', 0.08, 0.12, z1 - z0 + 0.5, x0 + ((x1 - x0) * i) / rafters, y + h + 0.14, (z0 + z1) / 2);
  // atap polikarbonat tipis
  b.box('slab', x1 - x0 + 0.5, 0.04, z1 - z0 + 0.6, (x0 + x1) / 2, y + h + 0.24, (z0 + z1) / 2);
}

export function planterRowInto(b: Builder, x0: number, x1: number, z: number, y: number, seed: number) {
  const n = Math.max(1, Math.round((x1 - x0) / 2.2));
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const cx = x0 + ((x1 - x0) * (i + 0.5)) / n;
    b.box('planter', 1.7, 0.45, 0.7, cx, y + 0.22, z);
    for (let j = 0; j < 3; j++) {
      const s = 0.32 + r() * 0.16;
      b.add('bush', ICO, cx - 0.55 + j * 0.55, y + 0.55 + s * 0.5, z + (r() - 0.5) * 0.2, { sx: s, sy: s, sz: s, ry: r() * 3 });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Menara pandang: tiang oranye + atap piramida merah                   */
/* ------------------------------------------------------------------ */
export function lookoutInto(b: Builder, x: number, y: number, z: number) {
  const w = 3.8;
  const h = 3.1;
  b.box('slab', w + 0.6, 0.3, w + 0.6, x, y + 0.15, z);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('orange', 0.32, h, 0.32, x + (sx * w) / 2, y + 0.3 + h / 2, z + (sz * w) / 2);
  b.box('orange', w + 0.5, 0.34, w + 0.5, x, y + 0.3 + h, z);
  const rg = hipRoofGeo(w + 2, w + 2, 2.1, 1.2);
  b.add(`roof:${PALETTE.roof}`, rg, x, y + 0.47 + h, z);
  rg.dispose();
  // pagar setinggi dada di tiga sisi
  b.box('roster', w, 0.9, 0.1, x, y + 0.75, z - w / 2, { unitU: 1.6, unitV: 0.8 });
  for (const sx of [-1, 1]) b.box('roster', 0.1, 0.9, w, x + (sx * w) / 2, y + 0.75, z, { unitU: 1.6, unitV: 0.8 });
  b.box('orange', w + 0.3, 0.1, 0.2, x, y + 1.25, z - w / 2);
  for (const sx of [-1, 1]) b.box('orange', 0.2, 0.1, w + 0.3, x + (sx * w) / 2, y + 1.25, z);
}

/* ------------------------------------------------------------------ */
/* Kolam air mancur bersudut (biru)                                     */
/* ------------------------------------------------------------------ */
export function fountainInto(b: Builder, x: number, z: number) {
  b.add('white', HEX, x, 0.35, z, { sx: 2.6, sy: 0.7, sz: 2.6, ry: 0.3 });
  b.add('water', HEX, x, 0.66, z, { sx: 2.3, sy: 0.06, sz: 2.3, ry: 0.3 });
  b.box('tank', 0.9, 2.4, 0.9, x, 1.4, z, { rx: 0.25, rz: 0.35, ry: 0.4 });
  b.box('tank', 0.6, 1.6, 0.6, x + 0.9, 1.0, z - 0.5, { rx: -0.3, rz: -0.2 });
  b.box('white', 0.5, 1.1, 0.5, x - 0.8, 0.8, z + 0.6, { rz: 0.4 });
}

/* ------------------------------------------------------------------ */
/* Papan nama                                                           */
/* ------------------------------------------------------------------ */
export function signPlane(key: string, w: number, h: number, opts: Parameters<typeof signTexture>[1]) {
  const tex = signTexture(key, opts);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: !opts.bg,
    roughness: 0.7,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.receiveShadow = true;
  return mesh;
}

/* ------------------------------------------------------------------ */
/* Gedung putih bersudut ("origami") di sayap timur laut                */
/* ------------------------------------------------------------------ */
/**
 * Menyambung beberapa penampang (z, y) di sepanjang sumbu x menjadi bidang
 * bersegi (flat shading). Sisi yang dipilih `isGlass` dipisah ke geometri kaca.
 */
export function loftGeo(sections: { x: number; pts: Pt[] }[], isGlass: (span: number, edge: number) => boolean = () => false) {
  const solid: number[] = [];
  const glass: number[] = [];
  const push = (arr: number[], x: number, p: Pt) => arr.push(x, p[1], p[0]);
  for (let s = 0; s < sections.length - 1; s++) {
    const A = sections[s];
    const B = sections[s + 1];
    const n = A.pts.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const arr = isGlass(s, i) ? glass : solid;
      push(arr, A.x, A.pts[i]);
      push(arr, B.x, B.pts[i]);
      push(arr, B.x, B.pts[j]);
      push(arr, A.x, A.pts[i]);
      push(arr, B.x, B.pts[j]);
      push(arr, A.x, A.pts[j]);
    }
  }
  for (const sec of [sections[0], sections[sections.length - 1]]) {
    const contour = sec.pts.map(p => new THREE.Vector2(p[0], p[1]));
    const tris = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const t of tris) for (const k of t) push(solid, sec.x, sec.pts[k]);
  }
  const make = (pos: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
    g.computeVertexNormals();
    return g;
  };
  return { solid: make(solid), glass: make(glass) };
}

/*
 * Penampang gedung putih. Muka depan dibuat "melipat": penampang A dan B
 * bergantian (titik 4-5 maju-mundur), sehingga bidang di antaranya menjadi
 * segitiga zigzag seperti kertas origami. Sisi 2-3 = pita kaca hitam bawah.
 */
const FOLD_A: Pt[] = [[-5.9, 0], [5.9, 0], [6.4, 2.6], [6.6, 3.4], [7.8, 5.3], [4.8, 7.3], [-3.0, 7.8], [-6.3, 5.6], [-6.1, 1.6]];
const FOLD_B: Pt[] = [[-5.9, 0], [5.9, 0], [6.4, 2.6], [6.6, 3.4], [5.9, 6.2], [3.8, 7.8], [-2.4, 8.1], [-5.9, 6.0], [-6.1, 1.6]];

export function crownInto(b: Builder, L: number, D: number) {
  const k = D / 11;
  const sc = (P: Pt[], sz = 1, sy = 1, oz = 0, oy = 0): Pt[] => P.map(([z, y]) => [z * k * sz + oz, y * sy + oy]);
  const x0 = -L / 2;
  const a = x0 + 2.2;
  const e = L / 2 - 2.2;
  const n = 7;
  const sections = [{ x: x0 - 3.6, pts: sc(FOLD_A, 0.16, 0.26, 2.4, 5.4) }]; // ujung runcing ke barat
  for (let i = 0; i <= n; i++) sections.push({ x: a + ((e - a) * i) / n, pts: sc(i % 2 ? FOLD_B : FOLD_A) });
  sections.push({ x: L / 2 + 0.8, pts: sc(FOLD_B, 0.88, 0.84) });
  const last = sections.length - 2;
  const { solid, glass } = loftGeo(sections, (span, edge) => {
    if (span === 0) return edge === 3 || edge === 4; // celah hitam di ujung runcing
    if (span === last) return false;
    if (edge === 2) return true; // pita kaca bawah menerus
    if (edge === 4) return span % 2 === 1; // lipatan gelap berselang-seling
    if (edge === 7) return span % 3 === 0;
    return false;
  });
  const y0 = 0.45;
  b.add('crown', solid, 0, y0, 0);
  b.add('glassDark', glass, 0, y0, 0);
  solid.dispose();
  glass.dispose();
  // lis oranye di kaki mahkota
  b.box('orange', L + 0.4, 0.45, D + 0.5, 0, 0.22, 0);
}

/* ------------------------------------------------------------------ */
/* Pulau diorama (persegi panjang bersudut bulat, makin ke bawah mengecil) */
/* ------------------------------------------------------------------ */
function roundedRect(w: number, d: number, r: number, seg = 8): Pt[] {
  const pts: Pt[] = [];
  const corners: [number, number, number][] = [
    [w / 2 - r, d / 2 - r, 0],
    [-w / 2 + r, d / 2 - r, Math.PI / 2],
    [-w / 2 + r, -d / 2 + r, Math.PI],
    [w / 2 - r, -d / 2 + r, (Math.PI * 3) / 2],
  ];
  for (const [cx, cz, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
  }
  return pts;
}

function ringSide(top: Pt[], yT: number, bot: Pt[], yB: number) {
  const pos: number[] = [];
  const n = top.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    pos.push(top[i][0], yT, top[i][1], bot[i][0], yB, bot[i][1], bot[j][0], yB, bot[j][1]);
    pos.push(top[i][0], yT, top[i][1], bot[j][0], yB, bot[j][1], top[j][0], yT, top[j][1]);
  }
  return finishOutward(pos, yT * 0.5 + yB * 0.5);
}

function cap(pts: Pt[], y: number) {
  const contour = pts.map(p => new THREE.Vector2(p[0], p[1]));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  const pos: number[] = [];
  for (const t of tris) for (const k of t) pos.push(pts[k][0], y, pts[k][1]);
  return finishOutward(pos, y < -1 ? y + 50 : y - 50);
}

/** Membalik segitiga yang menghadap ke dalam (relatif ke titik pusat). */
function finishOutward(pos: number[], cy: number) {
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const n = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  for (let i = 0; i < pos.length; i += 9) {
    a.fromArray(pos, i);
    b.fromArray(pos, i + 3);
    c.fromArray(pos, i + 6);
    n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a));
    const cx = (a.x + b.x + c.x) / 3;
    const cyy = (a.y + b.y + c.y) / 3 - cy;
    const cz = (a.z + b.z + c.z) / 3;
    if (n.x * cx + n.y * cyy + n.z * cz < 0) {
      for (let k = 0; k < 3; k++) {
        const t = pos[i + 3 + k];
        pos[i + 3 + k] = pos[i + 6 + k];
        pos[i + 6 + k] = t;
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  return g;
}

export function islandInto(b: Builder, W: number, D: number, R: number) {
  const top = roundedRect(W, D, R, 10);
  const scale = (pts: Pt[], sx: number, sz: number): Pt[] => pts.map(([x, z]) => [x * sx, z * sz]);
  const mid = scale(top, (W / 2 - 1.2) / (W / 2), (D / 2 - 1.2) / (D / 2));
  const low = scale(top, 0.66, 0.52);
  const parts: [string, THREE.BufferGeometry][] = [
    ['grass', cap(top, 0)],
    ['grass', ringSide(top, 0, top, -0.9)],
    ['soil', ringSide(top, -0.9, mid, -6.5)],
    ['soilDark', ringSide(mid, -6.5, low, -15)],
    ['soilDark', cap(low, -15)],
  ];
  for (const [key, g] of parts) {
    b.add(key, g);
    g.dispose();
  }
}

/* ------------------------------------------------------------------ */
/* Awan                                                                 */
/* ------------------------------------------------------------------ */
export function makeClouds(ctx: Ctx, parent: THREE.Object3D, cx: number, cz: number) {
  const r = rng(11);
  const defs: { rad: number; y: number; size: number; ang: number; speed: number }[] = [];
  for (let i = 0; i < 11; i++) {
    defs.push({ rad: 74 + r() * 36, y: -22 + r() * 7, size: 6 + r() * 4, ang: (i / 11) * Math.PI * 2, speed: 0.012 * (i % 2 ? 1 : 0.8) });
  }
  for (let i = 0; i < 8; i++) {
    defs.push({ rad: 360 + r() * 90, y: 20 + r() * 45, size: 20 + r() * 12, ang: (i / 8) * Math.PI * 2 + 0.3, speed: 0.003 });
  }
  const list = defs.map((d, i) => {
    const b = new Builder();
    const n = 3 + (i % 3);
    for (let j = 0; j < n; j++) {
      const s = d.size * (0.75 + r() * 0.35);
      b.add('cloud', ICO1, (j - (n - 1) / 2) * d.size * 1.25, r() * 0.4 * d.size, (r() - 0.5) * 0.8 * d.size, {
        sx: s,
        sy: s * 0.6,
        sz: s,
      });
    }
    const g = ctx.make(b);
    g.traverse(o => {
      o.castShadow = false;
      o.receiveShadow = false;
    });
    parent.add(g);
    ctx.springs.add({ appear: 1, delay: 0.6 + i * 0.08, k: 90, c: 12, apply: scaleAll(g) });
    return { g, ...d };
  });
  const place = (time: number) => {
    list.forEach((c, i) => {
      c.g.position.set(cx + Math.cos(c.ang) * c.rad, c.y + Math.sin(time * 0.4 + i) * 0.6, cz + Math.sin(c.ang) * c.rad);
      c.g.rotation.y = -c.ang;
    });
  };
  place(0);
  return {
    update(dt: number, time: number) {
      for (const c of list) c.ang += c.speed * dt;
      place(time);
    },
  };
}

/* ------------------------------------------------------------------ */
/* Angkot hijau di Jalan Raya Wangun                                    */
/* ------------------------------------------------------------------ */
export function makeAngkots(ctx: Ctx, parent: THREE.Object3D, z0: number, x0: number, x1: number) {
  const b = new Builder();
  b.box('angkot', 4.2, 1.5, 1.7, 0, 1.05, 0);
  b.box('angkot', 1.1, 0.9, 1.66, 2.45, 0.75, 0);
  b.box('glass', 3.3, 0.55, 1.74, -0.3, 1.45, 0);
  b.box('glass', 0.06, 0.6, 1.5, 2.12, 1.4, 0, { rz: -0.35 });
  b.box('white', 4.24, 0.12, 1.74, 0, 0.95, 0);
  b.box('slab', 4.3, 0.06, 1.75, 0, 1.82, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add('black', CYL, sx * 1.4, 0.34, sz * 0.82, { rx: Math.PI / 2, sx: 0.34, sy: 0.2, sz: 0.34 });
  const proto = ctx.make(b);
  proto.traverse(o => (o.castShadow = false));
  const cars = [
    { x: x0 + 12, lane: 1.9, speed: 7 },
    { x: x0 + 58, lane: -1.9, speed: -6 },
    { x: x0 + 86, lane: 1.9, speed: 7.5 },
  ].map((c, i) => {
    const g = i === 0 ? proto : proto.clone();
    g.position.set(c.x, 0.08, z0 + c.lane);
    g.rotation.y = c.speed > 0 ? 0 : Math.PI;
    parent.add(g);
    ctx.springs.add({ appear: 1, delay: 0.9 + i * 0.15, k: 140, c: 13, apply: scaleAll(g) });
    return { g, ...c };
  });
  return {
    update(dt: number) {
      for (const c of cars) {
        c.x += c.speed * dt;
        if (c.x > x1) c.x = x0;
        if (c.x < x0) c.x = x1;
        c.g.position.x = c.x;
      }
    },
  };
}

/* ------------------------------------------------------------------ */
/* Masa lalu: gudang KUD (1996) dan Villa Andhika (1998)                 */
/* ------------------------------------------------------------------ */
export function gudangInto(b: Builder) {
  const w = 9;
  const d = 6.3;
  const h = 3.6;
  const rise = 1.7;
  const over = 0.45;
  b.box('old', w, h, d, 0, h / 2, 0);
  const sh = new THREE.Shape();
  sh.moveTo(-d / 2, 0);
  sh.lineTo(d / 2, 0);
  sh.lineTo(0, rise);
  sh.closePath();
  const gg = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false });
  gg.translate(0, 0, -w / 2);
  gg.rotateY(Math.PI / 2);
  b.add('old', gg, 0, h, 0);
  gg.dispose();
  const run = d / 2 + over;
  const th = Math.atan(rise / (d / 2));
  const len = run / Math.cos(th);
  for (const sgn of [1, -1]) {
    b.box('zinc', w + 0.8, 0.12, len, 0, h + rise - (run * Math.tan(th)) / 2 + 0.08, (sgn * run) / 2, { rx: sgn * th });
  }
  b.box('zincDark', 3.4, 2.6, 0.1, 0, 1.3, d / 2 + 0.05);
  for (let i = 0; i < 6; i++) b.box('zinc', 3.4, 0.05, 0.05, 0, 0.3 + i * 0.4, d / 2 + 0.12);
  b.box('glass', 1.3, 0.9, 0.1, -3, 2, d / 2 + 0.05);
  b.box('glass', 1.3, 0.9, 0.1, 3, 2, d / 2 + 0.05);
}

export function villaInto(b: Builder) {
  b.box('villa', 6.4, 3.1, 5.2, 0, 1.55, 0);
  const rg = hipRoofGeo(7.6, 6.4, 2.1, 1.2);
  b.add('roof:#B4532E', rg, 0, 3.1, 0);
  rg.dispose();
  b.box('zincDark', 2.9, 2.3, 0.1, -1.2, 1.15, 2.65);
  for (let i = 0; i < 5; i++) b.box('zinc', 2.9, 0.05, 0.05, -1.2, 0.4 + i * 0.45, 2.72);
  b.box('glass', 1.4, 1.1, 0.1, 1.8, 1.7, 2.65);
  b.box('frame', 1.6, 0.12, 0.14, 1.8, 2.3, 2.66);
}
