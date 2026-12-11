import { PageMeta } from '../components/seo/page-meta'
import { DOCS_PAGE } from '../content/page-registry'
import { breadcrumbNode } from '../lib/structured-data'
import { INSTALL_COMMANDS, SKILL_HIGHLIGHTS, SUPPORT_EMAIL } from '../content/site-content'

function Code({ children }: { children: string }): JSX.Element {
  return <pre className="mt-3 overflow-x-auto rounded-2xl bg-night p-4 font-mono text-sm text-emerald-300">{children}</pre>
}

const TROUBLESHOOTING: ReadonlyArray<{ q: string; a: string }> = [
  { q: 'The tools do not show up in my AI app', a: 'Fully quit and reopen the app. In Claude Code, run `claude mcp list` and check that vyostra-edits says Connected.' },
  { q: 'It says I have no licence', a: 'Approve with the same email you paid with, and check that your plan is active on your account page.' },
  { q: 'My AI keeps asking for permission', a: 'Choose "Always allow" for the Vyostra Edits tools in your AI app.' },
]

export function DocsPage(): JSX.Element {
  return (
    <main className="mx-auto max-w-3xl px-5 py-20">
      <PageMeta page={DOCS_PAGE} jsonLd={[breadcrumbNode([{ name: 'Home', path: '/' }, { name: 'Docs', path: DOCS_PAGE.path }])]} />
      <span className="text-[12px] font-medium uppercase">Docs</span>
      <h1 className="mt-5 text-5xl font-bold">Add Vyostra Edits to your AI app</h1>
      <section id="tutorial" className="mt-14">
        <h2 className="text-2xl font-semibold">1. Install</h2>
        <p className="mt-2 text-muted">macOS:</p><Code>{INSTALL_COMMANDS.mac}</Code>
        <p className="mt-4 text-muted">Windows (PowerShell):</p><Code>{INSTALL_COMMANDS.windows}</Code>
        <p className="mt-4 text-muted">Your browser opens. Click <b>Approve install</b> and sign in with the email you bought with.</p>
      </section>
      <section id="apps" className="mt-12">
        <h2 className="text-2xl font-semibold">2. Open your AI app</h2>
        <p className="mt-2 text-muted">Claude Code, Claude Desktop or Codex. To check that it is connected:</p>
        <Code>claude mcp get vyostra-edits   # Status: Connected</Code>
      </section>
      <section className="mt-12">
        <h2 className="text-2xl font-semibold">3. Make your first short</h2>
        <Code>Edit ~/Desktop/podcast.mp4 into a 9:16 short: cut the pauses, then add animated captions</Code>
        <p className="mt-4 text-muted">Claude saves the finished MP4 and tells you where; ask for another folder if you like. Keep asking for changes in chat.</p>
        <p className="mt-4 text-muted">31 skills and 35 styles, including: {SKILL_HIGHLIGHTS.join(', ')}. In Claude Code, type /mcp__vyostra-edits to see them all as slash commands.</p>
      </section>
      <section className="mt-12">
        <h2 className="text-2xl font-semibold">Troubleshooting</h2>
        <dl className="mt-4 space-y-5">{TROUBLESHOOTING.map((t) => <div key={t.q}><dt className="font-semibold">{t.q}</dt><dd className="mt-1 text-muted">{t.a}</dd></div>)}</dl>
        <p className="mt-8 text-muted">Still stuck? Email <a className="text-brand" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
      </section>
    </main>
  )
}
