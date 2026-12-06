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

## Cloudflare Pages

This is a static Pages application: Astro builds `dist/`, and Wrangler uploads it. No Cloudflare adapter, database, or server functions are required. The Pages configuration is in `wrangler.jsonc`.

### One-time setup

1. Run `npm run pages:login` to authenticate Wrangler, or provide `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in your shell environment.
2. Run `npm run pages:create` to create the Direct Upload project named `positronic-notebook` with production branch `main`. Skip this step if that project already exists in your account.
3. Run `npm run deploy` to build and publish production. Wrangler prints the deployment URL.

For a preview deployment, run `npm run deploy:preview`. It builds the app and deploys to the `preview` branch without replacing production. Both deploy commands build before uploading and exit on build failure. `npm run preview` remains a local-only preview of the build.

The project name is defined in `wrangler.jsonc` and the `pages:create` command; update both if you need a different name. The API token needs **Account → Cloudflare Pages → Edit** permission for the chosen account. Keep credentials out of Git; local `.env`, `.dev.vars`, and Wrangler state are ignored.

### GitHub Actions

The workflows follow the reusable checks-before-deployment pattern from [invoice-api](https://github.com/asankov/invoice-api/blob/main/.github/workflows/deploy.yml):

- `.github/workflows/ci.yml` checks formatting, Astro diagnostics, tests, and the production build on pull requests and non-main pushes. It can also be called by another workflow.
- `.github/workflows/deploy.yml` runs those checks on main pushes, then deploys production. It can also be run manually from the Actions tab on main. Production deployments run sequentially.

After creating the Pages project, add these **repository Actions secrets** in GitHub Settings → Secrets and variables → Actions:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Until both secrets exist, CI still runs and deployment is skipped with a setup notice. After setup, push to main or manually run the Deploy workflow. Secrets from another repository are not copied automatically.

Use this Direct Upload workflow as the deployment path; enabling a separate Pages Git integration would cause duplicate builds. See [Cloudflare’s Direct Upload CI guide](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/).

Notes remain in browser local storage. Localhost, preview, and production URLs each have separate storage; use notebook backup/restore to move notes between them.
