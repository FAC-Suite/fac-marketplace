// Approved leave this week and next, read-only. Reads Leave Application.
const CAP = 500; // leave applications read at most
const DAY = 864e5;
const today = frappe.datetime.get_today();
const $ = (selector) => root_element.querySelector(selector);
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const at = (date) => Date.parse(`${date}T00:00:00Z`);
// Weeks run Monday to Sunday.
const monday = at(today) - ((new Date(at(today)).getUTCDay() + 6) % 7) * DAY;
const WEEK = { start: iso(monday), end: iso(monday + 6 * DAY) };
const NEXT = { start: iso(monday + 7 * DAY), end: iso(monday + 13 * DAY) };
const overlaps = (leave, range) => leave.from_date <= range.end && leave.to_date >= range.start;
const days = (value) => frappe.format(value || 0, { fieldtype: "Float" }, { inline: true });

function leaveRow(leave) {
  const away = leave.from_date <= today && leave.to_date >= today;
  const groups = [];
  if (away) groups.push("today");
  if (overlaps(leave, WEEK)) groups.push("this_week");
  if (overlaps(leave, NEXT)) groups.push("next_week");
  const from = frappe.datetime.str_to_user(leave.from_date);
  const to = frappe.datetime.str_to_user(leave.to_date);
  return {
    title: fac.link("Employee", leave.employee, leave.employee_name || leave.employee),
    sub: leave.department || "",
    values: {
      type: fac.link("Leave Application", leave.name, leave.leave_type),
      dates: leave.from_date === leave.to_date ? from : __("{0} to {1}", [from, to]),
      days: leave.half_day ? { text: days(leave.total_leave_days), sub: __("half day") } : days(leave.total_leave_days),
      back: frappe.datetime.str_to_user(iso(at(leave.to_date) + DAY)),
      status: away ? { text: __("Away today"), tone: "warn" } : leave.from_date > today
        ? { text: __("Upcoming"), tone: "info" } : { text: __("Back"), tone: "ok" },
    },
    groups,
    search: `${leave.employee} ${leave.employee_name || ""} ${leave.leave_type} ${leave.department || ""}`,
  };
}

async function draw() {
  const read = await fac.list("Leave Application", {
    fields: ["name", "employee", "employee_name", "department", "leave_type", "from_date", "to_date",
      "total_leave_days", "half_day"],
    filters: { docstatus: 1, status: "Approved", from_date: ["<=", NEXT.end], to_date: [">=", WEEK.start] },
    order_by: "from_date asc",
    limit: CAP + 1,
  });
  if (read === null) {
    $("#leave").textContent = __("You can't read Leave Applications, so there is nothing to show.");
    return;
  }
  const rows = read.slice(0, CAP).map(leaveRow);
  const grid = fac.rows($("#leave"), {
    lead: { label: __("Employee") },
    columns: [
      { key: "type", label: __("Leave") },
      { key: "dates", label: __("Dates") },
      { key: "days", label: __("Days"), align: "end" },
      { key: "back", label: __("Back on") },
      { key: "status", label: __("Status") },
    ],
    rows,
    filter: "this_week",
    search: __("Search people, departments or leave types"),
    emptyText: __("Nobody is on approved leave in this period."),
  });
  const count = (key) => rows.filter((r) => r.groups.includes(key)).length;
  fac.summary($("#tiles"), [
    { key: "today", label: __("Out today"), value: count("today"), tone: "warn" },
    { key: "this_week", label: __("This week"), value: count("this_week"),
      note: __("{0} to {1}", [frappe.datetime.str_to_user(WEEK.start), frappe.datetime.str_to_user(WEEK.end)]), tone: "neutral" },
    { key: "next_week", label: __("Next week"), value: count("next_week"),
      note: __("{0} to {1}", [frappe.datetime.str_to_user(NEXT.start), frappe.datetime.str_to_user(NEXT.end)]), tone: "info" },
  ], { onSelect: (key) => grid.setFilter(key) }).select("this_week");
  $("#rules").textContent = __(
    "Approved, submitted leave only. Weeks run Monday to Sunday. Back on is the day after the leave ends; it does not skip weekends or holidays.",
  );
  $("#cap").textContent = read.length > CAP
    ? __("Showing the first {0} leave applications; there are more.", [CAP])
    : __("Reads up to {0} leave applications.", [CAP]);
}

draw();
