<script lang="ts">
	// the chapters of the documentation, in the bar that stays under the main navigation while the page
	// scrolls; the open chapter carries the accent under it, the way a pivot marks its tab
	//
	// once the pane beside the text folds away, at the threshold winui ships for an expanded pane, the
	// whole row folds with it and becomes the same two parts the changelog uses: the pane behind a
	// button, and the chapter either side of this one
	// it scrolled sideways before, which hid the chapters past the right edge with nothing to say they
	// were there, and it left no way at all to the sections of the chapter being read
	import FoldedNav from '#lib/components/FoldedNav.svelte';
	import PageBar from '#lib/components/PageBar.svelte';
	import { Chapters } from '#lib/docs.ts';

	interface Props {
		current: string; // the slug of the open chapter
		open?: boolean; // the pane of sections, which the button of the folded row opens
	}

	let { current, open = $bindable(false) }: Props = $props();

	let track: HTMLOListElement | undefined = $state();

	$effect(() => {
		track
			?.querySelector('[aria-current]')
			?.scrollIntoView({ block: 'nearest', inline: 'center' });
	});

	// the way on, in the order the chapters are meant to be read; a chapter without a page is not a step
	let written = $derived(Chapters.filter((chapter) => chapter.path));
	let at = $derived(written.findIndex((chapter) => chapter.slug === current));
	let before = $derived(at > 0 ? written[at - 1] : null);
	let after = $derived(at >= 0 && at < written.length - 1 ? written[at + 1] : null);
	let title = $derived(Chapters.find((chapter) => chapter.slug === current)?.title ?? '');
</script>

<PageBar>
	<nav class="wide" aria-label="Documentation chapters">
		<ol bind:this={track}>
			{#each Chapters as chapter (chapter.slug)}
				<li>
					{#if chapter.path}
						<a
							href={chapter.path}
							aria-current={chapter.slug === current ? 'page' : undefined}
						>
							{chapter.title}
						</a>
					{:else}
						<!--  named so the reader sees the whole plan, not linked while it has no page  -->
						<span class="later">{chapter.title}</span>
					{/if}
				</li>
			{/each}
		</ol>
	</nav>

	<div class="folded">
		<FoldedNav
			menu="Documentation"
			expanded={open}
			onmenu={() => (open = !open)}
			current={title}
			before={before
				? { href: before.path ?? '', label: `Chapter before, ${before.title}` }
				: null}
			after={after
				? { href: after.path ?? '', label: `Chapter after, ${after.title}` }
				: null}
		/>
	</div>
</PageBar>

<style>
	nav.wide {
		display: flex;
		flex: 1;
		min-width: 0;
	}

	/*  the two parts of the folded row sit at the two ends of it, the way they do on a release  */
	.folded {
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-width: 0;
	}

	/*  one threshold, the one the pane uses: above it the pane stands beside the text and the bar
	    carries every chapter, under it both fold at once  */
	@media (min-width: 1008px) {
		.folded {
			display: none;
		}
	}

	@media (max-width: 1007px) {
		nav.wide {
			display: none;
		}
	}

	ol {
		display: flex;
		align-items: stretch;
		gap: 2px;
		height: var(--page-bar-height);
		margin: 0;
		padding: 0;
		overflow-x: auto;
		list-style: none;
		scrollbar-width: none;
	}

	ol::-webkit-scrollbar {
		display: none;
	}

	li {
		display: flex;
		flex: 0 0 auto;
	}

	a,
	.later {
		display: flex;
		position: relative;
		align-items: center;
		padding: 0 12px;
		color: var(--fds-text-secondary);
		font-size: 14px;
		text-decoration: none;
		white-space: nowrap;
	}

	a:hover {
		color: var(--fds-text-primary);
	}

	a[aria-current='page'] {
		color: var(--fds-text-primary);
		font-weight: 600;
	}

	/* the selection bar of a pivot: under the name, as wide as the name, in the accent */
	a[aria-current='page']::after {
		position: absolute;
		right: 12px;
		bottom: 0;
		left: 12px;
		height: 3px;
		border-radius: 2px 2px 0 0;
		background: var(--fds-accent-default);
		content: '';
	}

	.later {
		color: var(--fds-text-disabled);
	}
</style>
