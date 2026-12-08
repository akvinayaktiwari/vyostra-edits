import { ArrowRight, Check, Play, Sparkles } from 'lucide-react'
import { LAYERS, WORKS_WITH } from '../../content/site-content'
import { useCheckout } from '../../hooks/use-checkout'
import { formatPrice } from '../../lib/pricing'

const HERO_POINTS: readonly string[] = ['Works in Claude or ChatGPT', 'Renders on your computer', '9 ready-made edit styles']

function LayerBlocks(): JSX.Element {
  return (
    <div className="mt-16 flex items-end justify-center gap-3 md:gap-5">
      {LAYERS.map((layer, i) => (
        <div
          key={layer.name}
          className="animate-float flex h-24 w-20 flex-col items-center justify-center rounded-3xl font-display text-lg font-bold text-white shadow-xl md:h-36 md:w-32 md:text-2xl"
          style={{ backgroundColor: layer.color, animationDelay: `${i * 0.4}s`, ['--r' as string]: `${(i - 2) * 3}deg` }}
        >
          {layer.name}
        </div>
      ))}
    </div>
  )
}

function HeroCtas(): JSX.Element {
  const { pricing, currency, openCheckout } = useCheckout()
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
      <button onClick={() => openCheckout('lifetime')} className="btn-dark">
        Get Lifetime for {formatPrice(pricing.lifetime.price[currency], currency)} <ArrowRight className="h-4 w-4" />
      </button>
      <a href="#install" className="btn-light">Add it to Claude or ChatGPT</a>
      <a href="/docs#tutorial" className="btn-light"><Play className="h-4 w-4" /> How to use</a>
    </div>
  )
}

export function HeroSection(): JSX.Element {
  return (
    <section className="section pb-10 pt-16 text-center md:pt-24">
      <a href="#install" className="eyebrow">
        <span className="rounded-full bg-brand px-2 py-0.5 text-white">New</span>
        <Sparkles className="h-3 w-3 text-brand" /> The Vyostra Edits MCP for Claude and ChatGPT
      </a>
      <h1 className="mx-auto mt-6 max-w-4xl text-5xl font-bold leading-[0.98] md:text-7xl">
        Your AI can write anything.
        <span className="block bg-gradient-to-r from-brand to-brand-bright bg-clip-text text-transparent">Now it can edit video.</span>
      </h1>
      <p className="lede">
        Add Vyostra Edits to Claude or ChatGPT once. Drop in a raw clip and get back a finished Reel, Short or TikTok,
        with cuts, captions, motion graphics and sound, made on your own computer.
      </p>
      <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted">
        {HERO_POINTS.map((p) => (
          <li key={p} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-brand" /> {p}</li>
        ))}
      </ul>
      <HeroCtas />
      <LayerBlocks />
    </section>
  )
}

export function LayerStrip(): JSX.Element {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16">
      <p className="text-center text-sm font-medium text-muted">What goes into every short</p>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        {LAYERS.map((layer) => (
          <div key={layer.name} className="card p-4">
            <span className="block h-2 w-8 rounded-full" style={{ backgroundColor: layer.color }} />
            <p className="mt-3 font-display text-lg font-semibold">{layer.name}</p>
            <p className="text-sm text-muted">{layer.blurb}</p>
          </div>
        ))}
      </div>
      <p className="mt-12 text-center text-sm font-medium text-muted">Works inside the Claude or ChatGPT you already pay for</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {WORKS_WITH.map((name) => (
          <span key={name} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium">{name}</span>
        ))}
      </div>
    </section>
  )
}
