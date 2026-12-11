---
skill_id: "edu-domain-knowledge"
title: "Education Domain Knowledge"
description: "Vocabulary, KPIs, and ERPNext Education / LMS objects."
skill_type: "Workflow"
---
# Education Domain Knowledge

## ERPNext Education doctypes

- **Student / Student Applicant / Guardian** — admissions and registry.
- **Program / Program Enrollment / Course / Course Enrollment** — curriculum hierarchy.
- **Academic Year / Academic Term** — calendar masters.
- **Student Group** — section / class roster used for attendance and assessments.
- **Course Schedule** — timetable per Student Group + Instructor.
- **Student Attendance** — daily marking; `status` ∈ {Present, Absent, Half Day}.
- **Assessment Plan / Assessment Result / Assessment Group** — exam structure and marks.
- **Fees / Fee Schedule / Fee Structure** — billing.
- **Instructor** — links to Employee for HR / payroll.

## Key KPIs

- **Attendance %** = present days ÷ instructional days.
- **Fee collection %** = collected ÷ billed.
- **Pass rate** = students above pass threshold ÷ students assessed.
- **Faculty contact hours / week** — leading indicator of workload.
- **Student-to-faculty ratio** — accreditation-relevant.

## Common gotchas

- Academic terms don't always align to fiscal years. Always state which calendar you're using.
- A student may be in multiple Student Groups (subject section + house + club). Don't double-count.
- Concessions and scholarships are often booked separately from the fee schedule — collection % must be computed against the **net billed** value.
