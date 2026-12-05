/** Simplified sample screens shown inside the phone on the landing page. No real student data. */
import type { ReactNode } from 'react'
import { IdCard, Bell, Receipt, ShieldCheck, Trophy, CalendarCheck, Lock, CheckCircle2, Clock, FileDown } from 'lucide-react'

const Bar = ({ w, c = 'bg-ink/10' }: { w: string; c?: string }) => <span className={`block h-2 rounded-full ${c}`} style={{ width: w }} />

function Screen({ title, icon: I, children }: { title: string; icon: any; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-[9px] font-semibold uppercase tracking-[.14em] text-mute">Global Sports Academy</div>
          <div className="font-display text-[19px] font-extrabold leading-tight">{title}</div>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-ink"><I size={17} /></span>
      </div>
      <div className="flex-1 space-y-2.5">{children}</div>
      <div className="pt-3 text-center text-[9px] font-medium text-mute">Sample screen</div>
    </div>
  )
}
const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgba(10,10,10,.08)] ${className}`}>{children}</div>
const Chip = ({ children, c }: { children: ReactNode; c: string }) => <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c}`}>{children}</span>

export const appScreens: ReactNode[] = [
  <Screen key="passport" title="Athlete passport" icon={IdCard}>
    <div className="rounded-2xl bg-ink p-4 text-white">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-gold font-display text-lg font-extrabold text-ink">S</span>
        <div><div className="text-sm font-bold">Sample student</div><div className="mt-1 flex gap-1"><Chip c="bg-white/15 text-white">Fencing</Chip><Chip c="bg-white/15 text-white">Junior</Chip></div></div>
      </div>
    </div>
    {['Sports and levels', 'Matches and medals', 'Academics', 'Coach remarks'].map((t, k) => (
      <Card key={t}><div className="text-[11px] font-bold">{t}</div><div className="mt-2 space-y-1.5"><Bar w={`${80 - k * 12}%`} /><Bar w={`${55 + k * 8}%`} /></div></Card>
    ))}
  </Screen>,

  <Screen key="alerts" title="Check-in alerts" icon={Bell}>
    <Card className="flex items-start gap-3"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-leaf" /><div><div className="text-[12px] font-bold">Checked in</div><div className="text-[11px] text-mute">Sample student arrived at 5:02 pm</div></div></Card>
    <Card className="flex items-start gap-3"><Clock size={18} className="mt-0.5 shrink-0 text-warn" /><div><div className="text-[12px] font-bold">Running late</div><div className="text-[11px] text-mute">Not yet checked in for the 5:00 batch</div></div></Card>
    {[0, 1, 2].map((k) => <Card key={k} className="opacity-60"><div className="space-y-1.5"><Bar w="40%" /><Bar w="70%" /></div></Card>)}
  </Screen>,

  <Screen key="fees" title="Fees" icon={Receipt}>
    <Card>
      <div className="flex items-center justify-between"><div className="text-[12px] font-bold">Fee plan: Fencing</div><Chip c="bg-gold text-ink">Due soon</Chip></div>
      <div className="mt-3 space-y-1.5"><div className="flex justify-between text-[10px] text-mute"><span>Due date</span><Bar w="30%" /></div><div className="flex justify-between text-[10px] text-mute"><span>Amount</span><Bar w="22%" /></div></div>
      <div className="mt-3 rounded-xl bg-brand py-2 text-center text-[11px] font-bold text-ink">View bill</div>
    </Card>
    {['Previous bill', 'Earlier bill'].map((t) => (
      <Card key={t} className="flex items-center justify-between"><div><div className="text-[12px] font-bold">{t}</div><div className="mt-1.5"><Bar w="70px" /></div></div><Chip c="bg-leaf/15 text-leaf">Paid</Chip></Card>
    ))}
  </Screen>,

  <Screen key="private" title="Who sees what" icon={ShieldCheck}>
    {[['Owner', 'Full student record'], ['Coach', 'Assigned students only'], ['Parent and student', 'Their own record']].map(([r, d]) => (
      <Card key={r} className="flex items-center justify-between"><div><div className="text-[12px] font-bold">{r}</div><div className="text-[11px] text-mute">{d}</div></div><CheckCircle2 size={16} className="text-leaf" /></Card>
    ))}
    <div className="flex items-center gap-3 rounded-2xl border border-dashed border-ink/20 p-3"><Lock size={16} className="text-brand" /><div><div className="text-[12px] font-bold">Medical details</div><div className="text-[11px] text-mute">Owner and student only</div></div></div>
  </Screen>,

  <Screen key="achievements" title="Achievements" icon={Trophy}>
    {[['District', 'bg-sky/20 text-brand'], ['Zonal', 'bg-flame/15 text-flame'], ['State', 'bg-gold text-ink']].map(([l, c]) => (
      <Card key={l} className="flex items-center gap-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${c}`}><Trophy size={16} /></span><div className="flex-1"><div className="flex items-center justify-between"><span className="text-[12px] font-bold">{l} level</span><Chip c="bg-ink/5 text-ink/70">Junior</Chip></div><div className="mt-1.5"><Bar w="60%" /></div></div></Card>
    ))}
  </Screen>,

  <Screen key="attendance" title="Attendance" icon={CalendarCheck}>
    <Card>
      <div className="text-[11px] font-bold">This month</div>
      <div className="mt-2.5 grid grid-cols-7 gap-1.5">
        {Array.from({ length: 28 }).map((_, k) => <span key={k} className={`aspect-square rounded-md ${k % 7 === 6 ? 'bg-ink/5' : k === 9 || k === 17 ? 'bg-gold' : 'bg-leaf/80'}`} />)}
      </div>
      <div className="mt-2.5 flex gap-3 text-[9px] text-mute"><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-leaf/80" />Present</span><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-gold" />Late</span></div>
    </Card>
    <div className="grid grid-cols-2 gap-2">{['PDF', 'Excel'].map((t) => <Card key={t} className="flex items-center justify-center gap-1.5 text-[11px] font-bold"><FileDown size={14} className="text-brand" />{t}</Card>)}</div>
  </Screen>,
]
