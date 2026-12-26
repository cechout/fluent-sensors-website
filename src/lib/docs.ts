// the chapters of the developer documentation and the sections inside the one that is written; the
// navigation reads both from here, so a chapter is named in one place and nowhere else
//
// a chapter without a path is named in the bar and not linked: the reader sees what the documentation
// will cover before it is all there, and no link leads to a page that does not exist
//
// --- revisit: the chapters get their own routes ---
// /docs/ is the only page so far and it carries the drawings of "How a reading is made"; once each
// chapter has a route, this entry becomes /docs/how-a-reading-is-made/ and /docs/ turns into the index

export interface Chapter {
	slug: string;
	title: string;
	// what the chapter covers, in one line; nothing shows it since the list at the foot of a chapter
	// became a pager, and it stays because it is the plan of the documentation and this is where the
	// chapters are named
	lead: string;
	path?: string;
}

// the chapter the documentation opens on: it is /docs itself and has no address of its own under it
export const Opening = 'getting-started';

export const Chapters: Chapter[] = [
	{
		//  not "Start here": in the folded bar the name of the chapter stands between two arrows, where
		//  an imperative reads as what the arrow next to it will do rather than as the name of a page
		slug: 'getting-started',
		title: 'Getting started',
		lead: 'What the app is, how to build it, a tour of the repository',
		path: '/docs/'
	},
	{
		slug: 'architecture',
		title: 'Architecture',
		lead: 'The layers, the services, the threads and where state lives',
		path: '/docs/architecture/'
	},
	{
		slug: 'how-a-reading-is-made',
		title: 'How a reading is made',
		lead: 'The sources, the driver, the polling loop, where a reading goes',
		path: '/docs/how-a-reading-is-made/'
	},
	{
		slug: 'the-surfaces',
		path: '/docs/the-surfaces/',
		title: 'The surfaces',
		lead: 'The main window, the taskbar, the widgets, the board, the CSV log'
	},
	{
		slug: 'shipping',
		title: 'Shipping',
		lead: 'A commit on its way to three packages, what tells them apart, how an update arrives',
		path: '/docs/shipping/'
	},
	{
		slug: 'contributing',
		title: 'Contributing',
		lead: 'Where a setting, a sensor and a language go, the keyboard, before the pull request',
		path: '/docs/contributing/'
	},
	{
		slug: 'reference',
		title: 'Reference',
		lead: 'The words in the code, the names of the sensors, the files of the app, known problems',
		path: '/docs/reference/'
	}
];

// a section of a chapter, as its navigation lists it; they are read off the headings of the chapter
// itself, in src/docs, so a heading is written in one place and nowhere else
export interface Section {
	id: string; // the id of the heading it jumps to
	label: string;
	depth: number; // 0 for a section, 1 for a part of the section before it
}
