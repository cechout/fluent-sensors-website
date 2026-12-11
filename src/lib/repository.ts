// numbers about the app repository for the hero and the community section, read from github at build
// time like the releases

import { AppRepository, loadReleases } from '#lib/releases.ts';

export interface RepositoryFacts {
	stars: number;
	forks: number;
	downloads: number; // assets of every published release; store installs are not counted here
	releases: number; // published ones, the same rule as the changelog
	commits: number; // on the default branch
	closedIssues: number | null; // issues, not pull requests; null when the search did not answer
	since: string; // the day the first release went out
}

// the dev server loads the page on every request; one answer per ten minutes keeps it under the rate
// limit of github (60 calls an hour without a token)
const CacheMs = 10 * 60 * 1000;
let cached: { at: number; facts: Promise<RepositoryFacts | null> } | undefined;

// null when github cannot be reached, so an offline build still renders; the page then leaves the
// numbers out
export function loadRepositoryFacts(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<RepositoryFacts | null> {
	if (cached && Date.now() - cached.at < CacheMs) return cached.facts;
	cached = { at: Date.now(), facts: fetchFacts(fetch, token) };
	return cached.facts;
}

// https://docs.github.com/en/rest/repos/repos#get-a-repository
async function fetchFacts(
	fetch: typeof globalThis.fetch,
	token?: string
): Promise<RepositoryFacts | null> {
	const headers = {
		accept: 'application/vnd.github+json',
		...(token ? { authorization: `Bearer ${token}` } : {})
	};
	const get = async (path: string) => {
		const response = await fetch(`https://api.github.com/repos/${AppRepository}${path}`, {
			headers
		});
		if (!response.ok) throw new Error(`github answered ${response.status} for ${path}`);
		return response;
	};

	try {
		// the releases come from the answer the rest of the site shares
		const [repository, published, commits] = await Promise.all([
			get('').then((r) => r.json()),
			loadReleases(fetch, token),
			get('/commits?per_page=1')
		]);
		if (!published.length) throw new Error('no releases');

		// the search has a limit of its own, ten calls a minute; without it the rest still stands
		// https://docs.github.com/en/rest/search/search#search-issues-and-pull-requests
		const closedIssues = await fetch(
			`https://api.github.com/search/issues?q=repo:${AppRepository}+is:issue+is:closed&per_page=1`,
			{ headers }
		)
			.then((response) => (response.ok ? response.json() : null))
			.then((answer) => (answer?.total_count as number | undefined) ?? null)
			.catch(() => null);

		return {
			stars: repository.stargazers_count,
			forks: repository.forks_count,
			downloads: published
				.flatMap((release) => release.assets)
				.reduce((sum, asset) => sum + asset.download_count, 0),
			releases: published.length,
			commits: lastPage(commits.headers.get('link')) ?? 0,
			closedIssues,
			since: published[published.length - 1].published_at
		};
	} catch (error) {
		console.warn(`repository facts not loaded, the page renders without them: ${error}`);
		return null;
	}
}

// with one item per page, the number of the last page is the number of items
function lastPage(link: string | null) {
	const match = link?.match(/[?&]page=(\d+)>; rel="last"/);
	return match ? Number(match[1]) : undefined;
}

// 183, 2K+, 2.5K+; rounded down, so the plus stays true
export function compactCount(value: number) {
	if (value < 1000) return `${value}`;
	const thousands = Math.floor(value / 100) / 10;
	return `${thousands}K+`;
}
