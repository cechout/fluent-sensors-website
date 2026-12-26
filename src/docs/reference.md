# Names, files and known problems.

What the words in the code mean, what a sensor is called on which hardware, where the app keeps its files, and which problems of WinUI and Windows are already solved.

## The words in the code {#words}

| Word | Meaning |
| --- | --- |
| hardware | One device with its sensors, for example the processor or a drive ([`LhmHardwareInstance`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Lhm/LhmHardwareInstance.cs)). |
| sensor | One value of a hardware, for example a temperature ([`LhmSensorEntry`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Lhm/LhmSensorEntry.cs)). |
| sensor id | The key of a sensor, for example `/intelcpu/0/load/1`. The ids of the Windows source start with `/win/`. What the user sets for a sensor is saved under its id. |
| sensor name | The text the user sees. It can change while the app runs: a battery reports `Charge Rate` or `Discharge Rate`, under the same id. |
| sensor type | The kind of value, for example `Temperature`, `Load` or `Clock`. It decides the unit and the default values of the threshold and the y-axis. |
| static sensor | A sensor that reports a limit and not a reading, for example the critical temperature of a drive. It is never drawn as a graph. |
| tick | One round of the [polling loop](/docs/how-a-reading-is-made/#polling-loop). Every graph gets one new point. |
| selection profile | The surface a sensor is selected for, which is a widget window, the CSV log, the taskbar or the Widgets board ([`SensorSelectionProfile`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/Sensors/SensorSelectionProfile.cs)). |
| graph scope | The place where a graph is shown, for example the Graphs page or the taskbar. It decides which y-axis and which settings the graph uses ([`SensorGraphScope`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/Sensors/SensorGraphScope.cs)). |
| sensor switch | The menu on a graph of the Graphs page that picks another sensor of the same type. The choice is saved per hardware ([`SensorSwitchStateService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Persistence/Services/SensorSwitchStateService.cs)). |

## What a sensor is called {#sensor-names}

LibreHardwareMonitor uses different names for the same value, depending on the vendor. Code that looks for one exact name finds nothing on other hardware. For load, temperature and power, the Graphs page therefore goes by the sensor type, and a list of names only decides which sensor is shown first. [`LhmCpuPerformanceViewModel`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/Performance/Lhm/LhmCpuPerformanceViewModel.cs) is an example.

| Processor       | Intel                                         | AMD Ryzen          |
| --------------- | --------------------------------------------- | ------------------ |
| Load            | `CPU Total`                                   | `CPU Total`        |
| Temperature     | `Core Max`, `CPU Package`                     | `Core (Tctl/Tdie)` |
| Power           | `CPU Package`                                 | `Package`          |
| Clock of a core | `CPU Core #1`, or `P-Core #1` and `E-Core #1` | `Core #1`          |

| Graphics | NVIDIA | AMD | Intel Arc | Intel iGPU |
| --- | --- | --- | --- | --- |
| Load | `GPU Core` | `GPU Core` | `GPU Core` | `D3D 3D` |
| Temperature | `GPU Core` | `GPU Core` | `GPU Core` | `GPU Core`, not on every model |
| Power | `GPU Package` | `GPU Package`, `GPU PPT` | `GPU Package` | `GPU Power` |

The type matters as much as the name. NVIDIA cards also have a sensor called `GPU Power`, but it is a load, in percent of the power limit.

The names are the ones of LibreHardwareMonitorLib 0.9.6, the version the app uses, and a newer version can change them. All of them are in its [source code](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/tree/v0.9.6/LibreHardwareMonitorLib/Hardware).

## Where the app keeps its files {#files}

The app keeps its files in one folder. Its place depends on the [package](/docs/shipping/#three-packages):

| Package       | Folder                                               |
| ------------- | ---------------------------------------------------- |
| Installer     | `%LocalAppData%\FluentSensors\`                      |
| Portable zip  | `Persistence\` next to the exe                       |
| Store package | `%LocalAppData%\Packages\<package name>\LocalState\` |

If the portable version is not allowed to write next to the exe, it uses the folder of the installer. The settings page shows the folder under _App data folder_ and can open it.

```text
App data folder/
├── settings.json            all settings
├── sensors.json             per sensor: hidden or not, the threshold, the y-axis
├── sensor-selections.json   which sensors each surface shows
├── sensor-switches.json     the choice of every sensor switch
├── window-state.json        position and size of the windows, and which widgets were open
├── cache/
│   └── releases.json        the release notes, for use without a connection
└── quarantine/              files that could not be read, deleted after 30 days
```

A backup from the settings page is a zip with the five JSON files at the top. If one of them is missing or cannot be read, the app starts with the default values for that file. The `cache` folder can be deleted at any time.

- **CSV logs:** They are not in this folder. They are saved in `Documents\FluentSensors\`, or in the folder picked in the CSV logger window.
- **The log of the board provider:** `widget-provider.log` is in the same folder as the settings, and only the Store package has it. The [provider](/docs/architecture/#two-processes) writes its errors there.

## Known problems of WinUI and Windows {#known-problems}

These problems come from the platform. The app already has a solution for each of them, and the file in brackets shows it.

| Problem | Solution |
| --- | --- |
| A closed window is never removed from memory. | Hide the window and use it again ([`HiddenSensorsWindow`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/Sensors/HiddenSensorsWindow.xaml.cs)). |
| A graph that is collapsed while its page reloads stays empty. | Set `Opacity` to 0 and `IsHitTestVisible` to false instead ([`PerformancePage`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/Performance/PerformancePage.xaml.cs)). |
| A brush that is set in code does not follow the theme. | Use a `ThemeResource`. If the color is only known in code, add a brush for each theme to `ThemeDictionaries` ([`SensorRowControl`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Controls/SensorRow/SensorRowControl.xaml.cs)). |
| A `ContentDialog` keeps the theme the app was started with. | Set `RequestedTheme` on the dialog ([`DialogTheme`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/UI/DialogTheme.cs)). |
| Drag and drop does nothing, because the app runs as administrator. | Use pointer events ([`ReorderDragController`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Controls/SensorOrder/ReorderDragController.cs)). |
| `Move` on an `ObservableCollection` rebuilds every row of the list. | Use `RemoveAt` and `Insert`. If no row may flicker, change only the place of the rows ([`DisplayOrder`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Controls/DisplayOrder.cs)). |
| A `foreach` over `FindAll()` of `DisplayArea` throws an exception. | Use a `for` loop with an index ([`WidgetWindow`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/Widget/WidgetWindow.xaml.cs)). |
| Some icons of Windows 11 show as an empty box on Windows 10. | Check that the icon is also in Segoe MDL2 Assets, or use another one there ([`HardwareGroupInfo`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/Sensors/HardwareGroupInfo.cs)). |
| `Win32_DiskDrive` reports an NVMe drive as SCSI. | Read `BusType` from `MSFT_PhysicalDisk` ([`WinStaticInfoService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/StaticInfo/WinStaticInfoService.cs)). |
