<script lang="ts">
	// a flow diagram drawn from its data: lanes as columns, a box per part, routed edges between them
	// the whole drawing is svg with the site tokens, so it follows the theme switch and needs no script
	import { type DiagramStyle, type FlowData, layoutFlow } from '#lib/diagrams/flow.ts';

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

<style>
	.diagram {
		margin: 32px 0;
	}

	.frame {
		overflow-x: auto;
		padding-bottom: 4px; /* room for the scrollbar that appears below the drawing width */
	}

	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}

	figcaption {
		margin-top: 10px;
		color: var(--fds-text-secondary);
		font-size: 13px;
		line-height: 18px;
	}

	/* === the pieces, drawn from the style tokens below === */

	.box {
		fill: var(--node-fill);
		stroke: var(--node-stroke);
		stroke-width: var(--node-stroke-width);
		rx: var(--node-radius);
		filter: var(--shape-filter, none);
	}

	.node.accent .box {
		stroke: var(--fds-accent-default);
		fill: var(--node-fill-accent, var(--node-fill));
	}

	.label {
		fill: var(--fds-text-primary);
		font-family: var(--label-font);
		font-size: 14px;
		font-weight: var(--label-weight);
	}

	.note {
		fill: var(--fds-text-secondary);
		font-family: var(--note-font);
		font-size: 12px;
	}

	.lane {
		fill: var(--fds-text-tertiary);
		font-family: var(--note-font);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.04em;
	}

	.line {
		fill: none;
		stroke: var(--edge-color);
		stroke-width: var(--edge-width);
		filter: var(--shape-filter, none);
	}

	.head {
		fill: var(--edge-color);
		filter: var(--shape-filter, none);
	}

	.edge.accent .line,
	.edge.accent .head {
		stroke: var(--fds-accent-default);
		fill: var(--fds-accent-default);
	}

	.edge.accent .line {
		fill: none;
	}

	.edge-label {
		fill: var(--fds-text-tertiary);
		font-family: var(--note-font);
		font-size: 11px;
	}

	/* the page behind the label, so it is not read through a line or a box edge */
	.edge-plate {
		fill: var(--fds-solid-background-base);
	}

	.grid-dot {
		fill: var(--fds-divider-stroke-default);
	}

	a:focus-visible .box {
		outline: 2px solid var(--fds-focus-stroke-outer);
	}

	/* === the four visual languages === */

	/* --- fluent: the boxes are the cards of the app --- */
	.fluent {
		--node-fill: var(--fds-card-background-default);
		--node-fill-accent: var(--fds-card-background-secondary);
		--node-stroke: var(--fds-card-stroke-default);
		--node-stroke-width: 1;
		--node-radius: 7px; /* the card radius of winui */
		--label-font: var(--fds-font-family-text);
		--label-weight: 600;
		--note-font: var(--fds-font-family-small);
		--edge-color: var(--fds-control-strong-stroke-default);
		--edge-width: 1.25;
	}

	/* --- schematic: a technical drawing on a dotted grid --- */
	.schematic {
		--node-fill: transparent;
		--node-stroke: var(--fds-text-secondary);
		--node-stroke-width: 1;
		--node-radius: 2px;
		--label-font: 'Cascadia Mono', 'Consolas', ui-monospace, monospace;
		--label-weight: 500;
		--note-font: 'Cascadia Mono', 'Consolas', ui-monospace, monospace;
		--edge-color: var(--fds-text-secondary);
		--edge-width: 1;
	}

	/* monospace runs wider than the text face the layout is measured against, so the label gives a step */
	.schematic .label {
		font-size: 13px;
	}

	.schematic .note,
	.schematic .lane,
	.schematic .edge-label {
		font-size: 11px;
	}

	/* --- illustrated: soft tiles like the feature grid of the start page --- */
	.illustrated {
		--node-fill: var(--fds-card-background-secondary);
		--node-fill-accent: color-mix(in srgb, var(--fds-accent-default) 18%, transparent);
		--node-stroke: transparent;
		--node-stroke-width: 0;
		--node-radius: 12px;
		--label-font: var(--fds-font-family-text);
		--label-weight: 600;
		--note-font: var(--fds-font-family-small);
		--edge-color: var(--fds-control-strong-stroke-default);
		--edge-width: 2;
	}

	.illustrated .box {
		filter: drop-shadow(0 3px 10px rgb(0 0 0 / 0.18));
	}

	.illustrated .label {
		font-size: 15px;
	}

	/* --- sketch: drawn by hand, the other pole of the four --- */
	.sketch .line,
	.sketch .box {
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.sketch {
		--node-fill: var(--fds-card-background-default);
		--node-stroke: var(--fds-text-secondary);
		--node-stroke-width: 1.4;
		--node-radius: 10px;
		--label-font: var(--fds-font-family-text);
		--label-weight: 600;
		--note-font: var(--fds-font-family-small);
		--edge-color: var(--fds-text-secondary);
		--edge-width: 1.4;
		--shape-filter: var(--rough);
	}
</style>
