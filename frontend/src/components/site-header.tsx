import { useEffect, useState } from 'react'
import { useCheckout } from '../hooks/use-checkout'
import { useCountdown } from '../hooks/use-countdown'
import { usd } from '../lib/pricing'
import { Logo } from './ui/primitives'

const MENU_LINKS: ReadonlyArray<{ label: string; href: string }> = [
  { label: 'The 9 skills', href: '/#skills' },
  { label: 'Before and after', href: '/#before-after' },
  { label: 'Add it to Claude or ChatGPT', href: '/#mcp' },
  { label: 'Clone a creator', href: '/#clone' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'How to use', href: '/docs#tutorial' },
  { label: 'Docs', href: '/docs' },
]

export function AnnouncementBar(): JSX.Element {
  const { pricing } = useCheckout()
  const o = pricing.lifetime
  const claimed = o.tierCapacity ? ` (${o.soldInTier}/${o.tierCapacity} claimed)` : ''
  const countdown = useCountdown(pricing.launch)
  return (
    <a href="/#pricing" className="flex min-h-11 items-center justify-center gap-1 whitespace-nowrap bg-black px-3 py-2 text-[13px] text-white sm:px-4 sm:text-[14px]">
      <span><span className="hidden sm:inline">Launch price: </span>Lifetime for <b className="font-medium text-brand-light">{usd(o.price)}</b></span>
      <s className="text-white/50">{usd(o.fullPrice)}</s>
      {o.slotsLeft !== null ? <span className={countdown ? 'hidden sm:inline' : ''}>· {o.slotsLeft} left<span className="hidden sm:inline">{claimed}</span></span> : null}
      {countdown ? <span className="tabular-nums">· <span className="hidden sm:inline">Ends in </span>{countdown}</span> : null}
      <span className="ml-1.5 underline underline-offset-4 sm:ml-2">Claim →</span>
    </a>
  )
}

function MenuSheet({ onPick }: { onPick: () => void }): JSX.Element {
  return (
    <div className="absolute right-0 top-[54px] w-[280px] rounded-2xl sm:left-1/2 sm:right-auto sm:-translate-x-1/2 bg-black p-2 shadow-2xl ring-1 ring-white/10">
      {MENU_LINKS.map((l) => (
        <a key={l.href} href={l.href} onClick={onPick} className="block rounded-xl px-3 py-2.5 text-[14px] text-white/80 hover:bg-white/10 hover:text-white">{l.label}</a>
      ))}
    </div>
  )
}

function MenuIcon(): JSX.Element {
  return <span className="flex w-3.5 flex-col gap-[3px]"><span className="h-[1.5px] bg-white" /><span className="h-[1.5px] bg-white" /></span>
}

export function SiteHeader(): JSX.Element {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pricing, openCheckout } = useCheckout()
  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={`sticky top-0 z-40 transition ${scrolled ? 'bg-paper/85 backdrop-blur-md' : ''}`}>
      <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:h-[78px] sm:px-10">
        <Logo />
        <div className="relative flex shrink-0 items-center gap-1 rounded-[14px] bg-black p-1.5 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)]">
          <button onClick={() => setOpen((o) => !o)} aria-label="Menu" className="flex h-[34px] items-center gap-2.5 rounded-[10px] px-3 text-[14px] text-white sm:px-3.5"><MenuIcon /><span className="hidden sm:inline">Menu</span></button>
          <button onClick={() => openCheckout('lifetime')} className="h-[34px] whitespace-nowrap rounded-[10px] bg-white px-3 text-[13px] font-medium text-ink sm:px-3.5">Buy now · {usd(pricing.lifetime.price)}</button>
          {open ? <MenuSheet onPick={() => setOpen(false)} /> : null}
        </div>
        <nav className="hidden items-center gap-4 text-[15px] md:flex">
          <a href="/docs#tutorial" className="hover:text-brand">How to use</a>
          <a href="/docs" className="hover:text-brand">Docs</a>
          <a href="/docs#licence" className="hover:text-brand">Log in</a>
        </nav>
      </div>
    </header>
  )
}
