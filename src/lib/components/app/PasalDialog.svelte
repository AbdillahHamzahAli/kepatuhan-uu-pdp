<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { pasalDialog } from '#lib/state/pasal.svelte.js';
	import UnitPasal from './UnitPasal.svelte';
</script>

<Dialog.Root bind:open={pasalDialog.buka}>
	<Dialog.Content class="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
		{#if pasalDialog.sorotan}
			<Dialog.Header>
				<Dialog.Title>{pasalDialog.sorotan.judul}</Dialog.Title>
				<Dialog.Description>UU 27/2022 tentang Pelindungan Data Pribadi, hasil text processing</Dialog.Description>
			</Dialog.Header>
			<div class="space-y-4">
				{#each pasalDialog.sorotan.units as u, i (u.id)}
					{#if i}<Separator />{/if}
					<UnitPasal unit={u} huruf={pasalDialog.sorotan.huruf} />
				{/each}
			</div>
		{/if}
	</Dialog.Content>
</Dialog.Root>
