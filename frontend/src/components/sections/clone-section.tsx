import { Check } from 'lucide-react'
import { LAYERS } from '../../content/site-content'
import { useScrollProgress } from '../../hooks/use-in-view'
import { BrandTile, CenteredHeading, Clip } from '../ui/primitives'

const STEPS: ReadonlyArray<{ title: string; body: string }> = [
  { title: 'Paste a creator', body: 'Vyostra scans their 5 latest reels.' },
  { title: 'Vyostra learns the edit', body: 'Each skill studies one part of it.' },
  { title: 'Your video, their style', body: 'Your own footage, edited their way. Every clip stays editable.' },
]

const BREAKDOWN: readonly string[] = [
  'About 23 cuts a minute, no pauses',
  '1 or 2 lowercase words on a dark box',
  'Code windows, labels, cut-out images',
  'A music bed from first second to last',
  'Quick punch-ins on every key point',
]

function Steps({ stage }: { stage: number }): JSX.Element {
  return (
    <ol className="mt-8 space-y-6">
      {STEPS.map((s, i) => (
        <li key={s.title} className={`relative flex gap-4 transition duration-500 ${i <= stage ? 'opacity-100' : 'opacity-35'}`}>
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] ${i <= stage ? 'bg-white text-ink' : 'bg-white/15 text-white'}`}>{i + 1}</span>
          <div>
            <p className="text-[18px] text-white">{s.title}</p>
            <p className="mt-0.5 text-[14px] text-white/55">{s.body}</p>
            {i === 1 ? <div className="mt-2 flex flex-wrap gap-1.5">{LAYERS.slice(0, 4).map((l) => <span key={l.name} className="flex items-center gap-1.5 rounded-full bg-white/10 py-1 pl-1 pr-2.5 text-[12px] text-white/70"><BrandTile color={l.color} size={16} />{l.name}</span>)}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  )
}

function Breakdown({ stage }: { stage: number }): JSX.Element {
  return (
    <div className={`rounded-[18px] bg-white/[0.04] p-4 ring-1 ring-white/10 transition duration-700 ${stage >= 1 ? 'opacity-100' : 'opacity-30'}`}>
      <p className="text-[13px] text-white/80">Edit breakdown <span className="text-white/40">5 reels studied</span></p>
      <ul className="mt-3 space-y-2">
        {LAYERS.map((l, i) => (
          <li key={l.name} className="flex items-center gap-3 rounded-[12px] bg-white/[0.04] p-2.5">
            <BrandTile color={l.color} size={28} />
            <div className="flex-1"><p className="text-[13px] text-white">{l.name}</p><p className="text-[11.5px] text-white/45">{BREAKDOWN[i]}</p></div>
            <span className={`flex h-5 w-5 items-center justify-center rounded-full transition ${stage >= 1 ? 'bg-brand text-white' : 'bg-white/10 text-transparent'}`}><Check className="h-3 w-3" /></span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Pipeline({ stage }: { stage: number }): JSX.Element {
  return (
    <div className="hidden grid-cols-[150px_1fr_170px] items-center gap-5 lg:grid">
      <div className={`transition duration-700 ${stage === 0 ? 'scale-100 opacity-100' : 'scale-95 opacity-40'}`}>
        <p className="mb-2 text-[12px] text-white/70">@yourcreator <span className="text-white/40">Reel 9:16</span></p>
        <div className="overflow-hidden rounded-[14px]"><Clip src="creator" gradient="from-sky-500 via-amber-700 to-stone-800" /></div>
      </div>
      <Breakdown stage={stage} />
      <div className={`transition duration-700 ${stage >= 2 ? 'scale-100 opacity-100' : 'scale-95 opacity-25'}`}>
        <p className="mb-2 text-[12px] text-white/70">Your video <span className="text-white/40">9:16, their style</span></p>
        <div className="overflow-hidden rounded-[14px] ring-2 ring-brand-light"><Clip src="result" gradient="from-zinc-200 via-blue-300 to-indigo-700" caption="free AI hacks" /></div>
      </div>
    </div>
  )
}

function CloneCard({ stage }: { stage: number }): JSX.Element {
  return (
    <div className="grid h-full gap-10 rounded-[32px] bg-[#0c0c10] p-14 lg:grid-cols-[440px_1fr] max-md:p-8">
      <div>
        <p className="flex items-center gap-2.5 text-[17px] text-white/80"><BrandTile color="violet" size={34} /> Clone your influencer</p>
        <h3 className="mt-7 text-[52px] leading-[1.08] tracking-[-0.045em] max-md:text-[38px]"><span className="text-white">Their reel.</span><br /><span className="text-white/45">Your video,</span><br /><span className="text-brand-light">their edit.</span></h3>
        <div className="mt-7 rounded-[16px] bg-white/[0.04] p-5 ring-1 ring-white/10">
          <p className="text-[11px] tracking-[0.18em] text-white/45">PROMPT</p>
          <p className="mt-2 text-[18px] leading-snug text-white">Clone <u className="decoration-brand-light underline-offset-4">@yourcreator</u>&apos;s editing and cut <u className="decoration-brand-light underline-offset-4">my podcast clip</u> their way.</p>
        </div>
        <Steps stage={stage} />
        <a href="#pricing" className="btn mt-8 bg-white text-ink">Clone your favourite creator</a>
      </div>
      <Pipeline stage={stage} />
    </div>
  )
}

export function CloneSection(): JSX.Element {
  const [ref, progress] = useScrollProgress<HTMLDivElement>()
  const stage = progress < 0.3 ? 0 : progress < 0.65 ? 1 : 2
  return (
    <section id="clone" className="pt-20">
      <div className="wrap"><CenteredHeading color="violet" eyebrow="Clone a creator" title={<>Paste a creator. Get their<br />edit on your video.</>} lede="Point Vyostra Edits at any creator. It studies their latest reels and edits your footage the same way." /></div>
      <div ref={ref} className="relative mt-10 h-[260vh]">
        <div className="sticky top-[88px] mx-10 max-md:mx-3"><CloneCard stage={stage} /></div>
      </div>
    </section>
  )
}
