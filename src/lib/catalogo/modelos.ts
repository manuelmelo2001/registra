// Modelos descargables por requisito (plantillas en Word) y esquemas de los
// documentos oficiales. Los datos viven en modelos.json.

import datos from './modelos.json';
import type { Idioma, Texto } from './motor';

export type Bloque =
	| { t: 'membrete' | 'fecha' | 'asunto' | 'h' | 'p' | 'nota'; x: string }
	| { t: 'dest' | 'lista' | 'firma' | 'sticker'; x: string[] }
	| { t: 'tabla'; cols: string[]; filas: string[][] };

export type Emisor = 'importador' | 'titular' | 'fabricante' | 'autoridad' | 'laboratorio' | 'invima';

export interface Plantilla {
	tipo: 'plantilla';
	emisor: Emisor;
	archivo: string;
	doc: Partial<Record<Idioma, Bloque[]>>;
}

export interface Zona {
	n: Texto;
	d: Texto;
}

export interface Guia {
	tipo: 'guia';
	emisor: Emisor;
	enlace?: string;
	zonas: Zona[];
}

export type Modelo = Plantilla | Guia;

type Entrada = Modelo | { igual_a: string };
const MODELOS = datos.modelos as unknown as Record<string, Entrada>;

/** Modelo de un requisito, siguiendo `igual_a` cuando reutiliza otro. */
export function modeloDe(id: string): Modelo | undefined {
	let e = MODELOS[id];
	for (let i = 0; e && 'igual_a' in e && i < 5; i++) e = MODELOS[e.igual_a];
	return e && !('igual_a' in e) ? e : undefined;
}

export const idsConModelo = () => Object.keys(MODELOS);

/** Idiomas del documento: español primero; inglés si el fabricante lo firma. */
export function idiomasDe(m: Plantilla): Idioma[] {
	return (['es', 'en'] as Idioma[]).filter((l) => m.doc[l]?.length);
}

/** Parte un texto en tramos normales y campos [ENTRE CORCHETES] para resaltarlos. */
export function tramos(texto: string): { campo: boolean; x: string }[] {
	return texto
		.split(/(\[[^\]]+\])/g)
		.filter(Boolean)
		.map((x) => ({ campo: /^\[[^\]]+\]$/.test(x), x }));
}

const NOTA_MODELO: Record<Idioma, string> = {
	es: 'Modelo orientativo generado con Registra. Reemplaza los campos resaltados entre corchetes, revisa el contenido con tu caso y borra esta nota antes de firmar.',
	en: 'Guidance template generated with Registra. Replace the highlighted fields in brackets, check the content against your case and delete this note before signing.'
};

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/** Genera el .docx de una plantilla. Importa la librería solo cuando se usa. */
export async function plantillaDocx(m: Plantilla, lang: Idioma): Promise<Blob> {
	const d = await import('docx');
	const bloques = m.doc[lang] ?? [];
	const AZUL = '0F1B2D';
	const GRIS = '5B6B80';

	const runs = (texto: string, extra: { bold?: boolean; size?: number; color?: string } = {}) =>
		tramos(texto).map(
			(t) =>
				new d.TextRun({
					text: t.x,
					bold: extra.bold,
					size: extra.size ?? 22,
					color: extra.color ?? AZUL,
					font: 'Calibri',
					...(t.campo ? { highlight: 'yellow' } : {})
				})
		);
	const parrafo = (texto: string, extra: { bold?: boolean; size?: number; color?: string; antes?: number; despues?: number; centro?: boolean } = {}) =>
		new d.Paragraph({
			children: runs(texto, extra),
			spacing: { before: extra.antes ?? 0, after: extra.despues ?? 120 },
			alignment: extra.centro ? d.AlignmentType.CENTER : undefined
		});

	const hijos: (InstanceType<typeof d.Paragraph> | InstanceType<typeof d.Table>)[] = [
		parrafo(NOTA_MODELO[lang], { size: 18, color: GRIS, despues: 240 })
	];
	for (const b of bloques) {
		switch (b.t) {
			case 'membrete':
				hijos.push(parrafo(b.x, { bold: true, size: 24, despues: 240 }));
				break;
			case 'fecha':
				hijos.push(parrafo(b.x, { despues: 240 }));
				break;
			case 'dest':
				b.x.forEach((l, i) => hijos.push(parrafo(l, { despues: i === b.x.length - 1 ? 240 : 0 })));
				break;
			case 'asunto':
				hijos.push(parrafo(b.x, { bold: true, size: 24, despues: 240 }));
				break;
			case 'h':
				hijos.push(parrafo(b.x, { bold: true, antes: 200 }));
				break;
			case 'p':
				hijos.push(parrafo(b.x));
				break;
			case 'nota':
				hijos.push(parrafo(b.x, { size: 18, color: GRIS, antes: 200 }));
				break;
			case 'lista':
				for (const l of b.x) hijos.push(new d.Paragraph({ children: runs(l), bullet: { level: 0 }, spacing: { after: 80 } }));
				break;
			case 'firma':
				hijos.push(parrafo('______________________________', { antes: 480, despues: 0 }));
				for (const l of b.x) hijos.push(parrafo(l, { despues: 0 }));
				hijos.push(parrafo('', { despues: 120 }));
				break;
			case 'sticker':
				hijos.push(
					new d.Table({
						width: { size: 70, type: d.WidthType.PERCENTAGE },
						rows: [
							new d.TableRow({
								children: [
									new d.TableCell({
										margins: { top: 160, bottom: 160, left: 200, right: 200 },
										children: b.x.map((l) => parrafo(l, { despues: 40 }))
									})
								]
							})
						]
					})
				);
				break;
			case 'tabla':
				hijos.push(
					new d.Table({
						width: { size: 100, type: d.WidthType.PERCENTAGE },
						rows: [
							new d.TableRow({
								tableHeader: true,
								children: b.cols.map(
									(c) =>
										new d.TableCell({
											shading: { fill: 'E3F3F4', type: d.ShadingType.CLEAR, color: 'auto' },
											children: [parrafo(c, { bold: true, size: 20, despues: 40 })]
										})
								)
							}),
							...b.filas.map(
								(f) => new d.TableRow({ children: f.map((c) => new d.TableCell({ children: [parrafo(c, { size: 20, despues: 40 })] })) })
							)
						]
					})
				);
				hijos.push(parrafo(''));
				break;
		}
	}
	const doc = new d.Document({
		creator: 'Registra',
		title: m.archivo.replace(/_/g, ' '),
		sections: [{ properties: { page: { margin: { top: 1200, bottom: 1200, left: 1300, right: 1300 } } }, children: hijos }]
	});
	return new Blob([await d.Packer.toArrayBuffer(doc)], { type: DOCX_MIME });
}

/** Lista de verificación en Word para un documento oficial (no se imita el documento). */
export async function guiaDocx(g: Guia, titulo: string, lang: Idioma): Promise<Blob> {
	const d = await import('docx');
	const T = {
		es: { t: 'Lista de verificación', intro: 'Usa esta lista para revisar el documento oficial antes de subirlo. Registra no ofrece plantilla de documentos que emite una autoridad o un laboratorio.', col: ['#', 'Qué debe mostrar', 'Detalle', 'Revisado'] },
		en: { t: 'Checklist', intro: 'Use this list to check the official document before uploading it. Registra provides no template for documents issued by an authority or a laboratory.', col: ['#', 'What it must show', 'Detail', 'Checked'] }
	}[lang];
	const p = (x: string, bold = false, size = 22) => new d.Paragraph({ children: [new d.TextRun({ text: x, bold, size, font: 'Calibri', color: '0F1B2D' })], spacing: { after: 120 } });
	const doc = new d.Document({
		creator: 'Registra',
		sections: [
			{
				children: [
					p(`${T.t} – ${titulo}`, true, 28),
					p(T.intro),
					new d.Table({
						width: { size: 100, type: d.WidthType.PERCENTAGE },
						rows: [
							new d.TableRow({ tableHeader: true, children: T.col.map((c) => new d.TableCell({ shading: { fill: 'E3F3F4', type: d.ShadingType.CLEAR, color: 'auto' }, children: [p(c, true, 20)] })) }),
							...g.zonas.map(
								(z, i) => new d.TableRow({ children: [String(i + 1), z.n[lang], z.d[lang], '☐'].map((c) => new d.TableCell({ children: [p(c, false, 20)] })) })
							)
						]
					})
				]
			}
		]
	});
	return new Blob([await d.Packer.toArrayBuffer(doc)], { type: DOCX_MIME });
}
