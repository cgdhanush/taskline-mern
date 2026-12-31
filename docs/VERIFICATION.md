# Verification record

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

- Complete and record actual Code0-assisted review sessions in CODE0.md. Installation/sign-in alone is not tool-usage evidence.
- Repository published: https://github.com/cgdhanush/taskline-mern. Hosted CI status: https://github.com/cgdhanush/taskline-mern/actions/workflows/ci.yml.
- No public hosted application has been deployed. Local application URL: http://127.0.0.1:4000.
