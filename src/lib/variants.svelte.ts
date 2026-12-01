// design variants to compare on the running page; the picker exists in the dev server only, so a build
// always renders the first option of every group
//
// --- revisit: design variants ---
// a temporary tool while the look is decided; once every group has a pick, the other options and this
// file go, and the components keep only the chosen shape

export const VariantGroups = [
	{
		key: 'communityLayout',
		label: 'The community section',
		options: [
			['woven', 'A number in every tile'],
			['band', 'A band under the tiles'],
			['chips', 'Four chips under the lead'],
			['card', 'One card of four numbers (Files)']
		]
	},
	{
		key: 'makerNote',
		label: 'Saying it is one developer',
		options: [
			['card', 'A maker card over the tiles'],
			['tile', 'The sponsor tile becomes his'],
			['infobar', 'A help wanted infobar']
		]
	},
	{
		key: 'blogList',
		label: 'The older posts on the blog',
		options: [
			['cards', 'As cards with the banner (Files)'],
			['line', 'On one line, like the release card']
		]
	},
	{
		key: 'bannerShape',
		label: 'Release banners',
		options: [
			['flat', 'As uploaded, 43 to 10'],
			['cropped', 'Taller, cut to the app'],
			['framed', 'Whole, in a taller frame']
		]
	},
	{
		key: 'textSize',
		label: 'Running text',
		options: [
			['14', '14 over 20 (WinUI body)'],
			['15', '15 over 22'],
			['16', '16 over 24 (Files)']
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
