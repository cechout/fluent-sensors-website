<script lang="ts">
	// a board diagram drawn from its data: the mainboard as the outline, the parts on a coarse grid, and
	// a spine through everything that only a kernel driver can reach
	// the whole drawing is svg with the site tokens, so it follows the theme switch and needs no script
	import { type BoardData, layoutBoard } from '#lib/diagrams/board.ts';
	import type { DiagramStyle } from '#lib/diagrams/style.ts';
	import '#lib/diagrams/diagrams.css';

	interface Props {
		data: BoardData;
		style?: DiagramStyle;
		caption?: string[]; // short points under the drawing, never prose
	}

	let { data, style = 'fluent', caption }: Props = $props();

	const id = $props.id();
	let layout = $derived(layoutBoard(data));
</script>

<figure class="diagram {style}" style="--rough: url(#{id}-rough)">
	<!--  scrolls sideways rather than shrinking the labels, on a screen narrower than the drawing  -->
	<div class="frame">
		<svg
			viewBox="0 0 {layout.width} {layout.height}"
			width={layout.width}
			height={layout.height}
			role="img"
			aria-label={data.title}
			aria-describedby="{id}-desc"
		>
			<!--
				the name is an attribute and not a title element; a title renders as a tooltip over the whole
				drawing, and a hover box is not what a drawing on a page is for
			-->
			<desc id="{id}-desc">{data.description}</desc>

			<defs>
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

			<!--  the board the parts sit on  -->
			<g class="outline">
				<rect
					class="board"
					x={layout.outline.x}
					y={layout.outline.y}
					width={layout.outline.width}
					height={layout.outline.height}
				/>
				<text class="lane" x={layout.outline.label.x} y={layout.outline.label.y}>
					{layout.outline.label.text}
				</text>
			</g>

			<!--  the spine runs under the parts, so it reads as the thing they all sit on  -->
			{#if layout.spine}
				<path class="spine" d={layout.spine} />
			{/if}

			{#each layout.parts as part (part.id)}
				<g
					class="node {part.reach === 'driver' ? 'kernel' : 'foreign'}"
					class:accent={part.reach === 'driver'}
				>
					<rect
						class="box"
						x={part.x}
						y={part.y}
						width={part.width}
						height={part.height}
					/>
					{#if part.slot}
						<!--  the connector of a part that plugs in rather than being soldered on  -->
						<line
							class="slot"
							x1={part.slot.x}
							y1={part.slot.y1}
							x2={part.slot.x}
							y2={part.slot.y2}
						/>
					{/if}
					{#each part.labelLines as line (line.y)}
						<text class="label" x={line.x} y={line.y}>{line.text}</text>
					{/each}
					{#each part.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/each}

			<!--  the legend is what the two frames mean  -->
			<g class="legend">
				<rect
					class="swatch driver"
					x={layout.legend.driver.x - 22}
					y={layout.legend.markY[0] - 4}
					width="14"
					height="10"
				/>
				<rect
					class="swatch api"
					x={layout.legend.api.x - 22}
					y={layout.legend.markY[1] - 4}
					width="14"
					height="10"
				/>
				<text class="note" x={layout.legend.driver.x} y={layout.legend.driver.y}>
					{layout.legend.driver.text}
				</text>
				<text class="note" x={layout.legend.api.x} y={layout.legend.api.y}>
					{layout.legend.api.text}
				</text>
			</g>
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
