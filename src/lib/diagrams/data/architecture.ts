// the big picture of the app: a reading from the chip to the surface it shows on
// the labels name the part the way the documentation talks about it, the notes carry the type name
import type { FlowData } from '#lib/diagrams/flow.ts';

export const Architecture: FlowData = {
	title: 'How Fluent Sensors reads your hardware',
	description:
		'Five steps from left to right: the hardware, the driver and the Windows APIs that reach it, the two sensor sources, the polling loop with the hardware tree, and the surfaces that show the values.',
	lanes: [
		{ id: 'hardware', label: 'Hardware' },
		{ id: 'access', label: 'Access' },
		{ id: 'sources', label: 'Sources' },
		{ id: 'engine', label: 'Engine' },
		{ id: 'surfaces', label: 'Surfaces' }
	],
	nodes: [
		{
			id: 'chips',
			lane: 'hardware',
			label: 'CPU, GPU, board',
			note: 'registers, on-die sensors'
		},
		{
			id: 'devices',
			lane: 'hardware',
			label: 'Drives, Wi-Fi, display',
			note: 'what Windows knows'
		},

		{ id: 'pawnio', lane: 'access', label: 'PawnIO', note: 'kernel driver' },
		{ id: 'winapi', lane: 'access', label: 'Windows APIs', note: 'WMI, WLAN, DDC/CI' },

		{ id: 'lhm', lane: 'sources', label: 'LibreHardwareMonitor', note: 'read inside the loop' },
		{
			id: 'winsource',
			lane: 'sources',
			label: 'Windows sensors',
			note: 'own thread and cadence'
		},

		{
			id: 'loop',
			lane: 'engine',
			label: 'The polling loop',
			note: 'one payload per tick',
			accent: true
		},
		{
			id: 'tree',
			lane: 'engine',
			label: 'The hardware tree',
			note: 'kept on the UI thread',
			accent: true
		},

		{ id: 'sensors', lane: 'surfaces', label: 'Sensors page', note: 'rows and profiles' },
		{ id: 'graphs', lane: 'surfaces', label: 'Graphs page', note: 'one point per tick' },
		{ id: 'desktop', lane: 'surfaces', label: 'Desktop widgets', note: 'up to five windows' },
		{ id: 'taskbar', lane: 'surfaces', label: 'Taskbar widget', note: 'set into the taskbar' },
		{ id: 'board', lane: 'surfaces', label: 'Widgets board', note: 'Store build only' },
		{ id: 'csv', lane: 'surfaces', label: 'CSV logging', note: 'while it records' }
	],
	edges: [
		{ from: 'chips', to: 'pawnio' },
		{ from: 'devices', to: 'winapi' },
		{ from: 'pawnio', to: 'lhm' },
		{ from: 'winapi', to: 'winsource' },
		{ from: 'lhm', to: 'loop', accent: true },
		{ from: 'winsource', to: 'loop', label: 'merged' },
		{ from: 'loop', to: 'tree', accent: true },
		{ from: 'tree', to: 'sensors' },
		{ from: 'tree', to: 'graphs' },
		{ from: 'tree', to: 'desktop' },
		{ from: 'tree', to: 'taskbar' },
		{ from: 'tree', to: 'board' },
		{ from: 'tree', to: 'csv' }
	]
};
