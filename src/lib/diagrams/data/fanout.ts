// where a reading goes: one event per tick, five listeners, and only one of them builds the tree the
// pages bind to
//
// the correction worth drawing is that the tree is not the single path to a surface; the widgets and the
// csv log read the payload of the tick itself and never touch it, and every one of the five ends at a
// surface of its own
//
// the type names are not in the boxes: LhmHardwareTreeService alone is 22 characters, which no fifth of
// the text column holds at the label size, so a box says what the thing is and the text beside the
// drawing names the classes

import type { StackData } from '#lib/diagrams/stack.ts';

// what the running text of the documentation measures; the drawing is built to it rather than scaled
// into it, so the labels keep the size they were drawn for
const TextColumn = 760;

export const SensorFanOut: StackData = {
	title: 'Where a reading goes',
	description:
		'The polling loop raises one event per tick with the full list of readings. Five services listen straight on the event: the hardware tree, the taskbar widget, the desktop widgets, the widgets board and the CSV log. Only the hardware tree marshals the list to the UI thread and keeps a live object per sensor, which the pages of the main window bind to. The other four keep nothing but the sensors they show, and each of the five ends at a surface of its own: the main window, the taskbar button, a widget on the desktop, the Widgets board of Windows and a csv file on disk.',
	columns: 5,
	// five columns share the text column: 145 each, which leaves 121 inside a box, enough for a label of
	// two or three short words on a line
	fitWidth: TextColumn,
	columnGap: 8,
	ruler: 'top', // beside the bands the ruler would cost a sixth of the column
	bands: [
		{ id: 'tick', label: 'one tick', note: 'on the polling thread' },
		{ id: 'listeners', label: 'what listens', note: 'five, straight on the event' },
		{ id: 'keeps', label: 'what each keeps', note: 'only the tree keeps a live object' },
		{ id: 'surfaces', label: 'the surfaces', note: 'they bind, they do not poll' }
	],
	boxes: [
		{
			id: 'event',
			band: 'tick',
			column: 0,
			span: 5,
			territory: 'ours',
			accent: true,
			label: 'HardwareDataUpdated',
			note: 'one list of every reading, raised once per tick on the polling thread'
		},

		// what listens
		{
			id: 'treeservice',
			band: 'listeners',
			column: 0,
			territory: 'ours',
			label: 'the hardware tree'
		},
		{
			id: 'taskbar',
			band: 'listeners',
			column: 1,
			territory: 'ours',
			label: 'the taskbar widget'
		},
		{
			id: 'widget',
			band: 'listeners',
			column: 2,
			territory: 'ours',
			label: 'the desktop widgets'
		},
		{
			id: 'board',
			band: 'listeners',
			column: 3,
			territory: 'ours',
			label: 'the widgets board'
		},
		{ id: 'csv', band: 'listeners', column: 4, territory: 'ours', label: 'the CSV log' },

		// what each keeps
		{
			id: 'treedata',
			band: 'keeps',
			column: 0,
			territory: 'ours',
			label: 'one object per sensor',
			note: 'updated in place'
		},
		{
			id: 'taskbarkeeps',
			band: 'keeps',
			column: 1,
			territory: 'ours',
			label: 'the sensors on the taskbar'
		},
		{
			id: 'widgetkeeps',
			band: 'keeps',
			column: 2,
			territory: 'ours',
			label: 'the sensors of its own window'
		},
		{
			id: 'boardkeeps',
			band: 'keeps',
			column: 3,
			territory: 'ours',
			label: 'the sensors of the board'
		},
		{
			id: 'csvkeeps',
			band: 'keeps',
			column: 4,
			territory: 'ours',
			label: 'nothing',
			note: 'it writes the row and forgets it'
		},

		// the surfaces
		{
			id: 'pages',
			band: 'surfaces',
			column: 0,
			territory: 'ours',
			label: 'the main window',
			note: 'sensors, start, the performance pages, settings'
		},
		{
			id: 'taskbarui',
			band: 'surfaces',
			column: 1,
			territory: 'ours',
			label: 'the taskbar button',
			note: 'and its flyout'
		},
		{
			id: 'widgetui',
			band: 'surfaces',
			column: 2,
			territory: 'ours',
			label: 'a widget on the desktop',
			note: 'one window each'
		},
		{
			id: 'boardui',
			band: 'surfaces',
			column: 3,
			territory: 'outside',
			label: 'the Widgets board',
			note: 'drawn by a second exe of ours'
		},
		{
			id: 'csvfile',
			band: 'surfaces',
			column: 4,
			territory: 'ours',
			label: 'a csv on disk',
			note: 'one row per tick'
		}
	],
	edges: [
		{ from: 'event', to: 'treeservice' },
		{ from: 'event', to: 'taskbar' },
		{ from: 'event', to: 'widget' },
		{ from: 'event', to: 'board' },
		{ from: 'event', to: 'csv' },

		{ from: 'treeservice', to: 'treedata', label: 'dispatched' },
		{ from: 'taskbar', to: 'taskbarkeeps' },
		{ from: 'widget', to: 'widgetkeeps' },
		{ from: 'board', to: 'boardkeeps' },
		{ from: 'csv', to: 'csvkeeps' },

		{ from: 'treedata', to: 'pages' },
		{ from: 'taskbarkeeps', to: 'taskbarui' },
		{ from: 'widgetkeeps', to: 'widgetui' },
		{ from: 'boardkeeps', to: 'boardui', label: 'over a pipe' },
		{ from: 'csvkeeps', to: 'csvfile' }
	],
	legend: [{ territory: 'outside', label: 'Windows draws this one, the app only feeds it' }]
};
