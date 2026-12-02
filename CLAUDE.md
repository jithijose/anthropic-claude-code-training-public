# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Claude Code Training — Repo Rescue

Training repository for the Repo Rescue workshop. Learners take a ticket end to end against the Northwind Payments merchant console, then open a pull request here to be scored.

Context in this repo is layered on purpose, and the layering is part of what the workshop teaches:

| File | Scope | What belongs in it |
| --- | --- | --- |
| `CLAUDE.md` (this file) | Every session | What the repo is, where things live, how work is submitted |
| `build-battle/CLAUDE.md` | The exercise | The ticket, the order of operations, what is preloaded |
| `build-battle/merchant-console/CLAUDE.md` | The application | Codebase conventions and card rules |
| `build-battle/merchant-console/.claude/rules/*.md` | Matching files only | Detail that would be noise until you open that kind of file |

Read the narrowest one that applies before you write code.

## Repository layout

- `docs/tickets/` — the tickets engineers work, written as they arrive on a sprint board
- `docs/specs/` — where plans go before code does, and the template they follow
- `docs/ORG-STANDARDS.md` — the org-wide engineering standards every service is measured against
- `.claude/` — the skills (`/spec`, `/pr`, `/ship-ready`, `/submit`) and the `bug-investigator` subagent. Open Claude Code at this root and they are available everywhere
- `build-battle/` — the exercise brief and the scoring rubric
- `build-battle/merchant-console/` — Northwind Payments, the application itself
- `.github/` — pull request template and the grading workflow

## Commands

The only code is the Next.js app. There is no root `package.json`, so run these from `build-battle/merchant-console/`:

```bash
npm install
npm run dev                                   # http://localhost:3000 (redirects to /overview)
npm test                                      # vitest, Node environment, src/**/*.test.ts
npx vitest run src/lib/money.test.ts          # one test file
npx vitest run -t "groups thousands"             # tests whose name matches
npm run lint
npm run build                                 # also type-checks
```

`.claude/launch.json` defines a `merchant-console` dev-server config for the preview browser.

## How the console fits together

- **Data is generated, not loaded.** `src/data/generate.ts` builds payments, refunds, disputes and payouts deterministically, anchored to `GENERATED_AT` (2026-08-13 UTC). That date is the app's "now". Code that compares against `new Date()` will drift from the data.
- **One in-memory store.** `src/data/store.ts` holds that data on `globalThis` so hot reloads keep it. Writes persist until the dev server restarts.
- **One query path.** `src/data/queries.ts` is `parseFilters` (URL params → `PaymentFilters`) → `filterPayments` → `sortPayments` → `paginate`. `GET /api/payments`, `GET /api/payments/export` and the payments page all go through it.
- **Pages read data directly.** Routes under `src/app/` are server components that import from `src/data/` (`queries`, `metrics`, `analytics`, `store`). Route handlers in `src/app/api/` are thin wrappers over the same functions, for client fetches and downloads.
- **Shared helpers live in `src/lib/`.** Money is in `money.ts`, UTC and timezone handling in `dates.ts`, CSV columns and filename in `csv.ts`. Each has a test beside it.

## Conventions

- Plan before you build. `/spec` turns a ticket into a written plan that cites real files; it is scored.
- Read before you edit. A second implementation of an existing helper is a defect, not a shortcut.
- Never edit seed data to make a failing case disappear.
- Nothing in this repository may resemble real payment data. Generated card numbers use the `4242` test BIN.

## Submissions

Work is submitted as a pull request against this repository and scored automatically.

- Branch from `main` with the ticket ID: `NWP-201-issue-cards`
- Commit subjects carry the ticket ID: `NWP-201: issue virtual cards`
- Fill in the pull request template. The grader reads it.
