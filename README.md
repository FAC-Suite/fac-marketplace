# FAC Marketplace

The official packs of skills, prompt templates and pages for
[Frappe Assistant Core](https://github.com/buildswithpaul/Frappe_Assistant_Core) (FAC).

Every FAC site from 3.5.0 lists this repo in its Marketplace. An administrator previews a pack,
picks who may open its pages, and installs it. Updates arrive when a new release of this repo is
tagged.

## Packs

| Pack | Category | Skills | Prompts | Pages |
|---|---|---|---|---|
| Manufacturing Pack | Manufacturing | 4 | 7 | Work order board |
| Retail & Distribution Pack | Retail & Distribution | 4 | 7 | Reorder watch |
| Services Pack | Services | 4 | 7 | Project health |
| Healthcare Pack (needs Frappe Health) | Healthcare | 4 | 6 | |
| Construction Pack | Construction | 4 | 6 | |
| Education Pack (needs Frappe Education) | Education | 4 | 6 | |
| HR & Payroll Pack (needs Frappe HR) | HR & Payroll | 1 | 6 | Who's out |
| Accounting Pack | Accounting | 1 | 5 | Overdue receivables |
| Sales & CRM Pack | Sales & CRM | 1 | 6 | |
| Purchasing Pack | Purchasing | 1 | 6 | |

## Layout

```
fac-marketplace.json                 format, name, and the pack folders to list
packs/<folder>/pack.json             id, title, version, category, requires, ...
packs/<folder>/skills/<id>.md        YAML front matter + the skill text
packs/<folder>/prompts/<id>.json     one prompt template and its arguments
packs/<folder>/pages/<slug>/         page.json, index.html, script.js, style.css, preview.png
```

To build a repo of your own, follow [CREATE-A-REPO.md](CREATE-A-REPO.md). The full format is
described in the FAC documentation under *Internals → Marketplace*.

## Page previews

Admins see a page only through its screenshots until they install it, so give every page at
least `preview.png`. Add `preview-2.png` and `preview-3.png` for more views (a dark-theme shot,
an expanded row); the Marketplace shows them in that order, and the first page's `preview.png`
is the pack's card thumbnail. Keep each file under 1 MB, or the repo fails to sync. A page with
no `preview.png` still installs, but the sync leaves a note on the repo saying so.

Take screenshots from invented data, never from a real site: customers, employees and amounts in
a preview are public.

## Categories

Each pack names one `category`, which the Marketplace uses as a filter. Pick from this list so
packs group together; propose a new one in an issue if none fits.

- Manufacturing
- Retail & Distribution
- Services
- Healthcare
- Construction
- Education
- HR & Payroll
- Accounting
- Sales & CRM
- Purchasing
- General

## Contributing

Open a pull request with a new folder under `packs/` and add it to `fac-marketplace.json`.
A pack's `id` must never change once released: sites that installed it find updates by that id.
Bump `version` in `pack.json` with every change to a pack.
