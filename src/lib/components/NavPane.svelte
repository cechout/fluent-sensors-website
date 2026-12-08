<script lang="ts">
	// the side navigation of a page that sits in a set, as the navigation view of winui handles a narrow
	// window: the pane is never dropped, only folded to a menu button that opens it over the text
	//
	// the thresholds are the ones winui ships, 1008 for the expanded pane and 641 for a compact one; a
	// pane of words cannot shrink to a strip of icons, so the compact step falls together with the
	// minimal one and there are two states rather than three
	import IconDismiss from '~icons/fluent/dismiss-20-regular';
	import IconMenu from '~icons/fluent/navigation-20-regular';
	import type { Snippet } from 'svelte';

	interface Props {
		label: string; // names the landmark, read in place of the pane
		title: string; // the heading over the list, and the label of the menu button
		offset?: string; // sticky chrome standing between the navbar and the pane
		children: Snippet;
	}

	let { label, title, offset = '0px', children }: Props = $props();

	let open = $state(false);

	// a window that grows past the threshold shows the pane in place, so the overlay state has to go
	// with it; otherwise the page would stay locked behind a pane nobody can see
	$effect(() => {
		const expanded = window.matchMedia('(min-width: 1008px)');
		const sync = () => {
			if (expanded.matches) open = false;
		};
		expanded.addEventListener('change', sync);
		sync();
		return () => expanded.removeEventListener('change', sync);
	});

	// following a link is what the pane is for, and it has done its job once one is followed
	function closeOnLink(event: MouseEvent) {
		if ((event.target as Element | null)?.closest('a')) open = false;
	}
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape') open = false;
	}}
/>

<nav class="pane" class:open aria-label={label} style="--offset: {offset}">
	<button class="toggle" type="button" aria-expanded={open} onclick={() => (open = true)}>
		<IconMenu aria-hidden="true" />
		<span>{title}</span>
	</button>

	<!--
		light dismiss: the pane is closed by the page behind it, by escape and by the button in its head,
		so a pointer, a key and a reader each have a way out
	-->
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="scrim" onclick={() => (open = false)}></div>

	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="list" onclick={closeOnLink}>
		<div class="head">
			<span class="head-title">{title}</span>
			<button class="close" type="button" onclick={() => (open = false)}>
				<IconDismiss aria-hidden="true" />
				<span class="sr">Close</span>
			</button>
		</div>
		{@render children()}
	</div>
</nav>

<style>
	/* === expanded: the pane stands beside the text === */

	/* stays in view while the text scrolls, and scrolls itself once the list outgrows the window */
	.pane {
		position: sticky;
		top: calc(var(--navbar-height) + var(--offset) + 24px);
		align-self: start;
		max-height: calc(100vh - var(--navbar-height) - var(--offset) - 48px);
		overflow-y: auto;
	}

	.toggle,
	.scrim,
	.close {
		display: none;
	}

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 6px 0 8px 12px;
	}

	.head-title {
		color: var(--fds-text-secondary);
		font-weight: 600;
	}

	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* === folded: the pane lies over the text, opened from the menu button === */

	@media (max-width: 1007px) {
		.pane {
			position: static;
			max-height: none;
			overflow: visible;
		}

		/* the hamburger of a minimal navigation view, in the compact control height */
		.toggle {
			display: inline-flex;
			align-items: center;
			gap: 8px;
			height: 32px;
			padding: 0 12px 0 8px;
			border: 1px solid var(--fds-control-stroke-default);
			border-radius: var(--fds-control-corner-radius);
			background: var(--fds-control-fill-default);
			color: var(--fds-text-primary);
			font-family: inherit;
			font-size: 14px;
			font-weight: 600;
			cursor: pointer;
		}

		.toggle:hover {
			background: var(--fds-control-fill-secondary);
		}

		.toggle:active {
			background: var(--fds-control-fill-tertiary);
			color: var(--fds-text-secondary);
		}

		/*  the pane and the dim under it start where the sticky bars end: the navigation of the site
		    stays readable while the pane of the page lies over its text  */
		.scrim {
			display: block;
			position: fixed;
			z-index: 20;
			top: calc(var(--navbar-height) + var(--offset));
			right: 0;
			bottom: 0;
			left: 0;
			opacity: 0;
			background: var(--fds-solid-background-base);
			pointer-events: none;
			transition: opacity 0.2s ease;
		}

		.pane.open .scrim {
			opacity: 0.6;
			pointer-events: auto;
		}

		.list {
			display: flex;
			z-index: 21;
			position: fixed;
			top: calc(var(--navbar-height) + var(--offset));
			bottom: 0;
			left: 0;
			flex-direction: column;
			width: min(300px, 86vw);
			padding: 16px 12px;
			overflow-y: auto;
			overscroll-behavior: contain;
			transform: translateX(-100%);
			visibility: hidden;
			border-right: 1px solid var(--fds-surface-stroke-flyout);
			background: var(--fds-solid-background-tertiary);
			box-shadow: var(--fds-flyout-shadow);
			transition:
				transform 0.2s ease,
				visibility 0.2s;
		}

		.pane.open .list {
			transform: none;
			visibility: visible;
		}

		.head {
			margin: 0 0 12px 12px;
		}

		.close {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			width: 32px;
			height: 32px;
			border: none;
			border-radius: var(--fds-control-corner-radius);
			background: none;
			color: var(--fds-text-primary);
			cursor: pointer;
		}

		.close:hover {
			background: var(--fds-subtle-fill-secondary);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.scrim,
		.list {
			transition: none;
		}
	}
</style>
