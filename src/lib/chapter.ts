// a chapter of the developer documentation, written as markdown under src/docs: one file per chapter,
// named by the slug it is listed under
//
// the text is markdown and nothing else: paragraphs, points, headings, a line as long as it wants to
// be, since what wraps it is the window it is read in and not the file
//
// what markdown cannot carry is the drawings, so each of them keeps its place in the chapter as a block
// of its own, fenced because a fence is the one thing in markdown that is never reflowed and never
// reinterpreted:
//
//     ```diagram polling-cadence      a drawing, by the name the page draws it under
//     The same three reads in every row.      a line of its caption, one point to the line
//
//     spoken: A time axis in steps of 250 ms ...      what a screen reader says in its place
//     ```
//
//     ```
//
// every other fenced block is a block of code, by the language it names; it is a block of its own and
// not markup inside the text, so that it can be copied and wrapped by the reader
//
// a fence ends at the next line that opens with three backticks, so a fenced block inside a fenced
// block is not something a chapter can hold
//
// a point that opens with a circled number, `- ① ...`, takes the number as its marker instead of a bullet:
// it is the number a box of a drawing carries, and the point is about that box
//
// a table is written the way markdown writes one; the first cell of a row names the row, and a table
// too wide for the column scrolls sideways in a frame of its own
//
// a heading may name its own anchor, `## The two sources {#two-sources}`, so the address of a section
// survives a change of wording; a heading that names none is given the slug of its title

import { marked } from 'marked';
import type { Section } from '#lib/docs.ts';

export type ChapterBlock =
	| { kind: 'text'; html: string }
	| { kind: 'diagram'; name: string; caption: string[]; description: string }
	| { kind: 'code'; language: string; text: string };

export interface ChapterText {
	headline: string; // the `# ` line the file opens with, which the page carries as its own heading
	intro: string; // the paragraph under it, which is the lead of the page and its description
	blocks: ChapterBlock[];
	sections: Section[]; // every heading of the chapter, in the order it stands in
}

const Sources = import.meta.glob('/src/docs/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

const Headline = /^#\s+(.+?)\s*$/;
const Heading = /^(#{2,3})\s+(.+?)(?:\s*\{#([\w-]+)\})?\s*$/;
const Spoken = /^spoken:\s*(.+)$/;

export function loadChapter(slug: string): ChapterText {
	const whole = Sources[`/src/docs/${slug}.md`];
	if (whole === undefined) throw new Error(`no chapter is written at src/docs/${slug}.md`);

	const { headline, intro, source } = head(slug, whole);

	const blocks: ChapterBlock[] = [];
	const sections: Section[] = [];
	let lines: string[] = [];
	let ids: string[] = []; // the anchors of the headings in the chunk being collected, in order

	// a chunk of markdown becomes one block of html, and its headings get the anchors they named
	const flush = () => {
		const body = lines.join('\n').trim();
		const anchors = ids;
		lines = [];
		ids = [];
		if (!body) return;
		const html = (marked.parse(body, { async: false }) as string)
			.replace(/<h([23])>/g, (whole, level: string) => {
				const anchor = anchors.shift();
				return anchor ? `<h${level} id="${anchor}">` : whole;
			})
			.replace(/<li>([①-⑳]) /g, `<li style="list-style-type: '$1 '">`)
			.replace(/<tr>\n<td>(.*?)<\/td>/g, '<tr>\n<th scope="row">$1</th>')
			.replace(/<th><\/th>/g, '<td></td>')
			.replace(/<table>/g, '<div class="table"><table>')
			.replace(/<\/table>/g, '</table></div>');
		blocks.push({ kind: 'text', html });
	};

	const all = source.split('\n');
	for (let index = 0; index < all.length; index += 1) {
		const line = all[index];

		if (line.startsWith('```')) {
			//  the block runs to its closing fence, and what stands between the two is ours to read
			const [marker, name] = line.slice(3).trim().split(/\s+/);
			const body: string[] = [];
			index += 1;
			while (index < all.length && !all[index].startsWith('```')) {
				body.push(all[index]);
				index += 1;
			}

			flush();
			if (marker === 'diagram') blocks.push(drawing(slug, name, body));
			else blocks.push({ kind: 'code', language: marker, text: body.join('\n').trimEnd() });
			continue;
		}

		const heading = Heading.exec(line);
		if (heading) {
			const [, hashes, title, named] = heading;
			const id = named ?? slugOf(title);
			sections.push({ id, label: title, depth: hashes.length - 2 });
			ids.push(id);
			lines.push(`${hashes} ${title}`);
			continue;
		}

		lines.push(line);
	}
	flush();

	return { headline, intro, blocks, sections };
}

// the head of a chapter file: the `# ` line it opens with and the paragraph under it, which are the
// heading and the lead of the page rather than part of its text, and the rest, which is the chapter
function head(slug: string, whole: string) {
	const lines = whole.split('\n');
	let at = 0;
	while (at < lines.length && !lines[at].trim()) at += 1;

	const headline = Headline.exec(lines[at] ?? '');
	if (!headline)
		throw new Error(`src/docs/${slug}.md: a chapter opens with its title, as "# Title"`);
	at += 1;

	while (at < lines.length && !lines[at].trim()) at += 1;
	const lead: string[] = [];
	while (at < lines.length && lines[at].trim()) {
		lead.push(lines[at].trim());
		at += 1;
	}
	if (!lead.length)
		throw new Error(`src/docs/${slug}.md: the title is followed by the lead sentence`);

	return { headline: headline[1], intro: lead.join(' '), source: lines.slice(at).join('\n') };
}

// what stands inside a drawing block: its caption, a point to the line, and the one line that says what
// a reader who cannot see the drawing is told in its place
function drawing(slug: string, name: string | undefined, body: string[]): ChapterBlock {
	if (!name) throw new Error(`src/docs/${slug}.md: a drawing block names no drawing`);
	const where = `src/docs/${slug}.md: the drawing "${name}"`;

	const caption: string[] = [];
	let description = '';
	for (const line of body) {
		const text = line.trim();
		if (!text) continue;
		const spoken = Spoken.exec(text);
		if (spoken) {
			if (description) throw new Error(`${where} is spoken twice`);
			description = spoken[1].trim();
			continue;
		}
		caption.push(text);
	}

	//  a drawing nobody can see and nobody is told about would pass every other check there is
	if (!description)
		throw new Error(`${where} has no "spoken:" line, which a screen reader reads`);

	return { kind: 'diagram', name, caption, description };
}

// the anchor a heading gets when it names none: its own words, lowercase, joined by hyphens
function slugOf(title: string) {
	return title
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}
