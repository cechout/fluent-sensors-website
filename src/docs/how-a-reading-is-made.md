## The two sources {#two-sources}

::diagram sources
The calls run the other way, up from the loop.
Drives and network are read twice, once by each reader.

Two sources feed one loop. LibreHardwareMonitorLib reaches the CPU, the Super IO chip and the memory
SPD through the PawnIO kernel driver, which it opens by name as `\\?\GLOBALROOT\Device\PawnIO`, and
everything else through the vendor libraries and the device ioctls that Windows and the graphics driver
already ship. WinSensorSource reads what Windows already knows, on its own thread, so a slow WMI call
never holds a reading up. Drives and network are the two the sources overlap on: Windows replaces the
drive temperature LibreHardwareMonitor reports, and adds free space and the Wi-Fi link rate that it has
no sensor for.

What leaves the loop is one list per tick, and five services take it straight off the event:
`LhmHardwareTreeService`, `TaskbarWidgetViewModel`, `WidgetViewModel`, `WidgetBoardService` and
`CsvLoggingService`. The first keeps a live object for every sensor, grouped by device, and the pages of
the main window bind to those, which is why a row on the sensors page or a point on a graph updates
without anyone telling it to. The three widget services keep less and more at once: a graph for each of
the few sensors they show, one point per tick for the span the graph covers, and the taskbar holds two
of them per sensor, one for the button and one for the flyout. Four of the five hand the list to the UI
thread before they touch anything; only the CSV log stays on the polling thread, since a row is file I/O
and touches nothing bindable.

::diagram fanout
The bar of a box is the listener, what is under it is what stays.
The sensors in them are an example; you pick them in the app.

## Why it asks for administrator rights {#admin-rights}

Only part of the hardware needs a driver. Windows has no API for CPU registers at all, so reading them
means running in kernel mode, and that is what PawnIO is for; the mainboard chips and the SPD of a
memory module are the same case. Everything else already has an API in user mode, with a driver from
Microsoft or from the vendor underneath it.

::diagram board
Everything off the rail already has an API, with a driver from Microsoft or the vendor underneath it.
Without PawnIO the three on the rail report nothing, the rest keeps reading.

## Why the polling loop is hand written {#polling-loop}

A read never takes the same time twice. SMBus, the device ioctls and WMI all vary with the hardware and
with what else the machine is doing, and in the example below the same three reads take 70, 40 and 85
milliseconds. Every graph shifts exactly one point per broadcast, so that variation must not reach the
cadence: uneven spacing shows up as uneven scroll speed. The configured rate has to be the target and
the floor at once, and the two simpler waits miss it in opposite directions.

::diagram polling-cadence
The same three reads in every row: 70, 40 and 85 ms.
Only the last rule keeps the interval whatever the read does.

What runs now counts the deadline from the previous broadcast, never from an absolute grid, so an
overrun shifts the phase instead of being paid back by a tick that comes too early. Inside one interval
the order is always the same, wait, read, hold, broadcast: the payload waits for the deadline rather
than going out when the read happens to finish, which is what keeps the read duration out of the
cadence. The only thing left to place is the read itself, and it is placed as late as it can be, so the
number is as young as possible when it goes out: it is planned to end just before the deadline, against
the slowest of the last eight reads plus five milliseconds of margin.

::diagram polling-tick
Both broadcast on the deadline.
Reading last keeps the number from being an interval behind.

## What this will hold {#what-this-will-hold}

::chapters
