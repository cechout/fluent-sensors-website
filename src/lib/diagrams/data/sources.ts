// where a reading comes from: the hardware at the top, the loop at the bottom, and every territory it
// passes through in between
//
// the spans in the driver band are the statement of the drawing: PawnIO covers exactly three kinds of
// hardware, the drivers that are already on the machine cover the other six, and PawnIO is one box
// because it is one driver with a half on each side of the ring boundary
//
// the frames carry what the ruler cannot: what runs inside our own process, and which of that is our own
// code; where a box runs is the ruler, so the frames say nothing about it
//
// every api named here was read off the binaries: the pawnio module list and the nvapi, adl and ioctl
// entry points in LibreHardwareMonitorLib, and the calls in WinSensorSource

import type { StackData } from '#lib/diagrams/stack.ts';

export const SensorSources: StackData = {
	title: 'Where a reading comes from',
	description:
		'Five bands from the hardware down into the app. Nine kinds of hardware sit at the top. The PawnIO kernel driver covers the first three, CPU, Super IO and embedded controller, and the memory SPD; the drivers that ship with Windows and with the graphics driver cover the other six, graphics, battery, power supply, drives, network and display. Below the ring boundary, LibreHardwareMonitorLib calls the vendor libraries and the device ioctls, and WinSensorSource calls the Windows display, storage and wlan APIs. Drives and network are read through both. The polling loop merges the two into one list.',
	columns: 9,
	columnWidth: 98,
	bands: [
		{ id: 'hardware', region: ['SILICON'], label: 'the hardware' },
		{ id: 'drivers', region: ['RING 0', 'KERNEL MODE'], label: 'drivers' },
		{ id: 'call', region: ['RING 3', 'USER MODE'], label: 'the call' },
		{ id: 'readers', label: 'in our process' },
		{ id: 'loop', label: 'the loop' }
	],
	membranes: [{ after: 'hardware' }, { after: 'drivers' }],
	boxes: [
		// --- the hardware, in the order that keeps both driver spans in one piece ---
		{ id: 'cpu', band: 'hardware', column: 0, label: 'CPU', territory: 'outside' },
		{ id: 'lpc', band: 'hardware', column: 1, label: 'Super IO, EC', territory: 'outside' },
		{ id: 'spd', band: 'hardware', column: 2, label: 'RAM SPD', territory: 'outside' },
		{ id: 'gpu', band: 'hardware', column: 3, label: 'GPU', territory: 'outside' },
		{ id: 'battery', band: 'hardware', column: 4, label: 'Battery', territory: 'outside' },
		{ id: 'psu', band: 'hardware', column: 5, label: 'Power supply', territory: 'outside' },
		{ id: 'drives', band: 'hardware', column: 6, label: 'Drives', territory: 'outside' },
		{ id: 'net', band: 'hardware', column: 7, label: 'Network', territory: 'outside' },
		{ id: 'display', band: 'hardware', column: 8, label: 'Display', territory: 'outside' },

		// --- the drivers; PawnIO reaches down through the ring boundary into its own user mode half ---
		{
			id: 'pawnio',
			band: 'drivers',
			column: 0,
			span: 3,
			bands: 2,
			territory: 'outside',
			label: 'PawnIO',
			note: 'runs signed modules in ring 0 that execute rdmsr, port I/O and PCI config cycles, and return the raw register values',
			noteBelow: 'PawnIOLib opens the device and sends it one ioctl'
		},
		{
			id: 'winDrivers',
			band: 'drivers',
			column: 3,
			span: 6,
			territory: 'outside',
			label: 'Microsoft drivers + vendor drivers',
			note: 'already on the machine, installed with Windows and with the graphics driver'
		},

		// --- what each reader calls; the hardware each api serves is named, and drives and network are
		//     named twice because both readers go after them ---
		{
			id: 'lhmApi',
			band: 'call',
			column: 3,
			span: 3,
			territory: 'in-process',
			label: 'vendor libraries, device ioctls',
			note: 'NVAPI and AMD ADL for the GPU, SCSI and ATA pass through for the drives, the battery ioctls, USB HID for the power supply, NetworkInterface for the adapters'
		},
		{
			id: 'winApi',
			band: 'call',
			column: 6,
			span: 3,
			territory: 'in-process',
			label: 'Windows APIs',
			note: 'QueryDisplayConfig and DDC/CI for the displays, MSFT_PhysicalDisk over WMI for the drive temperature, DriveInfo for free space, wlanapi for the Wi-Fi link rate'
		},

		// --- the two readers; one of them is ours ---
		{
			id: 'lhm',
			band: 'readers',
			column: 0,
			span: 6,
			territory: 'in-process',
			label: 'LibreHardwareMonitorLib',
			note: 'one Update() per tick over every hardware the engine settings leave switched on'
		},
		{
			id: 'winSource',
			band: 'readers',
			column: 6,
			span: 3,
			territory: 'ours',
			label: 'WinSensorSource',
			note: 'adds free space and the Wi-Fi link rate, replaces the drive temperatures LHM reports, and brings the displays, which LHM has no hardware for'
		},

		{
			id: 'service',
			band: 'loop',
			column: 0,
			span: 9,
			territory: 'ours',
			accent: true,
			label: 'HardwareMonitorService',
			note: 'reads LHM inside the tick, takes the last Windows values without waiting for them, and merges both into one list'
		}
	],
	bundles: [
		{ from: ['cpu', 'lpc', 'spd'], to: 'pawnio' },
		{ from: ['gpu', 'battery', 'psu', 'drives', 'net', 'display'], to: 'winDrivers' }
	],
	edges: [
		{ from: 'winDrivers', to: 'lhmApi' },
		{ from: 'winDrivers', to: 'winApi' },
		{ from: 'pawnio', to: 'lhm' },
		{ from: 'lhmApi', to: 'lhm' },
		{ from: 'winApi', to: 'winSource' },
		{ from: 'lhm', to: 'service', accent: true },
		{ from: 'winSource', to: 'service', accent: true }
	],
	legend: [
		{ territory: 'outside', label: 'outside our process' },
		{ territory: 'in-process', label: 'in our process, code we did not write' },
		{ territory: 'ours', label: 'in our process, our own code' }
	]
};
