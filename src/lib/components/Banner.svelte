<script lang="ts">
	// the banner a release opens with, in the shape picked in the design variants: as uploaded, cut to
	// the app taller than that, or whole inside a taller frame over a blurred copy of itself
	// the banners are made for github, which shows them wide and flat
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		src: string;
		width: number;
		height: number;
		tall: string; // the aspect ratio of the taller shapes, set by the place it sits in
		lazy?: boolean;
	}

	let { src, width, height, tall, lazy = false }: Props = $props();
</script>

<span class="banner shape-{variants.bannerShape}" style:--tall={tall} style:--picture="url({src})">
	<img {src} {width} {height} alt="" loading={lazy ? 'lazy' : undefined} />
</span>

<style>
	.banner {
		position: relative;
		display: block;
		overflow: hidden;
	}

	img {
		position: relative;
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 43 / 10;
		object-fit: cover;
	}

	/* the right part of every banner holds the app, sometimes up to its edge; that part stays when the
	   shape gets taller */
	.shape-cropped img {
		aspect-ratio: var(--tall);
		object-position: 88% 50%;
	}

	.shape-framed {
		display: grid;
		place-items: center;
		aspect-ratio: var(--tall);
	}

	.shape-framed::before {
		position: absolute;
		inset: -32px;
		background: var(--picture) center / cover;
		filter: blur(28px) saturate(1.2);
		content: '';
	}

	.shape-framed img {
		width: 86%;
		border-radius: var(--fds-control-corner-radius);
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.22);
	}
</style>
