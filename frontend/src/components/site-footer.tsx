import { FOOTER_LINKS, SUPPORT_EMAIL } from '../content/site-content'
import { Logo } from './ui/primitives'

export function SiteFooter(): JSX.Element {
  return (
    <footer className="px-8 pb-8 pt-2 max-md:px-2">
      <div className="rounded-[32px] bg-[#f0f0f1] p-2">
        <div className="grid gap-10 rounded-[26px] bg-white px-12 py-12 md:grid-cols-[1.4fr_repeat(4,1fr)] max-md:px-6">
          <div>
            <Logo />
            <p className="mt-5 max-w-[220px] text-[15px] leading-relaxed text-muted">The Claude MCP that turns raw clips into finished shorts.</p>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="mt-4 inline-block text-[15px]">{SUPPORT_EMAIL}</a>
          </div>
          {FOOTER_LINKS.map((group) => (
            <div key={group.heading}>
              <h3 className="text-[14px] text-soft">{group.heading}</h3>
              <ul className="mt-4 space-y-3">{group.links.map((l) => <li key={l.label}><a href={l.href} className="text-[15px] text-ink/80 hover:text-brand">{l.label}</a></li>)}</ul>
            </div>
          ))}
        </div>
        <p className="py-4 text-center text-[13px] text-muted">© {new Date().getFullYear()} Vyostra. Vyostra Edits is not made by, or affiliated with, Anthropic or OpenAI.</p>
      </div>
    </footer>
  )
}
