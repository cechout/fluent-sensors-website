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

// === release history ===

export interface ReleaseSummary {
	version: string; // without the leading v
	publishedAt: string;
	url: string;
}

// the dev server loads the page on every request; one answer per ten minutes keeps it under the rate
// limit of github (60 calls an hour without a token)
const CacheMs = 10 * 60 * 1000;
let cached: { at: number; releases: Promise<ReleaseSummary[]> } | undefined;

// the newest published releases for the rail in the download section, newest first; drafts and
// prereleases are left out, the same rule the in-app updater and the blog follow
//
// empty when github cannot be reached, so an offline build still renders; the rail is then left out
// https://docs.github.com/en/rest/releases/releases#list-releases
export function loadReleaseHistory(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<ReleaseSummary[]> {
	if (cached && Date.now() - cached.at < CacheMs) return cached.releases;
	cached = { at: Date.now(), releases: fetchHistory(fetch, token) };
	return cached.releases;
}

async function fetchHistory(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<ReleaseSummary[]> {
	try {
		const response = await fetch(
			`https://api.github.com/repos/${AppRepository}/releases?per_page=12`,
			{
				headers: {
					accept: 'application/vnd.github+json',
					...(token ? { authorization: `Bearer ${token}` } : {})
				}
			}
		);
		if (!response.ok) throw new Error(`github answered ${response.status}`);

		const releases: (GitHubRelease & { draft: boolean; prerelease: boolean })[] =
			await response.json();
		return releases
			.filter((release) => !release.draft && !release.prerelease)
			.map((release) => ({
				version: release.tag_name.replace(/^v/, ''),
				publishedAt: release.published_at,
				url: release.html_url
			}));
	} catch (error) {
		console.warn(`release history not loaded, the page renders without it: ${error}`);
		return [];
	}
}
