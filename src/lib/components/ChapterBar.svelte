<script lang="ts">
	// the chapters of the documentation, in a bar that stays under the main navigation while the page
	// scrolls; the open chapter carries the accent under it, the way a pivot marks its tab
	//
	// below the width that leaves room for a pane beside the text the bar runs out of room for seven
	// names and scrolls sideways, with the open one brought into view; it never scrolls away upward,
	// so a chapter is always one click off, however narrow the window is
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

<div class="bar">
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
</div>

<style>
	/* the same acrylic as the navbar, one step down the page and one step lower in the stack */
	.bar {
		position: sticky;
		top: var(--navbar-height);
		z-index: 90;
		background: color-mix(in srgb, var(--fds-solid-background-base) 72%, transparent);
		box-shadow: 0 1px 0 var(--fds-divider-stroke-default);
		backdrop-filter: blur(30px) saturate(1.25);
	}

	ol {
		display: flex;
		box-sizing: border-box;
		align-items: stretch;
		gap: 2px;
		/*  the width of the page grid itself, 168 + 56 + 760 plus its padding, so the first chapter
		    starts exactly where the pane below it starts  */
		max-width: 1032px;
		height: var(--docs-bar-height);
		margin: 0 auto;
		padding: 0 24px;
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
