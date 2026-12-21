<script lang="ts">
	// the navigation of a page that sits in a set, once the pane beside it has folded away: the pane
	// behind a button on the left, and the way to the page either side on the right
	//
	// it is one component because the changelog and the documentation were doing the same job in two
	// shapes, a row of steps in one and a strip of names that scrolled sideways in the other; a reader
	// who learns it on a release should not have to learn it again on a chapter
	//
	// the arrows carry no name of their own and the page you are on stands between them, which is the
	// tightest this can be: two icons and one label rather than two labels
	import IconBack from '~icons/fluent/chevron-left-20-regular';
	import IconNext from '~icons/fluent/chevron-right-20-regular';
	import IconMenu from '~icons/fluent/navigation-20-regular';

	interface Step {
		href: string;
		label: string; // names the target, since the arrow itself says only the direction
	}

	interface Props {
		menu: string; // what the button opens, which is the title of the pane behind it
		expanded: boolean;
		onmenu: () => void;
		current: string; // the page you are on, between the two arrows
		before: Step | null;
		after: Step | null;
	}

	let { menu, expanded, onmenu, current, before, after }: Props = $props();
</script>

<button class="toggle" type="button" aria-expanded={expanded} onclick={onmenu}>
	<IconMenu aria-hidden="true" />
	<span>{menu}</span>
</button>

<nav class="steps" aria-label="Nearby pages">
	<!--  a missing step keeps its place rather than closing the gap, so the name between the arrows
	      does not jump sideways at the first page of the set and at the last  -->
	{#if before}
		<a href={before.href} aria-label={before.label}><IconBack aria-hidden="true" /></a>
	{:else}
		<span class="end" aria-hidden="true"><IconBack /></span>
	{/if}

	<span class="current">{current}</span>

	{#if after}
		<a href={after.href} aria-label={after.label}><IconNext aria-hidden="true" /></a>
	{:else}
		<span class="end" aria-hidden="true"><IconNext /></span>
	{/if}
</nav>

<style>
	.toggle {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: 8px;
		height: 32px;
		padding: 0 12px 0 8px;
		border: none;
		border-radius: var(--fds-control-corner-radius);
		background: none;
		color: var(--fds-text-primary);
		font-family: inherit;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
	}

	.steps {
		display: flex;
		flex: 0 1 auto;
		align-items: center;
		gap: 2px;
		min-width: 0;
	}

	.steps a,
	.end {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.toggle:hover,
	.steps a:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.steps a:hover :global(svg) {
		color: var(--fds-accent-text-primary);
	}

	.toggle:active,
	.steps a:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	/*  an icon in this row is drawn at 20 and sits a step back from the text beside it  */
	.toggle :global(svg),
	.steps :global(svg) {
		width: 20px;
		height: 20px;
		color: var(--fds-text-tertiary);
	}

	/*  the end of the set: the arrow stays, greyed, so the row keeps its shape  */
	.end {
		color: var(--fds-text-disabled);
	}

	/*  the name of the page between the arrows; it gives way before the arrows do, since an arrow that
	    is half a chevron wide is no longer a target  */
	.current {
		flex: 0 1 auto;
		min-width: 0;
		padding: 0 4px;
		overflow: hidden;
		color: var(--fds-text-primary);
		font-size: 14px;
		font-weight: 600;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
</style>
