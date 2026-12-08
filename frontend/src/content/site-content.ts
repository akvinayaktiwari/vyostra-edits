// All marketing copy for the landing page, kept out of the components.

export const SUPPORT_EMAIL: string = import.meta.env.VITE_SUPPORT_EMAIL ?? 'support@vyostra.com'

export interface Layer {
  name: string
  blurb: string
  color: string
}

export const LAYERS: readonly Layer[] = [
  { name: 'Cut', blurb: 'Dead air, ums and retakes gone', color: '#7c3aed' },
  { name: 'Type', blurb: 'Captions that hit on the beat', color: '#f97316' },
  { name: 'Motion', blurb: 'Graphics built from your words', color: '#06b6d4' },
  { name: 'Sound', blurb: 'SFX, music and auto-ducking', color: '#ec4899' },
  { name: 'Camera', blurb: 'Punch-ins, pans and reframes', color: '#22c55e' },
]

export const WORKS_WITH: readonly string[] = ['Claude Code', 'Claude Desktop', 'ChatGPT (Codex)', 'macOS', 'Windows']

export interface Skill {
  slug: string
  name: string
  tagline: string
  isNew?: boolean
  gradient: string
}

export const SKILLS: readonly Skill[] = [
  { slug: 'marquee', name: 'Marquee', tagline: 'Giant words that stand behind you', isNew: true, gradient: 'from-amber-300 via-orange-400 to-rose-500' },
  { slug: 'slice', name: 'Slice', tagline: 'Hard cuts with split-frame reveals', gradient: 'from-violet-500 via-fuchsia-500 to-pink-400' },
  { slug: 'vortex', name: 'Vortex', tagline: 'Spinning transitions for high energy', gradient: 'from-sky-400 via-indigo-500 to-violet-600' },
  { slug: 'newsprint', name: 'Newsprint', tagline: 'Cut-out collage explainers from a script', isNew: true, gradient: 'from-stone-200 via-stone-400 to-stone-700' },
  { slug: 'noir', name: 'Noir', tagline: 'Moody black and white with bold type', gradient: 'from-zinc-500 via-zinc-800 to-black' },
  { slug: 'whiteboard', name: 'Whiteboard', tagline: 'Clean explainer with drawn-on diagrams', gradient: 'from-slate-100 via-blue-200 to-blue-400' },
  { slug: 'velvet', name: 'Velvet', tagline: 'Warm grade, slow push-ins, soft serif', isNew: true, gradient: 'from-rose-800 via-red-900 to-stone-900' },
  { slug: 'neon', name: 'Neon', tagline: 'Glow captions and synth-wave colour', gradient: 'from-cyan-400 via-violet-600 to-fuchsia-600' },
  { slug: 'polaroid', name: 'Polaroid', tagline: 'Film grain, light leaks, retro frames', gradient: 'from-yellow-200 via-amber-400 to-orange-600' },
]

export interface Specialist {
  name: string
  role: string
  does: readonly string[]
}

export const SPECIALISTS: readonly Specialist[] = [
  { name: 'Cut', role: 'The editor', does: ['Removes silences and filler words', 'Picks the strongest take', 'Keeps the hook in the first second'] },
  { name: 'Type', role: 'The typographer', does: ['Word-by-word captions', 'Text that sits behind your head', 'Emphasis on the words that matter'] },
  { name: 'Motion', role: 'The animator', does: ['Charts, lists and callouts from speech', 'Kinetic titles', 'B-roll placement'] },
  { name: 'Sound', role: 'The sound designer', does: ['Whooshes and hits on cuts', 'Music that ducks under voice', 'Loudness for phone speakers'] },
  { name: 'Camera', role: 'The camera operator', does: ['Punch-ins on punchlines', 'Smooth reframes to 9:16', 'Subtle handheld movement'] },
  { name: 'You', role: 'The director', does: ['Say what you want in plain words', 'Undo any step', 'Nudge anything on the timeline'] },
]

export type Mark = 'yes' | 'no' | 'partial' | string

export interface CompareRow {
  label: string
  cells: readonly Mark[]
}

export const COMPARE_COLUMNS: readonly string[] = ['Vyostra Edits', 'CapCut', 'Descript', 'Opus Clip', 'Freelance editor']

// Keep competitor cells factual and current before launch: check each product's pricing page.
export const COMPARE_ROWS: readonly CompareRow[] = [
  { label: 'What you pay', cells: ['One payment, yours forever', 'Monthly plan', 'Monthly plan', 'Monthly plan', 'Per video'] },
  { label: 'Finished edit from one request', cells: ['yes', 'no', 'partial', 'partial', 'yes'] },
  { label: "Copies a creator's style", cells: ['yes', 'no', 'no', 'no', 'partial'] },
  { label: 'Every cut editable by hand', cells: ['yes', 'yes', 'yes', 'partial', 'no'] },
  { label: 'Where your footage goes', cells: ['Stays on your computer', 'Their app', 'Their cloud', 'Their cloud', 'Their inbox'] },
]

export interface FaqItem {
  q: string
  a: string
}

export const FAQ: readonly FaqItem[] = [
  { q: 'What is Vyostra Edits?', a: 'An add-on that teaches Claude and ChatGPT to edit video. You give your AI a raw clip and a sentence, and it hands back a finished vertical short with cuts, captions, motion graphics and sound.' },
  { q: 'What is an MCP, and why does my AI need one?', a: 'MCP (Model Context Protocol) is how AI apps plug into tools. On its own your AI can describe an edit but cannot make one. The Vyostra Edits MCP gives it a real timeline, a renderer and our editing skills.' },
  { q: 'How do I add it to Claude or ChatGPT?', a: 'Run the one-line installer for your system, approve the sign-in in your browser, and restart your AI app. The Install section below has the exact steps.' },
  { q: 'Does it work with ChatGPT?', a: 'Yes, through Codex, which comes with paid ChatGPT plans. It also works in Claude Code and Claude Desktop.' },
  { q: 'Do I need a separate desktop app?', a: 'No. Everything happens inside the AI app you already use. Videos render on your computer.' },
  { q: 'What do I give it?', a: 'A raw clip, ideally vertical and 10 to 60 seconds long, plus what you want in plain words. Some skills, like Newsprint, only need a topic or a script.' },
  { q: 'What do I get back?', a: 'A 1080×1920 MP4 ready for Reels, Shorts and TikTok, plus an editable timeline you can keep changing by chat.' },
  { q: 'Is it good for short-form video?', a: 'That is all it does. Every skill is tuned for vertical, sound-on, hook-first video that people watch on phones.' },
  { q: 'Which skill should I pick?', a: 'Talking head or podcast clip: Marquee or Slice. Explainer: Whiteboard or Newsprint. Aesthetic or lifestyle: Velvet, Polaroid or Noir. High energy: Vortex or Neon.' },
  { q: 'How do I use a skill?', a: 'Name it in your request, for example "use Marquee on ~/Desktop/clip.mp4 and cut the pauses first". Or leave it out and let the agent choose.' },
  { q: 'Do I need to know how to edit video?', a: 'No. Ask for changes the way you would ask a human editor. If you do know editing, you can open the timeline and adjust any cut by hand.' },
  { q: 'How long does it take?', a: 'A few minutes for a typical short, depending on clip length and your computer.' },
  { q: 'Does it upload my videos?', a: 'No. Your footage stays on your computer. Only your text requests go to your AI provider, as they normally would.' },
  { q: 'How much does it cost?', a: 'Monthly, Yearly, or a one-time Lifetime licence. Lifetime is on a launch price that rises as slots sell out. See Pricing above.' },
  { q: 'Which payment methods do you accept?', a: 'Cards, UPI, net banking and wallets through Razorpay. International cards are charged in USD.' },
  { q: 'Can I get a refund?', a: 'Sales are final, so please check the requirements first: macOS 12+ or Windows 10/11 (64-bit), and Claude Code, Claude Desktop or Codex. If a licence fails to unlock, or you were charged twice, email us and we will fix it.' },
  { q: 'How do I get help?', a: `Email ${SUPPORT_EMAIL}. We reply within 2 business days.` },
]

export interface InstallStep {
  title: string
  body: string
}

export const INSTALL_STEPS: readonly InstallStep[] = [
  { title: 'Install the Vyostra Edits MCP', body: 'Paste one line into your terminal. It downloads the editor and registers it with your AI apps.' },
  { title: 'It connects itself', body: 'Claude Code, Claude Desktop and Codex pick it up automatically. No config files to edit.' },
  { title: 'Sign in once', body: 'Your browser opens. Approve with the email you bought with, and your licence unlocks.' },
  { title: 'Ask for an edit', body: 'Type /vyostra-edits with a clip path and what you want. The finished short lands in your Movies folder.' },
]

export const INSTALL_COMMANDS = {
  mac: 'curl -fsSL https://vyostra.com/edits/install.sh | sh',
  windows: 'irm https://vyostra.com/edits/install.ps1 | iex',
} as const

export const FOOTER_LINKS: ReadonlyArray<{ heading: string; links: ReadonlyArray<{ label: string; href: string }> }> = [
  {
    heading: 'Explore',
    links: [
      { label: 'Docs', href: '/docs' },
      { label: 'Skills', href: '/#skills' },
      { label: 'Pricing', href: '/#pricing' },
      { label: 'FAQ', href: '/#faq' },
    ],
  },
  {
    heading: 'Use cases',
    links: [
      { label: 'AI reels editor', href: '/#skills' },
      { label: 'Auto captions', href: '/#specialists' },
      { label: 'Edit like your favourite creator', href: '/#clone' },
      { label: 'Remove silence and filler words', href: '/#specialists' },
      { label: 'Podcast clip editor', href: '/#demo' },
    ],
  },
  {
    heading: 'Works with',
    links: [
      { label: 'Claude Code', href: '/docs#apps' },
      { label: 'Claude Desktop', href: '/docs#apps' },
      { label: 'Codex', href: '/docs#apps' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Refund Policy', href: '/refund' },
    ],
  },
]
