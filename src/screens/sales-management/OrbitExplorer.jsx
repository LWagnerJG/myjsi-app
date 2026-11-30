import React, { useMemo, useState } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { groupOrders, sum } from './demoData.js';

const paths = {
    customers: { label: 'Customer path', fields: ['rep', 'account', 'vertical', 'customer', 'series'] },
    products: { label: 'Product path', fields: ['series', 'rep'] },
};
const labels = {rep:'Rep groups', account:'Dealer accounts', vertical:'Verticals', customer:'End customers', series:'Product series'};
const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2});
const compact = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2});
const maxNodes = 18;

function Plot({ rows, pick, angle, setAngle, tilt, setTilt }) {
    const top = Math.max(1, ...rows.map(r => r.amount));
    const points = rows.slice(0,maxNodes).map((r,i) => {
        const phase = i * 2.399963 + angle * Math.PI / 180;
        const radius = 20 + Math.sqrt(i / Math.max(rows.length - 1, 1)) * 104;
        const height = Math.sin(phase) * radius;
        const depth = Math.cos(phase) * radius;
        const scale = 1 + depth / 650;
        const cy = 116 + height * .55 * Math.cos(tilt * Math.PI/180) + depth * Math.sin(tilt * Math.PI/180) * .54;
        const cx = 190 + Math.cos(phase) * radius * 1.18;
        return {r, cx, cy, depth, size:scale * Math.max(8, 27 * Math.sqrt(Math.max(0,r.amount)/top))};
    }).sort((a,b)=>a.depth-b.depth);
    return <div className="sm-orbit-plot">
        <svg viewBox="0 0 380 232" role="img" aria-label="Booking constellation; the same entries are listed in rank order beside it">
            <ellipse cx="190" cy="116" rx="151" ry="67" fill="none" stroke="#527688" strokeDasharray="2 7" transform={'rotate('+tilt/3+' 190 116)'}/>
            <circle cx="190" cy="116" r="3" fill="#b9dce6"/>
            {points.map(({r,cx,cy,size})=><g key={r.name}>
                <line x1="190" y1="116" x2={cx} y2={cy} stroke="#527688" opacity=".5"/>
                <circle cx={cx} cy={cy} r={size} className="sm-orbit-dot" onClick={()=>pick(r.name)}><title>{r.name} · {usd.format(r.amount)}</title></circle>
            </g>)}
        </svg>
        <div className="sm-orbit-controls">
            <label>Rotate <input type="range" min="0" max="360" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>
            <label>Tilt <input type="range" min="-60" max="60" value={tilt} onChange={e=>setTilt(Number(e.target.value))}/></label>
            <button type="button" aria-label="Reset orbit rotation" onClick={()=>{setAngle(0);setTilt(24)}}><RotateCcw size={16}/></button>
        </div>
    </div>;
}
export default function OrbitExplorer({ current, company, reps }) {
    const [view,setView] = useState('customers');
    const [lens,setLens] = useState('dealer');
    const [path,setPath] = useState([]);
    const [find,setFind] = useState('');
    const [page,setPage] = useState(0);
    const [proof,setProof] = useState('');
    const [map,setMap] = useState(()=>typeof window !== 'undefined' && window.matchMedia?.('(min-width: 721px)').matches);
    const [angle,setAngle] = useState(0);
    const [tilt,setTilt] = useState(24);
    const fields=paths[view].fields;
    const rows=useMemo(()=>current.map(o=>({...o,rep:reps.find(r=>r.id===o.rep)?.name ?? 'Unassigned',account:o[lens]})),[current,lens,reps]);
    const here=rows.filter(o=>path.every((p,i)=>o[fields[i]]===p));
    const field=fields[path.length];
    const groups=field ? groupOrders(here,field) : [];
    const groupTotal=sum(here);
    const companyNet=sum(company);
    const companyShare=view==='products' && field==='rep' && companyNet>0 ? sum(company.filter(o=>o.series===path[0]))/companyNet*100 : null;
    const productShare=(g)=>{
        if (view!=='products' || field!=='rep') return null;
        const overall = sum(rows.filter(o=>o.rep===g.name));
        return overall>0 ? (g.amount / overall * 100).toFixed(1) + '% of rep bookings' : null;
    };
    const matched=groups.filter(g=>g.name.toLowerCase().includes(find.trim().toLowerCase()));
    const pageCount=Math.max(1,Math.ceil(matched.length/maxNodes));
    const visible=matched.slice(Math.min(page,pageCount-1)*maxNodes,(Math.min(page,pageCount-1)+1)*maxNodes);
    const move=next=>{setPath(next);setFind('');setProof('');setPage(0)};
    const pick=name=>move([...path,name]);
    const evidence=here.find(o=>o.id===proof);
    return <section className="sm-card sm-orbit" aria-label="Orbit Explorer">
        <div className="sm-chart-head"><div><h2>Orbit Explorer</h2><p>Follow bookings by customer or product. The explorer below uses sample data.</p></div>

        </div>
        <div className="sm-orbit-toolbar">
            <div className="sm-select" aria-label="Orbit view">{Object.entries(paths).map(([id,p])=><button type="button" key={id} aria-pressed={view===id} onClick={()=>{setView(id);move([])}}>{p.label}</button>)}</div>
            {view==='customers' && <div className="sm-select" aria-label="Account attribution">{[['dealer','Dealer of record'],['soldTo','Sold-to']].map(([id,label])=><button type="button" key={id} aria-pressed={lens===id} onClick={()=>{setLens(id);move([])}}>{label}</button>)}</div>}
            {field && <button className="sm-close" type="button" aria-pressed={map} onClick={()=>setMap(!map)}>{map?'Hide map':'Show map'}</button>}
        </div>
        <nav aria-label="Orbit breadcrumbs" className="sm-orbit-breadcrumb"><button type="button" onClick={()=>move([])}>Overview</button>{path.map((p,i)=><React.Fragment key={i}><ChevronRight size={14}/><button type="button" aria-current={i===path.length-1?'location':undefined} onClick={()=>move(path.slice(0,i+1))}>{p}</button></React.Fragment>)}</nav>
        <div className={'sm-orbit-grid'+(map&&field?' sm-orbit-split':'')}>
            {map&&field && <Plot rows={visible} pick={pick} angle={angle} setAngle={setAngle} tilt={tilt} setTilt={setTilt}/>}
            <div>
                <div className="sm-chart-head"><h3>{field?labels[field]:'Booked orders'}</h3><small>{usd.format(groupTotal)} in view{companyShare!==null?' · '+companyShare.toFixed(1)+'% of company bookings':''}</small></div>
                {field ? <>
                    <input className="sm-orbit-search" type="search" aria-label="Search current groups" placeholder={'Search '+labels[field].toLowerCase()} value={find} onChange={e=>{setFind(e.target.value);setPage(0)}}/>
                    {visible.length ? visible.map((g,i)=><button key={g.name} type="button" className="sm-row" onClick={()=>pick(g.name)}>
                        <span><b>{g.name}</b><small>{g.count} {g.count===1?'order':'orders'}{productShare(g)?' · '+productShare(g):''}</small></span><span><b>{compact.format(g.amount)}</b><small>#{page*maxNodes+i+1}</small></span><ChevronRight size={16}/></button>) : <p>No matching groups.</p>}
                    {pageCount>1&&<div className="sm-orbit-pager"><button type="button" disabled={!page} onClick={()=>setPage(page-1)}>Previous</button><span>{page+1} / {pageCount}</span><button type="button" disabled={page+1>=pageCount} onClick={()=>setPage(page+1)}>Next</button></div>}
                </> : [...here].sort((a,b)=>b.amount-a.amount).map(o=><button key={o.id} type="button" className="sm-row" aria-expanded={proof===o.id} onClick={()=>setProof(proof===o.id?'':o.id)}>
                    <span><b>{o.project}</b><small>{o.id} · Booked {o.date}</small></span><span><b>{usd.format(o.amount)}</b></span><ChevronRight size={16}/></button>)}
                {evidence && <section className="sm-order" aria-label="Orbit order lines"><h3>{evidence.id} · {evidence.series}</h3><dl>
                    <div><dt>Dealer of record</dt><dd>{evidence.dealer}</dd></div><div><dt>Sold-to</dt><dd>{evidence.soldTo}</dd></div>
                    <div><dt>Product line</dt><dd>{usd.format(evidence.subtotal)}</dd></div>{evidence.credit!==0&&<div><dt>Credit line</dt><dd>{usd.format(evidence.credit)}</dd></div>}
                    <div><dt>Net booked</dt><dd>{usd.format(evidence.amount)}</dd></div>
                </dl></section>}
            </div>
        </div>
    </section>;
}
