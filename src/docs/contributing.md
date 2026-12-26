# Where a change goes.

What a new setting, a new sensor and a new language touch in the code, what a control needs to work without a mouse, and what to look at before the pull request.

## Add a setting {#setting}

A setting touches five places in the code. The example here is _Check for updates on startup_, a switch that one service reads.

```diagram setting
In color: loading the value from the file and saving it back.

spoken: Three rows from top to bottom. At the top the file, what is saved: place 1, AppSettingsData, with the default and the shape of settings.json. An arrow leads from it into the value while the app runs: place 2, SettingsService, which has four parts, a field, a property, LoadFromData and ToData. The last two are marked together with the arrow, since they carry the value in from the file and back into it. From the service one arrow each leads to who uses the value. Place 3 is the SettingsPage with the switch, and it holds place 4, Resources.resw, the words beside that switch. Place 5 is the UpdateService, which asks for the value before it checks.
```

- ① [`AppSettingsData`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Persistence/Models/AppSettingsData.cs): one line with the default value, which is defined only here. A settings file from an older version has no entry for it and uses the default.
- ② [`SettingsService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Persistence/Services/SettingsService.cs): four edits in one file. A field that starts from the default, a property whose setter saves, and a line each in `LoadFromData` and `ToData`.
- ③ [`SettingsPage`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/Settings/SettingsPage.xaml): a card with the switch in it. The code behind sets the switch when the page opens and saves the value when the user changes it. The handler does nothing while the page is loading, because opening the page would otherwise count as a change.
- ④ [`Resources.resw`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Strings/en-US/Resources.resw): the words on the card, in English. The other languages [follow on their own](#languages).
- ⑤ [`UpdateService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Update/UpdateService.cs): reads the property when it needs it. A feature that has to react while it is on screen subscribes to an event instead, which the setter in ② raises.

`LoadFromData` and `ToData` both need the new line. If one of them is missing, the app still builds, but the setting is back at its default after a restart. To test a new setting, change it and restart the app.

## Add a sensor {#sensor}

- **LibreHardwareMonitor should read it:** For example a register, a fan controller or a value of a graphics card. Add it to [the library itself](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor), so that every other tool built on it gets it too.
- **Only Windows knows it:** Add it to [`WinSensorSource`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/WinSensorSource.cs), like the link rate of the Wi-Fi or the brightness of a display. It has [a thread of its own](/docs/how-a-reading-is-made/#two-sources), so a slow call does not delay the other sensors.

The Windows source returns a `WinSensorReading` for each value: an id that starts with `/win/`, a name, a type, the value, and the name of the hardware it belongs to. If that is a drive that is already in the list, the sensor appears under it. After that it works like any other sensor, with a row, a graph and a column in the CSV log. Each kind of sensor has a switch in the settings and is off by default, so a new kind also needs [a setting](#setting).

**The Graphs page does not pick it up by itself:** Every graph on that page has a fixed place and finds its sensor by name. This is set in the view model of the hardware, under [`Features/Performance`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Features/Performance).

## Words and languages {#languages}

English is the only language edited in the repository. The others are translated on [Crowdin](https://crowdin.com/project/fluent-sensors), in the browser, and come back as a pull request. Until then the app shows the English text.

- **Sentences and labels:** They go into `Resources.resw`. XAML reads them through `x:Uid`, code through `AppStrings`.
- **Words from a datasheet:** Cache, Rank or Logical Processors go into [`Terms.resw`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Strings/en-US/Terms.resw) and are read through `AppTerms`, because a setting can keep them in English while the rest of the app is translated.
- **Numbers with a noun:** Three entries that end in `_One`, `_Few` and `_Many`. In English the last two are the same text, in Czech they are not.
- **The comment of an entry:** Translators see the comment but not the screen. A placeholder needs one, and so does a word with two meanings, like Start.

**A new language needs one line of code:** Crowdin delivers the files, and [`AppLanguage`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/Localization/AppLanguage.cs) has to list the language before the settings offer it. If yours is missing on Crowdin, open an [issue](https://github.com/cechout/fluent-sensors/issues) and it gets added.

Names of sensors and hardware are never translated, and neither are the column heads of the CSV log. The Graphs page finds sensors by their name, and recorded files and other tools use the same names.

## Without a mouse {#keyboard}

- **A name:** A screen reader cannot read an icon, and it does not use the tooltip as a name. A button that only shows an icon therefore needs an `AutomationProperties.Name` with the same words as the tooltip.
- **Tab and arrow keys:** Tab jumps from one region to the next, and the arrow keys move inside it, as in File Explorer. A container becomes such a region with [`FocusGroup.IsEnabled`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/UI/FocusGroup.cs).
- **A surface that is no button:** Anything that can be clicked must also take the focus, react to Space and Enter, and tell the screen reader what it is. [`SensorRowControl`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Controls/SensorRow/SensorRowControl.xaml.cs) does all three and can be used as an example.

To test this, use the app with the keyboard only and turn on Narrator with Ctrl+Win+Enter.

## Before the pull request {#pull-request}

How to fork, name the branch and open the pull request is in the [contributing guide](https://github.com/cechout/fluent-sensors/blob/main/.github/CONTRIBUTING.md).

- **Look at it:** There is no test project, so changes are checked by hand. Start the app, open the screen the change touches, and write in the pull request what you could not check.
- **The two checks:** `build` and `format` [have to pass](/docs/shipping/#from-a-commit). `format` only checks whitespace, and `dotnet format whitespace FluentSensors/FluentSensors.csproj` fixes what it reports.
- **The title:** A pull request is squashed into one commit, and its title becomes the commit message. `feat:` and `fix:` go into the release notes, `docs:`, `chore:` and `refactor:` do not.
- **The style:** The conventions are in [AGENTS.md](https://github.com/cechout/fluent-sensors/blob/main/AGENTS.md). They apply to AI assistants as well.
- **The taskbar button and the flyout:** Their windows come from the library. A change to them needs [two commits](/docs/architecture/#library), first in the library, then in the app.
