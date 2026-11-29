<script lang="ts">
	// a wash in the color of the section inside one card of it: the sponsor card, the taskbar tile, the
	// store card; where it comes from is a design variant
	// files.community does this with a flat 9 percent of its accent stretched over 60 percent of the
	// card, which is the weight to keep: it should read as a tint, not as a light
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
			color-mix(in srgb, var(--hue) 10%, transparent),
			color-mix(in srgb, var(--hue) 14%, transparent)
		);

		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
		pointer-events: none;
	}

	/* straight off the corner, the way the files sponsor card does it */
	.corner {
		background: linear-gradient(135deg, var(--wash), transparent 65%);
	}

	/* wider than the card on both sides, so the falloff is long and nothing reads as a circle */
	.top {
		background: radial-gradient(140% 100% at 50% 0%, var(--wash), transparent 72%);
	}

	.bottom {
		background: radial-gradient(140% 100% at 50% 100%, var(--wash), transparent 72%);
	}
</style>
