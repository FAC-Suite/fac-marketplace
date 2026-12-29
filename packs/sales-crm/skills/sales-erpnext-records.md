---
skill_id: "sales-erpnext-records"
title: "How ERPNext records sales"
description: "Where leads, quotations, orders and invoices keep their facts in ERPNext, and the traps when counting them."
skill_type: "Workflow"
---
# How ERPNext records sales

Read this before reporting on pipeline, orders or revenue.

## The chain

Lead → Opportunity → Quotation → Sales Order → Delivery Note → Sales Invoice. Any step can be
skipped, so do not assume every order had a quotation.

If the separate Frappe CRM app is installed and the team works in it, their pipeline is in
**CRM Lead** and **CRM Deal**, not in Lead and Opportunity. Ask which one they use when both
hold records.

## What counts

- Quotation, Sales Order, Delivery Note and Sales Invoice count only when submitted
  (`docstatus = 1`). Lead and Opportunity are never submitted.
- Quotation has no `customer` field. It has `quotation_to` (Customer, Lead and so on) and
  `party_name`. Opportunity uses `opportunity_from` and `party_name`.
- A quotation turns **Expired** after `valid_till` only when no order was made from it. One
  still marked Open may already be past that date, so check the date too.
- Pending delivery excludes Sales Orders that are **Closed** or **On Hold**. A Closed order
  may show less than 100% delivered and still owe nothing.

## Amounts

- `base_` fields are in company currency. `grand_total` and `net_total` are in the
  customer's currency. Never add them across currencies.
- `base_net_total` is before tax, `base_grand_total` includes it. Say which you used.
- Credit notes are Sales Invoices with `is_return = 1` and negative amounts. Keep them in
  revenue totals, and leave them out of invoice counts and "last bought" dates. The
  Inactive Customers report on ERPNext 15 counts one as a purchase, so check the date.
- Invoices with `is_opening = "Yes"` are balances brought in from the old system, not sales
  of this period.

## Who sold it

Salespeople are rows in the order's or invoice's **Sales Team** table, each with a share in
`allocated_percentage`. The record's owner is whoever typed it in. Use the report
**Sales Person-wise Transaction Summary**.

## Reports that already answer it

Sales Analytics, Sales Order Analysis, Inactive Customers, Sales Person-wise Transaction
Summary, Lost Quotations, Lost Opportunity. Prefer them to adding up documents yourself,
and check a report's filters before running it.
