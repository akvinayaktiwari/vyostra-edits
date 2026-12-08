import { useState } from 'react'
import { ChevronDown, Menu } from 'lucide-react'
import { Logo } from './ui/primitives'
import { useCheckout } from '../hooks/use-checkout'
import { formatPrice } from '../lib/pricing'

const MENU_LINKS: ReadonlyArray<{ label: string; href: string }> = [
  { label: 'The 9 skills', href: '/#skills' },
  { label: 'Before and after', href: '/#before-after' },
  { label: 'Add it to Claude or ChatGPT', href: '/#install' },
  { label: 'Clone a creator', href: '/#clone' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'FAQ', href: '/#faq' },
]

export function AnnouncementBar(): JSX.Element {
  const { pricing, currency } = useCheckout()
  const offer = pricing.lifetime
  return (
    <a href="/#pricing" className="block bg-night px-4 py-2.5 text-center text-sm text-white/80 hover:text-white">
      Launch deal: Lifetime for <b className="text-brand-bright">{formatPrice(offer.price[currency], currency)}</b>
      {offer.slotsLeft !== null ? ` · ${offer.slotsLeft} slots left at this price` : ''}
      <span className="ml-2 underline underline-offset-4">Claim →</span>
    </a>
  )
}

function MenuDropdown({ onPick }: { onPick: () => void }): JSX.Element {
  return (
    <div className="absolute left-0 top-12 w-64 rounded-2xl border border-white/10 bg-night p-2 shadow-2xl">
      {MENU_LINKS.map((link) => (
        <a key={link.href} href={link.href} onClick={onPick} className="block rounded-xl px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">
          {link.label}
        </a>
      ))}
    </div>
  )
}

export function SiteHeader(): JSX.Element {
  const [open, setOpen] = useState(false)
  const { pricing, currency, openCheckout } = useCheckout()
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-paper/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <div className="relative flex items-center gap-1 rounded-2xl bg-night p-1 shadow-lg">
          <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-white/80 hover:text-white">
            <Menu className="h-4 w-4" /> Menu <ChevronDown className="h-3 w-3" />
          </button>
          <button onClick={() => openCheckout('lifetime')} className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-ink">
            Buy now · {formatPrice(pricing.lifetime.price[currency], currency)}
          </button>
          {open ? <MenuDropdown onPick={() => setOpen(false)} /> : null}
        </div>
        <nav className="hidden items-center gap-5 text-sm text-muted md:flex">
          <a href="/docs#tutorial" className="hover:text-ink">How to use</a>
          <a href="/docs" className="hover:text-ink">Docs</a>
        </nav>
      </div>
    </header>
  )
}
