// the app and the library beside it: two windows of the app are built in a repository of their own, and
// what stands in them stays in the app
//
// a row is a repository and a column is one of the two windows, so both rows are split the same way; with
// the app in one box and the library in two, the two read as two repositories
//
// a box is named after its class and says in the same bar what that is, since the drawing is about which
// code lives where; the plain name alone would be the same word in both rows
//
// the accent is what crosses the line: the graphs start among the things the app decides and end inside
// the window, among the things the library brings, so the arrow can only mean that they go in there
//
// who builds whom is not in it, because the two windows differ in it and the text says it in a sentence
// each

import type { StackData } from '#lib/diagrams/stack.ts';

// what the running text of the documentation page measures; the drawing is built to it rather than
// scaled into it, so the labels keep the size they were drawn for
const TextColumn = 760;

const Graphs = { text: 'graphs', accent: true };

export const AppAndLibrary: StackData = {
	title: 'What the app shows, and the windows it is shown in',
	columns: 2,
	fitWidth: TextColumn,
	bands: [
		{ id: 'app', label: 'the app', note: 'fluent-sensors' },
		{ id: 'library', label: 'the library', note: 'fluent-taskbar-kit' }
	],
	// no names on it: the bands on either side already carry the two repositories
	membranes: [{ after: 'app' }],
	boxes: [
		{
			id: 'button-content',
			band: 'app',
			column: 0,
			territory: 'ours',
			label: 'TaskbarWidgetContent',
			subtitle: 'what the button shows',
			chips: [Graphs, 'length', 'padding', 'settings']
		},
		{
			id: 'flyout-content',
			band: 'app',
			column: 1,
			territory: 'ours',
			label: 'TaskbarFlyout',
			subtitle: 'what the flyout shows',
			chips: [Graphs, 'time range', 'drawer', 'footer']
		},
		{
			id: 'button-window',
			band: 'library',
			column: 0,
			territory: 'ours',
			label: 'TaskbarWidgetWindow',
			subtitle: 'the window around it',
			chips: [Graphs, 'place', 'drag', 'monitors', 'button look']
		},
		{
			id: 'flyout-window',
			band: 'library',
			column: 1,
			territory: 'ours',
			label: 'FlyoutWindow',
			subtitle: 'the window around it',
			chips: [Graphs, 'card', 'shadow', 'material', 'slide']
		}
	],
	edges: [
		{ from: 'button-content', to: 'button-window', accent: true },
		{ from: 'flyout-content', to: 'flyout-window', accent: true }
	]
};
