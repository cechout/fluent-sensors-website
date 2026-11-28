<script lang="ts">
	// links, license and the projects the app and the site stand on
	import { AppRepositoryUrl } from '#lib/releases.ts';
</script>

<footer>
	<!--  links  -->
	<!--  (the privacy policy joins once its page exists)  -->
	<nav aria-label="Links">
		<a href={AppRepositoryUrl} target="_blank" rel="noopener">GitHub</a>
		<a href="{AppRepositoryUrl}/issues" target="_blank" rel="noopener">Feedback</a>
		<a href="{AppRepositoryUrl}/blob/main/LICENSE.txt" target="_blank" rel="noopener">
			MIT License
		</a>
	</nav>

	<!--  credits  -->
	<p>
		Sensor readings by
		<a
			href="https://github.com/LibreHardwareMonitor/LibreHardwareMonitor"
			target="_blank"
			rel="noopener"
		>
			LibreHardwareMonitor
		</a>, hardware access through
		<a href="https://pawnio.eu" target="_blank" rel="noopener">PawnIO</a>. Icons from
		<a href="https://github.com/microsoft/fluentui-system-icons" target="_blank" rel="noopener">
			Fluent UI System Icons
		</a>, controls from
		<a href="https://github.com/tropicaaal/fluent-svelte" target="_blank" rel="noopener">
			fluent-svelte
		</a>.
	</p>
	<p>© 2026 Daniel Čech</p>
</footer>

<style>
	footer {
		display: flex;
		flex-direction: column;
		gap: 8px;
		max-width: 1120px;
		margin: 96px auto 0;
		padding: 24px 24px 48px;
		border-top: 1px solid var(--fds-divider-stroke-default);
		color: var(--fds-text-secondary);
		font-size: var(--fds-caption-font-size);
		line-height: 16px;
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
		font-size: var(--fds-body-font-size);
		line-height: 20px;
	}

	p {
		margin: 0;
	}

	a {
		color: var(--fds-accent-text-primary);
	}

	@media (max-width: 600px) {
		footer {
			margin-top: 64px;
			padding: 24px 16px 40px;
		}
	}
</style>
