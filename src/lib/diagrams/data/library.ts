// the app and the library beside it: two windows of the app are built in a repository of their own, and
// what stands in them stays in the app
//
// a row is a repository and a column is one of the two windows, so both rows are split the same way; with
// the app in one box and the library in two, the two read as two repositories
//
// a box is named after its class and says in the same bar what that is, since the drawing is about which
// code lives where; the plain name alone would be the same word in both rows
//
// the whole of the upper box is the content of the window under it, so it stands in that window as one tag,
// over the rule; under the rule is only what the library brings itself, since a part of the app among
// those reads as if the library had it
//
// on the right it is the view and not TaskbarFlyout, the class that creates the window and steers it; the
// footer is a class of its own beside the view, so it is not among the tags
//
// who builds whom is not in it, because the two windows differ in it and the text says it in a sentence
// each

import type { StackData } from '#lib/diagrams/stack.ts';

// what the running text of the documentation page measures; the drawing is built to it rather than
// scaled into it, so the labels keep the size they were drawn for
const TextColumn = 760;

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
			accent: true,
			label: 'TaskbarWidgetContent',
			subtitle: 'what the button shows',
			chips: ['graphs', 'length', 'padding', 'settings']
		},
		{
			id: 'flyout-content',
			band: 'app',
			column: 1,
			territory: 'ours',
			accent: true,
			label: 'TaskbarFlyoutView',
			subtitle: 'what the flyout shows',
			chips: ['graphs', 'time range', 'drawer']
		},
		{
			id: 'button-window',
			band: 'library',
			column: 0,
			territory: 'ours',
			label: 'TaskbarWidgetWindow',
			guest: 'TaskbarWidgetContent',
			chips: ['place', 'drag', 'monitors', 'button look']
		},
		{
			id: 'flyout-window',
			band: 'library',
			column: 1,
			territory: 'ours',
			label: 'FlyoutWindow',
			guest: 'TaskbarFlyoutView',
			chips: ['card', 'shadow', 'material', 'slide']
		}
	],
	edges: [
		{ from: 'button-content', to: 'button-window', accent: true },
		{ from: 'flyout-content', to: 'flyout-window', accent: true }
	]
};
