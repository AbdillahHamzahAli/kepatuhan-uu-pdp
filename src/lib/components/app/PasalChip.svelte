<script lang="ts">
	import { pasalDialog } from '#lib/state/pasal.svelte.js';
	import { labelId } from '#lib/pasal.js';
	import { cn } from '#lib/utils.js';

	let { label, id, class: className }: { label?: string; id?: string; class?: string } = $props();
	const teks = $derived(label ?? (id ? labelId(id) : ''));
</script>

<button
	type="button"
	class={cn(
		'inline-flex items-center rounded-md border border-border bg-background px-1.5 py-0.5 align-baseline font-mono text-[0.78em] leading-tight whitespace-nowrap text-foreground/80 transition-colors hover:border-foreground/40 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
		className
	)}
	title="Buka teks {teks}"
	onclick={(e) => {
		e.stopPropagation();
		if (id) pasalDialog.tampilkanId(id);
		else if (label) pasalDialog.tampilkanLabel(label);
	}}>{teks}</button
>
