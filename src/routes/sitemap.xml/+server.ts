import { Chapters } from '#lib/docs.ts';
import { loadPosts } from '#lib/posts.ts';
import { loadReleaseNotes, releasePath } from '#lib/releases.ts';
import { url } from '#lib/site.ts';
import type { RequestHandler } from './$types';

// the list of every address the build writes, for a crawler that would otherwise have to walk the links
// it is built from the same sources the pages are built from, so a chapter or a release that is added
// is in here without anybody remembering to add it
export const prerender = true;

export const GET: RequestHandler = async ({ fetch }) => {
	const notes = await loadReleaseNotes(fetch, process.env.GITHUB_TOKEN);

	const paths = [
		'/',
		'/privacy/',
		'/blog/',
		...loadPosts().map((post) => `/blog/${post.slug}/`),
		'/changelog/',
		...notes.map((note) => releasePath(note.version)),
		//  a chapter that is listed but not written has no address yet, and nothing to crawl
		...Chapters.map((chapter) => chapter.path).filter((path) => path !== undefined)
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `\t<url><loc>${url(path)}</loc></url>`).join('\n')}
</urlset>
`;

	return new Response(body, { headers: { 'content-type': 'application/xml' } });
};
