import { useState, FormEvent } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { API } from '../lib'

export default function TrialForm({ compact, sportList, sport }: { compact?: boolean; sportList: { id: number; name: string }[]; sport?: string }) {
  const [f, setF] = useState({ name: '', phone: '', sport_id: null as string | null, child_age: '', message: '', website: '' })
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [err, setErr] = useState('')
  // on a sport page the sport is already chosen; if the academy's list does not have it, its name goes in the message
  const known = sportList.find((s) => s.name === sport)
  const picked = f.sport_id ?? (sport ? (known ? String(known.id) : 'named') : '')
  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }))
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(''); setState('busy')
    try {
      const r = await fetch(`${API}/public/enquiry`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, sport_id: picked && picked !== 'named' ? Number(picked) : null, message: picked === 'named' ? `Sport: ${sport}. ${f.message}`.trim() : f.message }) })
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
          <select className={inp} value={picked} onChange={(e) => set('sport_id', e.target.value)}><option value="">Choose a sport</option>{sport && !known && <option value="named">{sport}</option>}{sportList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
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
