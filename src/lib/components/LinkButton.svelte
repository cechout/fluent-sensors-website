<script lang="ts">
	// a link that says where it goes: an arrow while it stays on the site, the open glyph when it
	// leaves it; the shape is a design variant
	// the glyph follows the address, so a link that moves onto a page of this site later changes by
	// itself
	import type { Snippet } from 'svelte';
	import IconInside from '~icons/fluent/arrow-right-16-regular';
	import IconOutside from '~icons/fluent/open-16-regular';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		href: string;
		children: Snippet;
	}

	let { href, children }: Props = $props();

	let outside = $derived(!href.startsWith('/') && !href.startsWith('#'));
</script>

<a
	class="link style-{variants.linkStyle}"
	class:outside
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
	.link {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--fds-accent-text-primary);
		font-weight: 600;
		text-decoration: none;
	}

	.link :global(svg) {
		width: 16px;
		height: 16px;
	}

	.link:focus-visible {
		outline: 2px solid var(--fds-focus-stroke-outer);
		outline-offset: 1px;
	}

	/* text and glyph, nothing behind them; the arrow steps forward under the pointer */
	.style-plain:hover {
		text-decoration: underline;
	}

	.style-plain:not(.outside) :global(svg) {
		transition: transform 167ms; /* fast duration of winui */
	}

	.style-plain:not(.outside):hover :global(svg) {
		transform: translateX(3px);
	}

	/* the hyperlink button of winui: a plate that fills under the pointer, pulled back by its own
	   padding so the text keeps the line it sits on */
	.style-plate {
		margin-left: -11px;
		padding: 5px 11px 7px;
		border-radius: var(--fds-control-corner-radius);
	}

	.style-plate:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.style-plate:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-accent-text-secondary);
	}
</style>
