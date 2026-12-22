# Memento Rose · Nuhamin Eyasu

An editorial portfolio for an Information Technology student, aspiring software engineer and cybersecurity enthusiast, with a separate gothic interactive desktop. The landing page is static, requires no JavaScript, and links directly to projects, skills and the original Three.js experience.

## Preview

Use Python 3, or run `npm start`:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open http://127.0.0.1:8000. The landing page works without JavaScript. Open **Interactive desktop** to browse the simulated file manager, terminal, CTF, workspaces, settings and 3D skull. The desktop and its original controls remain available at `desktop.html`.

## Project directory

| Project | Status | Source / demo |
| --- | --- | --- |
| CampusTrack | Working browser-local prototype | [Source](projects/campustrack/) · [Standalone site](docs/projects/campustrack/) |
| Secret Santa Nuha Edition | Local demo source for a separately hosted live event | [Source, setup and draw tests](projects/secret-santa/) |
| TenaLink | Concept, not deployed | [Concept brief](projects/tenalink/) |
| Memento Rose | Portfolio and interactive desktop | [Site files](docs/) · [Renderer source and checks](source/) |

The Secret Santa static build in `docs/secret-santa-nuha-edition/` is preserved for compatibility, but cannot operate the local API from GitHub Pages alone. Use the project README to run a private fictional draw. The main portfolio does not point visitors at the live invitation or participant data. CampusTrack contains no real grades; users must confirm the editable example grading scale with their registrar and keep their own backups.

## Architecture

- `docs/index.html` and `docs/portfolio.css`: landing, nav, project showcase, accessible native case-study disclosures, shared design tokens and responsive layout.
- `docs/desktop.html`, `desktop.js`, `desktop.css`, `shell.js`, `controls.js`, `controls.css`: original desktop, with a return link to the portfolio.
- `docs/model.mjs`, `scene.mjs`, `software.mjs`: custom skull rendering, motion and fallback. Three.js and the mesh are loaded only on the interactive desktop, not the landing page.
- `projects/campustrack/`: original TypeScript/JS application source, build script and tests, including an offline output. The portfolio serves the single-file application under a relative path in `docs/projects/campustrack/`.

## Verification

From the repository root, with Node.js 24:

```sh
npm ci
npm test
(cd projects/campustrack && npm test)
(cd projects/secret-santa && npm test)
```

The root suite checks the landing page structure, internal anchors and assets, desktop workflows, and eight camera angles. CampusTrack tests cover GPA calculations, target scenarios, planning dates, persistence and standalone markup. Secret Santa tests all gender splits for group sizes 3 to 100.

## Publication & privacy

GitHub Pages may publish `main` → `/docs`; keep asset paths relative. This redesign is intended to be reviewed in a separate branch before any merge or deployment. The repository is public; do not add secrets, credentials, private notes, participant details, or personal grades. The terminal simulates a shell and connectivity controls are visual only. Font and Three.js licenses live in `docs/*-license.txt`.

