import { FOOTER_LINKS, SUPPORT_EMAIL } from '../content/site-content'
import { Logo } from './ui/primitives'

export function SiteFooter(): JSX.Element {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">
            The AI video editor that lives inside Claude and ChatGPT. Raw clip in, finished short out.
          </p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="mt-4 inline-block text-sm font-medium text-brand">{SUPPORT_EMAIL}</a>
        </div>
        {FOOTER_LINKS.map((group) => (
          <div key={group.heading}>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted">{group.heading}</h3>
            <ul className="mt-4 space-y-2.5">
              {group.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-ink/80 hover:text-brand">{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} Vyostra. Vyostra Edits is not made by, or affiliated with, Anthropic or OpenAI.
      </div>
    </footer>
  )
}
