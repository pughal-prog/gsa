// One page per sport (/sports/fencing and so on), so each sport can be found on Google by itself.
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react'
import '../landing.css'
import TrialForm from '../components/TrialForm'
import { firstSample, photo } from '../images'
import { API, useApi } from '../lib'
import { SPORT_PAGES, sportPath } from '../seo-data'
import { SITE, fullAddress, mapsUrl } from '../site'

const top = () => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })

export default function SportPage({ slug }: { slug: string }) {
  const s = SPORT_PAGES.find((x) => x.slug === slug)!
  const sportsQ = useApi<any>('/public/sports')
  const gallery = useApi<any>('/public/gallery')
  useEffect(top, [slug])
  const mine = gallery.data?.photos?.find((p: any) => p.sport === s.sport)
  const fb = firstSample(s.sport)
  const wa = `https://wa.me/${SITE.phoneIntl}`

  return (
    <div className="lx">
      <header className="lx-wrap flex h-16 items-center justify-between gap-4">
        <Link to="/" onClick={top} className="lx-logo"><img src="/logo-sm.webp" width="333" height="240" alt="" /><span className="font-display text-[15px] font-bold leading-tight">Global Sports<br /><span className="text-cream/55">Academy</span></span></Link>
        <a href="#trial" className="lx-btn lx-btn-primary !px-4 !py-2.5 text-sm">Book a trial</a>
      </header>

      <main>
        <section className="lx-wrap grid items-center gap-10 pb-16 pt-8 sm:pb-24 sm:pt-14 lg:grid-cols-[1.1fr_.9fr] lg:gap-16">
          <div>
            <nav aria-label="Breadcrumb" className="text-sm text-cream/60"><Link to="/" onClick={top} className="font-semibold underline-offset-4 hover:underline">Home</Link><span className="mx-2" aria-hidden>/</span><span aria-current="page">{s.sport}</span></nav>
            <h1 className="lx-h2 mt-5">{s.heading}</h1>
            <p className="lx-lead mt-6 max-w-xl">{s.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#trial" className="lx-btn lx-btn-primary">Book a trial class</a>
              <a href={`tel:+${SITE.phoneIntl}`} className="lx-btn lx-btn-ghost"><Phone size={17} /> {SITE.phone}</a>
            </div>
          </div>
          <div className="lx-photo relative aspect-[4/3] overflow-hidden rounded-3xl">
            {mine
              ? <img src={`${API}/public/gallery/file/${encodeURIComponent(mine.key)}`} alt={mine.caption || `${s.sport} at Global Sports Academy, Namakkal`} className="absolute inset-0 h-full w-full object-cover" />
              : <img src={photo(fb.id, 900)} srcSet={`${photo(fb.id, 600)} 600w, ${photo(fb.id, 900)} 900w, ${photo(fb.id, 1400)} 1400w`} sizes="(min-width: 1024px) 40vw, 100vw" alt={fb.alt} style={{ objectPosition: fb.pos }} className="absolute inset-0 h-full w-full object-cover" />}
          </div>
        </section>

        <section className="lx-wrap grid gap-8 pb-16 sm:pb-24 lg:grid-cols-[.8fr_1.2fr]">
          <h2 className="lx-h2 lx-h2-sm">About {s.sport.toLowerCase()}</h2>
          <div className="space-y-5 text-lg leading-relaxed text-cream/75">{s.about.map((p) => <p key={p}>{p}</p>)}</div>
        </section>

        <section className="lx-wrap pb-16 sm:pb-24">
          <h2 className="lx-h2 lx-h2-sm">What you will learn</h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4">
            {s.learn.map(([t, d]) => <div key={t} className="lx-tile"><h3 className="text-2xl font-extrabold">{t}</h3><p className="mt-2 text-cream/70">{d}</p></div>)}
          </div>
          <p className="mt-6 max-w-2xl text-cream/70">Students train in four age categories: Sub Junior, Cadet, Junior and Senior. Coaches place each student in the right category and level after a short assessment.</p>
        </section>

        <section className="lx-wrap grid gap-8 pb-16 sm:pb-24 lg:grid-cols-[.8fr_1.2fr]">
          <h2 className="lx-h2 lx-h2-sm">Parents often ask</h2>
          <div className="divide-y divide-cream/10 border-y border-cream/10">
            {[...s.faqs, ['Can we try a class before joining?', 'Yes. Send the form on this page or call us, and we will confirm a suitable batch.']].map(([q, a]) => (
              <div key={q} className="py-6"><h3 className="text-xl font-bold">{q}</h3><p className="mt-2 max-w-2xl leading-relaxed text-cream/70">{a}</p></div>
            ))}
          </div>
        </section>

        <section className="lx-wrap grid gap-8 pb-16 sm:pb-24 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="lx-h2 lx-h2-sm">Visit the academy</h2>
            <p className="lx-lead mt-5">{fullAddress()}, Tamil Nadu</p>
            <div className="mt-7 grid justify-items-start gap-4">
              <a href={mapsUrl()} target="_blank" rel="noreferrer" className="lx-link"><MapPin size={17} /> Open in Google Maps</a>
              <a href={`tel:+${SITE.phoneIntl}`} className="lx-link"><Phone size={17} /> Call {SITE.phone}</a>
              <a href={wa} target="_blank" rel="noreferrer" className="lx-link"><MessageCircle size={17} /> Chat on WhatsApp</a>
            </div>
          </div>
          <div id="trial" className="scroll-mt-8 rounded-3xl border border-cream/10 bg-white p-6 text-ink sm:p-9">
            <h2 className="font-display text-3xl font-extrabold">Book a {s.sport.toLowerCase()} trial</h2>
            <p className="mb-6 mt-2 text-sm text-mute">Leave your number and we will call you back to confirm a batch.</p>
            <TrialForm key={slug} sportList={sportsQ.data?.sports ?? []} sport={s.sport} />
          </div>
        </section>

        <section className="lx-wrap pb-20">
          <h2 className="lx-h2 lx-h2-sm">Other sports</h2>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {SPORT_PAGES.filter((x) => x.slug !== slug).map((x) => <li key={x.slug} className="border-b border-cream/10"><Link to={sportPath(x.slug)} className="flex items-center justify-between py-4 font-bold hover:text-cobalt">{x.heading}<ArrowUpRight size={18} /></Link></li>)}
          </ul>
        </section>
      </main>

      <footer className="border-t border-cream/10">
        <div className="lx-wrap flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-cream/60">
          <span>&copy; {new Date().getFullYear()} {SITE.name}, Namakkal</span>
          <nav className="flex gap-6" aria-label="Footer"><Link to="/" onClick={top} className="hover:text-cream">Home</Link><Link to="/privacy" onClick={top} className="hover:text-cream">Privacy</Link></nav>
        </div>
        {!mine && <p className="lx-wrap pb-8 text-xs text-cream/50">Sample photo from Unsplash by {fb.by}.</p>}
      </footer>
    </div>
  )
}
