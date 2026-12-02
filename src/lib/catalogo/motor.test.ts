import { describe, expect, it } from 'vitest';
import { CATALOGO, ETIQUETAS_FUENTE, GRUPOS, REGLAS_ARCHIVOS, evaluar, sumarMeses, type Seleccion } from './motor';

const HOY = '2026-12-01';
const base: Seleccion = {
	tramite: 'nuevo',
	clase: 'I',
	origen: 'importado',
	caracteristicas: [],
	modificaciones: [],
	vencimiento: null
};
const ids = (s: Partial<Seleccion>) => evaluar({ ...base, ...s }, HOY).requisitos.map((r) => r.id);
const avisos = (s: Partial<Seleccion>) => evaluar({ ...base, ...s }, HOY).avisos.map((a) => a.codigo);

describe('catálogo', () => {
	it('tiene ids únicos, grupos válidos y textos en ambos idiomas', () => {
		const vistos = new Set<string>();
		const grupos = new Set(GRUPOS.map((g) => g.id));
		for (const r of CATALOGO) {
			expect(vistos.has(r.id), r.id).toBe(false);
			vistos.add(r.id);
			expect(grupos.has(r.grupo), r.id).toBe(true);
			expect(r.titulo.es && r.titulo.en && r.que_es.es && r.que_es.en, r.id).toBeTruthy();
			expect(r.errores.es.length, r.id).toBe(r.errores.en.length);
			expect(typeof r.fuente === 'string' && r.fuente.length > 0, r.id).toBe(true);
		}
	});
});

describe('dispositivo médico, registro nuevo', () => {
	it('Clase I importado: lo básico, sin 18 j) ni k)', () => {
		const l = ids({});
		for (const id of ['formulario', 'recibo_pago', 'camara_comercio', 'autorizacion_fabricante', 'cvl', 'historial_comercial', 'ccaa', 'descripcion', 'estudios_tecnicos', 'disposicion_final', 'etiquetas_dm', 'etiqueta_importador'])
			expect(l).toContain(id);
		for (const id of ['analisis_riesgos', 'estudios_clinicos', 'esterilizacion', 'registro_vigente', 'bpm_nacional'])
			expect(l).not.toContain(id);
	});
	it('Clase IIa agrega los documentos del art. 18 j)', () => {
		const l = ids({ clase: 'IIa' });
		for (const id of ['informacion_cientifica', 'analisis_riesgos', 'lista_normas', 'requisitos_esenciales']) expect(l).toContain(id);
		expect(l).not.toContain('estudios_clinicos');
	});
	it('Clases IIb y III agregan estudios clínicos (art. 18 k) y avisan que no es automático', () => {
		for (const clase of ['IIb', 'III'] as const) {
			expect(ids({ clase })).toContain('estudios_clinicos');
			expect(avisos({ clase })).toContain('registro_no_automatico');
		}
		expect(avisos({ clase: 'III' })).not.toContain('cvl_reemplaza_estudios');
		expect(avisos({ clase: 'IIb' })).toContain('cvl_reemplaza_estudios');
	});
	it('características agregan sus soportes', () => {
		const l = ids({ caracteristicas: ['esteril', 'vida_util', 'electrico', 'tecnologia_controlada'] });
		for (const id of ['esterilizacion', 'vida_util', 'seguridad_electrica', 'certificado_estandares', 'ips_instalacion', 'declaracion_equipo'])
			expect(l).toContain(id);
		expect(avisos({ caracteristicas: ['tecnologia_controlada'] })).toContain('tecnologia_controlada');
	});
	it('fabricado en Colombia: BPM en lugar de CCAA y sin documentos de importación', () => {
		const l = ids({ origen: 'nacional' });
		expect(l).toContain('bpm_nacional');
		for (const id of ['ccaa', 'cvl', 'historial_comercial', 'autorizacion_fabricante', 'etiqueta_importador'])
			expect(l).not.toContain(id);
	});
});

describe('renovación', () => {
	it('a tiempo: mismo expediente más el registro actual', () => {
		const r = evaluar({ ...base, tramite: 'renovacion', vencimiento: '2027-06-01' }, HOY);
		expect(r.tramiteEfectivo).toBe('renovacion');
		expect(r.requisitos.map((x) => x.id)).toEqual(expect.arrayContaining(['registro_vigente', 'declaracion_sin_cambios', 'cvl']));
	});
	it('DM a menos de 3 meses del vencimiento se tramita como nuevo (art. 32)', () => {
		const r = evaluar({ ...base, tramite: 'renovacion', vencimiento: '2027-02-15' }, HOY);
		expect(r.tramiteEfectivo).toBe('nuevo');
		expect(r.avisos.map((a) => a.codigo)).toContain('renovacion_como_nueva');
		expect(r.requisitos.map((x) => x.id)).not.toContain('registro_vigente');
	});
	it('exactamente 3 meses antes todavía es renovación', () => {
		expect(evaluar({ ...base, tramite: 'renovacion', vencimiento: sumarMeses(HOY, 3) }, HOY).tramiteEfectivo).toBe('renovacion');
	});
	it('registro ya vencido: solicitud nueva', () => {
		const r = evaluar({ ...base, tramite: 'renovacion', vencimiento: '2026-11-01' }, HOY);
		expect(r.tramiteEfectivo).toBe('nuevo');
		expect(r.avisos.map((a) => a.codigo)).toContain('registro_vencido');
	});
	it('sin fecha: se mantiene como renovación', () => {
		expect(evaluar({ ...base, tramite: 'renovacion' }, HOY).tramiteEfectivo).toBe('renovacion');
	});
});

describe('modificación', () => {
	it('solo lo general más los soportes de cada cambio elegido', () => {
		const l = ids({ tramite: 'modificacion', modificaciones: ['fabricante', 'etiquetas'] });
		expect(l).toEqual(expect.arrayContaining(['formulario', 'recibo_pago', 'registro_vigente', 'mod_soporte', 'mod_fabricante_relacion', 'mod_fabricante_cvl', 'mod_etiquetas']));
		for (const id of ['cvl', 'descripcion', 'ccaa', 'mod_referencias_cvl', 'mod_cesion']) expect(l).not.toContain(id);
		expect(avisos({ tramite: 'modificacion' })).toContain('modificacion_limites');
	});
	it('adición de importador y cambio de titular, según el formulario del INVIMA', () => {
		expect(ids({ tramite: 'modificacion', modificaciones: ['importador'] })).toEqual(
			expect.arrayContaining(['camara_comercio', 'mod_importador_autorizacion', 'mod_importador_ccaa', 'mod_importador_sticker'])
		);
		expect(ids({ tramite: 'modificacion', modificaciones: ['titular'] })).toEqual(expect.arrayContaining(['mod_cesion', 'mod_titular_autorizacion']));
	});
	it('adición de referencias', () => {
		expect(ids({ tramite: 'modificacion', modificaciones: ['modelos'] })).toEqual(
			expect.arrayContaining(['mod_referencias_justificacion', 'mod_referencias_cvl', 'mod_referencias_tecnico', 'mod_referencias_etiquetas'])
		);
	});
	it('"otro" avisa que hay que revisar los soportes', () => {
		expect(avisos({ tramite: 'modificacion', modificaciones: ['otro'] })).toContain('modificacion_otro');
	});
});

describe('flexibilidad según la práctica del INVIMA', () => {
	it('toda alternativa tiene texto en ambos idiomas y una fuente conocida', () => {
		for (const r of CATALOGO)
			for (const a of r.alternativas ?? []) {
				expect(a.es && a.en, r.id).toBeTruthy();
				expect(ETIQUETAS_FUENTE[a.fuente], `${r.id}: ${a.fuente}`).toBeTruthy();
			}
	});
	it('disposición final, vida útil, esterilización, CCAA, CVL y sticker ofrecen alternativas', () => {
		for (const id of ['disposicion_final', 'vida_util', 'esterilizacion', 'ccaa', 'cvl', 'etiqueta_importador'])
			expect(CATALOGO.find((r) => r.id === id)?.alternativas?.length, id).toBeGreaterThan(0);
	});
	it('Cámara de Comercio y pago son recomendados, no obligatorios', () => {
		for (const id of ['camara_comercio', 'recibo_pago']) {
			const r = CATALOGO.find((x) => x.id === id)!;
			expect(r.obligatorio, id).toBe(false);
			expect(r.recomendado, id).toBe(true);
		}
	});
	it('la lista de normas y la declaración de conformidad aplican desde la clase I', () => {
		expect(ids({})).toEqual(expect.arrayContaining(['lista_normas', 'declaracion_conformidad']));
	});
	it('implantables piden tarjeta; equipos I/IIa importados piden la declaración de manuales', () => {
		expect(ids({ clase: 'III', caracteristicas: ['implantable'] })).toContain('tarjeta_implante');
		expect(ids({ caracteristicas: ['electrico'] })).toContain('declaracion_manuales');
		expect(ids({ clase: 'IIb', caracteristicas: ['electrico'] })).not.toContain('declaracion_manuales');
	});
});

describe('ajustes de Manuel', () => {
	it('el CVL hace de prueba de existencia del fabricante: no hay requisito aparte', () => {
		expect(CATALOGO.some((r) => r.id === 'existencia_fabricante' || r.id === 'mod_fabricante_existencia')).toBe(false);
		const cvl = CATALOGO.find((r) => r.id === 'cvl')!;
		expect(cvl.alternativas?.[0].es).toMatch(/existencia legal del fabricante/);
	});
	it('límite de archivo de 10.240 KB', () => {
		expect(REGLAS_ARCHIVOS.max_kb).toBe(10240);
	});
	it('sin rastros de IVD ni del Decreto 3770', () => {
		expect(JSON.stringify(CATALOGO)).not.toMatch(/3770|IVD|reactivo|reagent/i);
	});
});
