import { ArrowRight, Sparkles } from 'lucide-react'
import { LAYERS } from '../../content/site-content'
import { useCheckout } from '../../hooks/use-checkout'
import { BrandTile } from '../ui/primitives'

function Badges(): JSX.Element {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <a href="#mcp" className="flex min-h-[34px] items-center gap-2 rounded-full bg-white py-1 pl-1.5 pr-3 text-left text-[13px] sm:text-[14px] shadow-[0_0_0_1px_rgba(15,15,15,0.08)]">
        <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-[12px] font-medium text-white">New</span>The Vyostra Edits MCP for Claude is here <ArrowRight className="h-3.5 w-3.5" />
      </a>
      <span className="flex min-h-[34px] items-center gap-2 rounded-full bg-brand-soft py-1 pl-1.5 pr-3 text-left text-[13px] sm:text-[14px] shadow-[0_0_0_1px_rgba(124,58,237,0.18)]">
        <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-[12px] font-medium text-white">Best</span>AI editor for short-form video: Reels, Shorts and TikTok
      </span>
    </div>
  )
}

function Headline(): JSX.Element {
  return (
    <h1 className="h-hero mx-auto mt-7 max-w-[960px]">
      <span className="block">Claude <span className="mx-1 inline-flex h-[0.86em] w-[0.86em] translate-y-[0.08em] items-center justify-center rounded-[0.2em] bg-[#f3ece4] align-baseline shadow-[0_6px_14px_-6px_rgba(0,0,0,0.3)]"><Sparkles className="h-[0.5em] w-[0.5em] text-[#d97757]" /></span> can&apos;t edit video.</span>
      <span className="block"><span className="text-ink/50">So we gave it</span> <BrandTile color="violet" size={60} tilt={-8} className="mx-1 -mt-3 align-middle max-sm:!h-[42px] max-sm:!w-[42px] max-sm:!min-w-[42px]" /> <span className="bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">superpowers.</span></span>
    </h1>
  )
}

const CHIPS: ReadonlyArray<{ label: string; color: 'violet' | 'orange' | 'pink' }> = [
  { label: 'Inside Claude or ChatGPT, via MCP', color: 'orange' },
  { label: 'Motion graphics, SFX, typography', color: 'violet' },
  { label: '31 skills, 35 styles', color: 'pink' },
]

function HeroActions(): JSX.Element {
  const { openCheckout } = useCheckout()
  return (
    <>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {CHIPS.map((c) => (
          <span key={c.label} className="flex h-[38px] items-center gap-2 rounded-full bg-white pl-1.5 pr-3.5 text-[14px] shadow-[0_0_0_1px_rgba(15,15,15,0.08)]"><BrandTile color={c.color} size={26} />{c.label}</span>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <button onClick={() => openCheckout('lifetime')} className="btn-dark">Get Lifetime deal →</button>
        <a href="#mcp" className="btn-light">Add it to Claude or ChatGPT</a>
        <a href="/docs/#tutorial" className="btn-light">How to use</a>
      </div>
    </>
  )
}

function LayerParade(): JSX.Element {
  return (
    <div className="mt-16 flex items-end justify-center gap-2 md:gap-4">
      {LAYERS.map((l, i) => (
        <div key={l.name} className="animate-tile-float" style={{ animationDelay: `${i * -1.1}s`, ['--r' as string]: `${(i - 2) * 2}deg` }}>
          <BrandTile color={l.color} size={180} tilt={(i - 2) * 4} className="max-md:!h-[64px] max-md:!w-[64px] max-md:!min-w-[64px]" />
        </div>
      ))}
    </div>
  )
}

export function HeroSection(): JSX.Element {
  return (
    <section className="pt-6 text-center sm:pt-[84px]">
      <div className="wrap">
        <Badges />
        <Headline />
        <p className="mx-auto mt-6 max-w-[500px] text-[17px] leading-[1.55] text-muted">
          Add Vyostra Edits to Claude or ChatGPT once. Give it your raw, unedited short clip and get back a finished short with motion graphics, sound effects and premium typography, made on your computer.
        </p>
        <HeroActions />
      </div>
      <LayerParade />
    </section>
  )
}
