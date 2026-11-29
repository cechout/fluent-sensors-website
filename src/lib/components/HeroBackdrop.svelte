<script lang="ts">
	// the glow behind the hero, in one of the design variants; all three cover the whole section and
	// fade into the page at the bottom
	// they drift and hold still under reduced motion or while the hero is out of view
	import { onMount } from 'svelte';

	interface Props {
		variant: string; // sheet, curtain or center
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

	.glow {
		--green: hsl(122 50% 50%);
		--mint: hsl(142 70% 62%);
		--sky: hsl(199 95% 56%);
		--blue: hsl(206 95% 45%);

		position: absolute;
		inset: 0;
		opacity: light-dark(0.42, 0.56);
	}

	.paused {
		animation-play-state: paused;
	}

	/* === sheet === */

	/* one diagonal wash over the whole section, green through teal into the accent blue and out into the
	   page color, the way files.community paints its hero; the hue swings the whole sheet at once, so the
	   color moves without anything moving on the page
	   the mask holds it back under the navigation bar and lets it go at the bottom edge */
	.sheet {
		background: linear-gradient(
			to bottom right,
			var(--green),
			hsl(166 65% 46%),
			var(--blue),
			var(--fds-solid-background-base)
		);
		mask-image: linear-gradient(
			to bottom,
			rgb(0 0 0 / 0.3) 0%,
			rgb(0 0 0 / 0.95) 40%,
			rgb(0 0 0 / 0.95) 72%,
			transparent 100%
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

	/* === curtain === */

	/* a band across the full width that falls off downwards; twice as wide as the section and drifting
	   sideways, so the colors smear through from left to right */
	.curtain {
		background-image: linear-gradient(
			100deg,
			var(--blue),
			var(--green),
			var(--mint),
			var(--sky),
			var(--blue),
			var(--green)
		);
		background-size: 220% 100%;
		mask-image: linear-gradient(
			to bottom,
			rgb(0 0 0 / 0.55) 0%,
			rgb(0 0 0 / 0.95) 30%,
			rgb(0 0 0 / 0.5) 65%,
			transparent 95%
		);
		animation: slide-curtain 48s linear infinite;
	}

	@keyframes slide-curtain {
		from {
			background-position: 0% 0;
		}

		to {
			background-position: 120% 0;
		}
	}

	/* === center === */

	/* the middle glows and the sides stay the page color; two fields over each other, the green one
	   behind the title, the blue one a little lower and wider, both breathing slowly */
	.center {
		background:
			radial-gradient(
				58% 48% at 50% 28%,
				color-mix(in srgb, var(--mint) 90%, transparent),
				transparent 70%
			),
			radial-gradient(
				72% 58% at 50% 48%,
				color-mix(in srgb, var(--blue) 70%, transparent),
				transparent 72%
			);
		mask-image: linear-gradient(to bottom, black 70%, transparent 100%);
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
