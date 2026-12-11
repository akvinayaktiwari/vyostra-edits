// Product and intent pages. Facts only from site-content.ts and pricing-config.ts.

import { LIFETIME_FULL_PRICE, LAUNCH_LADDER, MONTHLY_PRICE, YEARLY_PRICE } from '../lib/pricing'
import type { LandingPage } from '../types/seo'
import { FAQ, INSTALL_COMMANDS } from './site-content'
import type { FaqItem } from './site-content'

const UPDATED_AT = '2026-12-11'

function faq(...questions: string[]): FaqItem[] {
  return FAQ.filter((item) => questions.includes(item.q))
}

const LAUNCH_PRICE = LAUNCH_LADDER[0]?.price ?? LIFETIME_FULL_PRICE

const SETUP_STEPS = [
  `Install the MCP. On macOS run: ${INSTALL_COMMANDS.mac}. On Windows (PowerShell) run: ${INSTALL_COMMANDS.windows}.`,
  'It connects itself: Claude Code, Claude Desktop and Codex pick it up automatically. If Claude Code does not, restart it.',
  'Approve once in your browser with the email you bought with.',
  'Ask for an edit: give it your raw clip and say what you want, like you would to an editor.',
]

export const CLAUDE_PAGE: LandingPage = {
  path: '/claude-video-editor/',
  title: 'Claude video editor: can Claude edit videos?',
  description: 'On its own Claude can describe an edit but not make one. Vyostra Edits adds a renderer, 31 skills and 35 styles to Claude Code and Claude Desktop.',
  updatedAt: UPDATED_AT,
  group: 'Product',
  summary: 'How Claude Code and Claude Desktop edit video with the Vyostra Edits MCP, and how to set it up.',
  eyebrow: 'Claude',
  h1: 'Can Claude edit videos? Yes, with Vyostra Edits',
  intro: 'On its own, Claude can describe an edit but cannot make one. Vyostra Edits is an MCP that gives Claude Code and Claude Desktop a renderer, 31 editing skills and 35 ready styles, so Claude can turn a raw clip into a finished short on your computer.',
  video: { src: 'amber', before: 'raw/vortex', beforeText: 'Raw clip · 0:18', title: 'A raw clip edited by Claude in the Amber style', caption: 'Amber edit · 0:16' },
  prompt: 'Edit ~/Desktop/podcast.mp4 into a 9:16 short: cut the pauses, then add animated captions',
  sections: [
    { heading: 'What does Claude need to edit video?', body: ['A tool to do the editing. MCP (Model Context Protocol) is how AI apps plug into tools, and the Vyostra Edits MCP is the one that renders video. You add it once; after that you ask Claude for edits in chat.'] },
    { heading: 'How do I set it up in Claude?', body: SETUP_STEPS },
    { heading: 'Where is the video edited?', body: ['On your computer. Your footage is never uploaded, and you get back a 9:16 MP4 at 1080×1920 plus a timeline you can keep editing by chat.'] },
  ],
  faq: faq('Which AI app do I need?', 'Do I need the Vyostra Edits desktop app?', 'How long does it take?', 'Does it upload my videos?'),
  related: ['/video-editing-mcp/', '/chatgpt-video-editor/', '/docs/', '/pricing/'],
}

export const CHATGPT_PAGE: LandingPage = {
  path: '/chatgpt-video-editor/',
  title: 'Edit video with ChatGPT through Codex',
  description: 'Vyostra Edits works in Codex, included with paid ChatGPT plans. Give it a raw clip and get a finished 9:16 short, made on your computer.',
  updatedAt: UPDATED_AT,
  group: 'Product',
  summary: 'Editing short-form video with ChatGPT through Codex and the Vyostra Edits MCP.',
  eyebrow: 'ChatGPT',
  h1: 'Edit video with ChatGPT, through Codex',
  intro: 'Vyostra Edits works with ChatGPT through Codex, which comes with paid ChatGPT plans. Add the MCP once, give Codex a raw clip, and it makes a finished 9:16 short on your computer.',
  video: { src: 'marquee', before: 'raw/marquee', beforeText: 'Raw clip · 0:15', title: 'A raw clip edited in the Marquee style', caption: 'Marquee edit · 0:12' },
  prompt: 'Edit ~/Desktop/take1.mov into a 9:16 short in the Marquee style',
  sections: [
    { heading: 'Does Vyostra Edits work with ChatGPT?', body: ['Yes, through Codex, which comes with paid ChatGPT plans. Codex picks up the MCP automatically after you install it.'] },
    { heading: 'How do I set it up?', body: SETUP_STEPS },
    { heading: 'What can I ask for?', body: ['Anything from one job, such as captions or cutting pauses, to a full reel in a named style. Or describe what you want and the AI picks the skill.'] },
  ],
  faq: faq('Which AI app do I need?', 'What do I give it?', 'What do I get back?'),
  related: ['/claude-video-editor/', '/video-editing-mcp/', '/use-cases/', '/pricing/'],
}

export const MCP_PAGE: LandingPage = {
  path: '/video-editing-mcp/',
  title: 'Video editing MCP for Claude and Codex',
  description: 'What a video editing MCP is, and what the Vyostra Edits MCP adds to Claude and Codex: a local renderer, 31 skills, 35 styles and finished shorts.',
  updatedAt: UPDATED_AT,
  group: 'Product',
  summary: 'What an MCP is and what the Vyostra Edits video editing MCP gives an AI app.',
  eyebrow: 'MCP',
  h1: 'A video editing MCP for Claude and Codex',
  intro: 'Vyostra Edits is a video editing MCP: a tool that plugs into Claude Code, Claude Desktop and Codex and lets them make finished short-form videos. It adds a renderer, 31 editing skills and 35 ready styles, and it runs on your computer.',
  video: { src: 'demo', title: 'Claude editing a podcast clip with the MCP', caption: 'Transcribe, cut, b-roll, labels, music, checked frames' },
  prompt: 'Turn this podcast clip into a reel: ~/Desktop/podcast-clip.mp4',
  sections: [
    { heading: 'What is an MCP?', body: ['MCP (Model Context Protocol) is how AI apps plug into tools. On its own an AI app can describe an edit but cannot make one; an MCP gives it the tools to do the work.'] },
    { heading: 'What does the Vyostra Edits MCP do?', body: ['It makes finished shorts rather than rough cuts: each skill is a complete reel recipe covering the cut, captions, motion, camera and sound. You get a 9:16 MP4 plus a timeline you can keep editing by chat.'] },
    { heading: 'Do I need a separate app?', body: ['No. Everything happens inside the AI app you already use. In Claude Code every skill is also a slash command: type /mcp__vyostra-edits to see them.'] },
  ],
  faq: faq('What is an MCP, and why does Claude need one?', 'Does it upload my videos?', 'Do I need to know how to edit video?'),
  related: ['/claude-video-editor/', '/chatgpt-video-editor/', '/skills/', '/docs/'],
}

export const PRICING_PAGE: LandingPage = {
  path: '/pricing/',
  title: 'Pricing: Monthly, Yearly or Lifetime',
  description: `Vyostra Edits costs $${MONTHLY_PRICE} a month, $${YEARLY_PRICE} a year, or one Lifetime payment from $${LAUNCH_PRICE} at the launch price, rising as spots sell.`,
  updatedAt: UPDATED_AT,
  group: 'Pricing',
  summary: `Plans: Monthly $${MONTHLY_PRICE}, Yearly $${YEARLY_PRICE}, Lifetime from $${LAUNCH_PRICE} (launch price, rising to $${LIFETIME_FULL_PRICE}).`,
  eyebrow: 'Pricing',
  h1: 'Vyostra Edits pricing',
  intro: `Vyostra Edits costs $${MONTHLY_PRICE} a month, $${YEARLY_PRICE} a year, or one Lifetime payment. Lifetime starts at $${LAUNCH_PRICE} at the launch price and rises as spots sell, up to $${LIFETIME_FULL_PRICE}. Lifetime also includes the full engine download.`,
  prompt: 'Edit ~/Desktop/take1.mov into a 9:16 short in the Amber style',
  sections: [
    { heading: 'How does the Lifetime launch price work?', body: [`Lifetime is sold in tiers: ${LAUNCH_LADDER.map((step) => `${step.label.toLowerCase()} pay $${step.price}`).join(', ')}.`] },
    { heading: 'What do I need before I buy?', body: ['macOS 12+ or Windows 10/11, and Claude Code, Claude Desktop or Codex (included with paid ChatGPT plans).'] },
    { heading: 'Can I get a refund?', body: ['All sales are final, so please check the requirements above before you buy. If your licence fails to unlock, or you are charged twice, email us and we will fix it.'] },
  ],
  faq: faq('How much does it cost?', 'Can I get a refund?', 'Which AI app do I need?'),
  related: ['/claude-video-editor/', '/skills/', '/refund/', '/docs/'],
}

export const PRODUCT_PAGES: readonly LandingPage[] = [CLAUDE_PAGE, CHATGPT_PAGE, MCP_PAGE]
