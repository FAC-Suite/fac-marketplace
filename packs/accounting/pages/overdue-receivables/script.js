// Overdue sales invoices by age and customer, read-only. Reads Sales Invoice.
const CAP = 1000; // overdue invoices read at most, oldest due date first
const DAY = 864e5;
const today = frappe.datetime.get_today();
const $ = (selector) => root_element.querySelector(selector);

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter((child) => child !== null && child !== undefined && child !== ""));
  return node;
}

// A thin bar. Each part is [share of the track from 0 to 1, class]; later parts draw on top.
function meter(label, ...parts) {
  const track = el("div", "pg-track");
  track.setAttribute("role", "img");
  track.setAttribute("aria-label", label);
  track.title = label;
  for (const [share, className] of parts) {
    const fill = el("span", `pg-fill ${className || ""}`.trim());
    fill.style.width = `${Math.max(0, Math.min(1, share)) * 100}%`;
    track.append(fill);
  }
  return track;
}

// The rows block draws its own search box; it belongs in the page's toolbar, beside the filters.
function takeSearch(host) {
  const head = host.querySelector(".mk-rows-head");
  const input = head?.firstElementChild;
  if (input) head.remove();
  return input || document.createTextNode("");
}

const BANDS = [
  { key: "b30", label: __("1-30 days"), max: 30, tone: "neutral" },
  { key: "b60", label: __("31-60 days"), max: 60, tone: "info" },
  { key: "b90", label: __("61-90 days"), max: 90, tone: "warn" },
  { key: "b90plus", label: __("Over 90 days"), max: Infinity, tone: "danger" },
];
const daysLate = (due) => Math.round((Date.parse(today) - Date.parse(String(due).slice(0, 10))) / DAY);
const bandOf = (days) => BANDS.find((band) => days <= band.max);
const sum = (invoices) => invoices.reduce((total, i) => total + i.outstanding_amount, 0);
// What a customer owes is kept in their account's currency, which may not be the company's.
const money = (amount, party_account_currency) =>
  frappe.format(amount, { fieldtype: "Currency", options: "party_account_currency" }, { inline: true }, { party_account_currency });
const plural = (count, one, many) => (count === 1 ? one : __(many, [count]));
const groupBy = (list, key) => list.reduce((map, item) => ((map[item[key]] ||= []).push(item), map), {});

function invoiceRow(invoice) {
  return {
    title: fac.link("Sales Invoice", invoice.name),
    sub: __("due {0}", [frappe.datetime.str_to_user(invoice.due_date)]),
    values: {
      oldest: __("{0} days", [invoice.days]),
      amount: money(invoice.outstanding_amount, invoice.party_account_currency),
    },
  };
}

function customerRow(invoices) {
  const first = invoices[0];
  const oldest = Math.max(...invoices.map((i) => i.days));
  return {
    title: fac.link("Customer", first.customer, first.customer_name || first.customer),
    values: {
      oldest: { text: __("{0} days", [oldest]), tone: bandOf(oldest).tone },
      amount: money(sum(invoices), first.party_account_currency),
    },
    search: `${first.customer} ${first.customer_name || ""} ${invoices.map((i) => i.name).join(" ")}`,
    expandable: true,
    toggleLabel: plural(invoices.length, __("1 invoice"), "{0} invoices"),
    children: invoices.map(invoiceRow),
    oldest,
  };
}

const customerRows = (invoices) =>
  Object.values(groupBy(invoices, "customer")).map(customerRow).sort((a, b) => b.oldest - a.oldest);

function bandButton(band, invoices, largest, currency, selected, onSelect) {
  const total = sum(invoices);
  const amount = money(total, currency);
  const button = el(
    "button",
    "orx-band",
    el("span", "orx-band-label", band.label),
    meter(`${band.label}: ${amount}`, [largest ? total / largest : 0]),
    el("span", "orx-band-amount", amount),
    el("span", "orx-band-count", plural(invoices.length, __("1 invoice"), "{0} invoices")),
  );
  button.type = "button";
  button.setAttribute("aria-pressed", String(selected === band.key));
  button.addEventListener("click", () => onSelect(selected === band.key ? null : band.key));
  return button;
}

async function draw() {
  const read = await fac.list("Sales Invoice", {
    fields: ["name", "customer", "customer_name", "due_date", "outstanding_amount", "party_account_currency"],
    filters: { docstatus: 1, is_return: 0, outstanding_amount: [">", 0], due_date: ["<", today] },
    order_by: "due_date asc",
    limit: CAP + 1,
  });
  if (read === null) {
    $("#head").textContent = __("You can't read Sales Invoices, so there is nothing to show.");
    return;
  }
  const invoices = read.slice(0, CAP).map((i) => ({ ...i, days: daysLate(i.due_date) }));
  // Amounts are only added up within one currency; the one with most invoices shows first.
  const byCurrency = groupBy(invoices, "party_account_currency");
  const currencies = Object.keys(byCurrency).sort((a, b) => byCurrency[b].length - byCurrency[a].length);
  let currency = currencies[0];
  let selected = null;

  const grid = fac.rows($("#customers"), {
    lead: { label: __("Customer") },
    columns: [
      { key: "oldest", label: __("Oldest"), align: "end" },
      { key: "amount", label: __("Overdue"), align: "end" },
    ],
    rows: [],
    expand: (row) => Promise.resolve(row.children),
    search: __("Search"),
    emptyText: invoices.length ? __("No overdue invoices match.") : __("No overdue invoices."),
  });
  const search = takeSearch($("#customers"));

  function render() {
    const mine = byCurrency[currency] || [];
    const inBand = (key) => mine.filter((i) => bandOf(i.days).key === key);
    const largest = Math.max(0, ...BANDS.map((band) => sum(inBand(band.key))));
    const customers = Object.keys(groupBy(mine, "customer")).length;
    const title = el(
      "div",
      "orx-total",
      el("div", "", el("div", "orx-label", __("Overdue")), el("div", "orx-figure", money(sum(mine), currency))),
      el("div", "orx-counts", `${plural(mine.length, __("1 invoice"), "{0} invoices")} · ${plural(customers, __("1 customer"), "{0} customers")}`),
    );
    if (currencies.length > 1) {
      const select = el("select", "pg-select", ...currencies.map((code) => new Option(code, code, false, code === currency)));
      select.setAttribute("aria-label", __("Currency"));
      select.addEventListener("change", () => {
        currency = select.value;
        selected = null;
        render();
      });
      title.append(select);
    }
    title.append(search);
    const bands = el("div", "orx-bands", ...BANDS.map((band) =>
      bandButton(band, inBand(band.key), largest, currency, selected, (key) => {
        selected = key;
        render();
      })));
    $("#head").replaceChildren(title, bands);
    grid.update(customerRows(selected ? inBand(selected) : mine));
  }

  render();
  $("#note").textContent = [
    __("Submitted invoices past their due date. Pick an age band to see only those invoices."),
    __("Credit notes and unallocated payments are not taken off; the Accounts Receivable report does that."),
    read.length > CAP ? __("Showing the {0} oldest overdue invoices; there are more.", [CAP]) : "",
  ].join(" ");
}

draw();
