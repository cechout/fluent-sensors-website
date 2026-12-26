// one setting and the five places it touches: the statement is that a setting is one value handed on from
// place to place, and that the second place is four edits and not one
//
// it is drawn on a real setting, a switch with exactly one reader; a made up one would leave the reader
// looking for a file that does not exist
//
// the page keeps the words as a chip and not as a box beside it: nothing flows from them into the service,
// they are what the page is written with
//
// the accent is the way between the file and the running app; the two parts of the service on it are the
// ones a build does not miss, which is what the paragraph under the list is about
//
// every box is ours, so there is no legend

import type { StackData } from '#lib/diagrams/stack.ts';

// what the running text of the documentation page measures; the drawing is built to it rather than
// scaled into it, so the labels keep the size they were drawn for
const TextColumn = 760;

export const OneSetting: StackData = {
	title: 'One setting, five places',
	columns: 2,
	fitWidth: TextColumn,
	bands: [
		{ id: 'file', label: 'the file', note: 'what is saved' },
		{ id: 'value', label: 'the value', note: 'while the app runs' },
		{ id: 'users', label: 'who uses it' }
	],
	boxes: [
		{
			id: 'data',
			band: 'file',
			column: 0,
			span: 2,
			territory: 'ours',
			accent: true,
			label: '① AppSettingsData',
			note: 'the default, and the shape of settings.json'
		},
		{
			id: 'service',
			band: 'value',
			column: 0,
			span: 2,
			territory: 'ours',
			label: '② SettingsService',
			chips: [
				'field',
				'property',
				{ text: 'LoadFromData', accent: true },
				{ text: 'ToData', accent: true }
			]
		},
		{
			id: 'page',
			band: 'users',
			column: 0,
			territory: 'ours',
			label: '③ SettingsPage',
			subtitle: 'the switch',
			chips: ['④ Resources.resw'],
			note: 'the words beside it'
		},
		{
			id: 'feature',
			band: 'users',
			column: 1,
			territory: 'ours',
			label: '⑤ UpdateService',
			note: 'asks before it checks'
		}
	],
	edges: [
		{ from: 'data', to: 'service', accent: true },
		{ from: 'service', to: 'page' },
		{ from: 'service', to: 'feature' }
	]
};
