<script lang="ts">
	import { onMount } from 'svelte';
	import { cn } from '#lib/utils.js';

	/** Hiasan 3D: koin emas bersimbol § yang melayang. Murni dekoratif, tidak membawa informasi. */
	let { class: className }: { class?: string } = $props();

	let wadah: HTMLDivElement;

	/** Tekstur relief muka koin (abu-abu = tinggi) untuk bumpMap. */
	function teksturMuka(): HTMLCanvasElement {
		const c = document.createElement('canvas');
		c.width = c.height = 512;
		const g = c.getContext('2d')!;
		g.fillStyle = '#808080';
		g.fillRect(0, 0, 512, 512);
		g.strokeStyle = '#ffffff';
		g.lineWidth = 18;
		g.beginPath();
		g.arc(256, 256, 232, 0, Math.PI * 2);
		g.stroke();
		g.lineWidth = 4;
		g.setLineDash([3, 9]);
		g.beginPath();
		g.arc(256, 256, 205, 0, Math.PI * 2);
		g.stroke();
		g.setLineDash([]);
		g.fillStyle = '#f2f2f2';
		g.font = 'bold 300px Georgia, serif';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.fillText('§', 256, 270);
		return c;
	}

	/** Gerigi di sisi koin. */
	function teksturSisi(): HTMLCanvasElement {
		const c = document.createElement('canvas');
		c.width = 256;
		c.height = 8;
		const g = c.getContext('2d')!;
		for (let x = 0; x < 256; x += 4) {
			g.fillStyle = x % 8 ? '#606060' : '#e0e0e0';
			g.fillRect(x, 0, 4, 8);
		}
		return c;
	}

	onMount(() => {
		let batal = false;
		let bersihkan = () => {};

		(async () => {
			const THREE = await import('three');
			const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
			if (batal) return;

			let renderer: import('three').WebGLRenderer;
			try {
				renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
			} catch {
				return; // tanpa WebGL: panel tetap tampil tanpa hiasan
			}
			renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
			renderer.toneMapping = THREE.ACESFilmicToneMapping;
			renderer.toneMappingExposure = 1.1;
			wadah.appendChild(renderer.domElement);
			renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';

			const scene = new THREE.Scene();
			const pmrem = new THREE.PMREMGenerator(renderer);
			scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

			const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
			camera.position.set(0, 0, 9);

			const sinar = new THREE.DirectionalLight(0xfff1cc, 2.2);
			sinar.position.set(3, 4, 5);
			scene.add(sinar);

			const bump = new THREE.CanvasTexture(teksturMuka());
			const gerigi = new THREE.CanvasTexture(teksturSisi());
			gerigi.wrapS = THREE.RepeatWrapping;
			gerigi.repeat.set(6, 1);

			const emas = { color: 0xf0b437, metalness: 1, roughness: 0.3 };
			const matMuka = new THREE.MeshStandardMaterial({ ...emas, bumpMap: bump, bumpScale: 2.5 });
			const matSisi = new THREE.MeshStandardMaterial({ ...emas, color: 0xd99a22, bumpMap: gerigi, bumpScale: 1.5 });
			const geo = new THREE.CylinderGeometry(1, 1, 0.16, 96, 1);
			geo.rotateX(Math.PI / 2);

			const koin = [
				{ x: 1.1, y: 0.15, s: 1.55, fase: 0, laju: 0.35 },
				{ x: -1.5, y: 1.05, s: 0.75, fase: 2, laju: -0.5 },
				{ x: -0.9, y: -1.25, s: 0.55, fase: 4, laju: 0.6 }
			].map((k) => {
				const m = new THREE.Mesh(geo, [matSisi, matMuka, matMuka]);
				m.scale.setScalar(k.s);
				m.position.set(k.x, k.y, 0);
				m.rotation.set(0.25, -0.5 + k.fase, 0.1);
				scene.add(m);
				return { m, ...k };
			});

			const grup = new THREE.Group();
			koin.forEach((k) => grup.add(k.m));
			scene.add(grup);

			function ukur() {
				const { clientWidth: w, clientHeight: h } = wadah;
				if (!w || !h) return;
				renderer.setSize(w, h, false);
				camera.aspect = w / h;
				camera.updateProjectionMatrix();
			}
			ukur();
			const ro = new ResizeObserver(ukur);
			ro.observe(wadah);

			let arahX = 0;
			let arahY = 0;
			const gerakMouse = (e: PointerEvent) => {
				arahX = e.clientX / window.innerWidth - 0.5;
				arahY = e.clientY / window.innerHeight - 0.5;
			};
			window.addEventListener('pointermove', gerakMouse, { passive: true });

			const diam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			const jam = new THREE.Timer();
			let terlihat = true;
			let idFrame = 0;

			function gambar(t: number) {
				for (const k of koin) {
					k.m.position.y = k.y + Math.sin(t * 0.9 + k.fase) * 0.12;
					k.m.rotation.y = -0.5 + k.fase + t * k.laju;
				}
				grup.rotation.y += (arahX * 0.35 - grup.rotation.y) * 0.05;
				grup.rotation.x += (arahY * 0.25 - grup.rotation.x) * 0.05;
				renderer.render(scene, camera);
			}

			function putar(waktu?: number) {
				idFrame = 0;
				if (!terlihat || document.hidden) return;
				jam.update(waktu);
				gambar(jam.getElapsed());
				idFrame = requestAnimationFrame(putar);
			}
			const lanjut = () => {
				if (!diam && !idFrame) idFrame = requestAnimationFrame(putar);
			};

			const io = new IntersectionObserver(([e]) => {
				terlihat = e.isIntersecting;
				lanjut();
			});
			io.observe(wadah);
			document.addEventListener('visibilitychange', lanjut);

			if (diam) gambar(0);
			else lanjut();

			bersihkan = () => {
				cancelAnimationFrame(idFrame);
				io.disconnect();
				ro.disconnect();
				window.removeEventListener('pointermove', gerakMouse);
				document.removeEventListener('visibilitychange', lanjut);
				geo.dispose();
				matMuka.dispose();
				matSisi.dispose();
				bump.dispose();
				gerigi.dispose();
				scene.environment?.dispose();
				pmrem.dispose();
				renderer.dispose();
				renderer.domElement.remove();
			};
		})();

		return () => {
			batal = true;
			bersihkan();
		};
	});
</script>

<div bind:this={wadah} class={cn('hero-3d pointer-events-none', className)} aria-hidden="true"></div>
