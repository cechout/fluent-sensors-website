<script lang="ts">
	// the head of a section on the one-pager: a pill tag, a large headline and a lead, centered
	import type { Snippet } from 'svelte';

	interface Props {
		tag: string;
		title: string;
		id: string; // of the headline, for aria-labelledby on the section
		heading?: 'h1' | 'h2'; // h1 where the section is the whole page
		children?: Snippet; // the lead
	}

	let { tag, title, id, heading = 'h2', children }: Props = $props();
</script>

<header>
	<span class="tag pill">{tag}</span>
	<svelte:element this={heading} class="title" {id}>{title}</svelte:element>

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

	/* the shared pill, with the border of a standard winui button */
	.tag {
		margin-bottom: 12px;
		padding-right: 15px;
		padding-left: 15px;
		color: var(--fds-text-secondary);
		font-weight: 600;
	}

	.title {
		max-width: 760px;
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--title-section);
		font-weight: 600;
		line-height: var(--title-section-line);
		text-wrap: balance;
	}

	.lead {
		max-width: 600px;
		margin: 12px 0 0;
		color: var(--fds-text-secondary);
		font-size: var(--text-read);
		line-height: var(--text-read-line);
		text-wrap: balance;
	}

	.lead :global(a) {
		color: var(--fds-accent-text-primary);
	}

	@media (max-width: 600px) {
		header {
			margin-bottom: 32px;
		}

		.title {
			font-size: var(--fds-title-font-size);
			line-height: 36px; /* title ramp of winui, 28 over 36 */
		}
	}
</style>
