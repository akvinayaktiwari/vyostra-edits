import { useEffect, useState } from 'react'
import { ArrowUp, ArrowUpRight, ChevronDown, ChevronRight, Clock, Captions, Film, FolderOpen, History, Image, Layers, Loader, Music, Paperclip, Plus, Scissors, Settings2, Sparkles, Sun, Timer, Type, VolumeX, Wand2 } from 'lucide-react'
import { useInView } from '../../hooks/use-in-view'
import { CenteredHeading, Clip, Logo } from '../ui/primitives'
import { DURATION, DemoTimeline } from './demo-timeline'

const STEPS: readonly string[] = [
  'Transcribed podcast-clip.mp4',
  'Cut 31 places: pauses and one retake',
  'Placed your b-roll on 9 moments',
  'Captioned every word',
  'Added 5 labels and a name tag',
  'Put calm music under the voice',
  'Checked the finished frames',
]

const NEXT_STEPS: ReadonlyArray<{ icon: typeof Captions; title: string; body: string }> = [
  { icon: Captions, title: 'Add captions', body: 'Word-by-word captions in your style' },
  { icon: Scissors, title: 'Cut the pauses', body: 'Remove silences and filler words' },
  { icon: Timer, title: 'Make it shorter', body: 'Keep only the strongest moments' },
]

const RAIL = [FolderOpen, Film, Music, Image, Type, Layers, Wand2, Clock, Settings2] as const
const STEP_MS = 900
const DONE_HOLD_MS = 7000

/** Drives the scripted demo: steps tick in, then a "done" state, then it loops. Also a looping playhead. */
function useDemoClock(active: boolean): { done: number; finished: boolean; t: number } {
  const [done, setDone] = useState(0)
  const [t, setT] = useState(2.23)
  useEffect(() => {
    if (!active) return
    const finished = done > STEPS.length
    const id = window.setTimeout(() => setDone((d) => (d > STEPS.length ? 0 : d + 1)), finished ? DONE_HOLD_MS : STEP_MS)
    return () => window.clearTimeout(id)
  }, [active, done])
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setT((x) => (x + 0.05) % DURATION), 50)
    return () => window.clearInterval(id)
  }, [active])
  return { done: Math.min(done, STEPS.length), finished: done > STEPS.length, t }
}

function TopBar(): JSX.Element {
  return (
    <div className="flex h-10 items-center gap-3 border-b border-white/5 px-3 text-[11px] text-white/60">
      <span className="origin-left scale-[0.7]"><Logo light /></span>
      <span className="-ml-6 hidden rounded-md bg-white/5 px-2.5 py-1 text-white/80 sm:inline">Turn this podcast clip into a reel ×</span>
      <Plus className="hidden h-3 w-3 sm:block" />
      <span className="ml-auto flex items-center gap-1 whitespace-nowrap">▭ 9:16 <ChevronDown className="h-3 w-3" /></span>
      <span className="whitespace-nowrap rounded-full bg-white px-3 py-1 text-[11px] font-medium text-ink">Export<span className="hidden sm:inline"> ⌘E</span></span>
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
        <div className="relative mt-3 h-[76px] w-[134px] overflow-hidden rounded-md">
          <img src="/videos/frames/f02.jpg" alt="" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />
          <span className="absolute inset-0 -z-10 bg-gradient-to-br from-amber-300 via-rose-400 to-violet-600" />
          <span className="absolute bottom-1 left-1.5 text-[9px] font-medium text-white drop-shadow">0:51</span>
          <span className="absolute bottom-1 right-1.5 text-[9px] font-medium text-white drop-shadow">Added</span>
        </div>
        <p className="mt-1 text-[11px] text-white/50">podcast-clip.mp4</p>
      </div>
    </div>
  )
}

function Preview({ finished }: { finished: boolean }): JSX.Element {
  return (
    <div className="relative flex flex-1 items-start justify-center bg-[#0d0d0f] px-2 pt-2">
      <div className="relative h-[330px] aspect-[9/16] overflow-hidden"><Clip src="demo" gradient="from-amber-400 via-rose-500 to-violet-700" /></div>
      {!finished ? <span className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[10px] text-white/80 ring-1 ring-white/10"><Loader className="h-3 w-3 animate-spin-slow" />Working</span> : null}
      <VolumeX className="absolute bottom-3 left-[calc(50%+70px)] h-3.5 w-3.5 text-white/80" />
      <span className="absolute bottom-2 right-3 flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1 text-[10px] text-white/70 ring-1 ring-white/10">Fit ⛶</span>
    </div>
  )
}

function WorkingLog({ done }: { done: number }): JSX.Element {
  return (
    <>
      <p className="mt-3 flex items-center gap-1.5 text-white/50"><Loader className="h-3 w-3 animate-spin-slow" />Working {done * 30}s<ChevronRight className="h-3 w-3" /></p>
      <ul className="ml-1.5 mt-2 space-y-1.5 border-l border-white/10 pl-3">
        {STEPS.map((s, i) => <li key={s} className={`transition duration-500 ${i < done ? 'text-white/60' : 'text-white/15'}`}>{s}</li>)}
      </ul>
    </>
  )
}

function DoneSummary(): JSX.Element {
  return (
    <div className="animate-[rise_0.5s_ease-out]">
      <p className="mt-3 flex items-center gap-1 text-white/40">Worked for 4m 12s<ChevronRight className="h-3 w-3" /></p>
      <p className="mt-1.5 leading-relaxed text-white/80">Your 51-second reel is on the timeline: 32 clips with your b-roll on every product she names, word-by-word captions, 5 labels and calm music under her voice.</p>
      <p className="mt-4 flex items-center gap-1.5 text-white/40"><Sparkles className="h-3 w-3" />Next steps</p>
      <div className="mt-2 space-y-1.5">
        {NEXT_STEPS.map((n) => (
          <div key={n.title} className="flex items-center gap-2.5 rounded-lg bg-white/[0.03] p-2.5 ring-1 ring-white/10">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/5"><n.icon className="h-3.5 w-3.5 text-white/70" /></span>
            <div className="flex-1"><p className="text-white/90">{n.title}</p><p className="text-[10px] text-white/45">{n.body}</p></div>
            <ArrowUpRight className="h-3 w-3 text-white/40" />
          </div>
        ))}
      </div>
    </div>
  )
}

function ChatPanel({ done, finished }: { done: number; finished: boolean }): JSX.Element {
  return (
    <div className="hidden w-[296px] shrink-0 flex-col border-l border-white/5 p-3 text-[11.5px] lg:flex">
      <div className="flex items-center justify-between text-white/70"><span className="rounded-md bg-white/5 px-2 py-1">Turn this podcast clip into a reel…</span><span className="flex gap-2"><History className="h-3.5 w-3.5" /><Plus className="h-3.5 w-3.5" /></span></div>
      <p className="ml-6 mt-3 rounded-xl bg-white/[0.07] p-3 leading-relaxed text-white/90">Turn this podcast clip into a reel. Cut the dead air, word-by-word captions, put my b-roll on every product she names, and labels for the key ideas.</p>
      {finished ? <DoneSummary /> : <WorkingLog done={done} />}
      <div className="mt-auto rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
        <p className="text-white/40">Ask Vyostra Edits to cut, caption or make something</p>
        <div className="mt-3 flex items-center gap-2 text-white/50"><Paperclip className="h-3.5 w-3.5" /><Wand2 className="h-3.5 w-3.5" /><span className="ml-auto flex items-center gap-1 rounded-full bg-white/5 px-2 py-1 text-[10px]"><Sparkles className="h-3 w-3" />Claude <ChevronDown className="h-3 w-3" /></span><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-ink"><ArrowUp className="h-3.5 w-3.5" /></span></div>
      </div>
    </div>
  )
}

export function DemoSection(): JSX.Element {
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const { done, finished, t } = useDemoClock(inView)
  return (
    <section id="demo" className="bg-night py-20">
      <div className="wrap">
        <CenteredHeading dark color="orange" eyebrow="See it work" title={<>Type the edit. Watch<br />it land on the timeline.</>} lede="A podcast clip becomes a reel: pauses cut, your b-roll placed, every word captioned and music under the voice." />
        <div ref={ref} className="mt-10 overflow-hidden rounded-[14px] bg-[#121214] ring-1 ring-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
          <TopBar />
          <div className="flex">
            <div className="min-w-0 flex-1">
              <div className="flex h-[350px]"><Library /><Preview finished={finished} /></div>
              <DemoTimeline t={t} />
            </div>
            <ChatPanel done={done} finished={finished} />
          </div>
        </div>
      </div>
    </section>
  )
}
