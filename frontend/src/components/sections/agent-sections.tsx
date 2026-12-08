import { Check, X } from 'lucide-react'
import { COMPARE_COLUMNS, COMPARE_ROWS, SPECIALISTS } from '../../content/site-content'
import { MarkCell, SectionHeading } from '../ui/primitives'

const AGENT_POINTS: readonly string[] = [
  'Remembers your taste, such as fonts, pacing and music, across sessions',
  'Every change is one undo step, so nothing is lost',
  'Checks its own frames before it hands the video back',
]

export function AgentSection(): JSX.Element {
  return (
    <section className="section">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <span className="eyebrow">One timeline, one agent</span>
          <h2 className="h2 mt-5">Your agent, connected.</h2>
          <p className="mt-5 text-lg text-muted">Vyostra Edits plugs into Claude Code, Claude Desktop and Codex. Your AI drives a real editing timeline instead of guessing at ffmpeg commands.</p>
        </div>
        <ul className="card space-y-4 p-8">
          {AGENT_POINTS.map((p) => <li key={p} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand" />{p}</li>)}
        </ul>
      </div>
    </section>
  )
}

export function SpecialistsSection(): JSX.Element {
  return (
    <section id="specialists" className="section pt-0">
      <SectionHeading eyebrow="The crew" title="Five specialists, each with one craft." lede="Each layer of the edit has its own expert. You direct all of them." />
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {SPECIALISTS.map((s) => (
          <div key={s.name} className={`card p-6 ${s.name === 'You' ? 'border-brand bg-brand-soft' : ''}`}>
            <p className="text-sm text-muted">{s.role}</p>
            <h3 className="mt-1 text-2xl font-semibold">{s.name}</h3>
            <ul className="mt-4 space-y-2 text-sm">{s.does.map((d) => <li key={d} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />{d}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  )
}

const WITHOUT: readonly string[] = ['Writes long ffmpeg scripts from scratch', 'Re-reads the whole video to change one cut', 'Burns tokens on trial and error']
const WITH: readonly string[] = ['Calls one editing tool per change', 'Edits the timeline in place', 'Uses its tokens on taste, not plumbing']

export function TokenSection(): JSX.Element {
  return (
    <section className="section pt-0">
      <SectionHeading eyebrow="Light on your limits" title="More editing, fewer AI tokens." lede="The heavy lifting happens on your computer, so your Claude or ChatGPT plan goes further." />
      <div className="mt-14 grid gap-4 md:grid-cols-2">
        <div className="card p-8"><p className="font-semibold text-muted">Your AI on its own</p><ul className="mt-4 space-y-3">{WITHOUT.map((t) => <li key={t} className="flex gap-2"><X className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />{t}</li>)}</ul></div>
        <div className="card border-brand p-8"><p className="font-semibold text-brand">Your AI with Vyostra Edits</p><ul className="mt-4 space-y-3">{WITH.map((t) => <li key={t} className="flex gap-2"><Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />{t}</li>)}</ul></div>
      </div>
    </section>
  )
}

export function CompareSection(): JSX.Element {
  return (
    <section className="section pt-0">
      <SectionHeading eyebrow="Compare" title={<>Why not just use CapCut<br />or hire an editor?</>} />
      <div className="card mt-14 overflow-x-auto">
        <table className="w-full min-w-[720px] text-center">
          <thead><tr className="border-b border-line">
            <th className="p-4" />
            {COMPARE_COLUMNS.map((c, i) => <th key={c} className={`p-4 text-sm font-semibold ${i === 0 ? 'bg-brand-soft text-brand' : ''}`}>{c}</th>)}
          </tr></thead>
          <tbody>
            {COMPARE_ROWS.map((row) => (
              <tr key={row.label} className="border-b border-line last:border-0">
                <td className="p-4 text-left text-sm font-medium">{row.label}</td>
                {row.cells.map((cell, i) => <td key={i} className={`p-4 ${i === 0 ? 'bg-brand-soft/50' : ''}`}><MarkCell mark={cell} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
