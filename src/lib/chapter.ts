// a chapter of the developer documentation, written as markdown under src/docs: one file per chapter,
// named by the slug it is listed under
//
// the text is markdown so that it can be edited as text, without tags to close and without a brace
// meaning anything; what the markdown cannot carry is the drawings, so each of them keeps its place in
// the chapter with a line of its own:
//
//     ::diagram polling-cadence      a drawing, by the name the page knows it under
//     The same three reads in every row.      the lines under it, up to the blank one, are its caption
//
//     ::chapters                     the list of chapters, which is built from the chapter index
//
// a heading may name its own anchor, `## The two sources {#two-sources}`, so the address of a section
// survives a change of wording; a heading that names none is given the slug of its title

import { marked } from 'marked';
import type { Section } from '#lib/docs.ts';

export type ChapterBlock =
	| { kind: 'text'; html: string }
	| { kind: 'diagram'; name: string; caption: string[] }
	| { kind: 'chapters' };

export interface ChapterText {
	blocks: ChapterBlock[];
	sections: Section[]; // every heading of the chapter, in the order it stands in
}

const Sources = import.meta.glob('/src/docs/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

const Heading = /^(#{2,3})\s+(.+?)(?:\s*\{#([\w-]+)\})?\s*$/;

export function loadChapter(slug: string): ChapterText {
	const source = Sources[`/src/docs/${slug}.md`];
	if (source === undefined) throw new Error(`no chapter is written at src/docs/${slug}.md`);

	const blocks: ChapterBlock[] = [];
	const sections: Section[] = [];
	let lines: string[] = [];
	let ids: string[] = []; // the anchors of the headings in the chunk being collected, in order
	let fenced = false;

	// a chunk of markdown becomes one block of html, and its headings get the anchors they named
	const flush = () => {
		const body = lines.join('\n').trim();
		const anchors = ids;
		lines = [];
		ids = [];
		if (!body) return;
		const html = (marked.parse(body, { async: false }) as string).replace(
			/<h([23])>/g,
			(whole, level: string) => {
				const anchor = anchors.shift();
				return anchor ? `<h${level} id="${anchor}">` : whole;
			}
		);
		blocks.push({ kind: 'text', html });
	};

	const all = source.split('\n');
	for (let index = 0; index < all.length; index += 1) {
		const line = all[index];

		if (line.startsWith('```')) fenced = !fenced;

		if (!fenced) {
			const heading = Heading.exec(line);
			if (heading) {
				const [, hashes, title, named] = heading;
				const id = named ?? slugOf(title);
				sections.push({ id, label: title });
				ids.push(id);
				lines.push(`${hashes} ${title}`);
				continue;
			}

			if (line.startsWith('::')) {
				flush();
				const [marker, name] = line.slice(2).trim().split(/\s+/);

				if (marker === 'chapters') {
					blocks.push({ kind: 'chapters' });
					continue;
				}

				if (marker !== 'diagram' || !name) {
					throw new Error(
						`src/docs/${slug}.md: "${line.trim()}" is not a block this page has`
					);
				}

				const caption: string[] = [];
				while (index + 1 < all.length && all[index + 1].trim()) {
					caption.push(all[index + 1].trim());
					index += 1;
				}
				blocks.push({ kind: 'diagram', name, caption });
				continue;
			}
		}

		lines.push(line);
	}
	flush();

	return { blocks, sections };
}

// the anchor a heading gets when it names none: its own words, lowercase, joined by hyphens
function slugOf(title: string) {
	return title
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}
