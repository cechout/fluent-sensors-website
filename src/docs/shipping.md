# One app, three packages.

How a version gets from a commit to three packages, what the build must not change on the way, what tells the three apart, and how an update arrives in each of them.

## From a commit to three packages {#from-a-commit}

Nothing reaches `main` without a pull request, and two checks have to pass on it: `build` and `format`, both in [`pr-build.yml`](https://github.com/cechout/fluent-sensors/blob/main/.github/workflows/pr-build.yml). `build` does more than compile. It publishes the app the way a release does and writes the size of the result into the summary of the run. Problems with publishing are therefore found in the pull request and not on the day of the release.

A release starts with a version tag. [`release.yml`](https://github.com/cechout/fluent-sensors/blob/main/.github/workflows/release.yml) reads the version from [`FluentSensors.csproj`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/FluentSensors.csproj), the only place where it is written down, and builds all three packages from the same commit.

```diagram packages
In a package, the name over the line is what all three carry, and under the line is what this one adds.

spoken: Four rows from top to bottom. At the top the app, one version with one publish profile, built for x64. An arrow leads from it into GitHub Actions, where release.yml builds and packs all three packages on a version tag, in runs anybody can look at. From there an arrow leads into each of the three packages, and each of them holds the app. Package 1 is the installer, which adds the entry in the start menu and the uninstaller. Package 2 is the portable zip, which adds the file portable.txt. Package 3 is the Store package, which adds the package identity and the widgets provider. A dashed line sets the last row apart, the places where you get them. The installer and the zip run together into one GitHub release, made by github-actions[bot]. The Store package goes to the Microsoft Store, which certifies it first. GitHub Actions, the GitHub release and the Microsoft Store are run by GitHub and Microsoft, not by us.
```

**Releases are built automatically:** The workflow creates the release and attaches the two files. Every [release](https://github.com/cechout/fluent-sensors/releases) since 1.0.0 therefore has `github-actions[bot]` as its author, and the [runs](https://github.com/cechout/fluent-sensors/actions/workflows/release.yml) that built them are public.

## What the build must not change {#build}

- **Trimming stays off:** The [publish profile](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Properties/PublishProfiles/FolderProfile.pubxml) says `PublishTrimmed=false`. Trimming removes code that seems to be unused, and this includes the interop with WinRT and COM. The trimmed app builds, but it crashes on start.
- **The language folders stay:** Next to the exe are more than eighty folders with `.mui` files, although the app itself has only seven languages. They belong to WinUI, which keeps its own resources only there and loads the folder of the language Windows is set to. Without that folder, the app crashes when it opens its first window. With only `en-US`, it works on an English Windows and crashes on others.

Files that are never loaded are removed. A target in the project file deletes them after the publish: the libraries only a debugger needs, the spare garbage collectors and the debug symbols.

## What tells the three apart {#three-packages}

|                    | ① installer            | ② portable zip            | ③ Store package      |
| ------------------ | ---------------------- | ------------------------- | -------------------- |
| Settings           | `%LocalAppData%`       | next to the exe           | with the package     |
| Update             | runs the new installer | copies the new files over | comes from the Store |
| Start with Windows | yes                    | no                        | yes                  |
| Windows            | 10 and 11              | 10 and 11                 | 11                   |

[`AppDistribution`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/AppDistribution.cs) tells the three apart with two checks: does the process have a package identity, and is there a `portable.txt` next to the exe. Everything in the table follows from the result:

- ① installer: neither of the two is true. [Inno Setup](https://jrsoftware.org/isinfo.php) installs the app into `Program Files`, which is not meant for settings, so they are saved in the folder of the user.
- ② portable zip: the same folder in a zip, with that one file added. The settings are saved in a `Persistence` folder beside it, so they move with the app. Start with Windows is a scheduled task. It is not offered here, because the task would remain after the folder is deleted.
- ③ Store: an [MSIX](https://learn.microsoft.com/en-us/windows/msix/overview). The Widgets board requires a package identity, so only this package includes the [provider](/docs/architecture/#two-processes). It is for Windows 11 only, because the Windows App SDK does not support elevated packages on Windows 10.

## How an update arrives {#updates}

The app checks for a newer version once per start, unless this is switched off in the settings. Where it checks depends on the package.

**The installer and the portable zip update themselves:** A running process cannot overwrite its own files. [`UpdateInstaller`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Update/UpdateInstaller.cs) therefore downloads the file for its own package and starts a PowerShell script, and the app exits. The script waits until the process has ended:

- ① installer: runs the new installer without any questions. Its progress is shown, because otherwise it would look like a crash.
- ② portable zip: unpacks the zip and copies it over the app folder. The settings are not in the zip, so they stay as they are.

After that it starts the app again, even if a step before failed. Each package uses only its own file. Copying the zip over an installed app would add `portable.txt`, and the settings would move into `Program Files`.

**The Store package is updated by the Store:** ③ is not allowed to change its own folder, so [`StoreUpdateSource`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Update/StoreUpdateSource.cs) asks the Store for an update and lets the Store install it. The Store does not report the version number, so the number and the notes come from the latest GitHub release. A release that is on GitHub but not yet in the Store is not announced in this package.

The notes are written once, in the GitHub release. The app shows them before an update, and the [changelog](/changelog/) of this site is built from them.
