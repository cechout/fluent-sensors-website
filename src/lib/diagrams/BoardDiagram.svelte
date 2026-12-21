<script lang="ts">
	// a board diagram drawn from its data: the mainboard as the outline, the parts on a coarse grid, and
	// a rail under everything that only a kernel driver can reach
	// the whole drawing is svg with the site tokens, so it follows the theme switch and needs no script
	import { type BoardData, layoutBoard } from '#lib/diagrams/board.ts';
	import { Bleed, type DiagramStyle } from '#lib/diagrams/style.ts';
	import '#lib/diagrams/diagrams.css';

	interface Props {
		data: BoardData;
		style?: DiagramStyle;
		caption?: string[]; // short points under the drawing, never prose
		description: string; // what a reader who cannot see the drawing is told in its place
	}

	let { data, style = 'fluent', caption, description }: Props = $props();

	const id = $props.id();
	let layout = $derived(layoutBoard(data, style));
</script>

<figure class="diagram {style}" style="--bleed: {Bleed}px; --rough: url(#{id}-rough)">
	<!--  scrolls sideways rather than shrinking the labels, on a screen narrower than the drawing  -->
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

			<!--  the board the parts sit on  -->
			<g class="outline">
				<rect
					class="board"
					x={layout.outline.x}
					y={layout.outline.y}
					width={layout.outline.width}
					height={layout.outline.height}
				/>
				<text class="region" x={layout.outline.label.x} y={layout.outline.label.y}>
					{layout.outline.label.text}
				</text>
			</g>

			<!--
				the rail the three parts hang off, with a stub down from each of them; it is the one place
				the drawing says what only a kernel driver can reach
			-->
			{#if layout.rail}
				<g class="driver-rail">
					{#each layout.rail.stubs as stub (stub.x)}
						<line class="stub" x1={stub.x} y1={stub.y1} x2={stub.x} y2={stub.y2} />
					{/each}
					<line
						class="line"
						x1={layout.rail.x1}
						y1={layout.rail.y}
						x2={layout.rail.x2}
						y2={layout.rail.y}
					/>
					{#each layout.rail.labelLines as line (line.y)}
						<text class="note rail-note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/if}

			{#each layout.parts as part (part.id)}
				<!--  every part here is hardware; the rail says which of them needs the driver  -->
				<g class="node hardware">
					{#if part.lead}
						<!--  what hangs off the board is joined to it, at a port on the edge it hangs off  -->
						<g class="hangs">
							<line
								class="lead"
								x1={part.lead.x}
								y1={part.lead.y1}
								x2={part.lead.x}
								y2={part.lead.y2}
							/>
							<circle
								class="port"
								cx={part.lead.x}
								cy={part.lead.y2}
								r={layout.portRadius}
							/>
						</g>
					{/if}
					{#if part.socket}
						<!--  a part that plugs in stands in a socket; a soldered one stands on nothing  -->
						<rect
							class="socket"
							x={part.socket.x}
							y={part.socket.y}
							width={part.socket.width}
							height={part.socket.height}
						/>
					{/if}
					<rect
						class="box"
						x={part.x}
						y={part.y}
						width={part.width}
						height={part.height}
					/>
					{#each part.labelLines as line (line.y)}
						<text class="label" x={line.x} y={line.y}>{line.text}</text>
					{/each}
					{#each part.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/each}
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
