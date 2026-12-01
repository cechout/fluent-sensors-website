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

// === release notes ===

// one release as the blog shows it; the html is the one github renders, so #N, @name and the commit
// links come out the way they do on github
export interface ReleaseNote {
	version: string; // without the leading v
	subtitle: string; // what the release name says beyond the tag, mostly nothing
	publishedAt: string;
	url: string; // the release on github
	intro: string; // the first paragraph as plain text, for the list and the page description
	html: string;
	banner: { width: number; height: number } | null; // the first picture, shown above the title
	pictures: string[]; // their lasting addresses on github, in the order of the notes
}

export interface ReleaseSummary {
	version: string; // without the leading v
	publishedAt: string;
}

// the page of one release on this site
export function releasePath(version: string) {
	return `/blog/${version}/`;
}

// where this site serves a picture of the notes; the build fetches it from github once, so the
// browser of a visitor never does
export function releasePicturePath(version: string, index: number) {
	return `/blog/${version}/image-${index}.png`;
}

interface GitHubNote {
	tag_name: string;
	name: string | null;
	draft: boolean;
	prerelease: boolean;
	published_at: string;
	html_url: string;
	body: string | null;
	body_html: string | null;
}

// the dev server loads the page on every request; one answer per ten minutes keeps it under the rate
// limit of github (60 calls an hour without a token)
const CacheMs = 10 * 60 * 1000;
let cached: { at: number; notes: Promise<ReleaseNote[]> } | undefined;

// every published release with its notes, newest first; drafts and prereleases are left out, the same
// rule the in-app updater follows, so the blog never announces a version nobody can download yet
//
// empty when github cannot be reached, so an offline build still renders without the blog posts and
// the release line
// https://docs.github.com/en/rest/releases/releases#list-releases
export function loadReleaseNotes(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<ReleaseNote[]> {
	if (cached && Date.now() - cached.at < CacheMs) return cached.notes;
	cached = { at: Date.now(), notes: fetchNotes(fetch, token) };
	return cached.notes;
}

// the versions and dates alone, for the release line in the download section; the notes themselves
// stay off the start page
export async function loadReleaseHistory(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<ReleaseSummary[]> {
	const notes = await loadReleaseNotes(fetch, token);
	return notes.map(({ version, publishedAt }) => ({ version, publishedAt }));
}

async function fetchNotes(fetch: typeof globalThis.fetch, token?: string): Promise<ReleaseNote[]> {
	try {
		// full+json brings the markdown and the html github renders from it in one answer
		const response = await fetch(
			`https://api.github.com/repos/${AppRepository}/releases?per_page=100`,
			{
				headers: {
					accept: 'application/vnd.github.full+json',
					...(token ? { authorization: `Bearer ${token}` } : {})
				}
			}
		);
		if (!response.ok) throw new Error(`github answered ${response.status}`);

		const releases: GitHubNote[] = await response.json();
		return releases.filter((release) => !release.draft && !release.prerelease).map(toNote);
	} catch (error) {
		console.warn(`release notes not loaded, the blog renders without them: ${error}`);
		return [];
	}
}

// --- from a github release to a note ---

const AttachmentUrl = /https:\/\/github\.com\/user-attachments\/assets\/[0-9a-f-]+/g;

// github signs every picture in its html with a token that runs out after five minutes, so each one
// goes back to the lasting attachment address of the markdown, by order, and from there to the copy
// this site serves
const SignedPicture =
	/<a [^>]*href="https:\/\/private-user-images\.githubusercontent\.com[^"]*"[^>]*>(<img [^>]*>)<\/a>/g;

const Entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };

function toNote(release: GitHubNote): ReleaseNote {
	const version = release.tag_name.replace(/^v/, '');
	const body = release.body ?? '';
	const pictures = [...body.matchAll(AttachmentUrl)].map((match) => match[0]);

	// since 1.0.0 the notes open with a banner; it goes above the title instead of into the text
	const bannerTag = body.match(/^\s*<img\b[^>]*>/)?.[0];
	const size = (name: string) => Number(bannerTag?.match(new RegExp(`\b${name}="(\d+)"`))?.[1]);
	const banner =
		bannerTag && pictures.length
			? { width: size('width') || 2000, height: size('height') || 466 }
			: null;

	let index = 0;
	const html = (release.body_html ?? '')
		.replace(SignedPicture, (_, picture: string) => {
			const at = index++;
			if ((at === 0 && banner) || at >= pictures.length) return '';
			return picture
				.replace(/\ssrc="[^"]*"/, ` src="${releasePicturePath(version, at)}"`)
				.replace(/\s(style|content-type-secured-asset)="[^"]*"/g, '');
		})
		.replace(/<h3><\/h3>\n?/g, '') // an empty heading is a spacer in the markdown
		.trim();

	const firstParagraph = html.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '';
	const intro = firstParagraph
		.replace(/<[^>]+>/g, '')
		.replace(/&(amp|lt|gt|quot|#39);/g, (_, name: string) => Entities[name])
		.trim();

	return {
		version,
		subtitle: (release.name ?? '')
			.replace(release.tag_name, '')
			.replace(/^[\s\-\u2013\u2014]+/, '')
			.trim(),
		publishedAt: release.published_at,
		url: release.html_url,
		intro,
		html,
		banner,
		pictures
	};
}
