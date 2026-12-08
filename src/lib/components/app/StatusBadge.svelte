<script lang="ts">
	import type { Status } from '#lib/kb.js';
	import { NAMA_STATUS, WARNA_STATUS } from '#lib/status.js';
	import { cn } from '#lib/utils.js';

	let { status, class: className }: { status: Status; class?: string } = $props();
	const w = $derived(WARNA_STATUS[status]);
</script>

<span
	class={cn('inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap', w.latar, w.teks, className)}
	title={status}
>
	<span class={cn('size-1.5 rounded-full', w.titik)}></span>
	{NAMA_STATUS[status]}
</span>
