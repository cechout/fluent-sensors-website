<script lang="ts">
	// the way to the page before and after this one, a card each; the whole card leads on, like the
	// cards on the blog page
	import IconBack from '~icons/fluent/chevron-left-20-regular';
	import IconChevron from '~icons/fluent/chevron-right-20-regular';

	interface Step {
		href: string;
		caption: string; // what the step is, release before or newer post
		label: string;
	}

	interface Props {
		label: string; // for the navigation landmark
		before: Step | null;
		after: Step | null;
	}

	let { label, before, after }: Props = $props();
</script>

<nav class="pager" aria-label={label}>
	{#if before}
		<a class="step" href={before.href}>
			<IconBack />
			<span>
				<span class="caption">{before.caption}</span><strong>{before.label}</strong>
			</span>
		</a>
	{/if}
	{#if after}
		<a class="step after" href={after.href}>
			<span><span class="caption">{after.caption}</span><strong>{after.label}</strong></span>
			<IconChevron />
		</a>
	{/if}
</nav>

<style>
	.pager {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
		margin-top: 48px;
	}

	.step {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 16px 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.step:hover {
		background: var(--fds-card-background-secondary);
	}

	.step > span {
		display: grid;
		flex: 1;
	}

	.after {
		grid-column: 2;
		text-align: right;
	}

	.step :global(svg) {
		flex: none;
		width: 20px;
		height: 20px;
		color: var(--fds-text-tertiary);
	}

	.step:hover :global(svg) {
		color: var(--fds-accent-text-primary);
	}

	.caption {
		color: var(--fds-text-tertiary);
	}

	strong {
		font-size: var(--fds-body-large-font-size);
		font-weight: 600;
		line-height: 24px;
	}
</style>
