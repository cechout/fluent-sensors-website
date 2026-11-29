<script lang="ts">
	// the glow behind the hero, in one of the two design variants; both start under the navigation bar
	// and are gone again around the middle of the picture below the text
	// they drift and hold still under reduced motion or while the hero is out of view
	import { onMount } from 'svelte';

	interface Props {
		variant: string; // sheet or center
	}

	let { variant }: Props = $props();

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
	<div class="glow {variant}" class:paused={!running}></div>
</div>

<style>
	/* === shared === */

	.backdrop {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}

	/* light enough that the page carries the color and the color does not carry the page */
	.glow {
		/* dark mode gets darker colors: a light tone on a near black page lights it up however small the
		   opacity, while a dark one tints it */
		--green: light-dark(hsl(122 50% 50%), hsl(122 45% 32%));
		--teal: light-dark(hsl(166 65% 46%), hsl(166 55% 28%));
		--mint: light-dark(hsl(142 70% 62%), hsl(142 50% 36%));
		--blue: light-dark(hsl(206 95% 45%), hsl(206 85% 32%));

		position: absolute;
		inset: 0;
		opacity: light-dark(0.3, 0.34);
	}

	.paused {
		animation-play-state: paused;
	}

	/* === sheet === */

	/* one diagonal wash, green through teal into the accent blue and out into the page color; the hue
	   swings the whole sheet at once, so the color moves without anything moving on the page
	   the mask holds it back under the navigation bar and lets it go over the upper half of the picture

	   the recipe is the hero wash of the Files website, rule #hero-section .rainbow-background, used
	   under the MIT license, copyright Files Community: https://github.com/files-community/Website
	   ours carries the colors of this app, runs weaker and fades out higher up */
	.sheet {
		background: linear-gradient(
			to bottom right,
			var(--green),
			var(--teal),
			var(--blue),
			var(--fds-solid-background-base)
		);
		mask-image: linear-gradient(
			to bottom,
			rgb(0 0 0 / 0.22) 0%,
			rgb(0 0 0 / 0.45) 35%,
			rgb(0 0 0 / 0.55) 62%,
			transparent 88%
		);
		animation: hue-sheet 30s ease-in-out infinite;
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

	/* === center === */

	/* the middle glows and the sides stay the page color; two fields over each other, the green one
	   behind the title, the blue one a little lower and wider, both breathing slowly */
	.center {
		background:
			radial-gradient(
				72% 52% at 50% 24%,
				color-mix(in srgb, var(--mint) 55%, transparent),
				transparent 74%
			),
			radial-gradient(
				92% 62% at 50% 42%,
				color-mix(in srgb, var(--blue) 42%, transparent),
				transparent 76%
			);
		mask-image: linear-gradient(to bottom, black 45%, transparent 82%);
		opacity: light-dark(0.15, 0.22);
		animation: breathe 24s ease-in-out infinite alternate;
	}

	@keyframes breathe {
		from {
			transform: scale(1);
			filter: hue-rotate(-18deg);
		}

		to {
			transform: scale(1.12);
			filter: hue-rotate(26deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.glow {
			animation: none;
		}
	}
</style>
