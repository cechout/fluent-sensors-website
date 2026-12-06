<script lang="ts">
	// the entry page of the developer documentation; it carries the drawings that are finished while the
	// chapters are still being written, and the chapter list underneath
	// the diagram style comes from the picker while it is being chosen, and a build renders the first one
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import BracketDiagram from '#lib/diagrams/BracketDiagram.svelte';
	import FlowDiagram from '#lib/diagrams/FlowDiagram.svelte';
	import TimeDiagram from '#lib/diagrams/TimeDiagram.svelte';
	import { Architecture } from '#lib/diagrams/data/architecture.ts';
	import { PawnIoReach } from '#lib/diagrams/data/pawnio.ts';
	import { PollingCadence, PollingTick } from '#lib/diagrams/data/polling.ts';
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

	<div class="body">
		<FlowDiagram
			data={Architecture}
			{style}
			caption="The path of a reading, left to right. Every box gets its own page as the documentation fills in."
		/>

		<p>
			Two sources feed one loop. LibreHardwareMonitor reads the chips through the PawnIO
			kernel driver, which is why the app asks for administrator rights; everything Windows
			already knows about, from drive temperatures to the Wi-Fi link rate, is read beside it
			on its own thread and merged into the tick, so a slow WMI call never holds a reading up.
		</p>
		<p>
			What leaves the loop is one list per tick. The hardware tree keeps it on the UI thread,
			and the window views take what they need from there: a row on the sensors page, a point
			on a graph. The widgets and the CSV logger never see the tree; they read the payload of
			the tick itself.
		</p>

		<h2>Why it asks for administrator rights</h2>
		<p>
			Only part of the hardware needs a driver. Windows has no API for CPU registers at all,
			so reading them means running in kernel mode, and that is what PawnIO is for; the
			mainboard chips and the SPD of a memory module are the same case. Everything else
			already has an API in user mode, with a driver from Microsoft or from the vendor
			underneath it.
		</p>

		<BracketDiagram
			data={PawnIoReach}
			{style}
			caption="Without PawnIO the second group still reads. The first one reports nothing at all."
		/>

		<h2>Why the polling loop is hand written</h2>
		<p>
			Every graph shifts exactly one point per broadcast, so uneven spacing shows up as uneven
			scroll speed. The configured rate has to be the target and the floor at once, and the
			two simpler waits miss it in opposite directions.
		</p>

		<TimeDiagram
			data={PollingCadence}
			{style}
			caption="The same four ticks under three rules. Only the last one keeps the spacing the graphs need."
		/>

		<p>
			What runs now counts the deadline from the previous broadcast, never from an absolute
			grid, so an overrun shifts the phase instead of being paid back by a tick that comes too
			early. The read is planned to end just before that deadline, measured against the
			slowest of the recent reads plus a small margin, which keeps the values young when they
			go out.
		</p>

		<TimeDiagram
			data={PollingTick}
			{style}
			caption="The loop waits first and reads last, so a value is at most one read old when it is broadcast."
		/>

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

	/*  the drawings are given the full width of the page, the text keeps the column of the changelog  */
	.body {
		max-width: 1152px;
		margin: 0 auto;
		font-size: var(--text-read);
		line-height: var(--text-read-line);
	}

	.body > p,
	.body > h2,
	.body > ul {
		max-width: 760px;
	}

	p {
		margin: 0 0 20px;
	}

	h2 {
		margin: 44px 0 12px;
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
