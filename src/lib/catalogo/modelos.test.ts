import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { CATALOGO } from './motor';
import { guiaDocx, idiomasDe, idsConModelo, modeloDe, plantillaDocx, tramos } from './modelos';

const textoDocx = async (b: Blob) => {
	const z = await JSZip.loadAsync(await b.arrayBuffer());
	return (await z.file('word/document.xml')!.async('string')).replace(/<[^>]+>/g, '');
};

describe('modelos', () => {
	it('cada requisito tiene un modelo y no sobran modelos', () => {
		for (const r of CATALOGO) expect(modeloDe(r.id), r.id).toBeTruthy();
		const ids = new Set(CATALOGO.map((r) => r.id));
		for (const id of idsConModelo()) expect(ids.has(id), `modelo sin requisito: ${id}`).toBe(true);
	});
	it('las plantillas tienen español, campos para llenar y, si las firma el fabricante, inglés', () => {
		for (const r of CATALOGO) {
			const m = modeloDe(r.id)!;
			if (m.tipo !== 'plantilla') continue;
			expect(idiomasDe(m)[0], r.id).toBe('es');
			if (m.emisor === 'fabricante' && m.doc.en) expect(m.doc.en.length, r.id).toBeGreaterThan(0);
			expect(JSON.stringify(m.doc.es), r.id).toMatch(/\[[^\]]+\]/);
			expect(m.archivo, r.id).toMatch(/^[A-Za-z_]+$/);
		}
	});
	it('los documentos oficiales son guías, no plantillas', () => {
		for (const id of ['cvl', 'ccaa', 'camara_comercio', 'certificado_calidad_fabricante', 'seguridad_electrica', 'bpm_nacional'])
			expect(modeloDe(id)?.tipo, id).toBe('guia');
	});
	it('ningún modelo trae datos de contacto reales', () => {
		const todo = JSON.stringify(idsConModelo().map(modeloDe));
		expect(todo).not.toMatch(/@[a-z0-9-]+\.[a-z]{2,}/i);
		expect(todo).not.toMatch(/\b3\d{9}\b/);
	});
	it('separa los campos entre corchetes', () => {
		expect(tramos('Hola [NOMBRE], NIT [NIT].')).toEqual([
			{ campo: false, x: 'Hola ' }, { campo: true, x: '[NOMBRE]' }, { campo: false, x: ', NIT ' }, { campo: true, x: '[NIT]' }, { campo: false, x: '.' }
		]);
	});
	it('genera un Word válido para una plantilla en ambos idiomas y para una guía', async () => {
		const m = modeloDe('autorizacion_fabricante')!;
		if (m.tipo !== 'plantilla') throw new Error();
		const es = await textoDocx(await plantillaDocx(m, 'es'));
		expect(es).toContain('Carta de autorización');
		expect(es).toContain('[RAZÓN SOCIAL DEL IMPORTADOR]');
		expect(await textoDocx(await plantillaDocx(m, 'en'))).toContain('Letter of authorization');
		const g = modeloDe('cvl')!;
		if (g.tipo !== 'guia') throw new Error();
		expect(await textoDocx(await guiaDocx(g, 'CVL', 'es'))).toContain('Lista de verificación');
	});
	it('todas las plantillas generan su Word sin error', async () => {
		for (const id of idsConModelo()) {
			const m = modeloDe(id)!;
			if (m.tipo === 'plantilla') for (const l of idiomasDe(m)) expect((await plantillaDocx(m, l)).size, `${id} ${l}`).toBeGreaterThan(3000);
			else expect((await guiaDocx(m, id, 'es')).size, id).toBeGreaterThan(3000);
		}
	});
});
