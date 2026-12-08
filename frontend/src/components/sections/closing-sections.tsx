import { useState } from 'react'
import { ChevronDown, Cpu, Laptop, KeyRound, MonitorSmartphone } from 'lucide-react'
import { FAQ, INSTALL_COMMANDS, INSTALL_STEPS, SKILLS, SUPPORT_EMAIL } from '../../content/site-content'
import { useCheckout } from '../../hooks/use-checkout'
import { SectionHeading, VideoFrame } from '../ui/primitives'

type Os = keyof typeof INSTALL_COMMANDS

function InstallCommand(): JSX.Element {
  const [os, setOs] = useState<Os>('mac')
  return (
    <div className="mt-4 rounded-2xl bg-night p-4">
      <div className="flex gap-1">
        {(['mac', 'windows'] as const).map((o) => (
          <button key={o} onClick={() => setOs(o)} className={`rounded-lg px-3 py-1 text-xs font-medium ${os === o ? 'bg-white/15 text-white' : 'text-white/50'}`}>{o === 'mac' ? 'macOS' : 'Windows'}</button>
        ))}
      </div>
      <code className="mt-3 block overflow-x-auto whitespace-nowrap font-mono text-sm text-emerald-300">{INSTALL_COMMANDS[os]}</code>
    </div>
  )
}

export function InstallSection(): JSX.Element {
  return (
    <section id="install" className="section">
      <SectionHeading eyebrow="Add it to Claude or ChatGPT" title={<>Raw clip in. Finished short out.<br />Inside Claude or ChatGPT.</>} />
      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {INSTALL_STEPS.map((step, i) => (
          <div key={step.title} className="card p-7">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
            <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm text-muted">{step.body}</p>
            {i === 0 ? <InstallCommand /> : null}
          </div>
        ))}
      </div>
    </section>
  )
}

const REQUIREMENTS = [
  { icon: Laptop, title: 'Runs on your computer', body: 'macOS 12+ or Windows 10/11 (64-bit)' },
  { icon: MonitorSmartphone, title: 'No desktop app needed', body: 'It lives inside your AI app' },
  { icon: Cpu, title: 'Works with', body: 'Claude Code, Claude Desktop or Codex' },
  { icon: KeyRound, title: 'A Vyostra Edits licence', body: 'Monthly, Yearly or Lifetime' },
] as const

export function RequirementsStrip(): JSX.Element {
  return (
    <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-10 md:grid-cols-4">
      {REQUIREMENTS.map((r) => (
        <div key={r.title} className="flex gap-3 rounded-2xl border border-line bg-white p-5">
          <r.icon className="h-5 w-5 shrink-0 text-brand" />
          <div><p className="text-sm font-semibold">{r.title}</p><p className="text-xs text-muted">{r.body}</p></div>
        </div>
      ))}
    </section>
  )
}

export function FaqSection(): JSX.Element {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" className="section grid gap-12 md:grid-cols-[1fr_2fr]">
      <div>
        <span className="eyebrow">FAQ</span>
        <h2 className="h2 mt-5">Questions, answered.</h2>
        <p className="mt-5 text-muted">Still stuck? Email <a className="font-medium text-brand" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {FAQ.map((item, i) => (
          <div key={item.q}>
            <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 py-5 text-left font-medium" aria-expanded={open === i}>
              {item.q}<ChevronDown className={`h-5 w-5 shrink-0 text-muted transition ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i ? <p className="pb-5 text-muted">{item.a}</p> : null}
          </div>
        ))}
      </div>
    </section>
  )
}

export function ClosingCta(): JSX.Element {
  const { openCheckout } = useCheckout()
  const reel = [...SKILLS, ...SKILLS]
  return (
    <section className="overflow-hidden bg-night py-24 text-center">
      <h2 className="h2 px-5 text-white">Edit your videos like these.</h2>
      <div className="mt-6 flex justify-center gap-3 px-5">
        <a href="#install" className="btn bg-white text-ink">Download</a>
        <button onClick={() => openCheckout('lifetime')} className="btn-brand">See pricing</button>
      </div>
      <div className="mt-14 flex w-max gap-4 animate-marquee">
        {reel.map((s, i) => <div key={`${s.slug}-${i}`} className="w-40 shrink-0 md:w-48"><VideoFrame gradient={s.gradient} label={s.name} caption={s.name} /></div>)}
      </div>
    </section>
  )
}
