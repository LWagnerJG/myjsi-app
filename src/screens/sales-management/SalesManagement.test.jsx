import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { lightTheme } from '../../data/index.js';
import SalesManagement from './SalesManagement.jsx';
import { groupOrders, metrics, monthlyPace, orders, reps, sum } from './demoData.js';

describe('Sales Management', () => {
    it('computes company pace as net booked over total goals, and matches YoY windows', ()=>{
        const current=orders.filter(o=>o.year===2026), prior=orders.filter(o=>o.year===2025);
        const goal=reps.reduce((total,r)=>total+r.goal,0);
        const model=metrics(current,prior,goal);
        expect(current).toHaveLength(prior.length);
        expect(groupOrders(current,'dealer').reduce((t,g)=>t+g.amount,0)).toBe(sum(current));
        expect(monthlyPace(current,goal).at(-1)).toBeCloseTo(model.pace);
        expect(model.yoy).toBeCloseTo(100*(sum(current)/sum(prior)-1));
        expect(new Set(current.map(o=>o.id)).size).toBe(current.length);
    });
    it('compares a selected rep with JSI while making month a drilldown-only filter', ()=>{
        render(<SalesManagement theme={lightTheme}/>);
        expect(screen.getByText('Sample data')).toBeInTheDocument();
        expect(screen.queryByRole('link',{name:/live sales orbit/i})).not.toBeInTheDocument();
        expect(screen.getByRole('img',{name:/oct: jsi.*2025 at same goal/i})).toBeInTheDocument();
        fireEvent.click(within(screen.getByRole('region',{name:'Rep groups'})).getByRole('button',{name:/Morgan Ellis/}));
        expect(screen.getByRole('combobox',{name:'Rep group'})).toHaveValue('ne');
        expect(screen.getByRole('img',{name:/oct: morgan ellis.*jsi overall/i})).toBeInTheDocument();
        const ytd=screen.getByLabelText('Year to date metrics').textContent;
        fireEvent.click(screen.getByRole('button',{name:/Sep bookings:/}));
        expect(screen.getByText(/Morgan Ellis · Sep 2026 ·/)).toBeInTheDocument();
        expect(screen.getByLabelText('Year to date metrics').textContent).toBe(ytd);
        fireEvent.click(screen.getByRole('button',{name:'Clear month'}));
        expect(screen.getByText(/Morgan Ellis · Jan–Oct 2026 ·/)).toBeInTheDocument();
    });
    it('supports customer and product drilldowns with the same signed order evidence',()=>{
        render(<SalesManagement theme={lightTheme}/>);
        fireEvent.change(screen.getByRole('combobox',{name:'Rep group'}),{target:{value:'ne'}});
        fireEvent.click(screen.getByRole('button',{name:/Sep bookings:/}));
        const orbit=within(screen.getByRole('region',{name:'Orbit drilldown'}));
        const click=name=>fireEvent.click(orbit.getByRole('button',{name}));
        fireEvent.change(orbit.getByRole('combobox',{name:'Account attribution'}),{target:{value:'soldTo'}});
        expect(orbit.getByText('Example Contract Purchasing')).toBeInTheDocument();
        fireEvent.change(orbit.getByRole('combobox',{name:'Account attribution'}),{target:{value:'dealer'}});
        expect(orbit.getByText('Northline Workplace')).toBeInTheDocument();
        click(/Assembly Interiors/);click(/Healthcare/);click(/Example Regional Clinic/);click(/Vision/);click(/Operations hub/);
        expect(within(orbit.getByRole('region',{name:'Orbit order lines'})).getByText('-$3,200.00')).toBeInTheDocument();
        click('Products');click(/Vision/);
        expect(orbit.getByText(/of rep.*of JSI/)).toBeInTheDocument();
        click(/Operations hub/);
        expect(orbit.getByText('-$3,200.00')).toBeInTheDocument();
    });
});
