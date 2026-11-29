<script lang="ts">
	// a wash in the color of the section inside one card of it: the sponsor card, the taskbar tile, the
	// store card; where it comes from and how far it carries are design variants
	// files.community does this with a flat 9 percent of its accent stretched over 60 percent of the
	// card, which is the weight to keep: it should read as a tint, not as a light
	// the card around it needs position: relative and isolation: isolate, so the wash lies over its
	// background and under its content

	interface Props {
		hue: string;
		at: string; // none, corner, top or bottom
		fade: string; // tail, even or out
	}

	let { hue, at, fade }: Props = $props();
</script>

{#if at !== 'none'}
	<div class="glow {at} fade-{fade}" style:--hue={hue} aria-hidden="true"></div>
{/if}

<style>
	.glow {
		--wash: light-dark(
			color-mix(in srgb, var(--hue) 10%, transparent),
			color-mix(in srgb, var(--hue) 14%, transparent)
		);

		/* what is left of the wash at the far end of the card */
		--rest: color-mix(in srgb, var(--wash) 28%, transparent);

		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
		pointer-events: none;
	}

	/* === how far it carries === */

	/* the color stops of the ramp; every position below reads them, so the falloff is the same whether
	   the wash comes off the corner or off an edge */

	/* holds a few percent of the wash to the far end instead of running out */
	.fade-tail {
		--stops: var(--wash), var(--rest) 72%, var(--rest);
	}

	/* one straight ramp over the whole card, never fully gone */
	.fade-even {
		--stops: var(--wash), var(--rest);
	}

	/* gone before the far end, the way files does it */
	.fade-out {
		--stops: var(--wash), transparent 65%;
	}

	/* === where it comes from === */

	/* straight off the corner, the way the files sponsor card does it */
	.corner {
		background: linear-gradient(135deg, var(--stops));
	}

	/* wider than the card on both sides, so the falloff is long and nothing reads as a circle */
	.top {
		background: radial-gradient(150% 115% at 50% 0%, var(--stops));
	}

	.bottom {
		background: radial-gradient(150% 115% at 50% 100%, var(--stops));
	}
</style>
