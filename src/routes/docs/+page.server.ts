import { loadChapter } from '#lib/chapter.ts';
import { Opening } from '#lib/docs.ts';
import type { PageServerLoad } from './$types';

// the documentation opens on its first chapter, so that one is /docs itself and has no address of its
// own under it; the chapter is read and turned into html while the page is prerendered, so neither the
// markdown nor the parser reaches the browser
export const load: PageServerLoad = () => ({
	slug: Opening,
	chapter: loadChapter(Opening)
});
