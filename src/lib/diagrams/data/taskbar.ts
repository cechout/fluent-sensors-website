// the one thing about the taskbar button that a paragraph cannot hold: it is not a window of ours that
// sits over the taskbar, it is a window of ours that lives inside the taskbars own window
//
// the membrane carries the whole statement, the way it does in the drawing of the two processes: above
// it we have a top level window like any other, below it the same window is a child of Shell_TrayWnd and
// has given up everything a top level window owns, its z-order first of all
//
// the top box is named the way the drawing of where a reading goes names it, not after its class: a
// reader who met it there meets the same box here, opened up, and the class is the note under the name;
// the class comes from the taskbar library, which is our own code in our own process, so the frame stays
//
// the taskbar is a container and its parts are chips, which is the second thing the drawing had to get
// right: as boxes beside the widget they were thrown out by the checker, since nothing flowed to them
// and a stacked drawing is a drawing of movement; as chips they are what the one box keeps, the arrow
// lands on its bar, and the bar is the gate the container device exists for
// without them the drawing said our window is a child of the taskbar and nothing else, which left the
// placement rules of the running text pointing at a level the reader could not see
//
// the accent is one path and it is the whole drawing: our window, the call, and our chip among the
// parts Windows put there

import type { StackData } from '#lib/diagrams/stack.ts';

// what the running text of the documentation page measures; the drawing is built to it rather than
// scaled into it, so the labels keep the size they were drawn for
const TextColumn = 760;

export const InsideTheTaskbar: StackData = {
	title: 'A window of ours, inside the taskbars window',
	columns: 1,
	fitWidth: TextColumn,
	bands: [
		{ id: 'ours', label: 'our process', note: 'builds an ordinary window' },
		{ id: 'bar', label: 'the taskbar', note: 'one window, drawn by Windows' }
	],
	// the statement of the drawing: one call moves a window from one side of this line to the other
	membranes: [
		{ after: 'ours', above: 'a window of our own', below: 'a child of the taskbars window' }
	],
	boxes: [
		{
			id: 'window',
			band: 'ours',
			column: 0,
			territory: 'ours',
			accent: true,
			label: 'the taskbar button',
			note: 'TaskbarWidgetWindow, from our taskbar library; a WinUI window like any other'
		},
		{
			id: 'bar',
			band: 'bar',
			column: 0,
			territory: 'outside',
			label: 'Shell_TrayWnd',
			chips: [
				'Start',
				'search',
				'task view',
				'the task buttons',
				{ text: 'the widget', accent: true },
				'the tray',
				'the clock'
			]
		}
	],
	// the arrow lands on the bar of the container rather than on one of the chips: what the call hands
	// over is the window, and which of its children the taskbar then draws it as is the chip
	edges: [{ from: 'window', to: 'bar', label: 'SetParent', accent: true }],
	// the same line the drawings on either side of this one carry, for the same frame
	legend: [{ territory: 'outside', label: 'not our code at all' }]
};
