// Overdue sales invoices by customer, read-only. Reads Sales Invoice.
const CAP = 1000; // overdue invoices read at most, oldest due date first
const DAY = 864e5;
const today = frappe.datetime.get_today();
const $ = (selector) => root_element.querySelector(selector);
const BUCKETS = [
  { key: "b30", label: __("1-30 days"), max: 30, tone: "neutral" },
  { key: "b60", label: __("31-60 days"), max: 60, tone: "info" },
  { key: "b90", label: __("61-90 days"), max: 90, tone: "warn" },
  { key: "b90plus", label: __("Over 90 days"), max: Infinity, tone: "danger" },
];
const daysLate = (due) => Math.round((Date.parse(today) - Date.parse(String(due).slice(0, 10))) / DAY);
const bucketOf = (days) => BUCKETS.find((b) => days <= b.max);
// Amounts are summed only within one currency; a customer billed in two currencies gets a row for each.
const money = (amount, currency) =>
  frappe.format(amount, { fieldtype: "Currency", options: "currency" }, { inline: true }, { currency });

function invoiceRow(invoice) {
  const bucket = bucketOf(invoice.days);
  return {
    title: fac.link("Sales Invoice", invoice.name),
    values: {
      count: __("due {0}", [frappe.datetime.str_to_user(invoice.due_date)]),
      oldest: __("{0} days", [invoice.days]),
      amount: money(invoice.outstanding_amount, invoice.currency),
      bucket: { text: bucket.label, tone: bucket.tone },
    },
  };
}

function customerRow(invoices, showCurrency) {
  const first = invoices[0];
  const oldest = Math.max(...invoices.map((i) => i.days));
  const bucket = bucketOf(oldest);
  const total = invoices.reduce((sum, i) => sum + i.outstanding_amount, 0);
  return {
    title: fac.link("Customer", first.customer, first.customer_name || first.customer),
    sub: showCurrency ? first.currency : "",
    values: {
      count: invoices.length === 1 ? __("1 invoice") : __("{0} invoices", [invoices.length]),
      oldest: __("{0} days", [oldest]),
      amount: money(total, first.currency),
      bucket: { text: bucket.label, tone: bucket.tone },
    },
    groups: ["all", ...new Set(invoices.map((i) => bucketOf(i.days).key))],
    search: `${first.customer} ${first.customer_name || ""} ${invoices.map((i) => i.name).join(" ")}`,
    expandable: true,
    toggleLabel: __("Invoices"),
    children: invoices.map(invoiceRow),
    oldest,
  };
}

async function draw() {
  const read = await fac.list("Sales Invoice", {
    fields: ["name", "customer", "customer_name", "due_date", "outstanding_amount", "currency"],
    filters: { docstatus: 1, is_return: 0, outstanding_amount: [">", 0], due_date: ["<", today] },
    order_by: "due_date asc",
    limit: CAP + 1,
  });
  if (read === null) {
    $("#customers").textContent = __("You can't read Sales Invoices, so there is nothing to show.");
    return;
  }
  const invoices = read.slice(0, CAP).map((i) => ({ ...i, days: daysLate(i.due_date) }));
  const groups = invoices.reduce((map, i) => {
    (map[`${i.customer}|${i.currency}`] ||= []).push(i);
    return map;
  }, {});
  const currencies = new Set(invoices.map((i) => i.currency));
  const rows = Object.values(groups)
    .map((list) => customerRow(list, currencies.size > 1))
    .sort((a, b) => b.oldest - a.oldest);

  const grid = fac.rows($("#customers"), {
    lead: { label: __("Customer") },
    columns: [
      { key: "count", label: __("Invoices") },
      { key: "oldest", label: __("Days overdue"), align: "end" },
      { key: "amount", label: __("Outstanding"), align: "end" },
      { key: "bucket", label: __("Age") },
    ],
    rows,
    expand: (row) => Promise.resolve(row.children),
    search: __("Search"),
    emptyText: __("No overdue invoices."),
  });
  const count = (key) => invoices.filter((i) => bucketOf(i.days).key === key).length;
  fac.summary($("#tiles"), [
    { key: "all", label: __("Overdue invoices"), value: invoices.length, note: rows.length === 1 ? __("1 customer") : __("{0} customers", [rows.length]), tone: "neutral" },
    ...BUCKETS.map((b) => ({ key: b.key, label: b.label, value: count(b.key), tone: b.tone })),
  ], { onSelect: (key) => grid.setFilter(key) });
  $("#rules").textContent = __(
    "Submitted invoices with an outstanding amount past their due date. Tiles count invoices; picking one shows the customers who owe them. Totals add up invoices in one currency only.",
  );
  $("#cap").textContent = read.length > CAP
    ? __("Showing the {0} oldest overdue invoices; there are more.", [CAP])
    : __("Reads up to {0} overdue invoices.", [CAP]);
}

draw();
