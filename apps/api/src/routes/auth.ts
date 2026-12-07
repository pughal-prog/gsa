import { Hono } from 'hono'
import { mailOwnerSignup } from './extra'
import { App, Ctx, all, one, run, verifyPassword, hashPassword, signToken, verifyGoogleToken, requireAuth, tempPassword, istNow, str, sign, sendMail } from '../lib'

export const auth = new Hono<App>()

auth.post('/login', async (c) => {
  const { username, password } = await c.req.json<{ username?: string; password?: string }>().catch(() => ({} as any))
  if (!username || !password) return c.json({ error: 'Username and password required' }, 400)
  const u = await one<any>(c.env.DB, 'SELECT * FROM users WHERE username = ? COLLATE NOCASE OR email = ? COLLATE NOCASE', username.trim(), username.trim())
  // Always run a hash to keep timing similar for unknown users
  const ok = u ? await verifyPassword(password, u.password_hash) : (await hashPassword(password), false)
  if (!u || !ok) return c.json({ error: 'Invalid username or password' }, 401)
  if (u.pending) return c.json({ error: 'Your registration is awaiting approval by the academy.', code: 'pending' }, 403)
  if (!u.active) return c.json({ error: 'This account has been disabled. Contact the academy.' }, 403)
  return c.json({ token: await signToken(c.env, u.id, u.role), user: publicUser(u) })
})

/**
 * Google sign-in. Existing accounts sign in directly. Unknown emails can sign up by sending `signup`
 * (role etc.); that creates a pending account which the owner must approve.
 */
auth.post('/google', async (c) => {
  const { idToken, signup } = await c.req.json<{ idToken?: string; signup?: any }>().catch(() => ({} as any))
  if (!idToken) return c.json({ error: 'idToken required' }, 400)
  let g
  try { g = await verifyGoogleToken(c.env, idToken) } catch { return c.json({ error: 'Google verification failed' }, 401) }
  const u = await one<any>(c.env.DB, 'SELECT * FROM users WHERE email = ? COLLATE NOCASE', g.email)
  if (u) {
    if (u.pending) return c.json({ error: 'Your registration is awaiting approval by the academy.', code: 'pending' }, 403)
    if (!u.active) return c.json({ error: 'This account has been disabled. Contact the academy.' }, 403)
    return c.json({ token: await signToken(c.env, u.id, u.role), user: publicUser(u) })
  }
  if (!signup) return c.json({ error: 'No academy account uses this Google email yet. Please sign up first.', code: 'not_registered' }, 404)
  const err = await createPending(c, { ...signup, email: g.email, name: signup.name || g.name || g.email })
  if (err) return c.json({ error: err }, 400)
  return c.json({ pending: true, message: 'Registration received. The academy will approve your account soon.' }, 201)
})

/**
 * Public sign-up (student/parent or coach) with email verification:
 *   1. POST /auth/signup/start   validates the form and emails a 6-digit code
 *   2. POST /auth/signup/verify  checks the code, then creates the pending account (owner approval follows)
 * Google sign-up skips the code because Google has already verified the email.
 */
const OTP_TTL = 10 * 60 // seconds a code stays valid
const OTP_RESEND_GAP = 60 // seconds before another code can be sent
const OTP_MAX_SENDS = 5 // codes per email per hour
const OTP_MAX_TRIES = 5 // wrong guesses before a new code is needed
const now = () => Math.floor(Date.now() / 1000)
const otpHash = (c: Ctx, email: string, code: string) => sign(c.env, `signup-otp:${email}:${code}`)
const newCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0')
const esc = (t: string) => t.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]!))

function otpEmail(name: string, code: string) {
  return `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111">
    <p style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#2d5bff;font-weight:700;margin:0 0 8px">Global Sports Academy</p>
    <h2 style="margin:0 0 12px">Verify your email</h2>
    <p style="margin:0 0 20px;color:#444">Hi ${esc(name)}, use this code to finish creating your academy account:</p>
    <p style="font-size:34px;font-weight:800;letter-spacing:10px;margin:0 0 20px;background:#f4f6fb;border-radius:12px;padding:16px;text-align:center">${code}</p>
    <p style="margin:0 0 6px;color:#444">The code expires in 10 minutes. Do not share it with anyone.</p>
    <p style="margin:0;color:#888;font-size:13px">If you did not sign up at globalsportsacademy.in, you can ignore this email.</p>
  </div>`
}

auth.post('/signup/start', async (c) => {
  const b = await c.req.json<any>().catch(() => ({}))
  if (b.website) return c.json({ otp: true, email: str(b.email) ?? '' }, 200) // honeypot: bots fill hidden fields
  if (!b.password || String(b.password).length < 8) return c.json({ error: 'Password must be at least 8 characters' }, 400)
  const v = await validateSignup(c, b)
  if (typeof v === 'string') return c.json({ error: v }, 400)
  const t = now()
  await run(c.env.DB, 'DELETE FROM signup_otps WHERE first_sent < ?', t - 86400) // tidy old rows
  const prev = await one<any>(c.env.DB, 'SELECT * FROM signup_otps WHERE email = ?', v.email)
  const sameHour = prev && prev.first_sent > t - 3600
  if (prev && prev.last_sent > t - OTP_RESEND_GAP) return c.json({ error: `Please wait ${OTP_RESEND_GAP - (t - prev.last_sent)} seconds before asking for a new code.` }, 429)
  if (sameHour && prev.sends >= OTP_MAX_SENDS) return c.json({ error: 'Too many codes sent to this email. Please try again in an hour or call the academy.' }, 429)
  const recent = await one<{ n: number }>(c.env.DB, 'SELECT COUNT(*) AS n FROM signup_otps WHERE last_sent > ?', t - 3600)
  if (!prev && recent && recent.n >= 100) return c.json({ error: 'Too many sign-ups right now. Please try again later or call the academy.' }, 429)
  const code = newCode()
  const payload = JSON.stringify({ ...v, password_hash: await hashPassword(String(b.password)) })
  await run(c.env.DB,
    `INSERT INTO signup_otps (email, code_hash, payload, expires_at, attempts, sends, first_sent, last_sent) VALUES (?,?,?,?,0,1,?,?)
     ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, payload = excluded.payload, expires_at = excluded.expires_at, attempts = 0,
       sends = CASE WHEN signup_otps.first_sent > ? THEN signup_otps.sends + 1 ELSE 1 END,
       first_sent = CASE WHEN signup_otps.first_sent > ? THEN signup_otps.first_sent ELSE excluded.first_sent END,
       last_sent = excluded.last_sent`,
    v.email, await otpHash(c, v.email, code), payload, t + OTP_TTL, t, t, t - 3600, t - 3600)
  const sent = await sendMail(c.env, v.email, `${code} is your Global Sports Academy code`, otpEmail(v.name, code)).catch(() => false)
  if (!sent) {
    await run(c.env.DB, 'DELETE FROM signup_otps WHERE email = ?', v.email)
    return c.json({ error: 'We could not send the code to this email right now. Please check the address, try again in a minute, or call the academy.' }, 503)
  }
  return c.json({ otp: true, email: v.email, expiresIn: OTP_TTL, resendIn: OTP_RESEND_GAP, message: `We sent a 6-digit code to ${v.email}.` })
})

auth.post('/signup/verify', async (c) => {
  const b = await c.req.json<{ email?: string; code?: string }>().catch(() => ({} as any))
  const email = str(b.email)?.toLowerCase()
  const code = String(b.code ?? '').replace(/\D/g, '')
  if (!email || code.length !== 6) return c.json({ error: 'Enter the 6-digit code from your email' }, 400)
  const row = await one<any>(c.env.DB, 'SELECT * FROM signup_otps WHERE email = ?', email)
  if (!row || row.expires_at < now()) return c.json({ error: 'This code has expired. Tap "Send a new code".', code: 'expired' }, 400)
  if (row.attempts >= OTP_MAX_TRIES) return c.json({ error: 'Too many wrong tries. Tap "Send a new code".', code: 'expired' }, 400)
  if ((await otpHash(c, email, code)) !== row.code_hash) {
    await run(c.env.DB, 'UPDATE signup_otps SET attempts = attempts + 1 WHERE email = ?', email)
    const left = OTP_MAX_TRIES - row.attempts - 1
    return c.json({ error: left > 0 ? `Wrong code. ${left} ${left === 1 ? 'try' : 'tries'} left.` : 'Wrong code. Tap "Send a new code".' }, 400)
  }
  await run(c.env.DB, 'DELETE FROM signup_otps WHERE email = ?', email)
  const err = await createPending(c, { ...JSON.parse(row.payload), email_verified: true })
  if (err) return c.json({ error: err }, 400)
  return c.json({ pending: true, message: 'Email verified and registration received. The academy will approve your account soon.' }, 201)
})

/** Old one-step sign-up, used by app versions before email codes. Sign-up now needs a verified email. */
auth.post('/signup', (c) => c.json({
  error: 'Sign-up now needs an email code. Please update the app from globalsportsacademy.in or sign up on the website.', code: 'update_required',
}, 400))

type SignupInput = { role: 'student' | 'staff'; name: string; email: string; phone: string; dob: string | null; parent_name: string | null; note: string | null }

/** Checks the sign-up form. Returns the cleaned details, or an error message. */
async function validateSignup(c: Ctx, b: any): Promise<SignupInput | string> {
  const role = b.role === 'staff' ? 'staff' : b.role === 'student' ? 'student' : null
  if (!role) return 'Choose whether you are a student/parent or a coach'
  const name = str(b.name)
  const email = str(b.email)?.toLowerCase() ?? null
  const phone = str(b.phone)?.replace(/[^\d+]/g, '') ?? null
  if (!name || name.length < 2) return 'Enter your full name'
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return 'Enter a valid email'
  if (!phone || phone.replace(/\D/g, '').length < 10) return 'Enter a valid phone number'
  const dup = await one(c.env.DB, 'SELECT 1 AS x FROM users WHERE email = ? COLLATE NOCASE OR username = ? COLLATE NOCASE', email, email)
  if (dup) return 'An account with this email already exists. Try signing in.'
  const open = await one<{ n: number }>(c.env.DB, 'SELECT COUNT(*) AS n FROM users WHERE pending = 1')
  if (open && open.n >= 200) return 'Too many pending registrations right now. Please contact the academy.'
  return { role, name: name.slice(0, 80), email, phone: phone.slice(0, 20), dob: str(b.dob), parent_name: str(b.parent_name), note: str(b.note) }
}

/** Creates a pending account (owner approval needed). Only called once the email is verified (code or Google). */
async function createPending(c: Ctx, b: any): Promise<string | null> {
  const v = await validateSignup(c, b)
  if (typeof v === 'string') return v
  const { role, name, email, phone } = v
  const hash = b.password_hash ? String(b.password_hash) : await hashPassword(b.password ? String(b.password) : tempPassword())
  const u = await run(c.env.DB,
    'INSERT INTO users (username, email, password_hash, role, name, pending, must_change_password, signup_note) VALUES (?,?,?,?,?,1,0,?)',
    email, email, hash, role, name, v.note)
  const uid = u.meta.last_row_id
  if (role === 'student') {
    const n = await one<{ n: number }>(c.env.DB, "SELECT COALESCE(MAX(CAST(substr(username, 7) AS INTEGER)), 0) + 1 AS n FROM users WHERE username LIKE 'GSA-S-%'")
    const maxAdm = await one<{ n: number }>(c.env.DB, "SELECT COALESCE(MAX(CAST(substr(admission_no, 7) AS INTEGER)), 0) + 1 AS n FROM students")
    const code = `GSA-S-${String(Math.max(n!.n, maxAdm!.n)).padStart(4, '0')}`
    await run(c.env.DB,
      "INSERT INTO students (user_id, admission_no, name, dob, parent_name, parent_phone, parent_email, joined_on, status) VALUES (?,?,?,?,?,?,?,?, 'pending')",
      uid, code, name, v.dob, v.parent_name, phone, email, istNow().date)
  } else {
    await run(c.env.DB, 'INSERT INTO staff (user_id, name, phone, joined_on) VALUES (?,?,?,?)', uid, name, phone, istNow().date)
  }
  try { c.executionCtx.waitUntil(mailOwnerSignup(c.env, new URL(c.req.url).origin, uid as number)) } catch { /* mail is best effort */ }
  return null
}

auth.get('/me', requireAuth, async (c) => {
  const a = c.get('auth')
  const u = await one<any>(c.env.DB, 'SELECT must_change_password FROM users WHERE id = ?', a.uid)
  return c.json({ user: { ...a, mustChange: !!u?.must_change_password } })
})

auth.post('/change-password', requireAuth, async (c) => {
  const { current, next } = await c.req.json<{ current?: string; next?: string }>().catch(() => ({} as any))
  if (!current || !next || next.length < 8) return c.json({ error: 'New password must be at least 8 characters' }, 400)
  const a = c.get('auth')
  const u = await one<any>(c.env.DB, 'SELECT password_hash FROM users WHERE id = ?', a.uid)
  if (!u || !(await verifyPassword(current, u.password_hash))) return c.json({ error: 'Current password is wrong' }, 400)
  await run(c.env.DB, 'UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?', await hashPassword(next), a.uid)
  return c.json({ ok: true })
})

const publicUser = (u: any) => ({
  id: u.id, username: u.username, name: u.name, role: u.role, email: u.email, mustChangePassword: !!u.must_change_password,
})
