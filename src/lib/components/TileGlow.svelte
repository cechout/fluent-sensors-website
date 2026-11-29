<script lang="ts">
	// a wash in the color of the section inside one card of it: the sponsor card, the taskbar tile, the
	// store card; where it sits in the card is a design variant
	// the card around it needs position: relative and isolation: isolate, so the wash lies over its
	// background and under its content

	interface Props {
		hue: string;
		at: string; // none, corner, top or bottom
	}

	let { hue, at }: Props = $props();
</script>

{#if at !== 'none'}
	<div class="glow {at}" style:--hue={hue} aria-hidden="true"></div>
{/if}

<style>
	.glow {
		--wash: light-dark(
			color-mix(in srgb, var(--hue) 20%, transparent),
			color-mix(in srgb, var(--hue) 26%, transparent)
		);

		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
		pointer-events: none;
	}

	.corner {
		background: radial-gradient(90% 95% at 0% 0%, var(--wash), transparent 72%);
	}

	.top {
		background: radial-gradient(75% 85% at 50% 0%, var(--wash), transparent 72%);
	}

	.bottom {
		background: radial-gradient(80% 90% at 50% 100%, var(--wash), transparent 72%);
	}
</style>
