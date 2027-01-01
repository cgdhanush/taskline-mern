# Verification record

## Code0 follow-up — 1 January 2027

Reviewed all 19 supplied screenshots and matched the Code0 edits against the working tree. The four activities and evidence are recorded in [CODE0.md](CODE0.md).

Independent checks used Node.js 26.15.0 and npm 12.2.3:

- `npm run lint`: passed.
- `npm test`: 25 API/database tests and four React form tests passed, including the new empty-collection summary test.
- `npm run build`: passed.
- `npm run test:e2e`: the desktop lifecycle timed out in both independent runs. Mobile layout/keyboard dismissal passed in the first run and timed out in the second. Browser verification is not fully passing in this environment; the supplied Code0 evidence separately shows an earlier two-workflow pass.

The initial sandboxed API run was blocked by `listen EPERM` on loopback. Running with local-port access allowed the isolated database suites to complete. No Atlas credentials or application data were used. The first browser run passed mobile layout/keyboard dismissal but timed out waiting for the newly created task heading; its trace showed successful create/list/summary responses. The repeat hit the 30-second test limit during initial desktop loading and while locating the mobile New task button. This remains an unresolved browser-verification issue; successful API responses alone do not establish a passing UI workflow.

## Original verification — 31 December 2026

Verified locally on 31 December 2026 using Node.js 26.15.0 and npm 12.2.3. The repository also includes a Node.js 22 GitHub Actions workflow; hosted CI status is available in the repository’s Actions tab.

| Check                      | Observed result                                                                                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`             | Passed.                                                                                                                                                                                  |
| `npm test`                 | 24 API/database tests and 4 React form tests passed.                                                                                                                                     |
| `npm run build`            | Production build passed after the muted-palette update.                                                                                                                                  |
| `npm run test:e2e`         | 2 Chromium workflows passed (desktop lifecycle and mobile keyboard/layout).                                                                                                              |
| `npm run demo:screenshots` | Actual production app captured at desktop and mobile widths; no browser errors or horizontal overflow.                                                                                   |
| Atlas smoke verification   | Health, create, update, independent MongoDB read, persistence after disconnect/reconnect, API read, delete, and database deletion verification passed. The temporary record was removed. |
| Dependency install audit   | Zero known vulnerabilities reported after upgrading mongodb-memory-server to 12.1.0.                                                                                                     |
| Secret exclusion           | Root `.env` is ignored by Git. No URI values appear in the source or screenshots.                                                                                                        |

## Test boundaries

The automated API and browser suites use real disposable MongoDB processes, not mocked database responses, and never load the application's Atlas URI. The Atlas smoke check separately used one uniquely named temporary record and removed it. Production screenshots were generated with an isolated sample database. Browser automation was run in Chromium; Safari and Firefox were not tested.

## Bugs and issues found during development

- Dependency audit identified a vulnerable MongoDB driver in the original test dependency. Upgraded mongodb-memory-server and reran the API and frontend suites successfully.
- Mongoose warned about the deprecated `new` update option. Replaced it with `returnDocument: 'after'`; CRUD persistence tests passed.
- A browser test could not locate a nested select using an exact label-text query. The accessibility snapshot showed the correct combobox name; using its semantic role and name fixed the locator. The complete lifecycle then passed.
- Moved fonts into the frontend bundle so the production content security policy and offline font loading do not depend on external font servers.
- Applied the developer's requested less-bright palette and inspected fresh desktop/mobile screenshots.

## Remaining submission items

- Four Code0-assisted activities are now documented with supplied screenshots and reviewed changes in [CODE0.md](CODE0.md).
- Repository published: https://github.com/cgdhanush/taskline-mern. Hosted CI status: https://github.com/cgdhanush/taskline-mern/actions/workflows/ci.yml.
- Render deployment reported by the developer on 1 January 2027: https://taskline-mern.onrender.com/ . Independent live verification was unavailable from the assistant environment (web access failed and curl could not resolve the hostname). Local application URL: http://127.0.0.1:4000.
