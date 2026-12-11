import { loadLatestRelease } from '#lib/releases.ts';
import type { PageServerLoad } from './$types';

// runs once while prerendering; GITHUB_TOKEN lifts the rate limit in the deploy workflow
export const load: PageServerLoad = async ({ fetch }) => ({
	release: await loadLatestRelease(fetch, process.env.GITHUB_TOKEN)
});
