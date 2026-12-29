---
skill_id: "pur-erpnext-records"
title: "How ERPNext records buying"
description: "Where requests, purchase orders, receipts and supplier bills keep their facts, and the traps when comparing them."
skill_type: "Workflow"
---
# How ERPNext records buying

Read this before reporting on orders, deliveries or prices.

## The chain

Material Request (type Purchase) → Request for Quotation → Supplier Quotation → Purchase
Order → Purchase Receipt → Purchase Invoice. Steps can be skipped. A Purchase Invoice with
**Update Stock** receives the goods itself, so a missing Purchase Receipt does not mean
nothing arrived. Read `received_qty` on the order line.

## What counts

- Count submitted documents only (`docstatus = 1`).
- An open order is not Closed, On Hold or Completed and has `per_received` below 100.
- The **Purchase Order Analysis** report still lists Closed orders, and on ERPNext 15 they
  show a pending quantity. Nothing more is expected on those, so remove them.
- The date to measure lateness against is **Required By** (`schedule_date`) on the line.
- A purchase request is still waiting when it is Pending or Partially Ordered. A Stopped one
  is not.
- A return is a Purchase Receipt or Invoice with `is_return = 1` and negative quantities.

## Prices

- `base_rate` is in company currency. `rate` is in the supplier's currency.
- Lines can use different units. Compare `base_rate / conversion_factor`, the price per
  stock unit.

## Holds

A supplier with `on_hold` set is blocked according to `hold_type`: All, Invoices or
Payments, until `release_date`. A Purchase Invoice can be on hold on its own too.

## Reports that already answer it

Purchase Order Analysis, Requested Items to Order and Receive, Supplier Quotation
Comparison, Item-wise Purchase History, Received Items To Be Billed, Procurement Tracker,
Accounts Payable. Check a report's filters before running it.
