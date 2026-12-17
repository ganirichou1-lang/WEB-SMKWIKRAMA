'use client';

import type { MouseEvent } from 'react';
import { bridge } from '@/lib/bridge';

const LINKS = [
  { id: 'sejarah', label: 'Sejarah' },
  { id: 'perjalanan', label: 'Perjalanan' },
  { id: 'jurusan', label: 'Jurusan' },
  { id: 'kunjungi', label: 'Kunjungi' },
];

function go(id: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    bridge.scrollToId(id);
  };
}

export default function Nav() {
  return (
    <header className="nav">
      <a className="nav__brand" href="#top" onClick={go('top')} aria-label="SMK Wikrama Bogor, kembali ke atas">
        <svg className="nav__mark" viewBox="0 0 32 32" aria-hidden="true">
          <rect x="4" y="9" width="24" height="19" rx="2" fill="currentColor" opacity=".18" />
          <path d="M4 28V11l12-7 12 7v17" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
          <path
            d="M9 15l3 9 4-7 4 7 3-9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
        <span>Wikrama</span>
      </a>
      <nav className="nav__links" aria-label="Navigasi utama">
        {LINKS.map(l => (
          <a key={l.id} href={`#${l.id}`} onClick={go(l.id)}>
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
