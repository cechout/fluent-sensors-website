<script lang="ts">
	// a layered diagram drawn from its data: bands from top to bottom, named in a ruler down the left,
	// with a membrane on every line the drawing crosses into another territory
	// the whole drawing is svg with the site tokens, so it follows the theme switch and needs no script
	import { type StackData, layoutStack } from '#lib/diagrams/stack.ts';
	import type { DiagramStyle } from '#lib/diagrams/style.ts';
	import '#lib/diagrams/diagrams.css';

	interface Props {
		data: StackData;
		style?: DiagramStyle;
		caption?: string;
	}

	let { data, style = 'fluent', caption }: Props = $props();

	const id = $props.id();
	let layout = $derived(layoutStack(data));
</script>

<figure class="diagram {style}" style="--rough: url(#{id}-rough)">
	<!--  scrolls sideways rather than shrinking the labels, on a screen narrower than the drawing  -->
	<div class="frame">
		<svg
			viewBox="0 0 {layout.width} {layout.height}"
			width={layout.width}
			height={layout.height}
			role="img"
			aria-labelledby="{id}-title {id}-desc"
		>
			<title id="{id}-title">{data.title}</title>
			<desc id="{id}-desc">{data.description}</desc>

			<defs>
				<!--  the wobble of the sketch style; it runs on the shapes only, text stays readable  -->
				<filter id="{id}-rough" x="-4%" y="-4%" width="108%" height="108%">
					<feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="7" />
					<feDisplacementMap
						in="SourceGraphic"
						scale="4.5"
						xChannelSelector="R"
						yChannelSelector="G"
					/>
				</filter>
			</defs>

			<!--  the membranes sit behind everything; they are the lines the boxes stand on  -->
			{#each layout.membranes as membrane (membrane.y)}
				<g class="membrane">
					<line class="line" x1={membrane.x1} y1={membrane.y} x2={membrane.x2} y2={membrane.y} />
					{#if membrane.above}
						<text class="side" x={membrane.above.x} y={membrane.above.y} text-anchor="end">
							{membrane.above.text}
						</text>
					{/if}
					{#if membrane.below}
						<text class="side" x={membrane.below.x} y={membrane.below.y} text-anchor="end">
							{membrane.below.text}
						</text>
					{/if}
				</g>
			{/each}

			<!--  the ruler: what every band is, and the legend of the drawing at the same time  -->
			{#each layout.bands as band (band.id)}
				<g class="band">
					{#if band.region}
						<text class="region" x={band.region.x} y={band.region.y}>{band.region.text}</text>
					{/if}
					<text class="lane" x={band.label.x} y={band.label.y}>{band.label.text}</text>
					<line
						class="row-rule"
						x1={band.label.x}
						y1={band.ruleY}
						x2={band.label.x + 28}
						y2={band.ruleY}
					/>
					{#each band.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/each}

			<!--  the combs that gather a row of boxes into one target, behind the single edges  -->
			{#each layout.bundles as bundle (bundle.id)}
				<g class="edge" class:accent={bundle.accent}>
					<path class="line" d={bundle.path} />
					<polygon class="head" points={bundle.arrow} />
				</g>
			{/each}

			<!--  edges, each with its own head so the colour follows the line  -->
			{#each layout.edges as edge (edge.from + edge.to)}
				<g class="edge" class:accent={edge.accent}>
					<path class="line" d={edge.path} />
					<polygon class="head" points={edge.arrow} />
				</g>
			{/each}

			<!--  the boxes; the territory picks the frame, the accent picks the colour  -->
			{#each layout.boxes as box (box.id)}
				<g
					class="node {box.territory}"
					class:accent={box.accent}
					class:spanning={(box.bands ?? 1) > 1}
				>
					<rect class="box" x={box.x} y={box.y} width={box.width} height={box.height} />
					{#each box.labelLines as line (line.y)}
						<text class="label" x={line.x} y={line.y}>{line.text}</text>
					{/each}
					{#each box.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
					{#each box.belowLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/each}

			<!--  the edge labels sit above everything; a band gap is shorter than most of them  -->
			{#each layout.edges.filter((edge) => edge.label) as edge (edge.from + edge.to)}
				<g class="edge-note">
					<rect
						class="edge-plate"
						x={edge.labelBox.x}
						y={edge.labelBox.y}
						width={edge.labelBox.width}
						height={edge.labelBox.height}
					/>
					<text class="edge-label" x={edge.labelX} y={edge.labelY} text-anchor="middle">
						{edge.label}
					</text>
				</g>
			{/each}

			<!--  what the four frames mean; it stands outside the bands, so no edge reaches it  -->
			{#if layout.legend.length}
				<g class="legend">
					{#each layout.legend as item (item.label.text)}
						<g class="node {item.territory}">
							<rect class="box" x={item.x} y={item.y} width={item.width} height={item.height} />
							<text class="note" x={item.label.x} y={item.label.y}>{item.label.text}</text>
						</g>
					{/each}
				</g>
			{/if}
		</svg>
	</div>
	{#if caption}
		<figcaption>{caption}</figcaption>
	{/if}
</figure>
