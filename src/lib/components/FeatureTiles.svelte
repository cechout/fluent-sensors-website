<script lang="ts">
	// the feature grid below the hero: tiles of different sizes, each with a visual of its own
	// a tile that has pictures opens a dialog with its own row of them
	// design variants: how the grid is laid out, and where the glow sits in the taskbar tile
	import type { Component } from 'svelte';
	import IconColors from '~icons/fluent/color-24-regular';
	import IconClose from '~icons/fluent/dismiss-20-regular';
	import IconExpand from '~icons/fluent/arrow-maximize-16-regular';
	import IconNext from '~icons/fluent/chevron-right-20-regular';
	import IconPrevious from '~icons/fluent/chevron-left-20-regular';
	import IconCsv from '~icons/fluent/document-table-24-regular';
	import IconFeatures from '~icons/fluent/sparkle-24-regular';
	import IconGraphs from '~icons/fluent/pulse-square-24-regular';
	import IconSensors from '~icons/fluent/developer-board-24-regular';
	import IconTaskbar from '~icons/fluent/panel-left-text-24-regular';
	import IconThreshold from '~icons/fluent/temperature-24-regular';
	import IconTranslate from '~icons/fluent/translate-24-regular';
	import IconWidgetBoard from '~icons/fluent/apps-24-regular';
	import IconWidgets from '~icons/fluent/window-ad-24-regular';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import TileGlow from '#lib/components/TileGlow.svelte';
	import { AppLanguages } from '#lib/languages.ts';
	import { variants } from '#lib/variants.svelte.ts';

	interface Tile {
		title: string;
		text: string;
		icon: Component;
		visual?: 'shot' | 'colors' | 'languages';
		shots?: string[]; // the pictures of this tile; a tile without them does not open
	}

	// the icon green of the app, for the glow in the taskbar tile
	const TaskbarHue = '#44b248';

	const Tiles: Record<string, Tile> = {
		sensors: {
			title: 'Every sensor your PC has',
			text: 'Temperatures, loads, clocks, voltages, power and fans of CPU, GPU, memory, storage, network and battery, read by LibreHardwareMonitor. Windows adds what it knows itself, like the display and the Wi-Fi signal.',
			icon: IconSensors,
			visual: 'shot',
			shots: ['The sensor list', 'A hardware group opened', 'Pinned sensors on top']
		},
		taskbar: {
			title: 'In your taskbar',
			text: 'A small live graph right on the taskbar, and a flyout in the look of the Windows flyouts.',
			icon: IconTaskbar,
			visual: 'shot',
			shots: ['The graph in the taskbar', 'The flyout above it']
		},
		widgets: {
			title: 'Up to five desktop widgets',
			text: 'Each with its own sensors and time range; on top of every window, between them or pinned to the desktop, in Mica, Acrylic or a solid color.',
			icon: IconWidgets,
			visual: 'shot',
			shots: [
				'Two widgets on the desktop',
				'The settings of a widget',
				'Mica, Acrylic and solid'
			]
		},
		graphs: {
			title: 'Graphs for every part',
			text: 'A page of live graphs per hardware, like the Task Manager, with the facts about the part next to them.',
			icon: IconGraphs,
			visual: 'shot',
			shots: ['The CPU page', 'The GPU page', 'A single graph large']
		},
		colors: {
			title: 'Colors that mean something',
			text: 'Color the sensors by their hardware, or by what they measure.',
			icon: IconColors,
			visual: 'colors'
		},
		thresholds: {
			title: 'Thresholds',
			text: 'Give a sensor a limit; values beyond it take its color, in the list and in the graphs.',
			icon: IconThreshold,
			visual: 'shot',
			shots: ['A threshold on a sensor', 'The value over its limit']
		},
		csv: {
			title: 'CSV logging',
			text: 'Record your pinned sensors to a CSV file, with a small readout on top while it runs.',
			icon: IconCsv,
			visual: 'shot',
			shots: ['The logging bar', 'The file in Excel']
		},
		board: {
			title: 'On the Widgets board',
			text: 'The Microsoft Store version adds a Fluent Sensors widget to the Windows Widgets board (Win + W).',
			icon: IconWidgetBoard,
			visual: 'shot',
			shots: ['The widget on the board']
		},
		languages: {
			title: 'Seven languages',
			text: 'The app speaks',
			icon: IconTranslate,
			visual: 'languages'
		}
	};

	interface Placement {
		id: string;
		span: 2 | 3 | 4 | 6; // of six columns
		rows?: 2;
		shape?: 'flat' | 'small'; // flat lays the text beside the picture, small carries no picture
	}

	// the three grids; the order is the order in the markup, so the browser fills the rows with it
	const Layouts: Record<string, Placement[]> = {
		// the tall graphs page on the left, the flat taskbar and the sensor list beside it
		bento: [
			{ id: 'graphs', span: 3, rows: 2 },
			{ id: 'taskbar', span: 3, shape: 'flat' },
			{ id: 'sensors', span: 3 },
			{ id: 'widgets', span: 2 },
			{ id: 'thresholds', span: 2 },
			{ id: 'csv', span: 2 },
			{ id: 'board', span: 2 },
			{ id: 'colors', span: 2, shape: 'small' },
			{ id: 'languages', span: 2, shape: 'small' }
		],
		// the taskbar across the whole width, the way it sits on the screen
		flow: [
			{ id: 'taskbar', span: 6, shape: 'flat' },
			{ id: 'graphs', span: 3, rows: 2 },
			{ id: 'sensors', span: 3 },
			{ id: 'widgets', span: 3 },
			{ id: 'thresholds', span: 2 },
			{ id: 'csv', span: 2 },
			{ id: 'board', span: 2 },
			{ id: 'colors', span: 3, shape: 'small' },
			{ id: 'languages', span: 3, shape: 'small' }
		],
		// the taskbar and the languages share the top row, the graphs page stands on the right
		frame: [
			{ id: 'taskbar', span: 4, shape: 'flat' },
			{ id: 'languages', span: 2, shape: 'small' },
			{ id: 'sensors', span: 3 },
			{ id: 'graphs', span: 3, rows: 2 },
			{ id: 'widgets', span: 3 },
			{ id: 'thresholds', span: 3 },
			{ id: 'csv', span: 3 },
			{ id: 'board', span: 4 },
			{ id: 'colors', span: 2, shape: 'small' }
		]
	};

	let placements = $derived(Layouts[variants.tileLayout] ?? Layouts.bento);

	// the type groups and their colors as the app has them, one value for both themes
	const ColorGroups = [
		{ name: 'Temperature', color: '#ec785b' },
		{ name: 'Electrical', color: '#e7ac2a' },
		{ name: 'Load', color: '#58a8fe' },
		{ name: 'Clock', color: '#ba93fb' },
		{ name: 'Data', color: '#4fce74' }
	];

	// === the dialog ===

	let dialog = $state<HTMLDialogElement>();
	let openId = $state<string | null>(null);
	let shot = $state(0);
	let openTile = $derived(openId ? Tiles[openId] : null);
	let shots = $derived(openTile?.shots ?? []);

	function open(id: string) {
		if (!Tiles[id].shots) return;
		openId = id;
		shot = 0;
		dialog?.showModal();
	}

	// stays inside the row of this tile; the ends do not wrap, so the first and the last are felt
	function step(by: number) {
		shot = Math.min(shots.length - 1, Math.max(0, shot + by));
	}

	function onTileKey(event: KeyboardEvent, id: string) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		open(id);
	}

	function onDialogKey(event: KeyboardEvent) {
		if (event.key === 'ArrowRight') step(1);
		else if (event.key === 'ArrowLeft') step(-1);
	}
</script>

<section class="features" id="features" aria-labelledby="features-title">
	<SectionHeader
		tag="Features"
		title="Know what your PC is doing."
		id="features-title"
		icon={IconFeatures}
	>
		Read any sensor, keep the ones that matter in view, and let colors and limits tell you when
		something runs hot.
	</SectionHeader>

	<div class="grid">
		{#each placements as place (place.id)}
			{@const tile = Tiles[place.id]}
			{@const Icon = tile.icon}
			{@const opens = Boolean(tile.shots)}
			<!--  the role turns to button only on a tile that opens, which the check cannot follow  -->
			<!--  svelte-ignore a11y_no_noninteractive_tabindex  -->
			<article
				class="tile span-{place.span} {place.shape ?? ''}"
				class:rows-2={place.rows === 2}
				class:opens
				role={opens ? 'button' : undefined}
				tabindex={opens ? 0 : undefined}
				onclick={() => open(place.id)}
				onkeydown={(event) => onTileKey(event, place.id)}
			>
				{#if place.id === 'taskbar'}
					<TileGlow hue={TaskbarHue} at={variants.tileGlow} />
				{/if}
				{#if opens}
					<span class="expand-hint" aria-hidden="true"><IconExpand /></span>
				{/if}

				<div class="text">
					<span class="tile-icon"><Icon /></span>
					<h3>{tile.title}</h3>
					<p>
						{tile.text}{#if tile.visual === 'languages'}:{/if}
					</p>
				</div>

				{#if tile.visual === 'shot'}
					<div class="visual placeholder">Screenshot follows</div>
				{:else if tile.visual === 'colors'}
					<ul class="visual chips">
						{#each ColorGroups as group (group.name)}
							<li class="pill">
								<span class="swatch" style:background={group.color}
								></span>{group.name}
							</li>
						{/each}
					</ul>
				{:else if tile.visual === 'languages'}
					<ul class="visual chips">
						{#each AppLanguages as language (language)}
							<li class="pill">{language}</li>
						{/each}
					</ul>
				{/if}
			</article>
		{/each}
	</div>

	<!--  the pictures of one tile, in a dialog like the content dialog of winui  -->
	<dialog
		class="tile-dialog"
		bind:this={dialog}
		aria-labelledby="tile-dialog-title"
		onclick={(event) => event.target === dialog && dialog?.close()}
		onclose={() => (openId = null)}
		onkeydown={onDialogKey}
	>
		{#if openTile}
			<div class="dialog-card">
				<header>
					<h3 id="tile-dialog-title">{openTile.title}</h3>
					<button
						class="dialog-button"
						aria-label="Close"
						onclick={() => dialog?.close()}
					>
						<IconClose />
					</button>
				</header>

				<div class="shot placeholder">{shots[shot]}</div>

				<footer>
					<p>{openTile.text}</p>
					{#if shots.length > 1}
						<div class="steps">
							<button
								class="dialog-button"
								aria-label="Previous picture"
								disabled={shot === 0}
								onclick={() => step(-1)}
							>
								<IconPrevious />
							</button>
							<span>{shot + 1} of {shots.length}</span>
							<button
								class="dialog-button"
								aria-label="Next picture"
								disabled={shot === shots.length - 1}
								onclick={() => step(1)}
							>
								<IconNext />
							</button>
						</div>
					{/if}
				</footer>
			</div>
		{/if}
	</dialog>
</section>

<style>
	.features {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px 0;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		gap: 12px;
	}

	/* isolated, so the glow of a tile lies over its own background and under its text */
	.tile {
		position: relative;
		display: flex;
		isolation: isolate;
		flex-direction: column;
		gap: 16px;
		min-height: 230px;
		padding: 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	.span-2 {
		grid-column: span 2;
	}

	.span-3 {
		grid-column: span 3;
	}

	.span-4 {
		grid-column: span 4;
	}

	.span-6 {
		grid-column: span 6;
	}

	/* the graphs page is the one picture that is taller than it is wide */
	.rows-2 {
		grid-row: span 2;
	}

	/* wide and low: the text on the left, the picture beside it, like the strip it shows */
	.flat {
		flex-direction: row;
		align-items: center;
		min-height: 164px;
	}

	.flat .text {
		flex: 1;
	}

	.flat .visual {
		flex: 1.1;
		margin: 0;
		min-height: 108px;
	}

	/* chips only, so the tile keeps the height of its text */
	.small {
		min-height: 0;
	}

	.tile-icon :global(svg) {
		width: 24px;
		height: 24px;
		color: var(--fds-accent-text-primary);
	}

	h3 {
		margin: 8px 0 4px;
		font-size: var(--fds-body-large-font-size);
		font-weight: 600;
		line-height: 24px;
	}

	p {
		margin: 0;
		color: var(--fds-text-secondary);
	}

	.visual {
		margin: auto 0 0;
	}

	/* the picture fills what the text leaves over, so a tall tile shows a tall picture */
	.rows-2 .visual {
		flex: 1;
		min-height: 220px;
	}

	.placeholder {
		display: grid;
		place-items: center;
		min-height: 150px;
		border: 1px dashed var(--fds-control-stroke-default);
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-tertiary);
		font-size: var(--fds-caption-font-size);
		text-align: center;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding: 0;
		list-style: none;
	}

	.swatch {
		width: 10px;
		height: 10px;
		border-radius: 50%;
	}

	/* --- a tile that opens --- */

	.opens {
		cursor: pointer;
	}

	.opens:hover {
		background: var(--fds-card-background-secondary);
	}

	.opens:focus-visible {
		outline: 2px solid var(--fds-focus-stroke-outer);
		outline-offset: 2px;
	}

	.expand-hint {
		position: absolute;
		top: 16px;
		right: 16px;
		display: grid;
		color: var(--fds-text-tertiary);
		opacity: 0;
		transition: opacity 167ms; /* fast duration of winui */
	}

	.opens:hover .expand-hint,
	.opens:focus-visible .expand-hint {
		opacity: 1;
	}

	.expand-hint :global(svg) {
		width: 16px;
		height: 16px;
	}

	/* === dialog === */

	/* the content dialog of winui: smoke over the page, a solid card that scales in from 105 percent
	   nothing inside it scrolls; the card is capped against the window and the picture takes what is
	   left over, so the dialog is exactly as tall as its content */
	.tile-dialog {
		width: min(960px, calc(100% - 32px));
		max-width: none;
		max-height: calc(100% - 32px);
		overflow: hidden;
		padding: 0;
		border: 1px solid var(--fds-surface-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-solid-background-base);
		box-shadow: var(--fds-dialog-shadow);
		color: var(--fds-text-primary);
	}

	.tile-dialog[open] {
		animation: dialog-in 250ms cubic-bezier(0, 0, 0, 1);
	}

	.tile-dialog::backdrop {
		background: light-dark(rgb(0 0 0 / 0.3), rgb(0 0 0 / 0.5));
	}

	@keyframes dialog-in {
		from {
			opacity: 0;
			transform: scale(1.05);
		}
	}

	.dialog-card {
		display: flex;
		box-sizing: border-box;
		flex-direction: column;
		gap: 16px;
		max-height: calc(100dvh - 32px);
		padding: 24px;
	}

	/* 16:10 like the screen it comes from, and smaller than that where the window is low */
	.shot {
		flex: 1 1 auto;
		min-height: 0;
		aspect-ratio: 16 / 10;
	}

	.dialog-card header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.dialog-card footer {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
	}

	.dialog-card footer p {
		margin: 0;
	}

	.steps {
		display: flex;
		flex: none;
		align-items: center;
		gap: 8px;
	}

	.steps span {
		color: var(--fds-text-secondary);
		white-space: nowrap;
	}

	.dialog-card h3 {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-subtitle-font-size);
		line-height: 28px;
	}

	.dialog-button {
		display: grid;
		flex: none;
		place-items: center;
		width: 36px;
		height: 36px;
		border: 1px solid;
		border-color: var(--fds-control-border-default);
		border-radius: var(--fds-control-corner-radius);
		background-color: var(--fds-control-fill-default);
		background-clip: padding-box;
		color: var(--fds-text-primary);
		cursor: pointer;
	}

	.dialog-button:hover {
		background-color: var(--fds-control-fill-secondary);
	}

	.dialog-button:disabled {
		border-color: var(--fds-control-stroke-default);
		background-color: var(--fds-control-fill-disabled);
		color: var(--fds-text-disabled);
		cursor: default;
	}

	.dialog-button:focus-visible {
		outline: 2px solid var(--fds-focus-stroke-outer);
		outline-offset: 1px;
	}

	.dialog-button :global(svg) {
		width: 16px;
		height: 16px;
	}

	@media (prefers-reduced-motion: reduce) {
		.tile-dialog[open] {
			animation: none;
		}
	}

	@media (max-width: 900px) {
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}

		.span-2,
		.span-3 {
			grid-column: span 1;
		}

		.span-4,
		.span-6 {
			grid-column: span 2;
		}

		/* every tile keeps its own height here, the tall one included */
		.rows-2 {
			grid-row: auto;
		}

		.rows-2 .visual {
			min-height: 150px;
		}
	}

	@media (max-width: 600px) {
		.features {
			padding: 64px 16px 0;
		}

		.grid {
			grid-template-columns: 1fr;
		}

		.span-4,
		.span-6 {
			grid-column: span 1;
		}

		.flat {
			flex-direction: column;
			align-items: stretch;
		}

		.dialog-card footer {
			flex-direction: column;
			align-items: stretch;
			gap: 12px;
		}

		.steps {
			justify-content: flex-end;
		}
	}
</style>
