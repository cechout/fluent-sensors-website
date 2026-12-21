<script lang="ts">
	// the entry page of the developer documentation; it carries the drawings that are finished while the
	// chapters are still being written, and the chapter list underneath
	// the diagram style comes from the picker while it is being chosen, and a build renders the first one
	import ChapterBar from '#lib/components/ChapterBar.svelte';
	import NavPane from '#lib/components/NavPane.svelte';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import BoardDiagram from '#lib/diagrams/BoardDiagram.svelte';
	import StackDiagram from '#lib/diagrams/StackDiagram.svelte';
	import TimeDiagram from '#lib/diagrams/TimeDiagram.svelte';
	import { SensorFanOut } from '#lib/diagrams/data/fanout.ts';
	import { SensorSources } from '#lib/diagrams/data/sources.ts';
	import { BoardReach } from '#lib/diagrams/data/board.ts';
	import { PollingCadence, PollingTick } from '#lib/diagrams/data/polling.ts';
	import type { DiagramStyle } from '#lib/diagrams/style.ts';
	import { Chapters, ReadingSections } from '#lib/docs.ts';
	import { variants } from '#lib/variants.svelte.ts';

	let style = $derived(variants.docsDiagram as DiagramStyle);

	//  which chapter this page is; the bar and the pane both read from it
	const Slug = 'how-a-reading-is-made';

	//  which section the reader is in: the last heading that has passed the line an anchor lands on, so a
	//  click in the pane marks exactly the section it jumps to
	let reading = $state(ReadingSections[0].id);

	$effect(() => {
		const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
		let frame = 0;
		const read = () => {
			frame = 0;
			let passed = ReadingSections[0].id;
			for (const section of ReadingSections) {
				const heading = document.getElementById(section.id);
				if (heading && heading.getBoundingClientRect().top <= line + 1) passed = section.id;
			}
			reading = passed;
		};
		//  a scroll fires far more often than a frame is drawn, so the reading is taken once per frame
		const queue = () => {
			if (!frame) frame = requestAnimationFrame(read);
		};
		read();
		window.addEventListener('scroll', queue, { passive: true });
		window.addEventListener('resize', queue);
		return () => {
			if (frame) cancelAnimationFrame(frame);
			window.removeEventListener('scroll', queue);
			window.removeEventListener('resize', queue);
		};
	});

	//  the sections of this chapter as the pane lists them, each one jumping to its heading
	let sections = $derived(
		ReadingSections.map((section) => ({
			href: '#' + section.id,
			label: section.label,
			current: section.id === reading
		}))
	);
</script>

<svelte:head>
	<title>Documentation: Fluent Sensors</title>
	<meta
		name="description"
		content="How Fluent Sensors is built: the sensor sources, the polling loop, the surfaces that show the values, and how to contribute."
	/>
</svelte:head>

<ChapterBar current={Slug} />

<div class="page">
	<!--  the head of the documentation, over the whole grid: the pane as well as the text  -->
	<SectionHeader tag="Documentation" title="Under the surface." id="docs-title" heading="h1">
		How the app reads your hardware, what sits between the chip and the number on screen, and
		where to change it.
	</SectionHeader>

	<!--
		the sections of this chapter, beside the text while there is room for them; below that they go
		away rather than behind a button, since the bar above leads to every chapter and the headings
		of the open one are passed while reading it
	-->
	<NavPane
		label="In this chapter"
		title="In this chapter"
		items={sections}
		offset="var(--page-bar-height)"
		fold="away"
	/>

	<main class="docs">
		<div class="body">
			<h2 id="two-sources">The two sources</h2>
			<StackDiagram
				data={SensorSources}
				{style}
				caption={[
					'The calls run the other way, up from the loop.',
					'Drives and network are read twice, once by each reader.'
				]}
			/>

			<p>
				Two sources feed one loop. LibreHardwareMonitorLib reaches the CPU, the Super IO
				chip and the memory SPD through the PawnIO kernel driver, which it opens by name as
				<code>\\?\GLOBALROOT\Device\PawnIO</code>, and everything else through the vendor
				libraries and the device ioctls that Windows and the graphics driver already ship.
				WinSensorSource reads what Windows already knows, on its own thread, so a slow WMI
				call never holds a reading up. Drives and network are the two the sources overlap
				on: Windows replaces the drive temperature LibreHardwareMonitor reports, and adds
				free space and the Wi-Fi link rate that it has no sensor for.
			</p>
			<p>
				What leaves the loop is one list per tick, and five services take it straight off
				the event: <code>LhmHardwareTreeService</code>, <code>TaskbarWidgetViewModel</code>,
				<code>WidgetViewModel</code>, <code>WidgetBoardService</code> and
				<code>CsvLoggingService</code>. The first keeps a live object for every sensor,
				grouped by device, and the pages of the main window bind to those, which is why a
				row on the sensors page or a point on a graph updates without anyone telling it to.
				The three widget services keep less and more at once: a graph for each of the few
				sensors they show, one point per tick for the span the graph covers, and the taskbar
				holds two of them per sensor, one for the button and one for the flyout. Four of the
				five hand the list to the UI thread before they touch anything; only the CSV log
				stays on the polling thread, since a row is file I/O and touches nothing bindable.
			</p>

			<StackDiagram
				data={SensorFanOut}
				{style}
				caption={[
					'The bar of a box is the listener, what is under it is what stays.',
					'The sensors in them are an example; you pick them in the app.'
				]}
			/>

			<h2 id="admin-rights">Why it asks for administrator rights</h2>
			<p>
				Only part of the hardware needs a driver. Windows has no API for CPU registers at
				all, so reading them means running in kernel mode, and that is what PawnIO is for;
				the mainboard chips and the SPD of a memory module are the same case. Everything
				else already has an API in user mode, with a driver from Microsoft or from the
				vendor underneath it.
			</p>

			<BoardDiagram
				data={BoardReach}
				{style}
				caption={[
					'Everything off the rail already has an API, with a driver from Microsoft or the vendor underneath it.',
					'Without PawnIO the three on the rail report nothing, the rest keeps reading.'
				]}
			/>

			<h2 id="polling-loop">Why the polling loop is hand written</h2>
			<p>
				A read never takes the same time twice. SMBus, the device ioctls and WMI all vary
				with the hardware and with what else the machine is doing, and in the example below
				the same three reads take 70, 40 and 85 milliseconds. Every graph shifts exactly one
				point per broadcast, so that variation must not reach the cadence: uneven spacing
				shows up as uneven scroll speed. The configured rate has to be the target and the
				floor at once, and the two simpler waits miss it in opposite directions.
			</p>

			<TimeDiagram
				data={PollingCadence}
				{style}
				caption={[
					'The same three reads in every row: 70, 40 and 85 ms.',
					'Only the last rule keeps the interval whatever the read does.'
				]}
			/>

			<p>
				What runs now counts the deadline from the previous broadcast, never from an
				absolute grid, so an overrun shifts the phase instead of being paid back by a tick
				that comes too early. Inside one interval the order is always the same, wait, read,
				hold, broadcast: the payload waits for the deadline rather than going out when the
				read happens to finish, which is what keeps the read duration out of the cadence.
				The only thing left to place is the read itself, and it is placed as late as it can
				be, so the number is as young as possible when it goes out: it is planned to end
				just before the deadline, against the slowest of the last eight reads plus five
				milliseconds of margin.
			</p>

			<TimeDiagram
				data={PollingTick}
				{style}
				caption={[
					'Both broadcast on the deadline.',
					'Reading last keeps the number from being an interval behind.'
				]}
			/>

			<h2 id="what-this-will-hold">What this will hold</h2>
			<ul class="chapters">
				{#each Chapters as chapter (chapter.slug)}
					<li class:open={chapter.slug === Slug}>
						{#if chapter.path}
							<a href={chapter.path}>{chapter.title}</a>
						{:else}
							<strong>{chapter.title}</strong>
						{/if}
						<span>{chapter.lead}</span>
					</li>
				{/each}
			</ul>
		</div>
	</main>
</div>

<style>
	/*  the sections on the left, the text at the width an answer in the questions section reads at;
	    the same grid the changelog uses, so a drawing built to 760 fits both pages  */
	.page {
		display: grid;
		grid-template-columns: 168px minmax(0, 760px);
		justify-content: center;
		/*  no gap between the rows: the head carries its own space to the content under it  */
		gap: 0 56px;
		max-width: 1120px;
		margin: 0 auto;
		padding: 48px 24px 72px;
	}

	/*  the head belongs to the documentation, not to the text column, so it is centered over both and
	    the pane starts where the chapter itself starts  */
	.page > :global(header) {
		grid-column: 1 / -1;
	}

	.docs {
		min-width: 0;
	}

	/*  an anchor has to clear both sticky bars, not only the navbar; the site sets this on :root, which
	    outranks a plain html selector, so this one matches :root as well  */
	:global(:root) {
		scroll-padding-top: calc(var(--navbar-height) + var(--page-bar-height) + 12px);
	}

	.body {
		font-size: var(--text-read);
		line-height: var(--text-read-line);
	}

	/*  every drawing is built to this column; one that is still wider is fitted into it  */
	.body > :global(figure.diagram) {
		max-width: 760px;
	}

	p {
		margin: 0 0 20px;
	}

	/*  a path or an api name set the way the changelog sets one, so it reads as a single token  */
	code {
		padding: 1px 5px;
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-subtle-fill-secondary);
		font-family: 'Cascadia Mono', Consolas, monospace;
		font-size: 0.9em;
	}

	h2 {
		margin: 44px 0 12px;
		font-family: var(--fds-font-family-display);
		font-size: var(--title-read);
		font-weight: 600;
		line-height: var(--title-read-line);
	}

	/*  the first heading opens the row, level with the head of the pane beside it  */
	.body > h2:first-child {
		margin-top: 0;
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

	/*  the chapter this page is; it is in the list for the shape of the whole, not as a way out  */
	.chapters li.open a {
		color: var(--fds-text-primary);
		font-weight: 600;
		pointer-events: none;
	}

	.chapters a {
		color: var(--fds-accent-text-primary);
		font-weight: 600;
		text-decoration: none;
	}

	.chapters a:hover {
		text-decoration: underline;
	}

	.chapters span {
		color: var(--fds-text-secondary);
		font-size: 14px;
		line-height: var(--text-card-line);
	}

	/*  under the width that leaves room for a pane beside the text, the text takes the whole width  */
	@media (max-width: 1007px) {
		.page {
			/*  the text keeps its reading width; only the pane leaves the row  */
			grid-template-columns: minmax(0, 760px);
		}
	}

	@media (max-width: 600px) {
		.page {
			padding: 32px 16px 64px;
		}
	}
</style>
