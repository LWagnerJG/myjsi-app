import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, ChevronRight, Layers3 } from 'lucide-react';
import { COVERAGE, MONTHS, YEAR, orders, reps, sum, monthlyPace, metrics } from './demoData.js';
import OrbitExplorer from './OrbitExplorer.jsx';
import './salesManagement.css';

const cash = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD', maximumFractionDigits:0 });
const compact = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD', notation:'compact', maximumFractionDigits:2 });
const pct = n => n==null ? '—' : n.toFixed(1)+'%';
const signed = (n, suffix='%') => n==null ? '—' : (n>0?'+':'')+n.toFixed(1)+suffix;
const companyGoal=reps.reduce((total,r)=>total+r.goal,0);
const newest=MONTHS.length-1;
const companyNow=orders.filter(o=>o.year===YEAR);
const companyPrior=orders.filter(o=>o.year===YEAR-1);
const companySummary=metrics(companyNow,companyPrior,companyGoal);
const allStats=reps.map(r=>({...r,...metrics(companyNow.filter(o=>o.rep===r.id),companyPrior.filter(o=>o.rep===r.id),r.goal)}))
    .sort((a,b)=>b.bookings-a.bookings);

function PaceChart({ rep, current, prior, month, onMonth }) {
    const actual=monthlyPace(current,rep?.goal??companyGoal);
    const comparison=rep?monthlyPace(companyNow,companyGoal):monthlyPace(prior,companyGoal);
    const name=rep?.name??'JSI';
    const compareName=rep?'JSI overall':'2025 at same goal';
    const [focus,setFocus]=useState(null);
    const cursor=focus??month??newest;
    const top=Math.max(100,Math.ceil(Math.max(...actual,...comparison)/25)*25);
    const bottom=Math.min(0,Math.floor(Math.min(...actual,...comparison)/25)*25);
    const X=i=>42+i*(646/(MONTHS.length-1));
    const Y=v=>12+(top-v)/(top-bottom)*146;
    const path=a=>a.map((v,i)=>(i?'L':'M')+X(i)+','+Y(v)).join(' ');
    const grid=[top,top-(top-bottom)/4,top-(top-bottom)/2,bottom+(top-bottom)/4,bottom];
    return <section className="sm-card sm-pace" aria-labelledby="sm-pace-title">
        <div className="sm-section-head"><div><h2 id="sm-pace-title">Pace to annual goal</h2><p>Cumulative bookings as a share of the full-year goal</p></div>
            <div className="sm-legend"><span><i/>{name} <b>{pct(actual[cursor])}</b></span><span><i/>{compareName} <b>{pct(comparison[cursor])}</b></span><time>{MONTHS[cursor]}</time></div>
        </div>
        <svg className="sm-pace-plot" viewBox="0 0 710 172" role="img" aria-label={MONTHS[cursor]+': '+name+' '+pct(actual[cursor])+' and '+compareName+' '+pct(comparison[cursor])}>
            {grid.map(v=><g key={v}><line x1="42" x2="688" y1={Y(v)} y2={Y(v)} className="sm-gridline"/><text x="34" y={Y(v)+3} textAnchor="end">{Number(v.toFixed(1))}%</text></g>)}
            <path d={path(comparison)} className="sm-comparison-line"/>
            <path d={path(actual)} className="sm-actual-line"/>
            <line x1={X(cursor)} x2={X(cursor)} y1="12" y2="158" className="sm-guide"/>
            <circle cx={X(cursor)} cy={Y(comparison[cursor])} r="4" className="sm-compare-point"/>
            <circle cx={X(cursor)} cy={Y(actual[cursor])} r="5" className="sm-actual-point"/>
        </svg>
        <div className="sm-months" role="group" aria-label="Filter Orbit by booking month">
            {MONTHS.map((m,i)=><button key={m} type="button" aria-pressed={month===i}
                onMouseEnter={()=>setFocus(i)} onMouseLeave={()=>setFocus(null)} onFocus={()=>setFocus(i)} onBlur={()=>setFocus(null)}
                aria-label={m+' bookings: '+pct(actual[i])+' of goal'} onClick={()=>onMonth(month===i?null:i)}>{m}</button>)}
        </div>
    </section>;
}

function Kpis({ rep, selected }) {
    const yoyGap=rep && selected.yoy!=null && companySummary.yoy!=null ? selected.yoy-companySummary.yoy : null;
    const left=selected.goal-selected.bookings;
    return <div className="sm-kpis" aria-label="Year to date metrics">
        <div><span>YTD bookings</span><strong>{compact.format(selected.bookings)}</strong><small>{cash.format(selected.bookings)} net booked</small></div>
        <div><span>YoY change</span><strong>{signed(selected.yoy)}</strong><small>{rep ? 'JSI '+signed(companySummary.yoy)+' · '+signed(yoyGap,' pts')+' gap' : 'vs. Jan–Oct '+(YEAR-1)}</small></div>
        <div><span>Annual goal</span><strong>{pct(selected.pace)}</strong><small>{compact.format(Math.abs(left))} {left>=0?'to go':'over goal'} · {compact.format(selected.goal)} target</small></div>
    </div>;
}

function RepTable({ selected, onSelect }) {
    return <section className="sm-card sm-rep-card" aria-labelledby="sm-rep-title">
        <div className="sm-section-head"><div><h2 id="sm-rep-title">Rep groups</h2><p>Pick a group to compare it with JSI.</p></div></div>
        <table className="sm-rep-table">
            <thead><tr><th scope="col">Rep group</th><th scope="col">YTD booked</th><th scope="col">YoY</th><th scope="col">Goal %</th></tr></thead>
            <tbody>{allStats.map(item=><tr key={item.id} data-selected={item.id===selected}>
                <th scope="row"><button type="button" onClick={()=>onSelect(item.id)} aria-pressed={item.id===selected}><span><b>{item.name}</b><small>{item.region}</small></span><ChevronRight size={14} aria-hidden/></button></th>
                <td>{compact.format(item.bookings)}</td><td className={item.yoy<0?'sm-negative':''}>{signed(item.yoy)}</td><td>{pct(item.pace)}</td>
            </tr>)}</tbody>
        </table>
    </section>;
}

export default function SalesManagement({theme}) {
    const [repId,setRepId]=useState('');
    const [month,setMonth]=useState(null);
    const drillRef=useRef(null);
    const scopeRef=useRef(null);
    const rep=allStats.find(r=>r.id===repId);
    const current=rep?companyNow.filter(o=>o.rep===rep.id):companyNow;
    const select=id=>{setRepId(id);setMonth(null);};
    const periodLabel=month===null?'Jan–Oct '+YEAR:MONTHS[month]+' '+YEAR;
    const drill=month===null?current:current.filter(o=>o.monthIndex===month);
    const benchmark=month===null?companyNow:companyNow.filter(o=>o.monthIndex===month);
    const colors=theme.colors;
    return <section className="sm-shell" style={{'--sm-surface':colors.surface,'--sm-ink':colors.textPrimary,'--sm-muted':colors.textSecondary,'--sm-edge':colors.border||'rgba(127,127,127,.22)'}}>
        <header className="sm-heading">
            <div><div className="sm-kicker"><Layers3 size={15} aria-hidden/> Sales leadership</div><h1>Sales Management</h1><p>Yearly pace, compared with JSI.</p></div>
            <div className="sm-meta"><span className="sm-sample">Sample data</span><span>Through {COVERAGE}</span></div>
        </header>
        <div className="sm-scopebar" ref={scopeRef}>
            <label><span>View</span><select value={repId} onChange={e=>select(e.target.value)} aria-label="Rep group"><option value="">JSI overall</option>{reps.map(r=><option key={r.id} value={r.id}>{r.name} · {r.region}</option>)}</select></label>
            <button type="button" className="sm-jump" onClick={()=>{drillRef.current?.scrollIntoView({block:'start'});drillRef.current?.focus({preventScroll:true});}}>Explore bookings <ArrowDown size={14} aria-hidden/></button>
        </div>
        <Kpis rep={rep} selected={rep??companySummary}/>
        <div className="sm-summary">
            <PaceChart key={repId} rep={rep} current={current} prior={companyPrior} month={month} onMonth={setMonth}/>
            <RepTable selected={repId} onSelect={id=>{select(id);if(window.matchMedia?.('(max-width: 820px)').matches) scopeRef.current?.scrollIntoView({block:'start'});}}/>
        </div>
        <section className="sm-card sm-drill" id="sales-booking-drill" ref={drillRef} tabIndex={-1} aria-labelledby="sm-drill-title">
            <div className="sm-section-head"><div><h2 id="sm-drill-title">Explore bookings</h2><p>{rep?.name??'JSI overall'} · {periodLabel} · {compact.format(sum(drill))} booked</p></div>
                {month!==null&&<button className="sm-clear" type="button" onClick={()=>setMonth(null)}>Clear month</button>}
            </div>
            <OrbitExplorer key={repId+':'+month} current={drill} company={benchmark} rep={rep} reps={reps}/>
        </section>
        <footer className="sm-foot"><ArrowUpRight size={14} aria-hidden/> Fictional activity for layout review. Bookings are signed net order lines, not invoiced sales.</footer>
    </section>;
}
