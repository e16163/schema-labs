import { Fragment, useEffect, useRef, useState } from 'react'

// The hero is one design canvas (window plus floating cards) scaled down to fit its box, so nothing is ever cropped.
// Phones get the compact canvas: the window alone, without the icon rail.
const FULL = { w: 1110, h: 672 }
const COMPACT = { w: 520, h: 620 }
const LAST_STEP = 17 // the sequence runs steps 0..LAST_STEP, holds, then starts over
const money = (cents: number) => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

// Today's FedACH file, as the Batch Agent splits it (made-up originators and amounts)
const BATCHES = [
  { batch: 1, company: 'Northwind Payroll', sec: 'PPD', entries: 8, amount: '$12,450.00', credit: true },
  { batch: 2, company: 'Acme Utilities', sec: 'PPD', entries: 6, amount: '$1,482.35', credit: false },
  { batch: 3, company: 'Fabrikam Payroll', sec: 'PPD', entries: 5, amount: '$5,790.00', credit: true },
  { batch: 4, company: 'Contoso Insurance', sec: 'CCD', entries: 6, amount: '$5,640.40', credit: false },
  { batch: 5, company: 'Tailspin Auto Loans', sec: 'WEB', entries: 5, amount: '$1,275.00', credit: false },
]
const AGENTS = ['ACH File Agent', 'ACH Batch Agent', 'Posting Agent']

/** Where the sequence is at each step: which agent is working and how far each batch has got. */
const agentAt = (step: number) => (step < 3 ? 0 : step < 9 ? 1 : 2)
function statusOf(row: number, step: number) {
  if (step >= 9 + row) return 'Posted'
  if (step >= 4 + row) return 'Saved'
  return 'Queued'
}

function useStep() {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [step, setStep] = useState(reduced ? LAST_STEP : 0)
  useEffect(() => {
    if (reduced) return
    const timer = setInterval(() => setStep((s) => (s >= LAST_STEP + 4 ? 0 : s + 1)), 850)
    return () => clearInterval(timer)
  }, [reduced])
  return Math.min(step, LAST_STEP)
}

/** The front page's product shot: the ACH Receiving screen processing today's file, drawn in HTML and not clickable. */
export default function HeroDemo() {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(FULL.w)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setWidth(el.clientWidth)
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const step = useStep()

  const compact = width < 700
  const size = compact ? COMPACT : FULL
  const scale = Math.min(1, width / size.w)
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const posted = BATCHES.filter((_, i) => statusOf(i, step) === 'Posted').reduce((n, b) => n + b.entries, 0)
  const count = (target: number, from: number, to: number) => Math.round(target * Math.max(0, Math.min(1, (step - from) / (to - from))))
  const cleared = count(30, 2, 6)

  return (
    <div className="sl-stage-fit" ref={box} style={{ height: size.h * scale }}>
      <div className={`sl-stage${compact ? ' compact' : ''}`} style={{ width: size.w, height: size.h, transform: `scale(${scale})` }}>
        <div className="sl-app">
          <div className="sl-app-bar">
            <img src={asset('dcb-logo.png')} alt="" />
            <b>Demo Community Bank - 2026</b>
            <span className="sl-app-pill">ACH Receiving</span>
            <span className="sl-app-avatar">AR</span>
          </div>
          <div className="sl-app-body">
            <div className="sl-app-rail">
              {RAIL.map((d, i) => (
                <span key={i} className={i === 0 ? 'on' : ''}><svg viewBox="0 0 20 20"><path d={d} /></svg></span>
              ))}
            </div>
            <div className="sl-app-main">
              <h3>ACH Receiving Processing</h3>
              <p>{today} · FedACH file received 9:15 AM</p>
              <div className="sl-app-figures">
                <div><span>Entries received</span><b>{count(30, 0, 3)}</b></div>
                <div><span>Credits</span><b>{money(count(1824000, 2, 5))}</b></div>
                <div><span>Debits</span><b>{money(count(839775, 2, 5))}</b></div>
                <div><span>Posted to accounts</span><b>{posted} of 30</b></div>
              </div>
              <div className="sl-app-agents">
                {AGENTS.map((a, i) => (
                  <Fragment key={a}>
                    {i > 0 && <b className={agentAt(step) >= i ? 'done' : ''} />}
                    <span className={agentAt(step) === i ? 'on' : agentAt(step) > i ? 'done' : ''}><i />{a}</span>
                  </Fragment>
                ))}
              </div>
              <table>
                <thead><tr><th>Batch</th><th>Originator</th><th>SEC</th><th>Entries</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {BATCHES.map((b, i) => {
                    const status = statusOf(i, step)
                    return (
                      <tr key={b.batch} className={`${step >= 1 + i ? 'in' : ''}${step === 4 + i || step === 9 + i ? ' busy' : ''}`}>
                        <td>{b.batch}</td>
                        <td>{b.company}</td>
                        <td><span className="sl-app-code">{b.sec}</span></td>
                        <td>{b.entries}</td>
                        <td className={b.credit ? 'credit' : ''}>{b.credit ? '+' : '−'}{b.amount}</td>
                        <td><span className={`sl-app-status ${status.toLowerCase()}`}>{status}</span></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {!compact && (
          <>
            <div className={`sl-float sl-float-ofac${step >= 2 ? ' in' : ''}`}>
              <span>OFAC screening</span>
              <b>{cleared} of 30 entries clear</b>
              <i style={{ backgroundSize: `${(cleared / 30) * 100}% 100%` }} />
            </div>
            <div className={`sl-float sl-float-return${step >= 14 ? ' in' : ''}`}>
              <span>Return · R01 Insufficient funds</span>
              <b>Acme Utilities · $41.20</b>
              <small>Sent back to the ODFI</small>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// The icon rail: receive, transactions, returns, reversals, notifications of change (20x20, stroked)
const RAIL = [
  'M4 11v4h12v-4M10 3v9M6.5 8.5 10 12l3.5-3.5',
  'M4 5h12M4 10h12M4 15h8',
  'M8 6 4 10l4 4M4 10h8a4 4 0 0 1 0 8',
  'M4 7h11l-3-3M16 13H5l3 3',
  'M10 4v7M10 14.5v.5M4 16 10 3l6 13Z',
]
