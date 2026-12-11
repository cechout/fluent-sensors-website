<script lang="ts">
	// the glow behind the hero: one diagonal sheet that starts under the navigation bar and is gone
	// again around the middle of the picture below the text
	// it drifts, and holds still under reduced motion or while the hero is out of view
	import { onMount } from 'svelte';

	let root: HTMLElement;
	let visible = $state(true);
	let reducedMotion = $state(false);
	let running = $derived(visible && !reducedMotion);

	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = motion.matches;
		const onMotion = () => (reducedMotion = motion.matches);
		motion.addEventListener('change', onMotion);

		const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
		observer.observe(root);

		return () => {
			motion.removeEventListener('change', onMotion);
			observer.disconnect();
		};
	});
</script>

<div class="backdrop" aria-hidden="true" bind:this={root}>
	<div class="glow" class:paused={!running}></div>
</div>

<style>
	.backdrop {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}

	/* one diagonal wash, green through teal into the accent blue and out into the page color; the hue
	   swings the whole sheet at once, so the color moves without anything moving on the page
	   the mask holds it back under the navigation bar and lets it go over the upper half of the picture

	   the recipe is the hero wash of the Files website, rule #hero-section .rainbow-background, used
	   under the MIT license, copyright Files Community: https://github.com/files-community/Website
	   ours carries the colors of this app, runs weaker and fades out higher up */
	.glow {
		/* dark mode gets darker colors: a light tone on a near black page lights it up however small the
		   opacity, while a dark one tints it */
		--green: light-dark(hsl(122 50% 50%), hsl(122 45% 32%));
		--teal: light-dark(hsl(166 65% 46%), hsl(166 55% 28%));
		--blue: light-dark(hsl(206 95% 45%), hsl(206 85% 32%));

		position: absolute;
		inset: 0;
		background: linear-gradient(
			to bottom right,
			var(--green),
			var(--teal),
			var(--blue),
			var(--fds-solid-background-base)
		);
		opacity: light-dark(0.3, 0.34); /* the page carries the color, not the other way round */
		mask-image: linear-gradient(
			to bottom,
			rgb(0 0 0 / 0.22) 0%,
			rgb(0 0 0 / 0.45) 35%,
			rgb(0 0 0 / 0.55) 62%,
			transparent 88%
		);
		animation: hue-sheet 30s ease-in-out infinite;
	}

	/* below the animation shorthand, which sets the play state back to running */
	.paused {
		animation-play-state: paused;
	}

	@keyframes hue-sheet {
		0%,
		100% {
			filter: hue-rotate(-18deg);
		}

		50% {
			filter: hue-rotate(54deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.glow {
			animation: none;
		}
	}
</style>
