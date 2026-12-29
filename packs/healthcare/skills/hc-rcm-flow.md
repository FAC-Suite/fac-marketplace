---
skill_id: "hc-rcm-flow"
title: "Revenue Cycle Flow Reference"
description: "Step-by-step flow from patient registration to cash collection."
skill_type: "Workflow"
---
# Revenue Cycle Flow

## Stages

1. **Pre-encounter** — registration, eligibility check, pre-auth where required.
2. **Encounter** — service delivery; clinical documentation captured in Patient Encounter / Inpatient Record.
3. **Charge capture** — services translated to chargeable Items on a Sales Invoice.
4. **Coding & claim build** — diagnosis + procedure codes attached; claim packet generated.
5. **Claim submission** — to TPA / payer; tracked on Insurance Claim where the site has it.
6. **Adjudication** — payer reviews; accepts, partially accepts, or denies.
7. **Posting** — payments and contractual adjustments posted to receivable.
8. **Denial management** — denied claims worked, resubmitted, or written off.
9. **Patient billing** — residual after-insurance amount billed to patient.
10. **Collection / aging** — receivables monitored and escalated.

## Where common breakdowns happen

- **Stage 1**: missed eligibility check → Stage 6 denial.
- **Stage 3**: late charge capture inflates DSO without changing revenue.
- **Stage 4**: code mismatch → highest-volume denial reason.
- **Stage 8**: claims aging past 90 days are usually unrecoverable; track aged buckets.
