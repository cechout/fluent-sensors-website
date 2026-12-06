// where a reading goes: one event per tick, five listeners, and only one of them builds the tree the
// pages bind to
//
// the correction worth drawing is that the tree is not the single path to a surface; the widgets and the
// csv log read the payload of the tick itself and never touch it

import type { StackData } from '#lib/diagrams/stack.ts';

export const SensorFanOut: StackData = {
	title: 'Where a reading goes',
	description:
		'The polling loop raises one event per tick with the full list of readings. Five services listen: the hardware tree, the taskbar widget, the desktop widget, the widgets board and the CSV log. Only the hardware tree marshals the list to the UI thread and keeps a live object per sensor; the pages of the main window bind to that. The other four keep only the sensors they show and never touch the tree.',
	columns: 5,
	bands: [
		{ id: 'tick', label: 'one tick', note: 'on the polling thread' },
		{ id: 'listeners', label: 'what listens', note: 'five, straight on the event' },
		{ id: 'tree', label: 'the live tree', note: 'one object per sensor' },
		{ id: 'views', label: 'the surfaces', note: 'they bind, they do not poll' }
	],
	membranes: [{ after: 'listeners', above: 'the polling thread', below: 'the UI thread' }],
	boxes: [
		{
			id: 'event',
			band: 'tick',
			column: 0,
			span: 5,
			territory: 'ours',
			accent: true,
			label: 'HardwareDataUpdated',
			note: 'one list of readings, raised once per tick on the polling thread'
		},
		{
			id: 'treeservice',
			band: 'listeners',
			column: 0,
			territory: 'ours',
			accent: true,
			label: 'LhmHardwareTreeService',
			note: 'the only one that crosses to the UI thread'
		},
		{
			id: 'taskbar',
			band: 'listeners',
			column: 1,
			territory: 'ours',
			label: 'TaskbarWidgetViewModel',
			note: 'keeps only the sensors on the taskbar'
		},
		{
			id: 'widget',
			band: 'listeners',
			column: 2,
			territory: 'ours',
			label: 'WidgetViewModel',
			note: 'one per desktop widget window'
		},
		{
			id: 'board',
			band: 'listeners',
			column: 3,
			territory: 'ours',
			label: 'WidgetBoardService',
			note: 'hands them to the widgets board over a pipe'
		},
		{
			id: 'csv',
			band: 'listeners',
			column: 4,
			territory: 'ours',
			label: 'CsvLoggingService',
			note: 'writes a row and stays off the UI thread entirely'
		},
		{
			id: 'treedata',
			band: 'tree',
			column: 0,
			span: 2,
			territory: 'ours',
			accent: true,
			label: 'a hardware instance, its sensors',
			note: 'updated in place, so a bound view redraws without being told'
		},
		{
			id: 'pages',
			band: 'views',
			column: 0,
			span: 2,
			territory: 'ours',
			label: 'sensors, start, the performance pages, settings',
			note: 'plus SensorRow and AppStatusService; the selection of what to show comes from somewhere else'
		}
	],
	edges: [
		{ from: 'event', to: 'treeservice', accent: true },
		{ from: 'event', to: 'taskbar' },
		{ from: 'event', to: 'widget' },
		{ from: 'event', to: 'board' },
		{ from: 'event', to: 'csv' },
		{ from: 'treeservice', to: 'treedata', accent: true, label: 'dispatched' },
		{ from: 'treedata', to: 'pages', accent: true }
	]
};
