<script lang="ts">
	// the bar at the top of every page: name, section links, the theme toggle and github
	// it floats over the page, so the hero glow shows through it
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { Button } from 'fluent-svelte';
	import IconDark from '~icons/fluent/weather-moon-24-regular';
	import IconLight from '~icons/fluent/weather-sunny-24-regular';
	import IconMenu from '~icons/fluent/navigation-20-regular';
	import IconGitHub from '~icons/simple-icons/github';
	import appIcon from '#lib/assets/icon.png';
	import { AppRepositoryUrl } from '#lib/releases.ts';
	import { applyTheme, readTheme, type ThemeChoice } from '#lib/theme.ts';

	// pages only; the site stopped being one page, so a jump mark inside the start page does not belong
	// in a bar whose job is which page you are on, and four of them next to two real pages read as the
	// same kind of thing
	// the sections of the start page lost nothing by it: the hero carries both download buttons and the
	// page scrolls
	const Links = [
		{ label: 'Documentation', href: '/docs/' },
		{ label: 'Changelog', href: '/changelog/' },
		{ label: 'Blog', href: '/blog/' }
	];

	// under the width where the three names fit beside the brand they move behind a button, since a bar
	// that simply drops its links leaves a page with no way out but the footer
	let menuOpen = $state(false);

	// a page that opens is the end of the menu; the address changing is the one signal that works for a
	// click, the back button and a link inside the menu alike
	$effect(() => {
		page.url.pathname;
		menuOpen = false;
	});

	// which of them you are on; a page under one of these counts as that one, so a chapter marks the
	// documentation and a release marks the changelog
	let here = $derived(page.url.pathname);
	const current = (href: string) => (here.startsWith(href) ? 'page' : undefined);

	// the toggle has two sides, light and dark; until it is clicked it shows what the system is on
	// the prerendered page cannot know that, so there dark stays null and neither side is marked
	const canRead = typeof matchMedia !== 'undefined';
	const SystemQuery = '(prefers-color-scheme: dark)';

	let choice = $state<ThemeChoice>('system');
	let systemDark = $state(canRead ? matchMedia(SystemQuery).matches : null);
	let dark = $derived(choice === 'system' ? systemDark : choice === 'dark');

	onMount(() => {
		choice = readTheme();

		// while no side is pinned the toggle follows the windows setting
		const system = matchMedia(SystemQuery);
		const onSystem = () => (systemDark = system.matches);
		system.addEventListener('change', onSystem);
		return () => system.removeEventListener('change', onSystem);
	});

	function choose(next: 'light' | 'dark') {
		choice = next;
		applyTheme(next);
	}
</script>

<header class="navbar">
	<nav aria-label="Main">
		<a class="brand" href="/">
			<img src={appIcon} alt="" width="24" height="24" />
			<span>Fluent Sensors</span>
		</a>

		<ul class="links">
			{#each Links as link (link.href)}
				<li><a href={link.href} aria-current={current(link.href)}>{link.label}</a></li>
			{/each}
		</ul>

		<div class="holder">
			<button
				class="menu"
				type="button"
				aria-label="Pages"
				aria-expanded={menuOpen}
				aria-controls="site-menu"
				onclick={() => (menuOpen = !menuOpen)}
			>
				<IconMenu aria-hidden="true" />
			</button>

			{#if menuOpen}
				<ul id="site-menu" class="sheet">
					{#each Links as link (link.href)}
						<li>
							<a href={link.href} aria-current={current(link.href)}>{link.label}</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		<span class="spacer"></span>

		<div class="theme" role="group" aria-label="Theme">
			<button
				type="button"
				aria-label="Light theme"
				aria-pressed={dark === false}
				onclick={() => choose('light')}
			>
				<IconLight />
			</button>
			<button
				type="button"
				aria-label="Dark theme"
				aria-pressed={dark === true}
				onclick={() => choose('dark')}
			>
				<IconDark />
			</button>
		</div>

		<span class="github">
			<Button variant="accent" href={AppRepositoryUrl} target="_blank" rel="noopener">
				<IconGitHub />GitHub
			</Button>
		</span>
	</nav>
	{#if menuOpen}
		<!--  light dismiss, the way the pane of a page closes: the page behind it and escape  -->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="scrim" onclick={() => (menuOpen = false)}></div>
	{/if}
</header>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape') menuOpen = false;
	}}
/>

<style>
	.navbar {
		position: sticky;
		top: 0;
		z-index: 100;
		background: color-mix(in srgb, var(--fds-solid-background-base) 72%, transparent);
		box-shadow: 0 1px 0 var(--fds-divider-stroke-default);
		backdrop-filter: blur(30px) saturate(1.25); /* acrylic */
	}

	nav {
		display: flex;
		box-sizing: border-box;
		align-items: center;
		gap: 4px;
		max-width: 1240px;
		height: var(--navbar-height);
		margin: 0 auto;
		padding: 0 24px;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-right: 16px;
		color: var(--fds-text-primary);
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
	}

	.links {
		display: flex;
		gap: 4px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* subtle buttons, like the links of a winui command bar */
	.links a {
		display: block;
		padding: 6px 12px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.links a:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	/*  the button that holds the pages while they do not fit; it is the icon of the pane buttons of the
	    documentation and the changelog, so one mark means one thing across the site  */
	.holder {
		display: none;
		position: relative;
		margin-left: 4px;
	}

	.menu {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		padding: 0;
		border: none;
		border-radius: var(--fds-control-corner-radius);
		background: none;
		color: var(--fds-text-primary);
		cursor: pointer;
	}

	.menu:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.menu:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	/*  while the sheet is open the button is under the dismiss layer, so it gets no hover and no press
	    of its own; it stays marked instead, the way a split button holds its look while its flyout is
	    out, rather than looking untouched next to the menu it is holding open  */
	.menu[aria-expanded='true'] {
		background: var(--fds-subtle-fill-secondary);
	}

	.menu :global(svg) {
		width: 20px;
		height: 20px;
	}

	/*  the pages under the button, on the surface fluent-svelte gives its own MenuFlyout: the lighter
	    solid fill rather than the one the page is on, the flyout stroke around it and the flyout
	    shadow under it, which together are what says this floats over the page
	    it was the acrylic of the bar before, which was the exact colour of the page behind it and had
	    no edge at all, so nothing about it read as a flyout  */
	.sheet {
		display: flex;
		position: absolute;
		z-index: 2;
		/*  the gap a flyout keeps from what opened it, centred on it  */
		top: calc(100% + 6px);
		left: 50%;
		transform: translateX(-50%);
		flex-direction: column;
		min-width: 180px;
		margin: 0;
		padding: 2px 0;
		border: 1px solid var(--fds-surface-stroke-flyout);
		border-radius: var(--fds-overlay-corner-radius);
		background-color: var(--fds-solid-background-quarternary);
		background-clip: padding-box;
		box-shadow: var(--fds-flyout-shadow);
		list-style: none;
	}

	/*  the spacing a MenuFlyoutItem keeps: 2px above and below and 4px to either side, which is what
	    holds the items apart and off the border
	    taller than the 28px of the control, since this menu is the one a narrow screen gets and a
	    finger is not a mouse pointer  */
	.sheet a {
		display: flex;
		align-items: center;
		height: 34px;
		margin: 2px 4px;
		padding: 0 12px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		font-size: var(--fds-body-font-size);
		line-height: 20px;
		text-decoration: none;
	}

	.sheet a:hover,
	.sheet a[aria-current='page'] {
		background: var(--fds-subtle-fill-secondary);
	}

	/*  the press: it was missing, so an item lit up under the pointer and then did nothing under it  */
	.sheet a:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	.sheet a[aria-current='page'] {
		font-weight: 600;
	}

	/*  a click anywhere closes the sheet, the bar it hangs from included: that click is spent on the
	    dismiss and does not reach what it landed on, which is how a flyout gives way in Windows
	    it covers the button too, so clicking that a second time closes what it opened
	    the backdrop filter of the bar makes the bar the frame a fixed child is placed in, so inset: 0
	    covered the bar alone; the two edges come from the bar, which is as wide as the page and stuck
	    to the top of the window, and only the height is taken from the window
	    the width is not 100vw: that counts the vertical scrollbar in, which made the page scroll
	    sideways by the width of one while the sheet was open  */
	.scrim {
		position: fixed;
		z-index: 1;
		top: 0;
		right: 0;
		left: 0;
		height: 100dvh;
	}

	/*  the page you are on, the way a navigation view marks its selected item: the plate it would get
	    under the pointer, kept, and the name a little heavier
	    the bar of chapters under this one marks with the accent rule of a pivot instead, so the two
	    never say the same thing in the same way  */
	.links a[aria-current='page'] {
		background: var(--fds-subtle-fill-secondary);
		font-weight: 600;
	}

	.links a:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	.spacer {
		flex: 1;
	}

	nav :global(svg) {
		width: 16px;
		height: 16px;
	}

	/* === the theme toggle === */

	/* two sides in one control, the way winui joins toggle buttons; the chosen one carries the accent */
	.theme {
		display: flex;
		overflow: hidden;
		border: 1px solid;
		border-color: var(--fds-control-border-default);
		border-radius: var(--fds-control-corner-radius);
		background-color: var(--fds-control-fill-default);
		background-clip: padding-box;
	}

	.theme button {
		display: grid;
		place-items: center;
		width: 32px;
		height: 30px;
		border: none;
		background: var(--fds-subtle-fill-transparent);
		color: var(--fds-text-primary);
		cursor: pointer;
	}

	.theme button:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.theme button:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	.theme button[aria-pressed='true'] {
		background: var(--fds-accent-default);
		color: var(--fds-text-on-accent-primary);
	}

	.theme button[aria-pressed='true']:hover {
		background: var(--fds-accent-secondary);
	}

	.theme button[aria-pressed='true']:active {
		background: var(--fds-accent-tertiary);
		color: var(--fds-text-on-accent-secondary);
	}

	.theme button:focus-visible {
		outline: 2px solid var(--fds-focus-stroke-outer);
		outline-offset: 1px;
	}

	.github {
		margin-left: 8px;
	}

	.github :global(svg) {
		margin-right: 8px;
	}

	@media (max-width: 720px) {
		nav {
			padding: 0 16px;
		}
	}

	/*  three names fit beside the brand, the theme and github down to 560; it was 720 while there were
	    six of them, which hid the whole navigation from a tablet downward
	    under that the bar keeps the brand and the two buttons, and the pages are in the footer  */
	@media (max-width: 560px) {
		.links {
			display: none;
		}

		.holder {
			display: block;
		}
	}

	@media (max-width: 400px) {
		.brand span {
			display: none;
		}
	}
</style>
