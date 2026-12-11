import { useState } from 'react'
import { SKILLS } from '../../content/site-content'
import type { Skill } from '../../content/site-content'
import { Clip, Eyebrow, Reveal } from '../ui/primitives'

/** The featured look fills four cells, so nine looks make three full rows of four. */
const INITIAL_VISIBLE = 9
const FEATURED_TILE = 'col-span-2 row-span-2 ring-2 ring-brand shadow-[0_30px_70px_-30px_rgba(124,58,237,0.65)]'

function FeaturedBadge(): JSX.Element {
  return <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-semibold text-ink backdrop-blur">Featured look</span>
}

function SkillCard({ skill, index }: { skill: Skill; index: number }): JSX.Element {
  const featured = skill.featured === true
  return (
    <Reveal delay={(index % 4) * 70} className={`tile group p-2 ${featured ? FEATURED_TILE : ''}`}>
      <div className="relative overflow-hidden rounded-[12px]">
        <Clip src={skill.slug} gradient={skill.gradient} caption={skill.caption} className="transition duration-500 group-hover:scale-[1.03]" />
        {skill.isNew ? <span className="absolute right-2.5 top-2.5 rounded-full bg-brand px-2 py-0.5 text-[12px] font-medium text-white">New</span> : null}
        {featured ? <FeaturedBadge /> : null}
      </div>
      <div className="px-2 pb-2 pt-3">
        <h3 className={featured ? 'text-[22px]' : 'text-[17px]'}>{skill.name}</h3>
        <p className={`mt-1 leading-snug text-muted ${featured ? 'text-[16px]' : 'text-[14px]'}`}>{skill.tagline}</p>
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
          <Eyebrow color="pink" label="Example looks" center={false} />
          <h2 className="h-display mt-5">31 skills. 35 styles.<br />Finished looks.</h2>
        </div>
        <p className="text-[16px] leading-[1.5] text-muted">
          A few of the looks you can ask for. The skills cover the cut, captions, 51 video effects, motion graphics like stat charts and 3D maps, countdowns, lower thirds and voiceovers. Describe the look with your clip and that is the whole brief.
        </p>
      </Reveal>
      <div className="tray mt-8 grid grid-cols-2 gap-2 md:grid-cols-4">
        {visible.map((s, i) => <SkillCard key={s.slug} skill={s} index={i} />)}
      </div>
      {!showAll && hidden > 0 ? (
        <div className="mt-5 text-center">
          <button onClick={() => setShowAll(true)} className="btn-light h-[46px] px-5 shadow-[0_0_0_1.5px_rgba(15,15,15,0.7)]">Show {hidden} more look{hidden > 1 ? 's' : ''}</button>
        </div>
      ) : null}
    </section>
  )
}
