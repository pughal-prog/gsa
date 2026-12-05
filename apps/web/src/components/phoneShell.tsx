/**
 * Phone layout for the signed-in app (screens below 1024px): a compact top bar whose title appears
 * once the page's big heading scrolls away, a bottom tab bar with the four most used pages, and a
 * "More" sheet that slides up with everything else. Desktop keeps the sidebar.
 */
import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LayoutGrid, KeyRound, LogOut, Globe, X } from 'lucide-react'
import { Logo } from './ui'
import NotifBell from './Bell'
import { cx } from '../lib'

export type PhoneItem = { to: string; label: string; icon: any }

/* Pages that earn a place in the tab bar, in order of preference. The rest go in More. */
const PRIMARY = ['/app', '/app/me', '/app/passport', '/app/students', '/app/attendance', '/app/fees', '/app/notifications', '/app/help']
const tick = () => { try { navigator.vibrate?.(6) } catch { /* not supported */ } }

export function PhoneChrome({ items, home, me, count, logout }: { items: PhoneItem[]; home: string; me: { name: string; role: string }; count: number; logout: () => void }) {
  const loc = useLocation()
  const [more, setMore] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [drag, setDrag] = useState(0)
  const start = useRef<number | null>(null)

  const primary = PRIMARY.map((p) => items.find((i) => i.to === p)).filter(Boolean).slice(0, 4) as PhoneItem[]
  const rest = items.filter((i) => !primary.includes(i))
  const match = (to: string) => loc.pathname === to || (to !== '/app' && loc.pathname.startsWith(to + '/'))
  const current = [...items].sort((x, y) => y.to.length - x.to.length).find((n) => match(n.to))
  const activeIdx = primary.findIndex((p) => current?.to === p.to)
  const tabIdx = activeIdx >= 0 ? activeIdx : more || current ? primary.length : -1

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 64)
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => { setMore(false) }, [loc.pathname])
  useEffect(() => {
    document.documentElement.classList.toggle('app-sheet-open', more)
    if (!more) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMore(false) }
    addEventListener('keydown', k)
    return () => { removeEventListener('keydown', k); document.documentElement.classList.remove('app-sheet-open') }
  }, [more])

  return (
    <>
      {/* top bar */}
      <header className={cx('app-mtop lg:hidden', scrolled && 'is-scrolled')}>
        <NavLink to={home} className="app-mtop-logo" aria-label="Home"><Logo small className="!h-7" /></NavLink>
        <div className="app-mtop-title" aria-hidden={!scrolled}>{current?.label ?? 'Dashboard'}</div>
        <div className="flex items-center gap-1">
          <NotifBell className="!rounded-full !text-ink/70 hover:!bg-soft" />
          <button type="button" onClick={() => { tick(); setMore(true) }} className="app-mtop-me" aria-label="Open menu and account">{me.name.slice(0, 1)}</button>
        </div>
      </header>

      {/* bottom tabs */}
      <nav className="app-tabs lg:hidden" aria-label="Main" style={{ ['--n' as any]: primary.length + 1, ['--i' as any]: tabIdx }}>
        {tabIdx >= 0 && <span className="app-tabs-pill" aria-hidden />}
        {primary.map((t, k) => (
          <NavLink key={t.to} to={t.to} end={t.to === '/app'} onClick={tick} className={cx('app-tab', k === tabIdx && 'on')}>
            <t.icon size={21} strokeWidth={k === tabIdx ? 2.3 : 1.9} /><span>{t.label.replace('My ', '')}</span>
          </NavLink>
        ))}
        <button type="button" onClick={() => { tick(); setMore(true) }} className={cx('app-tab', tabIdx === primary.length && 'on')} aria-haspopup="dialog" aria-expanded={more}>
          <span className="relative"><LayoutGrid size={21} strokeWidth={tabIdx === primary.length ? 2.3 : 1.9} />{count > 0 && <i className="app-tab-dot" />}</span><span>More</span>
        </button>
      </nav>

      {/* more sheet */}
      <div className={cx('app-sheet-bg lg:hidden', more && 'on')} onClick={() => setMore(false)} aria-hidden />
      <div className={cx('app-sheet lg:hidden', more && 'on')} role="dialog" aria-modal="true" aria-label="More" aria-hidden={!more}
        style={drag ? { transform: `translate3d(0, ${drag}px, 0)`, transition: 'none' } : undefined}>
        <div className="app-sheet-grab"
          onPointerDown={(e) => { start.current = e.clientY; (e.target as HTMLElement).setPointerCapture?.(e.pointerId) }}
          onPointerMove={(e) => { if (start.current !== null) setDrag(Math.max(0, e.clientY - start.current)) }}
          onPointerUp={() => { if (drag > 90) setMore(false); setDrag(0); start.current = null }}
          onPointerCancel={() => { setDrag(0); start.current = null }}>
          <span />
        </div>
        <div className="flex items-center gap-3 px-5 pb-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink font-display text-xl font-extrabold text-brand">{me.name.slice(0, 1)}</div>
          <div className="min-w-0 flex-1"><div className="truncate font-bold">{me.name}</div><div className="text-sm capitalize text-mute">{me.role}</div></div>
          <button type="button" onClick={() => setMore(false)} className="grid h-10 w-10 place-items-center rounded-full bg-soft text-ink/70" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="app-sheet-grid px-4">
          {(rest.length ? rest : items).map((t, k) => (
            <NavLink key={t.to} to={t.to} end={t.to === '/app'} tabIndex={more ? 0 : -1} className={({ isActive }) => cx('app-tile', isActive && 'on')} style={{ transitionDelay: more ? `${60 + k * 30}ms` : '0ms' }}>
              <span className="relative"><t.icon size={22} />{t.to === '/app/approvals' && count > 0 && <b className="app-tile-badge">{count}</b>}</span>
              <span>{t.label}</span>
            </NavLink>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 px-4 pb-2 pt-4">
          <NavLink to="/app/password" tabIndex={more ? 0 : -1} className="app-sheet-act"><KeyRound size={17} /> Password</NavLink>
          <NavLink to="/" tabIndex={more ? 0 : -1} className="app-sheet-act"><Globe size={17} /> Website</NavLink>
          <button type="button" tabIndex={more ? 0 : -1} onClick={logout} className="app-sheet-act text-danger"><LogOut size={17} /> Sign out</button>
        </div>
      </div>
    </>
  )
}
