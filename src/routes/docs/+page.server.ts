import { loadChapter } from '#lib/chapter.ts';
import type { PageServerLoad } from './$types';

// the chapter is read and turned into html while the page is prerendered, so the markdown and the
// parser stay out of what the browser downloads
export const load: PageServerLoad = () => ({
	chapter: loadChapter('how-a-reading-is-made')
});
