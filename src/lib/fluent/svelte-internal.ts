// --- workaround: fluent-svelte imports svelte/internal ---
// problem: fluent-svelte 1.6 takes get_current_component, bubble and listen from svelte/internal, which
// throws on import in svelte 5; the svelte 5 port of the library is an open pull request
// https://github.com/tropicaaal/fluent-svelte/pull/66
// fix: vite aliases svelte/internal to this module; the event forwarder of the library gets a stand-in
// component and stays idle, and handlers like onclick reach the element through $$restProps instead

export { onMount } from 'svelte';

// stand-in for the svelte 4 component whose $on the forwarder patches; svelte 5 never calls it
export function get_current_component() {
	return { $$: { callbacks: {} } };
}

export function listen(
	node: EventTarget,
	type: string,
	handler: EventListener,
	options?: boolean | AddEventListenerOptions
) {
	node.addEventListener(type, handler, options);
	return () => node.removeEventListener(type, handler, options);
}

// re-dispatch to on: listeners of the parent; only reached through the patched $on
export function bubble() {}
