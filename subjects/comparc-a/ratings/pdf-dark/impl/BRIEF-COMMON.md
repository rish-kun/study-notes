# Dark slides: common brief for the four engineers

You are one of four Opus engineers building the "dark slides" feature in parallel, each on one work package (WP) of the spec. The spec is the only source of truth:

  /Users/rishit/Coding/study-notes/subjects/comparc-a/ratings/pdf-dark/final/SPEC.md

Read all of it once. Then read your own WP section and the sections it lists as input. Background lives in `ratings/pdf-dark/CONTEXT.md`, and the reference scripts are in `ratings/pdf-dark/final/scripts/`.

## Where you work

- **Project:** `/Users/rishit/Coding/study-notes/subjects/comparc-a` (the web app is in `web-app/`). All four engineers share this one checkout, so edit ONLY the files your WP owns (SPEC section 6). Stub files with the exact interfaces of SPEC section 5 already exist for every new module, so you can import a module another package owns. Its functions may throw, or return a neutral value, until that package lands.
- **When you need another package's file changed:** do not edit it. Write the exact change you need in your report.
- **Builds:** a vite build or `publish.ts --dry-run` may fail while others are midway. If a failure comes from a file you do not own, note it and carry on. Your own `*.check.ts` must pass.
- **Folders out of bounds:** do not touch `subjects/comparc-b`, `skill/` or the template. The integrator ports to those later. The one exception is WP2, which also writes comparc-b's generated `web-content/slides/dark.json`.

## Hard rules

- **Installs:** never install, upgrade or download software, whether npm, pnpm, pip, brew, or anything `npx`/`uvx` would fetch. Use what is there: node v26 (runs `.ts` directly), vite in `web-app/node_modules`, poppler, `cwebp` and `dwebp`.
- **No browser of any kind:** no Chrome, Playwright, preview tools or helium tools. A separate Codex agent does the browser checks later.
- **Git:** do not commit, stash, reset or revert anything. The user has uncommitted edits under `skill/` that must stay untouched.
- **Dashes:** no em dashes or en dashes anywhere you write, including code comments and UI strings. Use commas, colons or parentheses.
- **Subagents:** do not start subagents.
- **Code style:** match the code around you. Every module starts with a header comment that explains what it does and why, in the house style; read a few existing `src/lib/*.ts` files first. Replace the "STUB" header line in your stub files.

## When you finish

Write your report to `ratings/pdf-dark/impl/WP<n>.md`. It should hold:
- the files changed;
- the acceptance items of your WP, each with its result (the command and the pass/fail output);
- what you could not verify;
- any change you need in another package's file (exact).

Your final message is a 10-line summary.
