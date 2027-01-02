// Items against their reorder level, read-only. Reads ERPNext's Stock Projected Qty report, which
// already sets each item's reorder level for a warehouse beside its projected quantity.
const REPORT = "Stock Projected Qty";
const $ = (selector) => root_element.querySelector(selector);

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter((child) => child !== null && child !== undefined && child !== ""));
  return node;
}

// Filter buttons with their counts; the pressed one is the filter in use.
function chips(host, items, selected, onSelect) {
  host.replaceChildren(...items.map((item) => {
    const button = el("button", "pg-chip", el("strong", "", String(item.value)), ` ${item.label}`);
    button.type = "button";
    button.setAttribute("aria-pressed", String(item.key === selected));
    button.addEventListener("click", () => onSelect(item.key));
    return button;
  }));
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

const qty = (value) => frappe.format(value || 0, { fieldtype: "Float" }, { inline: true });

// The report's rows are lists or objects depending on the Frappe version; read both by fieldname.
function rowsOf(result) {
  const names = (result.columns || []).map((c) => (typeof c === "string" ? c.split(":")[0] : c.fieldname));
  return (result.result || [])
    .filter((row) => row && (Array.isArray(row) || row.item_code))
    .map((row) => (Array.isArray(row) ? Object.fromEntries(names.map((n, i) => [n, row[i]])) : row));
}

// Solid: on hand. Faded: what the projected quantity adds once open orders arrive.
function stockMeter(line) {
  const label = __("{0} in stock, {1} projected, level {2}", [qty(line.actual_qty), qty(line.projected_qty), qty(line.re_order_level)]);
  const bar = meter(
    label,
    [line.projected_qty / line.re_order_level, "is-coming"],
    [line.actual_qty / line.re_order_level, line.actual_qty <= 0 ? "is-danger" : ""],
  );
  return el("div", "pg-meter", bar, el("small", "", __("{0} of {1}", [qty(line.actual_qty), qty(line.re_order_level)])));
}

function stockRow(line) {
  const below = line.shortage_qty > 0;
  const out = (line.actual_qty || 0) <= 0;
  const [text, tone] = out ? [__("Out of stock"), "danger"] : below ? [__("Below level"), "warn"] : [__("OK"), "ok"];
  return {
    title: fac.link("Item", line.item_code, line.item_name || line.item_code),
    sub: fac.link("Warehouse", line.warehouse),
    values: {
      stock: stockMeter(line),
      projected: qty(line.projected_qty),
      short: below ? qty(line.shortage_qty) : "",
      reorder: below ? qty(line.re_order_qty) : "",
      status: { text, tone },
    },
    groups: ["watched", ...(below ? ["below"] : []), ...(out ? ["out"] : [])],
    search: `${line.item_code} ${line.item_name || ""} ${line.warehouse}`,
    warehouse: line.warehouse,
    urgency: (line.shortage_qty || 0) / line.re_order_level,
  };
}

async function draw() {
  // A viewer without the report's roles is refused quietly; any other failure is reported.
  const reply = await frappe.call({
    method: "frappe.desk.query_report.run", type: "GET", quiet_refusal: true,
    args: { report_name: REPORT, filters: {} },
  }).catch((error) => {
    if (error.status === 403) return null;
    throw error;
  });
  if (reply === null) {
    $("#items").textContent = __("You can't run the {0} report, so there is nothing to show.", [__(REPORT)]);
    return;
  }
  const rows = rowsOf(reply.message || {})
    // The report ends with a Total row, which has no warehouse.
    .filter((line) => line.warehouse && line.re_order_level > 0)
    .map(stockRow)
    .sort((a, b) => b.urgency - a.urgency);
  // Start on what needs ordering; when nothing does, on everything watched.
  let filter = rows.some((row) => row.groups.includes("below")) ? "below" : "watched";
  let warehouse = "";

  const grid = fac.rows($("#items"), {
    lead: { label: __("Item") },
    columns: [
      { key: "stock", label: __("Stock against level") },
      { key: "projected", label: __("Projected"), align: "end" },
      { key: "short", label: __("Short by"), align: "end" },
      { key: "reorder", label: __("Reorder qty"), align: "end" },
      { key: "status", label: __("Status") },
    ],
    rows: [],
    search: __("Search"),
    emptyText: rows.length
      ? __("No items match.")
      : __("Nothing to watch yet. An item shows here once it has a reorder level (Auto re-order section of the Item) and a stock transaction in that warehouse."),
  });
  $("#tools").prepend(takeSearch($("#items")));

  function render() {
    const here = warehouse ? rows.filter((row) => row.warehouse === warehouse) : rows;
    const count = (key) => here.filter((row) => row.groups.includes(key)).length;
    chips($("#filters"), [
      { key: "below", label: __("below level"), value: count("below") },
      { key: "out", label: __("out of stock"), value: count("out") },
      { key: "watched", label: __("watched"), value: here.length },
    ], filter, (key) => {
      filter = key;
      render();
    });
    grid.update(here.filter((row) => row.groups.includes(filter)));
  }

  const select = $("#warehouse");
  select.setAttribute("aria-label", __("Warehouse"));
  select.append(new Option(__("All warehouses"), ""), ...[...new Set(rows.map((row) => row.warehouse))].sort().map((name) => new Option(name, name)));
  select.addEventListener("change", () => {
    warehouse = select.value;
    render();
  });
  render();
  $("#note").textContent = __(
    "Solid bar: stock on hand. Faded: what is projected once open orders arrive, less what is reserved. Below level means the projected quantity is under the reorder level set on the item. An item with no stock transaction yet is not listed.",
  );
}

draw();
