# From a clone to a running app.

What the app is built on, what has to be installed before the first build, the two things about building it that are not the usual, and what sits in which folder.

## What the app is {#what-it-is}

Fluent Sensors is a hardware monitor for Windows 10 and 11, written in C# on .NET 10 with [WinUI 3](https://github.com/microsoft/microsoft-ui-xaml) and the [Windows App SDK](https://github.com/microsoft/WindowsAppSDK). It reads its sensors through [LibreHardwareMonitorLib](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor), which reaches the parts that have no API of their own through the [PawnIO](https://pawnio.eu) kernel driver; the graphs are drawn by [LiveCharts2](https://github.com/Live-Charts/LiveCharts2) on [SkiaSharp](https://github.com/mono/SkiaSharp). It is a native app rather than a web view in a window, and the point of it is that it looks and behaves like one.

Every build is x64. WinUI 3 has no `Any CPU` configuration, so the platform is not a preference here but the only option there is. The app also needs administrator rights to read the hardware at all, which matters as soon as you want to run it from Visual Studio.

It ships three ways: an installer, a portable zip, and an MSIX in the [Microsoft Store](https://apps.microsoft.com/detail/9PK7F87MWXKF). They are the same app with three different ideas of where it lives and how it updates itself, and [`AppDistribution`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/AppDistribution.cs) is the single thing that knows which of the three is running. Ask it rather than guessing from a path, and ask it before assuming that self-update exists at all, because in the Store build the Store does the updating. [Shipping](/docs/shipping/) goes through all three.

## What you need before the first build {#prerequisites}

[Visual Studio 2026](https://visualstudio.microsoft.com/), because the project targets .NET 10, with two workloads from the Visual Studio Installer:

- **.NET desktop development**
- **WinUI application development**, with _.NET WinUI app development tools_ ticked in the optional components beside it

**Start Visual Studio as administrator.** The app needs elevation to read sensors, and a Visual Studio that does not have it cannot launch the app at all. This is the one piece of setup that is easy to miss and gives the least helpful error when it is missed.

PawnIO is not needed to build or run anything. Without it the CPU registers, the mainboard chips and the memory SPD report nothing and everything else reads as usual, so a machine without the driver is a perfectly good development machine; it is just not one you can check a CPU temperature on.

## Build and run {#build}

Clone it together with its submodule:

```powershell
git clone --recurse-submodules https://github.com/cechout/fluent-sensors.git
```

The build fails without this flag, and the error message does not name the cause. The windows of the taskbar button and the flyout come from a library of their own, and without the submodule its folder is empty. The restore skips the missing project and still succeeds; the build then stops in the XAML compiler, with dozens of errors about types that do exist. `git submodule update --init` fills the folder, and after that the restore has to run again.

In Visual Studio: open [`FluentSensors.slnx`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors.slnx), set the solution platform to `x64`, set the launch profile to `FluentSensors (Unpackaged)`, press F5.

From a command line, restore first and then build:

```powershell
dotnet restore FluentSensors/FluentSensors.csproj -p:Platform=x64 -r win-x64 -p:SelfContained=true
```

```powershell
dotnet build FluentSensors/FluentSensors.csproj -c Release -p:Platform=x64 -p:RuntimeIdentifier=win-x64 -p:SelfContained=true
```

Publishing has a rule of its own: it goes through the [`FolderProfile`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Properties/PublishProfiles/FolderProfile.pubxml) publish profile and only after a full build has run. The XAML compiler resolves `x:Bind` against types from the project itself, and it does that in `MarkupCompilePass2` against the assembly a build produces. Publish a fresh checkout without one and it fails with `WMC0909` or `WMC9999`, which also do not say why.

## A tour of the repository {#repository}

The app lives in one repository, [cechout/fluent-sensors](https://github.com/cechout/fluent-sensors), with a single library in it as a submodule, and [AGENTS.md](https://github.com/cechout/fluent-sensors/blob/main/AGENTS.md) at its root is where the conventions are written down.

```text
fluent-sensors/
├── FluentSensors/                the app itself
│   ├── Common/                   helpers that cross everything: csv, localization, sensors, ui
│   ├── Controls/                 the reusable pieces: a graph, a row, a tile, a threshold
│   ├── Core/                     the infrastructure: Lhm, Startup, StaticInfo, Update
│   ├── Features/                 one folder per screen, its view and its view model together
│   ├── Persistence/              the models and the services that write to disk
│   └── Strings/                  one folder per language, Resources.resw and Terms.resw
├── FluentSensors.WidgetProvider/ the COM server behind the Windows widgets board
├── FluentTaskbarKit/             the windows of the taskbar button and the flyout, a submodule
├── Setup/                        the installer script, the MSIX packaging, the submission
├── .github/                      the workflows, the templates and the public README
├── FluentSensors.slnx            the solution, which holds all three projects
└── AGENTS.md                     the conventions a change is expected to follow
```

Three things in that list are worth a sentence each.

[`Features/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Features) is where a screen lives, and a screen is a folder rather than a pair of files in two distant places: the view, its view model and any window it owns stand together. [`Core/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Core) is what they all stand on, and [`LhmHardwareTreeService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Lhm/LhmHardwareTreeService.cs) in it is the one every page eventually reads from.

[`FluentSensors.WidgetProvider/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors.WidgetProvider) is a second project and not a folder of the first. The Windows widgets board starts it as a COM server without elevation, which the app itself could never be, so the two are separate processes that talk over a named pipe. It is packed into the MSIX build only, since the board has no way to reach an app that was installed from a zip.

[`FluentTaskbarKit/`](https://github.com/cechout/fluent-taskbar-kit) is a repository of its own, shared with another app of ours. It holds the two windows the app puts at the taskbar, the button and the flyout: how they get there, how they move and what they are made of. What they show stays in the app, in `Features/TaskbarWidget/`. A change to the windows is committed and pushed over there first, and the app then takes the new commit.

The prefix on a type name says where its data comes from, and it is worth knowing before the first search: `Lhm` for everything facing LibreHardwareMonitorLib, `Win` for everything reading Windows itself, WMI, Win32 and DXGI.
