import { Bot, User } from 'lucide-react'
import { SectionHeading, VideoFrame } from '../ui/primitives'

interface ChatLine {
  from: 'you' | 'agent'
  text: string
}

const CHAT: readonly ChatLine[] = [
  { from: 'you', text: 'Turn ~/Desktop/podcast.mp4 into a reel. Cut the pauses, add captions and some b-roll.' },
  { from: 'agent', text: 'Cut 14 pauses and 6 filler words (1:12 → 0:51). Hook moved to the first second.' },
  { from: 'agent', text: 'Added word-by-word captions in Marquee style and 3 b-roll inserts on the key points.' },
  { from: 'agent', text: 'Music added and ducked under your voice. Checked 12 frames, no captions over faces. Rendered: reel.mp4 (0:51)' },
]

const TRACKS: ReadonlyArray<{ name: string; color: string; blocks: readonly number[] }> = [
  { name: 'Video', color: 'bg-violet-500', blocks: [18, 10, 22, 14, 20] },
  { name: 'B-roll', color: 'bg-cyan-500', blocks: [0, 12, 0, 10, 0] },
  { name: 'Captions', color: 'bg-orange-400', blocks: [8, 8, 8, 8, 8, 8, 8, 8, 8] },
  { name: 'Music', color: 'bg-pink-500', blocks: [84] },
]

function Timeline(): JSX.Element {
  return (
    <div className="space-y-2 border-t border-white/10 p-4">
      {TRACKS.map((track) => (
        <div key={track.name} className="flex items-center gap-3">
          <span className="w-16 shrink-0 text-[11px] text-white/40">{track.name}</span>
          <div className="flex h-6 flex-1 gap-1">
            {track.blocks.map((w, i) => (
              <span key={i} className={`h-full rounded ${w ? track.color : 'bg-transparent'} opacity-80`} style={{ width: `${w || 6}%` }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ChatLog(): JSX.Element {
  return (
    <div className="flex flex-col gap-3 p-4">
      {CHAT.map((line, i) => (
        <div key={i} className="flex gap-2 text-sm">
          {line.from === 'you' ? <User className="mt-0.5 h-4 w-4 shrink-0 text-white/50" /> : <Bot className="mt-0.5 h-4 w-4 shrink-0 text-brand-bright" />}
          <p className={line.from === 'you' ? 'text-white' : 'text-white/70'}>{line.text}</p>
        </div>
      ))}
      <div className="mt-2 flex flex-wrap gap-2">
        {['Make the hook punchier', 'Try Neon style', 'Export a 30s cut'].map((s) => (
          <span key={s} className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/70">{s}</span>
        ))}
      </div>
    </div>
  )
}

export function DemoSection(): JSX.Element {
  return (
    <section id="demo" className="bg-night">
      <div className="section">
        <SectionHeading dark eyebrow="See it work" title={<>Type the edit. Watch it<br />land on the timeline.</>} lede="Every request becomes real edits on a real timeline, and you can see every one of them." />
        <div className="mt-14 overflow-hidden rounded-3xl border border-white/10 bg-[#16131d] shadow-2xl">
          <div className="grid md:grid-cols-[1fr_220px_1fr]">
            <ChatLog />
            <div className="flex items-center justify-center p-4"><div className="w-full max-w-[200px]"><VideoFrame gradient="from-violet-600 via-fuchsia-500 to-orange-400" label="reel.mp4 · 0:51" caption="This changed everything" /></div></div>
            <div className="hidden p-4 text-xs text-white/50 md:block"><p className="font-mono">1080×1920 · 30fps · 0:51</p><p className="mt-2 font-mono">skill: marquee</p><p className="mt-2 font-mono">undo steps: 4</p></div>
          </div>
          <Timeline />
        </div>
      </div>
    </section>
  )
}
