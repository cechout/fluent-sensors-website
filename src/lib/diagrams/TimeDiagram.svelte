<script lang="ts">
	// a time diagram: rows on one time axis, the width of a block is how long it took
	// used for the cadence of the polling loop and for the anatomy of a single tick
	import '#lib/diagrams/diagrams.css';
	import type { DiagramStyle } from '#lib/diagrams/flow.ts';
	import { type TimeData, layoutTime } from '#lib/diagrams/time.ts';

	interface Props {
		data: TimeData;
		style?: DiagramStyle;
		caption?: string;
	}

	let { data, style = 'fluent', caption }: Props = $props();

	const id = $props.id();
	let layout = $derived(layoutTime(data));
</script>

<figure class="diagram {style}">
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

			{#each layout.rows as row (row.label.y)}
				<g class="time-row" class:accent={row.accent}>
					<text class="label" x={row.label.x} y={row.label.y}>{row.label.text}</text>

					{#each row.blocks as block (block.x)}
						<rect
							class={block.kind === 'read'
								? 'seg-read'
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

					{#each row.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}
				</g>
			{/each}
		</svg>
	</div>
	{#if caption}
		<figcaption>{caption}</figcaption>
	{/if}
</figure>
