---
skill_id: "hc-claim-status-codes"
title: "Insurance Claim Status Reference"
description: "Common status / denial codes seen in Indian and global TPA workflows."
skill_type: "Workflow"
---
# Insurance Claim Status Reference

## Common claim states

- **Submitted** — claim transmitted to TPA.
- **In Review** — TPA medical / coverage check ongoing.
- **Approved** — full or partial approval; check `approved_amount` vs `claimed_amount`.
- **Denied** — rejected with a reason code.
- **Paid** — funds received; reconcile against bank deposit.
- **Resubmitted** — denied claim corrected and resubmitted.

## Frequent denial categories

| Category | Common cause | Typical fix |
| --- | --- | --- |
| Coverage | Service not covered under policy | Pre-auth, plan upgrade, or write-off |
| Documentation | Missing reports / discharge summary | Resubmit with full docs |
| Coding | Procedure / diagnosis code mismatch | Coder review and correction |
| Eligibility | Policy expired or limit exhausted | Patient pay or pre-auth on next admission |
| Duplicate | Repeat submission detected | Cancel duplicate and reference original |

## Aging buckets

- **0-30 days** — normal pipeline.
- **31-60 days** — first follow-up window.
- **61-90 days** — escalation to TPA relationship manager.
- **90+ days** — write-down candidate; many policies disallow claims older than 90 days from discharge.
