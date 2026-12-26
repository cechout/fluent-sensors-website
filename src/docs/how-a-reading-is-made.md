# Under the surface.

How the app reads your hardware, what sits between the chip and the number on screen, and where to change it.

## The two sources {#two-sources}

Two sources feed one loop. One is a library that talks to the hardware itself, the other asks Windows for what it already knows.

```diagram sources
The calls run the other way, up from the loop.
Drives and network are read twice, once by each reader.

spoken: Five bands from the hardware down into the app. Nine kinds of hardware sit at the top. The PawnIO kernel driver covers the first three, CPU, Super IO and embedded controller, and the memory SPD; the drivers that ship with Windows and with the graphics driver cover the other six, graphics, battery, power supply, drives, network and display. Below the ring boundary, LibreHardwareMonitorLib reads the PawnIO device with one ioctl per value and calls the vendor libraries and the device ioctls for the rest, and WinSensorSource calls the Windows display, storage and wlan APIs. Drives and network are read through both. The polling loop merges the two into one list.
```

- [LibreHardwareMonitorLib](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) reads the CPU, the Super IO chip and the memory SPD through the PawnIO kernel driver, which it opens by name as `\\?\GLOBALROOT\Device\PawnIO`. It reads everything else through the vendor libraries and the device ioctls that come with Windows and the graphics driver.
- [WinSensorSource](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/WinSensorSource.cs) reads on its own thread, so a slow WMI call does not delay a reading.

Drives and network are read by both. Windows replaces the drive temperature from LibreHardwareMonitor, and it adds free space and the Wi-Fi link rate, which LibreHardwareMonitor has no sensors for.

## Why it asks for administrator rights {#admin-rights}

Only part of the hardware needs a driver. Windows has no API for CPU registers, so reading them requires kernel mode. [PawnIO](https://pawnio.eu) is used for this, and also for the mainboard chips and the SPD of a memory module.

Everything else already has an API in user mode, with a driver from Microsoft or from the vendor underneath it.

```diagram board
Everything off the rail already has an API, with a driver from Microsoft or the vendor underneath it.
Without PawnIO the three on the rail report nothing, the rest keeps reading.

spoken: A floor plan of a PC. Inside the mainboard, on a rail of their own: the processor, the memory chips and the super IO chip, the three parts nothing but the PawnIO kernel driver reaches. Also inside it, the graphics card and the drives in their sockets and the network adapter soldered on. Hanging off the board on leads: the display above it, the battery and the power supply under it. Everything but the three on the rail already has an API in user mode, and keeps reading when PawnIO is not installed.
```

## Why the polling loop is hand written {#polling-loop}

A read never takes the same time twice. SMBus, the device ioctls and WMI all vary with the hardware and with what else the machine is doing. In the example below, the same three reads take 70, 40 and 85 milliseconds.

Every graph moves by exactly one point per broadcast, so uneven intervals are visible as uneven scrolling. The interval must be neither longer nor shorter than the configured rate. The first two approaches in the drawing do not achieve this.

```diagram polling-cadence
The same three reads in every row: 70, 40 and 85 ms.
Only the last rule keeps the interval whatever the read does.

spoken: A time axis in steps of 250 ms with three rows above it. Every row reads the same three times: 70 ms, 40 ms and 85 ms. The first rule waits the full interval after each read, so the broadcasts fall behind by the sum of the reads: 70 ms, then 110, then 195. The second subtracts the last read, so it is off by the difference to the next one: on the mark once, then 30 ms early after the fast read, then 15 ms late after the slow one. The third, the one the app uses, starts its read so it ends just before the deadline and holds the payload until the deadline, so all three broadcasts land on the mark.
```

The deadline is counted from the previous broadcast and not from a fixed grid. If a read takes too long, the following broadcasts move back with it, and none of them comes too early to catch up.

Inside one interval the order is always the same:

1. wait
2. read
3. hold
4. broadcast

The payload is held until the deadline and not sent as soon as the read is finished. This way the duration of the read does not affect the interval.

The read starts as late as possible, so that the values are recent when they are sent. It is planned to end just before the deadline, based on the slowest of the last eight reads plus a margin of five milliseconds.

```diagram polling-tick
Both broadcast on the deadline.
Reading last gives the more recent number.

spoken: The same 250 ms interval drawn twice, from one broadcast to the next. In the first, the loop waits 160 ms, reads for 70 and holds the payload for the last 20, so the number is 20 ms old when it goes out. In the second, it reads first and waits afterwards: the broadcast lands at the same moment, but the number has waited 180 ms by then.
```

## Where a reading goes {#where-it-goes}

The loop produces one list per tick, and five services receive it directly from the event. Each of them belongs to one surface, and the numbers are those of the surfaces.

```diagram fanout
The bar of a box names the listener, and under it is what it keeps.
The sensors in them are an example; you pick them in the app.

spoken: The polling loop raises one event per tick with the full list of readings. Five services listen straight on the event: the hardware tree, the taskbar widget, the desktop widgets, the widgets provider and the CSV log. The hardware tree keeps a live object for every sensor, holding its latest value, and the pages of the main window bind to those. The three widget services keep a graph for each of the few sensors they show, with a point per tick, and the taskbar keeps two of them per sensor, one for the button and one for the flyout. The CSV log keeps nothing at all: it writes its row on the polling thread and forgets it. Each of the five ends at a surface of its own, numbered from one to five: the main window, the taskbar button, a widget on the desktop, the Widgets board of Windows and a csv file on disk.
```

- ① [`LhmHardwareTreeService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Lhm/LhmHardwareTreeService.cs) keeps a live object for every sensor, grouped by device. The pages of the main window bind to these objects, so a row on the sensors page or a point on a graph updates automatically.
- ② [`TaskbarWidgetViewModel`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/TaskbarWidget/TaskbarWidgetViewModel.cs) keeps two graphs for each sensor it shows, one for the button and one for the flyout.
- ③ [`WidgetViewModel`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/Widget/WidgetViewModel.cs) keeps a graph for each sensor of its widget.
- ④ [`WidgetBoardService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/WidgetBoard/WidgetBoardService.cs) does the same for the sensors on the board, and renders the card from them.
- ⑤ [`CsvLoggingService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/CsvLogging/CsvLoggingService.cs) keeps nothing, it only writes its row.

A graph has one point per tick for the time span it covers. The first four pass the list to the UI thread before they use it. Only the CSV log stays on the polling thread, because it writes to a file and changes nothing on screen.

[The surfaces](/docs/the-surfaces/) describes the five one by one, under the same numbers.
