// Open projects, read-only. Reads Project and Task.
const CAP = 200; // open projects read at most, earliest expected end first
const CLOSED_TASK = ["Completed", "Cancelled", "Template"];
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

// The rows block draws its own search box; it belongs in the page's toolbar, beside the filters.
function takeSearch(host) {
  const head = host.querySelector(".mk-rows-head");
  const input = head?.firstElementChild;
  if (input) head.remove();
  return input || document.createTextNode("");
}

const money = (value) => frappe.format(value || 0, { fieldtype: "Currency" }, { inline: true });
const byKey = (list, key) => (list || []).reduce((map, row) => ((map[row[key]] ||= []).push(row), map), {});
// Task exp_end_date is a Date on v15 and a Datetime on v16; compare and show the date part.
const dateOnly = (value) => (value ? String(value).slice(0, 10) : null);
const daysLate = (date) => Math.round((Date.parse(today) - Date.parse(date)) / DAY);
const isOverdue = (task) => task.status === "Overdue" || (task.exp_end_date && dateOnly(task.exp_end_date) < today);
const lateText = (days) => (days === 1 ? __("1 day late") : __("{0} days late", [days]));

function taskRow(task) {
  const due = dateOnly(task.exp_end_date);
  return {
    title: fac.link("Task", task.name, task.subject || task.name),
    values: {
      due: due ? { text: frappe.datetime.str_to_user(due), sub: due < today ? lateText(daysLate(due)) : "" } : __("No date"),
    },
  };
}

function barCell(share, captions, over) {
  return el(
    "div",
    "pg-meter",
    meter(captions[0], [share, over ? "is-danger" : ""]),
    ...captions.map((caption) => el("small", "", caption)),
  );
}

function projectRow(project, tasks) {
  const overdue = tasks ? tasks.filter(isOverdue) : null;
  const cost = (project.total_costing_amount || 0) + (project.total_purchase_cost || 0);
  const budget = project.estimated_costing || 0;
  const done = Math.round(project.percent_complete || 0);
  const used = budget ? Math.round((100 * cost) / budget) : null;
  const end = project.expected_end_date;
  const late = Boolean(end) && end < today;
  const over = budget > 0 && cost > budget;
  const groups = ["open"];
  if (late) groups.push("late");
  if (over) groups.push("over_budget");
  if (overdue?.length) groups.push("overdue_tasks");
  if (groups.length === 1 && overdue !== null) groups.push("on_track");
  const due = end
    ? { text: frappe.datetime.str_to_user(end), sub: late ? el("span", "ph-late", lateText(daysLate(end))) : "" }
    : __("No date");
  return {
    title: fac.link("Project", project.name, project.project_name || project.name),
    sub: project.customer ? fac.link("Customer", project.customer) : "",
    values: {
      done: barCell(done / 100, [__("{0}% complete", [done])]),
      cost: budget
        ? barCell(used / 100, [__("{0}% used", [used]), __("{0} of {1}", [money(cost), money(budget)])], over)
        : el("small", "pg-note", __("{0} spent, no budget set", [money(cost)])),
      due,
    },
    groups,
    search: `${project.name} ${project.project_name || ""} ${project.customer || ""}`,
    expandable: Boolean(overdue?.length),
    toggleLabel: overdue?.length === 1 ? __("1 overdue task") : __("{0} overdue tasks", [overdue?.length || 0]),
    children: (overdue || []).map(taskRow),
  };
}

async function draw() {
  const read = await fac.list("Project", {
    fields: ["name", "project_name", "customer", "percent_complete", "expected_end_date",
      "estimated_costing", "total_costing_amount", "total_purchase_cost"],
    filters: { status: "Open" },
    order_by: "expected_end_date asc",
    limit: CAP + 1,
  });
  if (read === null) {
    $("#projects").textContent = __("You can't read Projects, so there is nothing to show.");
    return;
  }
  const projects = read.slice(0, CAP);
  const tasks = projects.length
    ? await fac.list("Task", {
      fields: ["name", "subject", "project", "status", "exp_end_date"],
      filters: { project: ["in", projects.map((p) => p.name)], status: ["not in", CLOSED_TASK] },
    })
    : [];
  const tasksOf = byKey(tasks, "project");
  const rows = projects.map((p) => projectRow(p, tasks === null ? null : tasksOf[p.name] || []));
  let filter = "open";

  const grid = fac.rows($("#projects"), {
    lead: { label: __("Project") },
    columns: [
      { key: "done", label: __("Progress") },
      { key: "cost", label: __("Budget used") },
      { key: "due", label: __("Expected end") },
    ],
    rows,
    filter,
    expand: (row) => Promise.resolve(row.children),
    search: __("Search"),
    emptyText: rows.length ? __("No open projects match.") : __("No open projects."),
  });
  $("#toolbar").append(takeSearch($("#projects")));

  function render() {
    const count = (key) => rows.filter((row) => row.groups.includes(key)).length;
    const items = [
      { key: "open", label: __("open") },
      { key: "late", label: __("late") },
      { key: "over_budget", label: __("over budget") },
      { key: "overdue_tasks", label: __("with overdue tasks"), tasks: true },
      { key: "on_track", label: __("on track"), tasks: true },
    ].filter((item) => !item.tasks || tasks !== null);
    chips($("#filters"), items.map((item) => ({ ...item, value: count(item.key) })), filter, (key) => {
      filter = key;
      grid.setFilter(key);
      render();
    });
  }

  render();
  $("#note").textContent = [
    __("Budget used is timesheet costing plus purchase cost, against the estimated cost."),
    tasks === null ? __("You can't read Tasks, so overdue tasks are not shown.") : "",
    read.length > CAP ? __("Showing the first {0} open projects by expected end; more are open.", [CAP]) : "",
  ].join(" ");
}

draw();
