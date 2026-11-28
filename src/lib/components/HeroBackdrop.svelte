<script lang="ts">
	// the backdrop behind the title of the hero, in one of the design variants; fades into the page
	// moving variants hold still under reduced motion and pause while the hero is out of view
	import { onMount } from 'svelte';

	interface Props {
		variant: string; // glow, drift, waves, traces or wall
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

	// seeded, so the server render and the first client frame agree
	function random(seed: number) {
		return () => {
			seed = (seed + 0x6d2b79f5) | 0;
			let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	// smooth path through the points, each point a control point and the midpoints the anchors
	function smoothPath(points: [number, number][]) {
		let d = `M${points[0][0]},${points[0][1].toFixed(1)}`;
		for (let i = 1; i < points.length - 1; i++) {
			const [x, y] = points[i];
			const [nx, ny] = points[i + 1];
			d += ` Q${x},${y.toFixed(1)} ${(x + nx) / 2},${((y + ny) / 2).toFixed(1)}`;
		}
		const [lx, ly] = points[points.length - 1];
		return `${d} L${lx},${ly.toFixed(1)}`;
	}

	// === waves ===

	// a ribbon of lines that twists slowly, like the hero of fluentflyout.com
	// in viewbox units, 1200 by 720
	const WaveCount = 7;
	const WaveStep = 24;
	let wavePaths = $state<string[]>([]);

	function drawWaves(seconds: number) {
		wavePaths = Array.from({ length: WaveCount }, (_, line) => {
			const spread = line - (WaveCount - 1) / 2;
			const points: [number, number][] = [];
			for (let x = -WaveStep; x <= 1200 + WaveStep; x += WaveStep) {
				const twist = Math.sin(x * 0.0042 + seconds * 0.35);
				const y =
					400 +
					Math.sin(x * 0.0058 + seconds * 0.5) * 40 +
					Math.sin(x * 0.0021 - seconds * 0.27 + 1.3) * 30 +
					spread * 13 * twist;
				points.push([x, y]);
			}
			return smoothPath(points);
		});
	}

	// === traces ===

	// three sensors in the colors of the app, a new point every second like its graphs
	// one point left of the edge and one right of it, so the line never ends inside the backdrop
	const TracePoints = 42;
	const TraceStep = 1200 / (TracePoints - 3); // in viewbox units
	const TraceTickMs = 1000;
	const Traces = [
		{ name: 'load', color: '#58a8fe', mean: 0.38, swing: 0.22, calm: 0.35 },
		{ name: 'temperature', color: '#ec785b', mean: 0.55, swing: 0.08, calm: 0.85 },
		{ name: 'clock', color: '#ba93fb', mean: 0.74, swing: 0.1, calm: 0.6 }
	];

	const traceRandom = random(7);
	const traceValues = Traces.map((trace) => {
		const values = [trace.mean];
		for (let i = 1; i < TracePoints; i++) values.push(nextValue(trace, values[i - 1]));
		return values;
	});
	let traceOffset = $state(0); // 0 to 1, the part of a step the graph has moved
	let traceTick = $state(0);

	// a random walk that is pulled back to the mean of the sensor
	function nextValue(trace: (typeof Traces)[number], last: number) {
		const pull = (trace.mean - last) * (1 - trace.calm);
		const jitter = (traceRandom() - 0.5) * trace.swing * (1 - trace.calm * 0.6);
		return Math.min(0.95, Math.max(0.08, last + pull + jitter));
	}

	function drawTraces(seconds: number) {
		const ticks = Math.floor((seconds * 1000) / TraceTickMs);
		while (traceTick < ticks) {
			traceValues.forEach((values, i) => {
				values.shift();
				values.push(nextValue(Traces[i], values[values.length - 1]));
			});
			traceTick++;
		}
		traceOffset = ((seconds * 1000) % TraceTickMs) / TraceTickMs;
	}

	// graph area: the lower part of the backdrop, from 220 to 640 in viewbox units
	function tracePath(values: number[], offset: number, closed: boolean) {
		const points = values.map((value, i): [number, number] => [
			Math.round((i - 1 - offset) * TraceStep),
			640 - value * 420
		]);
		const line = smoothPath(points);
		const lastX = points[points.length - 1][0];
		return closed ? `${line} L${lastX},640 L${points[0][0]},640 Z` : line;
	}

	// === wall ===

	// sensor cards in rows that drift sideways, like the wall of panels on the iStat Menus site
	const WallSensors = [
		{ name: 'CPU Package', value: '54 °C', color: '#ec785b' },
		{ name: 'CPU Total', value: '23 %', color: '#58a8fe' },
		{ name: 'GPU Core', value: '1 965 MHz', color: '#ba93fb' },
		{ name: 'GPU Hot Spot', value: '71 °C', color: '#ec785b' },
		{ name: 'GPU Power', value: '186 W', color: '#e7ac2a' },
		{ name: 'Memory Used', value: '18.4 GB', color: '#4fce74' },
		{ name: 'Core Max', value: '61 °C', color: '#ec785b' },
		{ name: 'Download Speed', value: '4.2 MB/s', color: '#4fce74' },
		{ name: 'SSD Temperature', value: '42 °C', color: '#ec785b' },
		{ name: 'CPU Core #1', value: '4 850 MHz', color: '#ba93fb' },
		{ name: 'GPU Load', value: '87 %', color: '#58a8fe' },
		{ name: 'CPU Voltage', value: '1.21 V', color: '#e7ac2a' }
	];

	const wallRandom = random(42);
	const wallCards = WallSensors.map((sensor) => {
		let value = 0.5;
		const points: [number, number][] = [];
		for (let x = 0; x <= 80; x += 8) {
			value = Math.min(0.9, Math.max(0.1, value + (wallRandom() - 0.5) * 0.4));
			points.push([x, 28 - value * 26]);
		}
		return { ...sensor, spark: smoothPath(points) };
	});
	const WallRows = [0, 4, 8, 2, 6].map((start) => [
		...wallCards.slice(start),
		...wallCards.slice(0, start)
	]);

	// === frame loop ===

	// waves and traces move by script, drift and wall by css
	const start = performance.now();
	drawWaves(0);

	$effect(() => {
		if (!running || (variant !== 'waves' && variant !== 'traces')) return;
		let frame = requestAnimationFrame(function step(now) {
			const seconds = (now - start) / 1000;
			if (variant === 'waves') drawWaves(seconds);
			else drawTraces(seconds);
			frame = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<div class="backdrop {variant}" class:paused={!running} aria-hidden="true" bind:this={root}>
	{#if variant !== 'drift'}
		<div class="tint"></div>
	{/if}

	{#if variant === 'drift'}
		<div class="blobs">
			<div class="blob green"></div>
			<div class="blob blue"></div>
			<div class="blob mint"></div>
		</div>
	{:else if variant === 'waves'}
		<svg class="art" viewBox="0 0 1200 720" preserveAspectRatio="none">
			<defs>
				<linearGradient
					id="wave-stroke"
					gradientUnits="userSpaceOnUse"
					x1="0"
					y1="0"
					x2="1200"
					y2="0"
				>
					<stop class="green" offset="0.05" stop-opacity="0" />
					<stop class="green" offset="0.35" />
					<stop class="blue" offset="0.65" />
					<stop class="blue" offset="0.95" stop-opacity="0" />
				</linearGradient>
			</defs>
			{#each wavePaths as d, i (i)}
				<path {d} stroke="url(#wave-stroke)" style:opacity={0.4 + 0.15 * (i % 3)} />
			{/each}
		</svg>
	{:else if variant === 'traces'}
		<svg class="art traces-art" viewBox="0 0 1200 720" preserveAspectRatio="none">
			<defs>
				<pattern
					id="trace-grid"
					width="40"
					height="42"
					patternUnits="userSpaceOnUse"
					y="220"
				>
					<path class="grid-line" d="M40 0 V42 M0 0 H40" />
				</pattern>
				{#each Traces as trace (trace.name)}
					<linearGradient id="trace-fill-{trace.name}" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stop-color={trace.color} stop-opacity="0.22" />
						<stop offset="1" stop-color={trace.color} stop-opacity="0" />
					</linearGradient>
				{/each}
			</defs>
			<rect class="grid" x="0" y="220" width="1200" height="420" fill="url(#trace-grid)" />
			{#each Traces as trace, i (trace.name)}
				<path
					class="fill"
					d={tracePath(traceValues[i], traceOffset, true)}
					fill="url(#trace-fill-{trace.name})"
				/>
				<path
					class="line"
					d={tracePath(traceValues[i], traceOffset, false)}
					stroke={trace.color}
				/>
			{/each}
		</svg>
	{:else if variant === 'wall'}
		<div class="frame">
			<div class="board">
				{#each WallRows as row, r (r)}
					<div class="row" class:reverse={r % 2 === 1}>
						{#each [...row, ...row] as card, c (c)}
							<div class="card">
								<span class="name">{card.name}</span>
								<span class="value">{card.value}</span>
								<svg viewBox="0 0 80 30" class="spark">
									<path d={card.spark} stroke={card.color} />
								</svg>
							</div>
						{/each}
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	/* === shared === */

	.backdrop {
		position: absolute;
		top: 0;
		right: 0;
		left: 0;
		height: 720px;
		overflow: hidden;
		pointer-events: none;
		mask-image: linear-gradient(to bottom, black 55%, transparent);
	}

	.paused,
	.paused * {
		animation-play-state: paused !important;
	}

	.art {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: none;
	}

	.art path {
		stroke-width: 1.5;
		vector-effect: non-scaling-stroke;
	}

	/* --- tint --- */

	/* blurred color fields from the app icon (#44b248, #aeffb1) and the windows accent; the glow variant
	   on its own, a fainter base under the others */
	.tint {
		--green: light-dark(rgb(68 178 72 / 0.3), rgb(68 178 72 / 0.32));
		--mint: light-dark(rgb(174 255 177 / 0.8), rgb(55 139 58 / 0.38));
		--blue: light-dark(rgb(76 194 255 / 0.28), rgb(0 103 192 / 0.36));

		position: absolute;
		inset: 0;
		background:
			radial-gradient(38% 55% at 18% 18%, var(--green), transparent 70%),
			radial-gradient(32% 48% at 82% 12%, var(--blue), transparent 70%),
			radial-gradient(45% 55% at 55% 62%, var(--mint), transparent 70%);
	}

	.backdrop:not(.glow) .tint {
		opacity: 0.55;
	}

	/* === waves === */

	/* the icon green into the accent blue, a step lighter than the accent so thin lines keep their hue */
	.green {
		stop-color: light-dark(#44b248, #6ccb5f);
	}

	.blue {
		stop-color: light-dark(#0078d4, #4cc2ff);
	}

	/* === drift === */

	/* the three fields wander and the hues swing between yellow green and indigo, like files.community */
	.blobs {
		position: absolute;
		inset: 0;
		animation: hue-swing 26s ease-in-out infinite alternate;
	}

	.blob {
		position: absolute;
		border-radius: 50%;
		animation: wander 21s ease-in-out infinite alternate;
	}

	.blob.green {
		top: -20%;
		left: -5%;
		width: 55%;
		height: 90%;
		background: radial-gradient(
			closest-side,
			light-dark(rgb(68 178 72 / 0.38), rgb(68 178 72 / 0.38)),
			transparent
		);
	}

	.blob.blue {
		top: -25%;
		right: -5%;
		width: 50%;
		height: 85%;
		background: radial-gradient(
			closest-side,
			light-dark(rgb(76 194 255 / 0.38), rgb(0 103 192 / 0.45)),
			transparent
		);
		animation-duration: 27s;
		animation-delay: -9s;
	}

	.blob.mint {
		top: 20%;
		left: 25%;
		width: 60%;
		height: 90%;
		background: radial-gradient(
			closest-side,
			light-dark(rgb(174 255 177 / 0.85), rgb(55 139 58 / 0.42)),
			transparent
		);
		animation-duration: 33s;
		animation-delay: -17s;
	}

	@keyframes hue-swing {
		from {
			filter: hue-rotate(-25deg);
		}
		to {
			filter: hue-rotate(45deg);
		}
	}

	@keyframes wander {
		0% {
			transform: translate(0, 0) scale(1);
		}
		33% {
			transform: translate(12%, 8%) scale(1.12);
		}
		66% {
			transform: translate(-6%, 14%) scale(0.92);
		}
		100% {
			transform: translate(8%, -6%) scale(1.05);
		}
	}

	/* === traces === */

	/* the graph is dimmed behind the title, so the text stays readable */
	.traces-art {
		mask-image: radial-gradient(46% 40% at 50% 46%, rgb(0 0 0 / 0.12), black 95%);
	}

	.grid-line {
		fill: none;
		stroke: var(--fds-text-tertiary);
		stroke-width: 1;
		opacity: 0.6;
	}

	.traces-art .fill {
		stroke: none;
	}

	.traces-art .line {
		stroke-width: 2;
		opacity: 0.8;
	}

	/* === wall === */

	/* open in the middle for the title; the frame stays flat, so the opening does not tilt with the board */
	.frame {
		position: absolute;
		inset: 0;
		mask-image: radial-gradient(40% 42% at 50% 42%, transparent 40%, black 95%);
	}

	/* tilted back like a table top, rows drifting in turns */
	.board {
		position: absolute;
		top: 8px;
		left: 50%;
		display: flex;
		flex-direction: column;
		gap: 16px;
		width: 160%;
		transform: translateX(-50%) perspective(1400px) rotateX(32deg) rotateZ(-7deg);
		opacity: 0.7;
	}

	/* the cards are there twice; the padding makes half the row exactly one set, so the loop is seamless */
	.row {
		display: flex;
		gap: 16px;
		width: max-content;
		padding-right: 16px;
		animation: slide 110s linear infinite;
	}

	.row.reverse {
		animation-direction: reverse;
		animation-duration: 140s;
	}

	.card {
		display: grid;
		grid-template-columns: 1fr auto;
		grid-template-rows: auto auto;
		gap: 2px 12px;
		width: 196px;
		padding: 12px 14px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
		box-shadow: 0 2px 6px rgb(0 0 0 / 0.06);
	}

	.name {
		grid-column: 1 / -1;
		color: var(--fds-text-secondary);
		font-size: var(--fds-caption-font-size);
		line-height: 16px;
	}

	.value {
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-subtitle-font-size);
		font-weight: 600;
		line-height: 28px;
		white-space: nowrap;
	}

	.spark {
		width: 72px;
		height: 28px;
		fill: none;
	}

	.spark path {
		stroke-width: 2;
	}

	@keyframes slide {
		to {
			transform: translateX(-50%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.blobs,
		.blob,
		.row {
			animation: none;
		}
	}
</style>
