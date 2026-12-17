/*
 * Jembatan antara animasi scroll (GSAP, di DOM) dan scene 3D (React Three Fiber).
 * Sengaja berupa objek biasa yang diubah langsung: dibaca setiap frame oleh
 * useFrame tanpa memicu render ulang React.
 */

export type CamKF = { r: number; az: number; el: number; tx: number; ty: number; tz: number; ox: number; oy: number };
export const CAM_KEYS = ['r', 'az', 'el', 'tx', 'ty', 'tz', 'ox', 'oy'] as const;

type Frameloop = 'always' | 'demand' | 'never';

export const sceneStore = {
  status: 'idle' as 'idle' | 'ready' | 'failed',
  /** Tahun yang sedang ditampilkan gedung (0 = belum ada apa-apa). */
  year: 0,
  delayScale: 1,
  camGoal: { r: 260, az: 70, el: 40, tx: 3, ty: 20, tz: 4, ox: 0, oy: 0 } as CamKF,
  /** true = kamera langsung loncat ke camGoal pada frame berikutnya. */
  jump: true,
  camSpeed: 3.2,
  parallax: 1,
  /** Warna jendela jurusan yang sedang dibuka, atau null. */
  major: null as string | null,
  paused: false,
  setFrameloop: null as ((mode: Frameloop) => void) | null,
};

let resolveReady: () => void = () => {};
/** Selesai saat scene 3D sudah menggambar frame pertamanya (atau gagal dimuat). */
export const sceneReady = new Promise<void>(res => {
  resolveReady = res;
});

export function markSceneReady(ok: boolean) {
  if (sceneStore.status === 'idle') sceneStore.status = ok ? 'ready' : 'failed';
  resolveReady();
}

export function setCamera(kf: Partial<CamKF>) {
  Object.assign(sceneStore.camGoal, kf);
}

export function jumpCamera(kf: Partial<CamKF>) {
  setCamera(kf);
  sceneStore.jump = true;
}

/** Lensa menurut rasio layar: layar tegak (ponsel) memakai sudut lebih lebar dan kamera sedikit mundur. */
export function lensFor(aspect: number) {
  const over = Math.max(0, 1.25 - aspect);
  return { fov: Math.min(54, 35 + over * 26), rMul: 1 + over * 0.55 };
}

export function setPaused(v: boolean) {
  if (v === sceneStore.paused) return;
  sceneStore.paused = v;
  sceneStore.setFrameloop?.(v ? 'never' : 'always');
}
