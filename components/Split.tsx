/* Pemecah teks untuk animasi. Komponen server biasa: hanya membungkus
   huruf/kata dengan <span>, animasinya dijalankan oleh Director. */

/** Huruf per huruf. Teks utuh tetap terbaca pembaca layar lewat .sr-only. */
export function SplitChars({ text, className = '' }: { text: string; className?: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className={`split ${className}`.trim()} aria-hidden="true">
        {Array.from(text).map((ch, i) => (
          <span className="ch" key={i}>
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </span>
    </>
  );
}

/** Kata per kata di dalam "jendela" (untuk efek naik dari bawah garis). */
export function MaskWords({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="wm">
            <span className="wi">{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </>
  );
}

/** Kata per kata tanpa jendela (untuk motto yang menyala bertahap). */
export function Words({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="w">{w}</span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </>
  );
}
