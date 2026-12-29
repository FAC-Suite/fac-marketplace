---
skill_id: "hr-frappe-records"
title: "How Frappe HR records people, leave and pay"
description: "Where Frappe HR keeps leave balances, attendance, salary and claims, the traps when reading them, and what to keep private."
skill_type: "Workflow"
---
# How Frappe HR records people, leave and pay

Read this before reporting on employees, leave, attendance or payroll.

## Employees

Status is Active, Inactive, Suspended or Left. Count joiners by `date_of_joining` and
leavers by `relieving_date`, never by when the record was edited.

## Leave

- A **Leave Allocation** is what was granted, not what is left. The balance comes from the
  leave ledger: use the **Employee Leave Balance** report.
- A request that is still Open has not been approved and has not reduced the balance.
  Approved leave is submitted (`docstatus = 1`) with status Approved.

## Attendance

- Count submitted records only. Statuses are Present, Absent, On Leave, Half Day and Work
  From Home. A Half Day records the other half in `half_day_status`.
- A day with no record is not an absence. It may be a holiday, a weekly off, or a day
  nobody marked. Check the employee's Holiday List before saying someone was missing.

## Pay

- A Salary Slip counts when submitted. Status Withheld means it was not paid out.
- `net_pay` is in the employee's currency, `base_net_pay` in company currency.
- `payment_days` and `leave_without_pay` explain most month-to-month differences.

## Expense claims

`approval_status` is the approver's decision and `status` is where payment stands. Compare
`total_sanctioned_amount` with `total_claimed_amount`.

## Privacy

Salaries, leave reasons and claim details are private. Report totals by default. Name
individual figures only when the person asks for them and may see them, and never guess at
why someone was away.
