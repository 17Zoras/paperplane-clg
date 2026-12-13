import React from 'react';

function Eye({ kind = 'dots', x = 62 }) {
  if (kind === 'stars') return <path d={`M ${x} 22 l 5.3 10.8 11.9 1.7 -8.6 8.4 2 11.8 -10.6 -5.6 -10.6 5.6 2 -11.8 -8.6 -8.4 11.9 -1.7 Z`} fill="currentColor" />;
  if (kind === 'hearts') return <path d={`M ${x} 52 c -14 -9 -18 -16 -18 -22 a 9 9 0 0 1 18 -4 a 9 9 0 0 1 18 4 c 0 6 -4 13 -18 22 Z`} fill="currentColor" />;
  if (kind === 'arcs') return <path d={`M ${x-14} 46 a 14 14 0 0 1 28 0`} fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" />;
  if (kind === 'squint') return <g stroke="currentColor" strokeWidth="11" strokeLinecap="round" fill="none"><path d={`M ${x-14} 30 L ${x+12} 42`} /><path d={`M ${x-14} 52 L ${x+12} 42`} /></g>;
  return <circle cx={x} cy="40" r="14" fill="currentColor" />;
}

export default function Smiley({ eyes = 'dots', bg = 'var(--pp-mint)', fg = 'var(--pp-blue)', rounded = '', cls = '' }) {
  const left = ['wink', 'sparkle'].includes(eyes) ? 'dots' : eyes;
  const right = eyes === 'wink' ? 'squint' : (eyes === 'sparkle' ? 'sparkle' : eyes);
  return <div className={`smiley ${rounded} ${cls}`} style={{ backgroundColor: bg, color: fg }} aria-hidden="true">
    <svg viewBox="0 0 200 170" role="presentation">
      <Eye kind={left} x={62} />
      {right === 'sparkle' ? <path d="M138 20 c 4 16 8 20 24 24 c -16 4 -20 8 -24 24 c -4 -16 -8 -20 -24 -24 c 16 -4 20 -8 24 -24 Z" fill="currentColor" />
        : right === 'squint' ? <path d="M124 34 L152 44 L124 54" fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          : <Eye kind={right} x={138} />}
      <path d="M52 84 a48 48 0 0 0 96 0" fill="none" stroke="currentColor" strokeWidth="34" strokeLinecap="round" />
    </svg>
  </div>;
}
