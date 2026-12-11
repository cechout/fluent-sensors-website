import { prefetchReleasePictures } from '#lib/pictures.ts';
import { loadReleasePage } from '#lib/releases.ts';
import type { PageServerLoad } from './$types';

// the changelog opens on the newest release; there is no list of them, the rail of the page is the list
export const load: PageServerLoad = async ({ fetch }) => {
	void prefetchReleasePictures(fetch, process.env.GITHUB_TOKEN);
	return { page: await loadReleasePage(fetch, process.env.GITHUB_TOKEN) };
};
