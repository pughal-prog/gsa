import { useEffect, useState, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, MapPin, Phone, MessageCircle, X, ArrowUpRight, Swords, Dices, Crown, Dumbbell, CircleDot, Target,
  Bell, ShieldCheck, Receipt, IdCard, Trophy, Star, ChevronDown, Smartphone, CheckCircle2, CalendarCheck, Menu, Plus, Download, UserPlus, BadgeCheck, LineChart,
} from 'lucide-react'
import ChatWidget from '../components/ChatWidget'
import { useScrolled, useScrollSpy } from '../components/fx'
import { StoryHero, Statement, SportsRail, StackCards, Pathway, PhoneChapter, DrawnPhone, ScrollWords, Reveal, CountIn, PageProgress, Words, Scramble, reducedMotion, type RailItem } from '../components/story'
import { Intro, Cursor, Magnet, Grain, AdmissionsBar, MobileDock, useSmoothScroll, useScrollSkew, smoothTo } from '../components/experience'
import { appScreens } from '../components/appScreens'
import { ParallaxGallery, Lightbox, type GalleryItem } from '../components/gallery'
import { SAMPLES, CREDITS, photo, firstSample } from '../images'
import { API, useApi, useAuth } from '../lib'
import { SITE, fullAddress, mapsUrl } from '../site'
import '../landing.css'

const sports = [
  { name: 'Fencing', icon: Swords, text: 'Epee, foil and sabre with certified coaching, from the first lunge to national circuits.', tag: 'Olympic discipline' },
  { name: 'Table Tennis', icon: CircleDot, text: 'Structured levels, match play, footwork, spin and tournament preparation.', tag: 'Fast reflexes' },
  { name: 'Carrom', icon: Dices, text: 'Precision, striking control and tournament routines for every age group.', tag: 'Focus and finesse' },
  { name: 'Chess', icon: Crown, text: 'Rated-play coaching, tactics, openings and endgames with result tracking.', tag: 'Strategic mind' },
  { name: 'Archery', icon: Target, text: 'Stance, release and scoring with safe range routines, for beginners and competitors.', tag: 'Calm precision' },
  { name: 'Physical Fitness', icon: Dumbbell, text: 'Strength, mobility and conditioning built around each sport.', tag: 'Strong foundation' },
]
const numWord = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']
const ages = [
  { name: 'Sub Junior', text: 'The youngest players. Fun drills, basics and a love for the game.', c: 'bg-sky', focus: ['Basics', 'Coordination', 'Play'], img: 7 },
  { name: 'Cadet', text: 'Technique, discipline and first competitive matches.', c: 'bg-leaf', focus: ['Technique', 'Discipline', 'First matches'], img: 4 },
  { name: 'Junior', text: 'Serious training, rated play and district level events.', c: 'bg-gold', focus: ['Rated play', 'Match craft', 'District events'], img: 2 },
  { name: 'Senior', text: 'Advanced coaching for zonal, state and national circuits.', c: 'bg-flame', focus: ['Advanced coaching', 'Zonal and state', 'National circuits'], img: 0 },
]
const pathway = ['Beginner', 'District', 'Zonal', 'State', 'National']
const features = [
  { icon: IdCard, t: 'Athlete passport', d: 'Sports, levels, matches, medals, academics and coach remarks for every student in one record.' },
  { icon: Bell, t: 'Instant check-in alerts', d: 'Parents hear the moment a child checks in. Late arrivals and absences are flagged too.' },
  { icon: Receipt, t: 'Clear fees', d: 'Fee plans per sport, bills with due dates and quick confirmation, no paper chasing.' },
  { icon: ShieldCheck, t: 'Private by design', d: 'Owner, coach and student each see only what they should, medical details included.' },
  { icon: Trophy, t: 'Achievements by level', d: 'District, zonal and state results tracked by age category, ready to show.' },
  { icon: CalendarCheck, t: 'Attendance records', d: 'Daily attendance with history, exports to PDF and Excel for the academy.' },
]
const faqs = [
  ['What age can my child start?', 'Children can begin from the Sub Junior group. Coaches place each student in the right age category and level after a short assessment.'],
  ['Can we try a class before joining?', 'Yes. Send a trial request with the form on this page or call us, and we will confirm a suitable batch.'],
  ['How do I follow my child’s progress?', 'After the owner approves your sign-up, you can see attendance, fees, achievements and announcements in the website or the Android app.'],
  ['How are fees collected?', 'The academy sets a fee plan for each sport. Your bills and due dates appear in the app, and you are notified before they fall due.'],
  ['Is my child’s information safe?', 'Yes. Only the owner, the assigned coach and you can see your child’s record, and health details are limited to the owner and student.'],
]
const nav: [string, string][] = [['Sports', 'sports'], ['Programmes', 'programmes'], ['Pathway', 'pathway'], ['App', 'app'], ['Gallery', 'gallery'], ['Contact', 'contact']]
const APK_URL = 'https://github.com/pughal-prog/gsa/releases/latest/download/GlobalSportsAcademy.apk'
const src = (k: string) => `${API}/public/gallery/file/${encodeURIComponent(k)}`

function TrialForm({ compact, sportList }: { compact?: boolean; sportList: { id: number; name: string }[] }) {
  const [f, setF] = useState({ name: '', phone: '', sport_id: '', child_age: '', message: '', website: '' })
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [err, setErr] = useState('')
  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }))
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(''); setState('busy')
    try {
      const r = await fetch(`${API}/public/enquiry`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, sport_id: f.sport_id ? Number(f.sport_id) : null }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.error || 'Could not send. Please call us.')
      setState('done')
    } catch (x: any) { setErr(x.message); setState('idle') }
  }
  if (state === 'done') return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <CheckCircle2 size={48} className="text-leaf" />
      <div className="font-display text-2xl font-extrabold">Thank you</div>
      <p className="text-sm text-mute">We have your request and will call you shortly to confirm a trial batch.</p>
    </div>
  )
  const inp = 'w-full rounded-xl border border-line bg-page px-4 py-3.5 text-sm text-ink outline-none transition placeholder:text-mute focus:border-brand focus:bg-white'
  return (
    <form onSubmit={submit} className="space-y-3">
      <input className="hidden" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set('website', e.target.value)} aria-hidden />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="sr-only">Your name</span><input required className={inp} placeholder="Your name" value={f.name} onChange={(e) => set('name', e.target.value)} /></label>
        <label className="block"><span className="sr-only">Phone number</span><input required inputMode="tel" className={inp} placeholder="Phone number" value={f.phone} onChange={(e) => set('phone', e.target.value)} /></label>
        <label className="block"><span className="sr-only">Sport</span>
          <select className={inp} value={f.sport_id} onChange={(e) => set('sport_id', e.target.value)}><option value="">Choose a sport</option>{sportList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label className="block"><span className="sr-only">Child age</span><input className={inp} placeholder="Child’s age" value={f.child_age} onChange={(e) => set('child_age', e.target.value)} /></label>
      </div>
      {!compact && <textarea className={inp} rows={3} placeholder="Anything we should know? (optional)" value={f.message} onChange={(e) => set('message', e.target.value)} />}
      {err && <p key={err} className="shake text-sm font-medium text-danger" role="alert">{err}</p>}
      <button disabled={state === 'busy'} className="lx-btn lx-btn-primary w-full !py-4 disabled:opacity-60">
        {state === 'busy' ? 'Sending...' : 'Request a trial class'} <ArrowRight size={18} />
      </button>
    </form>
  )
}

function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return <button type="button" aria-label="Back to top" onClick={() => smoothTo(0)} className={`btt ${show ? 'on' : ''}`}><ChevronDown size={20} className="rotate-180" /></button>
}

export default function Landing() {
  const { me } = useAuth()
  const scrolled = useScrolled(40)
  const [firstVisit] = useState(() => { try { return !reducedMotion() && !sessionStorage.getItem('gsa-intro') } catch { return false } })
  useSmoothScroll()
  useScrollSkew()
  const spy = useScrollSpy(nav.map(([, h]) => h))
  const gallery = useApi<any>('/public/gallery')
  const reviewsQ = useApi<any>('/public/reviews')
  const sportsQ = useApi<any>('/public/sports')
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState<number | null>(null)
  const [faq, setFaq] = useState<number | null>(0)
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const root = document.documentElement, l = (window as any).__lenis
    root.classList.toggle('lx-menu-open', menu)
    if (menu) l?.stop(); else l?.start()
    return () => root.classList.remove('lx-menu-open')
  }, [menu])
  const photos: any[] = gallery.data?.photos ?? []
  const reviews: any[] = reviewsQ.data?.reviews ?? []
  const sportList: { id: number; name: string }[] = sportsQ.data?.sports ?? []
  const shown = filter === 'All' ? photos : photos.filter((p) => p.sport === filter)
  // the academy's own photos when uploaded, otherwise licensed samples
  const galleryItems: GalleryItem[] = photos.length
    ? shown.map((p) => ({ id: p.id, thumb: src(p.key), full: src(p.key), alt: p.caption || `${p.sport ?? 'Academy'} photo`, label: p.caption || p.sport || 'Academy' }))
    : (filter === 'All' ? SAMPLES : SAMPLES.filter((x) => x.sport === filter)).map((p) => ({ id: p.id, thumb: photo(p.id, 900), full: photo(p.id, 1800, 80), alt: p.alt, label: p.sport, pos: p.pos }))

  // the academy's own photo for each sport when uploaded, otherwise a licensed sample
  const rail: RailItem[] = sports.map((s) => {
    const mine = photos.find((p) => p.sport === s.name)
    const fb = firstSample(s.name)
    return { name: s.name, tag: s.tag, text: s.text, img: mine ? src(mine.key) : photo(fb.id, 1600), alt: mine?.caption || fb.alt, pos: mine ? undefined : fb.pos }
  })


  return (
    <div className="lx">
      <Intro />
      <Grain />
      <Cursor />
      <BackToTop />

      {/* header: product-page style bar with chapter links */}
      <header className={`lx-head ${scrolled ? 'is-scrolled' : ''} ${menu ? 'is-open' : ''}`}>
        <div className="lx-wrap lx-head-in">
          <Link to="/" className="lx-logo" aria-label="Global Sports Academy home">
            <img src="/logo.png" alt="" />
            <span className="font-display text-[15px] font-bold leading-tight">Global Sports<br /><span className="text-cream/55">Academy</span></span>
          </Link>
          <nav className="lx-nav hidden items-center gap-7 lg:flex" aria-label="Chapters">
            {nav.map(([t, h]) => <a key={h} href={`#${h}`} className={spy === h ? 'on' : ''}>{t}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            {me ? <Link to="/app" className="lx-btn lx-btn-light !px-4 !py-2.5 text-sm">Open dashboard</Link> : (
              <>
                <Link to="/login" className="hidden px-3 text-sm font-semibold text-cream/70 transition hover:text-cream sm:inline">Sign in</Link>
                <span className="hidden md:block"><a href="#trial" className="lx-btn lx-btn-primary !px-4 !py-2.5 text-sm">Book a trial</a></span>
              </>
            )}
            <button className="grid h-10 w-10 place-items-center rounded-full border border-cream/15 lg:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((x) => !x)}>{menu ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
        </div>
        <PageProgress />
      </header>

      {/* phone menu: full screen, big numbered links */}
      <div className={`lx-menu lg:hidden ${menu ? 'on' : ''}`} aria-hidden={!menu}>
        <nav className="lx-wrap" aria-label="Mobile">
          {nav.map(([t, h], k) => (
            <a key={h} href={`#${h}`} tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)} style={{ transitionDelay: menu ? `${120 + k * 50}ms` : '0ms' }}>
              <span className="n">{String(k + 1).padStart(2, '0')}</span><span className="t">{t}</span><ArrowUpRight size={22} />
            </a>
          ))}
        </nav>
        <div className="lx-wrap lx-menu-foot" style={{ transitionDelay: menu ? '480ms' : '0ms' }}>
          <a href={`tel:+${SITE.phoneIntl}`} tabIndex={menu ? 0 : -1} className="lx-btn lx-btn-primary flex-1"><Phone size={17} /> Call</a>
          <a href={`https://wa.me/${SITE.phoneIntl}`} tabIndex={menu ? 0 : -1} target="_blank" rel="noreferrer" className="lx-btn lx-btn-ghost flex-1"><MessageCircle size={17} /> WhatsApp</a>
          {!me && <Link to="/login" tabIndex={menu ? 0 : -1} className="w-full pt-3 text-center text-sm font-semibold text-cream/60">Sign in to the academy app</Link>}
        </div>
      </div>

      {/* 1. hero */}
      <StoryHero
        img={photo(SAMPLES[0].id, 2000, 75)}
        alt={SAMPLES[0].alt}
        copy={<>
          <p className="lx-kicker justify-center"><Scramble text="Admissions open, Namakkal" /></p>
          <h1 className="lx-display mt-5" aria-label="Train. Compete. Win."><Words lines={['Train. Compete. Win.']} hot={['Win.']} delay={firstVisit ? 1500 : 120} /></h1>
          <p className="lx-lead mx-auto mt-5 max-w-xl">An indoor sports academy with six sports, certified coaching for every age category, and an app that keeps parents in the loop.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Magnet><a href="#trial" className="lx-btn lx-btn-primary">Book a trial class <ArrowRight size={18} /></a></Magnet>
            <Magnet><a href={`tel:+${SITE.phoneIntl}`} className="lx-btn lx-btn-ghost"><Phone size={17} /><span className="hidden sm:inline">{SITE.phone}</span><span className="sm:hidden">Call</span></a></Magnet>
          </div>
        </>}
        after={<div className="lx-wrap flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="lx-kicker"><Scramble text="Global Sports Academy" /></p>
            <h2 className="lx-display mt-4 text-[clamp(3.4rem,9vw,8.5rem)]">{numWord[sports.length]} sports.<br /><span className="text-brand">One roof.</span></h2>
          </div>
          <div className="max-w-sm">
            <p className="text-lg text-cream/80">Fencing, table tennis, carrom, chess, archery and physical fitness, coached for every age.</p>
            <a href="#sports" className="lx-btn lx-btn-light mt-6">Explore the sports <ArrowRight size={18} /></a>
          </div>
        </div>}
      />

      {/* 2. statement */}
      <Statement kicker="Why Global Sports Academy" text="Six sports. Four age categories. One pathway from a first lesson to the national stage, with parents kept close at every step." />

      {/* 3. sports, horizontal rail */}
      <SportsRail id="sports" items={rail} intro={<>
        <p className="lx-kicker"><Scramble text="What we teach" /></p>
        <h2 className="lx-h2 mt-5"><Words lines={[`${numWord[sports.length]} disciplines.`, 'One standard.']} accent={1} /></h2>
        <p className="lx-lead mt-5">Every sport is coached by specialists and tracked in the same system, so progress is visible to the family.</p>
        <a href={`https://wa.me/${SITE.phoneIntl}`} target="_blank" rel="noreferrer" className="lx-link mt-7"><MessageCircle size={17} /> Not sure which sport? Ask a coach</a>
      </>} />

      {/* 4. at a glance */}
      <section className="lx-wrap py-28 sm:py-36">
        <Reveal className="max-w-3xl">
          <p className="lx-kicker"><Scramble text="At a glance" /></p>
          <h2 className="lx-h2 mt-5"><Words lines={['Built for every age', 'and every level']} accent={1} /></h2>
        </Reveal>
        <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-6">
          <Reveal className="col-span-2 md:col-span-4">
            <div className="lx-tile flex h-full flex-col justify-between md:min-h-[22rem]">
              <div className="flex flex-wrap gap-2">{sports.map((s) => <span key={s.name} className="lx-chip"><s.icon size={14} />{s.name}</span>)}</div>
              <div className="mt-10 flex flex-wrap items-end gap-x-8 gap-y-3">
                <div className="lx-num text-cobalt"><CountIn to={sports.length} /></div>
                <p className="max-w-xs pb-3 text-xl text-cream/75">sports taught under one roof, each with its own specialist coaching</p>
              </div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delay={80}>
            <div className="lx-photo lx-clip h-full min-h-[13rem] md:min-h-[22rem]">
              <img src={photo(SAMPLES[1].id, 900)} alt={SAMPLES[1].alt} loading="lazy" decoding="async" className="absolute inset-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent" />
              <span className="lx-chip absolute bottom-4 left-4">Table Tennis</span>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delay={0}>
            <div className="lx-tile h-full">
              <div className="lx-num"><CountIn to={4} /></div>
              <p className="mt-4 text-lg text-cream/75">age categories</p>
              <div className="mt-5 flex flex-wrap gap-1.5">{ages.map((a) => <span key={a.name} className="lx-chip">{a.name}</span>)}</div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delay={80}>
            <div className="lx-tile h-full">
              <div className="lx-num"><CountIn to={3} /></div>
              <p className="mt-4 text-lg text-cream/75">competition levels tracked</p>
              <div className="mt-5 flex flex-wrap gap-1.5">{['District', 'Zonal', 'State'].map((l) => <span key={l} className="lx-chip">{l}</span>)}</div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delay={160}>
            <div className="lx-tile lx-dark flex h-full flex-col justify-between" style={{ background: 'linear-gradient(135deg, #2d5bff, #1233c4)', borderColor: 'transparent' }}>
              <Smartphone size={30} />
              <div>
                <div className="font-display text-2xl font-extrabold md:text-4xl">Web + Android</div>
                <p className="mt-2 text-cream/80">One app for parents, students and coaches.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. programmes, stacking cards */}
      <section id="programmes" className="lx-wrap pb-28 sm:pb-36">
        <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="lx-kicker"><Scramble text="Programmes" /></p>
            <h2 className="lx-h2 mt-5"><Words lines={['A path for', 'every age']} accent={1} /></h2>
          </div>
          <p className="lx-lead max-w-sm">Students train with players their own age and move up as they grow.</p>
        </Reveal>
        <StackCards cards={ages.map((a, i) => (
          <div key={a.name} className="grid h-full md:grid-cols-[1fr_1.1fr]">
            <div className="flex flex-col justify-between p-7 sm:p-10">
              <div className="flex items-center gap-3"><span className={`h-2.5 w-2.5 rounded-full ${a.c}`} /><span className="text-sm font-semibold text-cream/60">Age category {String(i + 1).padStart(2, '0')}</span></div>
              <div className="mt-6">
                <h3 className="lx-display text-[clamp(3rem,7vw,6rem)]">{a.name}</h3>
                <p className="mt-4 max-w-sm text-lg text-cream/70">{a.text}</p>
                <div className="mt-6 flex flex-wrap gap-2">{a.focus.map((x) => <span key={x} className="lx-chip">{x}</span>)}</div>
              </div>
            </div>
            <div className="relative min-h-[14rem] overflow-hidden">
              <img src={photo(SAMPLES[a.img].id, 1200)} alt={SAMPLES[a.img].alt} loading="lazy" decoding="async" style={{ objectPosition: SAMPLES[a.img].pos }} className="absolute inset-0 h-full w-full object-cover" />
              <div className={`absolute inset-x-0 bottom-0 h-1.5 ${a.c}`} />
            </div>
          </div>
        ))} />
      </section>

      {/* 6. competition pathway */}
      <Pathway id="pathway" kicker="The competition pathway" title="From first lesson to national stage" steps={pathway} note="Every match and medal is recorded with its level and age category in the student’s passport." />

      {/* 6b. the app phone draws itself, fills in and is measured */}
      <DrawnPhone id="pocket" kicker="The academy app" title="The academy in your pocket"
        screens={[appScreens[0], appScreens[1]]}
        measure="One app for all six sports"
        callouts={[{ text: 'Athlete passport', side: 'right', at: 20 }, { text: 'Check-in alerts', side: 'right', at: 42 }, { text: 'Fees and due dates', side: 'right', at: 62 }, { text: 'Medals by level', side: 'right', at: 82 }]}
        outro={<div>
          <h3 className="lx-display text-[clamp(2.8rem,5.4vw,5rem)]">Every check-in.<br />Every fee.<br /><span className="text-brand">Every medal.</span></h3>
          <p className="lx-lead mt-5">Attendance, fees, achievements and announcements reach parents on the website and the Android app.</p>
          <a href="#app" className="lx-btn lx-btn-primary mt-7">See what is inside <ArrowRight size={18} /></a>
        </div>}
      />

      {/* 7. the app, pinned phone */}
      <PhoneChapter id="app" kicker="Inside the app" title="Everything a parent needs to know" features={features} screens={appScreens} />

      {/* 8. join in three steps */}
      <section className="lx-wrap py-28 sm:py-36">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div><p className="lx-kicker"><Scramble text="Get started" /></p><h2 className="lx-h2 mt-5"><Words lines={['Join in', 'three steps']} accent={1} /></h2></div>
          <p className="lx-lead max-w-sm">Use the website or the Android app. Parents, students and coaches all sign in to the same platform.</p>
        </Reveal>
        <div className="mt-12 grid gap-3 sm:gap-4 md:grid-cols-3">
          {[[UserPlus, 'Sign up', 'Use your phone number or Google account.'], [BadgeCheck, 'Get approved', 'The academy owner approves your request.'], [LineChart, 'Follow everything', 'Attendance, fees, achievements and announcements in one place.']].map(([I, t, d]: any, k) => (
            <Reveal key={t} delay={k * 90}>
              <div className="lx-tile lx-step h-full">
                <div className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-cream/10"><I size={22} /></span><span className="lx-num text-cream/10" style={{ fontSize: '4.5rem' }}>{k + 1}</span></div>
                <h3 className="mt-8 text-2xl font-extrabold">{t}</h3>
                <p className="mt-2 text-cream/65">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 flex flex-wrap items-center gap-3">
          <Link to="/signup" className="lx-btn lx-btn-light">Sign up now <ArrowRight size={18} /></Link>
          <a href={APK_URL} download className="lx-btn lx-btn-ghost"><Download size={17} /> Android app (APK)</a>
          <p className="w-full pt-2 text-xs text-cream/45">After downloading, open the file and allow "Install from this source" if Android asks. Works on Android 6 and above.</p>
        </Reveal>
      </section>

      <ScrollWords words={sports.map((s) => s.name)} />

      {/* 9. gallery: drifting columns and a full-screen viewer */}
      <section id="gallery" className="lx-gallery py-28 sm:py-36">
        <div className="lx-wrap">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="lx-kicker"><Scramble text="Gallery" /></p>
              <h2 className="lx-h2 mt-5"><Words lines={['Life at', 'the academy']} accent={1} /></h2>
            </div>
            <div className="flex max-w-xl flex-col items-start gap-4 sm:items-end">
              <p className="text-sm text-cream/55"><b className="text-cream">{galleryItems.length}</b> {galleryItems.length === 1 ? 'photo' : 'photos'}{filter !== 'All' ? ` in ${filter}` : ''}. Tap any photo to open it.</p>
              <div className="lx-chips flex flex-wrap gap-2" role="tablist" aria-label="Gallery sport">
                {['All', ...sports.map((x) => x.name)].map((t) => <button key={t} role="tab" aria-selected={filter === t} onClick={() => setFilter(t)} className={`lx-filter ${filter === t ? 'on' : ''}`}>{t}</button>)}
              </div>
            </div>
          </Reveal>
        </div>
        {galleryItems.length ? (
          <div key={filter} className="lx-wrap lx-g-wrap mt-14"><ParallaxGallery items={galleryItems} onOpen={setOpen} /></div>
        ) : (
          <p className="lx-wrap mt-10 text-sm text-cream/55">No photos for {filter} yet.</p>
        )}
        {!photos.length && <p className="lx-wrap mt-8 text-xs text-cream/45">Sample photos for design preview. The academy&rsquo;s own photos replace these once uploaded in the owner dashboard.</p>}
      </section>

      {/* 10. reviews */}
      {reviews.length > 0 && (
        <section id="reviews" className="lx-wrap pb-28 sm:pb-36">
          <Reveal><p className="lx-kicker"><Scramble text="Parent voices" /></p><h2 className="lx-h2 mt-5"><Words lines={['What families say']} /></h2></Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) * 80}>
                <figure className="lx-tile h-full">
                  <div className="flex gap-0.5 text-gold" aria-label={`${r.rating} out of 5`}>{Array.from({ length: r.rating }).map((_, n) => <Star key={n} size={16} fill="currentColor" />)}</div>
                  <blockquote className="mt-4 text-lg leading-relaxed text-cream/85">{r.body}</blockquote>
                  <figcaption className="mt-5 text-sm"><b>{r.name}</b>{r.relation && <span className="text-cream/50"> · {r.relation}</span>}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* 11. FAQ */}
      <section id="faq" className="lx-wrap grid gap-12 pb-28 sm:pb-36 lg:grid-cols-[.8fr_1.2fr]">
        <Reveal><p className="lx-kicker"><Scramble text="Questions" /></p><h2 className="lx-h2 mt-5"><Words lines={['Parents', 'often ask']} accent={1} /></h2><p className="lx-lead mt-5 max-w-sm">Anything else? Call {SITE.phone} or message us on WhatsApp.</p></Reveal>
        <div className="lx-faq divide-y divide-cream/10 border-y border-cream/10">
          {faqs.map(([q, a], i) => (
            <div key={q}>
              <button className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-bold sm:text-xl" aria-expanded={faq === i} onClick={() => setFaq(faq === i ? null : i)}>
                {q}<span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cream/20"><Plus size={18} /></span>
              </button>
              <div className={`faq-body ${faq === i ? 'open' : ''}`}><div><p className="max-w-2xl pb-6 leading-relaxed text-cream/65">{a}</p></div></div>
            </div>
          ))}
        </div>
      </section>

      {/* 12. contact and trial booking */}
      <section id="contact" className="lx-wrap pb-24">
        <div className="lx-contact grid gap-10 p-6 sm:p-12 lg:grid-cols-[1fr_1fr] lg:p-16">
          <div className="relative">
            <p className="lx-kicker !text-ink"><Scramble text="Contact" /></p>
            <h2 className="lx-display mt-5 text-[clamp(3.4rem,8vw,7rem)]"><Words lines={['Start your', 'journey.']} /></h2>
            <p className="mt-5 max-w-md text-lg text-ink/75">Visit the academy, call, or send a message. We reply quickly.</p>
            <div className="mt-9 grid gap-3">
              <a href={`tel:+${SITE.phoneIntl}`} className="lx-contact-row"><span className="grid h-11 w-11 place-items-center rounded-xl bg-ink text-cream"><Phone size={20} /></span><div className="flex-1"><div className="text-xs font-semibold text-ink/60">Call us</div><div className="text-lg font-bold">{SITE.phone}</div></div><ArrowUpRight size={18} /></a>
              <a href={`https://wa.me/${SITE.phoneIntl}`} target="_blank" rel="noreferrer" className="lx-contact-row"><span className="grid h-11 w-11 place-items-center rounded-xl bg-leaf text-cream"><MessageCircle size={20} /></span><div className="flex-1"><div className="text-xs font-semibold text-ink/60">WhatsApp</div><div className="text-lg font-bold">Chat with us</div></div><ArrowUpRight size={18} /></a>
              <a href={mapsUrl()} target="_blank" rel="noreferrer" className="lx-contact-row"><span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-cream"><MapPin size={20} /></span><div className="flex-1"><div className="text-xs font-semibold text-ink/60">Find us</div><div className="font-bold leading-snug">{fullAddress()}</div></div><ArrowUpRight size={18} /></a>
            </div>
          </div>
          <div id="trial" className="relative scroll-mt-28 self-start rounded-3xl bg-white p-6 text-ink sm:p-9">
            <h3 className="font-display text-3xl font-extrabold">Book a trial class</h3>
            <p className="mb-6 mt-2 text-sm text-mute">Leave your number and we will call you back to confirm a batch.</p>
            <TrialForm sportList={sportList} />
          </div>
        </div>
      </section>

      <footer className="border-t border-cream/10">
        <div className="lx-wrap flex flex-wrap items-center justify-between gap-6 py-10 text-sm text-cream/60">
          <div className="lx-logo"><img src="/logo.png" alt="" /><span>&copy; {new Date().getFullYear()} {SITE.name}</span></div>
          <nav className="flex flex-wrap gap-6" aria-label="Footer">
            <a href="#sports" className="hover:text-cream">Sports</a><a href="#faq" className="hover:text-cream">FAQ</a><Link to="/privacy" className="hover:text-cream">Privacy</Link><Link to="/login" className="hover:text-cream">Sign in</Link>
          </nav>
        </div>
        <p className="lx-wrap pb-10 text-xs text-cream/35">Sample photos from Unsplash by {CREDITS.join(', ')}, shown until the academy&rsquo;s own photos are uploaded.</p>
      </footer>

      <ChatWidget />
      <AdmissionsBar hidden={!!me} />
      <MobileDock active={spy} phoneIntl={SITE.phoneIntl} />
      <a href={`https://wa.me/${SITE.phoneIntl}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="fixed bottom-5 left-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-leaf text-cream shadow-lg shadow-black/40 transition hover:scale-105"><MessageCircle size={26} /></a>

      {open !== null && <Lightbox items={galleryItems} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </div>
  )
}
