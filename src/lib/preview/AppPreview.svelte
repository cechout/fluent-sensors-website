<script lang="ts">
	// the hero of the start page: the sensor list of the app and a desktop widget on a windows desktop
	// fake values tick once a second; rows select sensors for the widget, cards collapse, the rest is look only
	import { onMount } from 'svelte';
	import IconBack from '~icons/fluent/arrow-left-24-regular';
	import IconCheck from '~icons/fluent/checkmark-16-filled';
	import IconChevronDown from '~icons/fluent/chevron-down-24-regular';
	import IconChevronRight from '~icons/fluent/chevron-right-24-regular';
	import IconClose from '~icons/fluent/dismiss-24-regular';
	import IconCpu from '~icons/fluent/developer-board-24-regular';
	import IconDeselect from '~icons/fluent/select-all-off-24-regular';
	import IconGpu from '~icons/fluent/games-24-regular';
	import IconGraphs from '~icons/fluent/pulse-square-24-regular';
	import IconHome from '~icons/fluent/home-24-regular';
	import IconInfo from '~icons/fluent/info-24-regular';
	import IconMaximize from '~icons/fluent/maximize-24-regular';
	import IconMenu from '~icons/fluent/navigation-24-regular';
	import IconMinimize from '~icons/fluent/subtract-24-regular';
	import IconMore from '~icons/fluent/more-horizontal-24-regular';
	import IconPause from '~icons/fluent/pause-16-regular';
	import IconRam from '~icons/fluent/ram-20-regular';
	import IconReturn from '~icons/fluent/arrow-down-left-24-regular';
	import IconSelectPinned from '~icons/fluent/arrow-step-in-left-24-regular';
	import IconSensors from '~icons/fluent/board-24-regular';
	import IconSettings from '~icons/fluent/settings-24-regular';
	import IconSync from '~icons/fluent/arrow-sync-24-regular';
	import IconZOrder from '~icons/fluent/arrow-up-24-regular';
	import appIcon from '#lib/assets/icon.png';
	import {
		createAppUsage,
		createHardware,
		formatValue,
		HardwareColors,
		meetsThreshold,
		step,
		TickMs,
		TypeColors,
		type FakeHardware,
		type FakeSensor
	} from './fake-sensors';
	import SensorGraph from './SensorGraph.svelte';

	interface Props {
		theme: 'system' | 'light' | 'dark';
		typeColors: boolean; // check boxes and widget graphs by sensor type instead of hardware
	}

	let { theme, typeColors }: Props = $props();

	const WidgetSensorLimit = 3;
	const HardwareIcons = { cpu: IconCpu, gpu: IconGpu, ram: IconRam };

	let hardware = $state(createHardware());
	let usage = $state(createAppUsage());
	let selected = $state(['cpu-package', 'gpu-core-load']);
	let collapsed = $state(['ram']);
	let runningSeconds = $state(2 * 3600 + 14 * 60 + 5);

	let widgetSensors = $derived(
		hardware
			.flatMap((h) => h.sensors.map((sensor) => ({ hardware: h, sensor })))
			.filter(({ sensor }) => selected.includes(sensor.id))
	);

	onMount(() => {
		const timer = setInterval(() => {
			if (document.hidden) return;
			for (const h of hardware) for (const s of h.sensors) step(s);
			for (const s of Object.values(usage)) step(s);
			runningSeconds++;
		}, TickMs);
		return () => clearInterval(timer);
	});

	function toggleSensor(id: string) {
		selected = selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
	}

	function toggleCard(id: string) {
		collapsed = collapsed.includes(id) ? collapsed.filter((c) => c !== id) : [...collapsed, id];
	}

	function graphColor(h: FakeHardware, s: FakeSensor) {
		return typeColors ? TypeColors[s.type] : HardwareColors[h.kind];
	}

	function valueColor(s: FakeSensor, value: number) {
		return meetsThreshold(s.threshold, value) ? `var(--${s.threshold?.tone})` : undefined;
	}

	function formatRunning(seconds: number) {
		const h = Math.floor(seconds / 3600);
		const m = Math.floor((seconds % 3600) / 60);
		const s = seconds % 60;
		return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
	}
</script>

<div class="preview" data-theme={theme}>
	<div class="desktop">
		<!--  main window  -->
		<div class="window" role="group" aria-label="Fluent Sensors main window, sensor list">
			<!--  title bar: icon, title, the usage of the app, caption buttons  -->
			<div class="titlebar">
				<img class="app-icon" src={appIcon} alt="" width="16" height="16" />
				<span class="app-title">Fluent Sensors</span>
				<span class="status">
					<IconChevronRight />
					<span>CPU: {formatValue(usage.cpu, usage.cpu.current)}</span>
					<span>RAM: {formatValue(usage.ram, usage.ram.current)}</span>
					<span>GPU: {formatValue(usage.gpu, usage.gpu.current)}</span>
					<IconInfo />
				</span>
				<span class="caption-buttons" aria-hidden="true">
					<span><IconMinimize /></span>
					<span><IconMaximize /></span>
					<span class="close"><IconClose /></span>
				</span>
			</div>

			<div class="body">
				<!--  navigation rail  -->
				<!--  (Graphs is what the app calls its performance page)  -->
				<nav class="rail" aria-hidden="true">
					<span class="rail-item disabled"><IconBack /></span>
					<span class="rail-item"><IconMenu /></span>
					<span class="rail-item"><IconHome /></span>
					<span class="rail-item selected"><IconSensors /></span>
					<span class="rail-item"><IconGraphs /></span>
					<span class="rail-item settings"><IconSettings /></span>
				</nav>

				<section class="page">
					<!--  command bar  -->
					<div class="commandbar">
						<span class="page-title">Sensor List</span>
						<span class="combo" aria-hidden="true">
							Desktop Widget <IconChevronDown />
						</span>
						<span class="combo narrow-hide" aria-hidden="true">
							1 <IconChevronDown />
						</span>
						<span class="spacer"></span>
						<span class="appbar-button" aria-hidden="true">
							<IconSync /><span class="label">Update Widget</span>
						</span>
						<span class="appbar-button" aria-hidden="true"><IconMore /></span>
					</div>

					<!--  hardware cards  -->
					<div class="cards">
						{#each hardware as h (h.id)}
							{@const Icon = HardwareIcons[h.kind]}
							{@const open = !collapsed.includes(h.id)}
							<div class="card">
								<button
									type="button"
									class="card-header"
									aria-expanded={open}
									onclick={() => toggleCard(h.id)}
								>
									<span class="hardware-icon"><Icon /></span>
									<span class="hardware-text">
										<span class="hardware-label">{h.label}</span>
										<span class="hardware-model">{h.model}</span>
									</span>
									<span class="count">
										{h.sensors.length}/{h.totalSensors} sensors
									</span>
									<span class="chevron" class:open><IconChevronDown /></span>
								</button>

								{#if open}
									<div class="columns column-header" aria-hidden="true">
										<span>Sensor</span>
										<span class="center">T</span>
										<span class="right">Current</span>
										<span class="right min">Min</span>
										<span class="right max">Max</span>
										<span class="right avg">Avg</span>
									</div>
									{#each h.sensors as s (s.id)}
										{@const checked = selected.includes(s.id)}
										<button
											type="button"
											class="columns row"
											class:checked
											aria-pressed={checked}
											onclick={() => toggleSensor(s.id)}
										>
											<span class="name">
												<span
													class="check"
													class:checked
													class:typed={typeColors}
													style:--type-color={TypeColors[s.type]}
												>
													{#if checked}<IconCheck />{/if}
												</span>
												<span class="name-text">{s.name}</span>
											</span>
											<span class="center">
												{#if s.threshold}
													<span class="badge {s.threshold.tone}">
														{s.threshold.value}
													</span>
												{/if}
											</span>
											<span
												class="right"
												style:color={valueColor(s, s.current)}
											>
												{formatValue(s, s.current)}
											</span>
											<span
												class="right min"
												style:color={valueColor(s, s.min)}
											>
												{formatValue(s, s.min)}
											</span>
											<span
												class="right max"
												style:color={valueColor(s, s.max)}
											>
												{formatValue(s, s.max)}
											</span>
											<span
												class="right avg"
												style:color={valueColor(s, s.avg)}
											>
												{formatValue(s, s.avg)}
											</span>
										</button>
									{/each}
								{/if}
							</div>
						{/each}
					</div>

					<!--  footer: uptime of the readout, selection commands  -->
					<div class="footer">
						<span class="running">
							Running for <span>{formatRunning(runningSeconds)}</span>
						</span>
						<span class="spacer"></span>
						<span class="appbar-button disabled" aria-hidden="true">
							<IconSelectPinned /><span class="label">Select Pinned</span>
						</span>
						<span class="appbar-button" aria-hidden="true">
							<IconDeselect /><span class="label">Deselect All</span>
						</span>
					</div>
				</section>
			</div>
		</div>

		<!--  desktop widget  -->
		<!--  (shows the selected sensors; the app has no limit, the stage has one)  -->
		<div class="widget" role="group" aria-label="Desktop widget with the selected sensors">
			<div class="widget-title">
				<span>Widget 1</span>
				<IconMore />
			</div>
			{#each widgetSensors.slice(0, WidgetSensorLimit) as { hardware: h, sensor: s } (s.id)}
				<div class="widget-sensor">
					<div class="widget-row">
						<span class="name-text">{s.name}</span>
						<span style:color={valueColor(s, s.current)}>
							{formatValue(s, s.current)}
						</span>
					</div>
					<div class="widget-graph">
						<SensorGraph
							values={s.history}
							color={graphColor(h, s)}
							threshold={s.threshold?.value}
							thresholdColor="var(--{s.threshold?.tone})"
						/>
					</div>
				</div>
			{:else}
				<p class="widget-empty">Select sensors in the list to show them here.</p>
			{/each}
			{#if widgetSensors.length > WidgetSensorLimit}
				<p class="widget-more">+{widgetSensors.length - WidgetSensorLimit} more</p>
			{/if}
			<div class="widget-bar" aria-hidden="true">
				<IconReturn />
				<span class="time-range">Last 60s <IconChevronDown /></span>
				<span class="spacer"></span>
				<IconZOrder />
				<IconPause />
			</div>
		</div>
	</div>
</div>

<style>
	/* === theme === */

	/* winui theme brushes; light-dark() follows color-scheme, which the theme switch sets */
	.preview {
		container: preview / inline-size;
		color-scheme: light dark;

		--text-primary: light-dark(rgb(0 0 0 / 0.894), #ffffff);
		--text-secondary: light-dark(rgb(0 0 0 / 0.62), rgb(255 255 255 / 0.786));
		--text-tertiary: light-dark(rgb(0 0 0 / 0.447), rgb(255 255 255 / 0.545));
		--text-on-accent: light-dark(#ffffff, #000000);
		--accent: light-dark(#0067c0, #4cc2ff); /* windows default accent, dark1 and light2 */
		--mica: light-dark(#eef1f5, #1f2024); /* mica base with a hint of the wallpaper */
		--layer: light-dark(rgb(255 255 255 / 0.5), rgb(58 58 58 / 0.3));
		--card: light-dark(rgb(255 255 255 / 0.7), rgb(255 255 255 / 0.0512));
		--card-stroke: light-dark(rgb(0 0 0 / 0.0578), rgb(0 0 0 / 0.1));
		--row-checked: light-dark(
			#f8f8f8,
			rgb(255 255 255 / 0.098)
		); /* from the sensor row of the app */
		--subtle-hover: light-dark(rgb(0 0 0 / 0.0373), rgb(255 255 255 / 0.0605));
		--subtle-pressed: light-dark(rgb(0 0 0 / 0.0241), rgb(255 255 255 / 0.0419));
		--control: light-dark(rgb(255 255 255 / 0.7), rgb(255 255 255 / 0.0605));
		--control-stroke: light-dark(rgb(0 0 0 / 0.0578), rgb(255 255 255 / 0.0698));
		--strong-stroke: light-dark(rgb(0 0 0 / 0.447), rgb(255 255 255 / 0.545));
		--check-fill: light-dark(rgb(0 0 0 / 0.0241), rgb(0 0 0 / 0.1));
		--divider: light-dark(rgb(0 0 0 / 0.0803), rgb(255 255 255 / 0.0837));
		--success: light-dark(#0f7b0f, #6ccb5f);
		--critical: light-dark(#c42b1c, #ff99a4);
		--window-stroke: light-dark(rgb(0 0 0 / 0.12), rgb(117 117 117 / 0.4));
		--acrylic: light-dark(rgb(252 252 252 / 0.85), rgb(44 44 44 / 0.88));
		--graph-fill: light-dark(rgb(0 0 0 / 0.035), rgb(0 0 0 / 0.18));

		color: var(--text-primary);
		font-family: var(--fds-font-family-text);
		font-size: 12px; /* caption, the text style of the sensor rows */
		line-height: 16px;
	}

	.preview[data-theme='light'] {
		color-scheme: light;
	}

	.preview[data-theme='dark'] {
		color-scheme: dark;
	}

	/* icons; the graphs size themselves */
	.preview :global(svg:not(.graph)) {
		width: 16px;
		height: 16px;
		flex: none;
	}

	/* === desktop === */

	/* the wallpaper, a soft take on the windows 11 bloom; the widget sits left of the window */
	.desktop {
		display: grid;
		grid-template-columns: 280px minmax(0, 1fr);
		align-items: start;
		gap: 32px;
		padding: 48px 40px 0;
		overflow: hidden;
		border-radius: 12px;
		background:
			radial-gradient(
				ellipse 70% 80% at 72% 115%,
				light-dark(#3d8ef0, #1c62d8) 0%,
				light-dark(#8fbdf2, #0d3a8f) 38%,
				transparent 72%
			),
			radial-gradient(
				ellipse 55% 60% at 10% 0%,
				light-dark(#e3eef9, #16284f) 0%,
				transparent 70%
			),
			light-dark(#c4d9ee, #0a1428);
	}

	/* === window === */

	.window {
		grid-column: 2;
		grid-row: 1;
		display: grid;
		grid-template-rows: 48px 1fr;
		height: 520px;
		overflow: hidden;
		border: 1px solid var(--window-stroke);
		border-bottom: 0;
		border-radius: 8px 8px 0 0;
		background: var(--mica);
		box-shadow:
			0 32px 64px rgb(0 0 0 / 0.28),
			0 2px 21px rgb(0 0 0 / 0.22);
	}

	.titlebar {
		container: titlebar / inline-size;
		display: flex;
		align-items: center;
		min-width: 0;
	}

	.app-icon {
		margin-left: 16px;
	}

	.app-title {
		margin-left: 16px;
		white-space: nowrap;
	}

	.status {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-left: 8px;
		color: var(--text-secondary);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.status :global(svg) {
		width: 12px;
		height: 12px;
	}

	.caption-buttons {
		display: flex;
		align-self: stretch;
		margin-left: auto;
	}

	.caption-buttons span {
		display: grid;
		place-items: center;
		width: 46px; /* winui caption button */
	}

	.caption-buttons :global(svg) {
		width: 14px;
		height: 14px;
	}

	.caption-buttons .close:hover {
		background: #c42b1c;
		color: #ffffff;
	}

	.body {
		display: grid;
		grid-template-columns: 48px 1fr;
		min-height: 0;
	}

	/* --- navigation rail --- */

	.rail {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 0 4px 4px;
	}

	.rail-item {
		position: relative;
		display: grid;
		place-items: center;
		height: 36px;
		border-radius: 4px;
		color: var(--text-primary);
	}

	.rail-item:nth-child(3) {
		margin-top: 8px;
	}

	.rail-item.disabled {
		color: var(--text-tertiary);
	}

	.rail-item.selected {
		background: var(--subtle-hover);
	}

	/* the selection pill of the navigation view */
	.rail-item.selected::before {
		content: '';
		position: absolute;
		left: 0;
		top: 10px;
		width: 3px;
		height: 16px;
		border-radius: 1.5px;
		background: var(--accent);
	}

	.rail-item.settings {
		margin-top: auto;
	}

	/* --- page --- */

	.page {
		container: page / inline-size;
		display: grid;
		grid-template-rows: auto 1fr auto;
		min-width: 0;
		min-height: 0;
		border: 1px solid var(--card-stroke);
		border-right: 0;
		border-bottom: 0;
		border-top-left-radius: 8px;
		background: var(--layer);
	}

	.commandbar,
	.footer {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 48px;
		padding: 0 10px 0 16px;
	}

	.page-title {
		font-size: 14px;
		font-weight: 600;
		line-height: 20px;
		white-space: nowrap;
	}

	.combo {
		display: flex;
		align-items: center;
		gap: 12px;
		height: 32px;
		padding: 0 10px 0 11px;
		border: 1px solid var(--control-stroke);
		border-radius: 4px;
		background: var(--control);
		font-size: 14px;
		white-space: nowrap;
	}

	.combo :global(svg) {
		width: 12px;
		height: 12px;
		color: var(--text-secondary);
	}

	.spacer {
		flex: 1;
	}

	.appbar-button {
		display: flex;
		align-items: center;
		gap: 8px;
		height: 36px;
		padding: 0 10px;
		border-radius: 4px;
		white-space: nowrap;
	}

	.appbar-button:hover {
		background: var(--subtle-hover);
	}

	.appbar-button.disabled {
		color: var(--text-tertiary);
	}

	.cards {
		overflow-y: auto;
		padding: 0 16px 12px;
		scrollbar-width: thin;
	}

	.card {
		margin-top: 8px;
		overflow: hidden;
		border: 1px solid var(--card-stroke);
		border-radius: 4px;
		background: var(--card);
	}

	.card-header {
		display: flex;
		align-items: center;
		gap: 16px;
		width: 100%;
		min-height: 64px;
		padding: 0 12px 0 16px;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
	}

	.card-header:hover {
		background: var(--subtle-hover);
	}

	.hardware-icon :global(svg) {
		width: 24px;
		height: 24px;
	}

	.hardware-text {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}

	.hardware-label {
		font-size: 14px;
		line-height: 20px;
	}

	.hardware-model {
		overflow: hidden;
		color: var(--text-secondary);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.count {
		color: var(--text-secondary);
		white-space: nowrap;
	}

	.chevron {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		transition: transform 167ms ease; /* winui control normal duration */
	}

	.chevron.open {
		transform: rotate(180deg);
	}

	/* --- sensor rows --- */

	/* the columns of the sensor row: name, threshold, current, min, max, avg */
	.columns {
		display: grid;
		grid-template-columns: minmax(70px, 5fr) 36px repeat(4, minmax(60px, 2fr));
		align-items: center;
		column-gap: 8px;
		padding: 2px 16px;
		font-variant-numeric: tabular-nums;
	}

	.column-header {
		min-height: 32px;
		border-top: 1px solid var(--card-stroke);
		color: var(--text-secondary);
	}

	.row {
		width: 100%;
		min-height: 36px;
		border: 0;
		border-top: 1px solid var(--card-stroke);
		background: var(--card);
		color: inherit;
		font: inherit;
		text-align: left;
	}

	.row:hover {
		background: var(--subtle-hover);
	}

	.row:active {
		background: var(--subtle-pressed);
	}

	.row.checked {
		background: var(--row-checked);
	}

	.row > span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.center {
		text-align: center;
	}

	.right {
		text-align: right;
	}

	.name {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.name-text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* the check box of the row; the type color fills it when checked and rings it when not */
	.check {
		display: grid;
		flex: none;
		place-items: center;
		width: 20px;
		height: 20px;
		box-sizing: border-box;
		border: 1px solid var(--strong-stroke);
		border-radius: 4px;
		background: var(--check-fill);
		color: var(--text-on-accent);
	}

	.check.typed {
		border-color: var(--type-color);
	}

	.check.checked {
		border-color: var(--accent);
		background: var(--accent);
	}

	.check.checked.typed {
		border-color: var(--type-color);
		background: var(--type-color);
	}

	.check :global(svg) {
		width: 12px;
		height: 12px;
	}

	.badge {
		display: inline-block;
		min-width: 28px;
		padding: 1px 4px;
		box-sizing: border-box;
		border-radius: 4px;
		color: #ffffff;
		font-size: 11px;
		line-height: 16px;
	}

	.badge.success {
		background: #0f7b0f;
	}

	.badge.critical {
		background: #c42b1c;
	}

	.footer {
		border-top: 1px solid var(--divider);
	}

	.running {
		color: var(--text-secondary);
		white-space: nowrap;
	}

	.running span {
		color: var(--text-primary);
		font-variant-numeric: tabular-nums;
	}

	/* === widget === */

	.widget {
		grid-column: 1;
		grid-row: 1;
		display: flex;
		flex-direction: column;
		margin-top: 24px;
		overflow: hidden;
		border: 1px solid var(--window-stroke);
		border-radius: 8px;
		background: var(--acrylic);
		box-shadow: 0 8px 16px rgb(0 0 0 / 0.26);
		backdrop-filter: blur(30px) saturate(1.25);
	}

	.widget-title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 36px;
		padding: 0 12px;
		font-size: 14px;
	}

	.widget-sensor {
		padding: 0 8px 8px;
	}

	.widget-row {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		padding: 4px 4px 6px;
		font-size: 14px;
		line-height: 20px;
		font-variant-numeric: tabular-nums;
	}

	.widget-graph {
		height: 64px;
		overflow: hidden;
		border-radius: 4px;
		background: var(--graph-fill);
	}

	.widget-empty,
	.widget-more {
		margin: 0;
		padding: 4px 12px 8px;
		color: var(--text-secondary);
	}

	.widget-bar {
		display: flex;
		align-items: center;
		gap: 12px;
		height: 40px;
		padding: 0 12px;
		border-top: 1px solid var(--divider);
		color: var(--text-secondary);
	}

	.time-range {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--text-primary);
	}

	.time-range :global(svg) {
		width: 12px;
		height: 12px;
	}

	/* === narrow === */

	@container preview (max-width: 760px) {
		.desktop {
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
			padding: 16px 16px 0;
		}

		/* the window first and whole, the widget under it */
		.window {
			grid-column: 1;
			height: 460px;
			border-bottom: 1px solid var(--window-stroke);
			border-radius: 8px;
		}

		.widget {
			grid-column: 1;
			grid-row: 2;
			margin: 0 0 16px;
		}
	}

	@container titlebar (max-width: 520px) {
		.status {
			display: none;
		}

		.caption-buttons span {
			width: 36px;
		}
	}

	@container page (max-width: 560px) {
		.columns {
			grid-template-columns: minmax(70px, 5fr) 36px repeat(2, minmax(60px, 2fr));
		}

		.min,
		.avg,
		.narrow-hide,
		.label {
			display: none;
		}
	}

	@container page (max-width: 400px) {
		.columns {
			grid-template-columns: minmax(70px, 5fr) 36px minmax(60px, 2fr);
			padding: 2px 12px;
		}

		.max,
		.count,
		.combo {
			display: none;
		}

		.card-header {
			gap: 12px;
		}
	}
</style>
