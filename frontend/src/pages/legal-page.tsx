import { PageMeta } from '../components/seo/page-meta'
import type { LegalDoc } from '../content/legal-content'
import type { PageEntry } from '../types/seo'

export function LegalPage({ doc, entry }: { doc: LegalDoc; entry: PageEntry }): JSX.Element {
  return (
    <main className="mx-auto max-w-3xl px-5 py-20">
      <PageMeta page={entry} />
      <h1 className="text-5xl font-bold">{doc.title}</h1>
      <p className="mt-3 text-sm text-muted">Last updated {doc.updated}</p>
      <div className="mt-12 space-y-8">
        {doc.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-xl font-semibold">{s.heading}</h2>
            <p className="mt-2 leading-relaxed text-ink/80">{s.body}</p>
          </section>
        ))}
      </div>
    </main>
  )
}
