# CampusTrack Ethiopia

Open outputs/CampusTrack.html in a browser for the single-file edition. Keep the file at the same path and export JSON backups. Local file storage depends on browser settings. For a stable origin, run the site locally or deploy it.

## Run

Use Node.js 24. No npm dependencies or accounts required.

    node build.mjs
    node --test tests/*.test.mjs
    node serve.mjs

Visit http://127.0.0.1:4173. Stop with Control+C. Rebuild after editing. With TypeScript installed, run tsc -p tsconfig.json for strict checks of the core and storage modules.

## Project guide

- src/core.ts holds the default scale, academic model, weighted math, bounded grade search, Addis date helpers and study planner.
- src/storage.ts validates schema version 1 and handles browser persistence and calendar export.
- src/app.js contains browser views, form handlers, SVG trend lines and printable report. English labels are in view functions and the navigation dictionary. Extract labels into locale dictionaries before translating.
- src/style.css and src/campus.svg contain responsive styles and original artwork. Fonts fall back to local system faces.
- build.mjs strips types and creates static routes in dist plus a standalone HTML edition in outputs. serve.mjs is a loopback development server. Tests use Node's built-in runner and simulated browser objects.

## Usage and assumptions

Choose your university, then check Settings against the registrar's handbook. All university choices use the same unverified editable example. Set your scale before adding semesters. Each semester keeps its scale unless explicitly recalculated. Enter semesters in order. Prior credits must exclude entered semesters. Enter whole graded credits. For repeat replacement, exclude the superseded attempt manually and adjust any prior totals that include it. Failed graded attempts count. Non-GPA pass/fail, missing grades, incomplete and withdrawn attempts are excluded.

Target scenarios use up to 20 courses. Assign priority to courses you expect to do well in. Strategies can converge on the same grades. Large custom searches prune states and can miss the absolute minimum. The comparison uses unrounded values. Adjusting a scenario only changes the preview.

Enter exams with comma-separated remaining topics. Each topic gets one block, plus a review per exam. Available hours include ten-minute gaps. Short final blocks may be used. Regenerate after changing an exam. The planner allocates days and durations, not clock times. It excludes the exam date. Past completions are retained. Use your calendar app for alerts when closed. Importing ICS depends on calendar alarm support.

Use Academic progress → Print / Save as PDF and choose Save as PDF in the browser print dialog. Export JSON before moving between file, localhost and hosted versions. Each browser origin has separate unencrypted storage. Deletion does not remove downloaded backups or calendar entries. No tracking, paid features or cloud sync.

## Vercel

Create a dedicated repository from this folder only, omitting work, dist, env.sh and personal files. Import it in Vercel using the Other preset and Node 24. vercel.json specifies node build.mjs and dist. Set SITE_URL to the final HTTPS origin without a trailing slash and rebuild for absolute canonical and sitemap URLs. Check the deployed preview on mobile and desktop before sharing. No API keys required.

## Manual release checks

Test keyboard navigation, small screens, theme, saving a profile, adding and editing courses, page reload, adjusting target scenarios, calendar import, exam urgency, planner editing, backup restore and print-to-PDF in the intended browser. The Node suite checks calculations, storage with a mock, page markup and standalone scripts. It does not drive a real browser.
