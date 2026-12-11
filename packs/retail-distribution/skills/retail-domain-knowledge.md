---
skill_id: "retail-domain-knowledge"
title: "Retail & Distribution Domain Knowledge"
description: "Vocabulary, KPIs, and ERPNext objects relevant to multi-warehouse retail and distribution."
skill_type: "Workflow"
---
# Retail & Distribution Domain Knowledge

## Core ERPNext objects

- **Item** with `is_stock_item=1`, often grouped via Item Group hierarchy.
- **Warehouse** — tree-structured; track on-hand at the leaf level.
- **Stock Ledger Entry (SLE)** — every movement; the source of truth for qty and valuation.
- **Sales Invoice / Delivery Note / Sales Order** — demand pipeline.
- **Purchase Receipt / Purchase Order / Material Request** — supply pipeline.
- **Customer / Customer Group / Territory** — segmentation hierarchy.
- **Price List + Item Price** — multi-currency / multi-channel pricing.

## Key KPIs

- **Inventory turnover** = COGS ÷ avg inventory; **days of inventory** = 365 ÷ turnover.
- **Sell-through %** = units sold ÷ units received in a window.
- **Gross margin %** = (revenue − COGS) ÷ revenue, after returns and discounts.
- **Stock-out rate** = SKUs at zero qty in the assortment ÷ total SKUs in the assortment.
- **Aging buckets** — capital tied up in 90+ day inventory is the leading write-down signal.

## Common gotchas

- Returns flow as negative Sales Invoice or Stock Entry; don't double-count.
- Item valuation uses moving-average by default — recent receipts at higher cost will inflate margin reports until the lower-cost stock is consumed.
- Multi-warehouse setups: always specify a warehouse filter or sum across all leaf warehouses, never a parent warehouse name (which is non-stock).
