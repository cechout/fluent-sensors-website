<script lang="ts">
	// the feature grid below the hero: tiles of different widths, each with a visual of its own
	// design variants: a reveal light under the pointer, and a click that grows a tile or opens a dialog
	import { tick, type Component } from 'svelte';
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
	import { AppLanguages } from '#lib/languages.ts';
	import { variants } from '#lib/variants.svelte.ts';

	interface Tile {
		title: string;
		text: string;
		icon: Component;
		span: 2 | 3 | 4; // of six columns
		visual?: 'placeholder' | 'colors' | 'languages';
	}

	const Tiles: Tile[] = [
		{
			title: 'Every sensor your PC has',
			text: 'Temperatures, loads, clocks, voltages, power and fans of CPU, GPU, memory, storage, network and battery, read by LibreHardwareMonitor. Windows adds what it knows itself, like the display and the Wi-Fi signal.',
			icon: IconSensors,
			span: 4,
			visual: 'placeholder'
		},
		{
			title: 'In your taskbar',
			text: 'A small live graph right on the taskbar, and a flyout in the look of the Windows flyouts.',
			icon: IconTaskbar,
			span: 2,
			visual: 'placeholder'
		},
		{
			title: 'Up to five desktop widgets',
			text: 'Each with its own sensors and time range; on top of every window, between them or pinned to the desktop, in Mica, Acrylic or a solid color.',
			icon: IconWidgets,
			span: 3,
			visual: 'placeholder'
		},
		{
			title: 'Graphs for every part',
			text: 'A page of live graphs per hardware, like the Task Manager, with the facts about the part next to them.',
			icon: IconGraphs,
			span: 3,
			visual: 'placeholder'
		},
		{
			title: 'Colors that mean something',
			text: 'Color the sensors by their hardware, or by what they measure.',
			icon: IconColors,
			span: 2,
			visual: 'colors'
		},
		{
			title: 'Thresholds',
			text: 'Give a sensor a limit; values beyond it take its color, in the list and in the graphs.',
			icon: IconThreshold,
			span: 2
		},
		{
			title: 'CSV logging',
			text: 'Record your pinned sensors to a CSV file, with a small readout on top while it runs.',
			icon: IconCsv,
			span: 2
		},
		{
			title: 'On the Widgets board',
			text: 'The Microsoft Store version adds a Fluent Sensors widget to the Windows Widgets board (Win + W).',
			icon: IconWidgetBoard,
			span: 3,
			visual: 'placeholder'
		},
		{
			title: 'Seven languages',
			text: 'The app speaks',
			icon: IconTranslate,
			span: 3,
			visual: 'languages'
		}
	];

	// the type groups and their colors as the app has them, one value for both themes
	const ColorGroups = [
		{ name: 'Temperature', color: '#ec785b' },
		{ name: 'Electrical', color: '#e7ac2a' },
		{ name: 'Load', color: '#58a8fe' },
		{ name: 'Clock', color: '#ba93fb' },
		{ name: 'Data', color: '#4fce74' }
	];

	// === interaction variants ===

	let grid: HTMLElement;
	let dialog = $state<HTMLDialogElement>();
	let lit = $state(false);
	let expanded = $state<string | null>(null);
	let shown = $state(0);
	let shownTile = $derived(Tiles[shown]);
	let clickable = $derived(variants.tileClick !== 'none');

	// the pointer position relative to every tile, so the border light also reaches the neighbours,
	// like the reveal highlight of windows 10
	function reveal(event: PointerEvent) {
		if (variants.tileHover !== 'reveal') return;
		lit = true;
		for (const tile of grid.querySelectorAll<HTMLElement>('.tile')) {
			const rect = tile.getBoundingClientRect();
			tile.style.setProperty('--x', `${event.clientX - rect.left}px`);
			tile.style.setProperty('--y', `${event.clientY - rect.top}px`);
		}
	}

	// the grid reflows through a view transition where the browser has one
	function transition(update: () => void) {
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!document.startViewTransition || reduced) return update();
		document.startViewTransition(async () => {
			update();
			await tick();
		});
	}

	function open(index: number) {
		if (variants.tileClick === 'expand') {
			const title = Tiles[index].title;
			transition(() => (expanded = expanded === title ? null : title));
		} else if (variants.tileClick === 'dialog') {
			shown = index;
			dialog?.showModal();
		}
	}

	function step(by: number) {
		shown = (shown + by + Tiles.length) % Tiles.length;
	}

	function onTileKey(event: KeyboardEvent, index: number) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		open(index);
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

	<!--  (the pointer is tracked on the whole grid, so the reveal light shows in the gaps too)  -->
	<div
		class="grid"
		class:reveal={variants.tileHover === 'reveal'}
		class:lit
		bind:this={grid}
		onpointermove={reveal}
		onpointerleave={() => (lit = false)}
		role="presentation"
	>
		{#each Tiles as tile, index (tile.title)}
			{@const Icon = tile.icon}
			{@const large = expanded === tile.title}
			<!--  the role turns to button only with a click variant, which the check cannot follow  -->
			<!--  svelte-ignore a11y_no_noninteractive_tabindex  -->
			<article
				class="tile span-{tile.span}"
				class:clickable
				class:expanded={large}
				style:view-transition-name={variants.tileClick === 'expand'
					? `tile-${index}`
					: null}
				role={clickable ? 'button' : undefined}
				tabindex={clickable ? 0 : undefined}
				aria-expanded={variants.tileClick === 'expand' ? large : undefined}
				onclick={() => open(index)}
				onkeydown={(event) => onTileKey(event, index)}
			>
				{#if clickable}
					<span class="expand-hint" aria-hidden="true"><IconExpand /></span>
				{/if}
				<div class="text">
					<span class="tile-icon"><Icon /></span>
					<h3>{tile.title}</h3>
					<p>
						{tile.text}{#if tile.visual === 'languages'}:{/if}
					</p>
				</div>

				{#if large && tile.visual !== 'colors' && tile.visual !== 'languages'}
					<div class="visual placeholder wide">A large screenshot follows</div>
				{:else if tile.visual === 'placeholder'}
					<div class="visual placeholder">Screenshot follows</div>
				{:else if tile.visual === 'colors'}
					<ul class="visual chips">
						{#each ColorGroups as group (group.name)}
							<li>
								<span class="swatch" style:background={group.color}
								></span>{group.name}
							</li>
						{/each}
					</ul>
				{:else if tile.visual === 'languages'}
					<ul class="visual chips">
						{#each AppLanguages as language (language)}
							<li>{language}</li>
						{/each}
					</ul>
				{/if}
			</article>
		{/each}
	</div>

	<!--  dialog with the large picture of one tile, stepping through all of them  -->
	{#if variants.tileClick === 'dialog'}
		<dialog
			class="tile-dialog"
			bind:this={dialog}
			aria-labelledby="tile-dialog-title"
			onclick={(event) => event.target === dialog && dialog?.close()}
			onkeydown={onDialogKey}
		>
			<div class="dialog-card">
				<header>
					<h3 id="tile-dialog-title">{shownTile.title}</h3>
					<button
						class="dialog-button"
						aria-label="Close"
						onclick={() => dialog?.close()}
					>
						<IconClose />
					</button>
				</header>
				<div class="placeholder wide">A large screenshot follows</div>
				<p>{shownTile.text}</p>
				<footer>
					<button
						class="dialog-button"
						aria-label="Previous feature"
						onclick={() => step(-1)}
					>
						<IconPrevious />
					</button>
					<span>{shown + 1} of {Tiles.length}</span>
					<button class="dialog-button" aria-label="Next feature" onclick={() => step(1)}>
						<IconNext />
					</button>
				</footer>
			</div>
		</dialog>
	{/if}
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

	.tile {
		display: flex;
		flex-direction: column;
		gap: 16px;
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

	.placeholder {
		display: grid;
		place-items: center;
		min-height: 160px;
		border: 1px dashed var(--fds-control-stroke-default);
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-tertiary);
		font-size: var(--fds-caption-font-size);
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding: 0;
		list-style: none;
	}

	.chips li {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 4px 12px;
		border: 1px solid var(--fds-control-stroke-default);
		border-radius: 999px;
		background: var(--fds-control-fill-default);
	}

	.swatch {
		width: 10px;
		height: 10px;
		border-radius: 50%;
	}

	/* === interaction variants === */

	.clickable {
		position: relative;
		cursor: pointer;
	}

	.clickable:hover {
		background: var(--fds-card-background-secondary);
	}

	.clickable:focus-visible {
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

	.clickable:hover .expand-hint,
	.clickable:focus-visible .expand-hint {
		opacity: 1;
	}

	.expand-hint :global(svg) {
		width: 16px;
		height: 16px;
	}

	.expanded {
		grid-column: 1 / -1;
	}

	.placeholder.wide {
		aspect-ratio: 16 / 10;
		max-height: 560px;
	}

	/* --- reveal --- */

	/* a light on the surface under the pointer, and on every border near it */
	.reveal .tile {
		position: relative;
	}

	.reveal .tile::before,
	.reveal .tile::after {
		content: '';
		position: absolute;
		border-radius: inherit;
		opacity: 0;
		pointer-events: none;
		transition: opacity 167ms;
	}

	.reveal .tile::before {
		inset: 0;
		background: radial-gradient(
			circle 200px at var(--x) var(--y),
			light-dark(rgb(0 0 0 / 0.035), rgb(255 255 255 / 0.06)),
			transparent
		);
	}

	.reveal .tile::after {
		inset: -1px;
		padding: 1px;
		background: radial-gradient(
			circle 160px at var(--x) var(--y),
			light-dark(rgb(0 0 0 / 0.4), rgb(255 255 255 / 0.5)),
			transparent
		);
		mask:
			linear-gradient(#000 0 0) content-box,
			linear-gradient(#000 0 0);
		mask-composite: exclude;
	}

	.reveal .tile:hover::before,
	.reveal.lit .tile::after {
		opacity: 1;
	}

	/* --- dialog --- */

	/* the content dialog of winui: smoke over the page, a solid card that scales in from 105 percent */
	.tile-dialog {
		width: min(960px, calc(100% - 32px));
		max-width: none;
		max-height: calc(100% - 32px);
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
		flex-direction: column;
		gap: 16px;
		padding: 24px;
	}

	.dialog-card header,
	.dialog-card footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.dialog-card h3 {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-subtitle-font-size);
		line-height: 28px;
	}

	.dialog-card footer span {
		color: var(--fds-text-secondary);
	}

	.dialog-button {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border: 1px solid var(--fds-control-stroke-default);
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-control-fill-default);
		color: var(--fds-text-primary);
		cursor: pointer;
	}

	.dialog-button:hover {
		background: var(--fds-control-fill-secondary);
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

		.span-4 {
			grid-column: span 2;
		}
	}

	@media (max-width: 600px) {
		.features {
			padding: 64px 16px 0;
		}

		.grid {
			grid-template-columns: 1fr;
		}

		.span-4 {
			grid-column: span 1;
		}
	}
</style>
