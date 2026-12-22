# Portfolio refinement · December 2026

## Original findings

The original home was a visually distinctive Linux-inspired desktop: skull artwork, terminal, file manager, workspaces and simulated controls. Its strong creative identity is retained. However, visitors had to open desktop windows to see projects, education and skills. The initial view emphasized a control system rather than direct project evidence. Loading Three.js, a mesh and three fonts immediately increased the initial payload; 112 independently animated stars and high-resolution render targets raised rendering cost. CampusTrack was presented as a concept although a working source archive existed. Health coordination had no deployed version; the original Secret Santa project already included a local-only edition.

## Design and implementation

- The default landing page now uses a semantic editorial layout with clear Work, About, Lab and GitHub navigation, original ivory-and-rose imagery and direct calls to action.
- All original desktop features remain at desktop.html, including existing terminal commands, settings, workspaces and keyboard-controllable skull. Desktop render targets and animated stars were reduced.
- The landing page has no JavaScript dependency or mesh/Three.js download; local display fonts use swap, images specify aspect dimensions, and the below-fold Santa image is lazy loaded.
- One shared stylesheet centralizes semantic color, type and spacing decisions. Native details elements expose technical context without a JS dependency.
- CampusTrack's original source and standalone application were imported from the saved archive; the nested portfolio demo retains hash navigation.
- Secret Santa's existing source and build remain untouched; the live event, production data, recovery codes and backend were not accessed or changed.
- TenaLink is identified as an unfinished concept using only fictional sample counts. No claim of adoption or live deployment is made.

## QA

- Root automated portfolio markup, relative links, image assets, reduced-motion styles, desktop workflows and eight mesh angles.
- CampusTrack's 11 Node tests, including weighted GPA, reverse targets, dates, persistence, planner and standalone templates.
- Secret Santa's draw test covers all gender splits for 3–100 participants.
- Browser visual inspection at desktop and responsive iframe widths of 390 and 768 CSS pixels, plus project navigation and CampusTrack onboarding. The source and mock data were inspected; no real participant interactions were attempted.

## Remaining limitations

No production deployment or main-branch merge is part of this change. Real Core Web Vitals depend on hosting, devices and networks and were not measured in production. CampusTrack institution scales are editable examples, not independently verified official scales. The separate live Secret Santa backend was intentionally not tested or altered. The TenaLink concept lacks a confirmed working app source. Manual cross-browser and assistive-technology review remain recommended.
