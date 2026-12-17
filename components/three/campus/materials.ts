/*
 * Registri material. Kunci string (misal "facade:cream:corridor" atau
 * "roof:#A3402F") dibuat sekali lalu dipakai bersama oleh semua mesh.
 */
import * as THREE from 'three';
import { PALETTE, type WallColor } from './palette';
import {
  brickScreenTexture,
  courtTexture,
  facadeTextures,
  gridWindowTexture,
  rosterTexture,
  stoneTexture,
  tileTexture,
  type FacadeKind,
} from './textures';

type Std = THREE.MeshStandardMaterialParameters;

const SIMPLE: Record<string, [string, Std?]> = {
  slab: [PALETTE.slab],
  orange: [PALETTE.orange, { roughness: 0.7 }],
  orangeDeep: [PALETTE.orangeDeep, { roughness: 0.7 }],
  white: [PALETTE.white, { roughness: 0.6 }],
  crown: ['#F3F3EF', { roughness: 0.45, side: THREE.DoubleSide }],
  black: [PALETTE.black, { roughness: 0.55, metalness: 0.15 }],
  iron: ['#262828', { roughness: 0.5, metalness: 0.3 }],
  glass: [PALETTE.glass, { roughness: 0.2, metalness: 0.25 }],
  steps: [PALETTE.steps, { roughness: 0.6 }],
  redFloor: ['#A24C40', { roughness: 0.85 }],
  water: [PALETTE.water, { roughness: 0.12, metalness: 0.1 }],
  paving: [PALETTE.paving, { roughness: 0.95 }],
  pavingDark: [PALETTE.pavingDark, { roughness: 0.95 }],
  asphalt: [PALETTE.asphalt, { roughness: 0.95 }],
  grass: [PALETTE.grass, { roughness: 1 }],
  soil: [PALETTE.soil, { roughness: 1 }],
  soilDark: [PALETTE.soilDark, { roughness: 1 }],
  trunk: [PALETTE.trunk, { roughness: 1 }],
  leaf1: [PALETTE.leaf1, { roughness: 0.9, flatShading: true }],
  leaf2: [PALETTE.leaf2, { roughness: 0.9, flatShading: true }],
  leaf3: [PALETTE.leaf3, { roughness: 0.9, flatShading: true }],
  bush: ['#4F9F55', { roughness: 0.9, flatShading: true }],
  umbrella: [PALETTE.umbrella, { roughness: 0.7, side: THREE.DoubleSide, flatShading: true }],
  cloud: [PALETTE.cloud, { roughness: 1, flatShading: true }],
  wood: [PALETTE.wood, { roughness: 0.8 }],
  frame: [PALETTE.frame, { roughness: 0.8 }],
  door: [PALETTE.door, { roughness: 0.7 }],
  maroon: [PALETTE.maroon, { roughness: 0.85 }],
  roofBrown: [PALETTE.roofBrown, { roughness: 0.9 }],
  line: [PALETTE.line, { roughness: 0.9 }],
  curb: [PALETTE.courtRed, { roughness: 0.8 }],
  yellow: ['#E3BE3E', { roughness: 0.8 }],
  pole: ['#D9DDE0', { roughness: 0.35, metalness: 0.25 }],
  zinc: ['#A3ADB2', { roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }],
  zincDark: ['#6C767C', { roughness: 0.5, metalness: 0.25 }],
  old: ['#CDC4B1', { roughness: 1 }],
  villa: ['#F1E7D3', { roughness: 0.95 }],
  tank: ['#2F7FB8', { roughness: 0.5 }],
  planter: ['#9C7A58', { roughness: 0.95 }],
  deck: ['#D8D4C7', { roughness: 0.9 }],
  houseA: ['#ECE6D6', { roughness: 0.95 }],
  houseB: ['#E3D9BE', { roughness: 0.95 }],
  houseC: ['#D9E0D4', { roughness: 0.95 }],
  stoneDark: [PALETTE.stoneDark, { roughness: 0.95 }],
  angkot: ['#2F9A57', { roughness: 0.5 }],
};

/** Material yang tidak perlu ikut menghasilkan bayangan (lantai tipis, garis, air). */
const NO_SHADOW = [
  'court', 'paving', 'pavingDark', 'asphalt', 'grass', 'line', 'water', 'redFloor',
  'curb', 'yellow', 'deck', 'glass', 'cloud', 'soil', 'soilDark',
];

export class Materials {
  private map = new Map<string, THREE.Material>();
  /** Material yang jendelanya menyala saat jurusan dipilih. */
  readonly glow: { mat: THREE.MeshStandardMaterial; amt: number }[] = [];
  readonly noShadow = new Set<string>(NO_SHADOW);

  get = (key: string): THREE.Material => {
    let m = this.map.get(key);
    if (!m) {
      m = this.create(key);
      this.map.set(key, m);
    }
    return m;
  };

  private create(key: string): THREE.Material {
    const [kind, a, b] = key.split(':');
    switch (kind) {
      case 'facade': {
        const t = facadeTextures(PALETTE[a as WallColor], b as FacadeKind);
        const m = new THREE.MeshStandardMaterial({
          map: t.map,
          emissiveMap: t.emissiveMap,
          emissive: new THREE.Color(0x000000),
          roughness: 0.85,
        });
        this.glow.push({ mat: m, amt: b === 'corridor' ? 1.05 : 0.8 });
        return m;
      }
      case 'wall':
        return new THREE.MeshStandardMaterial({ color: PALETTE[a as WallColor], roughness: 0.9 });
      case 'roof':
        return new THREE.MeshStandardMaterial({ map: tileTexture(a), roughness: 0.8, side: THREE.DoubleSide });
      case 'roster':
        return new THREE.MeshStandardMaterial({ map: rosterTexture(), roughness: 0.9 });
      case 'stone':
        return new THREE.MeshStandardMaterial({ map: stoneTexture(), roughness: 0.95 });
      case 'brick':
        return new THREE.MeshStandardMaterial({ map: brickScreenTexture(), roughness: 0.9 });
      case 'gridWin':
        return new THREE.MeshStandardMaterial({ map: gridWindowTexture(), roughness: 0.3, metalness: 0.1 });
      case 'court':
        return new THREE.MeshStandardMaterial({ map: courtTexture(32, 20), roughness: 0.92 });
      case 'glassDark': {
        const m = new THREE.MeshStandardMaterial({
          color: '#1B2428',
          roughness: 0.18,
          metalness: 0.3,
          emissive: new THREE.Color(0x000000),
        });
        this.glow.push({ mat: m, amt: 0.55 });
        return m;
      }
      default: {
        const def = SIMPLE[key];
        if (!def) {
          console.warn('[campus] material tidak dikenal:', key);
          return new THREE.MeshStandardMaterial({ color: '#ff00ff' });
        }
        return new THREE.MeshStandardMaterial({ color: def[0], roughness: 0.88, metalness: 0, ...(def[1] ?? {}) });
      }
    }
  }

  dispose() {
    this.map.forEach(m => m.dispose());
    this.map.clear();
    this.glow.length = 0;
  }
}
