// Items below their reorder level, read-only. Reads ERPNext's Stock Projected Qty report, which
// already sets each item's reorder level for a warehouse beside its projected quantity.
const REPORT = "Stock Projected Qty";
const $ = (selector) => root_element.querySelector(selector);
const qty = (value) => frappe.format(value || 0, { fieldtype: "Float" }, { inline: true });

// The report's rows are lists or objects depending on the Frappe version; read both by fieldname.
function rowsOf(result) {
  const names = (result.columns || []).map((c) => (typeof c === "string" ? c.split(":")[0] : c.fieldname));
  return (result.result || [])
    .filter((row) => row && (Array.isArray(row) || row.item_code))
    .map((row) => (Array.isArray(row) ? Object.fromEntries(names.map((n, i) => [n, row[i]])) : row));
}

function stockRow(line) {
  const below = line.shortage_qty > 0;
  const out = (line.actual_qty || 0) <= 0;
  const [text, tone] = out ? [__("Out of stock"), "danger"] : below ? [__("Below level"), "warn"] : [__("OK"), "ok"];
  return {
    title: fac.link("Item", line.item_code, line.item_name || line.item_code),
    sub: fac.link("Warehouse", line.warehouse),
    values: {
      actual: qty(line.actual_qty),
      projected: qty(line.projected_qty),
      level: qty(line.re_order_level),
      short: below ? qty(line.shortage_qty) : "",
      reorder: below ? qty(line.re_order_qty) : "",
      status: { text, tone },
    },
    groups: ["watched", ...(below ? ["below"] : []), ...(out ? ["out"] : [])],
    search: `${line.item_code} ${line.item_name || ""} ${line.warehouse}`,
    shortage: line.shortage_qty || 0,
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
    .sort((a, b) => b.shortage - a.shortage);

  const grid = fac.rows($("#items"), {
    lead: { label: __("Item") },
    columns: [
      { key: "actual", label: __("In stock"), align: "end" },
      { key: "projected", label: __("Projected"), align: "end" },
      { key: "level", label: __("Reorder level"), align: "end" },
      { key: "short", label: __("Short by"), align: "end" },
      { key: "reorder", label: __("Reorder qty"), align: "end" },
      { key: "status", label: __("Status") },
    ],
    rows,
    filter: "below",
    search: __("Search"),
    emptyText: rows.length
      ? __("Nothing is below its reorder level.")
      : __("No item has a reorder level yet. Set one in the Auto re-order section of an Item."),
  });
  const count = (key) => rows.filter((r) => r.groups.includes(key)).length;
  fac.summary($("#tiles"), [
    { key: "below", label: __("Below reorder level"), value: count("below"), tone: "warn" },
    { key: "out", label: __("Out of stock"), value: count("out"), tone: "danger" },
    { key: "watched", label: __("With a reorder level"), value: rows.length, note: __("item and warehouse pairs"), tone: "neutral" },
  ], { onSelect: (key) => grid.setFilter(key) }).select("below");
  $("#rules").textContent = __(
    "Below reorder level: projected quantity (stock on hand plus what is on order, less what is reserved) is under the level set on the item for that warehouse.",
  );
}

draw();
