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
	lead: string; // what the chapter covers, for the list at the foot of the entry page
	path?: string;
}

export const Chapters: Chapter[] = [
	{
		slug: 'start-here',
		title: 'Start here',
		lead: 'What the app is, how to build it, a tour of the repository'
	},
	{
		slug: 'architecture',
		title: 'Architecture',
		lead: 'The layers, the services, the threads and where state lives'
	},
	{
		slug: 'how-a-reading-is-made',
		title: 'How a reading is made',
		lead: 'The sources, the path of one value, the polling loop',
		path: '/docs/'
	},
	{
		slug: 'the-surfaces',
		title: 'The surfaces',
		lead: 'Sensors and graphs, the widgets, the taskbar, the CSV log'
	},
	{
		slug: 'shipping',
		title: 'Shipping',
		lead: 'The three channels, the build, a commit on its way to an update'
	},
	{
		slug: 'contributing',
		title: 'Contributing',
		lead: 'Style, languages, accessibility, and recipes for the usual changes'
	},
	{
		slug: 'reference',
		title: 'Reference',
		lead: 'Glossary, what each vendor reports, where the app keeps its files'
	}
];

export interface Section {
	id: string; // the id of the heading it jumps to
	label: string;
}

// the sections of "How a reading is made", in the order the page sets them
export const ReadingSections: Section[] = [
	{ id: 'two-sources', label: 'The two sources' },
	{ id: 'admin-rights', label: 'Why it asks for administrator rights' },
	{ id: 'polling-loop', label: 'Why the polling loop is hand written' },
	{ id: 'what-this-will-hold', label: 'What this will hold' }
];
