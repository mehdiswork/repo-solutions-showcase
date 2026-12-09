# Repo Solutions

Repo Solutions coordinates vehicle recovery cases across dispatchers, field agents, drivers, locksmiths, and administrators. The product brings case assignment, delivery milestones, release fees, and payroll tracking into a mobile app and an operations dashboard.

This showcase includes source files from the React Native and Expo app, the Next.js dashboard, and the Node.js backend. A local demo uses fictional cases to exercise the copied workflow logic across all three layers.

| Source | What it shows |
| --- | --- |
| `backend/` | Case type rules, release pricing, expense reporting, and payroll week and shift calculations |
| `nrs_dashboard/` | Case milestones, pricing and payroll presentation, and company-local date formatting |
| `repo/` | Mobile case cards and payroll history, status and vehicle display helpers, and quote entry logic |
| `demo/` | Synthetic dispatch cases and a runnable local example |

## Run the demo

Use Node.js 24 or later. The demo and tests use Node.js built-ins, so they run without any package installation or credentials.

```bash
npm run demo
npm test
```

The demo prints each fictional case's mobile display status, dashboard milestones, and calculated fees. It also shows a sample weekly payroll window and the payable duration of a shift with a break.

The mobile and dashboard components are source excerpts for review. The production services, operational records, credentials, deployment configuration, and Git history are outside this showcase.
