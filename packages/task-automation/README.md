# TrackFlow task automation

TypeScript domain models and pure data-processing utilities for the Programming Fundamentals exercise. Requirements are defined in `utils/requirements/03-task-automation/requirements.md` and the API is exported by `src/index.ts`.

Prerequisites: Node.js 24+ and npm 11+. TypeScript is fetched at a pinned version with `npm exec`; no global `tsc` or project dependency manifest is required.

## Compile and test

From the repository root, with Node.js and TypeScript available:

```sh
npm exec --yes --package typescript@7.0.2 -- tsc --strict --target ES2022 --module Node16 --moduleResolution Node16 --outDir packages/task-automation/dist packages/task-automation/src/index.ts
node --test packages/task-automation/tests/task-automation.test.cjs
```

## View the demo in Codespaces

From the repository root, compile the browser modules and start the static server:

```sh
npm exec --yes --package typescript@7.0.2 -- tsc --strict --target ES2022 --module ES2022 --moduleResolution bundler --outDir packages/task-automation/demo/dist packages/task-automation/src/index.ts && python3 -m http.server 8000 --directory packages/task-automation
```

Open the forwarded port at `http://localhost:8000/demo/`. The demo uses the official sample data and imports the compiled package modules. Tailwind CSS and the display fonts load from their public CDNs.
