---
skill_id: "mfg-domain-knowledge"
title: "Manufacturing Domain Knowledge"
description: "Vocabulary, KPIs, and ERPNext objects relevant to discrete and process manufacturing."
skill_type: "Workflow"
---
# Manufacturing Domain Knowledge

## Core ERPNext objects

- **Item / Item Group / UOM** — the master data spine; a manufactured Item has `is_stock_item=1` and usually `default_bom`.
- **BOM (Bill of Materials)** — recursive: a BOM has child Items, each of which may itself have a BOM. Watch for `is_default` to know which BOM is current.
- **Routing / Operation / Workstation** — the process spine; operations consume time on workstations, and workstations can be grouped by **Plant Floor**. ERPNext has no Work Center doctype: where a user says work center, use Workstation.
- **Work Order** — links a finished Item, a BOM, a routing, and a quantity. Tracks `material_transferred_for_manufacturing`, `produced_qty`, `process_loss_qty`.
- **Stock Entry** — every material movement (issue to WO, manufacture, scrap) is a Stock Entry of a specific `purpose`.
- **Production Plan** — aggregates Sales Orders + Material Requests into Work Orders and PRs.
- **Quality Inspection** — links to Receipts, WO completions, etc.; `status` = Accepted/Rejected.

## Key KPIs

- **OEE = Availability × Performance × Quality.** Availability = run time / planned time; Performance = (ideal cycle × count) / run time; Quality = good count / total count.
- **First-Pass Yield (FPY)** — units that pass inspection on first attempt ÷ total units inspected.
- **Schedule adherence** — WOs completed within ±1 day of planned end ÷ total WOs.
- **Material variance** = (actual qty − BOM qty) × standard rate, summed over consumed components.
- **Capacity utilization** = loaded hours ÷ available hours per workstation per period.

## Common gotchas

- ERPNext's `valuation_rate` is moving-average by default; FIFO requires a setting and changes report logic.
- Sub-assemblies in a multi-level BOM are exploded only when the parent WO is created with `use_multi_level_bom=1`.
- Process loss is captured separately from scrap — check both fields on Work Order.
