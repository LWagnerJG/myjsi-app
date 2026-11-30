# Sales Management release notes

- Regular MyJSI navigation and landing content are unchanged. With `VITE_SALES_MANAGEMENT_DEMO=true`, the profile menu exposes Admin Mode, which reveals Sales Management. The switch is presentation state, not authentication. It resets on refresh.
- The embedded Overview and Orbit Explorer are deliberately fixture-only. The live link opens the existing workspace-authenticated Sales Orbit separately without changing its permissions. This app does not proxy, cache, or embed its data.
- Overview shows matched periods, booking trends, goal progress and the order behind a group. The Customer path is Rep Group → Account → Vertical → End Customer → Series → Booked Order, with one lens per line (sold-to or dealer of record). Product path is Series → Rep Group → Booked Order, with rep and company mix. The list and constellation use the same results. Mobile defaults to the list.
- Keep the demo flag off if the deployment is intended to be live-data-only. Never put OrdersVista rows, snapshots, backend credentials or signed links in Git or client assets.

## Gate for native live data

Use a workspace-approved, read-only backend for OrdersVista and a reviewed leadership allowlist enforced on every server request. A valid workspace session alone is not proof of a sales role. Return no private data when permissions or source health cannot be verified. Do not use a client-provided role or a client-side UI switch to authorize access. Keep the live feed private, avoid shared browser or CDN caching of responses, and use the same approved reporting dataset for any future plugin.

Before wiring that feed into MyJSI, reconcile like-for-like signed bookings against the existing report: booking-date window, freshness, brand scope, line/status rules, rep roster and unassigned handling, and explicit DOR attribution. Negative and zero lines stay in the evidence; don't manufacture SPIFF or named end customers. Show each view's period and source timestamp. Require a matching company closed-period control and a rep-to-account-to-line trace before promotion of the data release. User discovery through live link does not count as a native OrdersVista connection.

## Verification

`npm test -- --run` and `VITE_SALES_MANAGEMENT_DEMO=true npm run build`. In an enabled preview test both desktop and mobile: direct Sales Management route before enabling the switch returns home; mode on adds only the tab; both Orbit paths reach signed order lines; mode off returns home; live link requires the existing site's workspace permissions.
