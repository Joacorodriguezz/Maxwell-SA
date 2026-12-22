import type { CSSProperties } from 'react';
import { LOGO } from './logo-data';

const NAVY = '#1E1738', ORANGE = '#DE6214', WHITE = '#FFFFFF';
type Props = { variant?: 'completo' | 'isotipo'; tone?: 'color' | 'negativo'; animate?: 'none' | 'intro' | 'hover'; width?: number; decorative?: boolean };

/** Logo original de Maxwell S.A. Mismo dibujo que el design system. */
export function Logo({ variant = 'completo', tone = 'color', animate = 'none', width, decorative }: Props) {
  const iso = variant === 'isotipo';
  const vb = iso ? LOGO.ISO : [0, 0, LOGO.W, LOGO.H];
  const dark = tone === 'negativo' ? WHITE : NAVY;
  const el = (role: (r: string) => boolean, cls?: string) =>
    LOGO.P.filter(p => role(p.r)).map((p, n) => (
      <path key={n} d={p.d} fill={p.r === 'w' || p.r === 's' ? dark : ORANGE} className={cls} style={p.i != null ? ({ '--i': p.i } as CSSProperties) : undefined} />
    ));
  return (
    <svg className={`mx-logo mx-logo--${variant}${animate !== 'none' ? ` mx-logo--${animate}` : ''}`} viewBox={vb.join(' ')}
      style={{ '--mx-gear-origin': `${(225.8 - vb[0]).toFixed(2)}px 27.9px`, width } as CSSProperties}
      role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : 'Maxwell S.A., Servicios de Ingeniería y Obra'} aria-hidden={decorative || undefined}>
      {!iso && <g>{el(r => r === 'w', 'mx-logo__word')}{el(r => r === 't', 'mx-logo__tag')}</g>}
      {el(r => r === 'a', 'mx-logo__arc')}
      <g className="mx-logo__gear">{el(r => !['w', 't', 'a'].includes(r))}</g>
    </svg>
  );
}
