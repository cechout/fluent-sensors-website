<script lang="ts">
	// a layered diagram drawn from its data: bands from top to bottom, named in a ruler down the left,
	// with a membrane on every line the drawing crosses into another territory
	// the whole drawing is svg with the site tokens, so it follows the theme switch and needs no script
	import { type PlacedChip, type StackData, layoutStack } from '#lib/diagrams/stack.ts';
	import { Bleed, type DiagramStyle } from '#lib/diagrams/style.ts';
	import '#lib/diagrams/diagrams.css';

	interface Props {
		data: StackData;
		style?: DiagramStyle;
		caption?: string[]; // short points under the drawing, never prose
		description: string; // what a reader who cannot see the drawing is told in its place
	}

	let { data, style = 'fluent', caption, description }: Props = $props();

	const id = $props.id();
	let layout = $derived(layoutStack(data, style));
</script>

{#snippet chip(tag: PlacedChip)}
	<rect
		class="chip"
		class:accent={tag.accent}
		x={tag.x}
		y={tag.y}
		width={tag.width}
		height={tag.height}
	/>
	<text
		class="chip-label"
		class:accent={tag.accent}
		x={tag.label.x}
		y={tag.label.y}
		text-anchor="middle"
	>
		{tag.label.text}
	</text>
{/snippet}

<!--
	the three numbers are what the page needs to line the boxes up with its text column: how far the track
	starts into the drawing, how wide it runs, and how wide the whole drawing is
-->
<figure
	class="diagram aligned {style}"
	style="--bleed: {Bleed}px; --rough: url(#{id}-rough); --lead: {layout.align
		.lead}; --track: {layout.align.run}; --total: {layout.width}"
>
	<div class="frame">
		<svg
			viewBox="{-Bleed} {-Bleed} {layout.width + 2 * Bleed} {layout.height + 2 * Bleed}"
			width={layout.width + 2 * Bleed}
			height={layout.height + 2 * Bleed}
			role="img"
			aria-label={data.title}
			aria-describedby="{id}-desc"
		>
			<!--
				the name is an attribute and not a title element; a title renders as a tooltip over the whole
				drawing, and a hover box is not what a drawing on a page is for
			-->
			<desc id="{id}-desc">{description}</desc>

			<defs>
				<!--  the wobble of the sketch style; it runs on the shapes only, text stays readable  -->
				<!--
					the region is the whole drawing and not a share of each shape: a straight line has a box
					of zero height or width, and a filter region measured off that one comes out empty, so
					the line disappears wherever the wobble is switched on
				-->
				<filter
					id="{id}-rough"
					filterUnits="userSpaceOnUse"
					x="-6"
					y="-6"
					width={layout.width + 12}
					height={layout.height + 12}
				>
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

			<!--  the membranes sit behind everything; they are the lines the boxes stand on  -->
			{#each layout.membranes as membrane (membrane.y)}
				<g class="membrane">
					<line
						class="line"
						x1={membrane.x1}
						y1={membrane.y}
						x2={membrane.x2}
						y2={membrane.y}
					/>
					{#if membrane.above}
						<text
							class="side"
							x={membrane.above.x}
							y={membrane.above.y}
							text-anchor="end"
						>
							{membrane.above.text}
						</text>
					{/if}
					{#if membrane.below}
						<text
							class="side"
							x={membrane.below.x}
							y={membrane.below.y}
							text-anchor="end"
						>
							{membrane.below.text}
						</text>
					{/if}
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
					class:holds={box.tags.length}
				>
					<rect class="box" x={box.x} y={box.y} width={box.width} height={box.height} />

					<!--  a container: the line that closes the bar its name stands in, over what it keeps  -->
					{#if box.titleRule !== null}
						<line
							class="title-rule"
							x1={box.x}
							y1={box.titleRule}
							x2={box.x + box.width}
							y2={box.titleRule}
						/>
					{/if}

					{#each box.labelLines as line (line.y)}
						<text class="label" x={line.x} y={line.y}>{line.text}</text>
					{/each}
					{#each box.subtitleLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}

					<!--  what another box puts into this one, over the rule and apart from what it keeps  -->
					{#if box.guestTag}
						{@render chip(box.guestTag)}
					{/if}

					<!--  one thing the box keeps; the same tag here as in the list it was taken from  -->
					{#each box.tags as tag (tag.label.text)}
						{@render chip(tag)}
					{/each}

					{#each box.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/each}

			<!--
				what every arrow in the drawing means, down the right edge; it stands outside the track, so it
				hangs into the margin and takes no width from the boxes
			-->
			{#if layout.rail}
				<g class="rail">
					<line
						class="line"
						x1={layout.rail.x}
						y1={layout.rail.y1}
						x2={layout.rail.x}
						y2={layout.rail.y2}
					/>
					<polygon class="head" points={layout.rail.arrow} />
					<text
						class="side"
						x={layout.rail.label.x}
						y={layout.rail.label.y}
						text-anchor="middle"
						transform="rotate(90 {layout.rail.label.x} {layout.rail.label.y})"
					>
						{layout.rail.label.text}
					</text>
				</g>
			{/if}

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

			<!--
				the ruler: what every band is, and the legend of the drawing at the same time; it is drawn
				after the edges, since a name that stands over its band gets crossed by them and the page it
				stands on is what parts them
			-->
			{#each layout.bands as band (band.id)}
				<g class="band">
					<!--  the mark that opens the row: a heading of the drawing, not a label of an arrow  -->
					{#if band.mark}
						<rect
							class="band-mark"
							x={band.mark.x}
							y={band.mark.y}
							width={band.mark.width}
							height={band.mark.height}
						/>
					{/if}
					{#each band.regionLines as line (line.y)}
						<text class="region" x={line.x} y={line.y}>{line.text}</text>
					{/each}
					<text class="lane" x={band.label.x} y={band.label.y}>{band.label.text}</text>
					{#each band.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/each}

			<!--
				only the frame that is not self explanatory; it stands outside the bands, so no edge reaches it
			-->
			{#if layout.legend.length}
				<g class="legend">
					{#each layout.legend as item (item.label.text)}
						<g class="node {item.territory}">
							<rect
								class="box"
								x={item.x}
								y={item.y}
								width={item.width}
								height={item.height}
							/>
							<text class="note" x={item.label.x} y={item.label.y}>
								{item.label.text}
							</text>
						</g>
					{/each}
				</g>
			{/if}
		</svg>
	</div>
	{#if caption?.length}
		<figcaption>
			<ul>
				{#each caption as point (point)}
					<li>{point}</li>
				{/each}
			</ul>
		</figcaption>
	{/if}
</figure>
