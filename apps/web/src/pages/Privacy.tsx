import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import '../landing.css'
import { Scramble } from '../components/story'

const sections: [string, string][] = [
  ['What we collect', 'Details you or the academy enter: name, contact details, parent details, sport enrolment, attendance, fees and (optionally) health information given for safety. When you sign in with Google we receive only your name and email address, to match you to your academy account.'],
  ['How we use it', 'Only to run the academy: sign-in, attendance, fee bills, notifications to parents, and safety. We do not sell data or show ads.'],
  ['Who can see it', 'The academy owner, the coaches you are assigned to (limited to what the owner allows), and the student or parent for their own record. Health details are visible only to the owner and the student.'],
  ['Your choices', 'Ask the academy owner to correct or delete your record at any time.'],
  ['Terms', "Use the service only for the academy's purposes and keep your password private."],
]

export default function Privacy() {
  return (
    <div className="lx">
      <header className="lx-wrap flex h-16 items-center justify-between">
        <Link to="/" className="lx-logo"><img src="/logo-sm.webp" width="333" height="240" alt="" /><span className="font-display text-[15px] font-bold leading-tight">Global Sports<br /><span className="text-cream/55">Academy</span></span></Link>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-cream/65 hover:text-cream"><ArrowLeft size={16} /> Back to website</Link>
      </header>
      <main className="lx-wrap max-w-3xl py-16 sm:py-24">
        <p className="lx-kicker"><Scramble text="Legal" /></p>
        <h1 className="lx-h2 mt-5">Privacy policy and terms</h1>
        <p className="lx-lead mt-6 max-w-2xl">Global Sports Academy uses this website and app to manage students, coaches, attendance, fees and announcements.</p>
        <div className="mt-12 divide-y divide-cream/10 border-y border-cream/10">
          {sections.map(([h, t], i) => (
            <section key={h} className="grid gap-3 py-7 sm:grid-cols-[3rem_12rem_1fr] sm:gap-6">
              <span className="font-display text-sm font-bold text-gold">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="font-bold">{h}</h2>
              <p className="leading-relaxed text-cream/65">{t}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  )
}
