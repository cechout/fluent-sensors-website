<script lang="ts">
	// one chapter of the developer documentation: its text, the drawings that stand between it and the
	// navigation of the chapter beside it
	// everything it says comes from the markdown of that chapter in src/docs; a route under /docs loads
	// one and hands it here, so a new chapter is a file and a line in the chapter list, not a page
	// the diagram style comes from the picker while it is being chosen, and a build renders the first one
	import ChapterBar from '#lib/components/ChapterBar.svelte';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import Meta from '#lib/components/Meta.svelte';
	import NavPane from '#lib/components/NavPane.svelte';
	import Pager from '#lib/components/Pager.svelte';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import BoardDiagram from '#lib/diagrams/BoardDiagram.svelte';
	import StackDiagram from '#lib/diagrams/StackDiagram.svelte';
	import TimeDiagram from '#lib/diagrams/TimeDiagram.svelte';
	import { SensorFanOut } from '#lib/diagrams/data/fanout.ts';
	import { SensorSources } from '#lib/diagrams/data/sources.ts';
	import { BoardReach } from '#lib/diagrams/data/board.ts';
	import { PollingCadence, PollingTick } from '#lib/diagrams/data/polling.ts';
	import { TwoProcesses } from '#lib/diagrams/data/processes.ts';
	import { AppAndLibrary } from '#lib/diagrams/data/library.ts';
	import { InsideTheTaskbar } from '#lib/diagrams/data/taskbar.ts';
	import { FiveSurfaces } from '#lib/diagrams/data/surfaces.ts';
	import { ThreePackages } from '#lib/diagrams/data/packages.ts';
	import { OneSetting } from '#lib/diagrams/data/setting.ts';
	import type { DiagramStyle } from '#lib/diagrams/style.ts';
	import type { ChapterText } from '#lib/chapter.ts';
	import { Chapters } from '#lib/docs.ts';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		slug: string; // which chapter this is; the bar and the chapter list both mark it
		chapter: ChapterText; // what src/docs/<slug>.md says, already read
	}

	let { slug, chapter }: Props = $props();

	let style = $derived(variants.docsDiagram as DiagramStyle);

	//  the entry of this chapter in the list of all of them, for the title of the page
	let entry = $derived(Chapters.find((candidate) => candidate.slug === slug));

	// the way on, in the order the chapters are meant to be read; only the written ones are steps, so
	// the pager never offers a chapter that has no page yet
	let written = $derived(Chapters.filter((candidate) => candidate.path));
	let at = $derived(written.findIndex((candidate) => candidate.slug === slug));
	let before = $derived(at > 0 ? written[at - 1] : undefined);
	let after = $derived(at >= 0 && at < written.length - 1 ? written[at + 1] : undefined);

	//  which section the reader is in: the last heading that has passed the line an anchor lands on, so a
	//  click in the pane marks exactly the section it jumps to
	//  it is empty until the page is on screen and the first reading is taken, and the first section of
	//  the chapter stands in for it until then, which is where a reader who has not scrolled is
	let reading = $state('');

	$effect(() => {
		const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
		let frame = 0;
		const read = () => {
			frame = 0;
			let passed = chapter.sections[0].id;
			for (const section of chapter.sections) {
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

	//  a drawing the markdown asks for and this page does not have; it runs while the page is built, so
	//  a name with a typo in it fails the build instead of leaving a gap in the chapter
	function unknown(name: string): never {
		throw new Error(
			`the chapter asks for a drawing called "${name}", which this page does not draw`
		);
	}

	//  beside the text the pane is the sections of this chapter, since the bar over it carries the
	//  chapters; over the text the bar is folded to two arrows, so the pane becomes the whole
	//  documentation and the sections sit inside the chapter being read
	let folded = $state(false);

	$effect(() => {
		const beside = window.matchMedia('(min-width: 1008px)');
		const sync = () => (folded = !beside.matches);
		beside.addEventListener('change', sync);
		sync();
		return () => beside.removeEventListener('change', sync);
	});

	let paneOpen = $state(false);

	let whole = $derived(
		Chapters.filter((listed) => listed.path).flatMap((listed) =>
			listed.slug === slug
				? [
						{ href: listed.path ?? '', label: listed.title, current: true },
						...sections.map((section) => ({
							...section,
							current: false,
							depth: section.depth + 1
						}))
					]
				: [{ href: listed.path ?? '', label: listed.title }]
		)
	);

	//  the sections of this chapter as the pane lists them, each one jumping to its heading
	let sections = $derived(
		chapter.sections.map((section) => ({
			href: '#' + section.id,
			label: section.label,
			depth: section.depth,
			current: section.id === (reading || chapter.sections[0].id)
		}))
	);
</script>

<Meta title="{entry?.title ?? 'Documentation'}: Fluent Sensors" description={chapter.intro} />

<ChapterBar current={slug} bind:open={paneOpen} />

<div class="page">
	<!--  the head of the chapter, over the whole grid: the pane as well as the text  -->
	<SectionHeader tag="Documentation" title={chapter.headline} id="docs-title" heading="h1">
		{chapter.intro}
	</SectionHeader>

	<!--
		the sections of this chapter, beside the text while there is room for them; below that they go
		away rather than behind a button, since the bar above leads to every chapter and the headings
		of the open one are passed while reading it
	-->
	<NavPane
		label={folded ? 'Documentation' : 'In this chapter'}
		title={folded ? 'Documentation' : 'In this chapter'}
		items={folded ? whole : sections}
		offset="var(--page-bar-height)"
		fold="over"
		bind:open={paneOpen}
	/>

	<main class="docs">
		<div class="body">
			<!--
				the chapter in the order its markdown sets: the text, the drawings that belong between it,
				and the list of chapters at the foot
			-->
			{#each chapter.blocks as block, index (index)}
				{#if block.kind === 'text'}
					<div class="text" class:opening={index === 0}>
						{@html block.html}
					</div>
				{:else if block.kind === 'code'}
					<CodeBlock text={block.text} language={block.language} />
				{:else if block.kind === 'diagram'}
					{#if block.name === 'sources'}
						<StackDiagram
							data={SensorSources}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'fanout'}
						<StackDiagram
							data={SensorFanOut}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'surfaces'}
						<StackDiagram
							data={FiveSurfaces}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'taskbar'}
						<StackDiagram
							data={InsideTheTaskbar}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'processes'}
						<StackDiagram
							data={TwoProcesses}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'library'}
						<StackDiagram
							data={AppAndLibrary}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'packages'}
						<StackDiagram
							data={ThreePackages}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'setting'}
						<StackDiagram
							data={OneSetting}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'board'}
						<BoardDiagram
							data={BoardReach}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'polling-cadence'}
						<TimeDiagram
							data={PollingCadence}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else if block.name === 'polling-tick'}
						<TimeDiagram
							data={PollingTick}
							{style}
							caption={block.caption}
							description={block.description}
						/>
					{:else}
						{unknown(block.name)}
					{/if}
				{/if}
			{/each}

			<Pager
				label="Other chapters"
				before={before
					? { href: before.path ?? '', caption: 'Chapter before', label: before.title }
					: null}
				after={after
					? { href: after.path ?? '', caption: 'Chapter after', label: after.title }
					: null}
			/>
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

	/*  the chapter is markdown turned into html before the page was built, so every rule for it reaches
	    in with :global  */

	.text :global(p) {
		margin: 0 0 20px;
	}

	/*  a path or an api name set the way the changelog sets one, so it reads as a single token  */
	.text :global(code) {
		padding: 1px 5px;
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-subtle-fill-secondary);
		font-family: 'Cascadia Mono', Consolas, monospace;
		font-size: 0.9em;
	}

	.text :global(h2) {
		margin: 44px 0 12px;
		font-family: var(--fds-font-family-display);
		font-size: var(--title-read);
		font-weight: 600;
		line-height: var(--title-read-line);
	}

	.text :global(h3) {
		margin: 32px 0 8px;
		font-family: var(--fds-font-family-display);
		font-size: var(--title-card);
		font-weight: 600;
		line-height: var(--title-card-line);
	}

	/*  the first heading opens the row, level with the head of the pane beside it  */
	.text.opening :global(h2:first-child) {
		margin-top: 0;
	}

	/*  points written as a list in the chapter; the marker sits in the margin, so the text of a point
	    lines up with the paragraph above it  */
	.text :global(ul),
	.text :global(ol) {
		margin: 0 0 20px;
		padding-left: 22px;
	}

	.text :global(li) {
		margin-bottom: 6px;
	}

	/*  a table: lines between the rows over the whole column and nothing around it, so it reads as part of
	    the text; a cell keeps the same distance to the line above it as to the one below  */
	.text :global(.table) {
		margin: 0 0 20px;
		overflow-x: auto;
	}

	.text :global(table) {
		width: 100%;
		border-collapse: collapse;
		font-size: 14px;
		line-height: var(--text-card-line);
	}

	.text :global(th),
	.text :global(td) {
		padding: 9px 16px 9px 0;
		border-bottom: 1px solid var(--fds-divider-stroke-default);
		text-align: left;
		vertical-align: top;
	}

	.text :global(thead th) {
		font-weight: 600;
	}

	/*  the name of a row is what the reader looks up and the cells are what they read, so the name steps
	    back to the second text level  */
	.text :global(tbody th) {
		color: var(--fds-text-secondary);
		font-weight: 400;
	}

	/*  a link in the chapter, the inline hyperlink button the blog and the changelog use  */
	.text :global(a) {
		margin: 0 -4px;
		padding: 2px 4px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-accent-text-primary);
		text-decoration: none;
	}

	/*  a name inside a link is the link: the plate it would carry on its own fights the one the link
	    draws under the pointer, and the two of them stacked read as a button in a button  */
	.text :global(a code) {
		padding: 0;
		background: none;
		color: inherit;
	}

	.text :global(a:hover) {
		background: var(--fds-subtle-fill-secondary);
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

		/*  the cells wrap and stand closer, so four columns still fit a phone  */
		.text :global(th),
		.text :global(td) {
			padding-right: 8px;
		}
	}
</style>
