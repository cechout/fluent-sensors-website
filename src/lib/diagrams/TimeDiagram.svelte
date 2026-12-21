<script lang="ts">
	// a time diagram: rows on one time axis, the width of a block is how long it took
	// used for the cadence of the polling loop and for the anatomy of a single tick
	import '#lib/diagrams/diagrams.css';
	import { Bleed, type DiagramStyle } from '#lib/diagrams/style.ts';
	import { type TimeData, layoutTime } from '#lib/diagrams/time.ts';

	interface Props {
		data: TimeData;
		style?: DiagramStyle;
		caption?: string[]; // short points under the drawing, never prose
		description: string; // what a reader who cannot see the drawing is told in its place
	}

	let { data, style = 'fluent', caption, description }: Props = $props();

	const id = $props.id();
	let layout = $derived(layoutTime(data, style));
</script>

<figure class="diagram {style}" style="--bleed: {Bleed}px">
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

			<!--  the moments every row is measured against, drawn once behind all of them  -->
			{#if layout.axis}
				{#each layout.axis.grid as line (line.x)}
					<line class="grid-line" x1={line.x} y1={line.y1} x2={line.x} y2={line.y2} />
				{/each}
			{/if}

			{#each layout.rows as row (row.label.y)}
				<g class="time-row" class:accent={row.accent}>
					<!--  the name of the row, the same heading a band of a stacked drawing carries  -->
					<g class="band">
						<rect
							class="band-mark"
							x={row.mark.x}
							y={row.mark.y}
							width={row.mark.width}
							height={row.mark.height}
						/>
						<text class="lane" x={row.label.x} y={row.label.y}>{row.label.text}</text>
					</g>

					{#each row.blocks as block (block.x)}
						<rect
							class={block.kind === 'read'
								? 'seg-read'
								: block.kind === 'hold'
									? 'seg-hold'
									: block.kind === 'wait'
										? 'seg-wait'
										: 'tick'}
							x={block.x}
							y={row.barTop}
							width={block.width}
							height="22"
						/>
						{#if block.label}
							<text class="mark-label" x={block.label.x} y={block.label.y}>
								{block.label.text}
							</text>
						{/if}
					{/each}

					{#each row.marks as mark (mark.x)}
						<line class="mark" x1={mark.x} y1={mark.y1} x2={mark.x} y2={mark.y2} />
						<text class="mark-label" x={mark.label.x} y={mark.label.y}>
							{mark.label.text}
						</text>
					{/each}

					{#if row.span}
						<!--  the measured span, with a tick at each end  -->
						<line
							class="span"
							x1={row.span.x1}
							y1={row.span.y}
							x2={row.span.x2}
							y2={row.span.y}
						/>
						<line
							class="span"
							x1={row.span.x1}
							y1={row.span.y - 4}
							x2={row.span.x1}
							y2={row.span.y + 4}
						/>
						<line
							class="span"
							x1={row.span.x2}
							y1={row.span.y - 4}
							x2={row.span.x2}
							y2={row.span.y + 4}
						/>
						<text class="span-label" x={row.span.label.x} y={row.span.label.y}>
							{row.span.label.text}
						</text>
					{/if}

					<!--  a bracket measures the distance between two moments of this row  -->
					{#each row.brackets as bracket (bracket.x1 + ':' + bracket.y)}
						<g class="bracket" class:error={bracket.error}>
							<line
								class="span"
								x1={bracket.x1}
								y1={bracket.y}
								x2={bracket.x2}
								y2={bracket.y}
							/>
							<line
								class="span"
								x1={bracket.x1}
								y1={bracket.y - 4}
								x2={bracket.x1}
								y2={bracket.y + 4}
							/>
							<line
								class="span"
								x1={bracket.x2}
								y1={bracket.y - 4}
								x2={bracket.x2}
								y2={bracket.y + 4}
							/>
							<text class="span-label" x={bracket.label.x} y={bracket.label.y}>
								{bracket.label.text}
							</text>
						</g>
					{/each}

					{#each row.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/each}

			<!--  the time axis under the rows  -->
			{#if layout.axis}
				<g class="axis">
					<line
						class="line"
						x1={layout.axis.x1}
						y1={layout.axis.y}
						x2={layout.axis.x2}
						y2={layout.axis.y}
					/>
					{#each layout.axis.ticks as tick (tick.x)}
						<line
							class="line"
							x1={tick.x}
							y1={layout.axis.y}
							x2={tick.x}
							y2={layout.axis.y + 5}
						/>
						<text class="axis-label" x={tick.label.x} y={tick.label.y}>
							{tick.label.text}
						</text>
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
