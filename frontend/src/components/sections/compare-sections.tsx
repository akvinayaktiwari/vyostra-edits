import { X } from 'lucide-react'
import { COMPARE_ROWS, COMPETITORS } from '../../content/site-content'
import { useCheckout } from '../../hooks/use-checkout'
import { usd } from '../../lib/pricing'
import { BrandTile, CenteredHeading, CheckBox, MarkIcon, Reveal } from '../ui/primitives'

const HEAVY: readonly string[] = ['Watches your video frame after frame', 'Writes FFmpeg by trial and error', 'Renders again and again to check its work', 'Rebuilds captions and timing by hand']
const LIGHT: readonly string[] = ['Reads your video as a text transcript', 'Looks at a few stills, not every frame', 'One short command per job', 'Renders and measures on your computer']

export function TokensSection(): JSX.Element {
  return (
    <section id="tokens" className="wrap sec">
      <CenteredHeading color="pink" eyebrow="Light on your limits" title={<>More editing, fewer<br />Claude tokens.</>} lede="Vyostra Edits does the heavy lifting on your computer, so Claude spends its tokens on decisions, not on watching your video." />
      <Reveal className="mx-auto mt-8 grid max-w-[920px] gap-4 md:grid-cols-2">
        <div className="rounded-[20px] bg-white p-7 shadow-[0_0_0_1px_rgba(15,15,15,0.08)]">
          <div className="flex items-center justify-between"><h3 className="text-[19px]">Claude on its own</h3><span className="rounded-full bg-ink/5 px-2.5 py-1 text-[12px] tracking-wide text-ink/50">HEAVY</span></div>
          <div className="mt-5 h-3 rounded-full bg-[repeating-linear-gradient(90deg,#6b6b6b_0_12px,#8a8a8a_12px_14px)]" />
          <ul className="mt-5 space-y-3 text-[15px] text-muted">{HEAVY.map((t) => <li key={t} className="flex items-center gap-3"><span className="flex h-4 w-4 items-center justify-center rounded bg-ink/5"><X className="h-2.5 w-2.5" /></span>{t}</li>)}</ul>
        </div>
        <div className="relative rounded-[20px] bg-gradient-to-b from-white to-brand-soft p-7 shadow-[0_0_0_1px_rgba(124,58,237,0.25),0_30px_60px_-30px_rgba(124,58,237,0.45)]">
          <BrandTile color="violet" size={58} tilt={10} className="absolute -right-3 -top-7 animate-price-float" />
          <div className="flex items-center justify-between"><h3 className="text-[19px]">Claude with Vyostra Edits</h3><span className="mr-10 rounded-full bg-brand px-2.5 py-1 text-[12px] tracking-wide text-white">LIGHT</span></div>
          <div className="mt-5 h-3 rounded-full bg-brand/10"><div className="h-full w-[24%] rounded-full bg-gradient-to-r from-brand to-brand-light" /></div>
          <ul className="mt-5 space-y-3 text-[15px]">{LIGHT.map((t) => <li key={t} className="flex items-center gap-3"><CheckBox />{t}</li>)}</ul>
        </div>
      </Reveal>
      <p className="mx-auto mt-8 max-w-[480px] text-center text-[15px] leading-relaxed text-muted">Your Claude plan lasts longer, and a short is done before you hit the limit. Claude does the thinking; Vyostra Edits does the heavy video work on your computer.</p>
    </section>
  )
}

function OursHeader(): JSX.Element {
  const { pricing } = useCheckout()
  return (
    <div className="relative px-4 pb-5 pt-6">
      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-3 py-1 text-[11px] font-semibold tracking-[0.1em] text-white">BEST VALUE</span>
      <p className="flex items-center gap-2 text-[16px]"><BrandTile color="violet" size={26} />VyostraEdits</p>
      <p className="mt-2.5 flex items-baseline gap-1.5"><s className="text-[14px] text-soft">{usd(pricing.lifetime.fullPrice)}</s><span className="text-[34px] font-medium tracking-[-0.03em] text-brand">{usd(pricing.lifetime.price)}</span><span className="text-[14px] text-muted">once</span></p>
    </div>
  )
}

function CompareTable(): JSX.Element {
  return (
    <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left">
      <thead>
        <tr>
          <th className="w-[190px] px-4 align-bottom text-[12px] font-normal text-muted"><span className="flex gap-3 pb-6"><span className="flex items-center gap-1"><MarkIcon mark="yes" />Yes</span><span className="flex items-center gap-1"><MarkIcon mark="partial" />Partly</span><span className="flex items-center gap-1"><MarkIcon mark="no" />No</span></span></th>
          <th className="w-[260px] rounded-t-[18px] bg-brand-soft/60 align-top shadow-[inset_1.5px_1.5px_0_#7c3aed,inset_-1.5px_0_0_#7c3aed]"><OursHeader /></th>
          {COMPETITORS.map((c) => <th key={c.name} className="px-4 pb-5 pt-6 align-top font-normal"><p className="text-[14px] text-muted">{c.name}</p><p className="mt-2 text-[22px] font-medium tracking-[-0.02em]">{c.price}</p><p className="text-[12px] text-muted">{c.plan}</p></th>)}
        </tr>
      </thead>
      <tbody>
        {COMPARE_ROWS.map((row, ri) => {
          const last = ri === COMPARE_ROWS.length - 1
          return (
            <tr key={row.label}>
              <td className="border-t border-line px-4 py-5 text-[15px]"><span className="flex items-center gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[13px] shadow-[0_0_0_1px_rgba(15,15,15,0.1)]">{row.icon}</span>{row.label}</span></td>
              <td className={`bg-brand-soft/60 px-4 py-5 text-[15px] font-medium shadow-[inset_1.5px_0_0_#7c3aed,inset_-1.5px_0_0_#7c3aed] ${last ? 'rounded-b-[18px] shadow-[inset_1.5px_-1.5px_0_#7c3aed,inset_-1.5px_-1.5px_0_#7c3aed]' : ''}`}><span className="flex items-center gap-3"><CheckBox />{row.ours}</span></td>
              {row.cells.map((c, i) => <td key={i} className="border-t border-line px-4 py-5 text-[15px] text-ink/80"><span className="flex items-center gap-2.5"><MarkIcon mark={c.mark} />{c.text}</span></td>)}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export function CompareSection(): JSX.Element {
  return (
    <section id="compare" className="wrap sec">
      <CenteredHeading color="orange" eyebrow="Compare" title={<>Why not just use CapCut<br />or hire an editor?</>} lede="Vyostra Edits does the whole edit for you like an editor would, keeps every cut in your hands like an app, and Lifetime is one payment." />
      <p className="mt-8 text-center text-[13px] text-muted md:hidden">Swipe the table sideways to compare →</p>
      <Reveal className="tray mt-3 overflow-x-auto p-2.5 pt-8 md:mt-10"><div className="rounded-[20px] bg-white pb-2"><CompareTable /></div></Reveal>
    </section>
  )
}
