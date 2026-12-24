# Five surfaces, one list.

What a surface is, the windows on the desktop, the button that lives inside the taskbar, the card the Widgets board draws, and the one surface that draws nothing at all.

## One list, five surfaces {#one-list}

Every surface of the app shows the same sensors. What differs is which of them, in what order, and what a graph looks like once it is drawn, and all three of those are decided outside the surface that shows them.

The five stood at the foot of the drawing in [How a reading is made](/docs/how-a-reading-is-made/), as the places a reading ends up. They are the same five boxes here, and the rest of this chapter opens them one at a time.

```diagram surfaces
Four of them are windows and one is a file. Only one is drawn by somebody else.

spoken: Five boxes in a row, the surfaces the app has. The main window, with the sensors page, the start page, the performance pages and settings. The taskbar button and its flyout. A widget on the desktop, one window per profile. The Widgets board, which stands in an empty frame because Windows draws it and a second executable of ours feeds it. And a csv on disk, one row per tick.
```

Which sensors is a [`SensorSelectionProfile`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/Sensors/SensorSelectionProfile.cs), one per surface: `WidgetWindow`, `Csv`, `Taskbar`, `WidgetBoard`. What a graph looks like is a [`SensorGraphScope`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/Sensors/SensorGraphScope.cs), and there are five of those, because the flyout has its own colours and its own time span while sharing the taskbars sensors. Both enums live in [`Common/Sensors/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Common/Sensors), under every feature and owned by none of them.

Order is the exception that proves the arrangement. A widget window and the taskbar show their sensors in a list the user can drag into place; the CSV log and the board card take the same selection as a set and sort it themselves. So the order is a per surface setting, Default or Custom, and it is off until someone turns it on.

One thing the layers do not do is keep the surfaces apart. Nothing in [`Core/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Core) or [`Common/`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Common) reaches up into a feature, which holds on measurement, but sideways the features know each other well:

- the sensors page reaches into all four surface folders and every one of them reaches back,
- the taskbar reaches into the other three, because a change of the Windows accent or theme is handled there once and passed on to every window,
- the widget windows and the CSV log reach back into the taskbar to report such a change,
- and the board knows the sensors page and nothing else.

The shared vocabulary in `Common/Sensors/` is what keeps that from being worse than it is.

## The main window {#main-window}

The main window is a navigation shell with a page per part of the app, and two of those pages are about sensors. The [sensors page](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Features/Sensors) is the list of everything the engine found, and it is where every selection above is made, once per surface. The performance pages are the graphs, one view per hardware type, with an info panel beside them.

The split inside an info panel is worth knowing before you add one. A fact that always has the same place is written as markup; a set that depends on what the hardware reports is a list of [`HardwareFact`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/StaticInfo/HardwareFact.cs) handed to [`FactListControl`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Controls/FactList/FactListControl.xaml.cs), which is what the memory timings, the battery pack and the drive limits use. A static sensor, one that reports a limit rather than a reading, is never drawn as a graph, and it keeps its row on the sensors page all the same.

## The widget windows {#widget-windows}

How many of them you can have is capped, and the cap is one constant. Each keeps its own selection, time span, pause state, position, size and z-order; material and colours are shared, so turning the backdrop to Mica turns it for every widget at once.

A widget has three z-order states, always on top, normal, and pinned to the desktop. Pinned is the interesting one, because Windows has no such state and four separate tricks make it:

- the window is owned by the shell window, `GetShellWindow()`, so Show Desktop leaves it standing
- every `WM_WINDOWPOSCHANGING` that is not told to leave the z-order alone is rewritten to `HWND_BOTTOM`
- it becomes a tool window and leaves Alt+Tab, which also costs it the rounded corners, so the corner preference is set back by hand through [DWM](https://learn.microsoft.com/en-us/windows/win32/api/dwmapi/ne-dwmapi-dwm_window_corner_preference)
- `WM_NCACTIVATE` is answered as if the window were never activated, so the frame and the shadow stay drawn inactive while focus and the keyboard keep working

The measurement behind the last one is the kind of thing that decides whether a trick is worth keeping: active minus inactive over the wallpaper in a ring around the window was 5.8 levels before, and 0.0 with the hook.

## The taskbar button {#taskbar}

This is the hardest surface in the app, and the reason is in one call.

```diagram taskbar
The same button the drawing above has as one box, opened up. What it ends up beside is what the placement rules are about: it stops four points before the tray, and gives up its own length rather than come within eight of a task button.

spoken: Two bands. At the top, the taskbar button, which is the class TaskbarWidgetWindow from our taskbar library, a WinUI window like any other. A dashed line crosses under it: above the line it is a window of our own, below the line it is a child of the taskbars window. An arrow labelled SetParent carries it across and lands on the bar of the box below. That box is Shell_TrayWnd, the one window Windows draws the whole taskbar in, and it holds its parts as tags: Start, search, task view, the task buttons, then our widget in the accent colour, then the tray and the clock.
```

The window comes from [Fluent Taskbar Kit](/docs/architecture/#library), the library that sits beside the app, and so does everything that keeps it in its place. The app decides what stands in it and how long it is.

The first attempt was an ordinary floating window, kept on top and refusing activation. It lost. A window in the topmost band is one of many, and the taskbar, the start menu and the thumbnail previews are all up there too, so the widget kept ending up underneath them and the correction flickered. As a direct child of the taskbars own window there is no contest to win: the window belongs to the bar, and it moves and paints with it.

What that costs is everything a top level window owns. The style flags are swapped before the move, `WS_POPUP` for `WS_CHILD` and the topmost bit dropped, the transparent backdrop is applied while the window still has one of its own, and the embedding waits for the visual tree rather than running in the constructor. It retries five times, half a second apart, because an open start menu can make it fail once.

Every offset after that is in device independent points, scaled to the DPI of the bar it sits on, so the widget reads the same at any display scaling. Two pairs do the work and they follow different things: the window margins belong to the library and are mapped to the edge the taskbar is on, inner towards the desktop and outer towards the screen, while the padding inside the button comes from the app and follows the graph instead, because most of its asymmetry is there to cancel the graphs own, and that turns with the graph rather than with the bar.

Where it ends is a question Windows will not answer directly. The tray is a window and can be measured, but the task buttons exist only in [UI Automation](https://learn.microsoft.com/en-us/windows/win32/winauto/entry-uiauto-win32), so a scan runs on a worker once a second to find them, seven to ten milliseconds each after a first one that costs ninety. The rule it feeds is blunt on purpose: if the widget would come within eight points of a task button it takes zero length and disappears until there is room again, because covering them is worse than being gone.

With more than one monitor there is one lead window and a follower per further taskbar. The app keeps one view model for all of them, so data, pause and a sensor change reach every bar at once. There is one flyout for all of them.

## The flyout {#flyout}

The flyout is not a WinUI flyout. It is a window of ours, [`FlyoutWindow`](https://github.com/cechout/fluent-taskbar-kit/blob/main/FlyoutWindow.xaml.cs) in the same library, built to look like the panels Windows opens from its own taskbar, and almost nothing in it comes from the system: the window itself is a transparent plate, and the card, its edge, its material and its shadow are all drawn inside it. The app sets its size and what stands on the card. Every number below was measured against a native panel rather than picked.

- **Size:** The width matches the notification centre, Win+N, measured stroke to stroke: 336 points. It is not resizable, and no size is saved. The height is recomputed from the pinned sensor count every time it opens.
- **The plate:** The window is as tall as the tallest card it may have to hold, so opening the drawer changes the card and never the window, and a window region lets clicks past the card through. Around that it keeps twelve points, and that margin is where the shadow lives. DWM is told to round nothing, draw no border and extend no frame, so the system contributes no pixels at all. At the bottom the margin is thirty-two points instead, unless the taskbar is down there.
- **The edge:** The card is a rounded rectangle, radius eight, with a one point stroke. The material behind it is clipped one pixel tighter than that stroke, because the clip and the stroke antialias the same corner pixels and two partial coverages let a hairline of backdrop through between them.
- **The fill:** Acrylic through a controller, derived rather than guessed. Over a flat backdrop the controller resolves to a straight mix of backdrop and tint, so measuring one surface once over a dark background and once over a bright one gives both unknowns. Against the native panels that is four percent of the backdrop coming through in dark and nine in light, and those two numbers are constants in `FlyoutWindow`.
- **The shadow:** Neither a theme shadow nor a composition one: the Windows shell shadow is computed into a bitmap, a three layer model fitted to Quick Settings and the battery flyout, with its own opacities per theme.
- **The slide:** The window stands still and the card slides inside it, on the handoff visual, while the content fades over the top. A reopen during a close turns around from wherever the card has got to rather than starting again.

The flyout and the bar each carry their own time range, because a graph view model owns its own span and the two surfaces are allowed to disagree. The y-axis is the opposite: changing it in the flyout moves the taskbar graphs too, which is how it behaved when both were one object, and nobody wanted that back.

The keyboard shortcut that opens it is empty by default, deliberately, so the app never takes a combination from another app on its own. The app registers it only while the taskbar widget is open, and the library receives it in a message only window of its own rather than on the widget, because the widget is a child of the taskbar and is destroyed and rebuilt whenever the system theme changes.

## The card on the board {#board}

The [Widgets board](https://learn.microsoft.com/en-us/windows/apps/design/widgets/) widget ships in the Store build only, and the reason it needs a second executable is in [Where everything sits](/docs/architecture/#two-processes). What is left here is the card.

It is an [Adaptive Card](https://learn.microsoft.com/en-us/adaptive-cards/), so there is no XAML and no control: each graph is rendered offscreen and travels as a picture. The number of sensors is fixed by the size the user picked, one for small, two for medium, four for large, and anything past that is cut, because the host clips what does not fit and there is no scrolling to fall back on. Both theme variants of every graph go in each push and the card picks one, which is the only way a card can follow the theme without a round trip.

## The CSV log {#csv}

The last surface draws nothing. It has a window, a small always on top readout with the running count and the elapsed clock, but the surface is the file: a column set, a row per interval, and a recording that goes on whether or not the window is open. Closing it never stops the recording, since the service owns that and not the window.

It takes the same selection machinery as everything else, membership only, and its own decimal places. It is the one place where the raw unit wins over the display setting, because a log that changes units when a preference changes is a log you cannot compare with yesterdays.
