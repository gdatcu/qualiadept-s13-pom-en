# QualiAdept QA Automation Bootcamp – Session 13: Page Object Model

Versiunea în română: https://github.com/gdatcu/qualiadept-s13-pom

Repository of Session 13 (Module 6 – Premium Architecture & Scalability): the test suite moved onto
page classes in TypeScript. `TaskTrackerPage` (`readonly` locators created in the constructor, `goto()`,
`addTask()`, `taskRow()`, `completeTask()`, `deleteTask()`), new pages returned by methods (`RaportPage`),
components (`GhidRapid` in an iframe), inheritance (`TaskTrackerApp`) and the **Zero Raw Locators Policy**.

Application under test: **Task Tracker** at <https://tasktracker.qualiadept.eu> (main page v1.2).
The identical local copy is in `task-tracker/` (`BASE_URL=http://localhost:3000`).
The application texts stay in Romanian (`Salvează`, `Șterge`, `Raport`…): the tests assert the real app.

## Quick start

```bash
git clone https://github.com/gdatcu/qualiadept-s13-pom-en.git
cd qualiadept-s13-pom-en
npm install
npx playwright install
npm run check:hygiene
npm run test:tracker
```

Requirements: Node.js 22, 24 or 26, `@playwright/test` 1.66 and TypeScript 7.1 (from `package.json`).
Run commands at hand: [CHEATSHEET.md](CHEATSHEET.md).

## What it contains

| Folder / file | Content |
|---|---|
| `tests/pages/` | The page classes: `TaskTrackerPage`, `TaskTrackerApp`, `RaportPage`, `GhidRapid`, `TrackerExtins`, `todomvc/`, `saucedemo/`, `WorkbookTracker` |
| `tests/helpers/` | `verifica-task.ts` (the grouped assertions; in S14 it becomes a fixture) |
| `tests/s13/` | The examples and solutions from chapters 1–5 and 7 of the material |
| `tests/task-tracker/` | Suite A – Task Tracker on POM, on Chromium, Firefox and WebKit |
| `tests/todomvc/` | Suite B – TodoMVC (public practice application) |
| `tests/saucedemo/` | Suite C – SauceDemo (demo shop, `data-test`) |
| `tests/tema/` | The homework starter (Module 13 on certify.qualiadept.eu) – **no solution** |
| `scripts/check-hygiene.mjs` | Zero Raw Locators Policy: no locators in tests, no `expect` in classes |
| `task-tracker/` | The local copy of the application (with `ghid.html` and `raport.html`) |

## Scripts

| Command | What it does |
|---|---|
| `npm test` | The default projects (Suite A × 3 browsers, the examples, TodoMVC, SauceDemo) |
| `npm run test:tracker` | Suite A only |
| `npm run test:exemple` | The examples from the material |
| `npm run test:todomvc` | Suite B only |
| `npm run test:saucedemo` | Suite C only |
| `npm run test:tema` | The homework starter |
| `npm run check:hygiene` | Checks the policy on `tests/` (without `tests/s13/01-inainte` and `tema`) |
| `npm run typecheck` | Type checking (`tsc --noEmit`) |
| `npm run report` | The HTML report |

## Homework M13

The starter is in `tests/tema/` (`TaskTrackerPage.ts` and `task-tracker-pom.spec.ts`), identical to the
platform Workspace (its comments stay in Romanian, exactly as on the platform). The rules are checked on
the whole text of the files, comments included: delete the TODOs before you Submit.

The public sites (TodoMVC, SauceDemo) can change without notice; the tests on them are not part of the team's CI.
