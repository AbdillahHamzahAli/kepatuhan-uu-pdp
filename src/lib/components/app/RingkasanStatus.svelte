<script lang="ts">
	import type { BarisHasil } from '#lib/engine.js';
	import { STATUS_URUT, hitungPerStatus } from '#lib/engine.js';
	import { NAMA_STATUS, WARNA_STATUS } from '#lib/status.js';
	import { cn } from '#lib/utils.js';

	let { baris, onpilih }: { baris: BarisHasil[]; onpilih?: (id: string) => void } = $props();
	const per = $derived(hitungPerStatus(baris));
	const urut = $derived(STATUS_URUT.flatMap((s) => per[s]));
</script>

<div class="space-y-3">
	<div class="flex flex-wrap gap-1" aria-label="Status setiap kewajiban">
		{#each urut as b (b.id)}
			<button
				type="button"
				class={cn('size-4 rounded-[3px] transition-transform hover:scale-125', WARNA_STATUS[b.status].titik)}
				title="{b.pasal}: {NAMA_STATUS[b.status]}"
				aria-label="{b.pasal}: {NAMA_STATUS[b.status]}"
				onclick={() => onpilih?.(b.id)}
			></button>
		{/each}
	</div>
	<dl class="grid grid-cols-5 gap-2">
		{#each STATUS_URUT as s (s)}
			<div class="min-w-0">
				<dd class={cn('text-xl font-semibold tabular-nums', per[s].length ? WARNA_STATUS[s].teks : 'text-muted-foreground/50')}>
					{per[s].length}
				</dd>
				<dt class="text-[11px] leading-tight text-muted-foreground">{NAMA_STATUS[s]}</dt>
			</div>
		{/each}
	</dl>
</div>
