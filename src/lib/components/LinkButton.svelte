<script lang="ts">
	// a link that says where it goes: the chevron on this site, the open glyph when it leaves it
	// the shape is the hyperlink button of winui, a plate that fills under the pointer; inside a
	// sentence the plate hugs the word and takes no room of its own
	import type { Snippet } from 'svelte';
	import IconOutside from '~icons/fluent/open-16-regular';
	import IconInside from '~icons/fluent/chevron-right-16-regular';
	import { leavesSite } from '#lib/links.ts';

	interface Props {
		href: string;
		inline?: boolean; // in running text rather than on a line of its own
		children: Snippet;
	}

	let { href, inline = false, children }: Props = $props();

	let outside = $derived(leavesSite(href));
</script>

<a
	class="link"
	class:inline
	{href}
	target={outside ? '_blank' : undefined}
	rel={outside ? 'noopener' : undefined}
>
	{@render children()}
	{#if outside}
		<IconOutside />
	{:else}
		<IconInside />
	{/if}
</a>

<style>
	/* pulled back by its own padding, so the text keeps the line it sits on */
	.link {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin-left: -12px;
		padding: 5px 12px 7px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-accent-text-primary);
		font-weight: 600;
		text-decoration: none;
	}

	.link :global(svg) {
		flex: none;
		width: 16px;
		height: 16px;
	}

	/* inside a sentence the padding is taken back on every side, so the line keeps its height and the
	   words around it keep their places; the weight is the one of the sentence */
	.inline {
		gap: 3px;
		margin: -2px -4px;
		padding: 2px 4px;
		font-weight: inherit;
	}

	.inline :global(svg) {
		width: 1em;
		height: 1em;
	}

	.link:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.link:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-accent-text-secondary);
	}

	.link:focus-visible {
		outline: 2px solid var(--fds-focus-stroke-outer);
		outline-offset: 1px;
	}
</style>
