<script lang="ts">
	// the bar at the top of every page: name, section links, theme menu, github and a download button
	// it floats over the page, so the hero glow shows through it
	import { onMount } from 'svelte';
	import { Button, IconButton, MenuFlyout, MenuFlyoutItem } from 'fluent-svelte';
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
		{ value: 'system', label: 'Use system setting', icon: IconSystem },
		{ value: 'light', label: 'Light', icon: IconLight },
		{ value: 'dark', label: 'Dark', icon: IconDark }
	] as const;

	let theme = $state<ThemeChoice>('system');
	let ThemeIcon = $derived(Themes.find((t) => t.value === theme)?.icon ?? IconSystem);

	onMount(() => (theme = readTheme()));

	function choose(choice: ThemeChoice) {
		theme = choice;
		applyTheme(choice);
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

		<!--  theme menu  -->
		<!--  (the icon shows the current choice; system follows the windows setting)  -->
		<MenuFlyout placement="bottom" alignment="end">
			<IconButton aria-label="Theme" title="Theme"><ThemeIcon /></IconButton>
			<svelte:fragment slot="flyout">
				{#each Themes as item (item.value)}
					{@const Icon = item.icon}
					<MenuFlyoutItem
						selected={theme === item.value}
						onclick={() => choose(item.value)}
					>
						<Icon slot="icon" />
						{item.label}
					</MenuFlyoutItem>
				{/each}
			</svelte:fragment>
		</MenuFlyout>

		<IconButton
			href={AppRepositoryUrl}
			target="_blank"
			rel="noopener"
			aria-label="Fluent Sensors on GitHub"
			title="GitHub"
		>
			<IconGitHub />
		</IconButton>

		<span class="download"><Button variant="accent" href="/#download">Download</Button></span>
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
		align-items: center;
		gap: 4px;
		max-width: 1240px;
		height: var(--navbar-height);
		margin: 0 auto;
		padding: 0 24px;
		box-sizing: border-box;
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

	.download {
		margin-left: 8px;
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
