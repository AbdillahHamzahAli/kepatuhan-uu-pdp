<script lang="ts">
	import Hero from '#lib/components/app/Hero.svelte';
	import GrafRujukan from '#lib/components/app/GrafRujukan.svelte';
</script>

<svelte:head><title>Graf rujukan · Cek Kepatuhan UU PDP</title></svelte:head>

<div class="space-y-8">
	<Hero label="Keterkaitan pasal" judul="Graf" sorot="rujukan pasal">
		Setiap simpul adalah pasal UU 27/2022. Panah menunjukkan arah rujukan: dari pasal yang menyebut ke pasal yang disebut.
	</Hero>
	<GrafRujukan />
</div>
