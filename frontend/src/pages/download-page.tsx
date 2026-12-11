import { useEffect, useState } from 'react'
import { NoIndexMeta } from '../components/seo/no-index-meta'
import { Check, Copy, Download, KeyRound, Loader2 } from 'lucide-react'
import { GoogleSignInButton } from '../components/ui/google-button'
import { useCheckout } from '../hooks/use-checkout'
import { useSession } from '../hooks/use-session'
import { createInstallToken, fetchLatestRelease } from '../services/api'
import type { PublicRelease } from '../types/account'
import { trackEvent } from '../lib/analytics'

const CARD = 'mt-8 rounded-2xl bg-white p-6 shadow-[0_0_0_1px_rgba(15,15,15,0.08)]'
const mb = (bytes: number) => `${Math.round(bytes / 1048576)} MB`

function ReleaseCard({ release }: { release: PublicRelease | null }): JSX.Element {
  if (!release) {
    return <div className={CARD}><p className="font-medium">The first release is on its way</p><p className="mt-1 text-[14px] text-muted">This page lights up the moment it's published.</p></div>
  }
  const date = new Date(release.published).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  return (
    <div className={CARD}>
      <p className="font-medium">Vyostra Edits {release.version}</p>
      <p className="text-[13px] text-muted">{date} · macOS 12+ · Windows 10+ · Claude Code</p>
      <ul className="mt-4 space-y-2">
        {release.files.map((f) => (
          <li key={f.name}><a href={f.url} onClick={() => trackEvent('file_download', { file_name: f.name })} className="btn-light w-full justify-between gap-3"><span className="truncate">{f.name}</span><span className="flex items-center gap-2 text-muted">{mb(f.size)} <Download className="h-4 w-4" /></span></a></li>
        ))}
      </ul>
    </div>
  )
}

const INSTALL_COMMANDS = [
  { os: 'Mac', where: 'Terminal · macOS 12+', cmd: 'curl -fsSL https://edits.vyostra.com/install.sh | bash' },
  { os: 'Windows', where: 'PowerShell · Windows 10+', cmd: 'irm https://edits.vyostra.com/install.ps1 | iex' },
] as const

const MCP_COMMANDS = [
  { os: 'Mac', where: 'Terminal · macOS 12+ · Node.js 18+', cmd: 'curl -fsSL https://edits.vyostra.com/install-mcp.sh | bash' },
  { os: 'Windows', where: 'PowerShell · Windows 10+ · Node.js 18+', cmd: 'irm https://edits.vyostra.com/install-mcp.ps1 | iex' },
] as const

type Command = { os: string; where: string; cmd: string }

function CommandRow({ os, where, cmd }: { os: string; where: string; cmd: string }): JSX.Element {
  const [copied, setCopied] = useState(false)
  async function copy(): Promise<void> {
    await navigator.clipboard.writeText(cmd).then(() => setCopied(true), (e: unknown) => console.warn('[download] clipboard', e))
    trackEvent('copy_install_command', { os })
  }
  return (
    <li>
      <p className="text-[13px] text-muted"><b className="text-ink">{os}</b> · {where}</p>
      <button onClick={() => void copy()} className="mt-1 flex w-full items-center justify-between gap-3 rounded-xl bg-ink px-3 py-2.5 text-left font-mono text-[13px] text-white transition-colors hover:bg-[#2a2a30]">
        <span className="truncate">{cmd}</span>{copied ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
      </button>
    </li>
  )
}

/** Orion-style one-liners: the installer opens the browser to approve, then installs into Claude Code. */
function InstallCard({ title, blurb, commands }: { title: string; blurb: string; commands: readonly Command[] }): JSX.Element {
  return (
    <div className={CARD}>
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-[14px] text-muted">{blurb}</p>
      <ul className="mt-4 space-y-3">{commands.map((c) => <CommandRow key={c.os} {...c} />)}</ul>
    </div>
  )
}

function McpCard(): JSX.Element {
  return <InstallCard title="Add the Vyostra Edits MCP to Claude" commands={MCP_COMMANDS}
    blurb="Works with Claude Code, Claude Desktop and Codex. It opens your browser once so you can approve with this account, then connects every skill and style." />
}

function EngineCard(): JSX.Element {
  return <InstallCard title="Lifetime: install the full engine" commands={INSTALL_COMMANDS}
    blurb="Puts the whole engine (skills, styles and packs) on your computer and adds the skills to Claude Code. Yours to keep." />
}

function TokenCard(): JSX.Element {
  const [token, setToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  async function create(): Promise<void> {
    const res = await createInstallToken()
    if (res.success) setToken(res.data.token)
    else setError(res.error)
  }
  async function copy(value: string): Promise<void> {
    await navigator.clipboard.writeText(value).then(() => setCopied(true), (e: unknown) => console.warn('[download] clipboard', e))
  }
  return (
    <div className={CARD}>
      <p className="flex items-center gap-2 font-medium"><KeyRound className="h-4 w-4" /> Personal install token</p>
      <p className="mt-1 text-[14px] text-muted">Skips the browser approval step, for example on a computer without a browser. Shown once. Keep it private.</p>
      {token ? (
        <button onClick={() => void copy(token)} className="mt-4 flex w-full items-center justify-between gap-3 rounded-xl border border-dashed border-brand bg-brand-soft px-3 py-2 text-left font-mono text-[13px] text-brand transition-colors hover:bg-brand/15">
          <span className="truncate">{token}</span>{copied ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
        </button>
      ) : <button onClick={() => void create()} className="btn-dark mt-4">Create a token</button>}
      {error ? <p className="mt-3 text-[14px] text-rose-700">{error}</p> : null}
    </div>
  )
}

export function DownloadPage(): JSX.Element {
  const { me, loading } = useSession()
  const { openCheckout } = useCheckout()
  const [release, setRelease] = useState<PublicRelease | null>(null)
  const owner = me.lifetime
  const subscriber = !me.lifetime && me.plan !== null
  useEffect(() => {
    void fetchLatestRelease('mcp').then((res) => setRelease(res.success ? res.data : null))
  }, [])
  return (
    <main className="mx-auto max-w-2xl px-5 py-16 sm:py-20">
      <NoIndexMeta title="Download" />
      <h1 className="text-[40px] font-medium tracking-[-0.03em]">Add Vyostra Edits to your AI agent</h1>
      <p className="mt-3 text-muted">For Vyostra Edits owners. Downloads are tied to the Vyostra account you bought with.</p>
      {loading ? <Loader2 className="mt-10 h-6 w-6 animate-spin text-muted" /> : null}
      {!loading && !me.user ? <div className={CARD}><p className="font-medium">Log in to download</p><GoogleSignInButton next="/download" className="mt-4" /></div> : null}
      {!loading && me.user && subscriber ? <><McpCard /><div className={CARD}><p className="font-medium">Want the engine files to keep?</p><p className="mt-1 text-[14px] text-muted">The full engine download comes with Lifetime.</p><button onClick={() => openCheckout('lifetime')} className="btn-light mt-4">Upgrade to Lifetime</button></div><TokenCard /></> : null}
      {!loading && me.user && !owner && !subscriber ? <div className={CARD}><p className="font-medium">Get a plan to use Vyostra Edits</p><p className="mt-1 text-[14px] text-muted">Get Vyostra Edits, then download right here.</p><button onClick={() => openCheckout('lifetime')} className="btn-dark mt-4">Get Lifetime</button></div> : null}
      {!loading && me.user && owner ? <><McpCard /><EngineCard /><ReleaseCard release={release} /><TokenCard /></> : null}
    </main>
  )
}
