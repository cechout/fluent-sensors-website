# Where a change goes.

What a new setting, a new sensor and a new language touch in the code, what a control owes the keyboard, and what to look at before the pull request.

## Add a setting {#setting}

A setting is one value that is handed on from place to place. _Check for updates on startup_ is about the smallest there is, a switch that a single service asks for, and it still touches five.

```diagram setting
In color is the way between the file and the running app, in and back out.

spoken: Three rows from top to bottom. At the top the file, what is saved: place 1, AppSettingsData, with the default and the shape of settings.json. An arrow leads from it into the value while the app runs: place 2, SettingsService, which has four parts, a field, a property, LoadFromData and ToData. The last two are marked together with the arrow, since they carry the value in from the file and back into it. From the service one arrow each leads to who uses the value. Place 3 is the SettingsPage with the switch, and it holds place 4, Resources.resw, the words beside that switch. Place 5 is the UpdateService, which asks for the value before it checks.
```

- ① [`AppSettingsData`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Persistence/Models/AppSettingsData.cs): one line with the default, and the default stands nowhere else. A file saved by an older version does not have the entry yet and gets it from here.
- ② [`SettingsService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Persistence/Services/SettingsService.cs): four edits in one file. A field that starts from the default, a property whose setter saves, and a line each in `LoadFromData` and `ToData`.
- ③ [`SettingsPage`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Features/Settings/SettingsPage.xaml): a card with the switch in it. The code behind sets the switch when the page opens and writes the value back when somebody flips it. The handler returns early while the page is loading, or opening the page would count as a change.
- ④ [`Resources.resw`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Strings/en-US/Resources.resw): the words on the card, in English. The other languages [follow on their own](#languages).
- ⑤ [`UpdateService`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/Update/UpdateService.cs): reads the property at the moment it needs it. A feature that has to follow while it is on screen listens to an event instead, which the setter in ② then raises.

**Forget one of the two lines in color and nothing complains.** The app builds, the switch works and the feature follows it, until the next start, when the setting is back at its default. So a new setting is tried by changing it, closing the app and opening it again.

## Add a sensor {#sensor}

- **LibreHardwareMonitor reads it already:** There is nothing to do. The app takes over whatever the library reports, so a sensor it learns in a new version is in the list as soon as the package is updated.
- **LibreHardwareMonitor should read it:** A register, a fan controller, a value of a graphics card. That belongs in [the library itself](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor), where every other tool built on it gets it too.
- **Only Windows knows it:** It goes into [`WinSensorSource`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Core/WinSensorSource.cs), the way the link rate of the Wi-Fi and the brightness of a display did. It has [a thread of its own](/docs/how-a-reading-is-made/#two-sources), so a slow call holds up nobody.

What the Windows source hands over is a `WinSensorReading`: an id that starts with `/win/`, a name, a type, a value, and the hardware it belongs to. Give it the name of a drive that is in the list, and it stands under that drive. From there on it is a sensor like any other, with a row, a graph and a column in the CSV log. Each kind has a switch in the settings and is off by default, so a new one brings [a setting](#setting) along.

**The Graphs page does not pick it up by itself.** That page has a fixed place for every graph and finds the sensor for it by name, in the view model of the hardware under [`Features/Performance`](https://github.com/cechout/fluent-sensors/tree/main/FluentSensors/Features/Performance).

## Words and languages {#languages}

English is the only language edited in the repository. The others are translated on [Crowdin](https://crowdin.com/project/fluent-sensors), in the browser, and come back as a pull request. Until then the app shows the English text.

- **Sentences and labels:** They go into `Resources.resw`. XAML reads them through `x:Uid`, code through `AppStrings`.
- **Words from a datasheet:** Cache, Rank or Logical Processors go into [`Terms.resw`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Strings/en-US/Terms.resw) and are read through `AppTerms`, because a setting can keep them in English while the rest of the app is translated.
- **Numbers with a noun:** Three entries that end in `_One`, `_Few` and `_Many`. In English the last two are the same text, in Czech they are not.
- **The comment of an entry:** Whoever translates it does not have the screen in front of them. So a placeholder gets one, and so does a word that can mean two things, like Start.

**A new language needs one line of code.** Crowdin delivers the files, and [`AppLanguage`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/Localization/AppLanguage.cs) has to list the language before the settings offer it. If yours is missing on Crowdin, open an [issue](https://github.com/cechout/fluent-sensors/issues) and it gets added.

**Names of sensors and hardware are never translated**, and neither are the column heads of the CSV log. They are how the Graphs page finds a sensor, how a recorded file is read again, and how a value is compared with another tool.

## Without a mouse {#keyboard}

- **A name:** A button that only shows an icon says nothing to a screen reader, and its tooltip does not count. It gets an `AutomationProperties.Name` with the same words as the tooltip.
- **Tab and arrow keys:** Tab jumps from one region to the next, and the arrow keys move inside it, as in File Explorer. A container becomes such a region with [`FocusGroup.IsEnabled`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Common/UI/FocusGroup.cs).
- **A surface that is no button:** If it can be clicked, it also takes the focus, answers to Space and Enter, and tells the screen reader what it is. [`SensorRowControl`](https://github.com/cechout/fluent-sensors/blob/main/FluentSensors/Controls/SensorRow/SensorRowControl.xaml.cs) does all three and is the one to copy from.

To try it, leave the mouse alone and turn on Narrator with Ctrl+Win+Enter.

## Before the pull request {#pull-request}

How to fork, name the branch and open the pull request is in the [contributing guide](https://github.com/cechout/fluent-sensors/blob/main/.github/CONTRIBUTING.md).

- **Look at it:** There is no test project, so a broken screen is only found by somebody who opens it. Start the app, go to the screen the change touches, and write into the pull request what you could not check.
- **The two checks:** `build` and `format` [have to pass](/docs/shipping/#from-a-commit). `format` is about whitespace only, and `dotnet format whitespace FluentSensors/FluentSensors.csproj` repairs what it would complain about.
- **The title:** A pull request is squashed into one commit and its title is what stays. The prefix decides who reads it: `feat:` and `fix:` go into the release notes, `docs:`, `chore:` and `refactor:` do not.
- **The style:** [AGENTS.md](https://github.com/cechout/fluent-sensors/blob/main/AGENTS.md) has the conventions, for people as much as for an assistant.
- **The taskbar button and the flyout:** Their windows come from the library, so a change to them is [two commits](/docs/architecture/#library), the one in the library first.
