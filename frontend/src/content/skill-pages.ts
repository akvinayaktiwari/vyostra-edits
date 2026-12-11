// /skills/ and /skills/<slug>/ pages. Built from SKILLS in site-content.ts, so names, taglines and
// clip lengths come from the same data the home page shows. Do not add facts here that SKILLS lacks.

import type { LandingPage } from '../types/seo'
import { SKILLS } from './site-content'
import type { Skill } from './site-content'

const UPDATED_AT = '2026-12-11'

export const SKILLS_HUB: LandingPage = {
  path: '/skills/',
  title: 'Skills and styles for AI video edits',
  description: 'Vyostra Edits gives Claude and ChatGPT 31 editing skills and 35 styles. See each look with a real before and after clip.',
  updatedAt: UPDATED_AT,
  group: 'Skills',
  summary: 'Every showcased style with its before and after clip, plus the skills Claude and Codex can use.',
  eyebrow: 'Skills',
  h1: 'Skills and styles for Claude and ChatGPT',
  intro: 'Vyostra Edits adds 31 editing skills and 35 styles to Claude Code, Claude Desktop and Codex. Each style is a complete reel recipe: the cut, captions, motion, camera and sound. Pick one by name, or describe the look you want and Claude chooses.',
  prompt: 'Edit ~/Desktop/take1.mov into a 9:16 short in the Marquee style',
  sections: [
    { heading: 'What is the difference between a skill and a style?', body: ['A skill is one job the editor can do, such as animated captions, a stat chart, a 3D map route or a voiceover. A style is a finished look that combines several skills into one reel recipe. Both are available in the AI app you already use.'] },
    { heading: 'How do I use a skill in Claude Code?', body: ['Ask in plain words with your clip. In Claude Code every skill is also a slash command: type /mcp__vyostra-edits to see them all.'] },
  ],
  related: ['/use-cases/', '/video-editing-mcp/', '/docs/'],
}

/** "One giant word" -> "one giant word"; leaves "3D words" alone. */
function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1)
}

function seconds(label: string): string {
  const match = /(\d+):(\d{2})/.exec(label)
  if (!match) return label
  return `${Number(match[1]) * 60 + Number(match[2])} seconds`
}

function inputSentence(skill: Skill): string {
  if (skill.rawClip === 'script') return `The example below started as a script (${skill.beforeText.replace('Script · ', '')}), with no camera footage, and came out as a ${seconds(skill.afterLen)} film.`
  return `The example below started as a ${seconds(skill.beforeText)} raw clip and came out as a finished ${seconds(skill.afterLen)} short.`
}

function siblingPaths(skill: Skill): string[] {
  const others = SKILLS.filter((s) => s.slug !== skill.slug).slice(0, 3).map((s) => `/skills/${s.slug}/`)
  return [...others, '/skills/']
}

function skillPage(skill: Skill): LandingPage {
  return {
    path: `/skills/${skill.slug}/`,
    title: `${skill.name} style for Reels and Shorts`,
    description: `${skill.name} by Vyostra Edits: ${lowerFirst(skill.tagline)}. Ask Claude or ChatGPT for it and get a finished 9:16 short.`,
    updatedAt: UPDATED_AT,
    group: 'Skills',
    summary: `${skill.name}: ${lowerFirst(skill.tagline)}.`,
    eyebrow: 'Style',
    h1: `${skill.name}: ${skill.tagline}`,
    intro: `${skill.name} is a Vyostra Edits style for short-form video: ${lowerFirst(skill.tagline)}. Ask for it by name in Claude Code, Claude Desktop or Codex, and you get back a 9:16 MP4 ready for Reels, Shorts and TikTok. ${inputSentence(skill)}`,
    video: { src: skill.slug, before: `raw/${skill.rawClip}`, beforeText: skill.beforeText, title: `${skill.name} style, before and after`, caption: `${skill.name} edit · ${skill.afterLen}` },
    prompt: skill.rawClip === 'script' ? `Make a ${skill.name} style short from the script in ~/Desktop/script.txt` : `Edit ~/Desktop/take1.mov into a 9:16 short in the ${skill.name} style`,
    sections: [
      { heading: `What does the ${skill.name} style do?`, body: [`${skill.tagline}. Like every Vyostra Edits style, it is a full reel recipe: it cuts the pauses, adds captions, motion and sound, and reframes the camera, so one request gets you a post-ready short instead of a rough cut.`] },
      { heading: 'What do I need?', body: [skill.rawClip === 'script' ? 'A script or a topic. No camera footage is needed.' : 'A raw clip, ideally vertical and 10 to 60 seconds long, plus Claude Code, Claude Desktop or Codex with Vyostra Edits added.'] },
      { heading: 'Can I change the edit afterwards?', body: ['Yes. You also get a timeline you can keep editing by chat. Ask for changes the way you would ask an editor; each change is one undo step.'] },
    ],
    related: siblingPaths(skill),
  }
}

export const SKILL_PAGES: readonly LandingPage[] = SKILLS.map(skillPage)
