// Motor del catálogo: a partir de lo que el usuario elige en el paso 1 decide qué
// requisitos aplican y qué avisos mostrar. Es código determinista (sin IA), sin
// servidor, y está cubierto por motor.test.ts. Alcance: dispositivos médicos y
// equipos biomédicos (Decreto 4725 de 2005).

import datos from './requisitos.json';

export type Tramite = 'nuevo' | 'renovacion' | 'modificacion';
export type Origen = 'importado' | 'nacional';
export type Clase = 'I' | 'IIa' | 'IIb' | 'III';
export type Caracteristica = 'esteril' | 'vida_util' | 'electrico' | 'implantable' | 'tecnologia_controlada';
export type TipoModificacion = 'importador' | 'titular' | 'fabricante' | 'modelos' | 'etiquetas' | 'vida_util' | 'otro';
export type Idioma = 'es' | 'en';

export const CLASES: Clase[] = ['I', 'IIa', 'IIb', 'III'];
export const CARACTERISTICAS: Caracteristica[] = ['esteril', 'vida_util', 'electrico', 'implantable', 'tecnologia_controlada'];
export const TIPOS_MODIFICACION: TipoModificacion[] = ['importador', 'titular', 'fabricante', 'modelos', 'etiquetas', 'vida_util', 'otro'];

export interface Seleccion {
	tramite: Tramite;
	clase: Clase;
	origen: Origen;
	caracteristicas: Caracteristica[];
	/** Solo modificación. */
	modificaciones: TipoModificacion[];
	/** Solo renovación: fecha de vencimiento del registro (AAAA-MM-DD). */
	vencimiento: string | null;
}

export interface Texto {
	es: string;
	en: string;
}

interface Condicion {
	tramite?: Tramite[];
	clase?: Clase[];
	origen?: Origen[];
	caracteristica?: Caracteristica;
	modificacion?: TipoModificacion[];
}

export interface Alternativa extends Texto {
	/** Clave de ETIQUETAS_FUENTE: instructivo, lista, formulario_mod, circular, practica. */
	fuente: string;
}

export interface Requisito {
	id: string;
	grupo: string;
	base: 'norma' | 'practica';
	obligatorio: boolean;
	/** No obligatorio, pero conviene incluirlo. */
	recomendado?: boolean;
	imagen?: boolean;
	/** Artículo o documento del INVIMA del que sale. */
	fuente: string;
	titulo: Texto;
	que_es: Texto;
	errores: { es: string[]; en: string[] };
	/** Cartas o aclaraciones que el INVIMA acepta en lugar del documento exacto. */
	alternativas?: Alternativa[];
	aplica: Condicion;
}

export interface Grupo extends Texto {
	id: string;
}

export const ETIQUETAS_FUENTE = datos.etiquetas_fuente as Record<string, Texto>;
export const CATALOGO = datos.requisitos as Requisito[];
export const GRUPOS = datos.grupos as Grupo[];
export const FUENTES = datos.fuentes;
export const REGLAS_ARCHIVOS = datos.archivos;
export const REVISADO = datos.revisado;
export const VALIDADO = datos.validado_por_experto;

export type CodigoAviso =
	| 'renovacion_como_nueva'
	| 'registro_vencido'
	| 'registro_no_automatico'
	| 'tecnologia_controlada'
	| 'modificacion_limites'
	| 'modificacion_otro'
	| 'cvl_reemplaza_estudios';

export interface Aviso {
	codigo: CodigoAviso;
	tipo: 'info' | 'alerta';
	datos?: Record<string, string>;
}

export interface Resultado {
	/** Puede pasar de renovación a nuevo si se pidió tarde (Dec. 4725 art. 32). */
	tramiteEfectivo: Tramite;
	requisitos: Requisito[];
	avisos: Aviso[];
}

/** Suma meses a una fecha AAAA-MM-DD (en UTC). Si el día no existe, usa el último del mes. */
export function sumarMeses(fecha: string, meses: number): string {
	const [a, m, d] = fecha.split('-').map(Number);
	const r = new Date(Date.UTC(a, m - 1 + meses, d));
	if (r.getUTCDate() !== d) r.setUTCDate(0);
	return r.toISOString().slice(0, 10);
}

/** `hoy` se pasa explícito para que las pruebas sean estables. */
export function evaluar(s: Seleccion, hoy: string, catalogo: Requisito[] = CATALOGO): Resultado {
	const avisos: Aviso[] = [];
	let tramiteEfectivo: Tramite = s.tramite;

	if (s.tramite === 'renovacion' && s.vencimiento) {
		if (s.vencimiento < hoy) {
			tramiteEfectivo = 'nuevo';
			avisos.push({ codigo: 'registro_vencido', tipo: 'alerta', datos: { fecha: s.vencimiento } });
		} else if (s.vencimiento < sumarMeses(hoy, 3)) {
			// Dec. 4725 art. 32: la renovación se radica con 3 meses de anterioridad; si no, se tramita como nueva.
			tramiteEfectivo = 'nuevo';
			avisos.push({ codigo: 'renovacion_como_nueva', tipo: 'alerta', datos: { fecha: s.vencimiento } });
		}
	}

	if (tramiteEfectivo !== 'modificacion') {
		if (s.clase === 'IIb' || s.clase === 'III') avisos.push({ codigo: 'registro_no_automatico', tipo: 'info' });
		if (s.clase !== 'III') avisos.push({ codigo: 'cvl_reemplaza_estudios', tipo: 'info' });
		if (s.caracteristicas.includes('tecnologia_controlada')) avisos.push({ codigo: 'tecnologia_controlada', tipo: 'info' });
	} else {
		avisos.push({ codigo: 'modificacion_limites', tipo: 'alerta' });
		if (s.modificaciones.includes('otro')) avisos.push({ codigo: 'modificacion_otro', tipo: 'info' });
	}

	const cumple = (c: Condicion): boolean => {
		if (c.tramite && !c.tramite.includes(tramiteEfectivo)) return false;
		if (c.clase && !c.clase.includes(s.clase)) return false;
		if (c.origen && !c.origen.includes(s.origen)) return false;
		if (c.caracteristica && !s.caracteristicas.includes(c.caracteristica)) return false;
		if (c.modificacion && !c.modificacion.some((m) => s.modificaciones.includes(m))) return false;
		return true;
	};

	return { tramiteEfectivo, requisitos: catalogo.filter((r) => cumple(r.aplica)), avisos };
}
