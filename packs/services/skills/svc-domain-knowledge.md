---
skill_id: "svc-domain-knowledge"
title: "Services Business Domain Knowledge"
description: "Vocabulary, KPIs, and ERPNext objects relevant to consulting / agency / IT-services firms."
skill_type: "Workflow"
---
# Services Business Domain Knowledge

## Core ERPNext objects

- **Project** — carries `expected_start_date`, `expected_end_date`, `estimated_costing`, `cost_center`, and the computed `gross_margin` and `per_gross_margin`.
- **Task** — the unit of work under a Project; carries `exp_start_date`, `exp_end_date`, `expected_time`, `actual_time`. ERPNext stores no target margin: ask for one.
- **Timesheet / Timesheet Detail** — billable and non-billable time logged against project + activity type.
- **Activity Type / Activity Cost** — the rate card linking employee × activity → billable + cost rates.
- **Sales Invoice (with `is_pos=0`, `project` set)** — invoice tied to a project; supports time-and-material or fixed-fee.
- **Opportunity / Quotation** — pipeline objects; stage progression maps to probability.
- **Contract** — tracks a party's term and fulfilment (`start_date`, `end_date`, `status`). It holds no value or billing schedule: recurring billing is a **Subscription**.

## Key KPIs

- **Utilization %** = billable hours ÷ available hours.
- **Realisation %** = invoiced amount ÷ standard rate × hours billed.
- **Realised margin %** = (revenue − direct cost) ÷ revenue, where direct cost is timesheet cost + sub-contractor expense.
- **DSO (Days Sales Outstanding)** = receivables ÷ (revenue / days in period).
- **Pipeline coverage** = weighted pipeline value ÷ remaining quota.

## Common gotchas

- A consultant might log time against a project not assigned to them — Activity Cost still resolves by employee, not project.
- Fixed-fee projects need explicit revenue recognition (% complete, milestone, or straight-line) — never recognize from invoiced amount alone.
- Subcontractor cost lives in Purchase Invoice with the project link; many reports forget to include this in margin.
