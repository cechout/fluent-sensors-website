<script lang="ts">
	// the full-width strip behind one section of the one-pager, in one of the design variants: plain, a
	// layer on every second strip, a glow in the color of the section, or faint circuit traces
	import type { Snippet } from 'svelte';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		hue: string; // glow color of the section
		alternate?: boolean; // every second strip; takes the layer and the traces
		children: Snippet;
	}

	let { hue, alternate = false, children }: Props = $props();
	const uid = $props.id();
	const patternId = `circuit-${uid}`;
</script>

<div class="zone {variants.sectionBackground}" class:alternate style:--hue={hue}>
	{#if variants.sectionBackground === 'glows'}
		<div class="glow" aria-hidden="true"></div>
	{:else if variants.sectionBackground === 'circuit' && alternate}
		<!--  traces and vias that meet across the tile edges, so the pattern runs on  -->
		<svg class="traces" aria-hidden="true">
			<defs>
				<pattern id={patternId} width="200" height="200" patternUnits="userSpaceOnUse">
					<path d="M0 30 H50 L70 50 H120" />
					<path d="M170 30 H200" />
					<path d="M160 0 V40 L140 60 V110" />
					<path d="M160 200 V185" />
					<path d="M200 140 H150 L130 160 H80 L60 180 V200" />
					<path d="M60 0 V12" />
					<path d="M0 140 H14" />
					<path d="M30 200 V150 L50 130 H90" />
					<path d="M30 0 V8" />
					<path d="M0 90 H30" />
					<path d="M185 90 H200" />
					<path d="M180 200 V170" />
					<path d="M180 0 V6" />
					<circle cx="120" cy="50" r="3" />
					<circle cx="170" cy="30" r="3" />
					<circle cx="140" cy="110" r="3" />
					<circle cx="160" cy="185" r="3" />
					<circle cx="60" cy="12" r="3" />
					<circle cx="14" cy="140" r="3" />
					<circle cx="90" cy="130" r="3" />
					<circle cx="30" cy="8" r="3" />
					<circle cx="185" cy="90" r="3" />
					<circle cx="180" cy="170" r="3" />
					<circle cx="180" cy="6" r="3" />
					<rect class="pad" x="30" y="84" width="12" height="12" rx="2" />
				</pattern>
			</defs>
			<rect width="100%" height="100%" fill="url(#{patternId})" />
		</svg>
	{/if}

	{@render children()}
</div>

<style>
	.zone {
		position: relative;
		isolation: isolate;
	}

	/* === bands === */

	/* every strip gets room below its content, every second one the layer color of windows */
	.bands {
		padding-bottom: 96px;
	}

	.bands.alternate {
		border-block: 1px solid var(--fds-card-stroke-default);
		background: var(--fds-layer-background-default);
	}

	/* === glows === */

	.glow {
		position: absolute;
		top: 24px;
		left: 50%;
		z-index: -1;
		width: min(1100px, 100%);
		height: 560px;
		transform: translateX(-50%);
		background: radial-gradient(
			50% 50% at 50% 35%,
			light-dark(
				color-mix(in srgb, var(--hue) 16%, transparent),
				color-mix(in srgb, var(--hue) 20%, transparent)
			),
			transparent
		);
		pointer-events: none;
	}

	/* === circuit === */

	.traces {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		opacity: 0.2;
		mask-image: radial-gradient(70% 60% at 50% 50%, black, transparent);
		pointer-events: none;
	}

	.traces path {
		fill: none;
		stroke: var(--fds-text-tertiary);
		stroke-width: 1.5;
	}

	.traces circle,
	.traces .pad {
		fill: none;
		stroke: var(--fds-text-tertiary);
		stroke-width: 1.5;
	}

	@media (max-width: 600px) {
		.bands {
			padding-bottom: 64px;
		}
	}
</style>
