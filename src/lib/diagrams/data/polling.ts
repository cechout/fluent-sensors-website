// the two drawings about the polling loop: how three rules keep the cadence, and where the read sits
// inside one interval
//
// the numbers are a worked example at the default rate, 250 ms, over one read sequence: 70 ms, then a
// fast 40, then a slow 85; the loop measures the real ones and keeps the last eight
//
// every row runs the same three reads, because a read never takes the same time twice and that is the
// whole problem the three rules answer; a drawing that varied the read only in the row where it hurts
// would hide the cause and make that row look arbitrary
//
// what the app does, read off HardwareMonitorService.LoopAsync: it starts the read at
// interval minus the slowest of the last eight reads minus a 5 ms margin, and then holds the payload
// until the deadline, so the broadcast never moves with the read; the prediction buys freshness, the
// hold buys the cadence

import type { TimeData } from '#lib/diagrams/time.ts';

// what the running text of the documentation measures; a drawing is built to it rather than scaled into
// it, so the labels keep the size they were drawn for
const TextColumn = 760;

// three rules against the same clock; the dashed lines are where a broadcast is meant to land
export const PollingCadence: TimeData = {
	title: 'Three rules for the same interval',
	description:
		'A time axis in steps of 250 ms with three rows above it. Every row reads the same three times: 70 ms, 40 ms and 85 ms. The first rule waits the full interval after each read, so the broadcasts fall behind by the sum of the reads: 70 ms, then 110, then 195. The second subtracts the last read, so it is off by the difference to the next one: on the mark once, then 30 ms early after the fast read, then 15 ms late after the slow one. The third, the one the app uses, starts its read so it ends just before the deadline and holds the payload until the deadline, so all three broadcasts land on the mark.',
	fitWidth: TextColumn,
	axis: { every: 250, count: 5, unit: 'ms' },
	rows: [
		{
			label: 'first try',
			segments: [
				// the two kinds are named here, the first time they appear in the chapter
				{ length: 250, kind: 'wait', label: 'wait' },
				{ length: 70, kind: 'read', label: 'read' },
				{ length: 250, kind: 'wait' },
				{ length: 40, kind: 'read' },
				{ length: 250, kind: 'wait' },
				{ length: 85, kind: 'read' }
			],
			brackets: [
				{ from: 250, to: 320, label: '70 ms late', error: true, line: 0 },
				{ from: 500, to: 610, label: '110 ms late', error: true, line: 0 },
				{ from: 750, to: 945, label: '195 ms late', error: true, line: 0 }
			],
			note: 'waits the whole interval after the read, so every tick carries that read again and the drift is the sum of them'
		},
		{
			label: 'second try',
			segments: [
				{ length: 180, kind: 'wait' },
				{ length: 70, kind: 'read' },
				{ length: 180, kind: 'wait' },
				{ length: 40, kind: 'read' },
				{ length: 210, kind: 'wait' },
				{ length: 85, kind: 'read' }
			],
			brackets: [
				{ from: 0, to: 250, label: '250 ms', line: 0 },
				{ from: 470, to: 500, label: '30 ms early', error: true, line: 0 },
				{ from: 750, to: 765, label: '15 ms late', error: true, line: 0 }
			],
			note: 'subtracts the last read, so it is off by whatever the next one does differently: early after a quick read, late after a slow one, and right only while two reads run the same'
		},
		{
			label: 'in the app',
			accent: true,
			segments: [
				{ length: 160, kind: 'wait' },
				{ length: 70, kind: 'read' },
				// the payload waits here for the deadline; the name shows in the one hold wide enough
				// to hold it, which is the hold after the quick read
				{ length: 20, kind: 'hold', label: 'hold' },
				{ length: 160, kind: 'wait' },
				{ length: 40, kind: 'read' },
				{ length: 50, kind: 'hold', label: 'hold' },
				{ length: 160, kind: 'wait' },
				{ length: 85, kind: 'read' },
				{ length: 5, kind: 'hold', label: 'hold' }
			],
			brackets: [
				{ from: 0, to: 250, label: '250 ms', line: 0 },
				{ from: 250, to: 500, label: '250 ms', line: 0 },
				{ from: 500, to: 750, label: '250 ms', line: 0 }
			],
			// kept to one line: the monospace variant draws a note about 5 percent wider than the layout
			// budgets for, so a note that fills the track runs off the frame there
			note: 'plans the read to end just before the deadline, then holds the payload until it'
		}
	]
};

// one interval, twice: the arrangement the loop uses and the one it does not
// both end on the deadline, since the payload is held until it either way; what changes is how old the
// number is by then
export const PollingTick: TimeData = {
	title: 'Where the read sits inside one interval',
	description:
		'The same 250 ms interval drawn twice, from one broadcast to the next. In the first, the loop waits 160 ms, reads for 70 and holds the payload for the last 20, so the number is 20 ms old when it goes out. In the second, it reads first and waits afterwards: the broadcast lands at the same moment, but the number has waited 180 ms by then.',
	fitWidth: TextColumn,
	rows: [
		{
			label: 'what runs',
			accent: true,
			segments: [
				{ length: 160, kind: 'wait', label: 'wait' },
				{ length: 70, kind: 'read', label: 'read' },
				{ length: 20, kind: 'hold', label: 'hold' }
			],
			marks: [
				{ at: 0, label: 'broadcast' },
				{ at: 250, label: 'broadcast' }
			],
			brackets: [{ from: 230, to: 250, label: '20 ms old' }],
			span: { from: 0, to: 250, label: 'the rate you set, 250 ms' },
			note: 'the wait is planned so the read ends just before the deadline, five milliseconds of margin against the slowest of the last eight reads, and the payload is held for what is left'
		},
		{
			label: 'the other way',
			segments: [
				{ length: 70, kind: 'read', label: 'read' },
				{ length: 180, kind: 'wait', label: 'wait' }
			],
			marks: [
				{ at: 0, label: 'broadcast' },
				{ at: 250, label: 'broadcast' }
			],
			brackets: [{ from: 70, to: 250, label: '180 ms old when it goes out', error: true }],
			note: 'the same cadence and the same read, and a number on screen that is most of an interval behind the machine'
		}
	]
};
