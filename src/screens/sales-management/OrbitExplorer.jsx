import React, { useMemo, useState } from 'react';
import { ChevronRight, CircleDot, List, RotateCcw } from 'lucide-react';
import { groupOrders, sum } from './demoData.js';

const paths = {
    customers: { label:'Customers', fields:['rep','account','vertical','customer','series'] },
    products: { label:'Products', fields:['series','rep'] },
};
const labels={rep:'Rep groups',account:'Dealer accounts',vertical:'Verticals',customer:'End customers',series:'Product series'};
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const compact=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2});
const pageSize=18;

function Plot({ rows, pick, angle, setAngle }) {
    const max=Math.max(1,...rows.map(r=>r.amount));
    const points=rows.map((r,i)=>{
        const phase=i*2.399963+angle*Math.PI/180;
        const radius=36+Math.sqrt(i/Math.max(rows.length-1,1))*96;
        const depth=Math.cos(phase)*radius;
        return {r, i, x:190+Math.cos(phase)*radius*1.12, y:108+Math.sin(phase)*radius*.52+depth*.23, depth,
            size:Math.max(11,25*Math.sqrt(Math.max(0,r.amount)/max))*(1+depth/750)};
    }).sort((a,b)=>a.depth-b.depth);
    return <div className="sm-orbit-plot">
        <svg viewBox="0 0 380 212" role="img" aria-label="Booking constellation. Use the ranked list for keyboard navigation.">
            <ellipse cx="190" cy="108" rx="151" ry="66" fill="none" stroke="#6d918a" strokeDasharray="2 7" transform="rotate(9 190 108)"/>
            <circle cx="190" cy="108" r="4" fill="#b9e6d7"/>
            {points.map(({r,i,x,y,size})=><g key={r.name}>
                <line x1="190" y1="108" x2={x} y2={y} stroke="#638e86" opacity=".52"/>
                <circle cx={x} cy={y} r={size} className="sm-orbit-dot" onClick={()=>pick(r.name)}><title>{r.name} · {usd.format(r.amount)}</title></circle>
                <text x={x} y={y+4} textAnchor="middle" className="sm-orbit-rank">{i+1}</text>
            </g>)}
        </svg>
        <div className="sm-orbit-controls">
            <label>Rotate view <input type="range" min="0" max="360" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>
            <button type="button" aria-label="Reset Orbit rotation" onClick={()=>setAngle(0)}><RotateCcw size={15} aria-hidden/></button>
        </div>
    </div>;
}
export default function OrbitExplorer({current,company,rep,reps}) {
    const [view,setView]=useState(rep?'customers':'products');
    const [lens,setLens]=useState('dealer');
    const [path,setPath]=useState([]);
    const [find,setFind]=useState('');
    const [page,setPage]=useState(0);
    const [proof,setProof]=useState('');
    const [map,setMap]=useState(()=>typeof window!=='undefined'&&!!window.matchMedia?.('(min-width: 721px)').matches);
    const [angle,setAngle]=useState(0);
    const fields=paths[view].fields.filter(f=>!rep||f!=='rep');
    const rows=useMemo(()=>current.map(o=>({...o,rep:reps.find(r=>r.id===o.rep)?.name??'Unassigned',account:o[lens]})),[current,lens,reps]);
    const here=rows.filter(o=>path.every((p,i)=>o[fields[i]]===p));
    const field=fields[path.length];
    const groups=field?groupOrders(here,field):[];
    const groupTotal=sum(here);
    const seriesName=fields[0]==='series'?path[0]:null;
    const share=(slice,total)=>total>0 ? (100*slice/total).toFixed(1)+'%' : null;
    const productCompanyShare=seriesName?share(sum(company.filter(o=>o.series===seriesName)),sum(company)):null;
    const productRepShare=seriesName&&rep?share(groupTotal,sum(rows)):null;
    const groupShare=g=>view==='products'&&field==='rep'?share(g.amount,sum(rows.filter(o=>o.rep===g.name))):null;
    const matched=groups.filter(g=>g.name.toLowerCase().includes(find.trim().toLowerCase()));
    const count=Math.max(1,Math.ceil(matched.length/pageSize));
    const visible=matched.slice(page*pageSize,(page+1)*pageSize);
    const move=next=>{setPath(next);setFind('');setProof('');setPage(0)};
    const pick=name=>move([...path,name]);
    const evidence=here.find(o=>o.id===proof);
    return <div className="sm-orbit" aria-label="Orbit drilldown" role="region">
        <div className="sm-orbit-toolbar">
            <div className="sm-segment" aria-label="Booking view">{Object.entries(paths).map(([id,p])=><button type="button" key={id}
                aria-pressed={view===id} onClick={()=>{setView(id);move([])}}>{p.label}</button>)}</div>
            {view==='customers'&&field==='account'&&<label className="sm-lens"><span>Account</span><select value={lens} onChange={e=>{setLens(e.target.value);move(path)}} aria-label="Account attribution"><option value="dealer">Dealer of record</option><option value="soldTo">Sold-to</option></select></label>}
            {field&&<button className="sm-orbit-toggle" type="button" aria-pressed={map} onClick={()=>setMap(!map)}>{map?<List size={15} aria-hidden/>:<CircleDot size={15} aria-hidden/>}{map?'List only':'Show Orbit'}</button>}
        </div>
        {path.length>0&&<nav aria-label="Orbit breadcrumbs" className="sm-orbit-breadcrumb"><button type="button" onClick={()=>move([])}>{paths[view].label}</button>{path.map((p,i)=><React.Fragment key={i}>
            <ChevronRight size={13} aria-hidden/>{i===path.length-1?<span aria-current="location">{p}</span>:<button type="button" onClick={()=>move(path.slice(0,i+1))}>{p}</button>}
        </React.Fragment>)}</nav>}
        <div className={'sm-orbit-grid'+(map&&field?' sm-orbit-split':'')}>
            {map&&field&&<Plot rows={visible} pick={pick} angle={angle} setAngle={setAngle}/>}
            <div className="sm-orbit-list">
                <div className="sm-section-head"><h3>{field?labels[field]:'Booked orders'}</h3><small>{usd.format(groupTotal)}{productRepShare?' · '+productRepShare+' of rep':null}{productCompanyShare?' · '+productCompanyShare+' of JSI':null}</small></div>
                {field ? <>
                    {groups.length>6&&<input className="sm-orbit-search" type="search" aria-label="Search current groups" placeholder={'Search '+labels[field].toLowerCase()} value={find} onChange={e=>{setFind(e.target.value);setPage(0)}}/>}
                    {visible.length ? visible.map((g,i)=><button key={g.name} type="button" className="sm-row" onClick={()=>pick(g.name)}>
                        <span className="sm-rank" aria-hidden>{i+1}</span><span><b>{g.name}</b><small>{g.count} {g.count===1?'order':'orders'}{groupShare(g)?' · '+groupShare(g)+' of rep bookings':''}</small></span><span><b>{compact.format(g.amount)}</b></span><ChevronRight size={16} aria-hidden/></button>) : <p>No matching groups.</p>}
                    {count>1&&<div className="sm-orbit-pager"><button type="button" disabled={!page} onClick={()=>setPage(page-1)}>Previous</button><span>{page+1} / {count}</span><button type="button" disabled={page+1>=count} onClick={()=>setPage(page+1)}>Next</button></div>}
                </> : [...here].sort((a,b)=>b.amount-a.amount).map(o=><button key={o.id} type="button" className="sm-row" aria-expanded={proof===o.id} onClick={()=>setProof(proof===o.id?'':o.id)}>
                    <span><b>{o.project}</b><small>{o.id} · Booked {o.date}</small></span><span><b>{usd.format(o.amount)}</b></span><ChevronRight size={16} aria-hidden/></button>)}
                {evidence&&<section className="sm-order" aria-label="Orbit order lines"><h3>{evidence.id} · {evidence.series}</h3><dl>
                    <div><dt>Dealer of record</dt><dd>{evidence.dealer}</dd></div><div><dt>Sold-to</dt><dd>{evidence.soldTo}</dd></div>
                    <div><dt>Product line</dt><dd>{usd.format(evidence.subtotal)}</dd></div>{evidence.credit!==0&&<div><dt>Credit line</dt><dd>{usd.format(evidence.credit)}</dd></div>}
                    <div><dt>Net booked</dt><dd>{usd.format(evidence.amount)}</dd></div>
                </dl></section>}
            </div>
        </div>
    </div>;
}
