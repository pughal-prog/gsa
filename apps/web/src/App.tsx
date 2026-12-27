import { useState, lazy, Suspense } from 'react'
import { Routes, Route, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, Users, UserCog, Wallet, Receipt, Boxes, CalendarCheck, Bell, LifeBuoy, LogOut, Menu, X, IdCard, UserCheck, KeyRound, Images, Inbox, ScanFace, Globe } from 'lucide-react'
import { useAuth, useApi, can, cx, Role } from './lib'
import { Logo, Loading } from './components/ui'
import Landing from './pages/Landing'
import Privacy from './pages/Privacy'
import SportPage from './pages/SportPage'
import ChatWidget from './components/ChatWidget'
import Seo from './Seo'
import { SPORT_PAGES, sportPath } from './seo-data'
import { Toaster } from './components/fx'
import NotifBell from './components/Bell'
import { PhoneChrome } from './components/phoneShell'

// Loaded only when opened, so visitors to the public website download far less code.
const Login = lazy(() => import('./pages/Login'))
const Overview = lazy(() => import('./pages/Overview'))
const Students = lazy(() => import('./pages/Students'))
const StudentDetail = lazy(() => import('./pages/StudentDetail'))
const MyPassport = lazy(() => import('./pages/StudentDetail').then((m) => ({ default: m.MyPassport })))
const Staff = lazy(() => import('./pages/Staff'))
const StaffDetail = lazy(() => import('./pages/Staff').then((m) => ({ default: m.StaffDetail })))
const MyStaffHome = lazy(() => import('./pages/Staff').then((m) => ({ default: m.MyStaffHome })))
const Fees = lazy(() => import('./pages/Fees'))
const Finance = lazy(() => import('./pages/Finance'))
const Stock = lazy(() => import('./pages/Stock'))
const Attendance = lazy(() => import('./pages/Attendance'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Help = lazy(() => import('./pages/Help'))
const ChangePassword = lazy(() => import('./pages/ChangePassword'))
const Approvals = lazy(() => import('./pages/Approvals'))
const SiteContent = lazy(() => import('./pages/SiteContent'))
const Enquiries = lazy(() => import('./pages/Enquiries'))
const FaceAttendance = lazy(() => import('./pages/FaceAttendance'))

type Item = { to: string; label: string; icon: any; group: string; show: (me: any) => boolean }
const NAV: Item[] = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, group: 'Home', show: (m) => m.role === 'owner' },
  { to: '/app/me', label: 'My dashboard', icon: LayoutDashboard, group: 'Home', show: (m) => m.role === 'staff' },
  { to: '/app/passport', label: 'My passport', icon: IdCard, group: 'Home', show: (m) => m.role === 'student' },
  { to: '/app/students', label: 'Students', icon: Users, group: 'People', show: (m) => can(m, 'students.view') },
  { to: '/app/approvals', label: 'Approvals', icon: UserCheck, group: 'People', show: (m) => m.role === 'owner' },
  { to: '/app/enquiries', label: 'Enquiries', icon: Inbox, group: 'People', show: (m) => m.role === 'owner' },
  { to: '/app/staff', label: 'Staff', icon: UserCog, group: 'People', show: (m) => m.role === 'owner' },
  { to: '/app/attendance', label: 'Attendance', icon: CalendarCheck, group: 'Daily', show: (m) => can(m, 'attendance.mark') },
  { to: '/app/face', label: 'Face attendance', icon: ScanFace, group: 'Daily', show: (m) => can(m, 'face.manage') },
  { to: '/app/notifications', label: 'Notifications', icon: Bell, group: 'Daily', show: (m) => m.role !== 'staff' || can(m, 'students.viewAll') },
  { to: '/app/fees', label: 'Fees', icon: Receipt, group: 'Money', show: (m) => m.role === 'student' || can(m, 'fees.view') },
  { to: '/app/finance', label: 'Finance', icon: Wallet, group: 'Money', show: (m) => m.role === 'owner' },
  { to: '/app/stock', label: 'Equipment', icon: Boxes, group: 'Money', show: (m) => can(m, 'equipment.view') },
  { to: '/app/website', label: 'Gallery', icon: Images, group: 'Academy', show: (m) => m.role === 'owner' },
  { to: '/app/help', label: 'Help & feedback', icon: LifeBuoy, group: 'Academy', show: () => true },
]
const GROUPS = ['Home', 'People', 'Daily', 'Money', 'Academy']

function Shell() {
  const { me, loading, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const pending = useApi<any>(me?.role === 'owner' ? '/api/signups' : null, [loc.pathname])
  if (loading) return <div className="p-8"><Loading /></div>
  if (!me) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  if (me.mustChange && loc.pathname !== '/app/password') return <Navigate to="/app/password" replace />
  const items = NAV.filter((n) => n.show(me))
  const home = me.role === 'owner' ? '/app' : me.role === 'staff' ? '/app/me' : '/app/passport'
  const count = pending.data?.signups?.length ?? 0
  const current = [...items].sort((x, y) => y.to.length - x.to.length).find((n) => loc.pathname === n.to || loc.pathname.startsWith(n.to + '/'))
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const nav = (
    <nav className="nav-stagger flex flex-col gap-5" aria-label="Main">
      {GROUPS.map((g) => {
        const list = items.filter((n) => n.group === g)
        if (!list.length) return null
        return (
          <div key={g}>
            <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[.16em] text-cream/30">{g}</div>
            <div className="flex flex-col gap-0.5">
              {list.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.to === '/app'} onClick={() => setOpen(false)}
                  className={({ isActive }) => cx('app-nav group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', isActive ? 'is-active bg-cream/[.08] text-cream' : 'text-cream/55 hover:bg-cream/[.04] hover:text-cream')}>
                  <n.icon size={18} strokeWidth={1.9} /> <span className="flex-1">{n.label}</span>
                  {n.to === '/app/approvals' && count > 0 && <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-ink">{count}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        )
      })}
    </nav>
  )
  const userBox = (
    <div className="rounded-2xl border border-cream/10 bg-cream/[.03] p-2">
      <div className="flex items-center gap-3 px-2 py-2">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold font-display text-sm font-extrabold text-ink">{me.name.slice(0, 1)}</div>
        <div className="min-w-0"><div className="truncate text-sm font-semibold text-cream">{me.name}</div><div className="text-xs capitalize text-cream/45">{me.role}</div></div>
      </div>
      <div className="mt-1 grid grid-cols-2 gap-1">
        <NavLink to="/app/password" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold text-cream/60 hover:bg-cream/[.06] hover:text-cream"><KeyRound size={14} /> Password</NavLink>
        <button onClick={logout} className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold text-cream/60 hover:bg-cream/[.06] hover:text-cream"><LogOut size={14} /> Sign out</button>
      </div>
    </div>
  )
  const brand = (
    <NavLink to={home} className="flex items-center gap-3" onClick={() => setOpen(false)}>
      <span className="rounded-lg bg-white px-1.5 py-1"><Logo small className="!h-8" /></span>
      <span className="font-display text-[15px] font-bold leading-tight text-cream">Global Sports<br /><span className="text-cream/45">Academy</span></span>
    </NavLink>
  )
  return (
    <div className="app-root min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="app-side sticky top-0 hidden h-screen flex-col overflow-y-auto px-4 pb-4 pt-5 lg:flex">
        <div className="mb-7 px-2">{brand}</div>
        {nav}
        <div className="mt-auto pt-6">{userBox}</div>
      </aside>
      <div className="min-w-0">
        {/* desktop top bar */}
        <header className="app-top sticky top-0 z-30 hidden lg:block">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-8">
            <div className="text-sm text-mute"><span className="font-semibold text-ink">{current?.label ?? 'Dashboard'}</span><span className="mx-2 text-line">/</span>{greet}, {me.name.split(' ')[0]}</div>
            <div className="flex items-center gap-2">
              <NavLink to="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-mute hover:text-ink"><Globe size={16} /> Website</NavLink>
              <NotifBell className="!rounded-full !text-ink/60 hover:!bg-soft hover:!text-ink" />
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink font-display text-sm font-extrabold text-brand">{me.name.slice(0, 1)}</span>
            </div>
          </div>
        </header>
        {/* phone: top bar, bottom tabs and the More sheet */}
        <PhoneChrome items={items} home={home} me={me} count={count} logout={logout} />
        <main key={loc.pathname} className="page-in app-main mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8"><Suspense fallback={<Loading />}><Outlet /></Suspense></main>
      </div>
    </div>
  )
}

const RoleGate = ({ roles, children }: { roles: Role[]; children: JSX.Element }) => {
  const { me } = useAuth()
  return me && roles.includes(me.role) ? children : <Navigate to="/app" replace />
}
const AppHome = () => {
  const { me } = useAuth()
  if (me?.role === 'owner') return <Suspense fallback={<Loading />}><Overview /></Suspense>
  return <Navigate to={me?.role === 'staff' ? '/app/me' : '/app/passport'} replace />
}

export default function App() {
  return (
    <>
    <Toaster />
    <Seo />
    <Suspense fallback={null}>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<><Login /><ChatWidget /></>} />
      {SPORT_PAGES.map((s) => <Route key={s.slug} path={sportPath(s.slug)} element={<SportPage slug={s.slug} />} />)}
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/signup" element={<><Login initial="signup" /><ChatWidget /></>} />
      <Route path="/app" element={<Shell />}>
        <Route index element={<AppHome />} />
        <Route path="me" element={<RoleGate roles={['staff']}><MyStaffHome /></RoleGate>} />
        <Route path="passport" element={<RoleGate roles={['student']}><MyPassport /></RoleGate>} />
        <Route path="students" element={<RoleGate roles={['owner', 'staff']}><Students /></RoleGate>} />
        <Route path="students/:id" element={<RoleGate roles={['owner', 'staff']}><StudentDetail /></RoleGate>} />
        <Route path="staff" element={<RoleGate roles={['owner']}><Staff /></RoleGate>} />
        <Route path="staff/:id" element={<RoleGate roles={['owner', 'staff']}><StaffDetail /></RoleGate>} />
        <Route path="approvals" element={<RoleGate roles={['owner']}><Approvals /></RoleGate>} />
        <Route path="face" element={<FaceAttendance />} />
        <Route path="enquiries" element={<RoleGate roles={['owner']}><Enquiries /></RoleGate>} />
        <Route path="website" element={<RoleGate roles={['owner']}><SiteContent /></RoleGate>} />
        <Route path="fees" element={<Fees />} />
        <Route path="finance" element={<RoleGate roles={['owner']}><Finance /></RoleGate>} />
        <Route path="stock" element={<RoleGate roles={['owner', 'staff']}><Stock /></RoleGate>} />
        <Route path="attendance" element={<RoleGate roles={['owner', 'staff']}><Attendance /></RoleGate>} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="help" element={<Help />} />
        <Route path="password" element={<ChangePassword />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
    </>
  )
}
