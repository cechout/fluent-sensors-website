// the reach of PawnIO, drawn as a floor plan instead of a list: what sits on the board, what plugs into
// it, what hangs off it, and the spine that runs through everything a kernel driver has to reach
//
// the three parts on the spine are the whole of the driver story; everything else keeps reading when
// PawnIO is not installed

import type { BoardData } from '#lib/diagrams/board.ts';

// what the running text of the documentation measures; a drawing is built to it rather than scaled into
// it, so the labels keep the size they were drawn for
const TextColumn = 760;

export const BoardReach: BoardData = {
	title: 'What PawnIO actually reaches',
	description:
		'A floor plan of a PC. On the mainboard: the processor, the memory slots and the super IO chip, all three reached only through the PawnIO kernel driver, drawn joined by a spine. Also on the board, plugged into it or hanging off it: the graphics card, the drives, the network adapter, the display, the battery and the power supply, each of which already has an API in user mode. Without PawnIO the first three report nothing and the rest keep reading.',
	columns: 6,
	rows: 5,
	fitWidth: TextColumn,
	outline: { label: 'mainboard', fromRow: 2, toRow: 3 },
	spine: { through: ['cpu', 'ram', 'superio'] },
	legend: {
		driver: 'only PawnIO reaches these: privileged instructions and chip ports, which user mode may not run',
		api: 'these already have an API, with a driver from Microsoft or the vendor underneath it'
	},
	parts: [
		{
			id: 'display',
			label: 'display',
			note: 'DDC/CI and QueryDisplayConfig, down the cable',
			column: 1,
			row: 0,
			span: 3,
			reach: 'api',
			place: 'outside'
		},
		{
			id: 'cpu',
			label: 'CPU',
			note: 'MSR and SMU registers',
			column: 0,
			row: 2,
			span: 2,
			reach: 'driver',
			place: 'board'
		},
		{
			id: 'ram',
			label: 'memory slots',
			note: 'the SPD of each module, over the SMBus',
			column: 2,
			row: 2,
			span: 2,
			reach: 'driver',
			place: 'board'
		},
		{
			id: 'superio',
			label: 'super IO, EC',
			note: 'board fans, voltages, temperatures',
			column: 4,
			row: 2,
			span: 2,
			reach: 'driver',
			place: 'board'
		},
		{
			id: 'gpu',
			label: 'graphics',
			note: 'a card in a PCIe slot, or in the package on a laptop',
			column: 0,
			row: 3,
			span: 2,
			reach: 'api',
			place: 'slot'
		},
		{
			id: 'drives',
			label: 'drives',
			note: 'M.2 and SATA; storage IOCTLs and WMI',
			column: 2,
			row: 3,
			span: 2,
			reach: 'api',
			place: 'slot'
		},
		{
			id: 'network',
			label: 'network',
			note: 'onboard or a card; NetworkInterface and wlanapi',
			column: 4,
			row: 3,
			span: 2,
			reach: 'api',
			place: 'board'
		},
		{
			id: 'battery',
			label: 'battery',
			note: 'laptops only; the battery IOCTLs',
			column: 0,
			row: 4,
			span: 2,
			reach: 'api',
			place: 'outside'
		},
		{
			id: 'psu',
			label: 'power supply',
			note: 'only the ones that report over USB HID',
			column: 4,
			row: 4,
			span: 2,
			reach: 'api',
			place: 'outside'
		}
	]
};
