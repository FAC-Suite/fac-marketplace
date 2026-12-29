---
skill_id: "mfg-bom-traversal"
title: "BOM Traversal Helper"
description: "How to recurse a multi-level BOM in ERPNext, including loop detection and version handling."
skill_type: "Workflow"
---
# Multi-level BOM Traversal

## The shape

```
BOM
  └─ BOM Item (child table 'items')
       ├─ item_code
       ├─ qty / stock_qty
       ├─ rate / amount
       └─ bom_no  ← non-empty when this child Item has its own BOM
```

## Recursion algorithm

1. Pull the parent BOM. Walk `items`.
2. For each row, if `bom_no` is set, recurse into that BOM with multiplier = parent multiplier × `stock_qty`.
3. Track a `visited` set of `bom_no` values; if you revisit one, **abort with an error** — the BOM has a cycle.
4. Accumulate leaves (rows with no `bom_no`) into the flat consumption list, multiplied by the cumulative multiplier.

## Pitfalls

- A BOM can have multiple versions; always use `is_default=1` unless explicitly told to use a specific revision.
- Scrap is kept apart from `items`, in `scrap_items` on ERPNext v15 and `secondary_items` on v16 — don't double-count.
- `qty` is in the parent's UOM; `stock_qty` is in stock UOM. Use `stock_qty` when summing for stock checks.
