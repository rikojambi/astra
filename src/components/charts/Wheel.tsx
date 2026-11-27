import { cn } from '@/lib/utils/cn';

export interface WheelSegment {
  id: string;
  label: string;
  symbol?: string;
  color?: string;
}

function polar(cx: number, cy: number, radius: number, angleDeg: number): [number, number] {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

function arcPath(cx: number, cy: number, inner: number, outer: number, start: number, end: number): string {
  const [x1, y1] = polar(cx, cy, outer, start);
  const [x2, y2] = polar(cx, cy, outer, end);
  const [x3, y3] = polar(cx, cy, inner, end);
  const [x4, y4] = polar(cx, cy, inner, start);
  const large = end - start > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${inner} ${inner} 0 ${large} 0 ${x4} ${y4} Z`;
}

export function Wheel({ segments, activeId, onSelect, size = 460, className }: {
  segments: WheelSegment[];
  activeId?: string;
  onSelect?: (id: string) => void;
  size?: number;
  className?: string;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const outer = size * 0.45;
  const inner = size * 0.24;
  const step = 360 / segments.length;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={cn('mx-auto w-full max-w-xl', className)} role="group" aria-label="Roda interaktif">
      <defs>
        <radialGradient id="wheelCore">
          <stop offset="0%" stopColor="#1d3566" />
          <stop offset="100%" stopColor="#050914" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={outer + 6} fill="none" stroke="rgba(226,173,71,.35)" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={inner - 8} fill="none" stroke="rgba(139,92,246,.3)" strokeWidth="1" />
      {segments.map((segment, index) => {
        const start = index * step + 1;
        const end = (index + 1) * step - 1;
        const active = activeId === segment.id;
        const [tx, ty] = polar(cx, cy, (outer + inner) / 2, (start + end) / 2);
        return (
          <g key={segment.id} onClick={() => onSelect?.(segment.id)} className={onSelect ? 'cursor-pointer' : ''} role="button" tabIndex={onSelect ? 0 : undefined} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelect?.(segment.id); }}>
            <path
              d={arcPath(cx, cy, inner, outer, start, end)}
              fill={active ? 'rgba(226,173,71,.28)' : segment.color ? `${segment.color}22` : 'rgba(139,92,246,.12)'}
              stroke={active ? '#e2ad47' : 'rgba(226,173,71,.18)'}
              strokeWidth={active ? 2 : 1}
            />
            <text x={tx} y={ty - 3} textAnchor="middle" dominantBaseline="middle" fontSize={size * 0.036} fill={active ? '#f6dfa0' : '#cbd5e1'}>
              {segment.symbol ?? ''}
            </text>
            <text x={tx} y={ty + size * 0.028} textAnchor="middle" dominantBaseline="middle" fontSize={size * 0.024} fill={active ? '#f6dfa0' : '#94a3b8'}>
              {segment.label}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={inner - 14} fill="url(#wheelCore)" stroke="rgba(226,173,71,.35)" />
      <text x={cx} y={cy - 8} textAnchor="middle" fontSize={size * 0.042} fill="#f6dfa0" fontFamily="Georgia, serif">ASTRA</text>
      <text x={cx} y={cy + size * 0.038} textAnchor="middle" fontSize={size * 0.022} fill="#a78bfa">NUSANTARA</text>
    </svg>
  );
}
