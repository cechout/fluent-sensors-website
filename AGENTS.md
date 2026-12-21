# FluentSensors Website Development Guidelines

This repository is the website of Fluent Sensors, a WinUI 3 desktop app that reads hardware sensors and
shows them in a native Windows 11 interface. The app itself lives in its own repository,
[cechout/fluent-sensors](https://github.com/cechout/fluent-sensors). The site is a static SvelteKit build
with fluent-svelte for the Windows 11 look, deployed to GitHub Pages and served on its own domain.

- Keep the work scoped to what was asked. Avoid opportunistic refactors, formatting churn, dependency
  bumps and drive-by renames.
- Read the surrounding code before adding an abstraction. Prefer the component and folder patterns the
  site already uses.
- Preserve existing comments verbatim when you change the code around them.
- Everything is English: code, comments, commit messages and site text.
- Always follow `.editorconfig`. Text files are LF; `.gitattributes` pins the checkout.
- The site is static. Anything that needs data from outside (releases, version numbers) is fetched at
  build time, never from the visitors browser.
- The look follows Windows 11 Fluent design, the same language the app uses. A control that exists in
  WinUI should look and behave like its WinUI counterpart, not like a generic web control.
- Prefer targeted search over full file reads, and cap any command whose output could be large.

## Comment Style

A comment explains what a piece of code does and why it exists, not how the framework works underneath.
Weight scales with how non-obvious the reason is. A helper whose name already says everything needs no
comment at all.

The points below describe the style the code currently follows. They are recommendations, not entry
requirements: bring your own style if you prefer one, and expect these to shift over time.

- JSDoc blocks are not used. No `/** ... */` with `@param` or `@returns`; plain `//` single-line comments
  in TypeScript and JavaScript, `/* */` in CSS. The types carry the signature.
- Section headers inside a file are written as `// === section name ===` (in CSS
  `/* === section name === */`), lowercase, three equals signs, with a blank line above and below, rather
  than as multi-line banner dividers.
- Related constants or tokens are grouped under a `// topic name` or `// --- topic name ---` subheader,
  with short trailing comments on the individual lines.
- A comment that only restates the line below it, or that defends an option nobody took, is usually
  better left out.
- Comments are kept short: one or two lines for what the code does and the one thing that is not
  obvious, the unit once on a group line, a trailing comment in a few words, and no history of how the
  code got to where it is.

Two tags mark code that is not ordinary. Use each only for what it names:

- `// --- workaround: short name ---` for a bug in a browser or a third-party library, never for one of
  ours. State the problem, link the issue or the confirmed repro, then state the fix.
- `// --- revisit: short name ---` for a deliberate temporary shape that has a named trigger for
  changing it.

Markup comments in `.svelte` and `.html` files put two spaces inside the markers (`<!--  note  -->`).
When the text does not fit on one line it becomes a block with the markers on their own lines, rather
than several stacked one-liners. A double hyphen inside an HTML comment is invalid, so the tags are
written plainly there: `<!--  workaround: short name  -->`.

## Project Structure

```text
FluentSensors-Website/
├── src/
│   ├── docs/         the developer documentation, one markdown file per chapter
│   ├── lib/          page sections, the app preview, fluent-svelte patches, the release loader, styles
│   ├── posts/        the blog posts, a folder each with its index.md and pictures
│   └── routes/       one folder per page: the start page, changelog, blog, privacy
├── static/           images, icons, CNAME
└── .github/          the deploy workflow
```

The tree fills in as the site is built; keep this section in step with the real folders.

## Build

The site needs Node.js (current LTS) and npm. Keep `#` and `&` out of the checkout path: Vite cannot
serve a project from a path with `#`, and on Windows npm runs scripts through cmd.exe, which splits the
command at `&`.

```powershell
npm install
npm run dev      # local server with hot reload
npm run build    # static output into build/
npm run preview  # serves the build output
```

## Test

There is no test suite. The bar for a change is that `npm run build` stays green and that the page it
touches was opened in a browser and looked at, in light and dark theme and at a narrow width. Report what
you did not verify instead of implying it passed.

## Commit & Push

Run these before committing, and stage only what belongs to the change:

```powershell
git status --short
git diff --check
```

Branches are `feature/`, `fix/`, `chore/`, `refactor/` or `docs/` followed by a short name.

A one-line commit message is recommended. Pull requests are squash merged, so the individual commits are
collapsed into one anyway and only the pull request title survives on `main`.

```text
feat: add the feature tiles below the app preview
fix: keep the theme switch in sync with the system theme
chore: bump fluent-svelte
```

## Open a PR

Pull requests target `main` and are squash merged, so the pull request title becomes the commit message
on `main` and has to carry the same prefix a hand-written commit would.

Reference issues without closing them, as `Part of #N`.

Size the description by the diff:

- A fix with one cause gets one or two bullets and nothing else. No paragraph.
- A small feature, or a fix whose behaviour change would surprise a reader, gets two sentences and up to
  three bullets.
- A branch that adds a new page or a new data source gets the full shape.

The opening paragraph carries context the diff cannot. Do not argue the fix in the body: why a change is
correct belongs in the code comment.

## Things That Must Not Change

These are load-bearing. Breaking one of them fails on the live site or for the app, not in the build.

- **The changelog lists published releases only.** Drafts and prereleases of the app repository never
  show up, the same rule the in-app updater follows. A draft on the site would announce a version nobody
  can download yet.
- **The privacy policy URL stays stable.** The Microsoft Store listing of the app points at it; moving
  the page breaks the listing until a new submission goes through.
- **`static/CNAME` stays.** GitHub Pages reads the custom domain from it on every deploy; dropping it
  takes the site off its domain.
