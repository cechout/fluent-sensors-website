<script lang="ts">
	// a bracket diagram: rows of part and source, grouped by a brace that says what the group has in
	// common; used for the reach of the PawnIO driver
	import { type BracketData, layoutBracket } from '#lib/diagrams/bracket.ts';
	import '#lib/diagrams/diagrams.css';
	import type { DiagramStyle } from '#lib/diagrams/flow.ts';

	interface Props {
		data: BracketData;
		style?: DiagramStyle;
		caption?: string;
	}

	let { data, style = 'fluent', caption }: Props = $props();

	const id = $props.id();
	let layout = $derived(layoutBracket(data));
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

			{#each layout.groups as group, index (index)}
				<g class="group-block" class:accent={group.accent}>
					{#each group.labelLines as line (line.y)}
						<text class="group" x={line.x} y={line.y}>{line.text}</text>
					{/each}
					{#each group.noteLines as line (line.y)}
						<text class="note" x={line.x} y={line.y}>{line.text}</text>
					{/each}

					<path class="brace" d={group.brace} />

					{#each group.rows as row (row.label.y)}
						<text class="label" x={row.label.x} y={row.label.y}>{row.label.text}</text>
						{#if row.note}
							<text class="note" x={row.note.x} y={row.note.y}>{row.note.text}</text>
						{/if}
						{#if row.rule}
							<line
								class="row-rule"
								x1={row.rule.x1}
								y1={row.rule.y}
								x2={row.rule.x2}
								y2={row.rule.y}
							/>
						{/if}
					{/each}
				</g>
			{/each}
		</svg>
	</div>
	{#if caption}
		<figcaption>{caption}</figcaption>
	{/if}
</figure>
