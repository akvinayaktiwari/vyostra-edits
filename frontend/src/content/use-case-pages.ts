// /use-cases/ pages. Every claim here is already on the live site (FAQ, layers, demo steps, clone section).
// Keep it that way: no numbers, features or comparisons that the product does not back up.

import type { LandingPage } from '../types/seo'

const UPDATED_AT = '2026-12-11'

const SHARED_REQUIREMENTS = 'You need macOS 12+ or Windows 10/11, and Claude Code, Claude Desktop or Codex (included with paid ChatGPT plans). Your footage stays on your computer.'

export const USE_CASES_HUB: LandingPage = {
  path: '/use-cases/',
  title: 'What you can make with Vyostra Edits',
  description: 'Captions, silence removal, talking-head edits, podcast shorts, motion graphics and creator-style edits, made by Claude or ChatGPT on your computer.',
  updatedAt: UPDATED_AT,
  group: 'Use cases',
  summary: 'The short-form jobs Vyostra Edits does, one page each.',
  eyebrow: 'Use cases',
  h1: 'What you can make with Vyostra Edits',
  intro: 'Vyostra Edits turns Claude and ChatGPT into a short-form video editor. Each page below covers one job, with a real example and a request you can paste.',
  prompt: 'Turn this podcast clip into a reel: ~/Desktop/podcast-clip.mp4',
  sections: [{ heading: 'Which one should I start with?', body: ['Podcast or talking head: the talking-head edit, animated captions and video effects. Explainer or data: stat chart, timeline, map route or paper desk. Product: app mockup, screen zoom or exploded teardown. Or just describe what you want and Claude picks the skill.'] }],
  related: ['/skills/', '/claude-video-editor/', '/pricing/'],
}

const AUTO_CAPTIONS: LandingPage = {
  path: '/use-cases/auto-captions/',
  title: 'Auto captions for short videos with Claude',
  description: 'Add animated, word-by-word captions to a clip by asking Claude or ChatGPT. Vyostra Edits renders them on your computer as a 9:16 MP4.',
  updatedAt: UPDATED_AT,
  group: 'Use cases',
  summary: 'Animated word-by-word captions added by asking Claude or Codex.',
  eyebrow: 'Use case',
  h1: 'Auto captions for Reels, Shorts and TikTok',
  intro: 'Vyostra Edits adds animated captions to your clip when you ask Claude or ChatGPT for them: every word is captioned and timed to your voice. The finished video is a 9:16 MP4 rendered on your own computer.',
  video: { src: 'neon', before: 'raw/glasses', beforeText: 'Raw clip · 0:09', title: 'Karaoke captions in the Neon style', caption: 'Neon edit with karaoke captions' },
  prompt: 'Add animated captions to ~/Desktop/take1.mov',
  sections: [
    { heading: 'How do I add captions to a video with Claude?', body: ['Add Vyostra Edits to Claude Code, Claude Desktop or Codex once. Then ask in plain words, for example: add animated captions to ~/Desktop/take1.mov. Claude transcribes the clip and places word-by-word captions in your style.'] },
    { heading: 'Can I change how the captions look?', body: ['Yes. Ask for changes in chat the way you would ask an editor. Several styles include their own caption look, such as the karaoke captions in Neon.'] },
    { heading: 'What do I need?', body: [SHARED_REQUIREMENTS] },
  ],
  related: ['/use-cases/remove-silence-and-filler-words/', '/use-cases/talking-head-edit/', '/skills/neon/'],
}

const REMOVE_SILENCE: LandingPage = {
  path: '/use-cases/remove-silence-and-filler-words/',
  title: 'Remove silence and filler words with AI',
  description: 'Ask Claude or ChatGPT to cut the pauses, ums and retakes from a clip. Vyostra Edits makes the cuts on your computer and keeps them editable.',
  updatedAt: UPDATED_AT,
  group: 'Use cases',
  summary: 'Cutting pauses, filler words and retakes by asking Claude or Codex.',
  eyebrow: 'Use case',
  h1: 'Remove silences, filler words and retakes',
  intro: 'Vyostra Edits cuts the pauses, ums and retakes out of a clip when you ask Claude or ChatGPT to. Every cut stays on an editable timeline, so you can bring a moment back by asking.',
  video: { src: 'demo', title: 'A podcast clip turned into a reel', caption: 'Cut the pauses and one retake, placed b-roll, added labels and music' },
  prompt: 'Edit ~/Desktop/podcast.mp4 into a 9:16 short: cut the pauses, then add animated captions',
  sections: [
    { heading: 'What does it remove?', body: ['Silences, filler words and retakes. In the example above, one request cut 31 places (pauses and one retake), placed b-roll on 9 moments, added 5 labels and a name tag, and put calm music under the voice.'] },
    { heading: 'Can I keep only the best parts?', body: ['Yes. Ask it to keep only the strongest moments, and it trims the clip down to them.'] },
    { heading: 'What do I need?', body: [SHARED_REQUIREMENTS] },
  ],
  related: ['/use-cases/podcast-to-shorts/', '/use-cases/auto-captions/', '/use-cases/talking-head-edit/'],
}

const PODCAST_TO_SHORTS: LandingPage = {
  path: '/use-cases/podcast-to-shorts/',
  title: 'Turn a podcast clip into a Short with Claude',
  description: 'Give Claude or ChatGPT a podcast clip and get back a finished vertical short with cuts, captions, b-roll and music, made on your computer.',
  updatedAt: UPDATED_AT,
  group: 'Use cases',
  summary: 'Turning a podcast clip into a finished vertical short.',
  eyebrow: 'Use case',
  h1: 'Turn a podcast clip into a Short',
  intro: 'Vyostra Edits turns a podcast clip into a finished 9:16 short when you ask Claude or ChatGPT: it cuts the pauses, adds captions, places b-roll and labels, and puts music under the voice. A short takes a few minutes.',
  video: { src: 'demo', title: 'Podcast clip to reel', caption: 'One request: transcribe, cut, b-roll, labels, music, checked frames' },
  prompt: 'Turn this podcast clip into a reel: ~/Desktop/podcast-clip.mp4',
  sections: [
    { heading: 'What happens when I ask for it?', body: ['In the example above, Claude transcribed podcast-clip.mp4, cut 31 places (pauses and one retake), placed b-roll on 9 moments, added 5 labels and a name tag, put calm music under the voice, and checked the finished frames.'] },
    { heading: 'Which skills fit a podcast?', body: ['The talking-head edit, animated captions and video effects. Or describe the look you want and Claude picks.'] },
    { heading: 'What do I need?', body: [SHARED_REQUIREMENTS] },
  ],
  related: ['/use-cases/remove-silence-and-filler-words/', '/use-cases/talking-head-edit/', '/use-cases/auto-captions/'],
}

const TALKING_HEAD: LandingPage = {
  path: '/use-cases/talking-head-edit/',
  title: 'Talking-head video editing with Claude',
  description: 'Turn a talking-head clip into a finished short: tight cuts, captions, motion graphics, punch-ins and sound, by asking Claude or ChatGPT.',
  updatedAt: UPDATED_AT,
  group: 'Use cases',
  summary: 'Editing a talking-head clip into a finished short.',
  eyebrow: 'Use case',
  h1: 'Talking-head edits from one request',
  intro: 'Vyostra Edits has a talking-head edit skill: ask Claude or ChatGPT for it with your clip, and you get tight cuts, captions on every word, graphics built from what you say, punch-ins and sound. The result is a 9:16 MP4 made on your computer.',
  video: { src: 'whiteboard', before: 'raw/interview', beforeText: 'Raw clip · 0:27', title: 'A talking-head interview in the Whiteboard style', caption: 'Whiteboard edit · 0:27' },
  prompt: 'Give ~/Desktop/interview.mov a talking-head edit with captions and punch-ins',
  sections: [
    { heading: 'What goes into the edit?', body: ['Five layers: Cut (pauses, ums and retakes gone), Type (captions on every word), Motion (graphics built from what you say), Sound (effects on the beat, music under your voice) and Camera (punch-ins, pans and reframes). One request can build all five.'] },
    { heading: 'Which styles suit talking heads?', body: ['Styles that put words behind you, such as Amber, Marquee, Noir and Neon, are made for a person talking to camera.'] },
    { heading: 'What do I need?', body: [SHARED_REQUIREMENTS] },
  ],
  related: ['/skills/amber/', '/use-cases/auto-captions/', '/use-cases/podcast-to-shorts/'],
}

const MOTION_FROM_TEXT: LandingPage = {
  path: '/use-cases/motion-graphics-from-text/',
  title: 'Motion graphics from a script with Claude',
  description: 'Make a short video from a topic or script, with no camera. Vyostra Edits builds the motion graphics and voiceover when you ask Claude or ChatGPT.',
  updatedAt: UPDATED_AT,
  group: 'Use cases',
  summary: 'Short videos built from a topic or a script, with no camera footage.',
  eyebrow: 'Use case',
  h1: 'Motion graphics from a script, no camera',
  intro: 'Vyostra Edits can make a short from words alone: the animation and voiceover skills only need a topic or a script. Ask Claude or ChatGPT, and you get back a finished 9:16 video.',
  video: { src: 'newsprint', before: 'raw/script', beforeText: 'Script · 11 lines', title: 'A cut-out story film made from an 11-line script', caption: 'Newsprint edit · 0:39' },
  prompt: 'Make a Newsprint style short from the script in ~/Desktop/script.txt',
  sections: [
    { heading: 'What can it make from text?', body: ['Explainers and data stories, using skills such as stat chart, timeline, 3D map route and countdown, plus a voiceover. The Newsprint style above turns a script into a cut-out story film.'] },
    { heading: 'Can I add graphics to my own footage too?', body: ['Yes. In a talking-head edit, Vyostra Edits builds graphics from what you say, and the app mockup and screen zoom skills suit product videos.'] },
    { heading: 'What do I need?', body: [SHARED_REQUIREMENTS] },
  ],
  related: ['/skills/newsprint/', '/use-cases/talking-head-edit/', '/skills/'],
}

const EDIT_LIKE_A_CREATOR: LandingPage = {
  path: '/use-cases/edit-like-a-creator/',
  title: 'Edit your video like your favourite creator',
  description: "Paste a creator's handle and get their editing style on your own footage. Vyostra Edits studies their latest reels; every clip stays editable.",
  updatedAt: UPDATED_AT,
  group: 'Use cases',
  summary: "Copying a creator's editing style onto your own footage.",
  eyebrow: 'Use case',
  h1: "Get a creator's edit on your own video",
  intro: "Vyostra Edits can copy a creator's editing style: it scans their 5 latest reels, each skill studies one part of the style, and your own footage is edited their way. Every clip stays editable.",
  video: { src: 'result', title: "Your footage edited in a creator's style", caption: 'The result, edited the way the creator edits' },
  prompt: "Clone @yourcreator's editing and cut ~/Desktop/podcast-clip.mp4 their way",
  sections: [
    { heading: 'What does it pick up from a creator?', body: ["Things like the pace of the cuts, the caption look, the kind of graphics, the music and the camera moves. For example: about 23 cuts a minute with no pauses, 1 or 2 lowercase words on a dark box, code windows and cut-out images, a music bed from first second to last, and quick punch-ins on every key point."] },
    { heading: 'Is it a template?', body: ['No. Each skill studies one part of the style from their latest reels and applies it to your clip, which stays editable by chat afterwards.'] },
    { heading: 'What do I need?', body: [SHARED_REQUIREMENTS] },
  ],
  related: ['/use-cases/talking-head-edit/', '/skills/', '/use-cases/reels-editor/'],
}

const REELS_EDITOR: LandingPage = {
  path: '/use-cases/reels-editor/',
  title: 'AI Reels editor inside Claude and ChatGPT',
  description: 'Edit Instagram Reels, YouTube Shorts and TikToks by asking Claude or ChatGPT. Get a 1080×1920 MP4 with cuts, captions, motion and sound.',
  updatedAt: UPDATED_AT,
  group: 'Use cases',
  summary: 'Editing Reels, Shorts and TikToks by asking Claude or Codex.',
  eyebrow: 'Use case',
  h1: 'An AI editor for Reels, Shorts and TikTok',
  intro: 'Vyostra Edits is built only for short-form video: vertical, sound-on, hook-first video that people watch on their phones. Ask Claude or ChatGPT to edit a raw clip and you get a 9:16, 1080×1920 MP4 ready for Reels, Shorts and TikTok.',
  video: { src: 'amber', before: 'raw/vortex', beforeText: 'Raw clip · 0:18', title: 'A raw clip edited in the Amber style', caption: 'Amber edit · 0:16' },
  prompt: 'Edit ~/Desktop/take1.mov into a 9:16 short in the Amber style',
  sections: [
    { heading: 'Why is it good for Reels, Shorts and TikTok?', body: ['Every skill is a complete reel recipe covering the cut, captions, motion, camera and sound, so one request gets you a post-ready short instead of a rough cut.'] },
    { heading: 'What do I give it, and what do I get?', body: ['A raw clip, ideally vertical and 10 to 60 seconds long. You get a 9:16 MP4 at 1080×1920, plus a timeline you can keep editing by chat.'] },
    { heading: 'Do I need to know how to edit?', body: ['No. Ask for changes the way you would ask an editor. Each change is one undo step on the timeline.'] },
  ],
  related: ['/skills/', '/use-cases/auto-captions/', '/pricing/'],
}

export const USE_CASE_PAGES: readonly LandingPage[] = [AUTO_CAPTIONS, REMOVE_SILENCE, PODCAST_TO_SHORTS, TALKING_HEAD, MOTION_FROM_TEXT, EDIT_LIKE_A_CREATOR, REELS_EDITOR]
