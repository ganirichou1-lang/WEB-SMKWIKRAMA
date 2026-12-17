/*
 * Tekstur prosedural (digambar di <canvas>) untuk model kampus SMK Wikrama.
 * Semua warna diambil dari foto gedung asli: dinding krem & hijau limau,
 * balok oranye, roster putih, menara bata merah marun, atap genteng merah.
 */
import * as THREE from 'three';
import { PALETTE } from './palette';

const cache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('Canvas 2D tidak tersedia');
  return { c, g };
}

function toTexture(c: HTMLCanvasElement, color = true) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function cached(key: string, make: () => THREE.CanvasTexture) {
  let t = cache.get(key);
  if (!t) {
    t = make();
    cache.set(key, t);
  }
  return t;
}

/** Angka acak yang bisa diulang (supaya tekstur selalu sama). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shade(hex: string, amt: number) {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + amt)));
  return '#' + c.getHexString();
}

/* ------------------------------------------------------------------ */
/* Fasad: dua "bay" (jarak antar kolom) dengan jendela, pintu, roster   */
/* ------------------------------------------------------------------ */
export type FacadeKind = 'corridor' | 'outer';

function drawWindow(g: CanvasRenderingContext2D, m: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, panes: number) {
  // kusen cokelat tua
  g.fillStyle = PALETTE.frame;
  g.fillRect(x - 5, y - 5, w + 10, h + 10);
  // kaca
  const grad = g.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#3C4F57');
  grad.addColorStop(0.55, PALETTE.glass);
  grad.addColorStop(1, '#1E292E');
  g.fillStyle = grad;
  g.fillRect(x, y, w, h);
  // pantulan langit tipis
  g.fillStyle = 'rgba(210,230,235,0.16)';
  g.beginPath();
  g.moveTo(x, y + h * 0.55);
  g.lineTo(x + w * 0.45, y);
  g.lineTo(x + w * 0.62, y);
  g.lineTo(x, y + h * 0.85);
  g.closePath();
  g.fill();
  // mask emisif (jendela menyala)
  m.fillStyle = '#ffffff';
  m.fillRect(x, y, w, h);
  m.fillStyle = '#000000';
  // jalusi / ambang atas
  g.fillStyle = PALETTE.frame;
  const transom = y + h * 0.28;
  g.fillRect(x, transom - 3, w, 6);
  m.fillRect(x, transom - 3, w, 6);
  for (let i = 1; i < panes; i++) {
    const px = x + (w * i) / panes;
    g.fillRect(px - 3, y, 6, h);
    m.fillRect(px - 3, y, 6, h);
  }
}

function drawVents(g: CanvasRenderingContext2D, x: number, y: number, w: number, wall: string) {
  // deretan lubang ventilasi kecil di atas jendela
  const n = Math.max(3, Math.floor(w / 22));
  const step = w / n;
  g.fillStyle = shade(wall, -0.12);
  g.fillRect(x - 4, y - 4, w + 8, 22);
  g.fillStyle = '#3A3C36';
  for (let i = 0; i < n; i++) {
    g.fillRect(x + i * step + 4, y, step - 8, 14);
  }
}

/** Fasad dinding kelas. Tekstur mewakili 2 bay x 1 lantai (lihat FACADE_UNIT). */
export function facadeTextures(wall: string, kind: FacadeKind) {
  const key = `facade:${wall}:${kind}`;
  const mapKey = key + ':map';
  const maskKey = key + ':mask';
  if (cache.has(mapKey)) return { map: cache.get(mapKey)!, emissiveMap: cache.get(maskKey)! };

  const W = 512, H = 256;
  const { c, g } = makeCanvas(W, H);
  const { c: mc, g: m } = makeCanvas(W, H);
  m.fillStyle = '#000';
  m.fillRect(0, 0, W, H);

  // dinding dengan sedikit noda supaya tidak datar
  g.fillStyle = wall;
  g.fillRect(0, 0, W, H);
  const r = rng(wall.length * 97 + (kind === 'outer' ? 7 : 3));
  for (let i = 0; i < 140; i++) {
    g.fillStyle = `rgba(0,0,0,${0.015 + r() * 0.025})`;
    g.fillRect(r() * W, r() * H, 2 + r() * 10, 2 + r() * 6);
  }
  // lis bawah (plint keramik)
  g.fillStyle = shade(wall, -0.18);
  g.fillRect(0, H - 14, W, 14);

  if (kind === 'corridor') {
    // bay A: jendela besar
    drawVents(g, 36, 30, 184, wall);
    drawWindow(g, m, 36, 62, 184, 120, 3);
    // bay B: pintu kayu + jendela kecil
    drawVents(g, 292, 30, 190, wall);
    g.fillStyle = PALETTE.frame;
    g.fillRect(292, 58, 78, H - 58 - 14);
    g.fillStyle = PALETTE.door;
    g.fillRect(298, 64, 66, H - 64 - 14);
    g.fillStyle = 'rgba(0,0,0,0.18)';
    g.fillRect(304, 74, 54, 60);
    g.fillRect(304, 146, 54, 70);
    g.fillStyle = '#D9C27A';
    g.fillRect(350, 150, 6, 10);
    drawWindow(g, m, 392, 62, 90, 120, 2);
    // papan nama ruang kecil
    g.fillStyle = '#26292A';
    g.fillRect(300, 40, 60, 12);
  } else {
    drawVents(g, 30, 34, 196, wall);
    drawWindow(g, m, 30, 66, 196, 116, 4);
    drawVents(g, 286, 34, 196, wall);
    drawWindow(g, m, 286, 66, 196, 116, 4);
  }

  const map = toTexture(c, true);
  const emissiveMap = toTexture(mc, true);
  cache.set(mapKey, map);
  cache.set(maskKey, emissiveMap);
  return { map, emissiveMap };
}

/* ------------------------------------------------------------------ */
/* Roster (bata ventilasi putih) untuk pagar selasar                   */
/* ------------------------------------------------------------------ */
export function rosterTexture() {
  return cached('roster', () => {
    const W = 256, H = 128; // 1.6 m x 0.8 m
    const { c, g } = makeCanvas(W, H);
    g.fillStyle = '#E6E2D6';
    g.fillRect(0, 0, W, H);
    const cell = 32;
    for (let y = 0; y < H; y += cell) {
      for (let x = 0; x < W; x += cell) {
        g.fillStyle = '#F6F3EA';
        g.fillRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
        // lubang belah ketupat + empat lubang segitiga di sudut
        g.fillStyle = '#4B504C';
        g.beginPath();
        g.moveTo(x + cell / 2, y + 6);
        g.lineTo(x + cell - 6, y + cell / 2);
        g.lineTo(x + cell / 2, y + cell - 6);
        g.lineTo(x + 6, y + cell / 2);
        g.closePath();
        g.fill();
        g.fillStyle = '#F6F3EA';
        g.beginPath();
        g.arc(x + cell / 2, y + cell / 2, 4, 0, Math.PI * 2);
        g.fill();
      }
    }
    return toTexture(c);
  });
}

/* ------------------------------------------------------------------ */
/* Kerawang bata merah marun (menara tangga)                           */
/* ------------------------------------------------------------------ */
export function brickScreenTexture() {
  return cached('brickScreen', () => {
    const W = 256, H = 256; // 2 m x 2 m
    const { c, g } = makeCanvas(W, H);
    g.fillStyle = PALETTE.maroon;
    g.fillRect(0, 0, W, H);
    const r = rng(42);
    const bw = 32, bh = 16;
    for (let row = 0; row < H / bh; row++) {
      const off = row % 2 ? bw / 2 : 0;
      for (let col = -1; col < W / bw + 1; col++) {
        const x = col * bw + off, y = row * bh;
        g.fillStyle = shade(PALETTE.maroon, (r() - 0.5) * 0.08);
        g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
        // lubang kerawang di setiap bata kedua
        if ((row + col) % 2 === 0) {
          g.fillStyle = '#2A1412';
          g.fillRect(x + 9, y + 4, bw - 18, bh - 8);
        }
      }
    }
    return toTexture(c);
  });
}

/* ------------------------------------------------------------------ */
/* Batu alam abu-abu (dinding papan nama SMK WIKRAMA KOTA BOGOR)        */
/* ------------------------------------------------------------------ */
export function stoneTexture() {
  return cached('stone', () => {
    const W = 512, H = 512; // 2.5 m x 2.5 m
    const { c, g } = makeCanvas(W, H);
    g.fillStyle = '#4E4F4B';
    g.fillRect(0, 0, W, H);
    const r = rng(7);
    const cell = 44;
    for (let gy = -1; gy < H / cell + 1; gy++) {
      for (let gx = -1; gx < W / cell + 1; gx++) {
        const cx = gx * cell + cell / 2 + (r() - 0.5) * 18;
        const cy = gy * cell + cell / 2 + (r() - 0.5) * 18;
        const n = 6 + Math.floor(r() * 3);
        const base = 18 + r() * 10;
        const tone = 0.42 + r() * 0.2;
        const warm = r() * 0.05;
        g.fillStyle = `rgb(${Math.round(255 * (tone + warm))},${Math.round(255 * tone)},${Math.round(255 * (tone - warm * 0.5))})`;
        g.beginPath();
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2 + r() * 0.4;
          const rad = base * (0.75 + r() * 0.45);
          const px = cx + Math.cos(a) * rad * 1.25;
          const py = cy + Math.sin(a) * rad;
          if (k === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.35)';
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.08)';
        g.fillRect(cx - 6, cy - 8, 10, 4);
      }
    }
    return toTexture(c);
  });
}

/* ------------------------------------------------------------------ */
/* Genteng tanah liat                                                   */
/* ------------------------------------------------------------------ */
export function tileTexture(color: string) {
  return cached('tile:' + color, () => {
    const W = 128, H = 128; // 1.2 m x 1.2 m
    const { c, g } = makeCanvas(W, H);
    g.fillStyle = color;
    g.fillRect(0, 0, W, H);
    const r = rng(color.length * 13);
    const rowH = 16, tileW = 16;
    for (let row = 0; row < H / rowH; row++) {
      const off = row % 2 ? tileW / 2 : 0;
      for (let col = -1; col < W / tileW + 1; col++) {
        g.fillStyle = shade(color, (r() - 0.5) * 0.07);
        g.fillRect(col * tileW + off + 1, row * rowH, tileW - 2, rowH - 3);
      }
      g.fillStyle = 'rgba(40,10,8,0.45)';
      g.fillRect(0, row * rowH + rowH - 3, W, 3);
    }
    return toTexture(c);
  });
}

/* ------------------------------------------------------------------ */
/* Jendela kaca besar berkisi (menara tengah)                          */
/* ------------------------------------------------------------------ */
export function gridWindowTexture() {
  return cached('gridWindow', () => {
    const W = 256, H = 256;
    const { c, g } = makeCanvas(W, H);
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#4D6670');
    grad.addColorStop(1, '#22333A');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#F4F3EE';
    for (let i = 0; i <= 4; i++) {
      g.fillRect(0, (i * H) / 4 - 4, W, 8);
      g.fillRect((i * W) / 4 - 4, 0, 8, H);
    }
    return toTexture(c);
  });
}

/* ------------------------------------------------------------------ */
/* Lapangan olahraga: hijau, area kunci merah, garis putih             */
/* ------------------------------------------------------------------ */
export function courtTexture(lenM: number, widM: number) {
  return cached(`court:${lenM}x${widM}`, () => {
    const ppm = 32;
    const W = Math.round(lenM * ppm), H = Math.round(widM * ppm);
    const { c, g } = makeCanvas(W, H);
    const P = (m: number) => m * ppm;
    g.fillStyle = PALETTE.courtTeal;
    g.fillRect(0, 0, W, H);
    const inset = 1.2;
    const cw = lenM - inset * 2, ch = widM - inset * 2;
    g.fillStyle = PALETTE.courtGreen;
    g.fillRect(P(inset), P(inset), P(cw), P(ch));

    const midY = H / 2;
    const ends = [P(inset), P(lenM - inset)];
    ends.forEach((ex, i) => {
      const dir = i === 0 ? 1 : -1;
      const basket = ex + dir * P(1.6);
      // area tiga angka (merah)
      g.save();
      g.beginPath();
      g.rect(P(inset), P(inset), P(cw), P(ch));
      g.clip();
      g.fillStyle = PALETTE.courtRed;
      g.beginPath();
      g.moveTo(ex, midY - P(6.6));
      g.lineTo(basket, midY - P(6.6));
      g.arc(basket, midY, P(6.6), -Math.PI / 2, Math.PI / 2, dir < 0);
      g.lineTo(ex, midY + P(6.6));
      g.closePath();
      g.fill();
      g.restore();
      // kotak kunci (hijau kembali) dan lingkaran lemparan bebas
      g.fillStyle = PALETTE.courtGreen;
      const keyW = P(4.9), keyD = P(5.8);
      g.fillRect(dir > 0 ? ex : ex - keyD, midY - keyW / 2, keyD, keyW);
      g.strokeStyle = PALETTE.line;
      g.lineWidth = 4;
      g.strokeRect(dir > 0 ? ex : ex - keyD, midY - keyW / 2, keyD, keyW);
      g.beginPath();
      g.arc(ex + dir * keyD, midY, P(1.8), 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(ex, midY - P(6.6));
      g.lineTo(basket, midY - P(6.6));
      g.arc(basket, midY, P(6.6), -Math.PI / 2, Math.PI / 2, dir < 0);
      g.lineTo(ex, midY + P(6.6));
      g.stroke();
    });
    // lingkaran tengah merah
    g.fillStyle = PALETTE.courtRed;
    g.beginPath();
    g.arc(W / 2, midY, P(1.8), 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = PALETTE.line;
    g.lineWidth = 4;
    g.stroke();
    g.beginPath();
    g.moveTo(W / 2, P(inset));
    g.lineTo(W / 2, P(lenM - inset));
    g.moveTo(W / 2, P(inset));
    g.lineTo(W / 2, H - P(inset));
    g.stroke();
    g.lineWidth = 5;
    g.strokeRect(P(inset), P(inset), P(cw), P(ch));
    // sedikit noda aus
    const r = rng(5);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(255,255,255,${r() * 0.035})`;
      g.fillRect(r() * W, r() * H, 6 + r() * 30, 3 + r() * 10);
    }
    const t = toTexture(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

/* ------------------------------------------------------------------ */
/* Teks papan nama                                                      */
/* ------------------------------------------------------------------ */
type SignOpts = {
  w: number;
  h: number;
  bg?: string;
  lines: { text: string; size: number; color: string; y: number; weight?: string; spacing?: number }[];
  font?: string;
  ring?: boolean;
};

export function signTexture(key: string, o: SignOpts) {
  return cached('sign:' + key, () => {
    const { c, g } = makeCanvas(o.w, o.h);
    const draw = () => {
      g.clearRect(0, 0, o.w, o.h);
      if (o.bg) {
        g.fillStyle = o.bg;
        g.fillRect(0, 0, o.w, o.h);
      }
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (const l of o.lines) {
        g.font = `${l.weight ?? '700'} ${l.size}px ${o.font ?? '"Times New Roman", Times, serif'}`;
        const ctx = g as CanvasRenderingContext2D & { letterSpacing?: string };
        if ('letterSpacing' in ctx) ctx.letterSpacing = `${l.spacing ?? 0}px`;
        g.shadowColor = 'rgba(0,0,0,0.45)';
        g.shadowBlur = o.bg ? 0 : 6;
        g.shadowOffsetY = o.bg ? 0 : 3;
        g.fillStyle = l.color;
        g.fillText(l.text, o.w / 2 + (o.ring ? o.h * 0.22 : 0), l.y);
      }
      g.shadowBlur = 0;
      g.shadowOffsetY = 0;
      if (o.ring) {
        // lingkaran sederhana sebagai penanda (bukan logo resmi)
        const cx = o.h * 0.62, cy = o.h / 2, rad = o.h * 0.34;
        g.strokeStyle = '#E9E6DA';
        g.lineWidth = o.h * 0.06;
        g.beginPath();
        g.arc(cx, cy, rad, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = '#E9E6DA';
        g.font = `700 ${o.h * 0.34}px "Times New Roman", serif`;
        g.fillText('W', cx, cy + o.h * 0.02);
      }
      t.needsUpdate = true;
    };
    const t = toTexture(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    draw();
    if (typeof document !== 'undefined' && document.fonts?.ready) document.fonts.ready.then(draw);
    return t;
  });
}

/* ------------------------------------------------------------------ */
/* Bendera merah putih                                                  */
/* ------------------------------------------------------------------ */
export function flagTexture() {
  return cached('flag', () => {
    const { c, g } = makeCanvas(96, 64);
    g.fillStyle = '#D21F26';
    g.fillRect(0, 0, 96, 32);
    g.fillStyle = '#FAFAFA';
    g.fillRect(0, 32, 96, 32);
    const t = toTexture(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

export function disposeTextures() {
  cache.forEach(t => t.dispose());
  cache.clear();
}
