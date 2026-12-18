'use client';

import Image from 'next/image';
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
        <Image
          className="nav__logo"
          src="/logo-wikrama.png"
          alt=""
          width={64}
          height={64}
          loading="eager"
        />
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
