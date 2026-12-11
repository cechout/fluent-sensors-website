<script lang="ts">
	// the feature grid below the hero: tiles of different widths, each with a visual of its own
	import type { Component } from 'svelte';
	import IconColors from '~icons/fluent/color-24-regular';
	import IconCsv from '~icons/fluent/document-table-24-regular';
	import IconGraphs from '~icons/fluent/pulse-square-24-regular';
	import IconSensors from '~icons/fluent/developer-board-24-regular';
	import IconTaskbar from '~icons/fluent/panel-left-text-24-regular';
	import IconThreshold from '~icons/fluent/temperature-24-regular';
	import IconTranslate from '~icons/fluent/translate-24-regular';
	import IconWidgetBoard from '~icons/fluent/apps-24-regular';
	import IconWidgets from '~icons/fluent/window-ad-24-regular';
	import SectionHeader from '#lib/components/SectionHeader.svelte';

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

	// native names, as the language picker of the app shows them
	const Languages = ['English', 'Deutsch', 'Čeština', 'Français', 'Español', 'Polski', 'Türkçe'];
</script>

<section class="features" id="features" aria-labelledby="features-title">
	<SectionHeader tag="Features" title="Know what your PC is doing." id="features-title">
		Read any sensor, keep the ones that matter in view, and let colors and limits tell you when
		something runs hot.
	</SectionHeader>

	<div class="grid">
		{#each Tiles as tile (tile.title)}
			{@const Icon = tile.icon}
			<article class="tile span-{tile.span}">
				<div class="text">
					<span class="tile-icon"><Icon /></span>
					<h3>{tile.title}</h3>
					<p>
						{tile.text}{#if tile.visual === 'languages'}:{/if}
					</p>
				</div>

				{#if tile.visual === 'placeholder'}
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
						{#each Languages as language (language)}
							<li>{language}</li>
						{/each}
					</ul>
				{/if}
			</article>
		{/each}
	</div>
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
