// where a reading goes: one event per tick, five listeners, and what stays in each of them
//
// the correction worth drawing is that the tree is not the single path to a surface; the widgets and the
// csv log read the payload of the tick itself and never touch it, and every one of the five ends at a
// surface of its own
//
// a listener is drawn as a container rather than a box: the name is the gate, and what is inside it is
// what it keeps, which is the one thing a box with a name cannot say; the sensors in the containers are
// an example, since the app lets you pick them, and the caption says so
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
		'The polling loop raises one event per tick with the full list of readings. Five services listen straight on the event: the hardware tree, the taskbar widget, the desktop widgets, the widgets provider and the CSV log. The hardware tree keeps a live object for every sensor, holding its latest value, and the pages of the main window bind to those. The three widget services keep a graph for each of the few sensors they show, with a point per tick, and the taskbar keeps two of them per sensor, one for the button and one for the flyout. The CSV log keeps nothing at all: it writes its row on the polling thread and forgets it. Each of the five ends at a surface of its own: the main window, the taskbar button, a widget on the desktop, the Widgets board of Windows and a csv file on disk.',
	columns: 5,
	// five columns share the text column: 145 each, which leaves 121 inside a container, room for two
	// chips side by side
	fitWidth: TextColumn,
	columnGap: 8,
	ruler: 'top', // beside the bands the ruler would cost a sixth of the column
	bands: [
		{ id: 'tick', label: 'one tick', note: 'on the polling thread' },
		// what the bar of a container is stands in the caption; a band name does not say it again
		{ id: 'listeners', label: 'what listens' },
		{ id: 'surfaces', label: 'what it draws with it', note: 'they bind, they do not poll' }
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
			chips: [
				'CPU temp',
				'CPU load',
				'CPU power',
				'CPU clock',
				'GPU temp',
				'GPU load',
				'RAM used',
				'Drive C',
				'Fan 1',
				'Wi-Fi',
				'+ the rest'
			],
			note: 'one list, every sensor the machine reports, once per tick'
		},

		// what listens, and what stays in it
		{
			id: 'treeservice',
			band: 'listeners',
			column: 0,
			territory: 'ours',
			label: 'the hardware tree',
			chips: ['CPU temp', 'CPU load', 'GPU temp', 'RAM used', '+ the rest'],
			note: 'a live object each, its latest value, updated in place'
		},
		{
			id: 'taskbar',
			band: 'listeners',
			column: 1,
			territory: 'ours',
			label: 'the taskbar widget',
			chips: ['CPU temp', 'GPU temp'],
			note: 'a graph each, twice: the button and the flyout keep their own'
		},
		{
			id: 'widget',
			band: 'listeners',
			column: 2,
			territory: 'ours',
			label: 'a desktop widget',
			chips: ['CPU load', 'RAM used'],
			note: 'a graph each, a point per tick for the span it shows'
		},
		{
			id: 'board',
			band: 'listeners',
			column: 3,
			territory: 'ours',
			label: 'the widgets provider',
			chips: ['CPU temp', 'GPU load'],
			note: 'a graph each, plus the card it renders from them'
		},
		{
			id: 'csv',
			band: 'listeners',
			column: 4,
			territory: 'ours',
			label: 'the CSV log',
			chips: [],
			note: 'nothing: the row is written on the polling thread and forgotten'
		},

		// what it draws with it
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
			note: 'one window per profile'
		},
		{
			id: 'boardui',
			band: 'surfaces',
			column: 3,
			territory: 'outside',
			label: 'the Widgets board',
			note: 'Windows draws it; a second exe of ours feeds it'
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

		{ from: 'treeservice', to: 'pages' },
		{ from: 'taskbar', to: 'taskbarui' },
		{ from: 'widget', to: 'widgetui' },
		{ from: 'board', to: 'boardui', label: 'over a pipe' },
		{ from: 'csv', to: 'csvfile' }
	],
	legend: [{ territory: 'outside', label: 'another process, outside the app' }]
};
