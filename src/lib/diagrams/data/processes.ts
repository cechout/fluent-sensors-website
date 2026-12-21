// two processes of ours and the line between them: the app runs elevated because reading a cpu register
// needs a driver, and the Widgets board of Windows will not talk to an elevated com server, so one
// surface out of five needs a second exe
//
// the one statement is the membrane: everything above it runs with administrator rights, everything
// below it runs as the user, and the card crosses in one direction only
//
// the drawing shows no second arrow upward, although the pipe carries one: an edge of the stack engine
// runs out of the bottom of a box into the top of the one below it, and the direction here is the point
// the drawing is making, so a head pointing back would be fighting it; what comes back is in the caption
//
// the frames say whose code it is and nothing else, the way they do in the drawings of chapter one: the
// provider is our own code in another process, so it is filled, and the band under the membrane is what
// says it runs somewhere else

import type { StackData } from '#lib/diagrams/stack.ts';

// what the running text of the documentation page measures; the drawing is built to it rather than
// scaled into it, so the labels keep the size they were drawn for
const TextColumn = 760;

export const TwoProcesses: StackData = {
	title: 'Two processes, and the line between them',
	columns: 1,
	fitWidth: TextColumn,
	bands: [
		{ id: 'app', label: 'the app', note: 'reads the sensors, draws the card' },
		{ id: 'provider', label: 'the provider', note: 'holds the last card, answers the board' },
		{ id: 'board', label: 'the board', note: 'the only surface we never draw' }
	],
	// the one line the drawing exists for; the band names on either side say what the two parts are, the
	// membrane says what separates them
	membranes: [{ after: 'app', above: 'runs elevated', below: 'runs as you' }],
	boxes: [
		{
			id: 'app',
			band: 'app',
			column: 0,
			territory: 'ours',
			accent: true,
			label: 'FluentSensors.exe',
			note: 'requireAdministrator'
		},
		{
			id: 'provider',
			band: 'provider',
			column: 0,
			territory: 'ours',
			label: 'FluentSensors.WidgetProvider.exe',
			note: 'asInvoker, no window of its own'
		},
		{
			id: 'board',
			band: 'board',
			column: 0,
			territory: 'outside',
			label: 'the Widgets board',
			note: 'Windows draws it, in its own process'
		}
	],
	edges: [
		{ from: 'app', to: 'provider', label: 'the finished card', accent: true },
		// no label on this one: between two bands without a membrane the gap is 40, and a label centred
		// under a box that spans the whole drawing has nowhere to sit without crowding it; what the arrow
		// carries is in the two notes it runs between, and the call is named in the text
		{ from: 'provider', to: 'board' }
	],
	// here the frame says whose code it is, so the legend says that and not what the band already carries
	legend: [{ territory: 'outside', label: 'not our code at all' }]
};
