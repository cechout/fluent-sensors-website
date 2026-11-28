// the releases of the app, read from github at build time; the visitors browser never calls github

// === constants ===

export const AppRepository = 'cechout/fluent-sensors';
export const AppRepositoryUrl = `https://github.com/${AppRepository}`;
export const StoreUrl = 'https://apps.microsoft.com/detail/9PK7F87MWXKF';

// the installer keeps its name across releases, the in-app updater depends on it
export const InstallerUrl = `${AppRepositoryUrl}/releases/latest/download/FluentSensors_Installer.exe`;

// === release loader ===

export interface ReleaseAsset {
	url: string;
	size: number; // in bytes
}

export interface LatestRelease {
	version: string; // without the leading v
	publishedAt: string;
	url: string;
	installer?: ReleaseAsset;
	portable?: ReleaseAsset;
}

interface GitHubRelease {
	tag_name: string;
	published_at: string;
	html_url: string;
	assets: { name: string; browser_download_url: string; size: number }[];
}

// the newest published release; drafts and prereleases are left out, the same rule the in-app updater follows
//
// null when github cannot be reached, so an offline build still renders; the page then links to the
// release list without a version
// https://docs.github.com/en/rest/releases/releases#get-the-latest-release
export async function loadLatestRelease(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<LatestRelease | null> {
	try {
		const response = await fetch(
			`https://api.github.com/repos/${AppRepository}/releases/latest`,
			{
				headers: {
					accept: 'application/vnd.github+json',
					...(token ? { authorization: `Bearer ${token}` } : {})
				}
			}
		);
		if (!response.ok) throw new Error(`github answered ${response.status}`);

		const release: GitHubRelease = await response.json();
		const asset = (match: (name: string) => boolean) => {
			const found = release.assets.find((a) => match(a.name));
			return found ? { url: found.browser_download_url, size: found.size } : undefined;
		};
		return {
			version: release.tag_name.replace(/^v/, ''),
			publishedAt: release.published_at,
			url: release.html_url,
			installer: asset((name) => name === 'FluentSensors_Installer.exe'),
			portable: asset((name) => /^FluentSensors_Portable_.*\.zip$/.test(name))
		};
	} catch (error) {
		console.warn(`latest release not loaded, the page renders without a version: ${error}`);
		return null;
	}
}
