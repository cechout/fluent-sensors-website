<script lang="ts">
	// a flow diagram drawn from its data: lanes as columns, a box per part, routed edges between them
	// the whole drawing is svg with the site tokens, so it follows the theme switch and needs no script
	import { type DiagramStyle, type FlowData, layoutFlow } from '#lib/diagrams/flow.ts';
	import '#lib/diagrams/diagrams.css';

	interface Props {
		data: FlowData;
		style?: DiagramStyle;
		caption?: string;
	}

	let { data, style = 'fluent', caption }: Props = $props();

	const id = $props.id();
	let layout = $derived(layoutFlow(data));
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
				<pattern id="{id}-grid" width="16" height="16" patternUnits="userSpaceOnUse">
					<circle class="grid-dot" cx="1" cy="1" r="1" />
				</pattern>
				<!--  the wobble of the sketch style; it runs on the shapes only, text stays readable  -->
				<filter id="{id}-rough" x="-4%" y="-4%" width="108%" height="108%">
					<feTurbulence
						type="fractalNoise"
						baseFrequency="0.018"
						numOctaves="3"
						seed="7"
					/>
					<feDisplacementMap
						in="SourceGraphic"
						scale="4.5"
						xChannelSelector="R"
						yChannelSelector="G"
					/>
				</filter>
			</defs>

			{#if style === 'schematic'}
				<rect
					class="grid"
					width={layout.width}
					height={layout.height}
					fill="url(#{id}-grid)"
				/>
			{/if}

			<!--  lane headers  -->
			{#each layout.lanes as lane (lane.id)}
				<text class="lane" x={lane.x} y={layout.headerY}>{lane.label}</text>
			{/each}

			<!--  edges, each with its own head so the colour follows the line  -->
			{#each layout.edges as edge (edge.from + edge.to)}
				<g class="edge" class:accent={edge.accent}>
					<path class="line" d={edge.path} />
					<polygon class="head" points={edge.arrow} />
				</g>
			{/each}

			<!--  the parts  -->
			{#each layout.nodes as node (node.id)}
				<g class="node" class:accent={node.accent}>
					{#if node.href}
						<a href={node.href}>
							<rect
								class="box"
								x={node.x}
								y={node.y}
								width={node.width}
								height={node.height}
							/>
							{#each node.labelLines as line (line.y)}
								<text class="label" x={line.x} y={line.y}>{line.text}</text>
							{/each}
						</a>
					{:else}
						<rect
							class="box"
							x={node.x}
							y={node.y}
							width={node.width}
							height={node.height}
						/>
						{#each node.labelLines as line (line.y)}
							<text class="label" x={line.x} y={line.y}>{line.text}</text>
						{/each}
					{/if}
					{#each node.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/each}

			<!--  the edge labels sit above everything; a lane gap is narrower than most of them  -->
			{#each layout.edges.filter((edge) => edge.label) as edge (edge.from + edge.to)}
				<g class="edge-note">
					<rect
						class="edge-plate"
						x={edge.labelBox.x}
						y={edge.labelBox.y}
						width={edge.labelBox.width}
						height={edge.labelBox.height}
					/>
					<text
						class="edge-label"
						x={edge.labelX}
						y={edge.labelY}
						text-anchor={edge.labelAnchor}
					>
						{edge.label}
					</text>
				</g>
			{/each}
		</svg>
	</div>
	{#if caption}
		<figcaption>{caption}</figcaption>
	{/if}
</figure>
