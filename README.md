# The Positronic Notebook

A full-screen, two-page notebook for 37 of Isaac Asimov’s robot short stories. The contents are part of the notebook itself; reading status is an inline mark on the paper. Built with HTML, CSS, and native JavaScript modules; no build step or runtime dependencies.

## Run

Run `npm run dev`, then open http://localhost:4173. The deployable application lives in `dist/`.

## Features

- Story index, collection search, reading filters and favorites.
- Individual pages with separate notes, memorable lines and questions.
- Reading status, completion dates, progress and a reading log.
- Automatic browser local storage and validated JSON export/import.
- Mobile layout, keyboard navigation and Three Laws reference.

Data uses the local-storage key `positronic-notebook:v1`. Each browser/origin has its own notebook. No backend or account is required. Export a backup to move notes between browsers or site addresses.

`npm test` checks notebook data validation and round-trip backups. `npm run check` checks JavaScript syntax.

Bibliography links are available in the About dialog. The collection groups avoid duplicates; the 14 additional Complete Robot stories are listed separately from those in I, Robot and The Rest of the Robots. Share Tech Mono provides the robotic interface typography; Caveat provides handwritten notes. Both open-source fonts and their licenses are bundled in `dist/fonts/`, so the app makes no external font requests.
