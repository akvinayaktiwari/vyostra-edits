import { NoIndexMeta } from '../components/seo/no-index-meta'

const POPULAR: ReadonlyArray<{ label: string; href: string }> = [
  { label: 'Home', href: '/' },
  { label: 'Skills and styles', href: '/skills/' },
  { label: 'Use cases', href: '/use-cases/' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'Docs', href: '/docs/' },
]

/** Served for unknown paths (with a real 404 status at CloudFront) and kept out of search. */
export function NotFoundPage(): JSX.Element {
  return (
    <main className="mx-auto max-w-2xl px-5 py-24 text-center">
      <NoIndexMeta title="Page not found" />
      <p className="text-[13px] font-medium uppercase tracking-wide text-brand">404</p>
      <h1 className="mt-4 text-[44px] font-bold tracking-[-0.03em]">This page does not exist</h1>
      <p className="mt-4 text-muted">The link may be old or mistyped. Try one of these instead:</p>
      <ul className="mt-8 flex flex-wrap justify-center gap-3">{POPULAR.map((l) => <li key={l.href}><a href={l.href} className="btn-light">{l.label}</a></li>)}</ul>
    </main>
  )
}
