// the releases of the app, read from github at build time; the visitors browser never calls github

import { building } from '$app/env';

// === constants ===

export const AppRepository = 'cechout/fluent-sensors';
export const AppRepositoryUrl = `https://github.com/${AppRepository}`;
export const StoreUrl = 'https://apps.microsoft.com/detail/9PK7F87MWXKF';

// the installer keeps its name across releases, the in-app updater depends on it
export const InstallerUrl = `${AppRepositoryUrl}/releases/latest/download/FluentSensors_Installer.exe`;

// === the releases on github ===

export interface GitHubRelease {
	tag_name: string;
	name: string | null;
	draft: boolean;
	prerelease: boolean;
	published_at: string;
	html_url: string;
	body: string | null;
	body_html: string | null;
	assets: { name: string; browser_download_url: string; size: number; download_count: number }[];
}

// one answer per ten minutes for everything that needs the releases: the newest version, the release
// line, the download count and the changelog; the dev server loads the page on every request, and
// github allows 60 calls an hour without a token
const CacheMs = 10 * 60 * 1000;
let cached: { at: number; releases: Promise<GitHubRelease[]> } | undefined;

// every published release, newest first; drafts and prereleases are left out, the same rule the in-app
// updater follows, so the site never announces a version nobody can download yet
//
// empty when github cannot be reached, so an offline build still renders without them
// https://docs.github.com/en/rest/releases/releases#list-releases
export function loadReleases(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<GitHubRelease[]> {
	if (cached && Date.now() - cached.at < CacheMs) return cached.releases;
	cached = { at: Date.now(), releases: fetchReleases(fetch, token) };
	return cached.releases;
}

async function fetchReleases(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<GitHubRelease[]> {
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

		const releases: GitHubRelease[] = await response.json();
		return releases.filter((release) => !release.draft && !release.prerelease);
	} catch (error) {
		// a build with no releases goes on to fail where nothing explains it: the changelog has no page
		// to prerender, so the build ends on prerender_unseen_routes, which names the routes and not the
		// reason
		// without a token the api allows sixty calls an hour per address, which a few builds in a row
		// spend, so this is the likeliest way to meet it
		if (building && !token) {
			throw new Error(
				`the releases could not be read from the GitHub API (${error}), and no GITHUB_TOKEN was set. ` +
					'Set one for the build: GITHUB_TOKEN=$(gh auth token) npm run build'
			);
		}

		console.warn(`releases not loaded, the site renders without them: ${error}`);
		return [];
	}
}

// === one release ===

export interface ReleaseAsset {
	url: string;
	size: number; // in bytes
}

export interface LatestRelease {
	version: string; // without the leading v
	publishedAt: string;
	url: string; // the release on github
	installer?: ReleaseAsset;
	portable?: ReleaseAsset;
}

// the newest published release; null when github cannot be reached, and the page then links to the
// release list without a version
export async function loadLatestRelease(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<LatestRelease | null> {
	const [newest] = await loadReleases(fetch, token);
	return newest ? toRelease(newest) : null;
}

// the installer was FluentHwInfo_Installer.exe until 0.2.1; the portable zip exists since 1.2.0
function toRelease(release: GitHubRelease): LatestRelease {
	const asset = (match: RegExp) => {
		const found = release.assets.find((a) => match.test(a.name));
		return found ? { url: found.browser_download_url, size: found.size } : undefined;
	};
	return {
		version: release.tag_name.replace(/^v/, ''),
		publishedAt: release.published_at,
		url: release.html_url,
		installer: asset(/_Installer\.exe$/),
		portable: asset(/^FluentSensors_Portable_.*\.zip$/)
	};
}

// === release notes ===

// one release as the changelog shows it; the html is the one github renders, so #N, @name and the
// commit links come out the way they do on github
export interface ReleaseNote extends LatestRelease {
	subtitle: string; // what the release name says beyond the tag, mostly nothing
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
	return `/changelog/${version}/`;
}

// where this site serves a picture of the notes; the build fetches it from github once, so the
// browser of a visitor never does
export function releasePicturePath(version: string, index: number) {
	return `/changelog/${version}/image-${index}.png`;
}

export async function loadReleaseNotes(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<ReleaseNote[]> {
	return (await loadReleases(fetch, token)).map(toNote);
}

export interface ReleasePageData {
	note: Omit<ReleaseNote, 'pictures'>;
	all: ReleaseSummary[]; // for the rail down the left
}

// one release with the list of all of them, for a page of the changelog; the newest when no version is
// asked for, null when there is no such release
export async function loadReleasePage(
	fetch: typeof globalThis.fetch,
	token?: string,
	version?: string
): Promise<ReleasePageData | null> {
	const notes = await loadReleaseNotes(fetch, token);
	const index = version ? notes.findIndex((note) => note.version === version) : 0;
	if (!notes[index]) return null;

	const { pictures, ...note } = notes[index];
	return {
		note,
		all: notes.map(({ version, publishedAt }) => ({ version, publishedAt }))
	};
}

// the versions and dates alone, for the release line in the download section; the notes themselves
// stay off the start page
export async function loadReleaseHistory(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<ReleaseSummary[]> {
	return (await loadReleases(fetch, token)).map((release) => ({
		version: release.tag_name.replace(/^v/, ''),
		publishedAt: release.published_at
	}));
}

// --- from a github release to a note ---

const AttachmentUrl = /https:\/\/github\.com\/user-attachments\/assets\/[0-9a-f-]+/g;

// github signs every picture in its html with a token that runs out after five minutes, so each one
// goes back to the lasting attachment address of the markdown, by order, and from there to the copy
// this site serves
const SignedPicture =
	/<a [^>]*href="https:\/\/private-user-images\.githubusercontent\.com[^"]*"[^>]*>(<img [^>]*>)<\/a>/g;

const Entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };

function toNote(release: GitHubRelease): ReleaseNote {
	const version = release.tag_name.replace(/^v/, '');
	const body = release.body ?? '';
	const pictures = [...body.matchAll(AttachmentUrl)].map((match) => match[0]);

	// since 1.0.0 the notes open with a banner; it goes above the title instead of into the text
	const bannerTag = body.match(/^\s*<img\b[^>]*>/)?.[0];
	const width = Number(bannerTag?.match(/\swidth="(\d+)"/)?.[1]);
	const height = Number(bannerTag?.match(/\sheight="(\d+)"/)?.[1]);
	const banner =
		bannerTag && pictures.length ? { width: width || 2000, height: height || 466 } : null;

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
		...toRelease(release),
		subtitle: (release.name ?? '')
			.replace(release.tag_name, '')
			.replace(/^[\s\-\u2013\u2014]+/, '')
			.trim(),
		intro,
		html,
		banner,
		pictures
	};
}
