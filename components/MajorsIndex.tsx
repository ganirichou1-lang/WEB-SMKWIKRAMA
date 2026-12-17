'use client';

import type { CSSProperties } from 'react';
import { bridge } from '@/lib/bridge';
import { MAJORS } from '@/lib/content';

/* Tombol pilih jurusan. aria-pressed diperbarui oleh Director saat scroll. */
export default function MajorsIndex() {
  return (
    <div className="majors__index" role="group" aria-label="Pilih jurusan">
      {MAJORS.map((m, i) => (
        <button
          key={m.abbr}
          type="button"
          style={{ '--c': m.color } as CSSProperties}
          aria-pressed={i === 0 ? 'true' : 'false'}
          onClick={() => bridge.goToMajor(i)}
        >
          {m.abbr}
        </button>
      ))}
    </div>
  );
}
