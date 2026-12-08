import { useEffect } from 'react'
import type { LegalDoc } from '../content/legal-content'

export function LegalPage({ doc }: { doc: LegalDoc }): JSX.Element {
  useEffect(() => {
    document.title = `${doc.title} · Vyostra Edits`
  }, [doc.title])
  return (
    <main className="mx-auto max-w-3xl px-5 py-20">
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
