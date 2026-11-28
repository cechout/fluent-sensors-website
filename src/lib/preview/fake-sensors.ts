// fake sensors of the app preview: a few real looking readings that drift once a second
//
// the history before the first tick comes from a fixed seed, so the prerendered html and the hydrated
// page draw the same graphs

// === types ===

export type TypeGroup = 'temperature' | 'electrical' | 'load' | 'clock' | 'data';
export type HardwareKind = 'cpu' | 'gpu' | 'ram';

export interface Threshold {
	value: number;
	direction: 'above' | 'below'; // values on this side take the threshold color
	tone: 'success' | 'critical';
}

export interface FakeSensor {
	id: string;
	name: string;
	type: TypeGroup;
	unit: string;
	decimals: number;
	base: number; // the value the walk drifts back to
	spread: number; // largest step of one tick
	low: number;
	high: number;
	threshold?: Threshold;
	current: number;
	min: number;
	max: number;
	avg: number;
	samples: number;
	history: number[];
}

export interface FakeHardware {
	id: string;
	kind: HardwareKind;
	label: string;
	model: string;
	totalSensors: number;
	sensors: FakeSensor[];
}

// === colors ===

// the palettes of the app, one value for both themes
export const TypeColors: Record<TypeGroup, string> = {
	temperature: '#ec785b',
	electrical: '#e7ac2a',
	load: '#58a8fe',
	clock: '#ba93fb',
	data: '#4fce74'
};

export const HardwareColors: Record<HardwareKind, string> = {
	cpu: '#02b3bf',
	gpu: '#c67ed9',
	ram: '#4fa2f8'
};

// === model ===

export const HistoryLength = 60; // one point a second, the "last 60s" of the widget
export const TickMs = 1000;

type SensorSeed = Omit<FakeSensor, 'current' | 'min' | 'max' | 'avg' | 'samples' | 'history'>;

function sensor(seed: SensorSeed): FakeSensor {
	return {
		...seed,
		current: seed.base,
		min: seed.base,
		max: seed.base,
		avg: seed.base,
		samples: 0,
		history: []
	};
}

// the hardware tree of the sensor list, names and units as libre hardware monitor reports them
export function createHardware(): FakeHardware[] {
	const hardware: FakeHardware[] = [
		{
			id: 'cpu',
			kind: 'cpu',
			label: 'CPU',
			model: '12th Gen Intel Core i9-12900H',
			totalSensors: 87,
			sensors: [
				sensor({
					id: 'cpu-core-max',
					name: 'Core Max',
					type: 'temperature',
					unit: '°C',
					decimals: 1,
					base: 62,
					spread: 4,
					low: 38,
					high: 99,
					threshold: { value: 70, direction: 'below', tone: 'success' }
				}),
				sensor({
					id: 'cpu-package',
					name: 'CPU Package',
					type: 'electrical',
					unit: 'W',
					decimals: 1,
					base: 24,
					spread: 7,
					low: 5,
					high: 95,
					threshold: { value: 85, direction: 'above', tone: 'critical' }
				}),
				sensor({
					id: 'cpu-total',
					name: 'CPU Total',
					type: 'load',
					unit: '%',
					decimals: 1,
					base: 18,
					spread: 8,
					low: 1,
					high: 100
				}),
				sensor({
					id: 'cpu-p-core-1',
					name: 'P-Core #1',
					type: 'clock',
					unit: 'MHz',
					decimals: 0,
					base: 3400,
					spread: 450,
					low: 400,
					high: 4900
				})
			]
		},
		{
			id: 'gpu',
			kind: 'gpu',
			label: 'dGPU',
			model: 'NVIDIA GeForce RTX 3080 Ti Laptop GPU',
			totalSensors: 31,
			sensors: [
				sensor({
					id: 'gpu-core-temperature',
					name: 'GPU Core',
					type: 'temperature',
					unit: '°C',
					decimals: 1,
					base: 54,
					spread: 3,
					low: 35,
					high: 92
				}),
				sensor({
					id: 'gpu-core-load',
					name: 'GPU Core',
					type: 'load',
					unit: '%',
					decimals: 1,
					base: 22,
					spread: 10,
					low: 0,
					high: 100
				}),
				sensor({
					id: 'gpu-package',
					name: 'GPU Package',
					type: 'electrical',
					unit: 'W',
					decimals: 1,
					base: 38,
					spread: 9,
					low: 8,
					high: 150
				}),
				sensor({
					id: 'gpu-memory-used',
					name: 'GPU Memory Used',
					type: 'data',
					unit: 'MB',
					decimals: 0,
					base: 2380,
					spread: 120,
					low: 900,
					high: 16384
				})
			]
		},
		{
			id: 'ram',
			kind: 'ram',
			label: 'RAM',
			model: 'Total Memory',
			totalSensors: 6,
			sensors: [
				sensor({
					id: 'ram-memory-used',
					name: 'Memory Used',
					type: 'data',
					unit: 'GB',
					decimals: 1,
					base: 14.2,
					spread: 0.4,
					low: 8,
					high: 31.7
				}),
				sensor({
					id: 'ram-memory',
					name: 'Memory',
					type: 'load',
					unit: '%',
					decimals: 1,
					base: 45,
					spread: 1.3,
					low: 25,
					high: 99
				})
			]
		}
	];

	const random = seededRandom(0x5eed);
	for (const h of hardware) {
		for (const s of h.sensors) {
			for (let i = 0; i < HistoryLength; i++) step(s, random);
		}
	}
	return hardware;
}

// the usage of the app itself, shown in the title bar
export function createAppUsage() {
	const usage = {
		cpu: sensor({
			id: 'app-cpu',
			name: 'CPU',
			type: 'load',
			unit: '%',
			decimals: 1,
			base: 1.6,
			spread: 0.6,
			low: 0.4,
			high: 6
		}),
		ram: sensor({
			id: 'app-ram',
			name: 'RAM',
			type: 'data',
			unit: 'MB',
			decimals: 0,
			base: 550,
			spread: 6,
			low: 520,
			high: 600
		}),
		gpu: sensor({
			id: 'app-gpu',
			name: 'GPU',
			type: 'load',
			unit: '%',
			decimals: 1,
			base: 1,
			spread: 0.5,
			low: 0,
			high: 5
		})
	};
	const random = seededRandom(0xa99);
	for (const s of Object.values(usage)) step(s, random);
	return usage;
}

// one tick of a sensor: drifts back to its base with some noise and the odd spike
export function step(s: FakeSensor, random: () => number = Math.random) {
	const pull = (s.base - s.current) * 0.2;
	const noise = (random() * 2 - 1) * s.spread;
	const spike = random() < 0.05 ? (s.high - s.current) * random() * 0.6 : 0;
	const value = Math.min(s.high, Math.max(s.low, s.current + pull + noise + spike));

	s.current = value;
	s.samples++;
	s.min = s.samples === 1 ? value : Math.min(s.min, value);
	s.max = s.samples === 1 ? value : Math.max(s.max, value);
	s.avg += (value - s.avg) / s.samples;
	s.history.push(value);
	if (s.history.length > HistoryLength) s.history.shift();
}

// === helpers ===

export function formatValue(s: FakeSensor, value: number) {
	return `${value.toFixed(s.decimals)} ${s.unit}`;
}

export function meetsThreshold(threshold: Threshold | undefined, value: number) {
	if (!threshold) return false;
	return threshold.direction === 'above' ? value > threshold.value : value < threshold.value;
}

// mulberry32; small, and plenty for fake readings
function seededRandom(seed: number) {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
