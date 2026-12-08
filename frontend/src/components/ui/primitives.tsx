import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Check, Minus, X } from 'lucide-react'
import { TILE_COLORS } from '../../content/site-content'
import type { Mark, TileColor } from '../../content/site-content'
import { useInView } from '../../hooks/use-in-view'

export function Logo({ light = false }: { light?: boolean }): JSX.Element {
  return (
    <a href="/" className="flex min-w-0 items-center gap-2" aria-label="Vyostra Edits home">
      <img src="/logo-mark.png" alt="" className="h-8 w-8 shrink-0" />
      <span className={`truncate text-[17px] font-medium sm:text-[19px] tracking-[-0.02em] ${light ? 'text-white' : 'text-ink'}`}>VyostraEdits</span>
    </a>
  )
}

const BARS: ReadonlyArray<{ x: number; y: number; h: number }> = [
  { x: 17, y: 24, h: 26 },
  { x: 33, y: 32, h: 32 },
  { x: 49, y: 40, h: 38 },
  { x: 65, y: 32, h: 32 },
  { x: 81, y: 24, h: 26 },
]

/** Brand stand-in for mascots: a glossy tile carrying the Vyostra bars (drawn as SVG so it never stretches). */
export function BrandTile({ color, size = 36, tilt = 0, className = '' }: { color: TileColor; size?: number; tilt?: number; className?: string }): JSX.Element {
  const [light, dark] = TILE_COLORS[color]
  const id = `tile-${color}`
  const style: CSSProperties = {
    width: size,
    height: size,
    minWidth: size,
    transform: tilt ? `rotate(${tilt}deg)` : undefined,
    filter: `drop-shadow(0 ${Math.round(size * 0.1)}px ${Math.round(size * 0.14)}px ${dark}66)`,
  }
  return (
    <svg viewBox="0 0 100 100" className={`inline-block shrink-0 ${className}`} style={style} aria-hidden>
      <defs>
        <radialGradient id={id} cx="28%" cy="18%" r="95%"><stop offset="0%" stopColor={light} /><stop offset="75%" stopColor={dark} /></radialGradient>
        <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff" stopOpacity="0.45" /><stop offset="45%" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect x="2" y="2" width="96" height="96" rx="28" fill={`url(#${id})`} />
      <rect x="2" y="2" width="96" height="96" rx="28" fill={`url(#${id}-gloss)`} />
      {BARS.map((b) => <rect key={b.x} x={b.x - 4} y={b.y} width="8" height={b.h} rx="4" fill="#fff" fillOpacity="0.92" />)}
    </svg>
  )
}

export function Eyebrow({ color, label, dark = false, center = true }: { color: TileColor; label: string; dark?: boolean; center?: boolean }): JSX.Element {
  return (
    <div className={`flex items-center gap-2.5 ${center ? 'justify-center' : ''}`}>
      <BrandTile color={color} size={34} tilt={-6} />
      <span className={`text-[12px] font-medium uppercase tracking-[0.02em] ${dark ? 'text-white' : 'text-ink'}`}>{label}</span>
    </div>
  )
}

interface HeadingProps {
  color: TileColor
  eyebrow: string
  title: ReactNode
  lede?: ReactNode
  dark?: boolean
}

export function CenteredHeading({ color, eyebrow, title, lede, dark = false }: HeadingProps): JSX.Element {
  return (
    <Reveal className="mx-auto max-w-[640px] text-center">
      <Eyebrow color={color} label={eyebrow} dark={dark} />
      <h2 className={`h-display mt-5 ${dark ? 'text-white' : ''}`}>{title}</h2>
      {lede ? <p className={`lede mx-auto mt-5 max-w-[600px] ${dark ? 'text-white/60' : ''}`}>{lede}</p> : null}
    </Reveal>
  )
}

/** Fades + rises its children the first time they scroll into view. */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }): JSX.Element {
  const [ref, inView] = useInView<HTMLDivElement>()
  return (
    <div ref={ref} className={`reveal ${inView ? 'in' : ''} ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

/**
 * A 9:16 clip. Plays /videos/<src>.mp4 if the file exists; otherwise shows a
 * styled placeholder so the layout is identical either way.
 */
export function Clip({ src, gradient, caption, className = '', small = false }: { src: string; gradient: string; caption?: string; className?: string; small?: boolean }): JSX.Element {
  const [failed, setFailed] = useState(false)
  return (
    <div className={`relative aspect-[9/16] overflow-hidden bg-gradient-to-br ${gradient} ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
      {caption ? <p className={`absolute inset-x-2 bottom-[22%] text-center ${small ? 'text-[15px]' : 'text-[28px]'} font-semibold leading-none tracking-[-0.03em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]`}>{caption}</p> : null}
      {!failed ? <video src={`/videos/${src}.mp4`} className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" onError={() => setFailed(true)} /> : null}
    </div>
  )
}

export function MarkIcon({ mark }: { mark: Mark }): JSX.Element {
  const base = 'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full'
  if (mark === 'yes') return <span className={`${base} bg-emerald-50 text-emerald-600`}><Check className="h-3 w-3" /></span>
  if (mark === 'partial') return <span className={`${base} bg-amber-50 text-amber-600`}><Minus className="h-3 w-3" /></span>
  return <span className={`${base} bg-rose-50 text-rose-500`}><X className="h-3 w-3" /></span>
}

export function CheckBox({ light = false }: { light?: boolean }): JSX.Element {
  return (
    <span className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] ${light ? 'bg-brand-light text-night' : 'bg-brand text-white'}`}>
      <Check className="h-3 w-3" strokeWidth={3} />
    </span>
  )
}
