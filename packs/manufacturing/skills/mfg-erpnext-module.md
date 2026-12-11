---
skill_id: "mfg-erpnext-module"
title: "ERPNext Manufacturing Module Reference"
description: "Quick reference for the ERPNext doctypes, reports, and dashboards in the Manufacturing module."
skill_type: "Workflow"
---
# ERPNext Manufacturing Module — Quick Reference

## Doctypes (most-used)

| Doctype | Purpose | Key fields |
| --- | --- | --- |
| BOM | Recipe + cost | `item`, `quantity`, `is_default`, `total_cost` |
| Work Order | Production instance | `production_item`, `qty`, `bom_no`, `wip_warehouse`, `fg_warehouse`, `produced_qty` |
| Job Card | Operation execution | `work_order`, `operation`, `workstation`, `time_logs` |
| Production Plan | Demand → orders | `sales_orders`, `material_requests`, `mr_items`, `po_items` |
| Stock Entry | Material movement | `purpose` (Material Issue / Manufacture / Material Transfer for Manufacture / Repack) |
| Quality Inspection | QC record | `inspection_type`, `status`, `quality_inspection_template` |
| Workstation | Machine / cell | `production_capacity`, `holiday_list`, `hour_rate_*` |

## Built-in reports worth knowing

- **Production Analytics** — output, scrap, value by item/period.
- **BOM Variance Report** — planned vs actual material consumption.
- **Work Order Summary** — open/in-progress/completed counts.
- **Downtime Analysis** — Job Card downtime by reason.

## Useful Frappe queries

```python
# All open Work Orders for a finished item
frappe.get_all("Work Order",
    filters={"production_item": item_code, "status": ["in", ["Not Started", "In Process"]]},
    fields=["name", "qty", "produced_qty", "planned_end_date"])
```
