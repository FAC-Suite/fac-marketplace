---
skill_id: "con-safety-incident-types"
title: "Safety Incident Classification"
description: "Standard incident classes (First-Aid / Recordable / LTI) and how to compute TRIR."
skill_type: "Workflow"
---
# Safety Incident Classification

## Categories (most-to-least severe)

- **Fatality** — any incident resulting in loss of life. Always reportable to authorities.
- **Lost-Time Injury (LTI)** — injury causing absence ≥ 1 full shift.
- **Restricted-Work Case (RWC)** — worker returns but on light duty.
- **Medical-Treatment Case (MTC)** — beyond first aid but no time lost.
- **First-Aid Case (FAC)** — minor; no medical professional involved.
- **Near-Miss** — no injury but had potential to cause one. **Track religiously** — leading indicator.

## TRIR (Total Recordable Injury Rate)

```
TRIR = (recordable_injuries × 200,000) / total_man_hours_worked
```

Where 'recordable' = LTI + RWC + MTC. The 200,000 base = 100 workers × 40 hours × 50 weeks (US OSHA convention).

## LTIFR (used in Indian / Australian / UK contexts)

```
LTIFR = (lost_time_injuries × 1,000,000) / total_man_hours_worked
```

## Reporting expectations

- Aggregate LTI/MTC/FAC counts can be public.
- Individual incidents — keep names off any aggregate report unless explicitly authorized.
- Always cross-check man-hours against attendance records; computed rates fall apart with bad denominators.
