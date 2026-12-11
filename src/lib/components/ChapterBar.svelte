<script lang="ts">
	// the chapters of the documentation, in the bar that stays under the main navigation while the page
	// scrolls; the open chapter carries the accent under it, the way a pivot marks its tab
	//
	// below the width that leaves room for a pane beside the text the bar runs out of room for seven
	// names and scrolls sideways, with the open one brought into view; it never scrolls away upward,
	// so a chapter is always one click off, however narrow the window is
	import PageBar from '#lib/components/PageBar.svelte';
	import { Chapters } from '#lib/docs.ts';

	interface Props {
		current: string; // the slug of the open chapter
	}

	let { current }: Props = $props();

	let track: HTMLOListElement | undefined = $state();

	$effect(() => {
		track
			?.querySelector('[aria-current]')
			?.scrollIntoView({ block: 'nearest', inline: 'center' });
	});
</script>

<PageBar>
	<nav aria-label="Documentation chapters">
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
</PageBar>

<style>
	nav {
		display: flex;
		flex: 1;
		min-width: 0;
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
