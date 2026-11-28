<script lang="ts">
	// a live graph like the sensor graphs of the app: a line over a soft fill, an optional threshold line
	// the y axis starts at zero and tops out at a round value above the highest point
	import { HistoryLength } from './fake-sensors';

	interface Props {
		values: number[];
		color: string;
		threshold?: number;
		thresholdColor?: string;
	}

	let { values, color, threshold, thresholdColor }: Props = $props();

	// viewBox; the svg stretches to its box
	const Width = 100;
	const Height = 40;

	let top = $derived(roundUp(Math.max(...values, threshold ?? 0) * 1.1));
	let line = $derived(values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(''));
	let area = $derived(`${line}L${x(values.length - 1)},${Height}L${x(0)},${Height}Z`);

	// newest point at the right edge, a short history starts further right
	function x(index: number) {
		return (((index + HistoryLength - values.length) / (HistoryLength - 1)) * Width).toFixed(2);
	}

	function y(value: number) {
		return (Height - (value / top) * Height).toFixed(2);
	}

	// 1, 2 or 5 times a power of ten
	function roundUp(value: number) {
		if (value <= 0) return 1;
		const power = 10 ** Math.floor(Math.log10(value));
		const step = [1, 2, 5, 10].find((s) => s * power >= value) ?? 10;
		return step * power;
	}
</script>

<svg class="graph" viewBox="0 0 {Width} {Height}" preserveAspectRatio="none" aria-hidden="true">
	<path d={area} fill={color} fill-opacity="0.22" />
	<path
		d={line}
		fill="none"
		stroke={color}
		stroke-width="1.5"
		stroke-linejoin="round"
		vector-effect="non-scaling-stroke"
	/>
	{#if threshold !== undefined}
		<line
			x1="0"
			x2={Width}
			y1={y(threshold)}
			y2={y(threshold)}
			stroke={thresholdColor}
			stroke-width="1"
			vector-effect="non-scaling-stroke"
		/>
	{/if}
</svg>

<style>
	.graph {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
