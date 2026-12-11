---
skill_id: "retail-sle-query"
title: "Stock Ledger Entry Query Patterns"
description: "Idiomatic ways to derive on-hand, in-transit, and movement totals from SLE in ERPNext."
skill_type: "Workflow"
---
# Stock Ledger Entry Query Patterns

## On-hand qty as of a date

```python
# Sum of (actual_qty) for an item in a warehouse up to and including a date.
frappe.qb.from_("Stock Ledger Entry")
    .where((SLE.item_code == item) & (SLE.warehouse == wh) & (SLE.posting_date <= as_of))
    .select(fn.Sum(SLE.actual_qty))
```

## Movement totals over a window

```python
# Issues = sum of |actual_qty| where actual_qty < 0
# Receipts = sum of actual_qty where actual_qty > 0
# Always restrict by posting_date BETWEEN start AND end.
```

## Common pitfalls

- `actual_qty` is signed: positive for receipts, negative for issues. Don't `abs()` blindly.
- `is_cancelled=1` rows must be filtered out — they exist in older SLE schemas as audit residue.
- For multi-warehouse roll-ups, only sum **leaf** warehouses (where `is_group=0`).
- Fiscal vs calendar period mismatch: ERPNext periods often run April–March; check `Fiscal Year` master.
