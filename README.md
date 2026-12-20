# Memento Rose

Nuhamin Eyasu’s software engineering and cybersecurity portfolio. Open **Projects** to read the case studies or type `help` in the terminal. Drag the skull or focus it and use the arrow keys. Try `summon`, `calm`, and `ctf`.

## Preview locally

From the repository root, run the following command with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the local preview](http://127.0.0.1:8000). Loading through HTTP lets the browser read the JavaScript modules and the skull mesh. The site has no production build step. All fonts, assets and Three.js ship alongside the HTML.

## Make an improvement

| File | What to edit |
| --- | --- |
| `docs/index.html` | Intro, heading, desktop structure and the project archive |
| `docs/desktop.js` | Files, workspaces, windows and project text |
| `docs/shell.js` | Terminal commands and keyboard input |
| `docs/desktop.css` | Layout, typography and responsive styles |
| `docs/controls.js` and `docs/controls.css` | Quick settings, themes and window buttons |
| `docs/model.mjs` and `docs/scene.mjs` | Lighting, jaw, rose, crosses and motion |
| `docs/software.mjs` | CPU rendering for browsers without WebGL 2 |

Keep asset paths relative so they resolve under the GitHub Pages project path. If you change a project description, check its terminal output too. To update the mesh itself, run `python3 source/sculpt.py` with NumPy and VTK installed. This replaces `docs/ivory.bin`.

## Check and publish

With Node.js 20 or later and npm, run `npm ci` followed by `npm test` for desktop interactions and eight camera angles. No Node.js dependencies are needed by visitors.

After previewing changes, commit them to the private repository.

```sh
git status
git add docs
git diff --cached --stat
git commit -m "Update portfolio projects"
git push origin main
```

When Pages is enabled, it publishes `main` → `/docs` automatically. Review the deployment under **Actions** and find the live link under **Settings → Pages**. To enable it manually on an eligible plan, select **Deploy from a branch**, **main**, **/docs** and **Save**.

## Privacy and credits

Keep the repository private. All files in `docs/` become public when Pages is enabled. Visitors can inspect the delivered HTML, CSS, JavaScript, images, fonts and 3D assets. Keep credentials, private notes and personal documents out of this folder. The generation script, tests and Git history stay outside the published site. The terminal simulates a shell and the connectivity controls are visual only.

The font and Three.js licenses are included in `docs/*-license.txt`.

## Featured project

[Secret Santa Nuha Edition](projects/secret-santa/) · Source code, matching tests and local setup.
