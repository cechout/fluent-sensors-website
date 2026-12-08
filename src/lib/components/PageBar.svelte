<script lang="ts">
	// the second row of chrome of a page that sits in a set: sticky under the navbar, in the same
	// acrylic, and as wide as the grid under it, so what it carries starts where the grid starts
	import type { Snippet } from 'svelte';

	interface Props {
		when?: 'always' | 'folded'; // folded: the row is there only while the pane of the page is
		children: Snippet;
	}

	let { when = 'always', children }: Props = $props();
</script>

<div class="bar" class:folded={when === 'folded'}>
	<div class="row">{@render children()}</div>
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

	.row {
		display: flex;
		box-sizing: border-box;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		/*  the width of the page grid itself, 168 pane and 56 gap and 760 text, plus its padding  */
		max-width: 1032px;
		height: var(--page-bar-height);
		margin: 0 auto;
		padding: 0 24px;
	}

	/*  with the pane folded away the grid is the text alone, and the row narrows with it  */
	@media (max-width: 1007px) {
		.row {
			max-width: 808px;
		}
	}

	/*  above the threshold the pane stands in the page, so a row that only opens it has nothing to do  */
	@media (min-width: 1008px) {
		.folded {
			display: none;
		}
	}

	@media (max-width: 600px) {
		.row {
			max-width: 792px;
			padding: 0 16px;
		}
	}
</style>
