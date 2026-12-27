/**
 * Scrollytelling building blocks for the landing page.
 * One shared requestAnimationFrame loop drives every chapter, so scrolling stays smooth.
 * Every chapter has a flat fallback for prefers-reduced-motion, and the pinned ones collapse on phones.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const pad = (n: number) => String(n).padStart(2, '0')

/* ---------- shared frame loop ---------- */
const subs = new Set<() => void>()
let queued = false
const flush = () => { queued = false; subs.forEach((f) => f()) }
const kick = () => { if (!queued) { queued = true; requestAnimationFrame(flush) } }
function onFrame(f: () => void) {
  if (!subs.size) { addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick) }
  subs.add(f); kick()
  return () => { subs.delete(f); if (!subs.size) { removeEventListener('scroll', kick); removeEventListener('resize', kick) } }
}

/** 0 to 1. For a tall pinned section: how far through it you are. For a short block: its pass through the screen. */
export function progressOf(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  const t = r.height - innerHeight
  return t > 0 ? clamp(-r.top / t) : clamp((innerHeight - r.top) / (innerHeight + r.height))
}

export function useProgress(ref: RefObject<HTMLElement | null>, enabled = true) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    return onFrame(() => setP(Math.round(progressOf(el) * 1000) / 1000))
  }, [ref, enabled])
  return p
}

/** Writes progress to a CSS variable (default --p) without re-rendering React. */
export function useProgressVar(ref: RefObject<HTMLElement | null>, enabled = true, name = '--p') {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    return onFrame(() => el.style.setProperty(name, progressOf(el).toFixed(4)))
  }, [ref, enabled, name])
}

export function useMedia(q: string) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    on(); mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

export function useInView(ref: RefObject<HTMLElement | null>, margin = '0px 0px -12% 0px') {
  const [v, setV] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { setV(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setV(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return v
}

/** Scrolls so that step k of n inside a pinned section is the active one. */
export function scrollToStep(el: HTMLElement | null, k: number, n: number) {
  if (!el) return
  const top = el.getBoundingClientRect().top + scrollY
  const y = top + (el.offsetHeight - innerHeight) * ((k + 0.5) / n)
  const l = (window as any).__lenis
  if (l) l.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: reducedMotion() ? 'auto' : 'smooth' })
}

/* ---------- small pieces ---------- */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const v = useInView(ref)
  return <div ref={ref} className={`lx-reveal ${v ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

/** A number that counts up once it scrolls into view. */
export function CountIn({ to, ms = 1300 }: { to: number; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const v = useInView(ref)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!v) return
    if (reducedMotion()) { setN(to); return }
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => { const k = clamp((t - t0) / ms); setN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [v, to, ms])
  return <span ref={ref} className="tabular-nums">{n}</span>
}

/** Scoreboard-style label: letters flicker through random characters, then settle, when it scrolls into view. */
export function Scramble({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const v = useInView(ref)
  const [out, setOut] = useState(text)
  useEffect(() => {
    if (!v || reducedMotion()) return
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%+'
    let f = 0, raf = 0
    const tick = () => {
      f++
      const done = Math.floor(f / 2)
      setOut(text.split('').map((c, i) => (i < done || c === ' ' || c === ',' || c === '.' ? c : chars[Math.floor(Math.random() * chars.length)])).join(''))
      if (done < text.length) raf = requestAnimationFrame(tick); else setOut(text)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [v, text])
  return <span ref={ref} aria-label={text}><span aria-hidden>{out}</span></span>
}

/** Headline whose words rise out of a mask, one after another, when it scrolls into view. */
export function Words({ lines, accent, hot = [], delay = 0 }: { lines: string[]; accent?: number; hot?: string[]; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const v = useInView(ref, '0px 0px -8% 0px')
  let k = 0
  return (
    <span ref={ref} className={`lx-wr ${v ? 'in' : ''}`}>
      {lines.map((l, li) => (
        <span key={li} className={`block ${li === accent ? 'text-brand' : ''}`}>
          {l.split(' ').map((w, wi) => (
            <span key={wi}><span className="m"><span className={`i ${hot.includes(w) ? 'text-brand' : ''}`} style={{ transitionDelay: `${delay + k++ * 55}ms` }}>{w}</span></span>{' '}</span>
          ))}
        </span>
      ))}
    </span>
  )
}

/** Thin bar under the header that tracks how far down the page you are. */
export function PageProgress() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => onFrame(() => {
    const h = document.documentElement
    if (ref.current) ref.current.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`
  }), [])
  return <div ref={ref} className="lx-head-progress" aria-hidden />
}

/* ---------- 1. hero: a photo card opens out to fill the screen ---------- */
export function StoryHero({ img, srcSet, alt, copy, after }: { img: string; srcSet?: string; alt: string; copy: ReactNode; after: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const [flat] = useState(reducedMotion)
  useEffect(() => {
    const el = ref.current
    if (!el || flat) return
    return onFrame(() => {
      const p = progressOf(el)
      el.style.setProperty('--p', p.toFixed(4))
      el.dataset.stage = p < 0.3 ? 'a' : 'b'
    })
  }, [flat])
  return (
    <section ref={ref} className={`lx-hero ${flat ? 'is-flat' : ''}`} aria-label="Introduction">
      <div className="lx-hero-stage" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`) }}>
        <div className="lx-hero-glow" aria-hidden />
        <div className="lx-hero-spot" aria-hidden />
        <div className="lx-hero-media"><img src={img} srcSet={srcSet} sizes="100vw" alt={alt} loading="eager" decoding="async" {...{ fetchpriority: 'high' }} /></div>
        <div className="lx-hero-shade" aria-hidden />
        <div className="lx-hero-copy">{copy}</div>
        {!flat && <div className="lx-hero-after">{after}</div>}
      </div>
    </section>
  )
}

/* ---------- 2. statement: words light up as you read down ---------- */
export function Statement({ text, kicker }: { text: string; kicker?: string }) {
  const ref = useRef<HTMLElement>(null)
  const [flat] = useState(reducedMotion)
  const p = useProgress(ref, !flat)
  const words = text.split(' ')
  const lit = flat ? words.length : clamp((p - 0.18) / 0.5) * words.length
  return (
    <section ref={ref} className="lx-statement" aria-label={text}>
      <div className="lx-wrap py-32 sm:py-48">
        {kicker && <p className="lx-kicker mb-8"><Scramble text={kicker} /></p>}
        <p className="lx-statement-text" aria-hidden>
          {words.map((w, i) => <span key={i} style={{ color: i < lit ? '#0a0a0a' : 'rgba(10,10,10,.13)' }}>{w} </span>)}
        </p>
      </div>
    </section>
  )
}

/** For a horizontal snap track: which child is centred, and a way to centre one. */
export function useSnapIndex(track: RefObject<HTMLElement | null>, selector: string, enabled = true) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const tr = track.current
    if (!tr || !enabled) return
    const on = () => {
      const mid = tr.scrollLeft + tr.clientWidth / 2
      let best = 0, gap = Infinity
      tr.querySelectorAll<HTMLElement>(selector).forEach((c, k) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < gap) { gap = d; best = k } })
      setI(best)
    }
    on(); tr.addEventListener('scroll', on, { passive: true })
    return () => tr.removeEventListener('scroll', on)
  }, [track, selector, enabled])
  const go = (k: number) => {
    const tr = track.current, c = tr?.querySelectorAll<HTMLElement>(selector)[k]
    if (tr && c) tr.scrollTo({ left: c.offsetLeft - (tr.clientWidth - c.offsetWidth) / 2, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }
  return [i, go] as const
}

function SwipeDots({ n, i, go, labels }: { n: number; i: number; go: (k: number) => void; labels: string[] }) {
  return (
    <div className="lx-dots lx-wrap">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: n }).map((_, k) => <button key={k} type="button" aria-label={`Show ${labels[k]}`} className={k === i ? 'on' : ''} onClick={() => go(k)} />)}
      </div>
      <span className="lx-dots-n"><b>{pad(i + 1)}</b> / {pad(n)}</span>
    </div>
  )
}

/* ---------- 3. sports rail: vertical scroll drives a horizontal track ---------- */
export type RailItem = { name: string; tag: string; text: string; img: string; alt: string; pos?: string; href: string }

export function SportsRail({ id, items, intro }: { id?: string; items: RailItem[]; intro: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const wide = useMedia('(min-width: 1024px)')
  const [flat] = useState(reducedMotion)
  const pin = wide && !flat
  const [i, setI] = useState(0)
  const n = items.length
  const [mi, goM] = useSnapIndex(track, '.lx-rail-card', !pin)
  useEffect(() => {
    const el = ref.current, tr = track.current
    if (!el || !tr) return
    if (!pin) { el.style.height = ''; tr.style.transform = ''; return }
    let lastH = 0
    return onFrame(() => {
      const dist = Math.max(0, tr.scrollWidth - innerWidth)
      const h = Math.round(dist + innerHeight)
      if (h !== lastH) { el.style.height = `${h}px`; lastH = h }
      const p = progressOf(el)
      tr.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`
      // the active sport is the card closest to the middle of the screen
      const mid = innerWidth / 2
      let best = 0, gap = Infinity
      tr.querySelectorAll<HTMLElement>('.lx-rail-card').forEach((c, k) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < gap) { gap = d; best = k } })
      setI(best)
    })
  }, [pin, n])
  return (
    <section id={id} ref={ref} className={`lx-rail ${pin ? 'is-pinned' : ''}`}>
      <div className="lx-rail-stage">
        {!pin && <div className="lx-wrap lx-rail-mintro">{intro}</div>}
        <div ref={track} className="lx-rail-track">
          {pin && <div className="lx-rail-intro">{intro}</div>}
          {items.map((s, k) => (
            <article key={s.name} className={`lx-rail-card ${(pin ? k === i : k === mi) ? 'on' : ''}`}>
              <img src={s.img} alt={s.alt} loading="lazy" decoding="async" style={{ objectPosition: s.pos }} />
              <span className="lx-rail-idx">{pad(k + 1)} <i>/ {pad(n)}</i></span>
              <div className="lx-rail-body">
                <span className="lx-chip w-fit">{s.tag}</span>
                <h3 className="lx-display lx-rail-name">{s.name}</h3>
                <p className="max-w-md text-[15px] leading-relaxed text-cream/80">{s.text}</p>
                <div className="flex flex-wrap gap-x-6 gap-y-2"><Link to={s.href} className="lx-link">About {s.name} <ArrowRight size={16} /></Link><a href="#trial" className="lx-link">Book a trial</a></div>
              </div>
            </article>
          ))}
        </div>
        {!pin && <SwipeDots n={n} i={mi} go={goM} labels={items.map((x) => x.name)} />}
        {pin && (
          <div className="lx-wrap">
            <div className="lx-rail-nav" role="tablist" aria-label="Sports">
              {items.map((s, k) => (
                <button key={s.name} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => scrollToStep(ref.current, k, n)}>{s.name}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------- 4. stacking cards: each card slides over the last ---------- */
export function StackCards({ cards }: { cards: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [flat] = useState(reducedMotion)
  const p = useProgress(ref, !flat)
  const n = cards.length
  return (
    <div ref={ref} className={`lx-stack ${flat ? 'is-flat' : ''}`}>
      {cards.map((c, i) => {
        const covered = flat || i === n - 1 ? 0 : clamp(p * (n - 1) * 1.05 - i)
        return (
          <div key={i} className="lx-stack-card" style={{ ['--i' as any]: i, transform: `scale(${1 - covered * 0.06})`, filter: covered ? `brightness(${1 - covered * 0.45})` : undefined }}>
            {c}
          </div>
        )
      })}
    </div>
  )
}

/* ---------- 5. pathway: one huge step word at a time, with a rail that fills ---------- */
export function Pathway({ id, steps, kicker, title, note }: { id?: string; steps: string[]; kicker: string; title: string; note?: string }) {
  const ref = useRef<HTMLElement>(null)
  const [flat] = useState(reducedMotion)
  const p = useProgress(ref, !flat)
  const n = steps.length
  const active = flat ? n - 1 : Math.min(n - 1, Math.floor(p * n))
  const fill = flat ? 1 : clamp(p * 1.12)
  return (
    <section id={id} ref={ref} className="lx-path" style={{ height: flat ? 'auto' : `${n * 65 + 45}vh` }}>
      <div className={flat ? 'py-28' : 'lx-pin'}>
        <div className="lx-path-glow" aria-hidden />
        <div className="lx-wrap relative">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="lx-kicker"><Scramble text={kicker} /></p>
              <h2 className="lx-h2 mt-5 max-w-3xl"><Words lines={[title]} /></h2>
            </div>
            {!flat && <div className="lx-path-count" aria-hidden><b>{pad(active + 1)}</b> / {pad(n)}</div>}
          </div>
          {!flat && (
            <div className="lx-path-stage" aria-live="polite">
              {steps.map((s, k) => <span key={s} className={`w lx-display ${k === active ? 'on' : k < active ? 'past' : ''}`} aria-hidden={k !== active}>{s}</span>)}
            </div>
          )}
          <div className="lx-path-rail">
            <div className="track" /><div className="fill" style={{ width: `${fill * 100}%` }} />
            <ol style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
              {steps.map((s, k) => (
                <li key={s} className={k <= active ? 'on' : ''}>
                  <span className="dot">{k + 1}</span>
                  <span className="name">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          {note && <p className="lx-lead mt-10 max-w-xl">{note}</p>}
        </div>
      </div>
    </section>
  )
}

/* ---------- 6. app chapter: a phone stays pinned while its screen changes ---------- */
export type Feature = { icon: any; t: string; d: string }

export function PhoneChapter({ id, features, screens, kicker, title }: { id?: string; features: Feature[]; screens: ReactNode[]; kicker: string; title: string }) {
  const ref = useRef<HTMLElement>(null)
  const wide = useMedia('(min-width: 1024px)')
  const [flat] = useState(reducedMotion)
  const pin = wide && !flat
  const p = useProgress(ref, pin)
  const n = features.length
  const i = Math.min(n - 1, Math.floor(p * n))
  const cur = features[i]

  if (!pin) return <PhoneCarousel id={id} features={features} screens={screens} kicker={kicker} title={title} />

  return (
    <section id={id} ref={ref} className="lx-app" style={{ height: `${n * 60 + 40}vh` }}>
      <div className="lx-pin">
        <div className="lx-app-glow" aria-hidden />
        <div className="lx-wrap relative grid items-center gap-10 lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <p className="lx-kicker"><Scramble text={kicker} /></p>
            <h2 className="lx-h2 lx-h2-sm mt-5 max-w-md"><Words lines={[title]} /></h2>
            <div key={cur.t} className="lx-swap mt-8 max-w-sm">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand text-ink"><cur.icon size={22} /></span>
              <h3 className="mt-5 text-3xl font-extrabold">{cur.t}</h3>
              <p className="mt-3 text-lg leading-relaxed text-cream/70">{cur.d}</p>
            </div>
          </div>
          <div className="lx-phone" aria-hidden>
            <div className="lx-phone-screen">
              <span className="lx-phone-notch" />
              {screens.map((s, k) => <div key={k} className={`lx-screen ${k === i ? 'on' : ''}`}>{s}</div>)}
            </div>
          </div>
          <ul className="lx-feat-list justify-self-end">
            {features.map((f, k) => (
              <li key={f.t}>
                <button className={k === i ? 'on' : ''} onClick={() => scrollToStep(ref.current, k, n)}>
                  <span className="num">{pad(k + 1)}</span>{f.t}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ---------- 8. drawn phone: an outline traces the phone, it fills in, labels measure it ---------- */
export type Callout = { text: string; side: 'left' | 'right'; at: number }

export function DrawnPhone({ id, kicker, title, screens, measure, callouts, outro }: {
  id?: string; kicker: string; title: string; screens: [ReactNode, ReactNode]; measure: string; callouts: Callout[]; outro: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const [flat] = useState(reducedMotion)
  useProgressVar(ref, !flat)
  return (
    <section id={id} ref={ref} className={`lx-draw ${flat ? 'is-flat' : ''}`}>
      <div className="lx-draw-stage">
        <div className="lx-draw-grid" aria-hidden />
        <div className="lx-draw-head lx-wrap">
          <p className="lx-kicker"><Scramble text={kicker} /></p>
          <h2 className="lx-h2 lx-h2-sm mt-4 max-w-2xl"><Words lines={[title]} /></h2>
        </div>
        <div className="lx-draw-dev">
          <svg className="lx-draw-svg" viewBox="0 0 300 620" preserveAspectRatio="none" aria-hidden>
            <rect className="o" x="3" y="3" width="294" height="614" rx="46" pathLength={1} />
            <rect className="o in" x="15" y="15" width="270" height="590" rx="35" pathLength={1} />
            <line className="o btn" x1="298.5" y1="150" x2="298.5" y2="212" pathLength={1} />
            <line className="o btn" x1="298.5" y1="232" x2="298.5" y2="268" pathLength={1} />
            <rect className="o pill" x="118" y="27" width="64" height="18" rx="9" pathLength={1} />
          </svg>
          <div className="lx-draw-phone" aria-hidden>
            <div className="lx-phone-screen">
              <span className="lx-phone-notch" />
              <div className="lx-screen on lx-draw-s1">{screens[0]}</div>
              <div className="lx-screen on lx-draw-s2">{screens[1]}</div>
            </div>
          </div>
          <div className="lx-draw-measure" aria-hidden><i /><span>{measure}</span><i /></div>
          {callouts.map((c, k) => (
            <div key={c.text} className={`lx-draw-call ${c.side}`} style={{ top: `${c.at}%`, ['--k' as any]: k }}>
              <span className="t">{c.text}</span><i className="l" /><b className="d" />
            </div>
          ))}
        </div>
        <div className="lx-draw-outro lx-wrap">{outro}</div>
      </div>
    </section>
  )
}

/** Phones and reduced motion: the app features as a swipeable row of small phones. */
function PhoneCarousel({ id, features, screens, kicker, title }: { id?: string; features: Feature[]; screens: ReactNode[]; kicker: string; title: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [i, go] = useSnapIndex(track, '.lx-pc-slide')
  return (
    <section id={id} className="lx-pc py-24">
      <div className="lx-wrap">
        <p className="lx-kicker"><Scramble text={kicker} /></p>
        <h2 className="lx-h2 mt-5 max-w-2xl"><Words lines={[title]} /></h2>
      </div>
      <div ref={track} className="lx-pc-track">
        {features.map((f, k) => (
          <div key={f.t} className={`lx-pc-slide ${k === i ? 'on' : ''}`}>
            <div className="lx-phone lx-phone-mini" aria-hidden>
              <div className="lx-phone-screen"><span className="lx-phone-notch" /><div className="lx-screen on">{screens[k]}</div></div>
            </div>
            <div className="lx-pc-text">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand text-ink"><f.icon size={20} /></span>
              <div><h3 className="text-xl font-extrabold">{f.t}</h3><p className="mt-1 text-[15px] leading-relaxed text-cream/65">{f.d}</p></div>
            </div>
          </div>
        ))}
      </div>
      <SwipeDots n={features.length} i={i} go={go} labels={features.map((f) => f.t)} />
    </section>
  )
}

/* ---------- 7. two rows of giant words that slide in opposite directions ---------- */
export function ScrollWords({ words }: { words: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [flat] = useState(reducedMotion)
  useProgressVar(ref, !flat)
  const row = [...words, ...words, ...words]
  return (
    <div ref={ref} className="lx-words" aria-hidden>
      <div className="row a lx-display">{row.map((w, k) => <span key={k} className={k % 2 ? 'lx-outline' : ''}>{w}</span>)}</div>
      <div className="row b lx-display">{row.map((w, k) => <span key={k} className={k % 2 ? '' : 'lx-outline'}>{w}</span>)}</div>
    </div>
  )
}
