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

<div class="flex min-h-svh flex-col">
	<header class="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
		<div class="mx-auto flex h-11 max-w-6xl items-center gap-3 px-4">
			<a href="/penilaian" class="flex shrink-0 items-center" aria-label="Cek Kepatuhan UU PDP">
				<ShieldCheck class="size-4" />
			</a>
			<nav class="-mx-1 flex flex-1 items-center gap-1 overflow-x-auto px-1" aria-label="Halaman">
				{#each NAV as n (n.href)}
					<a
						href={n.href}
						aria-current={aktif(n) ? 'page' : undefined}
						class={cn(
							'rounded-md px-2 py-1 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground',
							aktif(n) && 'bg-muted font-medium text-foreground'
						)}>{n.label}</a
					>
				{/each}
			</nav>
			<Button variant="ghost" size="icon-sm" class="relative" onclick={toggleMode} aria-label="Ganti tema terang/gelap">
				<Sun class="scale-100 dark:scale-0" />
				<Moon class="absolute scale-0 dark:scale-100" />
			</Button>
		</div>
	</header>

	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
		{@render children()}
	</main>

	<footer class="border-t">
		<div class="mx-auto max-w-6xl px-4 py-5 text-xs text-muted-foreground">
			<p>Hasil penilaian bukan nasihat hukum.</p>
		</div>
	</footer>
</div>
