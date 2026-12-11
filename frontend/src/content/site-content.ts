// All marketing copy for the landing page, kept out of the components.

export const SUPPORT_EMAIL: string = import.meta.env.VITE_SUPPORT_EMAIL ?? 'support@vyostra.com'

/** The five layer colours double as the brand "tile" palette used across the page. */
export const TILE_COLORS = {
  violet: ['#a78bfa', '#6d28d9'],
  orange: ['#fdba74', '#ea580c'],
  cyan: ['#67e8f9', '#0e7490'],
  pink: ['#f9a8d4', '#be185d'],
  green: ['#86efac', '#15803d'],
} as const

export type TileColor = keyof typeof TILE_COLORS

export interface Layer {
  name: string
  blurb: string
  color: TileColor
}

export const LAYERS: readonly Layer[] = [
  { name: 'Cut', blurb: 'Pauses, ums and retakes gone', color: 'violet' },
  { name: 'Type', blurb: 'Captions on every word', color: 'orange' },
  { name: 'Motion', blurb: 'Graphics built from what you say', color: 'cyan' },
  { name: 'Sound', blurb: 'SFX on the beat, music under your voice', color: 'pink' },
  { name: 'Camera', blurb: 'Punch-ins, pans and reframes', color: 'green' },
]

export const WORKS_WITH: readonly string[] = ['Claude Code', 'Claude Desktop', 'ChatGPT (Codex)', 'macOS', 'Windows']

export interface Skill {
  slug: string
  name: string
  tagline: string
  isNew?: boolean
  /** Shown first and large in the looks grid, and first in before/after. */
  featured?: boolean
  gradient: string
  caption: string
  /** The unedited clip this skill's edit was made from: /videos/raw/<rawClip>.mp4 */
  rawClip: string
  /** Shown under the BEFORE clip, e.g. "Raw clip · 0:15". */
  beforeText: string
  /** Shown under the AFTER clip, e.g. "0:12". */
  afterLen: string
}

/** Videos load from /videos/<slug>.mp4 when present (see public/videos/README.md). */
export const SKILLS: readonly Skill[] = [
  { slug: 'amber', name: 'Amber', tagline: '3D words stand behind your head, in a warm film glow', isNew: true, featured: true, gradient: 'from-amber-200 via-orange-500 to-stone-900', caption: 'weak coffee', rawClip: 'vortex', beforeText: 'Raw clip · 0:18', afterLen: '0:16' },
  { slug: 'marquee', name: 'Marquee', tagline: 'One giant word behind you on every phrase', isNew: true, gradient: 'from-amber-300 via-orange-500 to-rose-600', caption: 'every word', rawClip: 'marquee', beforeText: 'Raw clip · 0:15', afterLen: '0:12' },
  { slug: 'slice', name: 'Slice', tagline: 'Words between you and the wall, plus charts', gradient: 'from-zinc-700 via-stone-600 to-amber-700', caption: 'hooked', rawClip: 'slice', beforeText: 'Raw clip · 0:23', afterLen: '0:23' },
  { slug: 'vortex', name: 'Vortex', tagline: 'Glass ribbon and floating cards behind you', gradient: 'from-emerald-400 via-teal-700 to-zinc-900', caption: 'every day', rawClip: 'vortex', beforeText: 'Raw clip · 0:18', afterLen: '0:14' },
  { slug: 'newsprint', name: 'Newsprint', tagline: 'A cut-out story film from a script, no camera', isNew: true, gradient: 'from-sky-200 via-amber-100 to-stone-400', caption: '410 days', rawClip: 'script', beforeText: 'Script · 11 lines', afterLen: '0:39' },
  { slug: 'noir', name: 'Noir', tagline: 'Huge neon words slam in behind your head', gradient: 'from-blue-700 via-indigo-950 to-black', caption: 'new', rawClip: 'glasses', beforeText: 'Raw clip · 0:09', afterLen: '0:09' },
  { slug: 'whiteboard', name: 'Whiteboard', tagline: 'Cards on a paper board, marked by hand', gradient: 'from-stone-50 via-orange-50 to-amber-100', caption: 'the next platform', rawClip: 'interview', beforeText: 'Raw clip · 0:27', afterLen: '0:27' },
  { slug: 'velvet', name: 'Velvet', tagline: 'Velvet studio, glass cards, a soft gold glow', isNew: true, gradient: 'from-rose-700 via-red-900 to-stone-950', caption: 'another', rawClip: 'velvet', beforeText: 'Raw clip · 0:12', afterLen: '0:10' },
  { slug: 'neon', name: 'Neon', tagline: 'Gold word behind you, karaoke captions', gradient: 'from-zinc-800 via-zinc-900 to-yellow-700', caption: 'explorer', rawClip: 'glasses', beforeText: 'Raw clip · 0:09', afterLen: '0:09' },
  { slug: 'polaroid', name: 'Polaroid', tagline: 'Film grain, light leaks and retro frames', gradient: 'from-yellow-200 via-amber-500 to-orange-700', caption: 'retro', rawClip: 'interview', beforeText: 'Raw clip · 0:27', afterLen: '0:27' },
]

export type Mark = 'yes' | 'partial' | 'no'

export interface CompareCell {
  mark: Mark
  text: string
}

export interface Competitor {
  name: string
  price: string
  plan: string
}

// Competitor prices: check each pricing page before publishing (they change).
export const COMPETITORS: readonly Competitor[] = [
  { name: 'CapCut', price: '$19.99/mo', plan: 'Pro plan' },
  { name: 'Descript', price: '$24/mo', plan: 'Hobbyist plan' },
  { name: 'Opus Clip', price: '$15/mo', plan: 'Starter plan' },
  { name: 'Freelance editor', price: 'Per video', plan: 'No fixed price' },
]

export interface CompareRow {
  label: string
  icon: string
  ours: string
  cells: readonly CompareCell[]
}

export const COMPARE_ROWS: readonly CompareRow[] = [
  { label: 'What you pay', icon: '$', ours: 'Once, every update included', cells: [{ mark: 'no', text: '$240 every year' }, { mark: 'no', text: '$288 every year' }, { mark: 'no', text: '$180 every year' }, { mark: 'no', text: 'For every video' }] },
  { label: 'Edits from one request', icon: '✦', ours: 'Cuts, captions, motion, music and colour', cells: [{ mark: 'partial', text: 'Some auto tools' }, { mark: 'partial', text: 'Some AI tools' }, { mark: 'partial', text: 'Clips and captions' }, { mark: 'partial', text: 'Yes, in days' }] },
  { label: "Copies a creator's style", icon: '◎', ours: 'From their latest reels', cells: [{ mark: 'partial', text: 'Templates only' }, { mark: 'no', text: 'No' }, { mark: 'no', text: 'No' }, { mark: 'partial', text: 'If you brief them well' }] },
  { label: 'Every cut editable by hand', icon: '✎', ours: 'Real timeline', cells: [{ mark: 'yes', text: 'Yes' }, { mark: 'yes', text: 'Yes' }, { mark: 'partial', text: 'Basic editor' }, { mark: 'partial', text: 'Ask for a revision' }] },
  { label: 'Where your footage goes', icon: '⌂', ours: 'Stays on your computer', cells: [{ mark: 'partial', text: 'Its app and cloud' }, { mark: 'no', text: 'Their cloud' }, { mark: 'no', text: 'Their cloud' }, { mark: 'no', text: 'Sent to a person' }] },
]

export interface FaqItem {
  q: string
  a: string
}

export const FAQ: readonly FaqItem[] = [
  { q: 'What is Vyostra Edits?', a: 'An MCP for Claude and ChatGPT that turns your raw, unedited short clips into finished shorts: tight cuts, motion graphics, sound effects and premium typography. You add it to Claude Code, Claude Desktop or Codex (ChatGPT) once, and every video is made on your computer.' },
  { q: 'What is an MCP, and why does Claude need one?', a: 'MCP (Model Context Protocol) is how AI apps plug into tools. On its own, Claude can describe an edit but cannot make one. The Vyostra Edits MCP gives it a renderer, 31 editing skills and 35 ready styles.' },
  { q: 'How do I add Vyostra Edits to Claude or ChatGPT?', a: 'Paste one line into Claude Code or Codex, or run the installer for your system. Then approve in your browser with the email you bought with. The Install section above has the exact steps.' },
  { q: 'Does it work with ChatGPT?', a: 'Yes, through Codex, which comes with paid ChatGPT plans.' },
  { q: 'Do I need the Vyostra Edits desktop app?', a: 'No. Everything happens inside the AI app you already use.' },
  { q: 'What do I give it?', a: 'A raw clip, ideally vertical and 10 to 60 seconds long. The animation and voiceover skills only need a topic or a script.' },
  { q: 'What do I get back?', a: 'A 9:16 MP4, 1080×1920, ready for Reels, Shorts and TikTok, plus a timeline you can keep editing by chat.' },
  { q: 'Is Vyostra Edits good for short-form video editing?', a: 'It is built only for that: vertical, sound-on, hook-first video that people watch on their phones.' },
  { q: 'Why is it a good editor for Reels, Shorts and TikTok?', a: 'Every skill is a complete reel recipe covering the cut, captions, motion, camera and sound, so one request gets you a post-ready short instead of a rough cut.' },
  { q: 'Which skill should I pick?', a: 'Podcast or talking head: the talking-head edit, animated captions and video effects. Explainer or data: stat chart, timeline, map route or paper desk. Product: app mockup, screen zoom or exploded teardown. Or just describe what you want and Claude picks the skill.' },
  { q: 'How do I use a skill?', a: 'Ask in plain words with your clip, for example: add animated captions to ~/Desktop/take1.mov. In Claude Code every skill is also a slash command: type /mcp__vyostra-edits to see them.' },
  { q: 'Which AI app do I need?', a: 'Claude Code, Claude Desktop, or Codex with a paid ChatGPT plan.' },
  { q: 'Do I need to know how to edit video?', a: 'No. Ask for changes the way you would ask an editor. Each change is one undo step on the timeline.' },
  { q: 'How long does it take?', a: 'A few minutes for a short.' },
  { q: 'Does it upload my videos?', a: 'No. Your footage stays on your computer.' },
  { q: 'How much does it cost?', a: 'Monthly is $29 a month, Yearly is $99 a year, or Lifetime is one payment at the launch price. The Lifetime price rises as spots sell.' },
  { q: 'Can I get a refund?', a: 'All sales are final, so please check before you buy that you have macOS 12+ or Windows 10/11, and Claude Code, Claude Desktop or Codex. If your licence fails to unlock, or you are charged twice, email us and we will fix it.' },
]

export interface InstallStep {
  title: string
  body: string
}

export const INSTALL_STEPS: readonly InstallStep[] = [
  { title: 'Install the Vyostra Edits MCP', body: 'Paste one line in Claude Code or Codex, or run the installer for your system. It downloads the editor and wires it into your AI apps.' },
  { title: 'It connects itself', body: 'Claude Code, Claude Desktop and Codex pick it up automatically. Nothing to configure. If Claude Code does not pick it up, restart it.' },
  { title: 'Approve once in your browser', body: 'The installer opens your browser once so you can approve it with the email you bought with. That is it: no app window, no settings.' },
  { title: 'Ask for an edit', body: 'Give Claude or Codex your raw, unedited clip and say what you want, like you would to an editor. You get an MP4 ready to post.' },
]

/** A few of the 31 real skills in the MCP, by their plain names. */
export const SKILL_HIGHLIGHTS: readonly string[] = [
  'Amber 3D titles', 'Animated captions', '51 video effects', 'Talking-head edit', 'Stat chart', '3D map route', 'Timeline',
  'App mockup', 'Screen zoom', 'Countdown', 'Lower thirds', 'Voiceover', 'Short-form video',
]

export const INSTALL_COMMANDS = {
  mac: 'curl -fsSL https://edits.vyostra.com/install-mcp.sh | bash',
  windows: 'irm https://edits.vyostra.com/install-mcp.ps1 | iex',
} as const

export const REQUIREMENTS: readonly string[] = [
  'Runs on your computer: no server in between',
  'No desktop app needed',
  'Claude Code, Claude Desktop or Codex (ChatGPT)',
  'A Vyostra Edits licence',
]

export const FOOTER_LINKS: ReadonlyArray<{ heading: string; links: ReadonlyArray<{ label: string; href: string }> }> = [
  { heading: 'Explore', links: [{ label: 'Docs: add it to your AI app', href: '/docs/' }, { label: 'Skills and styles', href: '/skills/' }, { label: 'Pricing', href: '/pricing/' }, { label: 'What is a video editing MCP?', href: '/video-editing-mcp/' }, { label: 'FAQ', href: '/#faq' }] },
  { heading: 'Use cases', links: [{ label: 'AI reels editor', href: '/use-cases/reels-editor/' }, { label: 'Auto captions for video', href: '/use-cases/auto-captions/' }, { label: 'Edit like your favourite creator', href: '/use-cases/edit-like-a-creator/' }, { label: 'Remove silence and filler words', href: '/use-cases/remove-silence-and-filler-words/' }, { label: 'Motion graphics from text', href: '/use-cases/motion-graphics-from-text/' }, { label: 'Podcast to Shorts', href: '/use-cases/podcast-to-shorts/' }] },
  { heading: 'Works with', links: [{ label: 'Claude Code', href: '/claude-video-editor/' }, { label: 'Claude Desktop', href: '/claude-video-editor/' }, { label: 'ChatGPT (Codex)', href: '/chatgpt-video-editor/' }] },
  { heading: 'Legal', links: [{ label: 'Terms of Service', href: '/terms/' }, { label: 'Privacy Policy', href: '/privacy/' }, { label: 'Refund Policy', href: '/refund/' }] },
]
