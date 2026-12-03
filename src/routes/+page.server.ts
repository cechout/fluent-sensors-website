import { prefetchReleasePictures } from '#lib/pictures.ts';
import { loadLatestRelease, loadReleaseHistory } from '#lib/releases.ts';
import { loadRepositoryFacts } from '#lib/repository.ts';
import type { PageServerLoad } from './$types';

// runs once while prerendering; GITHUB_TOKEN lifts the rate limit in the deploy workflow
export const load: PageServerLoad = async ({ fetch }) => {
	const token = process.env.GITHUB_TOKEN;
	void prefetchReleasePictures(fetch, token); // the changelog is one click away
	const [release, facts, history] = await Promise.all([
		loadLatestRelease(fetch, token),
		loadRepositoryFacts(fetch, token),
		loadReleaseHistory(fetch, token)
	]);
	return { release, facts, history };
};
