<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import { ModeWatcher, toggleMode } from 'mode-watcher';
	import { Toaster } from '#lib/components/ui/sonner/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import PasalDialog from '#lib/components/app/PasalDialog.svelte';
	import Sun from '@lucide/svelte/icons/sun';
	import Moon from '@lucide/svelte/icons/moon';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';
	import { cn } from '#lib/utils.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const NAV = [
		{ href: '/penilaian', label: 'Kuesioner', cocok: ['/penilaian', '/hasil'] },
		{ href: '/pasal', label: 'Pasal' },
		{ href: '/graf', label: 'Graf' },
		{ href: '/basis', label: 'Basis pengetahuan' },
		{ href: '/validasi', label: 'Validasi' }
	];
	const aktif = (n: (typeof NAV)[number]) => (n.cocok ?? [n.href]).some((h) => page.url.pathname.startsWith(h));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Cek Kepatuhan UU PDP</title>
</svelte:head>

<ModeWatcher />
<Toaster richColors position="bottom-right" />
<PasalDialog />

<div class="flex min-h-svh flex-col overflow-x-clip">
	<header class="sticky top-0 z-40 px-3 pt-3 sm:px-4">
		<div
			class="mx-auto flex h-14 max-w-6xl items-center gap-3 rounded-full bg-ink/95 py-2 pr-2 pl-2 text-cream shadow-[0_12px_32px_-12px_oklch(0_0_0/45%)] ring-1 ring-white/5 backdrop-blur"
		>
			<a href="/penilaian" class="flex shrink-0 items-center gap-2 pr-1" aria-label="Cek Kepatuhan UU PDP">
				<span class="grid size-10 place-items-center rounded-full border-2 border-cream/80">
					<ShieldCheck class="size-5" />
				</span>
				<span class="hidden text-base font-medium sm:inline">Cek PDP</span>
			</a>
			<nav class="-mx-1 flex flex-1 items-center gap-1 overflow-x-auto px-1" aria-label="Halaman">
				{#each NAV as n (n.href)}
					<a
						href={n.href}
						aria-current={aktif(n) ? 'page' : undefined}
						class={cn(
							'rounded-full px-3 py-1.5 text-sm whitespace-nowrap text-cream/70 transition-colors hover:bg-white/10 hover:text-cream',
							aktif(n) && 'bg-gold font-medium text-ink hover:bg-gold hover:text-ink'
						)}>{n.label}</a
					>
				{/each}
			</nav>
			<Button
				size="icon"
				class="relative rounded-full bg-gold text-ink shadow-none hover:translate-y-0"
				onclick={toggleMode}
				aria-label="Ganti tema terang/gelap"
			>
				<Sun class="scale-100 transition-transform dark:scale-0" />
				<Moon class="absolute scale-0 transition-transform dark:scale-100" />
			</Button>
		</div>
	</header>

	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
		{#key page.url.pathname}
			<div class="masuk">
				{@render children()}
			</div>
		{/key}
	</main>

	<footer>
		<div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-6 text-xs text-muted-foreground">
			<span class="h-px flex-1 border-t border-dashed border-foreground/20"></span>
			<p>Hasil penilaian bukan nasihat hukum.</p>
			<span class="h-px flex-1 border-t border-dashed border-foreground/20"></span>
		</div>
	</footer>
</div>
