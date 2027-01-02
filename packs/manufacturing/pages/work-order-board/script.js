// Open work orders as a board, read-only. Reads Work Order only.
const CAP = 500; // open work orders read at most, earliest planned start first
const SHOWN = 20; // cards a column shows before "Show all"
const DAY = 864e5;
const today = frappe.datetime.get_today();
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

const COLUMNS = [
  { key: "not_started", label: __("Not started"), statuses: ["Not Started", "Stock Reserved", "Stock Partially Reserved"] },
  { key: "in_process", label: __("In process"), statuses: ["In Process"] },
  { key: "stopped", label: __("Stopped"), statuses: ["Stopped"] },
];
const qty = (value) => frappe.format(value || 0, { fieldtype: "Float" }, { inline: true });
const dateOnly = (value) => (value ? String(value).slice(0, 10) : null);
const daysFromToday = (date) => Math.round((Date.parse(date) - Date.parse(today)) / DAY);

function toCard(wo) {
  const due = dateOnly(wo.expected_delivery_date || wo.planned_end_date);
  const days = due ? daysFromToday(due) : null;
  return {
    ...wo,
    due,
    late: days !== null && days < 0 ? -days : 0,
    soon: days !== null && days >= 0 && days < 7,
    share: wo.qty ? (wo.produced_qty || 0) / wo.qty : 0,
    search: `${wo.name} ${wo.production_item} ${wo.item_name || ""}`.toLowerCase(),
  };
}

function lateness(card) {
  if (!card.late) return "";
  return el("span", "mk-badge mk-tone-danger", card.late === 1 ? __("1 day late") : __("{0} days late", [card.late]));
}

function drawCard(card) {
  const progress = __("{0} of {1}", [qty(card.produced_qty), qty(card.qty)]);
  return el(
    "article",
    "wob-card",
    el("div", "wob-card-head", fac.link("Work Order", card.name), lateness(card)),
    el("div", "wob-item", fac.link("Item", card.production_item, card.item_name || card.production_item)),
    meter(progress, [card.share]),
    el(
      "div",
      "wob-card-foot",
      el("span", "", `${progress} · ${Math.round(Math.min(1, card.share) * 100)}%`),
      el("span", "", card.due ? frappe.datetime.str_to_user(card.due) : __("No date")),
    ),
  );
}

async function draw() {
  const read = await fac.list("Work Order", {
    fields: ["name", "production_item", "item_name", "qty", "produced_qty", "status",
      "expected_delivery_date", "planned_end_date"],
    filters: { docstatus: 1, status: ["in", COLUMNS.flatMap((column) => column.statuses)] },
    order_by: "planned_start_date asc",
    limit: CAP + 1,
  });
  if (read === null) {
    $("#board").textContent = __("You can't read Work Orders, so there is nothing to show.");
    return;
  }
  // Late orders first, most overdue at the top, then by due date.
  const cards = read.slice(0, CAP).map(toCard)
    .sort((a, b) => b.late - a.late || (a.due || "9999").localeCompare(b.due || "9999"));
  const opened = new Set();
  let filter = "all";
  let query = "";

  const passes = {
    all: () => true,
    late: (card) => card.late > 0,
    soon: (card) => card.soon,
  };

  function drawColumn(column, shown) {
    const mine = shown.filter((card) => column.statuses.includes(card.status));
    const visible = opened.has(column.key) ? mine : mine.slice(0, SHOWN);
    const box = el(
      "section",
      "wob-column",
      el("h3", "wob-column-title", column.label, el("span", "wob-column-count", String(mine.length))),
      ...visible.map(drawCard),
      mine.length ? "" : el("p", "pg-note", __("None.")),
    );
    if (mine.length > visible.length) {
      const more = el("button", "pg-chip", __("Show all {0}", [mine.length]));
      more.type = "button";
      more.addEventListener("click", () => {
        opened.add(column.key);
        render();
      });
      box.append(more);
    }
    return box;
  }

  function render() {
    const count = (key) => cards.filter(passes[key]).length;
    chips($("#filters"), [
      { key: "all", label: __("open"), value: count("all") },
      { key: "late", label: __("late"), value: count("late") },
      { key: "soon", label: __("due in 7 days"), value: count("soon") },
    ], filter, (key) => {
      filter = key;
      render();
    });
    const shown = cards.filter((card) => passes[filter](card) && card.search.includes(query));
    $("#board").replaceChildren(...COLUMNS.map((column) => drawColumn(column, shown)));
  }

  const search = $("#search");
  search.placeholder = __("Search");
  search.setAttribute("aria-label", __("Search"));
  search.addEventListener("input", () => {
    query = search.value.trim().toLowerCase();
    render();
  });
  render();
  $("#note").textContent = [
    __("Late: the expected delivery date, or else the planned end date, has passed."),
    read.length > CAP ? __("Showing the first {0} open work orders by planned start; more are open.", [CAP]) : "",
  ].join(" ");
}

draw();
