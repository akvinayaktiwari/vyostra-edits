import { useState } from 'react'
import { ArrowRight, Check, Code2, MessageSquare, Wand2 } from 'lucide-react'
import { SKILLS } from '../../content/site-content'
import { SectionHeading, VideoFrame } from '../ui/primitives'

export function BeforeAfterSection(): JSX.Element {
  const [active, setActive] = useState(0)
  const skill = SKILLS[active] ?? SKILLS[0]
  if (!skill) return <></>
  return (
    <section id="before-after" className="section">
      <SectionHeading eyebrow="Before and after" title={<>One raw clip in.<br />A finished edit out.</>} lede="The same raw clip, run through each skill. Pick a style to compare." />
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {SKILLS.map((s, i) => (
          <button key={s.slug} onClick={() => setActive(i)} className={`rounded-full px-4 py-2 text-sm font-medium transition ${i === active ? 'bg-ink text-white' : 'border border-line bg-white text-muted hover:text-ink'}`}>
            {s.name}
          </button>
        ))}
      </div>
      <div className="mx-auto mt-10 grid max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div><VideoFrame gradient="from-zinc-300 to-zinc-500" label="Raw · 0:15" /><p className="mt-2 text-center text-sm text-muted">Before</p></div>
        <ArrowRight className="h-6 w-6 text-brand" />
        <div><VideoFrame gradient={skill.gradient} label={`${skill.name} · 0:12`} caption={skill.name} /><p className="mt-2 text-center text-sm font-medium">After: {skill.tagline}</p></div>
      </div>
    </section>
  )
}

const CLONE_STEPS: ReadonlyArray<{ title: string; body: string }> = [
  { title: 'Paste a creator', body: 'Drop in a link to a reel or a creator handle whose editing you like.' },
  { title: 'Vyostra learns the edit', body: 'It breaks down their cut rhythm, captions, motion, colour and sound.' },
  { title: 'Your video, their style', body: 'Your raw clip comes back edited the same way. You can tweak anything.' },
]

const BREAKDOWN: readonly string[] = ['Cut: jump cut every 1.8s, zoom on punchlines', 'Captions: 2 words at a time, yellow highlight', 'Motion: emoji pops, number counters', 'Look: high contrast, warm skin', 'Sound: whoosh on every cut, lo-fi bed']

export function CloneSection(): JSX.Element {
  return (
    <section id="clone" className="bg-night">
      <div className="section">
        <SectionHeading dark eyebrow="Clone a creator" title={<>Paste a creator. Get their<br />edit on your video.</>} lede="Like how someone edits? Point Vyostra at their reels and it edits your footage the same way." />
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {CLONE_STEPS.map((step, i) => (
            <div key={step.title} className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <span className="font-mono text-sm text-brand-bright">0{i + 1}</span>
              <h3 className="mt-3 text-xl font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm text-white/60">{step.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-[#16131d] p-6 font-mono text-sm text-white/80">
            <p className="text-white/40">› prompt</p>
            <p className="mt-2">/vyostra-clone @yourfavouritecreator ~/Desktop/my-take.mp4</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-[#16131d] p-6">
            <p className="text-sm font-semibold text-white">Edit breakdown</p>
            <ul className="mt-3 space-y-2">{BREAKDOWN.map((b) => <li key={b} className="flex gap-2 text-sm text-white/70"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />{b}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  )
}

const WAYS = [
  { id: 'prompts', label: 'Prompts', icon: Wand2, title: 'Remix a ready prompt', body: 'Start from a library of more than 200 tested prompts, such as "podcast to 3 reels" or "product demo with captions", and tweak it.', sample: 'Remix: "Podcast clip → hook-first reel with b-roll"' },
  { id: 'chat', label: 'Chat', icon: MessageSquare, title: 'Describe it', body: 'Write what you want the way you would brief a human editor. Follow up with changes until it feels right.', sample: '"Make it faster, and put the price on screen when I say it."' },
  { id: 'code', label: 'Code', icon: Code2, title: 'Edit the timeline as text', body: 'The whole timeline is a plain text file. Read it, change it, and apply it, which is handy for scripts and batches.', sample: 'vyo timeline print reel.vyo  ·  vyo timeline apply reel.vyo' },
] as const

export function CreateWaysSection(): JSX.Element {
  const [tab, setTab] = useState<(typeof WAYS)[number]['id']>('prompts')
  const way = WAYS.find((w) => w.id === tab) ?? WAYS[0]
  return (
    <section className="section">
      <SectionHeading eyebrow="Create in 3 ways" title={<>Brief the agent with a prompt,<br />a sentence or code.</>} />
      <div className="mt-10 flex justify-center gap-2">
        {WAYS.map((w) => (
          <button key={w.id} onClick={() => setTab(w.id)} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${tab === w.id ? 'bg-ink text-white' : 'border border-line bg-white text-muted'}`}>
            <w.icon className="h-4 w-4" />{w.label}
          </button>
        ))}
      </div>
      <div className="card mx-auto mt-8 max-w-3xl p-8 text-center">
        <h3 className="text-2xl font-semibold">{way.title}</h3>
        <p className="mx-auto mt-3 max-w-xl text-muted">{way.body}</p>
        <p className="mt-6 rounded-xl bg-paper px-4 py-3 font-mono text-sm">{way.sample}</p>
      </div>
    </section>
  )
}
