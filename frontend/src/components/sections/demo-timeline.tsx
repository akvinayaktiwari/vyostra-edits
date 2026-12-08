import { useState } from 'react'
import { AlignLeft, Bookmark, Captions, ChartLine, Copy, Film, Layers, Link2, Magnet, Move, Music, Play, Scissors, Shuffle, SkipBack, SkipForward, Snowflake, Trash2, Volume2, Eye, ZoomIn, ZoomOut } from 'lucide-react'

export const DURATION = 51

const CAPTION_WORDS: readonly string[] = ['I', 'think', 'right', 'now', 'is', 'in', 'a', 'really', 'interesting', 'place', 'for', 'lavender', 'a', 'perfect', 'example', 'of', 'what', 'we', 'mean', 'and', 'honestly', 'the', 'natural', 'choice', 'here', 'is', 'simple']
const GRAPHICS: ReadonlyArray<{ at: number; w: number; label: string }> = [
  { at: 0.5, w: 4.5, label: 'Name tag' },
  { at: 10.5, w: 6, label: 'Not necessary' },
  { at: 20, w: 7, label: 'Lavender list' },
  { at: 34, w: 7, label: 'Power words' },
  { at: 44, w: 7, label: 'The natural choice' },
]
const FRAME_COUNT = 12
const pct = (seconds: number): string => `${(seconds / DURATION) * 100}%`

function fmt(t: number): string {
  return `0:${String(Math.floor(t)).padStart(2, '0')}`
}

function timecode(t: number): string {
  const ms = Math.floor((t % 1) * 1000)
  return `00:00:${String(Math.floor(t)).padStart(2, '0')}.${String(ms).padStart(3, '0')}`
}

function Toolbar({ t }: { t: number }): JSX.Element {
  const tools = [Shuffle, AlignLeft, Scissors, Link2, Copy, Snowflake, Trash2, Bookmark, ChartLine]
  return (
    <div className="flex items-center gap-4 border-b border-white/5 px-3 py-2 text-white/50">
      <div className="w-[120px] font-mono text-[11px]"><p><span className="text-white">{fmt(t)}</span> / 0:51</p><p className="text-white/70">{timecode(t)}</p></div>
      <div className="flex gap-3">{tools.map((Icon, i) => <Icon key={i} className="h-3.5 w-3.5" />)}</div>
      <div className="mx-auto flex gap-3 text-white/70"><SkipBack className="h-3.5 w-3.5" /><Play className="h-3.5 w-3.5 fill-current" /><SkipForward className="h-3.5 w-3.5" /></div>
      <Magnet className="h-3.5 w-3.5" /><Move className="h-3.5 w-3.5" />
      <div className="flex items-center gap-2 rounded-full px-2 py-1 ring-1 ring-white/10"><ZoomOut className="h-3 w-3" /><span className="relative h-0.5 w-20 rounded bg-white/20"><span className="absolute -top-1 left-2 h-2.5 w-2.5 rounded-full bg-white" /></span><ZoomIn className="h-3 w-3" /></div>
    </div>
  )
}

function Ruler(): JSX.Element {
  return (
    <div className="relative ml-[130px] h-5 text-[9px] text-white/40">
      {Array.from({ length: 11 }, (_, i) => <span key={i} className="absolute top-0.5" style={{ left: pct(i * 5) }}>{i * 5}s</span>)}
      {Array.from({ length: 52 }, (_, i) => <span key={`t${i}`} className="absolute bottom-0 w-px bg-white/15" style={{ left: pct(i), height: i % 5 === 0 ? 6 : 3 }} />)}
    </div>
  )
}

function TrackLabel({ icon: Icon, name, sound = false }: { icon: typeof Film; name: string; sound?: boolean }): JSX.Element {
  return (
    <div className="flex w-[130px] shrink-0 items-center gap-2 pl-3 text-[11px] text-white/50">
      <Icon className="h-3.5 w-3.5" />{name}
      <span className="ml-auto mr-3 flex gap-1.5">{sound ? <Volume2 className="h-3 w-3" /> : null}<Eye className="h-3 w-3" /></span>
    </div>
  )
}

function CaptionTrack(): JSX.Element {
  const step = 48 / CAPTION_WORDS.length
  return (
    <div className="relative h-5 flex-1">
      {CAPTION_WORDS.map((w, i) => <span key={i} className="absolute top-0 h-5 overflow-hidden truncate rounded-[5px] bg-[#5b46c7] px-1 text-[9px] leading-5 text-white/90 ring-1 ring-[#8b7bf0]/40" style={{ left: pct(1 + i * step), width: `calc(${pct(step)} - 3px)` }}>{w}</span>)}
    </div>
  )
}

function GraphicsTrack(): JSX.Element {
  return (
    <div className="relative h-5 flex-1">
      {GRAPHICS.map((g) => <span key={g.label} className="absolute top-0 h-5 truncate rounded-[5px] bg-[#b5375f] px-1.5 text-[9px] leading-5 text-white/90" style={{ left: pct(g.at), width: pct(g.w) }}>‹› {g.label}</span>)}
    </div>
  )
}

function FrameThumb({ n }: { n: number }): JSX.Element {
  const [failed, setFailed] = useState(false)
  if (failed) return <span className="h-full flex-1 bg-gradient-to-b from-amber-300/60 to-rose-500/60" />
  return <img src={`/videos/frames/f${String(n).padStart(2, '0')}.jpg`} alt="" className="h-full min-w-0 flex-1 object-cover" onError={() => setFailed(true)} />
}

function VideoTrack(): JSX.Element {
  const clips = [6, 3, 5, 4, 2, 6, 3, 5, 4, 6, 3, 4]
  return (
    <div className="flex h-10 flex-1 gap-[2px]">
      {clips.map((w, i) => <span key={i} className="flex h-full overflow-hidden rounded-[4px] ring-1 ring-[#3b6fe0]" style={{ width: pct(w - 0.05) }}><FrameThumb n={(i % FRAME_COUNT) + 1} /><FrameThumb n={((i + 5) % FRAME_COUNT) + 1} /></span>)}
    </div>
  )
}

function MusicTrack(): JSX.Element {
  return (
    <div className="relative h-6 flex-1 overflow-hidden rounded-[5px] bg-[#1f9e6e]">
      <span className="absolute left-1.5 top-0 text-[8px] text-white/90">Calm Acoustic 03</span>
      <span className="absolute inset-x-0 bottom-0.5 h-3 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.85)_0_1.5px,transparent_1.5px_4px)] [mask-image:linear-gradient(transparent_0%,#000_30%)]" />
    </div>
  )
}

export function DemoTimeline({ t }: { t: number }): JSX.Element {
  return (
    <div className="border-t border-white/5 bg-[#101012]">
      <Toolbar t={t} />
      <Ruler />
      <div className="relative space-y-1.5 py-2 pr-3">
        <div className="flex items-center"><TrackLabel icon={Captions} name="Captions" /><CaptionTrack /></div>
        <div className="flex items-center"><TrackLabel icon={Layers} name="Graphics" /><GraphicsTrack /></div>
        <div className="flex items-center"><TrackLabel icon={Film} name="Video" sound /><VideoTrack /></div>
        <div className="flex items-center"><TrackLabel icon={Music} name="Music" sound /><MusicTrack /></div>
        <div className="pointer-events-none absolute inset-y-0 left-[130px] right-3">
          <span className="absolute -top-6 bottom-0 w-px bg-white" style={{ left: pct(t) }}><span className="absolute -left-[5px] -top-1 h-2.5 w-2.5 rounded-full bg-white" /></span>
        </div>
      </div>
    </div>
  )
}
