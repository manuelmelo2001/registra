import { describe, expect, it } from 'vitest';
import type { ArchivoGuardado } from './almacen';
import { evaluar } from './catalogo/motor';
import { crearIndicePdf, crearZip, filasExpediente, nombreArchivo, nombreCarpeta, nombreSeguro } from './exportar';

const sel = { tramite: 'nuevo', clase: 'IIa', origen: 'importado', caracteristicas: [], modificaciones: [], vencimiento: null } as const;
const reqs = evaluar({ ...sel, caracteristicas: [], modificaciones: [] }, '2026-12-01').requisitos;
const archivo = (requisito: string, nombre: string, agregado = 1): ArchivoGuardado => ({
	id: `${requisito}-${agregado}`, requisito, nombre, tipo: 'application/pdf', tamano: 4, agregado, blob: new Blob(['%PDF'])
});

describe('nombres de carpetas y archivos', () => {
	it('quita tildes, símbolos y paréntesis', () => {
		expect(nombreSeguro('Certificado de Venta Libre (CVL) del país de origen')).toBe('Certificado_de_Venta_Libre_del_pais_de_origen');
		expect(nombreSeguro('Ñandú: «prueba»/v2?')).toBe('Nandu_prueba_v2');
	});
	it('numera en orden, se salta lo que "no aplica" y marca faltantes', () => {
		const filas = filasExpediente(reqs, [archivo('formulario', 'Form.PDF')], ['poder']);
		expect(filas[0].requisito.id).toBe('formulario');
		expect(filas[0].estado).toBe('ok');
		expect(filas.find((f) => f.requisito.id === 'poder')).toBeUndefined();
		expect(filas.map((f) => f.numero)).toEqual(filas.map((_, i) => i + 1));
		expect(filas.find((f) => f.requisito.id === 'cvl')?.estado).toBe('falta');
		expect(nombreCarpeta(filas[0])).toBe('01_Formulario_de_solicitud_del_INVIMA');
		expect(nombreArchivo(filas[0], 0, filas[0].archivos[0])).toBe('01-1_Form.pdf');
	});
});

describe('ZIP e índice', () => {
	it('genera un PDF válido y un ZIP con el índice y las carpetas con archivos', async () => {
		const filas = filasExpediente(reqs, [archivo('formulario', 'f.pdf'), archivo('cvl', 'CVL – España ≤ 1 año.pdf')], []);
		const pdf = await crearIndicePdf({
			nombreProducto: 'Catéter ≥ 2 mm', tramite: 'Registro nuevo', fecha: '2026-12-01', filas,
			etiquetas: { titulo: 'Índice', producto: 'Producto', tramite: 'Trámite', generado: 'Generado', ok: 'Incluido', falta: 'FALTA', opcional: '-', pie: 'pie', aviso: 'aviso' }
		});
		expect(new TextDecoder().decode(pdf.slice(0, 5))).toBe('%PDF-');
		const zip = await crearZip(filas, pdf);
		const JSZip = (await import('jszip')).default;
		const leido = await JSZip.loadAsync(await zip.arrayBuffer());
		const nombres = Object.keys(leido.files).filter((n) => !leido.files[n].dir).sort();
		expect(nombres[0]).toBe('00_Indice_del_expediente.pdf');
		expect(nombres).toContain('01_Formulario_de_solicitud_del_INVIMA/01-1_f.pdf');
		expect(nombres.some((n) => /^\d\d_Certificado_de_Venta_Libre_del_pais_de_origen\/\d\d-1_CVL_Espana_1_ano\.pdf$/.test(n))).toBe(true);
	});
});
