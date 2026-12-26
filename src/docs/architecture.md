# Where everything sits.

The two processes, the folders, the library beside the app, the main services, the threads, and where state is kept.

## Two processes, one package {#two-processes}

The app is one process and draws its surfaces itself: the main window, the taskbar button and its flyout, the widgets on the desktop. The only exception is the Widgets board of Windows, which needs a [second executable](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors.WidgetProvider).

The Widgets board does not let an app draw into it. A board widget is a [provider](https://learn.microsoft.com/en-us/windows/apps/develop/widgets/), a COM server that Windows starts when it needs a card. Windows starts it with medium integrity and does not talk to an elevated COM server. An elevated process cannot reach `WidgetManager` either. [`FluentSensors.exe`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/app.manifest) is `requireAdministrator`, because reading a CPU register needs a driver. That is why the two have to be separate processes.

```diagram processes
The same pipe carries back what the board reports: which widgets exist, and how big.
The second exe ships in the Store build only.

spoken: Three boxes stacked. At the top, FluentSensors.exe, which runs elevated, reads the sensors and draws the card. A line crosses the drawing under it: above it everything runs elevated, below it everything runs as the user. Under the line sits FluentSensors.WidgetProvider.exe, a second executable of ours with no window of its own, which holds the last card and answers the board. An arrow carries the finished card from the app down to the provider. The provider hands it on to the Widgets board of Windows. The board is the only surface the app never draws itself.
```

**The provider is the pipe server, the app is the client:** A pipe created by the elevated process has a high [integrity](https://learn.microsoft.com/en-us/windows/win32/secauthz/mandatory-integrity-control) label, and Windows does not let the medium provider write into it. The other way round it works, because an elevated client may write to a medium server. `PipeOptions.CurrentUserOnly` is set on the server only. .NET compares the owner of the pipe with the owner of the client token, and for an elevated process that is the administrators group. An elevated client with this flag would connect and disconnect again at once.

The app renders the card and the provider passes it on. A board widget has no XAML, so it cannot use the graph control of the app. Each graph is drawn offscreen with SkiaSharp and sent as a PNG in a data URI. Sensor values, colours, units and the time span stay in the app. The provider only keeps the last card of each widget, which it hands to the board with an `UpdateWidget` call, and the note it shows while the app is not running.

All of this needs a package identity, so it only exists in the Store and MSIX builds. The installer and the portable build do not include the provider, and the board is not available there.

## The layers {#layers}

Inside the app project the folders are the layers. Where a file belongs depends on who needs it:

- [`Core/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Core) contains what runs in the background: the polling loop, the hardware tree, the static facts, autostart and the updater.
- [`Features/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Features) has one folder for each visible part of the app. A feature contains its page, its view models and the services only it uses. Features can still use each other. On the sensors page, for example, you choose which sensors a widget, the taskbar, the Widgets board and the CSV log show, so it uses all four of them.
- [`Common/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Common) contains what more than one feature needs: the CSV writer, the markdown reader, the localization helpers and the sensor name rules.
- [`Controls/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Controls) holds the controls that more than one page uses, [`Strings/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Strings) the translations, [`Persistence/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Persistence) everything that survives a restart.

If two features need the same code, it moves down a layer and not into one of the two. The lower layers never use the upper ones: nothing in `Core/` uses a feature, and nothing in `Common/` uses `Core/` or a feature.

Features follow a strict MVVM pattern. The view only binds, the view model holds what is on screen, and the work is done in a service. The pages do not know where a reading comes from, they bind to objects that a service keeps up to date.

## The library beside the app {#library}

Two windows of the app are not built in its repository. The taskbar button and the flyout come from [Fluent Taskbar Kit](https://github.com/cechout/fluent-taskbar-kit), a WinUI class library of ours, because another app of ours uses the same two.

```diagram library
In a window of the library, the name over the line is what the app puts in, and under the line is what the library brings itself.

spoken: Two rows with two boxes each. The upper row is the app, the repository fluent-sensors, the lower row is the library, the repository fluent-taskbar-kit, and a dashed line runs between them. On the left, TaskbarWidgetContent is what the button shows: the graphs, the length, the padding and the settings. An arrow leads from it down into TaskbarWidgetWindow, which holds it as its content and brings the place on the taskbar, the dragging, the monitors and the look of the button. On the right, TaskbarFlyoutView is what the flyout shows: the graphs, the time range and the drawer. An arrow leads from it down into FlyoutWindow, which holds it as its content and brings the card, the shadow, the material and the slide. The two boxes of the app and their names inside the windows are in the accent colour.
```

**The library does not depend on the app:** It contains no sensor, no setting and no view model of ours. For the button it handles the embedding into the taskbar, the position, dragging, further monitors and the look of a taskbar button. For the flyout it provides the card with its material, its shadow and its slide animation. The app provides the content, its length or height, and the settings of the user.

The content gets into the two windows in different ways:

- **The button asks for it:** The app gives a [`TaskbarWidgetHost`](https://github.com/cechout/fluent-taskbar-kit/blob/main/Taskbar/TaskbarWidgetHost.cs) an object that implements [`ITaskbarWidgetContent`](https://github.com/cechout/fluent-taskbar-kit/blob/main/Taskbar/ITaskbarWidgetContent.cs), in this case [`TaskbarWidgetContent`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/TaskbarWidget/TaskbarWidgetContent.cs). The host creates one window per taskbar. Each window calls `CreateContent` to get its content and asks for the length again whenever it is placed.
- **The flyout receives it:** [`TaskbarFlyout`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/TaskbarWidget/TaskbarFlyout.cs) creates the [`FlyoutWindow`](https://github.com/cechout/fluent-taskbar-kit/blob/main/FlyoutWindow.xaml.cs) itself and passes [`TaskbarFlyoutView`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/TaskbarWidget/TaskbarFlyoutView.xaml.cs) and the footer to the constructor. When the window opens, it asks for the rest through callbacks: `AnchorProvider` for the position, `CardHeightRequest` for the height of the card.

The library is a git submodule and a project reference, not a package. It is compiled together with the app and stays at the commit the app points to. A change to it therefore needs two commits: first one in the library, which has to be pushed, and then one in the app that updates the submodule. If the first one is not pushed, the app points to a commit that nobody else can fetch.

## The main services {#services}

There is no dependency injection container. Every long-lived service is a singleton, available as `Service.Instance`. They are all started in [`App.xaml.cs`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/App.xaml.cs), and the order matters: the settings before anything that reads a setting, the window state before the migration that reads the old pin list from it.

The three most important ones:

- [`HardwareMonitorService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/HardwareMonitorService.cs) is the single polling loop. [How a reading is made](/docs/how-a-reading-is-made/#polling-loop) explains it.
- [`LhmHardwareTreeService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Lhm/LhmHardwareTreeService.cs) holds one live object per sensor, grouped by device and updated in place. The main window binds to these objects. The service marshals every change to the UI thread itself.
- [`WinStaticInfoService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/StaticInfo/WinStaticInfoService.cs) holds the facts that do not change with every tick, such as names, capacities and link widths. They are read once at startup on a thread pool thread, so that the window does not wait for WMI. They are read again when Windows reports that a device, the network or a display has changed.

Sensors and devices can disappear while the app runs, and all code that uses the hardware tree has to handle this. A sensor that stops reporting keeps its entry and becomes inactive with its last value. A device that is unplugged or switched off is removed from the groups.

## Which thread is which {#threads}

There are four important threads, and only the UI thread may change anything on screen:

- the UI thread, where WinUI runs and every bound property has to be changed,
- the polling thread, which owns the loop and raises one event per tick,
- the thread of the Windows source, which runs at its own interval and only publishes its last values, so a slow WMI call does not delay a tick,
- and the thread pool, which reads the static facts at startup.

Every change to the UI from another thread goes through [`DispatcherQueue.TryEnqueue`](https://learn.microsoft.com/en-us/windows/windows-app-sdk/api/winrt/microsoft.ui.dispatching.dispatcherqueue). The hardware tree already does this for its own changes, so code that reacts to the tree must not enqueue again. A second dispatch only adds a delay.

## Where state lives {#state}

There are three kinds of state in the app, and they are independent of each other:

- **Current values:** They are kept in the hardware tree, in memory, and are gone when the app closes. There is one object per sensor, and the whole app reads the same one.
- **What a view draws:** It is kept in the view model. Every graph has its own ring buffer of points, one per tick for the time span it covers. The taskbar therefore keeps two graphs for the same sensor, one for the button and one for the flyout. The time span is set on the view model and not on the control. One view model must not be bound in two places with different time spans, because the last one set applies to both and changes the scale of the other graph.
- **What survives a restart:** It is stored as JSON on disk, and only [`PersistenceService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Persistence/Services/PersistenceService.cs) accesses the files. Five services use it, one per kind of state: the settings, the sensor states, the window geometry, the sensor switches and the selection profiles. Each one loads its own part at launch and saves it when something changes, so a crash loses at most the last change and not the whole file.
