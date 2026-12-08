import type { ReactNode } from 'react'
import { Check, Minus, X } from 'lucide-react'
import type { Mark } from '../../content/site-content'

export function Logo({ light = false }: { light?: boolean }): JSX.Element {
  return (
    <a href="/" className="flex items-center gap-2" aria-label="Vyostra Edits home">
      <img src="/logo-mark.png" alt="" className="h-7 w-7" />
      <span className={`font-display text-lg font-semibold ${light ? 'text-white' : 'text-ink'}`}>
        Vyostra<span className="text-brand"> Edits</span>
      </span>
    </a>
  )
}

interface SectionHeadingProps {
  eyebrow: string
  title: ReactNode
  lede?: ReactNode
  dark?: boolean
}

export function SectionHeading({ eyebrow, title, lede, dark = false }: SectionHeadingProps): JSX.Element {
  return (
    <div className="text-center">
      <span className={dark ? 'eyebrow border-white/10 bg-white/5 text-white/70' : 'eyebrow'}>{eyebrow}</span>
      <h2 className={`h2 mt-5 ${dark ? 'text-white' : ''}`}>{title}</h2>
      {lede ? <p className={`lede ${dark ? 'text-white/60' : ''}`}>{lede}</p> : null}
    </div>
  )
}

/** 9:16 stand-in for a real video. Swap for <video> once you have footage. */
export function VideoFrame({ gradient, label, caption }: { gradient: string; label: string; caption?: string }): JSX.Element {
  return (
    <div className={`relative aspect-[9/16] overflow-hidden rounded-2xl bg-gradient-to-br ${gradient}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
      <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">{label}</span>
      {caption ? (
        <p className="absolute inset-x-3 bottom-6 text-center font-display text-xl font-bold uppercase leading-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
          {caption}
        </p>
      ) : null}
    </div>
  )
}

export function MarkCell({ mark }: { mark: Mark }): JSX.Element {
  if (mark === 'yes') return <Check className="mx-auto h-5 w-5 text-emerald-500" aria-label="Yes" />
  if (mark === 'no') return <X className="mx-auto h-5 w-5 text-rose-400" aria-label="No" />
  if (mark === 'partial') return <Minus className="mx-auto h-5 w-5 text-amber-500" aria-label="Partly" />
  return <span className="text-sm text-muted">{mark}</span>
}
