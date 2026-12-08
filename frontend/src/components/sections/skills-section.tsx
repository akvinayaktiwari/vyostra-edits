import { useState } from 'react'
import { SKILLS } from '../../content/site-content'
import type { Skill } from '../../content/site-content'
import { Clip, Eyebrow, Reveal } from '../ui/primitives'

const INITIAL_VISIBLE = 8

function SkillCard({ skill, index }: { skill: Skill; index: number }): JSX.Element {
  return (
    <Reveal delay={(index % 4) * 70} className="tile group p-2">
      <div className="relative overflow-hidden rounded-[12px]">
        <Clip src={skill.slug} gradient={skill.gradient} caption={skill.caption} className="transition duration-500 group-hover:scale-[1.03]" />
        {skill.isNew ? <span className="absolute right-2.5 top-2.5 rounded-full bg-brand px-2 py-0.5 text-[12px] font-medium text-white">New</span> : null}
      </div>
      <div className="px-2 pb-2 pt-3">
        <h3 className="text-[17px]">{skill.name}</h3>
        <p className="mt-1 text-[14px] leading-snug text-muted">{skill.tagline}</p>
      </div>
    </Reveal>
  )
}

export function SkillsSection(): JSX.Element {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? SKILLS : SKILLS.slice(0, INITIAL_VISIBLE)
  const hidden = SKILLS.length - INITIAL_VISIBLE
  return (
    <section id="skills" className="wrap sec pt-24">
      <Reveal className="grid items-end gap-8 md:grid-cols-[1fr_400px]">
        <div>
          <Eyebrow color="pink" label="The skills" center={false} />
          <h2 className="h-display mt-5">9 skills. Each one<br />a finished look.</h2>
        </div>
        <p className="text-[16px] leading-[1.5] text-muted">
          Every skill is a full reel recipe: the cut, the graphics, the captions, the camera moves and the sound. Type its command in Claude with your clip (or a topic, for Newsprint) and that is the whole brief.
        </p>
      </Reveal>
      <div className="tray mt-8 grid grid-cols-2 gap-2 md:grid-cols-4">
        {visible.map((s, i) => <SkillCard key={s.slug} skill={s} index={i} />)}
      </div>
      {!showAll && hidden > 0 ? (
        <div className="mt-5 text-center">
          <button onClick={() => setShowAll(true)} className="btn-light h-[46px] px-5 shadow-[0_0_0_1.5px_rgba(15,15,15,0.7)]">Show {hidden} more skill{hidden > 1 ? 's' : ''}</button>
        </div>
      ) : null}
    </section>
  )
}
