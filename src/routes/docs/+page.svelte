<script lang="ts">
	// the entry page of the developer documentation; it opens with the big picture of the app and the
	// chapters it will hold
	// the diagram style comes from the picker while it is being chosen, and a build renders the first one
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import FlowDiagram from '#lib/diagrams/FlowDiagram.svelte';
	import { Architecture } from '#lib/diagrams/data/architecture.ts';
	import type { DiagramStyle } from '#lib/diagrams/flow.ts';
	import { variants } from '#lib/variants.svelte.ts';

	let style = $derived(variants.docsDiagram as DiagramStyle);

	//  the chapters of the documentation, in reading order
	const Chapters = [
		['Start here', 'What the app is, how to build it, a tour of the repository'],
		['Architecture', 'The layers, the services, the threads and where state lives'],
		['How a reading is made', 'The sources, the path of one value, the polling loop'],
		['The surfaces', 'Sensors and graphs, the widgets, the taskbar, the CSV log'],
		['Shipping', 'The three channels, the build, a commit on its way to an update'],
		['Contributing', 'Style, languages, accessibility, and recipes for the usual changes'],
		['Reference', 'Glossary, what each vendor reports, where the app keeps its files']
	];
</script>

<svelte:head>
	<title>Documentation: Fluent Sensors</title>
	<meta
		name="description"
		content="How Fluent Sensors is built: the sensor sources, the polling loop, the surfaces that show the values, and how to contribute."
	/>
</svelte:head>

<main class="docs">
	<SectionHeader tag="Documentation" title="Under the surface." id="docs-title" heading="h1">
		How the app reads your hardware, what sits between the chip and the number on screen, and
		where to change it.
	</SectionHeader>

	<div class="wide">
		<FlowDiagram
			data={Architecture}
			{style}
			caption="The path of a reading, left to right. Every box gets its own page as the documentation fills in."
		/>
	</div>

	<div class="column">
		<p>
			Two sources feed one loop. LibreHardwareMonitor reads the chips through the PawnIO
			kernel driver, which is why the app asks for administrator rights; everything Windows
			already knows about, from drive temperatures to the Wi-Fi link rate, is read beside it
			on its own thread and merged into the tick, so a slow WMI call never holds a reading up.
		</p>
		<p>
			What leaves the loop is one list per tick. The hardware tree keeps it on the UI thread,
			and every surface takes what it needs from there: a row on the sensors page, a point on
			a graph, a line in the CSV file.
		</p>

		<h2>What this will hold</h2>
		<ul class="chapters">
			{#each Chapters as [title, lead] (title)}
				<li>
					<strong>{title}</strong>
					<span>{lead}</span>
				</li>
			{/each}
		</ul>
	</div>
</main>

<style>
	.docs {
		padding: 48px 24px 72px;
	}

	/*  the text column follows the changelog, the drawings are given the full width of the page  */
	.column {
		max-width: 760px;
		margin: 0 auto;
		font-size: var(--text-read);
		line-height: var(--text-read-line);
	}

	.wide {
		max-width: 1152px;
		margin: 0 auto;
	}

	p {
		margin: 0 0 20px;
	}

	h2 {
		margin: 40px 0 12px;
		font-family: var(--fds-font-family-display);
		font-size: var(--title-read);
		font-weight: 600;
		line-height: var(--title-read-line);
	}

	.chapters {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chapters li {
		display: grid;
		gap: 2px;
		padding: 12px 0;
		border-top: 1px solid var(--fds-divider-stroke-default);
	}

	.chapters span {
		color: var(--fds-text-secondary);
		font-size: 14px;
		line-height: var(--text-card-line);
	}
</style>
