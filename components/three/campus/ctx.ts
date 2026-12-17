import * as THREE from 'three';
import { Builder } from './geom';
import { Materials } from './materials';
import { Springs, type Spring } from './springs';

/** Tumpukan lantai: tiap lantai tumbuh dengan pegasnya sendiri, lantai di atasnya ikut terdorong. */
export type Stack = {
  h: number;
  floors: { g: THREE.Group; s: Spring }[];
  roof: { g: THREE.Group; s: Spring } | null;
};

export class Ctx {
  readonly mats = new Materials();
  readonly springs = new Springs();
  readonly stacks: Stack[] = [];
  /** Semua bangunan & tanah (bayangannya dihitung). */
  readonly world = new THREE.Group();

  make(b: Builder) {
    return b.build(this.mats.get, this.mats.noShadow);
  }

  updateStacks() {
    for (const st of this.stacks) {
      let y = 0;
      for (const f of st.floors) {
        const v = Math.max(f.s.x, 0);
        f.g.scale.y = Math.max(v, 0.0001);
        f.g.position.y = y;
        f.g.visible = v > 0.004;
        y += st.h * v;
      }
      if (st.roof) {
        const rv = Math.max(st.roof.s.x, 0);
        st.roof.g.position.y = y;
        st.roof.g.scale.y = Math.max(rv, 0.0001);
        st.roof.g.visible = rv > 0.004;
      }
    }
  }
}
