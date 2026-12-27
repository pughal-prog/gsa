import { ReactNode, useEffect, useState, FormEvent } from 'react'
import { X, UserRound, ChevronRight } from 'lucide-react'
import { API, getToken, cx } from '../lib'
import { CountUp } from './fx'

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('card-fx rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(10,10,10,.04)] sm:p-6', className)}>{children}</div>
)

/** Page title. The overview uses the large dark version, every other page a clean editorial header. */
export const PageHeader = ({ title, sub, action, big }: { title: string; sub?: string; action?: ReactNode; big?: boolean }) => big ? (
  <div className="app-hero relative mb-6 overflow-hidden rounded-3xl p-6 text-white sm:p-9">
    <div className="relative flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="app-kicker">Global Sports Academy</div>
        <h1 className="app-title mt-4 text-[clamp(2.4rem,5vw,4.2rem)]">{title}</h1>
        {sub && <p className="mt-2 text-white/65">{sub}</p>}
      </div>
      {action}
    </div>
  </div>
) : (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
    <div className="min-w-0">
      <h1 className="app-title text-[clamp(2rem,3.6vw,3rem)] text-ink">{title}</h1>
      {sub && <p className="mt-1.5 max-w-2xl text-sm text-mute">{sub}</p>}
    </div>
    {action}
  </div>
)

/** Numbers count up; text such as "Rs 12,000" keeps its symbols and animates the digits. */
function animate(v: ReactNode): ReactNode {
  if (typeof v === 'number') return <CountUp value={v} />
  if (typeof v === 'string') {
    const m = v.match(/^(\D*)(-?[\d,]+(?:\.\d+)?)(\D*)$/)
    if (m) {
      const num = Number(m[2].replace(/,/g, ''))
      const dec = (m[2].split('.')[1] ?? '').length
      if (Number.isFinite(num)) return <>{m[1]}<CountUp value={num} format={(n) => (dec ? n.toFixed(dec) : Math.round(n).toString()).replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g, ',')} />{m[3]}</>
    }
  }
  return v
}

export const Stat = ({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string; tone?: 'good' | 'bad' | 'warn' }) => (
  <Card className="rise">
    <div className="flex items-center gap-2 text-[13px] font-medium text-mute">
      <span className={cx('h-1.5 w-1.5 rounded-full', tone === 'good' ? 'bg-leaf' : tone === 'bad' ? 'bg-danger' : tone === 'warn' ? 'bg-warn' : 'bg-brand')} />{label}
    </div>
    <div className={cx('app-num mt-3 text-[2.6rem]', tone === 'good' && 'text-leaf', tone === 'bad' && 'text-danger', tone === 'warn' && 'text-warn')}>{animate(value)}</div>
    {hint && <div className="mt-2 text-xs text-mute">{hint}</div>}
  </Card>
)

const tones: Record<string, string> = {
  paid: 'bg-leaf/10 text-leaf', present: 'bg-leaf/10 text-leaf', received: 'bg-leaf/10 text-leaf', active: 'bg-leaf/10 text-leaf', sent: 'bg-leaf/10 text-leaf', closed: 'bg-leaf/10 text-leaf',
  pending: 'bg-warn/10 text-warn', late: 'bg-warn/10 text-warn', open: 'bg-warn/10 text-warn', stored: 'bg-sky/15 text-brand', queued: 'bg-sky/15 text-brand',
  absent: 'bg-danger/10 text-danger', failed: 'bg-danger/10 text-danger', overdue: 'bg-danger/10 text-danger',
}
export const Badge = ({ children, tone }: { children: ReactNode; tone?: string }) => (
  <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize', tones[tone ?? String(children).toLowerCase()] ?? 'bg-soft text-ink/70')}>{children}</span>
)

export const Btn = ({ variant = 'primary', className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }) => (
  <button {...p} className={cx(
    'rip btn-fx inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky',
    variant === 'primary' && 'bg-brand text-ink hover:bg-[#d8ff4d]',
    variant === 'ghost' && 'border border-line bg-surface text-ink/80 hover:border-ink/25 hover:text-ink',
    variant === 'danger' && 'bg-danger/10 text-danger hover:bg-danger/20', className)} />
)

export const Empty = ({ text }: { text: string }) => (
  <div className="flex flex-col items-center gap-2 py-12 text-center text-sm text-mute"><span className="h-10 w-10 rounded-2xl border border-dashed border-line" />{text}</div>
)
export const Loading = () => (
  <div className="space-y-3 py-6" aria-busy="true" aria-label="Loading">
    <div className="skeleton h-10 w-56 !rounded-xl" />
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28 !rounded-2xl" />)}</div>
    {[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-12 !rounded-xl" />)}
  </div>
)
export const ErrorMsg = ({ text }: { text: string }) => <div key={text} className="shake rounded-xl border border-danger/25 bg-danger/[.06] px-4 py-3 text-sm text-danger" role="alert">{text}</div>

export type Col<T> = { head: string; cell: (r: T) => ReactNode; className?: string }
/** True on phone-width screens, where tables turn into tappable cards. */
function useNarrow() {
  const q = '(max-width: 639px)'
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

export function Table<T>({ cols, rows, onRow, empty = 'Nothing here yet' }: { cols: Col<T>[]; rows: T[]; onRow?: (r: T) => void; empty?: string }) {
  const narrow = useNarrow()
  if (!rows.length) return <Empty text={empty} />
  if (narrow) {
    // phones: each row becomes a card, first column as the title, the rest as label and value
    const [head, ...others] = cols
    const meta = others.filter((c) => c.head)
    const acts = others.filter((c) => !c.head)
    return (
      <div className="app-rows stagger">
        {rows.map((r, i) => (
          <div key={i} onClick={onRow ? () => onRow(r) : undefined} className={cx('app-row', onRow && 'tap')} role={onRow ? 'button' : undefined} tabIndex={onRow ? 0 : undefined}
            onKeyDown={onRow ? (e) => { if (e.key === 'Enter') onRow(r) } : undefined}>
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1 text-[15px]">{head.cell(r)}</div>
              {acts.map((c, k) => <div key={k} className="-mr-1 -mt-1">{c.cell(r)}</div>)}
              {onRow && <ChevronRight size={18} className="mt-1 shrink-0 text-mute" />}
            </div>
            {meta.length > 0 && (
              <dl className="app-row-meta">
                {meta.map((c) => <div key={c.head}><dt>{c.head}</dt><dd>{c.cell(r)}</dd></div>)}
              </dl>
            )}
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-line text-[11px] font-semibold uppercase tracking-[.08em] text-mute">
          {cols.map((c) => <th key={c.head} className={cx('px-3 pb-3 pt-1 font-semibold', c.className)}>{c.head}</th>)}
        </tr></thead>
        <tbody className="stagger">
          {rows.map((r, i) => (
            <tr key={i} onClick={onRow ? () => onRow(r) : undefined} className={cx('row-fx border-b border-line/70 last:border-0', onRow && 'cursor-pointer hover:bg-page')}>
              {cols.map((c) => <td key={c.head} className={cx('px-3 py-3.5', c.className)}>{c.cell(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const Tabs = ({ tabs, value, onChange }: { tabs: string[]; value: string; onChange: (t: string) => void }) => (
  <div className="mb-5 flex max-w-full overflow-x-auto">
    <div className="inline-flex gap-1 rounded-full border border-line bg-surface p-1" role="tablist">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={t === value} onClick={() => onChange(t)}
          className={cx('whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition', t === value ? 'bg-ink text-white' : 'text-mute hover:text-ink')}>{t}</button>
      ))}
    </div>
  </div>
)

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="fade-in fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}
        className="modal-in app-modal max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-surface p-6 pt-3 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-7">
        <span className="app-modal-grab sm:hidden" aria-hidden />
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="app-title text-[1.9rem]">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full border border-line text-mute hover:border-ink/30 hover:text-ink"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export type Field = { name: string; label: string; type?: 'text' | 'date' | 'number' | 'email' | 'tel' | 'textarea' | 'select' | 'time'; options?: { value: string | number; label: string }[]; required?: boolean; span?: 2; defaultValue?: any }

export const inputCls = 'w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand focus:bg-white'

export function FormModal({ title, fields, onClose, onSubmit, submitLabel = 'Save', initial }: {
  title: string; fields: Field[]; onClose: () => void; onSubmit: (v: Record<string, any>) => Promise<void>; submitLabel?: string; initial?: Record<string, any>
}) {
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const v: Record<string, any> = {}
    fields.forEach((f) => { const x = fd.get(f.name); v[f.name] = x === '' ? null : f.type === 'number' && x !== null ? Number(x) : x })
    setBusy(true); setErr('')
    try { await onSubmit(v); onClose() } catch (er: any) { setErr(er.message); setBusy(false) }
  }
  const cls = inputCls
  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.name} className={cx('block text-sm', (f.span === 2 || f.type === 'textarea') && 'sm:col-span-2')}>
            <span className="mb-1.5 block text-xs font-semibold text-ink/70">{f.label}{f.required && <span className="text-flame"> *</span>}</span>
            {f.type === 'textarea' ? <textarea name={f.name} rows={3} required={f.required} defaultValue={initial?.[f.name] ?? f.defaultValue ?? ''} className={cls} />
              : f.type === 'select' ? (
                <select name={f.name} required={f.required} defaultValue={initial?.[f.name] ?? f.defaultValue ?? ''} className={cls}>
                  <option value="">Select...</option>
                  {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : <input name={f.name} type={f.type ?? 'text'} step={f.type === 'number' ? 'any' : undefined} required={f.required} defaultValue={initial?.[f.name] ?? f.defaultValue ?? ''} className={cls} />}
          </label>
        ))}
        {err && <div className="sm:col-span-2"><ErrorMsg text={err} /></div>}
        <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
          <Btn type="button" variant="ghost" onClick={onClose}>Cancel</Btn>
          <Btn type="submit" disabled={busy}>{busy ? 'Saving...' : submitLabel}</Btn>
        </div>
      </form>
    </Modal>
  )
}

/** Image from the private media endpoint (needs the Authorization header, so fetch as blob). */
export function AuthImg({ k, alt, className }: { k?: string | null; alt: string; className?: string }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    if (!k) return
    let url = ''
    fetch(`${API}/api/media/${encodeURIComponent(k)}`, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => { url = URL.createObjectURL(b); setSrc(url) }).catch(() => {})
    return () => { if (url) URL.revokeObjectURL(url) }
  }, [k])
  if (!k || !src) return <div className={cx('flex items-center justify-center bg-soft text-mute', className)} role="img" aria-label={alt || (k ? 'Loading photo' : 'No photo')}><UserRound className="h-1/2 w-1/2" strokeWidth={1.6} /></div>
  return <img src={src} alt={alt} className={cx('object-cover', className)} />
}

export const Logo = ({ small, className }: { small?: boolean; className?: string }) => (
  <img src="/logo-sm.webp" width="333" height="240" alt="Global Sports Academy" className={cx(small ? 'h-14' : 'h-24', 'w-auto', className)} />
)
