# MyJSI Sales Management

Enable the sample-only page with `VITE_SALES_MANAGEMENT_DEMO=true`. Admin Mode adds the Sales Management tab without altering regular MyJSI navigation. This UI toggle is not authentication. No signed links, private sales rows or data-source credentials are provided.

The company view opens to YTD bookings, comparable YoY change and annual goal progress. The benchmark is the prior year at the same goal. Pick a rep and the chart compares cumulative progress against JSI, with each scoped to its own annual target. Months filter the Orbit drilldown only, leaving the headline metrics YTD.

Orbit shows the same ranked records as either a list or constellation. Customers drill through rep, account, vertical, end customer, series and order lines. Select either dealer-of-record or sold-to, never both in the same lens. Products drill through series and reps, then to orders. Selected rep views skip redundant rep drill levels. Orders show signed credits.

`npm test -- --run`. Build with `VITE_SALES_MANAGEMENT_DEMO=true npm run build`. Production numbers would require a separate read-only OrdersVista backend, reconciled reporting definitions and server-enforced access.
