// design variants to compare on the running page; the picker exists in the dev server only, so a build
// always renders the first option of every group
//
// --- revisit: design variants ---
// a temporary tool while the look is decided; once every group has a pick, the other options and this
// file go, and the components keep only the chosen shape

export const VariantGroups = [
	{
		key: 'heroBackground',
		label: 'Hero glow',
		options: [
			['sheet', 'Diagonal sheet (Files)'],
			['center', 'Only the middle']
		]
	},
	{
		key: 'tileGlow',
		label: 'Glow in one tile',
		options: [
			['corner', 'Top left'],
			['top', 'Top middle'],
			['bottom', 'Bottom middle'],
			['none', 'None']
		]
	},
	{
		key: 'tileGlowFade',
		label: 'How far the tile glow carries',
		options: [
			['tail', 'A few percent to the end'],
			['even', 'Even ramp over the card'],
			['out', 'Out before the end (Files)']
		]
	},
	{
		key: 'releaseRow',
		label: 'The releases before this one',
		options: [
			['plate', 'A flat button each (WinUI)'],
			['plain', 'Text only, no plate']
		]
	},
	{
		key: 'releaseGap',
		label: 'Between a version and its date',
		options: [
			['leader', 'A dotted line'],
			['closed', 'Nothing, the date follows the version'],
			['open', 'The gap stays open']
		]
	}
] as const;

export type VariantKey = (typeof VariantGroups)[number]['key'];

const VariantStorageKey = 'variants';

export const variants: Record<VariantKey, string> = $state(
	Object.fromEntries(VariantGroups.map((group) => [group.key, group.options[0][0]])) as Record<
		VariantKey,
		string
	>
);

// takes over the picks of the last visit; unknown keys and options are dropped
export function restoreVariants() {
	try {
		const stored = JSON.parse(localStorage.getItem(VariantStorageKey) ?? '{}');
		for (const group of VariantGroups) {
			const pick = stored[group.key];
			if (group.options.some(([id]) => id === pick)) variants[group.key] = pick;
		}
	} catch {
		/* nothing stored yet */
	}
}

export function pickVariant(key: VariantKey, option: string) {
	variants[key] = option;
	try {
		localStorage.setItem(VariantStorageKey, JSON.stringify(variants));
	} catch {
		/* storage blocked, the pick lasts until the page is left */
	}
}
