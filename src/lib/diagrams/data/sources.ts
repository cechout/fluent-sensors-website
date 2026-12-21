// where a reading comes from: the hardware at the top, the loop at the bottom, and every territory it
// passes through in between; every arrow carries a value and so runs with the reading direction, while
// the calls that fetch it run the other way
//
// the spans in the driver band are the statement of the drawing: PawnIO covers exactly three kinds of
// hardware, and the drivers that are already on the machine cover the other six
//
// the frames carry what the ruler cannot: what runs inside our own process, and which of that is our own
// code; where a box runs is the ruler, so the frames say nothing about it
//
// the nine at the top are hardware and take the square frame of a part, the same shape they have in the
// drawing of the board; the three code frames say whose code it is, which is nothing to say about silicon
//
// every api named here was read off the binaries: the pawnio module list and the nvapi, adl and ioctl
// entry points in LibreHardwareMonitorLib, and the calls in WinSensorSource
//
// LibreHardwareMonitorLib opens \\?\GLOBALROOT\Device\PawnIO itself with CreateFileW and talks to it
// with DeviceIoControl, so PawnIOLib, the user mode half the PawnIO installer ships, is not in this path

import type { StackData } from '#lib/diagrams/stack.ts';

// what the running text of the documentation page measures; the drawing is built to it rather than
// scaled into it, so the labels keep the size they were drawn for
const TextColumn = 760;

export const SensorSources: StackData = {
	title: 'Where a reading comes from',
	description:
		'Five bands from the hardware down into the app. Nine kinds of hardware sit at the top. The PawnIO kernel driver covers the first three, CPU, Super IO and embedded controller, and the memory SPD; the drivers that ship with Windows and with the graphics driver cover the other six, graphics, battery, power supply, drives, network and display. Below the ring boundary, LibreHardwareMonitorLib reads the PawnIO device with one ioctl per value and calls the vendor libraries and the device ioctls for the rest, and WinSensorSource calls the Windows display, storage and wlan APIs. Drives and network are read through both. The polling loop merges the two into one list.',
	columns: 9,
	// nine columns share the text column: 77 each, which leaves 53 inside a tile and still fits the
	// longest hardware name on one line at the full label size
	fitWidth: TextColumn,
	columnGap: 8,
	ruler: 'top', // beside the bands the ruler would cost a sixth of the column
	bands: [
		{ id: 'hardware', region: ['SILICON'], label: 'the hardware' },
		{ id: 'drivers', region: ['RING 0', 'KERNEL MODE'], label: 'drivers' },
		{ id: 'call', region: ['RING 3', 'USER MODE'], label: 'the call' },
		{ id: 'readers', label: 'the readers' },
		{ id: 'loop', label: 'the loop' }
	],
	membranes: [{ after: 'hardware' }, { after: 'drivers' }],
	boxes: [
		// --- the hardware, in the order that keeps both driver spans in one piece ---
		{ id: 'cpu', band: 'hardware', column: 0, label: 'CPU', territory: 'hardware' },
		{ id: 'lpc', band: 'hardware', column: 1, label: 'super IO, EC', territory: 'hardware' },
		{ id: 'spd', band: 'hardware', column: 2, label: 'memory SPD', territory: 'hardware' },
		{ id: 'gpu', band: 'hardware', column: 3, label: 'GPU', territory: 'hardware' },
		{ id: 'battery', band: 'hardware', column: 4, label: 'battery', territory: 'hardware' },
		{ id: 'psu', band: 'hardware', column: 5, label: 'power supply', territory: 'hardware' },
		{ id: 'drives', band: 'hardware', column: 6, label: 'drives', territory: 'hardware' },
		{ id: 'net', band: 'hardware', column: 7, label: 'network', territory: 'hardware' },
		{ id: 'display', band: 'hardware', column: 8, label: 'display', territory: 'hardware' },

		// --- the drivers; one you install covers three kinds of hardware, the ones already there cover six ---
		{
			id: 'pawnio',
			band: 'drivers',
			column: 0,
			span: 3,
			territory: 'outside',
			label: 'PawnIO',
			note: 'runs LibreHardwareMonitors own signed modules in ring 0; they execute rdmsr, port I/O and PCI config cycles and return the raw register values'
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
			id: 'pawnDevice',
			band: 'call',
			column: 0,
			span: 3,
			territory: 'in-process',
			label: 'the PawnIO ioctl',
			// the device path is one unbreakable word that no longer fits three narrow columns, so the text
			// under the drawing names it instead
			note: 'opens the PawnIO device with CreateFile and sends it one DeviceIoControl per value'
		},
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
		{ from: 'pawnio', to: 'pawnDevice' },
		{ from: 'pawnDevice', to: 'lhm' },
		{ from: 'lhmApi', to: 'lhm' },
		{ from: 'winApi', to: 'winSource' },
		{ from: 'lhm', to: 'service', accent: true },
		{ from: 'winSource', to: 'service', accent: true }
	],
	// the two solid frames say what they are once the filled ones are read as the app; only the dashed one
	// needs telling, and a dash pattern is quicker shown than described
	legend: [{ territory: 'in-process', label: 'runs inside our app, but we did not write it' }]
	// no side rail: it would take its margin out of the text column and leave the last tile short of the
	// edge the text ends at, so the reading direction is said in the caption instead
};
