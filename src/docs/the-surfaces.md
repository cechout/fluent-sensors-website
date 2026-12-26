# Five surfaces, one list.

What a surface is, and the five of them one by one: the main window, the taskbar button and its flyout, the widget windows, the card on the Widgets board, and the CSV log.

## One list, five surfaces {#one-list}

Every surface of the app shows the same sensors. They differ in which sensors they show, in what order, and what a graph looks like. All three are decided outside the surface itself.

They are the five boxes at the bottom of the drawing in [How a reading is made](/docs/how-a-reading-is-made/#where-it-goes). This chapter describes them one by one, in the order of their numbers.

```diagram surfaces
Four of them are windows and one is a file. Only one is drawn by somebody else.

spoken: Five boxes in a row, the surfaces the app has, numbered from one to five the way the sections below take them. The main window, with the sensors page, the start page, the performance pages and settings. The taskbar button and its flyout. A widget on the desktop, one window per profile. The Widgets board, which stands in an empty frame because Windows draws it and a second executable of ours feeds it. And a csv on disk, one row per tick.
```

The choice of sensors and the look of a graph are each an enum:

- [`SensorSelectionProfile`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/Sensors/SensorSelectionProfile.cs) says which sensors are shown. It has one value per surface: `WidgetWindow`, `Csv`, `Taskbar`, `WidgetBoard`
- [`SensorGraphScope`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/Sensors/SensorGraphScope.cs) says what a graph looks like. It has five values, because the flyout shows the same sensors as the taskbar button but has its own colours and its own time span

Both are in [`Common/Sensors/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Common/Sensors) and do not belong to a single feature.

The order of the sensors is handled differently. In a widget window and on the taskbar, the user can drag the sensors into place. The CSV log and the board card use only the selection and sort it themselves. The order is therefore a setting per surface, Default or Custom, and it starts with Default.

The layers do not separate the surfaces from each other. Nothing in [`Core/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Core) or [`Common/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Common) uses a feature, but the features use each other:

- the sensors page uses all four surface folders, and all four use the sensors page,
- the taskbar uses the other three, because it handles a change of the Windows accent or theme once and passes it on to every window,
- the widget windows and the CSV log use the taskbar to report such a change,
- and the board uses only the sensors page.

## ① The main window {#main-window}

The main window has a navigation and one page per part of the app. Two of these pages are about sensors. The [sensors page](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Features/Sensors) lists everything the engine found, and the selection for every surface is made there. The performance pages show the graphs, one view per hardware type, with an info panel beside them.

An info panel has two kinds of entries. A fact that always has the same place is written as markup. A set of facts that depends on the hardware is a list of [`HardwareFact`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/StaticInfo/HardwareFact.cs) that is passed to [`FactListControl`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Controls/FactList/FactListControl.xaml.cs), for example the memory timings, the battery pack and the drive limits. A static sensor, which reports a limit and not a reading, is never drawn as a graph, but it keeps its row on the sensors page.

## ② The taskbar button and its flyout {#taskbar}

### The taskbar button {#taskbar-button}

This is the most complex surface in the app, because its window is moved into the taskbar.

```diagram taskbar
Box ② from above in detail.
The button stops four points before the tray, and it is hidden if it would come within eight points of a task button.

spoken: Two bands. At the top, the taskbar button, which is the class TaskbarWidgetWindow from our taskbar library, a WinUI window like any other. A dashed line crosses under it: above the line it is a window of our own, below the line it is a child of the taskbars window. An arrow labelled SetParent carries it across and lands on the bar of the box below. That box is Shell_TrayWnd, the one window Windows draws the whole taskbar in, and it holds its parts as tags: Start, search, task view, the task buttons, then our widget in the accent colour, then the tray and the clock.
```

The window comes from [Fluent Taskbar Kit](/docs/architecture/#library), the library beside the app, which also handles its position. The app decides what it shows and how long it is.

The first attempt was a normal floating window that stayed on top and could not be activated. This did not work reliably. The taskbar, the start menu and the thumbnail previews are topmost windows too, so the widget kept ending up under them, and correcting this caused flicker. As a direct child of the taskbar window it does not have this problem, because it belongs to the taskbar and moves and paints with it.

A child window does not have the features of a top level window, so the order of the steps matters. Before the move, `WS_POPUP` is replaced with `WS_CHILD` and the topmost flag is removed. The transparent backdrop is applied while the window is still a top level window. The embedding waits for the visual tree and does not run in the constructor. It is tried up to five times, half a second apart, because an open start menu can block it.

All offsets are in device independent points, scaled to the DPI of the taskbar, so the widget looks the same at any display scaling. There are two pairs of them:

- the window margins belong to the library and follow the edge the taskbar is on, inner towards the desktop and outer towards the screen,
- and the padding inside the button comes from the app and follows the graph, because it mostly balances the asymmetry of the graph itself.

Windows does not report directly how much room there is. The tray is a window and can be measured, but the task buttons are only available through [UI Automation](https://learn.microsoft.com/en-us/windows/win32/winauto/entry-uiauto-win32). A worker thread scans for them once a second. The first scan takes ninety milliseconds, the following ones seven to ten. If the widget would come within eight points of a task button, it is hidden until there is enough room again, so that it never covers a button.

With more than one monitor there is one lead window and one follower for each further taskbar. The app uses one view model for all of them, so data, pause and a change of the sensors apply to every taskbar at once. There is one flyout for all of them.

### The flyout {#flyout}

The flyout is not a WinUI flyout. It is a window of ours, [`FlyoutWindow`](https://github.com/cechout/fluent-taskbar-kit/blob/main/FlyoutWindow.xaml.cs) in the same library, made to look like the panels that Windows opens from its own taskbar. Almost nothing in it comes from the system: the window itself is transparent, and the card, its edge, its material and its shadow are drawn inside it. The app sets its size and its content. All numbers below were measured on native panels.

- **Size:** The width matches the notification centre, Win+N. The height is calculated from the number of pinned sensors every time it opens.
- **The window:** It is as tall as the tallest card it may have to hold, so opening the drawer changes only the card and not the window. A window region lets clicks next to the card through. Around the card there is a margin of twelve points for the shadow. At the bottom it is thirty-two points, unless the taskbar is there. DWM is told not to round the corners, draw a border or extend the frame, so nothing visible comes from the system.
- **The edge:** The card is a rounded rectangle with a radius of eight and a border of one point. The material behind it is clipped one pixel smaller than the border. Otherwise both would antialias the same corner pixels, and a thin line of the backdrop would be visible between them.
- **The fill:** Acrylic through a controller, with measured values. Over a plain backdrop the result is a simple mix of backdrop and tint, so measuring one surface over a dark and over a bright background gives both values. On the native panels, four percent of the backdrop is visible in dark mode and nine percent in light mode. Both numbers are constants in `FlyoutWindow`.
- **The shadow:** It is neither a theme shadow nor a composition shadow. The shadow of the Windows shell is calculated into a bitmap, using a model with three layers that was fitted to Quick Settings and the battery flyout. Each theme has its own opacities.

The flyout and the taskbar button each have their own time range, because every graph view model has its own time span. The y-axis is shared: changing it in the flyout also changes it in the taskbar graphs.

The keyboard shortcut that opens the flyout is empty by default, so the app never takes a shortcut from another app on its own. The app registers it only while the taskbar widget is open. The library receives it in a separate message only window and not in the widget, because the widget is a child of the taskbar and is destroyed and rebuilt whenever the system theme changes.

## ③ The widget windows {#widget-windows}

The number of widget windows is limited by one constant. Each window has its own selection, time span, pause state, position, size and z-order. Material and colours are shared, so switching the backdrop to Mica applies to all widgets at once.

A widget has three z-order states: always on top, normal, and pinned to the desktop. Windows has no state for the last one, so it is made of four parts:

- the window is owned by the shell window, `GetShellWindow()`, so Show Desktop does not hide it
- every `WM_WINDOWPOSCHANGING` that would change the z-order is rewritten to `HWND_BOTTOM`
- it becomes a tool window, so it does not appear in Alt+Tab. This also removes the rounded corners, and they are set again through [DWM](https://learn.microsoft.com/en-us/windows/win32/api/dwmapi/ne-dwmapi-dwm_window_corner_preference)
- `WM_NCACTIVATE` is answered as if the window were never activated, so the frame and the shadow always look inactive, while focus and the keyboard still work

The last part was checked with a measurement. In a ring around the window, over the wallpaper, the difference between active and inactive was 5.8 levels without it and 0.0 with it.

## ④ The card on the board {#board}

The [Widgets board](https://learn.microsoft.com/en-us/windows/apps/design/widgets/) widget is only part of the Store build. [Architecture](/docs/architecture/#two-processes) explains why it needs a second executable. This section is about the card.

The card is an [Adaptive Card](https://learn.microsoft.com/en-us/adaptive-cards/), which has no XAML and no controls, so each graph is rendered offscreen and sent as a picture. The number of sensors depends on the size the user picked: one for small, two for medium, four for large. Further sensors are left out, because the board cuts off what does not fit and cannot scroll. Every update contains each graph in both themes, and the card picks one. This is the only way for the card to follow the theme without asking the app again.

## ⑤ The CSV log {#csv}

The last surface is a file with a set of columns and one row per interval. There is also a small window that stays on top and shows the running count and the elapsed time. The recording belongs to the service and not to the window, so it continues when the window is closed.

The log uses the same kind of sensor selection as the other surfaces, without the order, and it has its own decimal places. Values are always written in the raw unit and not in the unit from the display settings, so that older and newer logs can be compared.
