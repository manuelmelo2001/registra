// Arma el ZIP del expediente en el navegador: carpetas numeradas en el orden de los
// requisitos y un índice en PDF. Nada se envía a ningún servidor.

import type { ArchivoGuardado } from './almacen';
import type { Requisito } from './catalogo/motor';

export interface FilaExpediente {
	numero: number;
	requisito: Requisito;
	archivos: ArchivoGuardado[];
	estado: 'ok' | 'falta' | 'opcional';
}

/** Arma las filas numeradas (sin los requisitos marcados "no aplica"). */
export function filasExpediente(reqs: Requisito[], archivos: ArchivoGuardado[], noAplica: string[]): FilaExpediente[] {
	return reqs
		.filter((r) => !noAplica.includes(r.id))
		.map((r, i) => {
			const propios = archivos.filter((a) => a.requisito === r.id).sort((a, b) => a.agregado - b.agregado);
			return {
				numero: i + 1,
				requisito: r,
				archivos: propios,
				estado: propios.length > 0 ? 'ok' : r.obligatorio ? 'falta' : 'opcional'
			};
		});
}

/** Nombre apto para Windows, macOS y la plataforma del INVIMA: sin tildes ni símbolos. */
export function nombreSeguro(texto: string, max = 60): string {
	return texto
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/\([^)]*\)/g, '')
		.replace(/[^A-Za-z0-9._ -]+/g, ' ')
		.trim()
		.replace(/\s+/g, '_')
		.replace(/_+/g, '_')
		.slice(0, max)
		.replace(/[_.-]+$/, '');
}

const dos = (n: number) => String(n).padStart(2, '0');

export function nombreCarpeta(f: FilaExpediente): string {
	return `${dos(f.numero)}_${nombreSeguro(f.requisito.titulo.es)}`;
}

export function nombreArchivo(f: FilaExpediente, i: number, a: ArchivoGuardado): string {
	const punto = a.nombre.lastIndexOf('.');
	const ext = punto > 0 ? a.nombre.slice(punto + 1).toLowerCase() : 'pdf';
	const base = nombreSeguro(punto > 0 ? a.nombre.slice(0, punto) : a.nombre, 50) || 'documento';
	return `${dos(f.numero)}-${i + 1}_${base}.${ext}`;
}

export interface DatosIndice {
	nombreProducto: string;
	tramite: string;
	fecha: string;
	filas: FilaExpediente[];
	etiquetas: { titulo: string; producto: string; tramite: string; generado: string; ok: string; falta: string; opcional: string; pie: string; aviso: string };
}

/** Helvetica estándar solo cubre Windows-1252: reemplaza lo que no se puede dibujar. */
function limpiarPdf(t: string): string {
	return t
		.replace(/[≤]/g, '<=')
		.replace(/[≥]/g, '>=')
		.replace(/[^ -~ -ÿ–—‘’“”•…€]/g, '?');
}

export async function crearIndicePdf(d: DatosIndice): Promise<Uint8Array> {
	const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
	const pdf = await PDFDocument.create();
	const normal = await pdf.embedFont(StandardFonts.Helvetica);
	const negrita = await pdf.embedFont(StandardFonts.HelveticaBold);
	const tinta = rgb(0.059, 0.106, 0.176); // #0f1b2d
	const acento = rgb(0.055, 0.486, 0.525); // #0e7c86
	const suave = rgb(0.38, 0.43, 0.5);
	const rojo = rgb(0.7, 0.15, 0.12);
	const ANCHO = 595.28;
	const ALTO = 841.89;
	const M = 48;

	let pagina = pdf.addPage([ANCHO, ALTO]);
	let y = ALTO - M;

	const partir = (texto: string, fuente: typeof normal, tam: number, ancho: number): string[] => {
		const palabras = limpiarPdf(texto).split(' ');
		const lineas: string[] = [];
		let linea = '';
		for (const p of palabras) {
			const prueba = linea ? `${linea} ${p}` : p;
			if (fuente.widthOfTextAtSize(prueba, tam) > ancho && linea) {
				lineas.push(linea);
				linea = p;
			} else linea = prueba;
		}
		if (linea) lineas.push(linea);
		return lineas;
	};
	const espacio = (alto: number) => {
		if (y - alto < M + 30) {
			pagina = pdf.addPage([ANCHO, ALTO]);
			y = ALTO - M;
		}
	};
	const escribir = (texto: string, x: number, tam: number, fuente = normal, color = tinta, ancho = ANCHO - M - x) => {
		for (const l of partir(texto, fuente, tam, ancho)) {
			espacio(tam + 4);
			pagina.drawText(l, { x, y: y - tam, size: tam, font: fuente, color });
			y -= tam + 4;
		}
	};

	escribir('Registra', M, 10, negrita, acento);
	y -= 4;
	escribir(d.etiquetas.titulo, M, 20, negrita);
	y -= 6;
	if (d.nombreProducto) escribir(`${d.etiquetas.producto}: ${d.nombreProducto}`, M, 11);
	escribir(`${d.etiquetas.tramite}: ${d.tramite}`, M, 11);
	escribir(`${d.etiquetas.generado}: ${d.fecha}`, M, 11, normal, suave);
	y -= 10;

	const COL_ESTADO = ANCHO - M - 90;
	for (const f of d.filas) {
		espacio(48);
		pagina.drawLine({ start: { x: M, y }, end: { x: ANCHO - M, y }, thickness: 0.5, color: rgb(0.89, 0.91, 0.94) });
		y -= 8;
		const inicio = y;
		pagina.drawText(dos(f.numero), { x: M, y: y - 11, size: 11, font: negrita, color: acento });
		const estado = f.estado === 'ok' ? d.etiquetas.ok : f.estado === 'falta' ? d.etiquetas.falta : d.etiquetas.opcional;
		pagina.drawText(limpiarPdf(estado), {
			x: COL_ESTADO,
			y: y - 10,
			size: 8.5,
			font: negrita,
			color: f.estado === 'ok' ? acento : f.estado === 'falta' ? rojo : suave
		});
		escribir(f.requisito.titulo.es, M + 28, 11, negrita, tinta, COL_ESTADO - M - 40);
		escribir(f.requisito.fuente, M + 28, 8.5, normal, suave, COL_ESTADO - M - 40);
		f.archivos.forEach((a, i) => escribir(`• ${nombreArchivo(f, i, a)}`, M + 36, 9, normal, tinta, COL_ESTADO - M - 48));
		if (y > inicio - 26) y = inicio - 26;
		y -= 4;
	}

	y -= 12;
	escribir(d.etiquetas.aviso, M, 8.5, normal, suave);
	const paginas = pdf.getPages();
	paginas.forEach((p, i) =>
		p.drawText(limpiarPdf(`${d.etiquetas.pie}  ·  ${i + 1}/${paginas.length}`), { x: M, y: 24, size: 7.5, font: normal, color: suave })
	);
	return pdf.save();
}

export async function crearZip(filas: FilaExpediente[], indice: Uint8Array): Promise<Blob> {
	const { default: JSZip } = await import('jszip');
	const zip = new JSZip();
	zip.file('00_Indice_del_expediente.pdf', indice);
	for (const f of filas) {
		if (f.archivos.length === 0) continue;
		const carpeta = zip.folder(nombreCarpeta(f))!;
		f.archivos.forEach((a, i) => carpeta.file(nombreArchivo(f, i, a), a.blob));
	}
	return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}

export function descargar(blob: Blob, nombre: string) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = nombre;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
