import { ChevronRight, Clock, Film, FolderOpen, History, Image, Layers, Music, Plus, Settings2, Sun, Type, Wand2 } from 'lucide-react'
import { useCycle, useInView } from '../../hooks/use-in-view'
import { CenteredHeading, Clip, Logo } from '../ui/primitives'

const STEPS: readonly string[] = [
  'Transcribed podcast-clip.mp4',
  'Cut 31 places: pauses and one retake',
  'Placed your b-roll on 9 moments',
  'Captioned every word',
  'Added 5 labels and a name tag',
  'Put calm music under the voice',
  'Checked the finished frames',
]

const RAIL = [FolderOpen, Film, Music, Image, Type, Layers, Wand2, Clock, Settings2] as const

function TopBar(): JSX.Element {
  return (
    <div className="flex h-9 items-center gap-3 border-b border-white/5 px-3 text-[11px] text-white/60">
      <span className="scale-75"><Logo light /></span>
      <span className="rounded-md bg-white/5 px-2.5 py-1 text-white/80">Turn this podcast clip into a reel ×</span>
      <Plus className="h-3 w-3" />
      <span className="ml-auto">9:16</span>
      <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-ink">Export ⌘E</span>
      <Sun className="h-3.5 w-3.5" />
    </div>
  )
}

function Library(): JSX.Element {
  return (
    <div className="hidden w-[290px] shrink-0 border-r border-white/5 md:flex">
      <div className="flex w-10 flex-col items-center gap-4 border-r border-white/5 py-3 text-white/50">{RAIL.map((Icon, i) => <Icon key={i} className={`h-4 w-4 ${i === 0 ? 'text-white' : ''}`} />)}</div>
      <div className="flex-1 p-3">
        <p className="text-[13px] font-medium text-white">Library</p>
        <div className="mt-3 flex gap-2"><span className="h-7 flex-1 rounded-md bg-white/5 px-2 text-[11px] leading-7 text-white/30">Search project media…</span><span className="rounded-md bg-white/10 px-2 text-[11px] leading-7 text-white">+ Add</span></div>
        <div className="mt-3 w-[130px] overflow-hidden rounded-md"><div className="h-[76px] bg-gradient-to-br from-amber-300 via-rose-400 to-violet-600" /></div>
        <p className="mt-1 text-[11px] text-white/50">podcast-clip.mp4</p>
      </div>
    </div>
  )
}

function ChatPanel({ done }: { done: number }): JSX.Element {
  return (
    <div className="hidden w-[296px] shrink-0 border-l border-white/5 p-3 text-[11.5px] lg:block">
      <div className="flex items-center justify-between text-white/70"><span className="rounded-md bg-white/5 px-2 py-1">Turn this podcast clip into a reel…</span><History className="h-3.5 w-3.5" /></div>
      <p className="ml-6 mt-3 rounded-xl bg-white/[0.07] p-3 leading-relaxed text-white/90">Turn this podcast clip into a reel. Cut the dead air, word-by-word captions, put my b-roll on every product she names, and labels for the key ideas.</p>
      <p className="mt-3 flex items-center gap-1.5 text-white/50"><span className="h-3 w-3 rounded-full border border-white/40 border-t-transparent animate-spin-slow" />{done >= STEPS.length ? 'Done in 3m 30s' : `Working ${done * 30}s`}<ChevronRight className="h-3 w-3" /></p>
      <ul className="ml-1.5 mt-2 space-y-1.5 border-l border-white/10 pl-3">
        {STEPS.map((s, i) => <li key={s} className={`transition duration-500 ${i < done ? 'text-white/60' : 'text-white/15'}`}>{s}</li>)}
      </ul>
    </div>
  )
}

function Timeline(): JSX.Element {
  const tracks: ReadonlyArray<{ color: string; blocks: readonly number[] }> = [
    { color: 'bg-brand/80', blocks: [14, 9, 18, 11, 16, 12] },
    { color: 'bg-cyan-500/70', blocks: [0, 10, 0, 8, 0, 9] },
    { color: 'bg-amber-400/80', blocks: [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6] },
    { color: 'bg-pink-500/60', blocks: [88] },
  ]
  return (
    <div className="relative space-y-1.5 border-t border-white/5 px-4 py-3">
      {tracks.map((t, ti) => (
        <div key={ti} className="flex h-5 gap-1">{t.blocks.map((w, i) => <span key={i} className={`h-full rounded-[4px] ${w ? t.color : ''}`} style={{ width: `${w || 5}%` }} />)}</div>
      ))}
      <span className="animate-playhead absolute top-1 h-[calc(100%-8px)] w-px bg-white" />
    </div>
  )
}

export function DemoSection(): JSX.Element {
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const done = useCycle(STEPS.length + 3, 1100, inView)
  return (
    <section id="demo" className="bg-night py-20">
      <div className="wrap">
        <CenteredHeading dark color="orange" eyebrow="See it work" title={<>Type the edit. Watch<br />it land on the timeline.</>} lede="A podcast clip becomes a reel: pauses cut, your b-roll placed, every word captioned and music under the voice." />
        <div ref={ref} className="mt-10 overflow-hidden rounded-[14px] bg-[#121214] ring-1 ring-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
          <TopBar />
          <div className="flex h-[470px]">
            <Library />
            <div className="flex flex-1 items-center justify-center bg-[#0d0d0f] p-2"><div className="h-full max-h-[450px] aspect-[9/16] overflow-hidden"><Clip src="demo" gradient="from-amber-400 via-rose-500 to-violet-700" caption="I think right now" /></div></div>
            <ChatPanel done={Math.min(done, STEPS.length)} />
          </div>
          <Timeline />
        </div>
      </div>
    </section>
  )
}
