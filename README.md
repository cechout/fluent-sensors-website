# Fluent Sensors Website

<p align="left">
  <a href="https://fluentsensors.com"><img alt="Website" src="https://img.shields.io/badge/live-fluentsensors.com-0284c7"></a>
  <a href="https://github.com/cechout/fluent-sensors-website/actions/workflows/deploy.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/cechout/fluent-sensors-website/deploy.yml?label=deploy"></a>
  <a href="LICENSE.txt"><img alt="License" src="https://img.shields.io/badge/license-MIT-brightgreen"></a>
</p>

The website of [Fluent Sensors](https://github.com/cechout/fluent-sensors), live at **[fluentsensors.com](https://fluentsensors.com)**. A static site built with SvelteKit and [fluent-svelte](https://github.com/tropicaaal/fluent-svelte), so a control on the page looks and behaves like its WinUI counterpart rather than like a generic web control.

## 🌐 What is on it

- **Start page:** what the app is, the feature tiles, the download links and the questions people ask.
- **Changelog:** a page for every published release, built from the releases of the app repository. Drafts and prereleases never show up, the same rule the in-app updater follows.
- **Blog:** posts written by hand, each a folder with its text and its pictures.
- **Docs:** the developer documentation, one markdown file per chapter, with the drawings generated from data rather than drawn by hand.
- **Privacy:** the policy the Microsoft Store listing of the app points at.

## 🛠️ How to run it

Needs Node.js (current LTS) and npm. Keep `#` and `&` out of the checkout path: Vite cannot serve a project from a path with `#`, and npm runs scripts through `cmd.exe` on Windows, which splits the command at `&`.

```powershell
npm install
npm run dev
```

| Command           | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | local server with hot reload        |
| `npm run build`   | static output into `build/`         |
| `npm run preview` | serves what the build wrote         |
| `npm run check`   | svelte-check over the whole project |
| `npm run lint`    | prettier, in check mode             |

The build reads the releases of the app repository while it prerenders. Without a `GITHUB_TOKEN` in the environment that runs into the rate limit of the GitHub API after a few builds.

## 🚀 How it deploys

A push to `main` runs the deploy workflow, which builds the site and publishes it to GitHub Pages. The same workflow runs nightly and on a `repository_dispatch`, so a new app release reaches the changelog without a commit. `static/CNAME` holds the domain; with GitHub Actions as the Pages source, that file is what keeps the custom domain.

## ⚖️ License

The code is [MIT](LICENSE.txt).

The written content of the site, its documentation chapters and the drawings in them are © 2026 Daniel Čech; the name Fluent Sensors and the app icon are the marks of the app. Ask before reusing those, and take the code freely.
