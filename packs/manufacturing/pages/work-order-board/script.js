// Open work orders, read-only. Reads Work Order only.
const CAP = 200; // open work orders read at most, earliest planned start first
const OPEN = ["Not Started", "In Process", "Stopped", "Stock Reserved", "Stock Partially Reserved"];
const today = frappe.datetime.get_today();
const $ = (selector) => root_element.querySelector(selector);

const dueOf = (wo) => wo.expected_delivery_date || wo.planned_end_date || null;
const dateOnly = (value) => (value ? String(value).slice(0, 10) : null);
const isLate = (wo) => Boolean(dueOf(wo)) && dateOnly(dueOf(wo)) < today;
const stateOf = (wo) => (wo.status === "Stopped" ? "stopped" : wo.status === "In Process" ? "in_process" : "not_started");
const STATE_LABEL = {
  stopped: [__("Stopped"), "danger"],
  in_process: [__("In process"), "info"],
  not_started: [__("Not started"), "neutral"],
};

function orderRow(wo) {
  const state = stateOf(wo);
  const late = isLate(wo);
  const pct = wo.qty ? Math.min(100, Math.round((100 * (wo.produced_qty || 0)) / wo.qty)) : 0;
  const [text, tone] = late && state !== "stopped" ? [__("Late"), "danger"] : STATE_LABEL[state];
  const due = dueOf(wo);
  return {
    title: fac.link("Work Order", wo.name),
    sub: fac.link("Item", wo.production_item, wo.item_name || wo.production_item),
    values: {
      done: { text: `${pct}%`, sub: __("{0} of {1}", [frappe.format(wo.produced_qty || 0, { fieldtype: "Float" }, { inline: true }), frappe.format(wo.qty, { fieldtype: "Float" }, { inline: true })]) },
      due: due ? frappe.datetime.str_to_user(dateOnly(due)) : __("No date"),
      status: { text, tone },
    },
    groups: ["open", state, ...(late ? ["late"] : [])],
    search: `${wo.name} ${wo.production_item} ${wo.item_name || ""}`,
    due: dateOnly(due) || "9999-12-31",
  };
}

async function draw() {
  const read = await fac.list("Work Order", {
    fields: ["name", "production_item", "item_name", "qty", "produced_qty", "status",
      "planned_start_date", "expected_delivery_date", "planned_end_date"],
    filters: { docstatus: 1, status: ["in", OPEN] },
    order_by: "planned_start_date asc",
    limit: CAP + 1,
  });
  if (read === null) {
    $("#orders").textContent = __("You can't read Work Orders, so there is nothing to show.");
    return;
  }
  // Late orders first, then by due date.
  const rows = read.slice(0, CAP).map(orderRow)
    .sort((a, b) => Number(b.groups.includes("late")) - Number(a.groups.includes("late")) || a.due.localeCompare(b.due));
  const grid = fac.rows($("#orders"), {
    lead: { label: __("Work order") },
    columns: [
      { key: "done", label: __("Produced"), align: "end" },
      { key: "due", label: __("Due") },
      { key: "status", label: __("Status") },
    ],
    rows,
    search: __("Search"),
    emptyText: __("No open work orders."),
  });
  const count = (key) => rows.filter((r) => r.groups.includes(key)).length;
  fac.summary($("#tiles"), [
    { key: "open", label: __("Open"), value: rows.length, tone: "neutral" },
    { key: "late", label: __("Late"), value: count("late"), note: __("past due date"), tone: "danger" },
    { key: "in_process", label: __("In process"), value: count("in_process"), tone: "info" },
    { key: "not_started", label: __("Not started"), value: count("not_started"), tone: "neutral" },
    { key: "stopped", label: __("Stopped"), value: count("stopped"), tone: "warn" },
  ], { onSelect: (key) => grid.setFilter(key) });
  $("#rules").textContent = __(
    "Late: the expected delivery date (or planned end date) has passed. A late order is also counted under its own status.",
  );
  $("#cap").textContent = read.length > CAP
    ? __("Showing the first {0} open work orders by planned start; more are open.", [CAP])
    : __("Reads up to {0} open work orders.", [CAP]);
}

draw();
