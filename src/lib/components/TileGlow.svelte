<script lang="ts">
	// a wash in the color of the section inside one card of it: the sponsor card, the taskbar tile, the
	// store card
	// files.community does this with a flat 9 percent of its accent stretched over 60 percent of the
	// card, which is the weight to keep: it should read as a tint, not as a light
	// the card around it needs position: relative and isolation: isolate, so the wash lies over its
	// background and under its content

	interface Props {
		hue: string;
	}

	let { hue }: Props = $props();
</script>

<div class="glow" style:--hue={hue} aria-hidden="true"></div>

<style>
	/* straight off the top left corner like the files sponsor card, but a few percent of the wash stay
	   to the far end instead of running out */
	.glow {
		--wash: light-dark(
			color-mix(in srgb, var(--hue) 10%, transparent),
			color-mix(in srgb, var(--hue) 14%, transparent)
		);
		--rest: color-mix(in srgb, var(--wash) 28%, transparent);

		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
		background: linear-gradient(135deg, var(--wash), var(--rest) 72%, var(--rest));
		pointer-events: none;
	}
</style>
