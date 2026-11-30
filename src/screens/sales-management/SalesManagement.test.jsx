import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { lightTheme } from '../../data/index.js';
import SalesManagement from './SalesManagement.jsx';
import { groupOrders, scoped, sum } from './demoData.js';

describe('Sales Management demo', () => {
    it('matches equivalent periods and counts each order once by dealer of record', () => {
        const current = scoped(2026, 'last3', 'ne');
        expect(current).toHaveLength(9);
        expect(scoped(2025, 'last3', 'ne')).toHaveLength(9);
        expect(groupOrders(current, 'dealer').reduce((total, row) => total + row.amount, 0)).toBe(sum(current));
        expect(new Set(current.map(order => order.id)).size).toBe(9);
    });

    it('drills from company to rep, month, dealer and signed order lines', () => {
        render(<SalesManagement theme={lightTheme} />);
        expect(screen.getByText('DEMO DATA')).toBeInTheDocument();
        fireEvent.click(within(screen.getByRole('heading', { name: 'Rep performance' }).parentElement).getByRole('button', { name: /Morgan Ellis/ }));
        expect(screen.getByRole('heading', { name: /Morgan Ellis.*What’s driving/ })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: /^Sep .*in 2026/ }));
        fireEvent.click(screen.getByRole('button', { name: /Assembly Interiors.*1 order/i }));
        fireEvent.click(screen.getByRole('button', { name: /Operations hub.*DEMO-/ }));
        const details = within(screen.getByRole('region', { name: 'Order detail' }));
        expect(details.getByText('Credit line')).toBeInTheDocument();
        expect(details.getByText('-$3,200')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Last 3 months' }));
        expect(screen.queryByRole('region', { name: 'Order detail' })).not.toBeInTheDocument();
    });
    it('switches attribution lenses and clicks through both Orbit paths to the same booked dollars', () => {
        render(<SalesManagement theme={lightTheme}/>);
        const orbit = within(screen.getByRole('region', {name:'Orbit Explorer'}));
        const click = name => fireEvent.click(orbit.getByRole('button',{name}));
        expect(screen.getByRole('link',{name:'Open live Sales Orbit'})).toHaveAttribute('href','https://sales-orbit.jasper-seati-0104.chatgpt.site/reps/');
        click(/Morgan Ellis/);
        click('Sold-to');
        click(/Morgan Ellis/);
        expect(orbit.getByText('Example Contract Purchasing')).toBeInTheDocument();
        click('Dealer of record');
        click(/Morgan Ellis/);
        click(/Assembly Interiors/);
        click(/Healthcare/);
        click(/Example Regional Clinic/);
        click(/Vision/);
        click(/Operations hub.*Booked 2026-09/);
        expect(orbit.getByText('-$3,200.00')).toBeInTheDocument();
        click('Product path');
        click(/Vision/);
        expect(orbit.getAllByText(/of rep bookings/)).toHaveLength(4);
        click(/Morgan Ellis/);
        click(/Operations hub.*Booked 2026-09/);
        expect(orbit.getByText('-$3,200.00')).toBeInTheDocument();
    });

});
