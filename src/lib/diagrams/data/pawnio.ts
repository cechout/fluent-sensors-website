// what the PawnIO kernel driver reaches and what is read in user mode beside it
// the split is the reason the app asks for administrator rights; checked against
// LibreHardwareMonitorLib 0.9.6, which carries one PawnIO module per job
import type { BracketData } from '#lib/diagrams/bracket.ts';

export const PawnIoReach: BracketData = {
	title: 'What the PawnIO driver covers',
	description:
		'Two groups. The CPU, the mainboard and the SPD of a memory module are only readable in kernel mode, through the PawnIO driver. The GPU, drives, network, display, battery and power supply are read in user mode through APIs that Windows and the vendors already provide.',
	groups: [
		{
			label: 'PawnIO',
			note: 'kernel driver, installed apart; the reason for the administrator rights',
			accent: true,
			rows: [
				{ label: 'CPU', note: 'MSR and SMU registers' },
				{ label: 'Mainboard', note: 'super IO chips, the embedded controller of a laptop' },
				{ label: 'RAM SPD', note: 'over the SMBus' }
			]
		},
		{
			label: 'User mode',
			note: 'no driver of ours; Windows and the vendors ship theirs underneath',
			rows: [
				{ label: 'GPU', note: 'NVAPI, AMD ADL, Intel IGCL, NVML, D3DKMT' },
				{ label: 'Drives', note: 'IOCTL_STORAGE and SMART' },
				{ label: 'Network', note: 'NetworkInterface, the native wlan api' },
				{ label: 'Display', note: 'DDC/CI, QueryDisplayConfig' },
				{ label: 'Battery', note: 'the battery IOCTLs' },
				{ label: 'Power supply', note: 'USB HID' }
			]
		}
	]
};
