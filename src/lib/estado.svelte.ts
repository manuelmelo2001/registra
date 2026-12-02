// Estado de la app (paso actual, trámite elegido y archivos), sincronizado con IndexedDB.

import * as almacen from './almacen';
import type { ArchivoGuardado } from './almacen';
import { CARACTERISTICAS, CLASES, TIPOS_MODIFICACION, evaluar, type Seleccion } from './catalogo/motor';
import { filasExpediente } from './exportar';

export const SELECCION_INICIAL: Seleccion = {
	tramite: 'nuevo',
	clase: 'I',
	origen: 'importado',
	caracteristicas: [],
	modificaciones: [],
	vencimiento: null
};

export const hoyISO = () => {
	const d = new Date();
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

class Expediente {
	paso = $state(1);
	seleccion = $state<Seleccion>(structuredClone(SELECCION_INICIAL));
	/** El usuario ya eligió en el paso 1 (para no dar por hecho los valores por defecto). */
	elegido = $state(false);
	nombreProducto = $state('');
	noAplica = $state<string[]>([]);
	archivos = $state<ArchivoGuardado[]>([]);
	cargado = $state(false);

	resultado = $derived(evaluar(this.seleccion, hoyISO()));
	filas = $derived(filasExpediente(this.resultado.requisitos, this.archivos, this.noAplica));
	obligatorios = $derived(this.filas.filter((f) => f.requisito.obligatorio));
	listos = $derived(this.obligatorios.filter((f) => f.estado === 'ok').length);
	faltantes = $derived(this.filas.filter((f) => f.estado === 'falta'));

	async cargar() {
		try {
			const [e, archivos] = await Promise.all([almacen.leerEstado(), almacen.leerArchivos()]);
			if (e) {
				this.seleccion = { ...SELECCION_INICIAL, ...e.seleccion };
				if (!CLASES.includes(this.seleccion.clase)) this.seleccion.clase = 'I';
				delete (this.seleccion as unknown as Record<string, unknown>).producto;
				delete (this.seleccion as unknown as Record<string, unknown>).referencia;
				// Descarta opciones de versiones anteriores del catálogo.
				this.seleccion.modificaciones = this.seleccion.modificaciones.filter((m) => TIPOS_MODIFICACION.includes(m));
				this.seleccion.caracteristicas = this.seleccion.caracteristicas.filter((c) => CARACTERISTICAS.includes(c));
				this.nombreProducto = e.nombreProducto ?? '';
				this.noAplica = e.noAplica ?? [];
				this.paso = e.paso ?? 1;
				this.elegido = true;
			}
			this.archivos = archivos;
		} catch {
			/* IndexedDB no disponible (por ejemplo, navegación privada en algunos navegadores) */
		}
		this.cargado = true;
	}

	guardar() {
		if (!this.cargado) return;
		almacen
			.guardarEstado({ seleccion: this.seleccion, nombreProducto: this.nombreProducto, noAplica: this.noAplica, paso: this.paso })
			.catch(() => {});
	}

	ir(paso: number) {
		this.paso = paso;
		this.guardar();
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	alternarNoAplica(id: string) {
		this.noAplica = this.noAplica.includes(id) ? this.noAplica.filter((x) => x !== id) : [...this.noAplica, id];
		this.guardar();
	}

	async agregar(requisito: string, f: File) {
		const a = await almacen.agregarArchivo(requisito, f);
		this.archivos = [...this.archivos, a];
		if (this.noAplica.includes(requisito)) this.alternarNoAplica(requisito);
		void almacen.pedirPersistencia();
	}

	async quitar(id: string) {
		await almacen.quitarArchivo(id);
		this.archivos = this.archivos.filter((a) => a.id !== id);
	}

	async reiniciar() {
		await almacen.borrarTodo();
		this.seleccion = structuredClone(SELECCION_INICIAL);
		this.nombreProducto = '';
		this.noAplica = [];
		this.archivos = [];
		this.elegido = false;
		this.paso = 1;
	}
}

export const exp = new Expediente();
