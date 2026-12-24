# Where everything sits.

Two processes, the folders they are written in, the library beside them, the services the whole app hangs on, the threads they run on and where the state is kept.

## Two processes, one package {#two-processes}

The app is one process, and it draws every surface it has: the main window, the taskbar button and its flyout, the widgets on the desktop. One surface is the exception, and it is the reason there is a [second executable](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors.WidgetProvider) at all.

The Widgets board of Windows does not let an app draw into it. A board widget is a [provider](https://learn.microsoft.com/en-us/windows/apps/develop/widgets/), a COM server that Windows starts when it wants a card, and Windows starts it from a medium integrity context. It will not talk to an elevated COM server, and an elevated process cannot reach `WidgetManager` from the other side either. [`FluentSensors.exe`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/app.manifest) is `requireAdministrator`, because reading a CPU register needs a driver, so the two can never be the same process.

```diagram processes
The same pipe carries back what the board reports: which widgets exist, and how big.
The second exe ships in the Store build only.

spoken: Three boxes stacked. At the top, FluentSensors.exe, which runs elevated, reads the sensors and draws the card. A line crosses the drawing under it: above it everything runs elevated, below it everything runs as the user. Under the line sits FluentSensors.WidgetProvider.exe, a second executable of ours with no window of its own, which holds the last card and answers the board. An arrow carries the finished card from the app down to the provider. The provider hands it on to the Widgets board of Windows. The board is the only surface the app never draws itself.
```

Which of the two owns the pipe follows from the same boundary, and it is the opposite of what you would guess. **The provider is the server, the app is the client.** A pipe created by the elevated process carries a high [integrity](https://learn.microsoft.com/en-us/windows/win32/secauthz/mandatory-integrity-control) label, and no-write-up stops the medium provider from writing into it; an elevated client may always write down. One flag goes with that: `PipeOptions.CurrentUserOnly` sits on the server only, because .NET compares the owner of the pipe with the owner of the client token, which is the administrators group while elevated, so an elevated client that sets it connects and drops again at once.

The app renders, the provider forwards. A board widget has no XAML, so a graph cannot be the control the rest of the app uses: it is drawn offscreen with SkiaSharp and travels as a PNG in a data URI. Sensor values, colours, units and the time span all stay in the app, and the provider keeps nothing but the last card per widget, which it hands to the board as an `UpdateWidget` call and the note it shows while the app is not running.

All of this needs package identity, so it exists in the Store and MSIX builds and nowhere else. The installer and the portable build do not carry the provider, and the board is simply not one of the surfaces there.

## The layers {#layers}

Inside the app project the folders are the layers, and which one a file belongs in is a question about who needs it:

- [`Core/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Core) is the machinery the app is built on and the user never sees: the polling loop, the hardware tree, the static facts, autostart, the updater.
- [`Features/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Features) is one folder per part of the app you can point at. A feature owns its page, its view models and the services only it uses, but they are not sealed off from each other, and the sensors page is why: choosing which sensors a widget, the taskbar or the CSV log shows happens there, so it reaches into all four.
- [`Common/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Common) is what more than one feature needs and no feature owns: the CSV writer, the markdown reader, the localization helpers, the sensor name rules.
- [`Controls/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Controls) holds the controls that more than one page uses, [`Strings/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Strings) the translations, [`Persistence/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Persistence) everything that survives a restart.

The rule that keeps it apart is short: if two features need it, it does not belong to either of them, and it moves down a layer rather than sideways. Downward that holds without an exception: nothing in `Core/` reaches up into a feature, and nothing in `Common/` reaches into `Core/` or into a feature at all.

The pattern inside a feature is strict MVVM. The view binds and does nothing else, the view model holds what is on screen, and the work happens in a service. That is why the pages have no idea where a reading comes from: they bind to objects that a service keeps up to date.

## The library beside the app {#library}

Two windows of the app are not built in its repository. The taskbar button and the flyout come from [Fluent Taskbar Kit](https://github.com/cechout/fluent-taskbar-kit), a WinUI class library of ours, because another app of ours shows the same two. It is the rule from above taken one step further: what two features need moves down a layer, and what two apps need moves out of the app.

```diagram library
In a window of the library, the name over the line is what the app puts in, and under the line is what the library brings itself.

spoken: Two rows with two boxes each. The upper row is the app, the repository fluent-sensors, the lower row is the library, the repository fluent-taskbar-kit, and a dashed line runs between them. On the left, TaskbarWidgetContent is what the button shows: the graphs, the length, the padding and the settings. An arrow leads from it down into TaskbarWidgetWindow, which holds it as its content and brings the place on the taskbar, the dragging, the monitors and the look of the button. On the right, TaskbarFlyoutView is what the flyout shows: the graphs, the time range and the drawer. An arrow leads from it down into FlyoutWindow, which holds it as its content and brings the card, the shadow, the material and the slide. The two boxes of the app and their names inside the windows are in the accent colour.
```

**The library knows nothing of the app.** There is no sensor, no setting and no view model of ours in it. What it brings is how something sits in Windows: embedding into the taskbar, the place along it, dragging, further monitors and the look of a taskbar button, and for the flyout the card with its material, its shadow and its slide. The app brings what stands inside, how long or how tall that is, and what the user has set.

The content gets into the two windows in different ways:

- **The button asks for it.** The app gives a [`TaskbarWidgetHost`](https://github.com/cechout/fluent-taskbar-kit/blob/main/Taskbar/TaskbarWidgetHost.cs) one object that implements [`ITaskbarWidgetContent`](https://github.com/cechout/fluent-taskbar-kit/blob/main/Taskbar/ITaskbarWidgetContent.cs), and here that is [`TaskbarWidgetContent`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/TaskbarWidget/TaskbarWidgetContent.cs). The host makes the windows, one per taskbar, and each of them calls `CreateContent` for what it shows and asks for the length again whenever it is placed.
- **The flyout is handed it.** [`TaskbarFlyout`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/TaskbarWidget/TaskbarFlyout.cs) creates the one [`FlyoutWindow`](https://github.com/cechout/fluent-taskbar-kit/blob/main/FlyoutWindow.xaml.cs) itself and passes [`TaskbarFlyoutView`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/TaskbarWidget/TaskbarFlyoutView.xaml.cs) and the footer to the constructor. The rest is callbacks the window asks when it opens: `AnchorProvider` for the place, `CardHeightRequest` for the height of the card.

It is a git submodule and a project reference, not a package, so the library is compiled along with the app and stays at the commit the app names. A change to it is two commits for that reason: one in the library, pushed first, and one in the app that moves the submodule on. Without the first push the app names a commit nobody else can fetch.

## The services everything hangs on {#services}

There is no dependency injection container. Every long-lived service is a singleton reached as `Service.Instance`, and [`App.xaml.cs`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/App.xaml.cs) is the one place that wakes them, in an order that matters: the settings before anything that reads a setting, the window state before the migration that reads the old pin list out of it.

Three of them carry the app:

- [`HardwareMonitorService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/HardwareMonitorService.cs) is the single polling loop, and the chapter on readings is about what it does.
- [`LhmHardwareTreeService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Lhm/LhmHardwareTreeService.cs) is the backbone: one live object per sensor, grouped by device, updated in place. Everything bindable in the main window hangs off it, and it marshals every change to the UI thread itself.
- [`WinStaticInfoService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/StaticInfo/WinStaticInfoService.cs) holds the facts that do not tick, the names, the capacities, the link widths. They are read once at startup on a thread pool thread so the window does not wait for WMI, and read again when Windows reports that a device, the network or a display changed.

The tree is also where hardware leaving is handled, and every consumer has to expect it. A sensor that goes quiet keeps its entry and turns inactive with its last value; a device that is unplugged or switched off leaves the groups entirely.

## Which thread is which {#threads}

Four threads matter, and only one of them may touch anything on screen:

- the UI thread, where WinUI lives and every bound property has to change,
- the polling thread, which owns the loop and raises one event per tick,
- the thread of the Windows source, which runs on its own cadence and only publishes its last values, so a slow WMI call never holds a tick up,
- and the thread pool, which the static facts are read on at startup.

Everything that crosses into the UI goes through [`DispatcherQueue.TryEnqueue`](https://learn.microsoft.com/en-us/windows/windows-app-sdk/api/winrt/microsoft.ui.dispatching.dispatcherqueue). The one thing worth remembering is the other half of that rule: the hardware tree already marshals its own changes, so a consumer that is driven by the tree must not enqueue a second time. A nested dispatch is another hop, another frame of delay, and it buys nothing.

## Where state lives {#state}

State in the app is one of three things, and they have nothing to do with each other.

**What is true right now** lives in the hardware tree, in memory, and is gone when the app closes. There is one object per sensor and the whole app reads the same one.

**What a view is drawing** lives in its view model. A graph owns its own ring of points, one per tick for the span it covers, which is why the taskbar keeps two sets for the same sensor, one for the button and one for the flyout. The span is set on the view model and not on the control, so one view model must never be bound in two places that draw different spans: the last one applied wins for both, and the other graph quietly changes its scale.

**What survives a restart** is JSON on disk, and [`PersistenceService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Persistence/Services/PersistenceService.cs) is the only code that touches a file. Five services sit on top of it, one per kind of state: the settings, the sensor states, the window geometry, the sensor switches and the selection profiles. They each load their own slice at launch and write back when something changes, so a crash costs at most the last change rather than the whole file.
