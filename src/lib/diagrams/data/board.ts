// the reach of PawnIO, drawn as a floor plan instead of a list: what sits on the board, what plugs into
// it, what hangs off it, and the rail under the parts a kernel driver is the only way to reach
//
// the three parts on the rail are the whole of the driver story; everything else keeps reading when
// PawnIO is not installed

import type { BoardData } from '#lib/diagrams/board.ts';

// what the running text of the documentation measures; a drawing is built to it rather than scaled into
// it, so the labels keep the size they were drawn for
const TextColumn = 760;

export const BoardReach: BoardData = {
	title: 'What PawnIO actually reaches',
	description:
		'A floor plan of a PC. Inside the mainboard, on a rail of their own: the processor, the memory chips and the super IO chip, the three parts nothing but the PawnIO kernel driver reaches. Also inside it, the graphics card and the drives in their sockets and the network adapter soldered on. Hanging off the board on leads: the display above it, the battery and the power supply under it. Everything but the three on the rail already has an API in user mode, and keeps reading when PawnIO is not installed.',
	columns: 6,
	rows: 4,
	fitWidth: TextColumn,
	// the name of a place, set like the territory headings of the stacked drawings
	outline: { label: 'THE MAINBOARD', fromRow: 1, toRow: 2 },
	rail: {
		through: ['cpu', 'ram', 'superio'],
		label: 'only PawnIO reaches these: privileged instructions and chip ports, which user mode may not run'
	},
	parts: [
		{
			id: 'display',
			label: 'display',
			note: 'DDC/CI and QueryDisplayConfig',
			column: 4,
			row: 0,
			span: 2,
			reach: 'api',
			place: 'outside'
		},
		{
			id: 'cpu',
			label: 'CPU',
			note: 'MSR and SMU registers',
			column: 0,
			row: 1,
			span: 2,
			reach: 'driver',
			place: 'board'
		},
		{
			id: 'ram',
			label: 'memory SPD',
			note: 'one chip per module, over the SMBus',
			column: 2,
			row: 1,
			span: 2,
			reach: 'driver',
			place: 'board'
		},
		{
			id: 'superio',
			label: 'super IO, EC',
			note: 'board fans, voltages, temperatures',
			column: 4,
			row: 1,
			span: 2,
			reach: 'driver',
			place: 'board'
		},
		{
			id: 'gpu',
			label: 'GPU',
			note: 'a card in a PCIe slot, or in the package on a laptop',
			column: 0,
			row: 2,
			span: 2,
			reach: 'api',
			place: 'slot'
		},
		{
			id: 'drives',
			label: 'drives',
			note: 'M.2 and SATA; storage IOCTLs and WMI',
			column: 2,
			row: 2,
			span: 2,
			reach: 'api',
			place: 'slot'
		},
		{
			id: 'network',
			label: 'network',
			note: 'onboard or a card; NetworkInterface and wlanapi',
			column: 4,
			row: 2,
			span: 2,
			reach: 'api',
			place: 'board'
		},
		{
			id: 'battery',
			label: 'battery',
			note: 'laptops only; the battery IOCTLs',
			column: 0,
			row: 3,
			span: 2,
			reach: 'api',
			place: 'outside'
		},
		{
			id: 'psu',
			label: 'power supply',
			note: 'only the ones that report over USB HID',
			column: 4,
			row: 3,
			span: 2,
			reach: 'api',
			place: 'outside'
		}
	]
};
