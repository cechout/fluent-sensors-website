<script lang="ts">
	// the foot of every page: name, github and copyright, link columns, and the projects the app and the
	// site stand on
	import { IconButton } from 'fluent-svelte';
	import IconGitHub from '~icons/simple-icons/github';
	import appIcon from '#lib/assets/icon.png';
	import { AppRepositoryUrl } from '#lib/releases.ts';

	// the privacy policy joins the support column once its page exists
	const Columns = [
		{
			title: 'Pages',
			links: [
				{ label: 'Home', href: '/' },
				{ label: 'Features', href: '/#features' },
				{ label: 'Community', href: '/#community' },
				{ label: 'Download', href: '/#download' },
				{ label: 'Questions', href: '/#faq' }
			]
		},
		{
			title: 'Contribute',
			links: [
				{ label: 'Sponsor', href: 'https://github.com/sponsors/cechout' },
				{ label: 'Translate', href: 'https://crowdin.com/project/fluent-sensors' },
				{ label: 'Source code', href: AppRepositoryUrl }
			]
		},
		{
			title: 'Support',
			links: [
				{
					label: 'Report a bug',
					href: `${AppRepositoryUrl}/issues/new?template=bug_report.yml`
				},
				{ label: 'Request a feature', href: `${AppRepositoryUrl}/issues/new` },
				{ label: 'Release notes', href: `${AppRepositoryUrl}/releases` }
			]
		}
	];

	const Credits = [
		{
			text: 'Sensor readings by',
			label: 'LibreHardwareMonitor',
			href: 'https://github.com/LibreHardwareMonitor/LibreHardwareMonitor'
		},
		{ text: 'Hardware access through', label: 'PawnIO', href: 'https://pawnio.eu' },
		{
			text: 'Icons from',
			label: 'Fluent UI System Icons',
			href: 'https://github.com/microsoft/fluentui-system-icons'
		},
		{
			text: 'Controls from',
			label: 'fluent-svelte',
			href: 'https://github.com/tropicaaal/fluent-svelte'
		}
	];

	const isExternal = (href: string) => href.startsWith('http');
</script>

<footer>
	<div class="inner">
		<!--  name, github and copyright  -->
		<div class="about">
			<a class="brand" href="/">
				<img src={appIcon} alt="" width="40" height="40" />
				<span>Fluent Sensors</span>
			</a>
			<div class="social">
				<IconButton
					href={AppRepositoryUrl}
					target="_blank"
					rel="noopener"
					aria-label="Fluent Sensors on GitHub"
					title="GitHub"
				>
					<IconGitHub />
				</IconButton>
			</div>
			<p class="copyright">
				© 2026 Daniel Čech, <a href="{AppRepositoryUrl}/blob/main/LICENSE.txt">
					MIT License
				</a>
			</p>
		</div>

		<!--  link columns  -->
		<nav class="columns" aria-label="Footer">
			{#each Columns as column (column.title)}
				<div>
					<h2>{column.title}</h2>
					<ul>
						{#each column.links as link (link.label)}
							<li>
								<a
									href={link.href}
									target={isExternal(link.href) ? '_blank' : undefined}
									rel={isExternal(link.href) ? 'noopener' : undefined}
								>
									{link.label}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</nav>
	</div>

	<!--  credits  -->
	<!--  (the divider above them runs the full width, the list stays in the column)  -->
	<div class="credits-bar">
		<ul class="credits">
			{#each Credits as credit (credit.label)}
				<li>
					{credit.text}
					<a href={credit.href} target="_blank" rel="noopener">{credit.label}</a>
				</li>
			{/each}
		</ul>
	</div>
</footer>

<style>
	/* no gap above it: the last strip of the page runs into this line */
	footer {
		border-top: 1px solid var(--fds-divider-stroke-default);
		background: var(--fds-solid-background-secondary);
	}

	.inner {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 48px;
		max-width: 1240px;
		margin: 0 auto;
		padding: 56px 24px 40px;
		box-sizing: border-box;
	}

	/* --- about --- */

	.brand {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--fds-text-primary);
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 36px;
		text-decoration: none;
	}

	.social {
		display: flex;
		gap: 4px;
		margin-top: 16px;
		margin-left: -6px; /* the icon of the button lines up with the logo */
	}

	.social :global(svg) {
		width: 18px;
		height: 18px;
	}

	.copyright {
		margin: 16px 0 0;
		color: var(--fds-text-secondary);
	}

	/* --- columns --- */

	.columns {
		display: grid;
		grid-template-columns: repeat(3, minmax(140px, auto));
		gap: 48px;
	}

	h2 {
		margin: 0 0 16px;
		color: var(--fds-text-secondary);
		font-size: var(--fds-body-font-size);
		font-weight: 400;
		line-height: 20px;
	}

	.columns ul {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		color: var(--fds-accent-text-primary);
		text-decoration: none;
	}

	a:hover {
		text-decoration: underline;
	}

	/* --- credits --- */

	.credits-bar {
		border-top: 1px solid var(--fds-divider-stroke-default);
	}

	.credits {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 24px;
		max-width: 1240px;
		margin: 0 auto;
		padding: 16px 24px 32px;
		box-sizing: border-box;
		color: var(--fds-text-tertiary);
		font-size: var(--fds-caption-font-size);
		line-height: 16px;
		list-style: none;
	}

	@media (max-width: 720px) {
		.inner {
			padding: 40px 16px 32px;
		}

		.columns {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 32px;
			width: 100%;
		}

		.credits {
			padding: 16px 16px 32px;
		}
	}
</style>
