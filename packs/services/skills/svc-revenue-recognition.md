---
skill_id: "svc-revenue-recognition"
title: "Revenue Recognition Patterns"
description: "When to use straight-line, milestone, % complete, or as-billed for services revenue."
skill_type: "Workflow"
---
# Revenue Recognition Patterns

## When the contract is **time & material**

Recognize at the point of invoicing — the invoice equals delivered value. ERPNext: link Sales Invoice to the Project; the timesheet rows are the substantiation.

## When the contract is **fixed fee**

Pick one of:

- **% complete**: recognize revenue = total contract value × (cost incurred ÷ total estimated cost). Standard for long engagements.
- **Milestone**: each milestone has a fixed % of contract value; recognize on milestone acceptance.
- **Straight-line**: contract value ÷ contract days, recognized daily. Common for retainers.

Never recognize fixed-fee revenue from billing schedule alone — billing schedule is a cash event, not a delivery event.

## Unbilled WIP

```
unbilled_wip = recognised_revenue − billed_revenue
```

Should be reviewed monthly. WIP > 60 days old is a billing or scoping problem, not an accounting one.

## Deferred revenue

```
deferred = billed_revenue − recognised_revenue
```

Common with prepaid retainers. Should clear within the contract term.
