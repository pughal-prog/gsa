/**
 * "Voices of the academy": approved reviews from parents, athletes and coaches.
 * Only real reviews are shown (parents post them from their account, the owner approves them,
 * or the owner adds testimonials given by athletes and coaches). With none yet, the section
 * invites people to share instead of showing anything made up.
 */
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, Quote, MessageCircle, ArrowRight } from 'lucide-react'
import { Scramble, Words, Reveal, reducedMotion, useInView } from './story'

export type Review = { id: number; name: string; relation?: string | null; rating: number; body: string }

/** The first word of "relation" says who they are: "Parent of Arjun", "Athlete · District fencer", "Coach · Chess". */
export function kindOf(relation?: string | null) {
  const r = (relation || '').toLowerCase()
  if (r.startsWith('parent') || r.startsWith('mother') || r.startsWith('father') || r.startsWith('guardian')) return 'Parents'
  if (r.startsWith('athlete') || r.startsWith('player') || r.startsWith('sports person')) return 'Athletes'
  if (r.startsWith('coach')) return 'Coaches'
  if (r.startsWith('student')) return 'Students'
  return 'Others'
}
const TONE: Record<string, string> = { Parents: 'bg-cobalt text-white', Athletes: 'bg-brand text-ink', Coaches: 'bg-ink text-brand', Students: 'bg-sky text-ink', Others: 'bg-soft text-ink' }
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?'
const Stars = ({ n, size = 15 }: { n: number; size?: number }) => (
  <span className="flex gap-0.5 text-[#f5b301]" aria-label={`${n} out of 5`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={size} fill={i < n ? 'currentColor' : 'none'} strokeWidth={i < n ? 0 : 1.6} className={i < n ? '' : 'text-ink/20'} />)}</span>
)

function Who({ r }: { r: Review }) {
  const k = kindOf(r.relation)
  return (
    <div className="flex items-center gap-3">
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-base font-extrabold ${TONE[k]}`}>{initials(r.name)}</span>
      <div className="min-w-0">
        <div className="truncate font-bold">{r.name}</div>
        {r.relation && <div className="truncate text-sm text-cream/55">{r.relation}</div>}
      </div>
    </div>
  )
}

function Card({ r }: { r: Review }) {
  return (
    <figure className="lx-vq-card">
      <div className="flex items-center justify-between gap-3"><Stars n={r.rating} /><span className="lx-vq-kind">{kindOf(r.relation).replace(/s$/, '')}</span></div>
      <blockquote className="lx-vq-text">{r.body}</blockquote>
      <figcaption className="mt-auto pt-5"><Who r={r} /></figcaption>
    </figure>
  )
}

/** A row that glides sideways forever, pausing under the finger or mouse. */
function Row({ items, reverse, speed }: { items: Review[]; reverse?: boolean; speed: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const v = useInView(ref, '200px 0px 200px 0px')
  return (
    <div ref={ref} className="lx-vq-row">
      <div className={`lx-vq-track ${reverse ? 'rev' : ''} ${v ? 'run' : ''}`} style={{ animationDuration: `${speed}s` }}>
        {[...items, ...items].map((r, i) => <div key={i} aria-hidden={i >= items.length}><Card r={r} /></div>)}
      </div>
    </div>
  )
}

export function Voices({ reviews, phoneIntl }: { reviews: Review[]; phoneIntl: string }) {
  const [tab, setTab] = useState('All')
  const kinds = useMemo(() => ['Parents', 'Athletes', 'Coaches', 'Students', 'Others'].filter((k) => reviews.some((r) => kindOf(r.relation) === k)), [reviews])
  const list = tab === 'All' ? reviews : reviews.filter((r) => kindOf(r.relation) === tab)
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0
  const featured = list.find((r) => r.rating >= 4 && r.body.length > 60) ?? list[0]
  const rest = list.filter((r) => r !== featured)
  const moving = rest.length >= 4 && !reducedMotion()
  const half = Math.ceil(rest.length / 2)

  return (
    <section id="reviews" className="lx-voices py-28 sm:py-36">
      <div className="lx-wrap">
        <Reveal className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="lx-kicker"><Scramble text="Voices of the academy" /></p>
            <h2 className="lx-h2 mt-5"><Words lines={['What parents', 'and players say']} accent={1} /></h2>
          </div>
          {reviews.length > 0 && (
            <div className="lx-vq-score">
              <div className="lx-num !text-[clamp(4rem,8vw,6rem)]">{avg.toFixed(1)}</div>
              <div><Stars n={Math.round(avg)} size={18} /><div className="mt-1.5 text-sm text-cream/60">from {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</div></div>
            </div>
          )}
        </Reveal>

        {kinds.length > 1 && (
          <div className="lx-chips mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Who is speaking">
            {['All', ...kinds].map((k) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`lx-filter ${tab === k ? 'on' : ''}`}>{k}</button>)}
          </div>
        )}

        {featured ? (
          <Reveal key={`f-${tab}-${featured.id}`} className="lx-vq-feature mt-10">
            <Quote size={52} className="lx-vq-mark" aria-hidden />
            <blockquote className="lx-vq-big">{featured.body}</blockquote>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4"><Who r={featured} /><Stars n={featured.rating} size={18} /></div>
          </Reveal>
        ) : (
          <Reveal className="lx-vq-empty mt-10">
            <Quote size={44} className="lx-vq-mark" aria-hidden />
            <h3 className="lx-display text-[clamp(2.2rem,5vw,3.6rem)]">Your words could be first.</h3>
            <p className="lx-lead mt-4 max-w-xl">Reviews from parents, athletes and coaches appear here once the academy has approved them.</p>
          </Reveal>
        )}
      </div>

      {rest.length > 0 && (moving ? (
        <div key={`m-${tab}`} className="mt-6 grid gap-4">
          <Row items={rest.slice(0, half)} speed={Math.max(28, half * 9)} />
          {rest.length - half > 0 && <Row items={rest.slice(half)} reverse speed={Math.max(32, (rest.length - half) * 10)} />}
        </div>
      ) : (
        <div key={`s-${tab}`} className="lx-vq-static lx-wrap mt-6">
          {rest.map((r, i) => <Reveal key={r.id} delay={(i % 3) * 80}><Card r={r} /></Reveal>)}
        </div>
      ))}

      <div className="lx-wrap mt-12">
        <Reveal className="lx-vq-share">
          <div>
            <div className="font-display text-2xl font-extrabold uppercase">Trained or played with us?</div>
            <p className="mt-1 text-sm text-cream/60">Parents can share a review from their account. Athletes and coaches, send us a few words and we will add them with your permission.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/login" className="lx-btn lx-btn-primary">Parent review <ArrowRight size={17} /></Link>
            <a href={`https://wa.me/${phoneIntl}?text=${encodeURIComponent('Hello Global Sports Academy, I would like to share a few words about my experience:')}`} target="_blank" rel="noreferrer" className="lx-btn lx-btn-ghost"><MessageCircle size={17} /> Send on WhatsApp</a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
