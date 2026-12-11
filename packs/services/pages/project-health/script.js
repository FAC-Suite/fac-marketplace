// Open projects, read-only. Reads Project and Task.
const CAP = 200; // open projects read at most, earliest expected end first
const CLOSED_TASK = ["Completed", "Cancelled", "Template"];
const today = frappe.datetime.get_today();
const $ = (selector) => root_element.querySelector(selector);
const money = (value) => frappe.format(value || 0, { fieldtype: "Currency" }, { inline: true });
const byKey = (list, key) => (list || []).reduce((map, row) => ((map[row[key]] ||= []).push(row), map), {});
// Task exp_end_date is a Date on v15 and a Datetime on v16; compare and show the date part.
const dateOnly = (value) => (value ? String(value).slice(0, 10) : null);
const isOverdue = (task) => task.status === "Overdue" || (task.exp_end_date && dateOnly(task.exp_end_date) < today);

function taskRow(task) {
  return {
    title: fac.link("Task", task.name, task.subject || task.name),
    values: {
      due: task.exp_end_date ? frappe.datetime.str_to_user(dateOnly(task.exp_end_date)) : __("No date"),
      status: { text: __("Overdue"), tone: "danger" },
    },
  };
}

function projectRow(project, tasks) {
  const overdue = tasks ? tasks.filter(isOverdue) : null;
  const cost = (project.total_costing_amount || 0) + (project.total_purchase_cost || 0);
  const budget = project.estimated_costing || 0;
  const late = Boolean(project.expected_end_date) && project.expected_end_date < today;
  const over = budget > 0 && cost > budget;
  const groups = ["open"];
  if (late) groups.push("late");
  if (over) groups.push("over_budget");
  if (overdue?.length) groups.push("overdue_tasks");
  const healthy = groups.length === 1 && overdue !== null;
  if (healthy) groups.push("on_track");
  const [text, tone] = late ? [__("Late"), "danger"]
    : over ? [__("Over budget"), "warn"]
    : overdue === null ? [__("Tasks not available"), "neutral"]
    : overdue.length ? [__("Tasks overdue"), "warn"] : [__("On track"), "ok"];
  return {
    title: fac.link("Project", project.name, project.project_name || project.name),
    sub: project.customer ? fac.link("Customer", project.customer) : "",
    values: {
      done: `${Math.round(project.percent_complete || 0)}%`,
      due: project.expected_end_date ? frappe.datetime.str_to_user(project.expected_end_date) : __("No date"),
      cost: budget
        ? { text: `${Math.round((100 * cost) / budget)}%`, sub: __("{0} of {1}", [money(cost), money(budget)]), tone: over ? "danger" : "neutral" }
        : { text: money(cost), sub: __("no budget set") },
      tasks: overdue === null ? "?" : String(overdue.length),
      status: { text, tone },
    },
    groups,
    search: `${project.name} ${project.project_name || ""} ${project.customer || ""}`,
    expandable: Boolean(overdue?.length),
    toggleLabel: __("Overdue tasks"),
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

  const grid = fac.rows($("#projects"), {
    lead: { label: __("Project") },
    columns: [
      { key: "done", label: __("Complete"), align: "end" },
      { key: "due", label: __("Expected end") },
      { key: "cost", label: __("Cost vs budget"), align: "end" },
      { key: "tasks", label: __("Overdue tasks"), align: "end" },
      { key: "status", label: __("Status") },
    ],
    rows,
    expand: (row) => Promise.resolve(row.children),
    search: __("Search"),
    emptyText: __("No open projects."),
  });
  const count = (key) => rows.filter((r) => r.groups.includes(key)).length;
  fac.summary($("#tiles"), [
    { key: "open", label: __("Open"), value: rows.length, tone: "neutral" },
    { key: "late", label: __("Late"), value: count("late"), note: __("past expected end"), tone: "danger" },
    { key: "over_budget", label: __("Over budget"), value: count("over_budget"), tone: "warn" },
    { key: "overdue_tasks", label: __("With overdue tasks"), value: tasks === null ? null : count("overdue_tasks"),
      note: tasks === null ? __("not available") : "", tone: "warn" },
    { key: "on_track", label: __("On track"), value: tasks === null ? null : count("on_track"), tone: "ok" },
  ], { onSelect: (key) => grid.setFilter(key) });
  $("#rules").textContent = __(
    "Cost is timesheet costing plus purchase cost, against the project's estimated cost. A project can be late, over budget and have overdue tasks at once; On track is none of these.",
  );
  $("#cap").textContent = read.length > CAP
    ? __("Showing the first {0} open projects by expected end; more are open.", [CAP])
    : __("Reads up to {0} open projects.", [CAP]);
}

draw();
