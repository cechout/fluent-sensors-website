# From a clone to a running app.

What the app is built on, what has to be installed before the first build, what is special about the build, and what is in which folder.

## What the app is {#what-it-is}

Fluent Sensors is a hardware monitor for Windows 10 and 11, written in C# on .NET 10 with [WinUI 3](https://github.com/microsoft/microsoft-ui-xaml) and the [Windows App SDK](https://github.com/microsoft/WindowsAppSDK). It reads its sensors through [LibreHardwareMonitorLib](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor). For hardware that Windows has no API for, the library uses the [PawnIO](https://pawnio.eu) kernel driver. The graphs are drawn by [LiveCharts2](https://github.com/Live-Charts/LiveCharts2) on [SkiaSharp](https://github.com/mono/SkiaSharp). It is a native app, not a web view in a window.

WinUI 3 has no `Any CPU` configuration, so every build is x64. The app also needs administrator rights to read the hardware, which matters when you run it from Visual Studio.

The app ships in three ways: an installer, a portable zip, and an MSIX in the [Microsoft Store](https://apps.microsoft.com/detail/9PK7F87MWXKF). All three are the same app. They differ in where the app is installed and how it updates. [`AppDistribution`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/AppDistribution.cs) tells the code which of the three is running. Use it instead of checking paths, and check it before anything that has to do with updates, because the Store build is updated by the Store. [Shipping](/docs/shipping/) describes all three.

## What you need before the first build {#prerequisites}

[Visual Studio 2026](https://visualstudio.microsoft.com/), because the project targets .NET 10, with two workloads from the Visual Studio Installer:

- **.NET desktop development**
- **WinUI application development**, with _.NET WinUI app development tools_ ticked in the optional components beside it

**Start Visual Studio as administrator:** The app needs administrator rights to read sensors. Without them, Visual Studio cannot start the app, and the error message is not very helpful.

PawnIO is not needed to build or run the app. Without it, the CPU registers, the mainboard chips and the memory SPD report nothing, and everything else works as usual. You can develop without the driver, but you cannot check values such as the CPU temperature.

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

To publish, run a full build first and then use the [`FolderProfile`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Properties/PublishProfiles/FolderProfile.pubxml) publish profile. The XAML compiler resolves `x:Bind` against types from the project itself. It does this in `MarkupCompilePass2` and needs the assembly from the build. Without a build, publishing fails with `WMC0909` or `WMC9999`, and neither error names the cause.

## A tour of the repository {#repository}

The app lives in one repository, [cechout/fluent-sensors](https://github.com/cechout/fluent-sensors), with one library in it as a submodule. The conventions are written down in [AGENTS.md](https://github.com/cechout/fluent-sensors/blob/main/AGENTS.md) at its root.

```text
fluent-sensors/
├── FluentSensors/                the app itself
│   ├── Common/                   helpers used everywhere: csv, localization, sensors, ui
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

[`Features/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Features) has one folder per screen. The view, its view model and any window it owns are in the same folder. All of them build on [`Core/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Core). It contains [`LhmHardwareTreeService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Lhm/LhmHardwareTreeService.cs), where every page gets its readings from.

[`FluentSensors.WidgetProvider/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors.WidgetProvider) is a separate project. The Windows widgets board starts it as a COM server without administrator rights. The app itself always runs with them, so the two are separate processes that communicate over a named pipe. The provider is only part of the MSIX build, because the board does not work with an app that was installed from a zip.

[`FluentTaskbarKit/`](https://github.com/cechout/fluent-taskbar-kit) is a repository of its own, shared with another app of ours. It contains the two windows at the taskbar, the button and the flyout: how they are placed, how they move and what they look like. Their content stays in the app, in `Features/TaskbarWidget/`. A change to the windows is committed and pushed in the library first, and then the app takes the new commit.

The prefix of a type name says where its data comes from: `Lhm` for LibreHardwareMonitorLib, `Win` for Windows itself (WMI, Win32 and DXGI).
