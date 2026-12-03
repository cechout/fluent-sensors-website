<script lang="ts">
	// the head of a page that sits under another: the breadcrumb bar of windows settings in the title
	// size, the parent a step quieter and coming up under the pointer
	import IconChevron from '~icons/fluent/chevron-right-20-regular';

	interface Props {
		parent: { label: string; href: string };
		title: string;
	}

	let { parent, title }: Props = $props();
</script>

<h1 class="crumbs">
	<a href={parent.href}>{parent.label}</a>
	<IconChevron aria-hidden="true" />
	<span>{title}</span>
</h1>

<style>
	.crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 8px;
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--title-page);
		font-weight: 600;
		line-height: var(--title-page-line);
	}

	@media (max-width: 600px) {
		.crumbs {
			font-size: var(--fds-title-font-size);
			line-height: 36px;
		}
	}

	a {
		color: var(--fds-text-secondary);
		text-decoration: none;
	}

	a:hover {
		color: var(--fds-text-primary);
	}

	a:active {
		color: var(--fds-text-tertiary);
	}

	.crumbs :global(svg) {
		width: 20px;
		height: 20px;
		color: var(--fds-text-tertiary);
	}
</style>
