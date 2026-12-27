/**
 * Award-site style finishing touches for the public website: intro loader, smooth scrolling,
 * word-by-word headline reveals, a cursor ring, magnetic buttons, film grain and the admissions bar.
 * Everything switches off for prefers-reduced-motion, and the cursor only runs with a mouse.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { ArrowRight, X, Home, Trophy, CalendarPlus, MessageCircle, MessagesSquare } from 'lucide-react'
import { reducedMotion } from './story'
export { Words } from './story'

type W = Window & { __lenis?: Lenis }

/** Smooth, weighted wheel scrolling. Touch screens keep native scrolling. */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled || reducedMotion()) return
    const l = new Lenis({
      autoRaf: true,
      lerp: 0.11,
      anchors: { offset: -90 },
      prevent: (node) => !!node.closest?.('[role="dialog"], [data-lenis-prevent]'),
    })
    ;(window as W).__lenis = l
    return () => { l.destroy(); delete (window as W).__lenis }
  }, [enabled])
}

/** Writes --skew on the page from scroll speed, so big type and cards lean as you scroll and settle when you stop. */
export function useScrollSkew(enabled = true) {
  useEffect(() => {
    if (!enabled || reducedMotion()) return
    const root = document.documentElement
    let last = window.scrollY, v = 0, raf = 0, running = false
    const loop = () => {
      const y = window.scrollY, d = y - last
      last = y
      v += (d - v) * 0.18
      root.style.setProperty('--skew', `${Math.max(-7, Math.min(7, v * 0.12)).toFixed(2)}deg`)
      if (Math.abs(v) > 0.05 || d !== 0) raf = requestAnimationFrame(loop)
      else { running = false; root.style.setProperty('--skew', '0deg') }
    }
    const on = () => { if (!running) { running = true; raf = requestAnimationFrame(loop) } }
    addEventListener('scroll', on, { passive: true })
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf); root.style.removeProperty('--skew') }
  }, [enabled])
}

/** Scrolls with Lenis when it is running, otherwise natively. */
export function smoothTo(top: number) {
  const l = (window as W).__lenis
  if (l) l.scrollTo(top, { duration: 1.2 })
  else window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' })
}

/** Once per visit: a counter runs to 100, then the panel lifts away to reveal the page. */
export function Intro() {
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined' || reducedMotion()) return false
    try { return !sessionStorage.getItem('gsa-intro') } catch { return false }
  })
  const [n, setN] = useState(0)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => { document.documentElement.classList.remove('gsa-cover') }, [])
  useEffect(() => {
    if (!show) return
    try { sessionStorage.setItem('gsa-intro', '1') } catch { /* private mode */ }
    document.documentElement.classList.add('lx-locked')
    ;(window as W).__lenis?.stop()
    let raf = 0, timer = 0
    const t0 = performance.now(), dur = 1150
    const done = () => { document.documentElement.classList.remove('lx-locked'); (window as W).__lenis?.start() }
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur)
      setN(Math.round(100 * (1 - Math.pow(1 - k, 2.2))))
      if (k < 1) raf = requestAnimationFrame(step)
      else { setLeaving(true); done(); timer = window.setTimeout(() => setShow(false), 900) }
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); done() }
  }, [show])
  if (!show) return null
  return (
    <div className={`lx-intro ${leaving ? 'out' : ''}`} aria-hidden onClick={() => { setLeaving(true); setTimeout(() => setShow(false), 600) }}>
      <div className="lx-wrap flex h-full flex-col justify-between py-8 sm:py-10">
        <p className="lx-kicker">Global Sports Academy, Namakkal</p>
        <div className="flex items-end justify-between gap-6">
          <span className="lx-display lx-intro-words">Train.<br />Compete.<br /><span className="text-brand">Win.</span></span>
          <span className="lx-display lx-intro-n tabular-nums">{n}</span>
        </div>
        <div className="lx-intro-bar"><i style={{ transform: `scaleX(${n / 100})` }} /></div>
      </div>
    </div>
  )
}

/** A ring that trails the mouse and swells over anything clickable. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const [on] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches && !reducedMotion())
  useEffect(() => {
    const el = ref.current
    if (!on || !el) return
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY
      const t = e.target as Element | null
      el.classList.toggle('hot', !!t?.closest?.('a, button, [role="tab"], select, label'))
      el.classList.toggle('photo', !!t?.closest?.('.lx-photo, .lx-rail-card'))
      el.classList.add('vis')
    }
    const leave = () => el.classList.remove('vis')
    const down = () => el.classList.add('down'), up = () => el.classList.remove('down')
    const loop = () => { x += (tx - x) * 0.2; y += (ty - y) * 0.2; el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; raf = requestAnimationFrame(loop) }
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', down); addEventListener('pointerup', up)
    document.documentElement.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); document.documentElement.removeEventListener('pointerleave', leave) }
  }, [on])
  if (!on) return null
  return <div ref={ref} className="lx-cursor" aria-hidden><span /><b>View</b></div>
}

/** Pulls its child gently toward the mouse. */
export function Magnet({ children, strength = 0.28 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const fine = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches && !reducedMotion()
  if (!fine) return <>{children}</>
  return (
    <span ref={ref} className="lx-magnet"
      onPointerMove={(e) => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); el.style.transform = `translate3d(${((e.clientX - r.left - r.width / 2) * strength).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * strength).toFixed(1)}px,0)` }}
      onPointerLeave={() => { if (ref.current) ref.current.style.transform = '' }}>
      {children}
    </span>
  )
}

export const Grain = () => <div className="lx-grain" aria-hidden />

const BAR_KEY = 'gsa-bar-closed'

/** Spotify-style bar pinned to the bottom of the screen for visitors. Hides near the booking form and once closed. */
export function AdmissionsBar({ hidden }: { hidden?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [closed, setClosed] = useState(() => {
    try { return Date.now() - Number(localStorage.getItem(BAR_KEY) || 0) < 3 * 86400000 } catch { return false }
  })
  const [past, setPast] = useState(false)
  const [nearForm, setNearForm] = useState(false)
  const [reading, setReading] = useState(false)
  useEffect(() => {
    // slides away while you scroll down to read, comes back when you pause or scroll up
    let last = window.scrollY, timer = 0
    const on = () => {
      const y = window.scrollY
      setPast(y > window.innerHeight * 0.9)
      if (y > last + 2) { setReading(true); clearTimeout(timer); timer = window.setTimeout(() => setReading(false), 1400) }
      else if (y < last - 2) { setReading(false); clearTimeout(timer) }
      last = y
    }
    on(); addEventListener('scroll', on, { passive: true })
    return () => { removeEventListener('scroll', on); clearTimeout(timer) }
  }, [])
  useEffect(() => {
    const el = document.getElementById('contact')
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setNearForm(e.isIntersecting), { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const show = !hidden && !closed && past && !nearForm && !reading
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('has-lx-bar', show)
    if (show && ref.current) root.style.setProperty('--lx-bar-h', `${ref.current.offsetHeight}px`)
    return () => root.classList.remove('has-lx-bar')
  }, [show])
  const close = () => { setClosed(true); try { localStorage.setItem(BAR_KEY, String(Date.now())) } catch { /* private mode */ } }
  return (
    <div ref={ref} className={`lx-bar ${show ? 'on' : ''}`} role="region" aria-label="Admissions" aria-hidden={!show}>
      <div className="lx-bar-in">
        <div className="min-w-0 flex-1">
          <div className="lx-bar-t">Admissions open</div>
          <p className="lx-bar-d">Six sports for every age category. Book a trial class and we will call you back to confirm a batch.</p>
        </div>
        <a href="#trial" className="lx-bar-btn" tabIndex={show ? 0 : -1}>Book a trial <ArrowRight size={17} /></a>
        <button type="button" onClick={close} className="lx-bar-x" aria-label="Close admissions bar" tabIndex={show ? 0 : -1}><X size={18} /></button>
      </div>
    </div>
  )
}

/** Phones only: an app-style dock pinned to the bottom, replacing the loose floating buttons. */
export function MobileDock({ active, phoneIntl }: { active: string; phoneIntl: string }) {
  useEffect(() => {
    document.documentElement.classList.add('has-lx-dock')
    return () => document.documentElement.classList.remove('has-lx-dock')
  }, [])
  const ask = () => (document.querySelector('.lx button[aria-expanded][aria-label$="assistant"]') as HTMLButtonElement | null)?.click()
  return (
    <nav className="lx-dock" aria-label="Quick actions">
      <button type="button" onClick={() => smoothTo(0)} className={!active ? 'on' : ''}><Home size={20} /><span>Home</span></button>
      <a href="#sports" className={active === 'sports' ? 'on' : ''}><Trophy size={20} /><span>Sports</span></a>
      <a href="#trial" className="lx-dock-cta"><i><CalendarPlus size={22} /></i><span>Book trial</span></a>
      <a href={`https://wa.me/${phoneIntl}`} target="_blank" rel="noreferrer"><MessageCircle size={20} /><span>WhatsApp</span></a>
      <button type="button" onClick={ask}><MessagesSquare size={20} /><span>Ask</span></button>
    </nav>
  )
}
