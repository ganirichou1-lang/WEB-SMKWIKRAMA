/*
 * Utilitas geometri: kotak dengan UV berskala dunia (tekstur berulang rapi),
 * atap perisai (hip roof), dan Builder yang menggabungkan banyak kotak
 * menjadi sedikit mesh per material supaya ringan dirender.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** BoxGeometry dengan UV diskalakan per meter: 1 ulangan tekstur = unitU x unitV meter. */
export function boxGeo(w: number, h: number, d: number, unitU = 0, unitV = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (unitU > 0) {
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const uV = unitV || unitU;
    // urutan muka BoxGeometry: +x, -x, +y, -y, +z, -z
    const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) {
      for (let k = 0; k < 4; k++) {
        const i = f * 4 + k;
        uv.setXY(i, (uv.getX(i) * dims[f][0]) / unitU, (uv.getY(i) * dims[f][1]) / uV);
      }
    }
    uv.needsUpdate = true;
  }
  return g;
}

/**
 * Atap perisai (limasan). Bubungan memanjang searah sisi terpanjang.
 * Alas di y = 0, puncak di y = h. Jika w == d hasilnya atap piramida.
 */
export function hipRoofGeo(w: number, d: number, h: number, unit = 1.2) {
  const alongX = w >= d;
  const L = alongX ? w : d; // panjang
  const S = alongX ? d : w; // lebar
  const ridge = Math.max(0, L - S) / 2;
  // koordinat lokal: a = arah panjang, b = arah lebar
  const e = [
    [-L / 2, -S / 2],
    [L / 2, -S / 2],
    [L / 2, S / 2],
    [-L / 2, S / 2],
  ];
  const r1 = [-ridge, 0];
  const r2 = [ridge, 0];
  const pos: number[] = [];
  const uv: number[] = [];
  const slope = Math.hypot(S / 2, h);
  const map = (a: number, b: number, y: number) => (alongX ? [a, y, b] : [b, y, a]);
  const tri = (p: number[][], uvs: number[][]) => {
    for (let i = 0; i < 3; i++) {
      pos.push(...map(p[i][0], p[i][1], p[i][2]));
      uv.push(uvs[i][0] / unit, uvs[i][1] / unit);
    }
  };
  // sisi panjang depan (b = +S/2) dan belakang (b = -S/2): trapesium
  for (const side of [1, -1]) {
    const E1 = [e[side > 0 ? 3 : 1][0], e[side > 0 ? 3 : 1][1], 0];
    const E2 = [e[side > 0 ? 2 : 0][0], e[side > 0 ? 2 : 0][1], 0];
    const R1 = [side > 0 ? r1[0] : r2[0], 0, h];
    const R2 = [side > 0 ? r2[0] : r1[0], 0, h];
    const u = (p: number[]) => [p[0] * side, p[2] > 0 ? slope : 0];
    if (side > 0) {
      tri([E1, E2, R2], [u(E1), u(E2), u(R2)]);
      if (ridge > 0) tri([E1, R2, R1], [u(E1), u(R2), u(R1)]);
    } else {
      tri([E1, E2, R2], [u(E1), u(E2), u(R2)]);
      if (ridge > 0) tri([E1, R2, R1], [u(E1), u(R2), u(R1)]);
    }
  }
  // ujung: segitiga
  for (const end of [1, -1]) {
    const E1 = end > 0 ? [L / 2, S / 2, 0] : [-L / 2, -S / 2, 0];
    const E2 = end > 0 ? [L / 2, -S / 2, 0] : [-L / 2, S / 2, 0];
    const R = end > 0 ? [r2[0], 0, h] : [r1[0], 0, h];
    const slopeEnd = Math.hypot(L / 2 - ridge, h);
    const u = (p: number[]) => [p[1] * end, p[2] > 0 ? slopeEnd : 0];
    tri([E1, E2, R], [u(E1), u(E2), u(R)]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  // pastikan semua muka menghadap keluar
  const n = g.attributes.normal as THREE.BufferAttribute;
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
    const cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const ny = n.getY(i);
    const out = cx * n.getX(i) + cz * n.getZ(i);
    if (ny < 0 || out < -1e-6) {
      // balik urutan verteks segitiga ini
      for (const attr of [p, g.attributes.uv as THREE.BufferAttribute]) {
        const size = attr.itemSize;
        for (let k = 0; k < size; k++) {
          const a = attr.array[(i + 1) * size + k];
          (attr.array as Float32Array)[(i + 1) * size + k] = attr.array[(i + 2) * size + k];
          (attr.array as Float32Array)[(i + 2) * size + k] = a;
        }
      }
    }
  }
  g.computeVertexNormals();
  return g;
}

type AddOpts = { rx?: number; ry?: number; rz?: number; sx?: number; sy?: number; sz?: number };

/** Mengumpulkan geometri per kunci material lalu menggabungkannya. */
export class Builder {
  private buckets = new Map<string, THREE.BufferGeometry[]>();
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();

  add(key: string, geo: THREE.BufferGeometry, x = 0, y = 0, z = 0, o: AddOpts = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    this.e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
    this.q.setFromEuler(this.e);
    this.p.set(x, y, z);
    this.s.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1);
    this.m.compose(this.p, this.q, this.s);
    g.applyMatrix4(this.m);
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
    }
    g.clearGroups();
    let list = this.buckets.get(key);
    if (!list) {
      list = [];
      this.buckets.set(key, list);
    }
    list.push(g);
    return this;
  }

  box(key: string, w: number, h: number, d: number, x: number, y: number, z: number, o: AddOpts & { unitU?: number; unitV?: number } = {}) {
    const g = boxGeo(w, h, d, o.unitU ?? 0, o.unitV ?? 0);
    this.add(key, g, x, y, z, o);
    g.dispose();
    return this;
  }

  get empty() {
    return this.buckets.size === 0;
  }

  build(getMat: (key: string) => THREE.Material, noShadow: Set<string>) {
    const group = new THREE.Group();
    for (const [key, list] of this.buckets) {
      const merged = mergeGeometries(list, false);
      list.forEach(g => g.dispose());
      if (!merged) continue;
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, getMat(key));
      mesh.castShadow = !noShadow.has(key);
      mesh.receiveShadow = true;
      mesh.name = key;
      group.add(mesh);
    }
    this.buckets.clear();
    return group;
  }
}
