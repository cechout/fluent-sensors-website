// the two drawings about the polling loop: how three rules keep the cadence, and where the read sits
// inside one interval
//
// the numbers are a worked example at the default rate, 250 ms, with a read that takes 70 ms and
// sometimes only 40; the loop itself measures the real one

import type { TimeData } from '#lib/diagrams/time.ts';

// what the running text of the documentation measures; a drawing is built to it rather than scaled into
// it, so the labels keep the size they were drawn for
const TextColumn = 760;

// three rules against the same clock; the dashed lines are where a broadcast is meant to land
// only the first two intervals are marked: past those, each rule only keeps doing what it already does
export const PollingCadence: TimeData = {
	title: 'Three rules for the same interval',
	description:
		'A time axis in steps of 250 ms with three rows above it. The first rule waits the full interval after reading, so each broadcast lands 70 ms later than the one before: 70 ms late, then 140 ms late. The second subtracts the previous read, so a faster read makes it fire 30 ms early and the gaps alternate between 220 and 280 ms. The third, the one the app uses, lands on every mark.',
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
				{ length: 70, kind: 'read' },
				{ length: 250, kind: 'wait' },
				{ length: 70, kind: 'read' }
			],
			brackets: [
				{ from: 250, to: 320, label: '70 ms late', error: true, line: 0 },
				{ from: 500, to: 640, label: '140 ms late', error: true, line: 0 }
			],
			note: 'waits the whole interval after the read, so every tick carries the read time again and the drift only grows'
		},
		{
			label: 'second try',
			segments: [
				{ length: 180, kind: 'wait' },
				{ length: 40, kind: 'read' },
				{ length: 210, kind: 'wait' },
				{ length: 70, kind: 'read' },
				{ length: 180, kind: 'wait' },
				{ length: 40, kind: 'read' }
			],
			brackets: [
				{ from: 0, to: 220, label: '220 ms', line: 0 },
				{ from: 220, to: 500, label: '280 ms', line: 0 },
				{ from: 220, to: 250, label: '30 ms early', error: true, line: 1 }
			],
			note: 'subtracts the last read, so a quicker one fires early; the gaps alternate and every graph shows it as a stutter'
		},
		{
			label: 'in the app',
			accent: true,
			segments: [
				{ length: 180, kind: 'wait' },
				{ length: 70, kind: 'read' },
				{ length: 180, kind: 'wait' },
				{ length: 70, kind: 'read' },
				{ length: 180, kind: 'wait' },
				{ length: 70, kind: 'read' }
			],
			brackets: [
				{ from: 0, to: 250, label: '250 ms', line: 0 },
				{ from: 250, to: 500, label: '250 ms', line: 0 }
			],
			note: 'the deadline is the last broadcast plus the interval, and the wait can only overshoot it, never fall short'
		}
	]
};

// one interval, twice: the arrangement the loop uses and the one it does not
// the read sits at the end in both drawings of the app, so the only thing the loop can move is how long
// it idles first
export const PollingTick: TimeData = {
	title: 'Where the read sits inside one interval',
	description:
		'The same 250 ms interval drawn twice, from one broadcast to the next. In the first, the loop idles for 180 ms and reads last, so the value is a few milliseconds old when it is broadcast. In the second, it reads first and idles afterwards: the cadence is the same, but the value waits 180 ms before it goes out.',
	fitWidth: TextColumn,
	rows: [
		{
			label: 'what runs',
			accent: true,
			segments: [
				{ length: 180, kind: 'wait', label: 'wait' },
				{ length: 70, kind: 'read', label: 'read' }
			],
			marks: [
				{ at: 0, label: 'broadcast' },
				{ at: 250, label: 'broadcast' }
			],
			span: { from: 0, to: 250, label: 'the rate you set, 250 ms' },
			note: 'the wait is planned so the read ends just before the deadline, five milliseconds of margin against the slowest of the last eight reads'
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
			note: 'the same cadence, the same read, and a number on screen that is most of an interval behind the machine'
		}
	]
};
