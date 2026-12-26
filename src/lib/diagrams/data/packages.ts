// one app and the three packages it ships in: the statement is that all three carry the same app, and that
// one pipeline makes all three
//
// the app stands in each package as one tag over the rule, the way a part of the app stands in a window of
// the library; under the rule is only what the package adds, so what tells the three apart is what is left
// to read
//
// the pipeline is a box of its own and not a word on an arrow: an arrow from the app to a package reads as
// if somebody had packed it by hand
//
// the number belongs to the package: the table and the points of the chapter give it the same one
//
// who publishes and when is not in it, that is an order in time and not what is packed into what

import type { StackData } from '#lib/diagrams/stack.ts';

// what the running text of the documentation page measures; the drawing is built to it rather than
// scaled into it, so the labels keep the size they were drawn for
const TextColumn = 760;

export const ThreePackages: StackData = {
	title: 'One app, one pipeline, three packages',
	columns: 3,
	fitWidth: TextColumn,
	bands: [
		{ id: 'source', label: 'the source', note: 'one version' },
		{ id: 'pipeline', label: 'the pipeline', note: 'every run is public' },
		{ id: 'packages', label: 'the packages', note: 'what goes around the app' },
		{ id: 'places', label: 'where you get it' }
	],
	// sets the places apart from what is made above them; no names on it, the bands beside it have theirs
	membranes: [{ after: 'packages' }],
	boxes: [
		{
			id: 'app',
			band: 'source',
			column: 0,
			span: 3,
			territory: 'ours',
			accent: true,
			label: 'the app',
			note: 'one publish profile, built for x64'
		},
		{
			id: 'actions',
			band: 'pipeline',
			column: 0,
			span: 3,
			territory: 'outside',
			label: 'GitHub Actions',
			note: 'release.yml builds and packs all three on a version tag'
		},
		{
			id: 'installer',
			band: 'packages',
			column: 0,
			territory: 'ours',
			label: '① the installer',
			guest: 'the app',
			chips: ['start menu', 'uninstaller']
		},
		{
			id: 'portable',
			band: 'packages',
			column: 1,
			territory: 'ours',
			label: '② the portable zip',
			guest: 'the app',
			chips: ['portable.txt']
		},
		{
			id: 'store',
			band: 'packages',
			column: 2,
			territory: 'ours',
			label: '③ the Store package',
			guest: 'the app',
			chips: ['identity', 'widgets provider']
		},
		{
			id: 'release',
			band: 'places',
			column: 0,
			span: 2,
			territory: 'outside',
			label: 'a GitHub release',
			note: 'made by github-actions[bot]'
		},
		{
			id: 'microsoft-store',
			band: 'places',
			column: 2,
			territory: 'outside',
			label: 'the Microsoft Store',
			note: 'certifies it first'
		}
	],
	// the accent is the way of the app into the packages and ends there, where its tag takes over
	edges: [
		{ from: 'app', to: 'actions', accent: true },
		{ from: 'actions', to: 'installer', accent: true },
		{ from: 'actions', to: 'portable', accent: true },
		{ from: 'actions', to: 'store', accent: true },
		{ from: 'store', to: 'microsoft-store' }
	],
	// one release carries both files, so the two run into one head
	bundles: [{ from: ['installer', 'portable'], to: 'release' }],
	// not the line the other drawings carry for this frame: release.yml is our code, and what is somebody
	// elses here is the machine it runs on
	legend: [{ territory: 'outside', label: 'run by GitHub and Microsoft, not by us' }]
};
