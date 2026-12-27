import { photo, SAMPLES } from '../images'
import { FormEvent, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { CheckCircle2, ShieldCheck, Fingerprint, IdCard, ArrowLeft } from 'lucide-react'
import { api, useAuth, cx } from '../lib'
import { Btn, ErrorMsg } from '../components/ui'
import { SITE } from '../site'
import '../landing.css'
import { Scramble } from '../components/story'

const GOOGLE_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
declare global { interface Window { google?: any } }

const GoogleG = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" /></svg>
)

type Tab = 'signin' | 'signup'
const inputCls = 'w-full rounded-xl border border-line bg-page px-4 py-3 text-sm text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10'

export default function Login({ initial = 'signin' }: { initial?: Tab }) {
  const { me, login } = useAuth()
  const nav = useNavigate()
  const [tab, setTab] = useState<Tab>(initial)
  const [role, setRole] = useState<'student' | 'staff'>('student')
  const [err, setErr] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const [otp, setOtp] = useState<{ email: string; body: any } | null>(null) // set once a code has been emailed
  const [code, setCode] = useState('')
  const [wait, setWait] = useState(0) // seconds until another code can be sent
  const formRef = useRef<HTMLFormElement>(null)
  const gbtn = useRef<HTMLDivElement>(null)
  const live = useRef({ tab, role })
  live.current = { tab, role }

  const finish = async (token: string) => { await login(token); nav('/app', { replace: true }) }

  const googleCallback = async (credential: string) => {
    setErr(''); setInfo('')
    try {
      if (live.current.tab === 'signin') {
        try { return await finish((await api('/auth/google', { body: { idToken: credential } })).token) }
        catch (e: any) { if (/sign up first/i.test(e.message)) { setTab('signup'); setErr('No account found for this Google email. Fill in the details below and tap Google again to sign up.'); return } throw e }
      }
      const f = new FormData(formRef.current!)
      const phone = String(f.get('phone') || '')
      if (phone.replace(/\D/g, '').length < 10) return setErr('Enter your phone number first, then tap the Google button.')
      const r = await api('/auth/google', { body: { idToken: credential, signup: { role: live.current.role, phone, dob: f.get('dob') || undefined, parent_name: f.get('parent_name') || undefined, name: f.get('name') || undefined } } })
      if (r.token) await finish(r.token); else setDone(r.message)
    } catch (e: any) { setErr(e.message) }
  }

  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  // start the form at the top whenever the person switches between sign in and sign up
  useEffect(() => { window.scrollTo(0, 0) }, [tab])

  useEffect(() => {
    if (!GOOGLE_ID) return
    const init = () => {
      window.google?.accounts.id.initialize({ client_id: GOOGLE_ID, callback: (r: { credential: string }) => googleCallback(r.credential) })
      if (gbtn.current) {
        gbtn.current.innerHTML = ''
        // fit the card on small phones (Google allows 200 to 400 px); a fixed 340 px pushed the card off screen
        const w = Math.round(Math.min(340, Math.max(200, gbtn.current.clientWidth || 340)))
        window.google?.accounts.id.renderButton(gbtn.current, { theme: 'outline', size: 'large', width: w, text: live.current.tab === 'signin' ? 'signin_with' : 'signup_with', shape: 'pill' })
      }
    }
    if (window.google) { init(); return }
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init
    document.body.appendChild(s)
  }, [tab, done])

  if (me) return <Navigate to="/app" replace />

  const signin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr('')
    const f = new FormData(e.currentTarget); setBusy(true)
    try { await finish((await api('/auth/login', { body: { username: f.get('username'), password: f.get('password') } })).token) } catch (er: any) { setErr(er.message); setBusy(false) }
  }
  const signup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr('')
    const f = new FormData(e.currentTarget)
    if (f.get('password') !== f.get('again')) return setErr('Passwords do not match')
    setBusy(true)
    try {
      const body: any = Object.fromEntries(f.entries()); delete body.again; body.role = role
      const r = await api('/auth/signup/start', { body })
      setOtp({ email: r.email, body }); setCode(''); setWait(r.resendIn ?? 60); setInfo('') // the heading already says where the code went
    } catch (er: any) { setErr(er.message) } finally { setBusy(false) }
  }
  const verify = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr('')
    if (code.length !== 6) return setErr('Enter the 6-digit code from your email')
    setBusy(true)
    try { setDone((await api('/auth/signup/verify', { body: { email: otp!.email, code } })).message); setOtp(null) }
    catch (er: any) { setErr(er.message) } finally { setBusy(false) }
  }
  const resend = async () => {
    if (!otp || wait > 0) return
    setErr(''); setBusy(true)
    try { const r = await api('/auth/signup/start', { body: otp.body }); setCode(''); setWait(r.resendIn ?? 60); setInfo('A new code is on its way. Check your inbox and spam folder.') }
    catch (er: any) { setErr(er.message) } finally { setBusy(false) }
  }
  const googleFallback = () => setErr('Google sign-in is not switched on yet. Add VITE_GOOGLE_CLIENT_ID to the web app settings (see README).')
  const lab = 'mb-1.5 block text-xs font-semibold text-ink/70'

  return (
    <div className="lx grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden p-12 lg:flex">
        <div className="auth-glow" aria-hidden />
        <Link to="/" className="lx-logo relative z-10 self-start"><img src="/logo-sm.webp" width="333" height="240" alt="" /><span className="font-display text-[15px] font-bold leading-tight">Global Sports<br /><span className="text-cream/55">Academy</span></span></Link>
        <div className="relative z-10">
          <p className="lx-kicker"><Scramble text="The academy app" /></p>
          <h2 className="lx-display mt-5 max-w-xl text-[clamp(3rem,5vw,5rem)]">Everything about every athlete, in one place.</h2>
          <ul className="mt-10 space-y-3">
            {[[IdCard, 'Athlete passport with sports, medals and academics'], [Fingerprint, 'Instant parent alerts on check-in, late and absence'], [ShieldCheck, 'Secure access for owner, coaches and students']].map(([I, t]: any) => (
              <li key={t} className="flex items-center gap-4 text-cream/80"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cream/10 bg-cream/[.06] text-brand"><I size={18} /></span>{t}</li>
            ))}
          </ul>
        </div>
        <div className="auth-photo relative z-10">
          <img src={photo(SAMPLES[0].id, 1200, 70)} alt={SAMPLES[0].alt} className="h-full w-full object-cover" />
          <span className="lx-chip absolute bottom-4 left-4">{SITE.phone} · {SITE.domain}</span>
        </div>
      </aside>

      <main className="relative flex min-h-[100svh] min-w-0 items-start justify-center px-4 pb-28 pt-3 sm:items-center sm:p-10">
        <div className="relative z-10 w-full max-w-md rise">
          <div className="mb-5 flex items-center justify-between lg:hidden"><Link to="/" className="inline-flex w-20 items-center gap-1.5 text-sm font-semibold text-cream/60"><ArrowLeft size={16} /> Website</Link><Link to="/" className="lx-logo"><img src="/logo-sm.webp" width="333" height="240" alt="" /><span className="font-display text-[15px] font-bold leading-tight">Global Sports<br /><span className="text-cream/55">Academy</span></span></Link><span className="w-20" aria-hidden /></div>
          <div className="rounded-3xl border border-line bg-white p-5 text-ink shadow-[0_40px_120px_-40px_rgba(45,91,255,.5)] sm:p-9">
            {done ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto text-leaf" size={52} />
                <h1 className="app-title mt-4 text-[2.2rem]">Registration received</h1>
                <p className="mt-2 text-sm text-mute">{done} You will be able to sign in as soon as the academy approves your account. For urgent help call {SITE.phone}.</p>
                <Btn className="mt-6" onClick={() => { setDone(''); setTab('signin') }}>Back to sign in</Btn>
              </div>
            ) : (
              <>
                <div className="mb-7 grid grid-cols-2 rounded-full bg-soft p-1" role="tablist">
                  {(['signin', 'signup'] as Tab[]).map((t) => (
                    <button key={t} role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setErr(''); setOtp(null); setInfo('') }}
                      className={cx('rounded-full py-2.5 text-sm font-semibold transition', tab === t ? 'bg-ink text-white' : 'text-mute hover:text-ink')}>{t === 'signin' ? 'Sign in' : 'Sign up'}</button>
                  ))}
                </div>

                {tab === 'signin' ? (
                  <form key="in" onSubmit={signin} className="pop-in space-y-4">
                    <div><h1 className="app-title text-[2.4rem]">Welcome back</h1><p className="mt-1 text-sm text-mute">Use the ID issued by the academy, or your email.</p></div>
                    <label className="block"><span className={lab}>User ID or email</span><input name="username" autoComplete="username" required className={inputCls} placeholder="GSA-S-0001 or you@email.com" /></label>
                    <label className="block"><span className={lab}>Password</span><input name="password" type="password" autoComplete="current-password" required className={inputCls} /></label>
                    {err && <ErrorMsg text={err} />}
                    <Btn type="submit" className="w-full !py-3.5" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</Btn>
                  </form>
                ) : (
                  <>
                  {otp && (
                    <form onSubmit={verify} className="pop-in space-y-4">
                      <div><h1 className="app-title text-[2.4rem]">Check your email</h1>
                        <p className="mt-1 text-sm text-mute">We sent a 6-digit code to <b className="text-ink">{otp.email}</b>. Enter it below to finish signing up.</p></div>
                      <label className="block"><span className={lab}>Verification code</span>
                        <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" autoFocus
                          placeholder="------" aria-label="6-digit code" className={cx(inputCls, 'text-center font-mono text-2xl tracking-[.5em]')} /></label>
                      {info && !err && <p className="text-xs text-mute">{info}</p>}
                      {err && <ErrorMsg text={err} />}
                      <Btn type="submit" className="w-full !py-3.5" disabled={busy || code.length !== 6}>{busy ? 'Checking...' : 'Verify and sign up'}</Btn>
                      <div className="flex items-center justify-between text-xs">
                        <button type="button" className="font-semibold text-brand hover:underline disabled:text-mute disabled:no-underline" disabled={busy || wait > 0} onClick={resend}>{wait > 0 ? `Send a new code in ${wait}s` : 'Send a new code'}</button>
                        <button type="button" className="font-semibold text-ink/60 hover:underline" onClick={() => { setOtp(null); setErr(''); setInfo('') }}>Change email</button>
                      </div>
                      <p className="text-center text-xs text-mute">The code expires in 10 minutes. Can't find it? Check your spam folder.</p>
                    </form>
                  )}
                  <form key="up" ref={formRef} onSubmit={signup} className={cx('pop-in space-y-3', otp && 'hidden')}>
                    <div><h1 className="app-title text-[2.4rem]">Create your account</h1><p className="mt-1 text-sm text-mute">The academy approves new accounts before first sign-in.</p></div>
                    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="I am a">
                      {([['student', 'Student / Parent'], ['staff', 'Coach / Staff']] as const).map(([v, l]) => (
                        <button type="button" key={v} role="radio" aria-checked={role === v} onClick={() => setRole(v)}
                          className={cx('rounded-xl border px-3 py-2.5 text-sm font-semibold transition', role === v ? 'border-brand bg-brand/10 text-brand' : 'border-line text-ink/60 hover:border-ink/25')}>{l}</button>
                      ))}
                    </div>
                    <label className="block"><span className={lab}>{role === 'student' ? "Student's full name" : 'Full name'}</span><input name="name" required className={inputCls} autoComplete="name" /></label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block"><span className={lab}>Email</span><input name="email" type="email" required className={inputCls} autoComplete="email" /></label>
                      <label className="block"><span className={lab}>Phone (WhatsApp)</span><input name="phone" type="tel" required className={inputCls} autoComplete="tel" placeholder="10 digit number" /></label>
                    </div>
                    {role === 'student' && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block"><span className={lab}>Date of birth</span><input name="dob" type="date" className={inputCls} /></label>
                        <label className="block"><span className={lab}>Parent / guardian name</span><input name="parent_name" className={inputCls} /></label>
                      </div>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block"><span className={lab}>Password</span><input name="password" type="password" minLength={8} required className={inputCls} autoComplete="new-password" /></label>
                      <label className="block"><span className={lab}>Repeat password</span><input name="again" type="password" minLength={8} required className={inputCls} autoComplete="new-password" /></label>
                    </div>
                    <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
                    {err && <ErrorMsg text={err} />}
                    <Btn type="submit" className="w-full !py-3.5" disabled={busy}>{busy ? 'Sending code...' : 'Sign up'}</Btn>
                    <p className="text-center text-xs text-mute">We will email you a 6-digit code to confirm your address.</p>
                  </form>
                  </>
                )}

                <div className={cx(otp && tab === 'signup' && 'hidden')}>
                <div className="my-5 flex items-center gap-3 text-xs text-mute"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
                {GOOGLE_ID ? <div ref={gbtn} className="flex min-h-11 w-full justify-center overflow-hidden" /> : (
                  <button type="button" onClick={googleFallback} className="flex w-full items-center justify-center gap-3 rounded-full border border-line bg-surface py-3 text-sm font-semibold text-ink/80 hover:border-ink/25">
                    <GoogleG /> {tab === 'signin' ? 'Sign in with Google' : 'Sign up with Google'}
                  </button>
                )}
                <p className="mt-4 text-center text-xs text-mute">{tab === 'signin' ? 'Google works for emails already registered. New here? ' : 'Already registered? '}
                  <button className="font-semibold text-brand hover:underline" onClick={() => { setTab(tab === 'signin' ? 'signup' : 'signin'); setErr('') }}>{tab === 'signin' ? 'Sign up' : 'Sign in'}</button></p>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
