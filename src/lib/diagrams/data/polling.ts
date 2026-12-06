// the cadence of the polling loop and the anatomy of one tick
// every graph shifts exactly one point per broadcast, so the configured rate is the target and the floor
// at once; the two waits that were tried first are kept in the picture, because the drift is the point
import type { TimeData } from '#lib/diagrams/time.ts';

export const PollingCadence: TimeData = {
	title: 'Why the polling loop is hand written',
	description:
		'Four rows of ticks on one time axis. The wanted cadence is even. Waiting a full interval after the read stretches every tick by the read time. Sizing the wait from the previous read makes the cadence drift below the configured rate. The loop in the app keeps the even spacing.',
	scale: 0.62, // px per ms
	rows: [
		{
			label: 'Wanted',
			segments: tick(250, 4),
			note: 'even; one graph point each'
		},
		{
			label: 'First try',
			segments: tick(350, 3),
			note: 'interval plus read time: 250 ms broadcast every 350 ms'
		},
		{
			label: 'Second try',
			segments: [250, 200, 290, 210].map((length) => ({ length, kind: 'tick' as const })),
			note: 'drifts below the rate when a read returns faster than the last'
		},
		{
			label: 'In the app',
			segments: tick(250, 4),
			accent: true,
			note: 'deadline is the last broadcast plus one interval'
		}
	]
};

export const PollingTick: TimeData = {
	title: 'One tick of the polling loop',
	description:
		'A single interval from one broadcast to the next. The loop waits first and reads last, so the values are as fresh as possible when they go out; the read is planned to end just before the deadline, measured against the slowest of the recent reads.',
	scale: 2.4,
	rows: [
		{
			label: 'One tick',
			accent: true,
			segments: [
				{ length: 180, kind: 'wait', label: 'wait' },
				{ length: 70, kind: 'read', label: 'read' }
			],
			marks: [
				{ at: 0, label: 'broadcast' },
				{ at: 250, label: 'deadline, next broadcast' }
			],
			span: { from: 0, to: 250, label: 'one interval' }
		}
	]
};

// a row of ticks of the same length
function tick(length: number, count: number) {
	return Array.from({ length: count }, () => ({ length, kind: 'tick' as const }));
}
