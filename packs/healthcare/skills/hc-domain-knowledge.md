---
skill_id: "hc-domain-knowledge"
title: "Healthcare Domain Knowledge"
description: "Vocabulary, KPIs, and ERPNext Healthcare module objects."
skill_type: "Workflow"
---
# Healthcare Domain Knowledge (ERPNext + general)

## ERPNext Healthcare doctypes

- **Patient** — registry; linked to Customer for billing.
- **Patient Appointment** — scheduling; `status` ∈ {Scheduled, Open, Closed, Rescheduled, Cancelled, No Show}.
- **Patient Encounter** — clinical event; carries diagnosis, drug prescription, lab tests.
- **Healthcare Practitioner** — doctor master; tied to a Practitioner Schedule.
- **Practitioner Schedule** — slot template; `time_slots` child table.
- **Lab Test / Lab Test Template / Sample Collection** — diagnostics workflow.
- **Inpatient Record / Inpatient Occupancy** — admissions and bed allocation.
- **Healthcare Service Unit** — physical units (rooms, ORs, beds).

## Cross-cutting

- **Sales Invoice** with `is_pos=1` for OP billing; with `is_inpatient=1` for IP discharge.
- **Item** with `is_healthcare_service=1` for procedures and consultations.

## Key KPIs

- **Slot utilization** = booked ÷ available.
- **No-show rate** = no-shows ÷ scheduled.
- **First-pass resolution rate** (claims) = paid first time ÷ submitted.
- **Net collection rate** = collected ÷ (charges − contractual adjustments).
- **Average length of stay** for IP.

## Privacy & compliance reminders

- Patient data is sensitive. Never include identifiable patient details in public outputs.
- Aggregate before exposing — "15 patients no-showed in cardiology" is fine; "Mr X no-showed" rarely is.
- Country-specific rules (HIPAA, DPDP, GDPR) override our defaults — follow tenant guidance.
