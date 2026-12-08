import { useState } from 'react'
import { SKILLS } from '../../content/site-content'
import type { Skill } from '../../content/site-content'
import { SectionHeading, VideoFrame } from '../ui/primitives'

const INITIAL_VISIBLE = 8

function SkillCard({ skill }: { skill: Skill }): JSX.Element {
  return (
    <article className="group">
      <div className="transition group-hover:-translate-y-1">
        <VideoFrame gradient={skill.gradient} label={`/${skill.slug}`} caption={skill.name} />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <h3 className="font-display text-lg font-semibold">{skill.name}</h3>
        {skill.isNew ? <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">New</span> : null}
      </div>
      <p className="text-sm text-muted">{skill.tagline}</p>
    </article>
  )
}

export function SkillsSection(): JSX.Element {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? SKILLS : SKILLS.slice(0, INITIAL_VISIBLE)
  const hidden = SKILLS.length - INITIAL_VISIBLE
  return (
    <section id="skills" className="section">
      <SectionHeading
        eyebrow="Skills"
        title={<>9 skills. Each one<br />a finished look.</>}
        lede="Each skill is a complete edit style, covering pacing, type, motion and sound. Pick one, or let the agent choose for your clip."
      />
      <div className="mt-14 grid grid-cols-2 gap-5 md:grid-cols-4">
        {visible.map((skill) => <SkillCard key={skill.slug} skill={skill} />)}
      </div>
      {!showAll && hidden > 0 ? (
        <div className="mt-10 text-center">
          <button onClick={() => setShowAll(true)} className="btn-light">Show {hidden} more skill{hidden > 1 ? 's' : ''}</button>
        </div>
      ) : null}
    </section>
  )
}
