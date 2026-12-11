---
skill_id: "retail-reorder-policy"
title: "Reorder Policy Cheatsheet"
description: "Common reorder-point and EOQ formulas with worked examples."
skill_type: "Workflow"
---
# Reorder Policy Cheatsheet

## Reorder point (ROP)

```
ROP = (avg daily demand × lead time in days) + safety stock
```

Safety stock formulas:

- **Fixed % of lead-time demand**: `safety = 0.2 × avg_daily_demand × lead_time` (simple, common at low SKU count).
- **Service-level based**: `safety = Z × σ_demand × √lead_time` where Z is the service-level multiplier (1.65 for 95%, 2.33 for 99%).

## Economic order quantity (EOQ)

```
EOQ = √(2 × D × S / H)
```

Where D = annual demand (units), S = ordering cost per order, H = annual holding cost per unit.

## Min-Max policy (ERPNext default)

- `Min order qty` and `Reorder level` on Item master, plus `Reorder qty`.
- ERPNext's auto-MRP raises a Material Request when projected qty drops below Reorder Level, requesting Reorder Qty units.

## Worked example

Avg daily demand = 12 units, lead time = 7 days, service level 95%.
σ daily demand (last 30 days) = 4 units. Z(95%) = 1.65.
Safety stock = 1.65 × 4 × √7 = ~17 units.
ROP = (12 × 7) + 17 = **101 units**.
