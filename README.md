# The Positronic Notebook

A full-screen Astro notebook for Isaac Asimov’s 37 robot short stories. The contents form the left page; each story has a writing page with notes, memorable lines, questions, reading status, and favorites.

## Local development

```sh
npm install
npm run dev
```

Open <http://localhost:4173>. The server binds to loopback and keeps the original port so existing notes remain available. No account or hosting service is needed. Astro requires a supported Node version; a project-local Node 22 runtime is included for npm scripts without changing your system Node.

## Commands

- `npm run dev`: local Astro server with live updates.
- `npm run build`: generate the static site in `dist/`.
- `npm run preview`: serve the static build locally (stop the dev server first).
- `npm test`: validate story IDs, notebook data, and backup round trips.
- `npm run check`: check Astro templates and project diagnostics.
- `npm run format` / `npm run format:check`: format or check source files.

## Source structure

- `src/pages/index.astro`: the notebook route.
- `src/layouts/NotebookLayout.astro`: document metadata and shared styles.
- `src/components/`: contents, writing page, editor, navigation, and dialog templates.
- `src/scripts/`: browser controller, story index, dialogs, and backup interactions.
- `src/lib/notebook-store.js`: pure storage schema, validation, and date helpers.
- `src/data/stories.js`: story bibliography.
- `src/styles/`: readable base, contents, writing, dialog, and responsive styles.
- `public/fonts/`: bundled Share Tech Mono and Caveat fonts and licenses.

Astro builds the page and bundles its browser JavaScript. No UI framework or backend is needed. `dist/`, `.astro/`, and `node_modules/` are generated and ignored.

## Persistence

The existing `positronic-notebook:v1` local-storage key and backup format are preserved. Notes stay in the same browser and origin. Export a JSON backup to move between browsers or site addresses, or before clearing site data. Restoring validates a backup and asks before replacing current notes.

Bibliography links are in the About dialog. Collection groups avoid duplicate stories: “More from The Complete Robot” contains its 14 stories not already filed under I, Robot or The Rest of the Robots. The Complete Robot filter shows all 31 stories in that collection.
