---
skill_id: "acc-erpnext-ledger"
title: "Reading the ERPNext ledger"
description: "The traps when adding up ledger entries, invoices and bank records in ERPNext."
skill_type: "Workflow"
---
# Reading the ERPNext ledger

Read this before adding up any accounting figure. Prefer the standard reports: they already
handle most of what follows.

## Ledger entries

- Ignore cancelled entries (`is_cancelled = 1`).
- Year-end closing posts a **Period Closing Voucher** that empties income and expense
  accounts. Leave those entries out of a profit and loss figure, or a closed year reads as
  zero.
- `is_opening = "Yes"` entries are balances brought in, not activity of the period.
- Drafts have not posted. A balance is debit minus credit, so income shows as negative.

## Receivables and payables

- `outstanding_amount` on an invoice is in the party account's currency, which may not be
  the company currency.
- Adding up invoice outstanding misses unallocated payments and credit notes. Use
  **Accounts Receivable** and **Accounts Payable**, which net them.

## Bank

A Payment Entry or Journal Entry is reconciled when it has a `clearance_date`. A Bank
Transaction shows what is still unmatched in `status` and `unallocated_amount`.

## Closed books

The freeze date is **Accounts Frozen Till Date**, on Accounts Settings in ERPNext 15 and on
the Company in ERPNext 16. An **Accounting Period** can close particular document types as
well. Never post into a closed period; say so instead.
