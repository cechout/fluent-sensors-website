<script lang="ts">
	// the side navigation of a page that sits in a set, the way a navigation view of winui lists the
	// pages next door: beside the text while there is room beside it, and once the text takes the whole
	// row either over the text, opened from the bar of the page, or away where that bar leads everywhere
	// the list leads anyway
	//
	// the threshold is the one winui ships for an expanded pane, 1008; a pane of words cannot shrink to
	// a strip of icons, so nothing stands between the two states
	import IconDismiss from '~icons/fluent/dismiss-20-regular';

	interface Item {
		href: string;
		label: string;
		sub?: string; // a second column, the month of a release
		current?: boolean; // the page the reader is on
		// how far inside the entries above it stands: 1 for a section of the open chapter or a part of the
		// section over it, 2 for a part of a section once the chapters are in the list as well
		depth?: number;
	}

	interface Props {
		label: string; // names the landmark, read in place of the pane
		title: string; // the heading over the list
		items: Item[];
		offset?: string; // the sticky chrome standing between the navbar and the pane
		fold?: 'over' | 'away'; // where the pane goes once the text takes the whole row
		open?: boolean; // over the text: the bar of the page opens it, the pane itself closes it
	}

	let {
		label,
		title,
		items,
		offset = '0px',
		fold = 'over',
		open = $bindable(false)
	}: Props = $props();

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
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape') open = false;
	}}
/>

<nav
	class="pane"
	class:open
	class:away={fold === 'away'}
	aria-label={label}
	style="--offset: {offset}"
>
	{#if fold === 'over'}
		<!--
			light dismiss: the pane is closed by the page behind it, by escape and by the button in its
			head, so a pointer, a key and a reader each have a way out
		-->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="scrim" onclick={() => (open = false)}></div>
	{/if}

	<div class="list">
		<div class="head">
			<span class="head-title">{title}</span>
			{#if fold === 'over'}
				<button
					class="close"
					type="button"
					aria-label="Close"
					onclick={() => (open = false)}
				>
					<IconDismiss aria-hidden="true" />
				</button>
			{/if}
		</div>

		<ol>
			{#each items as item (item.href)}
				<li>
					<!--  following a link is what the pane is for, and it has done its job once one is  -->
					<a
						href={item.href}
						class:inside={item.depth}
						style:--depth={item.depth || null}
						aria-current={item.current ? 'page' : undefined}
						onclick={() => (open = false)}
					>
						<span class="lead">{item.label}</span>
						{#if item.sub}
							<span class="sub">{item.sub}</span>
						{/if}
					</a>
				</li>
			{/each}
		</ol>
	</div>
</nav>

<style>
	/* === beside the text === */

	/* stays in view while the text scrolls, and scrolls itself once the list outgrows the window */
	.pane {
		position: sticky;
		top: calc(var(--navbar-height) + var(--offset) + 24px);
		align-self: start;
		max-height: calc(100vh - var(--navbar-height) - var(--offset) - 48px);
		overflow-y: auto;
	}

	.scrim,
	.close {
		display: none;
	}

	/* no margin above it: the pane begins on the line the text beside it begins on */
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 0 8px 12px;
	}

	.head-title {
		color: var(--fds-text-secondary);
		font-size: 14px;
		font-weight: 600;
		line-height: 20px;
	}

	/* === the list === */

	ol {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* an item of the navigation view in its compact height: quiet until the pointer comes, the open page
	   on a fill of its own with a short pill of the accent at its left edge */
	a {
		display: flex;
		position: relative;
		align-items: center;
		gap: 8px;
		/*  the compact item height of a navigation view, 32, and more only once a label wraps  */
		padding: 6px 12px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		font-size: 14px;
		/*  the body ramp of winui, 14 over 20, the way its navigation sets it  */
		line-height: 20px;
		text-decoration: none;
	}

	a:hover,
	a[aria-current='page'] {
		background: var(--fds-subtle-fill-secondary);
	}

	a:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	a[aria-current='page']::before {
		position: absolute;
		top: 50%;
		left: 0;
		width: 3px;
		height: 16px;
		margin-top: -8px;
		border-radius: 2px;
		background: var(--fds-accent-default);
		content: '';
	}

	/*  a place inside the entry over it: set in from the chapter it belongs to and a step back in
	    colour, so the list reads as chapters with the open one opened rather than as one flat run  */
	a.inside {
		padding-left: calc(12px + 16px * var(--depth));
		color: var(--fds-text-secondary);
	}

	/*  the label keeps a column of its own, so the months beside the versions line up  */
	.lead {
		min-width: 44px;
	}

	.sub {
		color: var(--fds-text-tertiary);
	}

	/* === folded === */

	@media (max-width: 1007px) {
		.pane {
			position: static;
			max-height: none;
			overflow: visible;
		}

		/*  away: the bar of the page leads everywhere this list leads, so the list leaves with the row  */
		.pane.away {
			display: none;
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
