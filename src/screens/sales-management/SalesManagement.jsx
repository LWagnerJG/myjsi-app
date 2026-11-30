import React, { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, ChevronRight, CircleHelp, Database, ExternalLink, Telescope } from 'lucide-react';
import { COVERAGE, groupOrders, reps, scoped, sum } from './demoData.js';
import OrbitExplorer from './OrbitExplorer.jsx';
import './salesManagement.css';

const cash = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 });
const periods = [['ytd', 'YTD'], ['last3', 'Last 3 months'], ['oct', 'October']];
const range = { ytd: 'Jan–Oct', last3: 'Aug–Oct', oct: 'Oct' };
const modes = [['dealer', 'Dealers'], ['project', 'Projects'], ['series', 'Series']];
const trend = (a, b) => b ? (a - b) / b * 100 : null;

function Delta({ value }) {
    if (value === null) return <span className="sm-muted">No comparison</span>;
    const Icon = value < 0 ? ArrowDownRight : ArrowUpRight;
    return <span className={'sm-delta ' + (value < 0 ? 'sm-down' : 'sm-up')}><Icon size={15} aria-hidden />{value > 0 ? '+' : ''}{value.toFixed(1)}%</span>;
}

function Chart({ current, prior, selectedMonth, setSelectedMonth }) {
    const allMonths = [...new Set(current.map(o => o.month))];
    const pairs = allMonths.map(m => [sum(current.filter(o => o.month === m)), sum(prior.filter(o => o.month === m))]);
    const max = Math.max(...pairs.flat()) * 1.12 || 1;
    return (<div className="sm-chart">
        <div className="sm-chart-head"><div><h2>Monthly bookings</h2><p>Click a month to see its orders below.</p></div>
            <div className="sm-legend"><span><i />2026</span><span><i />2025</span></div></div>
        <div className="sm-plot" style={{ gridTemplateColumns: 'repeat(' + allMonths.length + ', minmax(0, 1fr))' }}>
            {pairs.map(([a, b], i) => <button key={allMonths[i]} type="button" className="sm-month"
                aria-pressed={selectedMonth === allMonths[i]} aria-label={allMonths[i] + ' ' + cash.format(a) + ' in 2026, ' + cash.format(b) + ' in 2025'}
                title={allMonths[i] + ' · ' + cash.format(a) + ' vs ' + cash.format(b)}
                onClick={() => setSelectedMonth(selectedMonth === allMonths[i] ? '' : allMonths[i])}>
                <div className="sm-bars"><i style={{height: a/max*100 + '%'}}/><i style={{height: b/max*100 + '%'}}/></div>
                <span>{allMonths[i]}</span>
            </button>)}
        </div>
    </div>);
}

export default function SalesManagement({ theme }) {
    const [period, setPeriod] = useState('ytd');
    const [repId, setRepId] = useState('');
    const [month, setMonth] = useState('');
    const [mode, setMode] = useState('dealer');
    const [selection, setSelection] = useState('');
    const [orderId, setOrderId] = useState('');
    const rep = reps.find(item => item.id === repId);
    const current = scoped(2026, period, repId);
    const prior = scoped(2025, period, repId);
    const currentTotal = sum(current);
    const priorTotal = sum(prior);
    const goal = rep?.goal ?? reps.reduce((n, r) => n + r.goal, 0);
    const drill = month ? current.filter(o => o.month === month) : current;
    const companyPeriod = scoped(2026,period,'');
    const company = month ? companyPeriod.filter(o=>o.month===month) : companyPeriod;
    const selected = selection ? drill.filter(o => o[mode] === selection) : drill;
    const order = selected.find(o => o.id === orderId);
    const ranked = reps.map(r => ({...r, amount: sum(scoped(2026, period, r.id)), yoy: trend(sum(scoped(2026, period, r.id)), sum(scoped(2025, period, r.id)))})).sort((a, b) => b.amount - a.amount);
    const resetDrill = () => { setMonth(''); setSelection(''); setOrderId(''); };
    const selectRep = id => { setRepId(id); resetDrill(); };
    const colors = theme.colors;

    return <section className="sm-shell" style={{'--sm-surface': colors.surface, '--sm-ink': colors.textPrimary, '--sm-muted': colors.textSecondary,
        '--sm-edge': colors.border || 'rgba(127,127,127,.22)'}}>
        <header className="sm-heading">
            <div><div className="sm-kicker"><Telescope size={16} aria-hidden /> SALES LEADERSHIP <span>DEMO DATA</span></div>
                <h1>Sales Management</h1><p>From company trend to the order behind it.</p></div>
            <div className="sm-coverage"><Database size={16} aria-hidden /><div><b>Through {COVERAGE}</b><small>Illustrative snapshot · Not live</small></div></div>
        </header>
        <div className="sm-live-panel"><div><b>Live JSI bookings</b><small>Opens the existing private workspace site. The figures below are examples.</small></div><a className="sm-live-link" href={import.meta.env.VITE_SALES_ORBIT_URL || "https://sales-orbit.jasper-seati-0104.chatgpt.site/reps/"} target="_blank" rel="noopener noreferrer">Open live Sales Orbit <ExternalLink size={14}/></a></div>
        <div className="sm-toolbar">
            <nav aria-label="Sales drilldown"><button type="button" onClick={() => selectRep('')} disabled={!rep}>Company</button>
                {rep && <><ChevronRight size={15} aria-hidden /><span aria-current="page">{rep.name}</span></>}
            </nav>
            <div className="sm-select" aria-label="Date range">{periods.map(([key,label]) => <button type="button" key={key} aria-pressed={key === period}
                onClick={() => { setPeriod(key); resetDrill(); }}>{label}</button>)}</div>
        </div>
        <div className="sm-metrics">
            <div><span>{range[period]} 2026 bookings</span><strong>{compact.format(currentTotal)}</strong><small>{cash.format(currentTotal)} across {current.length} orders</small></div>
            <div><span>Same period last year</span><strong>{compact.format(priorTotal)}</strong><small><Delta value={trend(currentTotal,priorTotal)}/> vs 2025</small></div>
            <div><span>Full-year goal progress</span><strong>{Math.round(sum(scoped(2026,'ytd',repId)) / goal * 100)}%</strong><small>YTD bookings vs {compact.format(goal)} goal</small></div>
        </div>
        <div className="sm-overview">
            <Chart current={current} prior={prior} selectedMonth={month} setSelectedMonth={m => {setMonth(m); setSelection(''); setOrderId('');}} />
            <div className="sm-card sm-reps"><h2>Rep performance</h2><p>Pick a rep to narrow the view.</p>
                {ranked.map(r => <button type="button" key={r.id} className="sm-row"
                    aria-pressed={r.id === repId} onClick={() => selectRep(r.id === repId ? '' : r.id)}>
                    <i style={{background:r.color}} /><span><b>{r.name}</b><small>{r.region}</small></span>
                    <span><b>{compact.format(r.amount)}</b><small><Delta value={r.yoy}/></small></span><ChevronRight size={16} aria-hidden />
                </button>)}
            </div>
        </div>
        <div className="sm-card sm-details">
            <div className="sm-chart-head"><div><h2>{rep ? rep.name + ' · ' : ''}What’s driving bookings</h2><p>{month ? month + ' 2026 selected' : range[period] + ' 2026'} · Dealer of record</p></div>
                <div className="sm-select" aria-label="Group orders by">{modes.map(([key,label]) => <button type="button" key={key} aria-pressed={key === mode} onClick={() => {setMode(key); setSelection(''); setOrderId('');}}>{label}</button>)}</div></div>
            <div className="sm-detail-grid">
                <div>{groupOrders(drill,mode).map(g => <button type="button" key={g.name} className="sm-row" aria-pressed={selection === g.name}
                    onClick={() => {setSelection(selection === g.name ? '' : g.name); setOrderId('');}}>
                    <span><b>{g.name}</b><small>{g.count} orders</small></span><span><b>{compact.format(g.amount)}</b></span><ChevronRight size={16} aria-hidden /></button>)}</div>
                <div className="sm-order-list"><h3>{selection || 'Largest orders'} <small>{selected.length} in view</small></h3>
                    {[...selected].sort((a,b) => b.amount - a.amount).slice(0,8).map(o => <button type="button" className="sm-row" key={o.id} aria-expanded={orderId === o.id}
                        onClick={() => setOrderId(orderId === o.id ? '' : o.id)}><span><b>{o.project}</b><small>{o.id} · {o.dealer}</small></span><span><b>{cash.format(o.amount)}</b></span><ChevronRight size={16} aria-hidden /></button>)}</div>
            </div>
            {order && <section className="sm-order" aria-label="Order detail"><div className="sm-chart-head"><div><h3>{order.id} · {order.project}</h3><p>Booked {order.date} · {order.series}</p></div>
                <button type="button" className="sm-close" onClick={() => setOrderId('')}>Close</button></div>
                <dl><div><dt>Dealer of record</dt><dd>{order.dealer}</dd></div><div><dt>Sold to</dt><dd>{order.soldTo}</dd></div>
                <div><dt>Product line</dt><dd>{cash.format(order.subtotal)}</dd></div>{order.credit !== 0 && <div><dt>Credit line</dt><dd>{cash.format(order.credit)}</dd></div>}
                <div><dt>Net booked</dt><dd>{cash.format(order.amount)}</dd></div></dl></section>}
        </div>
        <OrbitExplorer key={period+':'+repId+':'+month} current={drill} company={company} reps={reps} />
        <details className="sm-source"><summary><CircleHelp size={16} aria-hidden /> How this view would be sourced</summary>
            <p>Demo figures are fictional. Production would use a maintained OrdersVista snapshot: signed net order lines, by booking date, with dealer-of-record attribution counted once and sold-to kept separate. Match current and prior periods, and show the same coverage date in charts and any future plugin. Invoiced sales are a separate metric.</p>
            <p>Production data would require verified rep/dealer mapping and server-side access control. The demo switch does not grant permissions or query OrdersVista.</p>
        </details>
    </section>;
}
