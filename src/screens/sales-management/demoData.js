// Fictional, presentation-only fixture. No live OrdersVista records or credentials.
export const COVERAGE = 'Oct 31, 2026';
export const reps = [
    { id: 'ne', name: 'Morgan Ellis', region: 'New England', color: '#406d7e', goal: 5200000 },
    { id: 'gl', name: 'Avery Brooks', region: 'Great Lakes', color: '#5f8879', goal: 7200000 },
    { id: 'sc', name: 'Jordan Reed', region: 'South Central', color: '#a7774b', goal: 5900000 },
    { id: 'se', name: 'Taylor Hayes', region: 'Southeast', color: '#5d7879', goal: 8100000 },
    { id: 'rm', name: 'Riley James', region: 'Mountain', color: '#6b8a78', goal: 7200000 },
    { id: 'pn', name: 'Casey Lane', region: 'Pacific Northwest', color: '#77698d', goal: 6800000 },
];
export const YEAR = 2026;
export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'];
const dealers = ['Northline Workplace','Assembly Interiors','Fieldstone Contract'];
const projects = ['Commons refresh','Operations hub','Administrative offices'];
const verticals = ['Corporate','Healthcare','Higher education'];
const customers = ['Example Municipal Offices','Example Regional Clinic','Customer not identified'];
const series = ['Vision','Anthology','Teekan'];
const season = [72, 85, 77, 93, 106, 97, 104, 110, 98, 126];

export const orders = [2025, 2026].flatMap(year => reps.flatMap((rep, ri) => MONTHS.flatMap((month, mi) =>
    dealers.map((dealer, di) => {
        const subtotal = Math.round((118000 + ri * 15000 + di * 24000) * season[mi] / 100
            * (year === 2025 ? [.93, .87, 1.05, .81, 1.12, .91][ri] : 1) * (1 + ((mi * 7 + ri * 3 + di) % 11 - 5) / 50));
        const credit = mi === 8 && di === 1 ? -3200 : 0;
        return { id: 'DEMO-' + year + '-' + (mi + 1) + '-' + (ri + 1) + (di + 1), rep: rep.id,
            date: year + '-' + String(mi + 1).padStart(2, '0') + '-' + String(8 + di * 5).padStart(2, '0'),
            month, year, monthIndex: mi, dealer, soldTo: di === 0 ? 'Example Contract Purchasing' : dealer,
            project: projects[di], vertical: verticals[di], customer: customers[di], series: series[(mi + di) % series.length],
            amount: subtotal + credit, subtotal, credit };
    }))));
export const sum = list => list.reduce((total, item) => total + item.amount, 0);
export const scoped = (year, period, rep) => orders.filter(o => o.year === year &&
    (period === 'ytd' || (period === 'last3' ? o.monthIndex >= 7 : o.monthIndex === 9)) && (!rep || o.rep === rep));
export function groupOrders(list, field) {
    const groups = new Map();
    for (const order of list) {
        const key = order[field];
        const current = groups.get(key) ?? { name: key, amount: 0, count: 0 };
        current.amount += order.amount;
        current.count++;
        groups.set(key, current);
    }
    return [...groups.values()].sort((a, b) => b.amount - a.amount);
}

export function monthlyPace(list, goal) {
    let running=0;
    return MONTHS.map((_,i)=>{
        running+=sum(list.filter(o=>o.monthIndex===i));
        return goal>0 ? 100*running/goal : 0;
    });
}
export function metrics(current, prior, goal) {
    const bookings=sum(current), earlier=sum(prior);
    return {bookings,goal,pace:goal>0?100*bookings/goal:null,yoy:earlier>0?100*(bookings/earlier-1):null};
}
