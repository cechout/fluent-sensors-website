import { marked } from 'marked';
import source from '/src/privacy.md?raw';
import type { PageServerLoad } from './$types';

// the privacy policy of the app and of this site, kept as markdown so the text can be read and edited
// as text; the first line carries the day it last changed, which belongs with the text and not in a
// constant somewhere else
//
// the store listing of the app points at this page, so its address never moves

// an address with a trailing slash, the way the blog, the changelog and the docs are addressed; without
// it the page is written as privacy.html and /privacy/ is a 404
export const trailingSlash = 'always';

const Updated = /^updated:\s*(\d{4}-\d{2}-\d{2})\s*$/m;

export const load: PageServerLoad = () => {
	const updated = Updated.exec(source)?.[1];
	if (!updated) throw new Error('src/privacy.md has no updated: line');

	return {
		updated,
		html: marked.parse(source.replace(Updated, ''), { async: false })
	};
};
