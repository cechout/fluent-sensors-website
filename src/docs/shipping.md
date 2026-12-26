# One app, three packages.

How a version gets from a commit to three packages, what the build must not change on the way, what tells the three apart, and how an update arrives in each of them.

## From a commit to three packages {#from-a-commit}

Nothing reaches `main` without a pull request, and two checks have to pass on it: `build` and `format`, both in [`pr-build.yml`](https://github.com/cechout/fluent-sensors/blob/main/.github/workflows/pr-build.yml). `build` goes further than compiling. It publishes the app the way a release does and writes the size of the result into the summary of the run, so a break in the publish shows up on the pull request and not on the day of the release.

A release starts with a version tag. [`release.yml`](https://github.com/cechout/fluent-sensors/blob/main/.github/workflows/release.yml) takes it from there: it reads the version from [`FluentSensors.csproj`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/FluentSensors.csproj), the one place it is written down, and makes all three packages out of the same commit.

```diagram packages
In a package, the name over the line is what all three carry, and under the line is what this one adds.

spoken: Four rows from top to bottom. At the top the app, one version with one publish profile, built for x64. An arrow leads from it into GitHub Actions, where release.yml builds and packs all three packages on a version tag, in runs anybody can look at. From there an arrow leads into each of the three packages, and each of them holds the app. Package 1 is the installer, which adds the entry in the start menu and the uninstaller. Package 2 is the portable zip, which adds the file portable.txt. Package 3 is the Store package, which adds the package identity and the widgets provider. The installer and the zip run together into one GitHub release, made by github-actions[bot]. The Store package goes to the Microsoft Store, which certifies it first. GitHub Actions, the GitHub release and the Microsoft Store are run by GitHub and Microsoft, not by us.
```

**Nobody packs a release by hand.** The workflow creates the release and attaches the two files itself, so every [release](https://github.com/cechout/fluent-sensors/releases) since 1.0.0 names `github-actions[bot]` as its author, and the [runs](https://github.com/cechout/fluent-sensors/actions/workflows/release.yml) that made them are public.

What it creates is a draft. A person finishes the notes and publishes it, and until then the app offers the version to nobody, because it asks GitHub for the latest published release. The Store package waits for a person as well, once Microsoft has certified it.

## What the build must not change {#build}

Two things in the build look like room for savings. Neither would fail a check, because no check starts the app.

- **Trimming stays off.** The [publish profile](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Properties/PublishProfiles/FolderProfile.pubxml) says `PublishTrimmed=false`. Trimming removes what no code seems to use, and the interop with WinRT and COM looks exactly like that. The trimmed app builds, and then it crashes on start.
- **The language folders stay.** Next to the exe are more than eighty folders with `.mui` files in them, and the app itself speaks seven languages. They belong to WinUI, which keeps its own resources nowhere else and loads the folder of the language Windows is set to. Without that folder the app starts, finds its sensors and dies with its first window. Whoever keeps only `en-US` sees it work, on an English machine.

What nothing ever loads does go. A target in the project file deletes it after the publish: the libraries only a debugger needs, the spare garbage collectors, the debug symbols.

## What tells the three apart {#three-packages}

|                    | ① installer            | ② portable zip            | ③ Store package      |
| ------------------ | ---------------------- | ------------------------- | -------------------- |
| Settings           | `%LocalAppData%`       | next to the exe           | with the package     |
| Update             | runs the new installer | copies the new files over | comes from the Store |
| Start with Windows | yes                    | no                        | yes                  |
| Windows            | 10 and 11              | 10 and 11                 | 11                   |

In the code the three are two questions, and [`AppDistribution`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/AppDistribution.cs) answers both: does the process have a package identity, and is there a `portable.txt` next to the exe. Everything in the table follows from the answers:

- ① is what is left when both are no. [Inno Setup](https://jrsoftware.org/isinfo.php) puts the app into `Program Files`, which is no place for settings, so they go to the folder of the user.
- ② is the same folder in a zip, with that one file added. The settings then go into a `Persistence` folder beside it and travel along. Start with Windows is a scheduled task, and it is not offered here because the task would outlive a folder somebody deletes.
- ③ is an [MSIX](https://learn.microsoft.com/en-us/windows/msix/overview). Its identity is what the Widgets board asks for, so only this one carries the [provider](/docs/architecture/#two-processes). It is for Windows 11 only, since the Windows App SDK supports an elevated package from there on.

## How an update arrives {#updates}

Once per start the app asks whether there is a newer version, unless you switched that off in the settings. Whom it asks depends on the package.

**The two from GitHub replace themselves.** A running process cannot overwrite its own files. So [`UpdateInstaller`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Update/UpdateInstaller.cs) downloads the file that belongs to its own package, hands a script to PowerShell, and the app exits. The script waits until the process is gone:

- ① runs the new installer, silent but with its progress on screen, since a minute in which nothing shows looks like a crash.
- ② unpacks the zip and copies it over the app folder. The settings are not in the zip, so they stay as they are.

Then it starts the app again, and it does that even if a step before failed. Each package takes its own file only: the zip over an installed app would bring `portable.txt` with it, and the settings would move into `Program Files`.

**The Store package leaves it to the Store.** ③ may not touch its own folder, so [`StoreUpdateSource`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Update/StoreUpdateSource.cs) asks the Store and has it install what it finds. The Store never says which version that is; the number and the notes come from the latest GitHub release. The other way round, a release on GitHub that the Store does not have yet is not announced there at all.

The notes are written once, in the GitHub release. The app shows them before an update, and the [changelog](/changelog/) of this site is built from them.
