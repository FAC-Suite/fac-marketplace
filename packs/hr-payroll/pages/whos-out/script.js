// A two-week calendar of approved leave, read-only. Reads Leave Application.
const CAP = 500; // leave applications read at most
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

const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const at = (date) => Date.parse(`${date}T00:00:00Z`);
// Weeks run Monday to Sunday: this one and the next.
const monday = at(today) - ((new Date(at(today)).getUTCDay() + 6) % 7) * DAY;
const DAYS = Array.from({ length: 14 }, (_, index) => {
  const date = iso(monday + index * DAY);
  const weekday = new Date(monday + index * DAY).getUTCDay();
  return { date, weekend: weekday === 0 || weekday === 6, next: index >= 7 };
});
const WEEKDAY = [__("Su"), __("Mo"), __("Tu"), __("We"), __("Th"), __("Fr"), __("Sa")];
const covers = (leave, date) => leave.from_date <= date && leave.to_date >= date;
const isHalf = (leave, date) => Boolean(leave.half_day) && date === (leave.half_day_date || leave.from_date);

function dayClass(day) {
  return ["wo-day", day.weekend && "is-weekend", day.date === today && "is-today", day.date === DAYS[7].date && "is-week-start"]
    .filter(Boolean)
    .join(" ");
}

function leaveCell(person, day) {
  const leave = person.leaves.find((item) => covers(item, day.date));
  if (!leave) return el("td", dayClass(day));
  const half = isHalf(leave, day.date);
  const dates = leave.from_date === leave.to_date
    ? frappe.datetime.str_to_user(leave.from_date)
    : __("{0} to {1}", [frappe.datetime.str_to_user(leave.from_date), frappe.datetime.str_to_user(leave.to_date)]);
  const label = `${person.name}: ${leave.leave_type}, ${dates}${half ? `, ${__("half day")}` : ""}`;
  const block = fac.link("Leave Application", leave.name, "\u00a0");
  block.className = `${block.className} wo-leave${half ? " is-half" : ""}`.trim();
  block.title = label;
  block.setAttribute("aria-label", label);
  return el("td", dayClass(day), block);
}

function personRow(person) {
  return el(
    "tr",
    "",
    el("th", "wo-person", fac.link("Employee", person.employee, person.name), el("small", "", person.department)),
    ...DAYS.map((day) => leaveCell(person, day)),
  );
}

function headerRow() {
  return el("tr", "", el("th", "wo-person", __("Employee")), ...DAYS.map((day) => {
    const head = el("th", dayClass(day), el("small", "", WEEKDAY[new Date(at(day.date)).getUTCDay()]), String(Number(day.date.slice(8))));
    head.title = frappe.datetime.str_to_user(day.date);
    return head;
  }));
}

function totalRow(people) {
  return el("tr", "wo-total", el("th", "wo-person", __("People away")), ...DAYS.map((day) => {
    const away = people.filter((person) => person.leaves.some((leave) => covers(leave, day.date))).length;
    return el("td", dayClass(day), away ? String(away) : "");
  }));
}

async function draw() {
  const read = await fac.list("Leave Application", {
    fields: ["name", "employee", "employee_name", "department", "leave_type", "from_date", "to_date",
      "half_day", "half_day_date"],
    filters: { docstatus: 1, status: "Approved", from_date: ["<=", DAYS[13].date], to_date: [">=", DAYS[0].date] },
    order_by: "from_date asc",
    limit: CAP + 1,
  });
  if (read === null) {
    $("#calendar").textContent = __("You can't read Leave Applications, so there is nothing to show.");
    return;
  }
  const byEmployee = new Map();
  for (const leave of read.slice(0, CAP)) {
    if (!byEmployee.has(leave.employee)) {
      byEmployee.set(leave.employee, {
        employee: leave.employee,
        name: leave.employee_name || leave.employee,
        department: leave.department || "",
        leaves: [],
      });
    }
    byEmployee.get(leave.employee).leaves.push(leave);
  }
  const everyone = [...byEmployee.values()];
  const onLeave = (person, dates) => person.leaves.some((leave) => dates.some((date) => covers(leave, date)));
  const RANGES = {
    all: DAYS.map((day) => day.date),
    today: [today],
    this_week: DAYS.filter((day) => !day.next).map((day) => day.date),
    next_week: DAYS.filter((day) => day.next).map((day) => day.date),
  };
  let filter = "all";
  let department = "";

  function render() {
    const here = department ? everyone.filter((person) => person.department === department) : everyone;
    const away = (key) => here.filter((person) => onLeave(person, RANGES[key]));
    chips($("#filters"), [
      { key: "all", label: __("in two weeks"), value: away("all").length },
      { key: "today", label: __("out today"), value: away("today").length },
      { key: "this_week", label: __("this week"), value: away("this_week").length },
      { key: "next_week", label: __("next week"), value: away("next_week").length },
    ], filter, (key) => {
      filter = key;
      render();
    });
    const shown = away(filter);
    if (!shown.length) {
      $("#calendar").replaceChildren(el("p", "pg-panel pg-note", __("Nobody is on approved leave in this period.")));
      return;
    }
    $("#calendar").replaceChildren(el(
      "table",
      "wo-table",
      el("thead", "", headerRow()),
      el("tbody", "", ...shown.map(personRow)),
      el("tfoot", "", totalRow(here)),
    ));
  }

  const select = $("#department");
  select.setAttribute("aria-label", __("Department"));
  const departments = [...new Set(everyone.map((person) => person.department).filter(Boolean))].sort();
  select.append(new Option(__("All departments"), ""), ...departments.map((name) => new Option(name, name)));
  select.addEventListener("change", () => {
    department = select.value;
    render();
  });
  render();
  $("#note").textContent = [
    __("Approved, submitted leave. A half-filled day is a half day. Saturdays and Sundays are shaded; holidays are not marked."),
    read.length > CAP ? __("Showing the first {0} leave applications; there are more.", [CAP]) : "",
  ].join(" ");
}

draw();
