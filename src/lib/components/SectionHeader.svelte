<script lang="ts">
	// the head of a section on the one-pager: a tag, a large headline and a lead, in one of the design
	// variants (a centered pill, a centered icon tile, or left with the lead beside)
	import type { Component, Snippet } from 'svelte';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		tag: string;
		title: string;
		id: string; // of the headline, for aria-labelledby on the section
		icon?: Component;
		children?: Snippet; // the lead
	}

	let { tag, title, id, icon: Icon, children }: Props = $props();
</script>

<header class={variants.sectionHeader}>
	{#if variants.sectionHeader === 'icon' && Icon}
		<span class="icon-tile"><Icon /></span>
	{/if}

	<div class="heading">
		<span class="tag" class:pill={variants.sectionHeader === 'pill'}>
			{#if variants.sectionHeader === 'split' && Icon}<Icon />{/if}{tag}
		</span>
		<h2 {id}>{title}</h2>
	</div>

	{#if children}
		<p class="lead">{@render children()}</p>
	{/if}
</header>

<style>
	header {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 40px;
		text-align: center;
	}

	.heading {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	/* the centered variant wears the shared pill, with the border of a standard winui button */
	.tag {
		margin-bottom: 12px;
		color: var(--fds-text-secondary);
		font-weight: 600;
	}

	.tag.pill {
		padding-right: 15px;
		padding-left: 15px;
	}

	h2 {
		max-width: 760px;
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-large-font-size);
		font-weight: 600;
		line-height: 52px; /* title large ramp of winui, 40 over 52 */
		text-wrap: balance;
	}

	.lead {
		max-width: 600px;
		margin: 12px 0 0;
		color: var(--fds-text-secondary);
		font-size: var(--fds-body-large-font-size);
		line-height: 26px;
		text-wrap: balance;
	}

	.lead :global(a) {
		color: var(--fds-accent-text-primary);
	}

	/* === icon === */

	/* an icon tile like the page headers of windows settings, the tag as an accent label below it */
	.icon-tile {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		margin-bottom: 16px;
		border: 1px solid color-mix(in srgb, var(--fds-accent-default) 30%, transparent);
		border-radius: 12px;
		background: linear-gradient(
			135deg,
			color-mix(in srgb, var(--fds-accent-default) 18%, transparent),
			color-mix(in srgb, #44b248 14%, transparent)
		);
		color: var(--fds-accent-text-primary);
	}

	.icon-tile :global(svg) {
		width: 28px;
		height: 28px;
	}

	.icon .tag {
		margin-bottom: 4px;
		color: var(--fds-accent-text-primary);
	}

	/* === split === */

	/* headline on the left, the lead beside it on the right, both on one baseline at the bottom */
	.split {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		align-items: end;
		gap: 16px 48px;
		text-align: left;
	}

	.split .heading {
		align-items: flex-start;
	}

	.split .tag {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 8px;
		color: var(--fds-accent-text-primary);
	}

	.split .tag :global(svg) {
		width: 20px;
		height: 20px;
	}

	.split .lead {
		margin: 0;
		padding-bottom: 6px;
		text-wrap: pretty;
	}

	@media (max-width: 900px) {
		.split {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 600px) {
		header {
			margin-bottom: 32px;
		}

		h2 {
			font-size: var(--fds-title-font-size);
			line-height: 36px; /* title ramp of winui, 28 over 36 */
		}

		.lead {
			font-size: var(--fds-body-font-size);
			line-height: 22px;
		}
	}
</style>
