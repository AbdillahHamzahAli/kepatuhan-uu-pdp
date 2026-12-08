// Dialog teks pasal global: setiap chip pasal di aplikasi membuka dialog yang sama.
import { unitDariId, unitDariLabel, type Sorotan } from '#lib/pasal.js';

class PasalDialog {
	sorotan = $state<Sorotan | null>(null);
	buka = $state(false);

	tampilkanLabel(label: string) {
		this.tampilkan(unitDariLabel(label));
	}
	tampilkanId(id: string) {
		this.tampilkan(unitDariId(id));
	}
	tampilkan(s: Sorotan | null) {
		if (!s) return;
		this.sorotan = s;
		this.buka = true;
	}
}

export const pasalDialog = new PasalDialog();
