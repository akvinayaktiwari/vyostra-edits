import { Apple, Monitor, Sparkles } from 'lucide-react'
import { LAYERS, WORKS_WITH } from '../../content/site-content'
import type { TileColor } from '../../content/site-content'
import { useCycle, useInView, useScrollProgress } from '../../hooks/use-in-view'
import { BrandTile } from '../ui/primitives'

type Token = string | { tile: TileColor }

const STORY: readonly Token[] = [
  'Give', 'Claude', 'your', 'raw', 'clip.', 'Vyostra', 'Edits', { tile: 'violet' }, 'cuts', 'the', 'dead', 'air,', 'sets', 'premium', 'type,', { tile: 'orange' },
  'builds', 'motion', 'graphics,', { tile: 'cyan' }, 'adds', 'sound', 'effects', { tile: 'pink' }, 'and', 'moves', 'the', 'camera', 'on', 'every', 'beat.', { tile: 'green' },
]

/** Sticky paragraph whose words light up as you scroll through it. */
export function WordReveal(): JSX.Element {
  const [ref, progress] = useScrollProgress<HTMLElement>()
  const lit = Math.floor(progress * STORY.length * 1.15)
  return (
    <section ref={ref} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-screen items-center">
        <p className="wrap text-center text-[clamp(32px,4.4vw,56px)] font-medium leading-[1.2] tracking-[-0.04em]">
          {STORY.map((t, i) =>
            typeof t === 'string' ? (
              <span key={i} className="transition-colors duration-300" style={{ color: i < lit ? '#0f0f0f' : 'rgba(15,15,15,0.14)' }}>{t} </span>
            ) : (
              <span key={i} className="inline-block align-middle transition duration-500" style={{ opacity: i < lit ? 1 : 0.15, transform: i < lit ? 'scale(1)' : 'scale(0.7)' }}><BrandTile color={t.tile} size={48} tilt={-6} /> </span>
            )
          )}
        </p>
      </div>
    </section>
  )
}

function LayerStage({ active }: { active: number }): JSX.Element {
  return (
    <div className="grid h-[280px] grid-cols-5 items-end gap-3 px-6 pb-6">
      {LAYERS.map((l, i) => (
        <div key={l.name} className={`flex flex-col items-center gap-3 transition duration-500 ${i <= active ? 'opacity-100' : 'translate-y-4 opacity-20'}`}>
          <BrandTile color={l.color} size={72} tilt={i === active ? -8 : 0} />
          <p className="text-[15px] font-medium text-white">{l.name}</p>
          <p className="hidden text-center text-[12px] text-white/50 md:block">{l.blurb}</p>
        </div>
      ))}
    </div>
  )
}

export function LayersCard(): JSX.Element {
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const active = useCycle(LAYERS.length + 2, 900, inView)
  return (
    <section className="wrap pt-6">
      <div ref={ref} className="overflow-hidden rounded-[28px] bg-[#111] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3"><BrandTile color="pink" size={40} /><span className="text-[14px] font-medium text-white">What goes into every short</span></div>
          <span className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] text-white/70 ring-1 ring-white/15"><span className="h-1.5 w-1.5 rounded-full bg-brand-light" />5 layers</span>
        </div>
        <LayerStage active={Math.min(active, LAYERS.length - 1)} />
        <div className="bg-brand py-7 text-center text-[15px] font-medium text-white"><Sparkles className="mr-1.5 inline h-4 w-4" />Every Vyostra Edits skill builds all five, from one raw clip.</div>
      </div>
      <WorksWith />
    </section>
  )
}

function WorksIcon({ name }: { name: string }): JSX.Element {
  if (name === 'macOS') return <Apple className="h-5 w-5" />
  if (name === 'Windows') return <Monitor className="h-5 w-5" />
  return <Sparkles className="h-5 w-5 text-[#d97757]" />
}

function WorksWith(): JSX.Element {
  return (
    <div className="mt-12 px-2">
      <p className="text-[14px] text-muted">Works inside the Claude or ChatGPT you already pay for</p>
      <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-[18px] text-ink/70">
        {WORKS_WITH.map((w) => <span key={w} className="flex items-center gap-2"><WorksIcon name={w} />{w}</span>)}
      </div>
    </div>
  )
}
