import { useState } from 'react'
import { Check, Copy, Plus, X } from 'lucide-react'
import { FAQ, INSTALL_COMMANDS, INSTALL_STEPS, REQUIREMENTS, SKILLS, SUPPORT_EMAIL } from '../../content/site-content'
import { useCheckout } from '../../hooks/use-checkout'
import { usd } from '../../lib/pricing'
import { CenteredHeading, Clip, Eyebrow, Reveal } from '../ui/primitives'

type Os = keyof typeof INSTALL_COMMANDS

function InstallCommand(): JSX.Element {
  const [os, setOs] = useState<Os>('mac')
  const [copied, setCopied] = useState(false)
  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMANDS[os])
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch (error) {
      console.warn('[install] clipboard unavailable', error)
    }
  }
  return (
    <div className="mt-4 rounded-[12px] bg-[#111] p-3">
      <div className="flex gap-1">{(['mac', 'windows'] as const).map((o) => <button key={o} onClick={() => setOs(o)} className={`rounded-[8px] px-3 py-1 text-[13px] ${os === o ? 'bg-white/[0.12] text-white' : 'text-white/50'}`}>{o === 'mac' ? 'macOS' : 'Windows'}</button>)}</div>
      <div className="mt-2 flex items-center gap-3"><code className="flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px] text-white/90">{INSTALL_COMMANDS[os]}</code><button onClick={() => void copy()} className="text-white/60 hover:text-white" aria-label="Copy">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button></div>
    </div>
  )
}

function SkillCommands(): JSX.Element {
  return (
    <>
      <p className="mt-4 rounded-[12px] bg-brand-soft px-3.5 py-3 text-[14px] w-fit">Make my raw clip ~/Desktop/take1.mov into a Marquee short</p>
      <p className="mt-4 text-[14px] text-muted">The 9 skills, one command each in Claude Code:</p>
      <div className="mt-2 flex flex-wrap gap-1.5">{SKILLS.map((s) => <code key={s.slug} className="rounded-md bg-brand-soft px-2 py-1 font-mono text-[13px]">/vyostra-{s.slug}</code>)}</div>
    </>
  )
}

export function InstallSection(): JSX.Element {
  return (
    <section id="mcp" className="wrap sec">
      <CenteredHeading color="orange" eyebrow="Add it to Claude or ChatGPT" title={<>Raw clip in. Finished<br />short out. Inside<br />Claude or ChatGPT.</>} lede="Four steps, a couple of minutes. No desktop app, nothing to configure." />
      <Reveal className="tray mx-auto mt-10 max-w-[860px] space-y-2">
        {INSTALL_STEPS.map((step, i) => (
          <div key={step.title} className="flex gap-4 rounded-[20px] bg-white p-6">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-ink text-[14px] text-white">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[19px] tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{step.body}</p>
              {i === 0 ? <InstallCommand /> : null}
              {i === 3 ? <SkillCommands /> : null}
            </div>
          </div>
        ))}
      </Reveal>
      <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px] text-muted">{REQUIREMENTS.map((r) => <span key={r} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-brand" />{r}</span>)}</div>
    </section>
  )
}

export function FaqSection(): JSX.Element {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" className="wrap sec grid gap-12 md:grid-cols-[1fr_608px]">
      <div className="md:sticky md:top-28 md:self-start">
        <Eyebrow color="pink" label="FAQ" center={false} />
        <h2 className="h-display mt-5">Questions,<br />answered.</h2>
        <p className="mt-6 max-w-[360px] text-[15px] leading-relaxed text-muted">Can&apos;t find what you&apos;re looking for? Email <a href={`mailto:${SUPPORT_EMAIL}`} className="text-ink underline">{SUPPORT_EMAIL}</a> and we will reply within 2 business days.</p>
      </div>
      <div className="space-y-2">
        {FAQ.map((item, i) => (
          <div key={item.q} className="rounded-[16px] bg-white shadow-[0_0_0_1px_rgba(15,15,15,0.08)]">
            <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-[17px]" aria-expanded={open === i}>
              {item.q}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-ink/5">{open === i ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}</span>
            </button>
            <div className={`grid transition-all duration-300 ${open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}><p className="overflow-hidden px-6 text-[16px] leading-relaxed text-muted"><span className="block pb-6">{item.a}</span></p></div>
          </div>
        ))}
      </div>
    </section>
  )
}

function ReelCard({ index }: { index: number }): JSX.Element {
  const s = SKILLS[index % SKILLS.length]
  if (!s) return <></>
  return (
    <div className="relative w-[196px] shrink-0 rounded-[14px] bg-[#16161a] p-3 ring-1 ring-white/5">
      <p className="text-center text-[17px] font-semibold uppercase tracking-tight text-amber-200">✳ Edited by AI</p>
      <div className="relative mt-2 h-[240px]">
        <div className="absolute right-0 top-0 w-[120px] overflow-hidden rounded-[10px] ring-1 ring-white/20"><Clip src={s.slug} gradient={s.gradient} caption={s.caption} small /></div>
        <div className="absolute bottom-0 left-0 w-[80px] -rotate-6 overflow-hidden rounded-[8px] ring-1 ring-white/20"><Clip src="raw" gradient="from-stone-400 to-stone-700" /></div>
      </div>
    </div>
  )
}

export function ClosingCta(): JSX.Element {
  const { pricing } = useCheckout()
  return (
    <section className="px-8 pb-4 max-md:px-2">
      <div className="overflow-hidden rounded-[32px] bg-[radial-gradient(80%_60%_at_50%_0%,#211a3a_0%,#0b0b0c_60%)] pb-20 pt-24 text-center">
        <h2 className="px-6 text-[clamp(52px,7vw,92px)] leading-none tracking-[-0.05em] text-white">Edit your videos<br />like these.</h2>
        <p className="mx-auto mt-6 max-w-[520px] px-6 text-[18px] text-white/65">Every short here started as a raw, unedited clip. Add Vyostra Edits to Claude and make yours.</p>
        <div className="mt-12 flex w-max gap-3 animate-marquee">{Array.from({ length: 18 }, (_, i) => <ReelCard key={i} index={i} />)}</div>
        <p className="mx-auto mt-12 max-w-[640px] px-6 text-[18px] text-white/65">Lifetime is {usd(pricing.lifetime.price)} once at the launch price, instead of {usd(pricing.lifetime.fullPrice)}. Download right after you buy.</p>
        <div className="mt-7 flex justify-center gap-3">
          <a href="#mcp" className="btn bg-white text-ink shadow-[0_10px_30px_-10px_rgba(255,255,255,0.5)]">Download Vyostra Edits</a>
          <a href="#pricing" className="btn bg-white/5 text-white ring-1 ring-white/20">See pricing</a>
        </div>
      </div>
    </section>
  )
}
