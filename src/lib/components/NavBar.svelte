<script lang="ts">
	// the bar at the top of every page: name, section links, the theme button and github
	// it floats over the page, so the hero glow shows through it
	import { onMount } from 'svelte';
	import { Button } from 'fluent-svelte';
	import IconDark from '~icons/fluent/weather-moon-24-regular';
	import IconLight from '~icons/fluent/weather-sunny-24-regular';
	import IconSystem from '~icons/fluent/desktop-24-regular';
	import IconGitHub from '~icons/simple-icons/github';
	import appIcon from '#lib/assets/icon.png';
	import { AppRepositoryUrl } from '#lib/releases.ts';
	import { applyTheme, readTheme, type ThemeChoice } from '#lib/theme.ts';

	const Links = [
		{ label: 'Features', href: '/#features' },
		{ label: 'Community', href: '/#community' },
		{ label: 'Download', href: '/#download' },
		{ label: 'Questions', href: '/#faq' }
	];

	const Themes = [
		{ value: 'system', label: 'System theme', icon: IconSystem },
		{ value: 'light', label: 'Light theme', icon: IconLight },
		{ value: 'dark', label: 'Dark theme', icon: IconDark }
	] as const;

	let theme = $state<ThemeChoice>('system');
	let current = $derived(Themes.find((item) => item.value === theme) ?? Themes[0]);
	let ThemeIcon = $derived(current.icon);

	onMount(() => (theme = readTheme()));

	// one button through the three choices: system, light, dark and round again
	function cycle() {
		const at = Themes.findIndex((item) => item.value === theme);
		const next = Themes[(at + 1) % Themes.length].value;
		theme = next;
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
				<li><a href={link.href}>{link.label}</a></li>
			{/each}
		</ul>

		<span class="spacer"></span>

		<!--  the icon is the current choice; system follows the windows setting  -->
		<button
			class="theme"
			type="button"
			aria-label="Theme: {current.label}"
			title={current.label}
			onclick={cycle}
		>
			<ThemeIcon />
		</button>

		<span class="github">
			<Button variant="accent" href={AppRepositoryUrl} target="_blank" rel="noopener">
				<IconGitHub />GitHub
			</Button>
		</span>
	</nav>
</header>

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

	/* the subtle icon button of winui: no border until the pointer is on it */
	.theme {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border: none;
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-subtle-fill-transparent);
		color: var(--fds-text-primary);
		cursor: pointer;
	}

	.theme:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.theme:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	.theme:focus-visible {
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

		.links {
			display: none;
		}
	}

	@media (max-width: 400px) {
		.brand span {
			display: none;
		}
	}
</style>
