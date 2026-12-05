/**
 * Gallery for the landing page: photos in columns that drift in opposite directions as the page
 * scrolls, each frame opening up as it enters, and a full-screen viewer with arrows, swipe,
 * keyboard and thumbnails. Reduced motion gets still columns and plain fades.
 */
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X, Expand } from 'lucide-react'
import { reducedMotion, useInView, useMedia } from './story'

export type GalleryItem = { id: string | number; thumb: string; full: string; alt: string; label: string; pos?: string }

/* Pattern of frame shapes so the columns never line up into a plain grid. */
const SHAPES = ['4/5', '1/1', '3/4', '4/3', '4/5', '5/6']

function Tile({ item, index, onOpen }: { item: GalleryItem; index: number; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  const v = useInView(ref, '0px 0px -6% 0px')
  return (
    <button ref={ref} type="button" onClick={onOpen} className={`lx-g-tile lx-photo ${v ? 'in' : ''}`} style={{ aspectRatio: SHAPES[index % SHAPES.length], transitionDelay: `${(index % 3) * 90}ms` }}
      aria-label={`Open photo: ${item.label}`}>
      <img src={item.thumb} alt={item.alt} loading="lazy" decoding="async" style={{ objectPosition: item.pos }} />
      <span className="lx-g-num">{String(index + 1).padStart(2, '0')}</span>
      <span className="lx-g-cap"><span>{item.label}</span><Expand size={15} /></span>
    </button>
  )
}

/** Columns of photos that move against each other while the section passes through the screen. */
export function ParallaxGallery({ items, onOpen }: { items: GalleryItem[]; onOpen: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const wide = useMedia('(min-width: 900px)')
  const [flat] = useState(reducedMotion)
  const n = wide ? 3 : 2
  useEffect(() => {
    const el = ref.current
    if (!el || flat) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)))
        el.style.setProperty('--gp', (p - 0.5).toFixed(4))
      })
    }
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [flat])
  const cols: { item: GalleryItem; i: number }[][] = Array.from({ length: n }, () => [])
  items.forEach((item, i) => cols[i % n].push({ item, i }))
  return (
    <div ref={ref} className={`lx-g ${flat ? 'is-flat' : ''}`} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
      {cols.map((c, k) => (
        <div key={k} className="lx-g-col" style={{ ['--sp' as any]: n === 3 ? [-1, 1.15, -0.7][k] : [-0.8, 0.8][k] }}>
          {c.map(({ item, i }) => <Tile key={item.id} item={item} index={i} onOpen={() => onOpen(i)} />)}
        </div>
      ))}
    </div>
  )
}

/** Full-screen photo viewer. */
export function Lightbox({ items, index, onClose, onIndex }: { items: GalleryItem[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const n = items.length
  const go = (d: number) => onIndex((index + d + n) % n)
  const start = useRef<number | null>(null)
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })
  useEffect(() => {
    // hold the page still while the viewer is open
    const l = (window as any).__lenis
    l?.stop(); document.documentElement.classList.add('lx-locked')
    return () => { l?.start(); document.documentElement.classList.remove('lx-locked') }
  }, [])
  useEffect(() => { strip.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' }) }, [index])
  const cur = items[index]
  if (!cur) return null
  return (
    <div className="lx-lb" role="dialog" aria-modal="true" aria-label={`Photo ${index + 1} of ${n}`} onClick={onClose}
      onPointerDown={(e) => { start.current = e.clientX }}
      onPointerUp={(e) => { if (start.current !== null && Math.abs(e.clientX - start.current) > 50) { e.stopPropagation(); go(e.clientX < start.current ? 1 : -1) } start.current = null }}>
      <div className="lx-lb-top" onClick={(e) => e.stopPropagation()}>
        <span className="lx-lb-count"><b>{String(index + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}</span>
        <button type="button" className="lx-lb-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
      </div>
      <figure className="lx-lb-fig" onClick={(e) => e.stopPropagation()}>
        <img key={cur.id} src={cur.full} alt={cur.alt} className="lx-lb-img" style={{ objectPosition: cur.pos }} draggable={false} />
        <figcaption key={`c${cur.id}`} className="lx-lb-cap">{cur.label}</figcaption>
      </figure>
      {n > 1 && <>
        <button type="button" className="lx-lb-btn lx-lb-prev" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Previous photo"><ArrowLeft size={20} /></button>
        <button type="button" className="lx-lb-btn lx-lb-next" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Next photo"><ArrowRight size={20} /></button>
        <div ref={strip} className="lx-lb-strip" onClick={(e) => e.stopPropagation()}>
          {items.map((it, i) => (
            <button key={it.id} type="button" className={i === index ? 'on' : ''} onClick={() => onIndex(i)} aria-label={`Show photo ${i + 1}`}>
              <img src={it.thumb} alt="" loading="lazy" style={{ objectPosition: it.pos }} />
            </button>
          ))}
        </div>
      </>}
    </div>
  )
}
