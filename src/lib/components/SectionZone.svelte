<script lang="ts">
	// the full-width strip behind one section of the one-pager; every second one carries the layer color
	// of windows, and a winui divider sits at every change
	import type { Snippet } from 'svelte';

	interface Props {
		alternate?: boolean; // every second strip takes the layer
		children: Snippet;
	}

	let { alternate = false, children }: Props = $props();
</script>

<div class="zone" class:alternate>
	{@render children()}
</div>

<style>
	/* the room below the content belongs to the strip, so its layer runs on to the next one and the last
	   one meets the footer with no gap */
	.zone {
		position: relative;
		isolation: isolate;
		padding-bottom: 96px;
	}

	/* the last strip meets the footer, which draws its own line */
	.zone:not(:last-child) {
		border-bottom: 1px solid var(--fds-divider-stroke-default);
	}

	/* the layer color of windows, but softer than the official token: layer fill is 50 percent white
	   over the page color in the light theme, which separates the strips more than this page wants */
	.alternate {
		background: light-dark(
			color-mix(in srgb, #fff 30%, var(--fds-solid-background-base)),
			color-mix(in srgb, #3a3a3a 20%, var(--fds-solid-background-base))
		);
	}

	@media (max-width: 600px) {
		.zone {
			padding-bottom: 64px;
		}
	}
</style>
