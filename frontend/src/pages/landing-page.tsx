import type { ReactNode } from 'react'
import { PageMeta } from '../components/seo/page-meta'
import { pageByPath } from '../content/page-registry'
import { breadcrumbNode, faqPageNode, softwareApplicationNode, videoObjectNode } from '../lib/structured-data'
import type { Crumb, JsonLdNode } from '../lib/structured-data'
import type { ContentGroup, LandingPage, LandingVideo } from '../types/seo'

const HUBS: Partial<Record<ContentGroup, Crumb>> = {
  Skills: { name: 'Skills', path: '/skills/' },
  'Use cases': { name: 'Use cases', path: '/use-cases/' },
}

function crumbsFor(page: LandingPage): Crumb[] {
  const hub = HUBS[page.group]
  const middle = hub && hub.path !== page.path ? [hub] : []
  return [{ name: 'Home', path: '/' }, ...middle, { name: page.h1, path: page.path }]
}

function jsonLdFor(page: LandingPage): JsonLdNode[] {
  const nodes: JsonLdNode[] = [breadcrumbNode(crumbsFor(page))]
  const video = page.video ? videoObjectNode(page.video) : null
  if (video) nodes.push(video)
  if (page.faq && page.faq.length > 0) nodes.push(faqPageNode(page.faq, page.path))
  if (page.group === 'Pricing' || page.group === 'Product') nodes.push(softwareApplicationNode())
  return nodes
}

/** "2026-12-11" -> "11 December 2026", without depending on the build machine's locale or time zone. */
export function longDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1))
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function VideoPair({ video }: { video: LandingVideo }): JSX.Element {
  const clip = 'w-full max-w-[260px] aspect-[9/16] rounded-[18px] bg-night object-cover'
  return (
    <figure className="mt-12 flex flex-wrap items-start justify-center gap-6">
      {video.before ? (
        <div className="text-center">
          <video src={`/videos/${video.before}.mp4`} poster={`/videos/${video.before}.jpg`} className={clip} muted loop playsInline controls preload="none" aria-label="Before: the unedited input" />
          <p className="mt-2 text-[13px] text-muted">Before · {video.beforeText ?? 'Raw clip'}</p>
        </div>
      ) : null}
      <div className="text-center">
        <video src={`/videos/${video.src}.mp4`} poster={`/videos/${video.src}.jpg`} className={`${clip} ring-2 ring-brand-light`} muted loop playsInline controls preload="none" aria-label={video.title} />
        <figcaption className="mt-2 text-[13px] text-muted">After · {video.caption}</figcaption>
      </div>
    </figure>
  )
}

function Related({ paths }: { paths: readonly string[] }): JSX.Element {
  const pages = paths.map((path) => pageByPath(path)).filter((page) => page !== undefined)
  return (
    <nav aria-label="Related pages" className="mt-16 border-t border-black/10 pt-8">
      <h2 className="text-xl font-semibold">Related</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {pages.map((page) => <li key={page.path}><a href={page.path} className="block rounded-2xl bg-paper p-4 hover:text-brand"><span className="font-medium">{page.title}</span><span className="mt-1 block text-[14px] text-muted">{page.summary}</span></a></li>)}
      </ul>
    </nav>
  )
}

function Sections({ page }: { page: LandingPage }): JSX.Element {
  return (
    <>
      {page.sections.map((section) => (
        <section key={section.heading} className="mt-12">
          <h2 className="text-2xl font-semibold">{section.heading}</h2>
          {section.body.length > 1
            ? <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-ink/80">{section.body.map((line) => <li key={line}>{line}</li>)}</ol>
            : <p className="mt-3 leading-relaxed text-ink/80">{section.body[0]}</p>}
        </section>
      ))}
    </>
  )
}

function Faq({ page }: { page: LandingPage }): JSX.Element | null {
  if (!page.faq || page.faq.length === 0) return null
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold">Questions</h2>
      <dl className="mt-4 space-y-5">{page.faq.map((item) => <div key={item.q}><dt className="font-semibold">{item.q}</dt><dd className="mt-1 leading-relaxed text-ink/80">{item.a}</dd></div>)}</dl>
    </section>
  )
}

function Hero({ page }: { page: LandingPage }): JSX.Element {
  return (
    <header>
      <span className="text-[12px] font-medium uppercase tracking-wide text-brand">{page.eyebrow}</span>
      <h1 className="mt-4 text-[44px] font-bold leading-[1.05] tracking-[-0.03em] max-md:text-[34px]">{page.h1}</h1>
      <p className="mt-6 text-[19px] leading-relaxed text-ink/80">{page.intro}</p>
      <p className="mt-4 text-[13px] text-muted">Last updated <time dateTime={page.updatedAt}>{longDate(page.updatedAt)}</time></p>
    </header>
  )
}

/** One content page: answer-first intro, real before/after, a prompt to paste, question-shaped sections. */
export function LandingPageView({ page, children }: { page: LandingPage; children?: ReactNode }): JSX.Element {
  return (
    <main className="mx-auto max-w-3xl px-5 py-20">
      <PageMeta page={page} jsonLd={jsonLdFor(page)} />
      <Hero page={page} />
      {page.video ? <VideoPair video={page.video} /> : null}
      <section className="mt-12">
        <h2 className="text-2xl font-semibold">Try this request</h2>
        <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-2xl bg-night p-4 font-mono text-sm text-emerald-300">{page.prompt}</pre>
      </section>
      {children}
      <Sections page={page} />
      <Faq page={page} />
      <div className="mt-14 flex flex-wrap gap-3">
        <a href="/pricing/" className="btn-dark">Get Vyostra Edits</a>
        <a href="/docs/" className="btn-light">Read the setup guide</a>
      </div>
      <Related paths={page.related} />
    </main>
  )
}
