import { useEffect, useRef, useState, type RefObject } from 'react'

const reduce = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 0 to 1 as a tall section scrolls through the viewport. */
export function useSectionProgress(ref: RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = ref.current; if (!el) return
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const r = el.getBoundingClientRect(); const t = r.height - innerHeight; setP(t > 0 ? Math.min(1, Math.max(0, -r.top / t)) : 0) }) }
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); on()
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [ref])
  return p
}

/** Writes --hp (0 to 1) on the element while its first screen scrolls away, for scroll-linked hero motion. */
export function useScrollVar(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current; if (!el || reduce()) return
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => el.style.setProperty('--hp', String(Math.min(1, Math.max(0, scrollY / (innerHeight * .8)))))) }
    addEventListener('scroll', on, { passive: true }); on()
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [ref])
}

/** Sticky bar of anchor links, one per chapter, with the current one marked. */
export function ChapterNav({ items, active }: { items: [string, string][]; active: string }) {
  return (
    <nav aria-label="Chapters" className="sticky top-[var(--head-h,68px)] z-30 hidden border-b border-line bg-white/95 backdrop-blur md:block">
      <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-8">
        {items.map(([t, h]) => (
          <li key={h}><a href={h} className={`block border-b-2 px-4 py-3 text-sm font-semibold transition ${active === h.slice(1) ? 'border-flame text-ink' : 'border-transparent text-mute hover:text-ink'}`}>{t}</a></li>
        ))}
      </ul>
    </nav>
  )
}

/** Pinned chapter: one big figure at a time. Each counts up as you scroll through it. */
export function StatChapter({ kicker, title, stats }: { kicker: string; title: string; stats: { n: number; label: string }[] }) {
  const ref = useRef<HTMLElement>(null)
  const p = useSectionProgress(ref)
  const k = stats.length
  const f = Math.min(k - 0.001, p * k), i = Math.floor(f), local = f - i
  const flat = reduce()
  return (
    <section ref={ref} className="relative bg-ink text-white" style={{ height: flat ? 'auto' : `${k * 70 + 30}vh` }}>
      <div className={flat ? 'py-24' : 'sticky top-0 flex h-screen items-center overflow-hidden'}>
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-gold">{kicker}</p>
            <h2 className="mt-3 text-4xl font-extrabold leading-[1.02] sm:text-6xl">{title}</h2>
            <div className="mt-8 flex gap-2" aria-hidden>{stats.map((s, j) => <span key={s.label} className={`h-1 rounded-full transition-all duration-500 ${j === i ? 'w-12 bg-gold' : 'w-4 bg-white/25'}`} />)}</div>
          </div>
          <div className="relative min-h-[16rem]">
            {stats.map((s, j) => {
              const on = flat || j === i
              const val = flat ? s.n : j < i ? s.n : j === i ? Math.round(s.n * Math.min(1, local * 1.8)) : 0
              return (
                <div key={s.label} aria-hidden={!on} className={`${flat ? 'mb-10' : 'absolute inset-0'} transition-all duration-700 ${on ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-8 opacity-0'}`}>
                  <div className="font-display text-[clamp(7rem,20vw,16rem)] font-black leading-[.85] tabular-nums">{val}</div>
                  <p className="mt-4 max-w-sm text-xl text-white/80">{s.label}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/** Pinned journey: the line fills and each step lights up as you scroll. */
export function PinnedJourney({ steps, title, kicker, note }: { steps: string[]; title: string; kicker: string; note?: string }) {
  const ref = useRef<HTMLElement>(null)
  const p = useSectionProgress(ref)
  const n = steps.length
  const flat = reduce()
  const active = Math.min(n - 1, Math.floor(p * n))
  return (
    <section ref={ref} className="relative bg-soft" style={{ height: flat ? 'auto' : `${n * 60 + 40}vh` }}>
      <div className={flat ? 'py-24' : 'sticky top-0 flex h-screen items-center overflow-hidden'}>
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
          <p className="text-sm font-semibold text-brand">{kicker}</p>
          <h2 className="mt-3 text-4xl font-extrabold leading-[1.02] sm:text-6xl">{title}</h2>
          <div className="relative mt-16">
            <div className="absolute left-0 right-0 top-4 h-0.5 bg-ink/15" />
            <div className="absolute left-0 top-4 h-0.5 bg-flame" style={{ width: `${(flat ? 1 : Math.min(1, p * 1.15)) * 100}%` }} />
            <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
              {steps.map((s, k) => {
                const on = flat || k <= active
                return (
                  <li key={s} className="pr-2">
                    <span className={`grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold transition-all duration-500 ${on ? 'scale-110 border-flame bg-flame text-white' : 'border-ink/25 bg-soft text-ink/50'}`}>{k + 1}</span>
                    <div className={`mt-6 font-display font-black leading-none transition-all duration-500 ${k === active && !flat ? 'text-3xl sm:text-5xl' : 'text-xl sm:text-3xl'} ${on ? 'text-ink' : 'text-ink/25'}`}>{s}</div>
                  </li>
                )
              })}
            </ol>
          </div>
          {note && <p className="mt-12 max-w-xl text-mute">{note}</p>}
        </div>
      </div>
    </section>
  )
}

/** A big statement whose words light up one by one as you scroll past. */
export function WordReveal({ text, kicker }: { text: string; kicker?: string }) {
  const ref = useRef<HTMLElement>(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = ref.current; if (!el) return
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const r = el.getBoundingClientRect(); const t = r.height - innerHeight * .4; setP(Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / Math.max(1, t + innerHeight * .35)))) }) }
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); on()
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  const words = text.split(' ')
  const flat = reduce()
  return (
    <section ref={ref} className="bg-white" aria-label={text}>
      <div className="mx-auto max-w-5xl px-4 py-28 sm:px-8 sm:py-40">
        {kicker && <p className="mb-6 text-sm font-semibold text-brand">{kicker}</p>}
        <p className="text-[clamp(1.9rem,4.6vw,3.8rem)] font-extrabold leading-[1.12] tracking-tight" aria-hidden>
          {words.map((w, i) => {
            const on = flat || p * words.length > i
            return <span key={i} className="transition-colors duration-300" style={{ color: on ? '#0a0f24' : 'rgba(10,15,36,.16)' }}>{w}{' '}</span>
          })}
        </p>
      </div>
    </section>
  )
}

export type Feature = { icon: any; t: string; d: string }

/** Pinned list of app features: the list stays put and the large card swaps as you scroll. */
export function PinnedFeatures({ features, kicker, title }: { features: Feature[]; kicker: string; title: string }) {
  const ref = useRef<HTMLElement>(null)
  const p = useSectionProgress(ref)
  const n = features.length
  const i = Math.min(n - 1, Math.floor(p * n))
  const flat = reduce()
  return (
    <section ref={ref} className="relative bg-deep text-white" style={{ height: flat ? 'auto' : `${n * 55 + 45}vh` }}>
      <div className={flat ? 'py-24' : 'sticky top-0 flex h-screen items-center overflow-hidden'}>
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-gold">{kicker}</p>
            <h2 className="mt-3 text-4xl font-extrabold leading-[1.02] sm:text-6xl">{title}</h2>
            <ul className="mt-9 space-y-1">
              {features.map((f, k) => (
                <li key={f.t} className={`flex items-center gap-4 py-1.5 font-display font-extrabold transition-all duration-500 ${k === i || flat ? 'text-2xl text-white sm:text-3xl' : 'text-xl text-white/30 sm:text-2xl'}`}>
                  <span className={`h-1 rounded-full bg-gold transition-all duration-500 ${k === i && !flat ? 'w-10' : 'w-0'}`} />{f.t}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative min-h-[20rem]">
            {features.map((f, k) => {
              const on = flat || k === i
              return (
                <div key={f.t} aria-hidden={!on} className={`${flat ? 'mb-6' : 'absolute inset-0'} flex flex-col justify-center rounded-3xl border border-white/15 bg-white/[.06] p-8 transition-all duration-700 sm:p-12 ${on ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none translate-y-10 scale-95 opacity-0'}`}>
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gold text-ink"><f.icon size={32} /></span>
                  <h3 className="mt-8 text-3xl font-extrabold sm:text-4xl">{f.t}</h3>
                  <p className="mt-4 max-w-md text-lg leading-relaxed text-white/75">{f.d}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
