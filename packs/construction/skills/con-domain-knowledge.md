---
skill_id: "con-domain-knowledge"
title: "Construction Domain Knowledge"
description: "Vocabulary, KPIs, and ERPNext objects for construction project management."
skill_type: "Workflow"
---
# Construction Domain Knowledge

## Core ERPNext objects

- **Project / Project Task** — WBS-aligned tree; tasks carry `expected_start_date`, `expected_end_date`, `expected_time`, `actual_time`.
- **Timesheet / Activity Cost** — labour tracking with bill / cost rates per role.
- **BOQ items** modelled as a child table on Project or as Items linked via Material Request.
- **Purchase Order / Purchase Receipt / Stock Entry** — material lifecycle on site.
- **Subcontracting Order / Subcontracting Receipt** — for outsourced scopes.
- **Asset / Asset Repair / Asset Movement** — for plant and equipment.
- **Cost Center** — typically site-aligned; project finance rolls up by cost center.

## Earned Value Management vocabulary

| Acronym | Meaning |
| --- | --- |
| BAC | Budget at Completion |
| PV  | Planned Value (= BAC × planned % complete) |
| EV  | Earned Value (= BAC × actual % complete) |
| AC  | Actual Cost incurred to date |
| CV  | Cost Variance = EV − AC (negative = overspending) |
| SV  | Schedule Variance = EV − PV (negative = behind schedule) |
| CPI | Cost Performance Index = EV ÷ AC (>1 good) |
| SPI | Schedule Performance Index = EV ÷ PV (>1 good) |
| EAC | Estimate at Completion |
| ETC | Estimate to Complete |
| VAC | Variance at Completion = BAC − EAC |

## Common pitfalls

- 'Cost to date' must include both PR-received material AND issued material; double-count happens easily.
- Subcontractor invoicing is often milestone-based — recognize cost on milestone certification, not on payment.
- Change orders that haven't been approved by the client are revenue-at-risk, not booked revenue.
