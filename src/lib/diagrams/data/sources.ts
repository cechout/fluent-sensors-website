// where a reading comes from: the hardware at the top, our two sources at the bottom, and every
// territory it passes through in between
//
// the split that runs down the middle is the whole point: only the left column needs a driver the user
// installs, and it covers three kinds of hardware, not all of them

import type { StackData } from '#lib/diagrams/stack.ts';

export const SensorSources: StackData = {
	title: 'Where a reading comes from',
	description:
		'Five bands from the hardware down into the app. The left column, CPU, mainboard and memory SPD, is reached through the PawnIO kernel driver. The right column, graphics, drives, network, display, battery and power supply, is reached through APIs that Windows and the vendors already ship. Both columns end in kernel mode; only the left one needs a driver the user installs. LibreHardwareMonitorLib reads from both, WinSensorSource reads from the right one only, and the polling loop merges them into one list.',
	columns: 4,
	bands: [
		{ id: 'hardware', label: 'the hardware', note: 'what actually measures' },
		{ id: 'kernel', label: 'kernel mode', note: 'full access to the machine' },
		{ id: 'apis', label: 'other peoples code', note: 'user mode, outside the app' },
		{ id: 'sources', label: 'our two sources', note: 'both inside the app' },
		{ id: 'loop', label: 'one loop' }
	],
	membranes: [
		{ after: 'hardware', above: 'silicon', below: 'software' },
		{ after: 'kernel', above: 'ring 0, kernel mode', below: 'ring 3, user mode' },
		{ after: 'apis', above: 'outside our process', below: 'inside our process' }
	],
	boxes: [
		{
			id: 'chips',
			band: 'hardware',
			column: 0,
			span: 2,
			territory: 'silicon',
			accent: true,
			label: 'CPU, mainboard, memory SPD',
			note: 'registers, chip ports and the SMBus; no API exists for any of them'
		},
		{
			id: 'devices',
			band: 'hardware',
			column: 2,
			span: 2,
			territory: 'silicon',
			label: 'graphics, drives, network, display, battery, power supply',
			note: 'every one of them sits on a bus that Windows enumerates'
		},
		{
			id: 'pawnio',
			band: 'kernel',
			column: 0,
			span: 2,
			territory: 'kernel',
			accent: true,
			label: 'PawnIO',
			note: 'installed separately; this, and only this, is why the app asks for administrator rights'
		},
		{
			id: 'drivers',
			band: 'kernel',
			column: 2,
			span: 2,
			territory: 'kernel',
			label: 'drivers from Microsoft and the vendors',
			note: 'already there, installed with Windows and with the graphics driver'
		},
		{
			id: 'device',
			band: 'apis',
			column: 0,
			span: 2,
			territory: 'foreign',
			accent: true,
			label: 'the PawnIO device',
			note: 'opened by name; one small module per chip is loaded into the driver'
		},
		{
			id: 'vendor',
			band: 'apis',
			column: 2,
			span: 2,
			territory: 'foreign',
			label: 'NVAPI, AMD ADL, storage IOCTLs, WMI, wlanapi, DDC/CI',
			note: 'one API per device family, each with a shape of its own'
		},
		{
			id: 'lhm',
			band: 'sources',
			column: 0,
			span: 2,
			territory: 'ours',
			accent: true,
			label: 'LibreHardwareMonitorLib',
			note: 'reaches into both columns above, not only the left one'
		},
		{
			id: 'win',
			band: 'sources',
			column: 2,
			span: 2,
			territory: 'ours',
			label: 'WinSensorSource',
			note: 'our own code, on its own thread: drive temperatures and free space, the Wi-Fi link rate, the displays'
		},
		{
			id: 'tick',
			band: 'loop',
			column: 0,
			span: 4,
			territory: 'ours',
			accent: true,
			label: 'HardwareMonitorService, the polling loop',
			note: 'reads LibreHardwareMonitor inside the tick, takes the last Windows values without waiting for them, and merges both into one list'
		}
	],
	edges: [
		{ from: 'chips', to: 'pawnio', accent: true },
		{ from: 'devices', to: 'drivers' },
		{ from: 'pawnio', to: 'device', accent: true },
		{ from: 'drivers', to: 'vendor' },
		{ from: 'device', to: 'lhm', accent: true },
		{ from: 'vendor', to: 'lhm' },
		{ from: 'vendor', to: 'win' },
		{ from: 'lhm', to: 'tick', accent: true },
		{ from: 'win', to: 'tick', label: 'last values' }
	]
};
