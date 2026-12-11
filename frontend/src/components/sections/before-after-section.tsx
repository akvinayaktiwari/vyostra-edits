import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { SKILLS } from '../../content/site-content'
import { CenteredHeading, Clip, Reveal } from '../ui/primitives'

function Tabs({ active, onPick }: { active: number; onPick: (i: number) => void }): JSX.Element {
  return (
    <div className="flex flex-wrap justify-center gap-1 rounded-[22px] bg-white p-1.5 shadow-[0_0_0_1px_rgba(15,15,15,0.08)]">
      {SKILLS.map((s, i) => (
        <button key={s.slug} onClick={() => onPick(i)} className={`h-[44px] rounded-full px-3.5 text-[15px] transition ${i === active ? 'bg-ink text-white' : 'text-ink/60 hover:text-ink'}`}>
          {s.name}{s.featured ? <span aria-label="new" className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-brand align-middle" /> : null}
        </button>
      ))}
    </div>
  )
}

function Label({ text, brand = false }: { text: string; brand?: boolean }): JSX.Element {
  return <span className={`mx-auto block w-fit rounded-full px-2.5 py-1 text-[12px] font-semibold tracking-[0.12em] ${brand ? 'bg-brand text-white' : 'bg-ink/10 text-ink/50'}`}>{text}</span>
}

function Meta({ text }: { text: string }): JSX.Element {
  return <p className="mt-2 text-center text-[12px] text-muted">{text}</p>
}

export function BeforeAfterSection(): JSX.Element {
  const [active, setActive] = useState(0)
  const skill = SKILLS[active] ?? SKILLS[0]
  if (!skill) return <></>
  return (
    <section id="before-after" className="wrap sec">
      <CenteredHeading color="green" eyebrow="Before and after" title={<>One raw clip in. A<br />finished edit out.</>} lede="Real edits, each made from the plain clip on the left. Pick a style and watch both play." />
      <Reveal className="tray mx-auto mt-10 max-w-[620px] p-4">
        <Tabs active={active} onPick={setActive} />
        <div className="relative mt-5 grid grid-cols-[0.72fr_1fr] items-end gap-4">
          <div><Label text="BEFORE" /><div className="mt-3 overflow-hidden rounded-[16px] ring-2 ring-white"><Clip key={`raw-${skill.slug}`} src={`raw/${skill.rawClip}`} gradient="from-stone-400 via-stone-500 to-stone-700" /></div><Meta text={skill.beforeText} /></div>
          <div><Label text="AFTER" brand /><div className="mt-3 overflow-hidden rounded-[18px] ring-2 ring-brand-light shadow-[0_20px_50px_-20px_rgba(124,58,237,0.6)]"><Clip key={skill.slug} src={`after/${skill.slug}`} gradient={skill.gradient} caption={skill.caption} /></div><Meta text={`${skill.name} edit · ${skill.afterLen}`} /></div>
          <span className="absolute bottom-[8%] left-[41%] flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white ring-4 ring-[#f0f0f1]"><ArrowRight className="h-4 w-4" /></span>
        </div>
        <p className="mt-4 text-center text-[14px] text-muted"><b className="font-medium text-ink">{skill.name}:</b> {skill.tagline}</p>
      </Reveal>
    </section>
  )
}
