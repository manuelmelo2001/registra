// Textos de la interfaz en inglés (por defecto) y español. Los textos de cada
// requisito viven en catalogo/requisitos.json.

import type { Idioma } from './catalogo/motor';

const ES = {
	'meta.titulo': 'Registra · Organiza tu expediente INVIMA',
	'meta.descripcion': 'Organiza el expediente de registro sanitario INVIMA de dispositivos médicos: solo los requisitos de tu caso, tus archivos en orden y un ZIP listo para radicar. Nada se sube a internet.',
	'nav.portafolio': 'Portafolio',
	'nav.clasificador': 'Clasificador',
	'nav.idioma': 'Cambiar idioma / Switch language',

	'hero.eyebrow': 'Registro sanitario INVIMA · Colombia',
	'hero.titulo': 'Arma tu expediente sin perder un documento',
	'hero.lead': 'Elige tu trámite, mira solo los requisitos que aplican, arrastra cada archivo a su lugar y descarga un ZIP ordenado con su índice, listo para radicar en la plataforma del INVIMA.',
	'hero.privado': 'Tus documentos no se suben a ningún lado',
	'hero.privado_det': 'Todo ocurre en tu navegador. No hay servidor ni cuentas; tu avance se guarda solo en este equipo.',

	'pasos.1': 'Trámite',
	'pasos.2': 'Requisitos',
	'pasos.3': 'Archivos',
	'pasos.4': 'Descargar',
	'pasos.de': 'Paso {n} de 4',

	'p1.titulo': '¿Qué trámite vas a preparar?',
	'p1.alcance': 'Dispositivos médicos y equipos biomédicos · Decreto 4725 de 2005',
	'p1.tramite': 'Trámite',
	'p1.nuevo': 'Registro nuevo',
	'p1.renovacion': 'Renovación',
	'p1.modificacion': 'Modificación',
	'p1.clase': 'Clase de riesgo',
	'p1.clase_prefijo': 'Clase',
	'p1.no_se_clase': '¿No sabes la clase? Usa el clasificador de dispositivos médicos',
	'p1.origen': 'Origen del producto',
	'p1.importado': 'Importado',
	'p1.nacional': 'Fabricado en Colombia',
	'p1.caracteristicas': 'El dispositivo…',
	'p1.car.esteril': 'se entrega estéril',
	'p1.car.vida_util': 'tiene vida útil o fecha de vencimiento declarada',
	'p1.car.electrico': 'es un equipo biomédico (usa energía eléctrica)',
	'p1.car.implantable': 'es implantable (permanece más de 30 días en el cuerpo)',
	'p1.car.tecnologia_controlada': 'es un equipo de tecnología controlada',
	'p1.vencimiento': 'Fecha de vencimiento del registro actual',
	'p1.vencimiento_ayuda': 'Con ella revisamos si todavía estás a tiempo de renovar.',
	'p1.modificaciones': '¿Qué cambia?',
	'p1.mod.importador': 'Adición o cambio de importador',
	'p1.mod.titular': 'Cambio de titular (cesión del registro)',
	'p1.mod.fabricante': 'Adición o cambio de fabricante',
	'p1.mod.modelos': 'Nuevos modelos, referencias o presentaciones',
	'p1.mod.etiquetas': 'Etiquetas o inserto',
	'p1.mod.vida_util': 'Vida útil',
	'p1.mod.otro': 'Otro cambio',
	'p1.nombre': 'Nombre del producto (opcional)',
	'p1.nombre_ayuda': 'Aparece en el índice del expediente.',
	'p1.continuar': 'Ver mis requisitos',
	'p1.falta': 'Completa las opciones marcadas para continuar.',

	'p2.titulo': 'Requisitos de tu trámite',
	'p2.lead': '{n} documentos aplican a tu caso. Revisa qué es cada uno y los errores que más hacen devolver un expediente.',
	'p2.obligatorio': 'Obligatorio',
	'p2.si_aplica': 'Si aplica',
	'p2.recomendado': 'Recomendado',
	'p2.alternativas': 'También lo acepta el INVIMA',
	'p2.practica': 'Práctica habitual',
	'p2.practica_det': 'Lo detallan las listas de chequeo, instructivos o formularios del INVIMA, o expedientes aprobados; el decreto no lo dice así.',
	'p2.errores': 'Errores típicos',
	'p2.fuente': 'Fuente',
	'p2.no_aplica': 'No aplica a mi caso',
	'p2.continuar': 'Organizar mis archivos',
	'p2.cambiar': 'Cambiar trámite',
	'p2.generales': 'Para todos los documentos extranjeros',
	'p2.generales_1': 'Documentos oficiales expedidos en el exterior: apostillados o legalizados por el cónsul (Dec. 4725 art. 44).',
	'p2.generales_2': 'Traducción: el CVL y los documentos oficiales necesitan traducción oficial; los documentos legales no oficiales pueden ir con traducción simple, y los estudios técnicos en su idioma original con un resumen en castellano (Dec. 4725 arts. 44 y 49; instructivo y formularios del INVIMA).',
	'p2.generales_3': 'Sin fecha de vencimiento, valen un año desde su expedición.',
	'p2.generales_4': 'Nombre del producto, fabricante, dirección y referencias deben coincidir en formulario, CVL y etiquetas. Si algo no coincide, el INVIMA suele aceptar una carta aclaratoria del fabricante.',

	'p3.titulo': 'Arrastra cada archivo a su requisito',
	'p3.lead': 'Puedes poner varios archivos en un mismo requisito. Se guardan en este navegador, no en internet.',
	'p3.avance': '{hechos} de {total} obligatorios listos',
	'p3.soltar': 'Suelta aquí o',
	'p3.elegir': 'elige un archivo',
	'p3.formatos': '{formatos} · máx. {max} KB',
	'p3.quitar': 'Quitar',
	'p3.falta': 'Falta',
	'p3.listo': 'Listo',
	'p3.opcional': 'Opcional',
	'p3.solo_faltantes': 'Mostrar solo lo que falta',
	'p3.error_formato': '«{nombre}» no es un formato aceptado ({formatos}).',
	'p3.error_tamano': '«{nombre}» pesa {kb} KB; el máximo de la plataforma del INVIMA suele ser {max} KB.',
	'p3.error_vacio': '«{nombre}» está vacío.',
	'p3.error_guardar': 'No se pudo guardar «{nombre}» en el navegador. Puede que no haya espacio.',
	'p3.continuar': 'Revisar y descargar',
	'p3.ver_detalle': 'Ver qué es',
	'm.ver_plantilla': 'Ver y descargar modelo',
	'm.ver_guia': 'Ver qué debe mostrar',
	'm.plantilla': 'Modelo para llenar',
	'm.guia': 'Documento oficial: guía de revisión',
	'm.guia_det': 'Este documento lo emite una autoridad, un laboratorio o el fabricante, así que no hay plantilla: el esquema muestra lo que debe contener para que el INVIMA lo acepte.',
	'm.ilustrativo': 'EJEMPLO ILUSTRATIVO · NO VÁLIDO',
	'm.campos': 'Reemplaza los campos resaltados en amarillo con los datos de tu caso.',
	'm.idioma_doc': 'Idioma del documento',
	'm.fabricante_en': 'El fabricante suele firmarlo en inglés: descarga esa versión para enviársela y luego tradúcela al español.',
	'm.descargar_word': 'Descargar modelo en Word',
	'm.descargar_lista': 'Descargar lista de verificación (Word)',
	'm.abrir_sitio': 'Abrir sitio oficial',
	'm.cerrar': 'Cerrar',
	'm.emisor.importador': 'Lo prepara y firma el importador',
	'm.emisor.titular': 'Lo prepara y firma el titular del registro',
	'm.emisor.fabricante': 'Lo emite y firma el fabricante',
	'm.emisor.autoridad': 'Lo emite una autoridad u organismo certificador',
	'm.emisor.laboratorio': 'Lo emite un laboratorio de ensayo',
	'm.emisor.invima': 'Formato o documento del INVIMA',

	'p4.titulo': 'Descarga tu expediente',
	'p4.completo': 'Están todos los documentos obligatorios.',
	'p4.incompleto': 'Faltan {n} documentos obligatorios. Puedes descargar igual, pero el registro automático se rechaza de plano si el expediente está incompleto (Dec. 4725 art. 22 c).',
	'p4.faltan': 'Faltan:',
	'p4.descargar': 'Descargar ZIP',
	'p4.preparando': 'Preparando…',
	'p4.estructura': 'Así queda el ZIP',
	'p4.indice': '00_Indice_del_expediente.pdf',
	'p4.antes': 'Antes de radicar',
	'p4.antes_1': 'Abre cada PDF y confirma que se lee completo.',
	'p4.antes_2': 'Revisa vigencias: CCAA, Cámara de Comercio, CVL y certificados extranjeros.',
	'p4.antes_3': 'Descarga el formulario y consulta la tarifa vigente en la página del INVIMA.',
	'p4.antes_4': 'Radica en la plataforma oficial del INVIMA. Esta herramienta no envía nada.',
	'p4.borrar': 'Borrar todo y empezar de nuevo',
	'p4.borrar_confirmar': '¿Borrar el trámite y todos los archivos guardados en este navegador? No se puede deshacer.',
	'p4.vacio': 'Aún no has agregado archivos.',

	'aviso.renovacion_como_nueva': 'Tu registro vence el {fecha}, a menos de 3 meses. La renovación debe radicarse con 3 meses de anterioridad; si no, se tramita como registro nuevo (Dec. 4725 art. 32). Ya ajustamos la lista.',
	'aviso.registro_vencido': 'El registro venció el {fecha}: ya no se puede renovar y hay que pedir un registro nuevo (Dec. 4725 art. 32). Ya ajustamos la lista.',
	'aviso.registro_no_automatico': 'Las clases IIb y III requieren registro sanitario con evaluación (Dec. 4725 art. 16); el INVIMA tiene 90 días hábiles para resolver una vez el expediente está completo (art. 21 par. 2).',
	'aviso.cvl_reemplaza_estudios': 'Para clases I, IIa y IIb, un CVL de un país de referencia (UE, EE. UU., Canadá, Japón o Australia) con no más de un año puede reemplazar los estudios técnicos, la esterilización, la disposición final y los estudios clínicos (Dec. 4725 art. 18 par. 3).',
	'aviso.tecnologia_controlada': 'Los equipos de tecnología controlada necesitan permiso de comercialización (Dec. 4725 arts. 23 y 24). Ya agregamos los documentos del art. 24. Si el equipo usa radiaciones, necesita además la autorización de la autoridad competente.',
	'aviso.modificacion_limites': 'Solo se modifica un registro si el cambio no afecta la seguridad ni la efectividad. Cambios de diseño, composición del material, fuente de energía o proceso de fabricación requieren un registro nuevo (Dec. 4725 art. 30).',
	'aviso.modificacion_otro': 'Para otros cambios, adjunta en «Descripción del cambio» los soportes técnicos o legales que lo demuestren.',

	'resumen.dm': 'Dispositivo médico',
	'resumen.importado': 'Importado',
	'resumen.nacional': 'Nacional',

	'pie.aviso': 'Herramienta orientativa: no reemplaza la revisión de un profesional ni la lectura de la norma vigente, y no está afiliada al INVIMA. La radicación se hace solo en la plataforma oficial del INVIMA.',
	'pie.fuentes': 'Requisitos basados en el Decreto 4725 de 2005 con sus modificaciones y en los instructivos y listas de chequeo del INVIMA, revisados el {fecha}. El Ministerio de Salud prepara un decreto que lo reemplazaría: verifica siempre la norma vigente.',
	'pie.autor': 'Proyecto personal de',
	'pie.guardado': 'Tu avance se guarda solo en este navegador.',

	'indice.titulo': 'Índice del expediente',
	'indice.producto': 'Producto',
	'indice.tramite': 'Trámite',
	'indice.generado': 'Generado',
	'indice.estado_ok': 'Incluido',
	'indice.estado_falta': 'FALTA',
	'indice.estado_opcional': 'No incluido (si aplica)',
	'indice.pie': 'Generado con Registra, herramienta orientativa. Verifique la norma vigente antes de radicar.'
};

type Clave = keyof typeof ES;

const EN: Record<Clave, string> = {
	'meta.titulo': 'Registra · Organize your INVIMA dossier',
	'meta.descripcion': 'Organize the INVIMA sanitary registration dossier for medical devices: only the requirements for your case, your files in order and a ZIP ready to submit. Nothing is uploaded.',
	'nav.portafolio': 'Portfolio',
	'nav.clasificador': 'Classifier',
	'nav.idioma': 'Cambiar idioma / Switch language',

	'hero.eyebrow': 'INVIMA sanitary registration · Colombia',
	'hero.titulo': 'Build your dossier without losing a single document',
	'hero.lead': 'Pick your procedure, see only the requirements that apply, drop each file into place and download a tidy ZIP with its index, ready to submit on INVIMA’s platform.',
	'hero.privado': 'Your documents are never uploaded',
	'hero.privado_det': 'Everything happens in your browser. No server, no accounts; your progress is saved only on this device.',

	'pasos.1': 'Procedure',
	'pasos.2': 'Requirements',
	'pasos.3': 'Files',
	'pasos.4': 'Download',
	'pasos.de': 'Step {n} of 4',

	'p1.titulo': 'Which procedure are you preparing?',
	'p1.alcance': 'Medical devices and biomedical equipment · Decree 4725 of 2005',
	'p1.tramite': 'Procedure',
	'p1.nuevo': 'New registration',
	'p1.renovacion': 'Renewal',
	'p1.modificacion': 'Change',
	'p1.clase': 'Risk class',
	'p1.clase_prefijo': 'Class',
	'p1.no_se_clase': 'Not sure of the class? Use the medical device classifier',
	'p1.origen': 'Origin',
	'p1.importado': 'Imported',
	'p1.nacional': 'Made in Colombia',
	'p1.caracteristicas': 'The device…',
	'p1.car.esteril': 'is supplied sterile',
	'p1.car.vida_util': 'has a declared shelf life or expiry date',
	'p1.car.electrico': 'is biomedical equipment (uses electrical power)',
	'p1.car.implantable': 'is implantable (stays in the body more than 30 days)',
	'p1.car.tecnologia_controlada': 'is controlled-technology equipment',
	'p1.vencimiento': 'Expiry date of the current registration',
	'p1.vencimiento_ayuda': 'We use it to check whether you are still on time to renew.',
	'p1.modificaciones': 'What changes?',
	'p1.mod.importador': 'Add or change importer',
	'p1.mod.titular': 'Change of holder (assignment of the registration)',
	'p1.mod.fabricante': 'Add or change manufacturer',
	'p1.mod.modelos': 'New models, references or presentations',
	'p1.mod.etiquetas': 'Labels or insert',
	'p1.mod.vida_util': 'Shelf life',
	'p1.mod.otro': 'Other change',
	'p1.nombre': 'Product name (optional)',
	'p1.nombre_ayuda': 'Shown in the dossier index.',
	'p1.continuar': 'See my requirements',
	'p1.falta': 'Complete the highlighted options to continue.',

	'p2.titulo': 'Requirements for your procedure',
	'p2.lead': '{n} documents apply to your case. See what each one is and the mistakes that most often get a dossier returned.',
	'p2.obligatorio': 'Required',
	'p2.si_aplica': 'If applicable',
	'p2.recomendado': 'Recommended',
	'p2.alternativas': 'INVIMA also accepts',
	'p2.practica': 'Common practice',
	'p2.practica_det': 'Spelled out in INVIMA’s checklists, instructions or forms, or in approved dossiers; the decree doesn’t say it this way.',
	'p2.errores': 'Common mistakes',
	'p2.fuente': 'Source',
	'p2.no_aplica': 'Doesn’t apply to my case',
	'p2.continuar': 'Organize my files',
	'p2.cambiar': 'Change procedure',
	'p2.generales': 'For every foreign document',
	'p2.generales_1': 'Official documents issued abroad: apostilled or legalized by the consul (Decree 4725 art. 44).',
	'p2.generales_2': 'Translation: the free-sale certificate and official documents need an official translation; non-official legal documents can use a plain translation, and technical studies can stay in their original language with a Spanish summary (Decree 4725 arts. 44 and 49; INVIMA instructions and forms).',
	'p2.generales_3': 'With no expiry date, they are valid for one year from issue.',
	'p2.generales_4': 'Product name, manufacturer, address and references must match across the form, free-sale certificate and labels. If something doesn’t match, INVIMA usually accepts a clarifying letter from the manufacturer.',

	'p3.titulo': 'Drop each file onto its requirement',
	'p3.lead': 'You can add several files to one requirement. They are stored in this browser, not online.',
	'p3.avance': '{hechos} of {total} required documents ready',
	'p3.soltar': 'Drop here or',
	'p3.elegir': 'choose a file',
	'p3.formatos': '{formatos} · max. {max} KB',
	'p3.quitar': 'Remove',
	'p3.falta': 'Missing',
	'p3.listo': 'Ready',
	'p3.opcional': 'Optional',
	'p3.solo_faltantes': 'Show only what’s missing',
	'p3.error_formato': '“{nombre}” is not an accepted format ({formatos}).',
	'p3.error_tamano': '“{nombre}” is {kb} KB; INVIMA’s platform limit is usually {max} KB.',
	'p3.error_vacio': '“{nombre}” is empty.',
	'p3.error_guardar': 'Couldn’t save “{nombre}” in the browser. Storage may be full.',
	'p3.continuar': 'Review and download',
	'p3.ver_detalle': 'What is this?',
	'm.ver_plantilla': 'View and download template',
	'm.ver_guia': 'See what it must show',
	'm.plantilla': 'Template to fill in',
	'm.guia': 'Official document: review guide',
	'm.guia_det': 'An authority, a laboratory or the manufacturer issues this document, so there is no template: the outline shows what it must contain for INVIMA to accept it.',
	'm.ilustrativo': 'ILLUSTRATIVE EXAMPLE · NOT VALID',
	'm.campos': 'Replace the fields highlighted in yellow with your own details.',
	'm.idioma_doc': 'Document language',
	'm.fabricante_en': 'Manufacturers usually sign it in English: download that version to send them, then translate it into Spanish.',
	'm.descargar_word': 'Download Word template',
	'm.descargar_lista': 'Download checklist (Word)',
	'm.abrir_sitio': 'Open official site',
	'm.cerrar': 'Close',
	'm.emisor.importador': 'Prepared and signed by the importer',
	'm.emisor.titular': 'Prepared and signed by the registration holder',
	'm.emisor.fabricante': 'Issued and signed by the manufacturer',
	'm.emisor.autoridad': 'Issued by an authority or certification body',
	'm.emisor.laboratorio': 'Issued by a test laboratory',
	'm.emisor.invima': 'INVIMA form or document',

	'p4.titulo': 'Download your dossier',
	'p4.completo': 'All required documents are in place.',
	'p4.incompleto': '{n} required documents are missing. You can still download, but an automatic registration is rejected outright if the dossier is incomplete (Decree 4725 art. 22 c).',
	'p4.faltan': 'Missing:',
	'p4.descargar': 'Download ZIP',
	'p4.preparando': 'Preparing…',
	'p4.estructura': 'What’s inside the ZIP',
	'p4.indice': '00_Indice_del_expediente.pdf',
	'p4.antes': 'Before you submit',
	'p4.antes_1': 'Open every PDF and check it reads in full.',
	'p4.antes_2': 'Check expiry dates: CCAA, chamber of commerce, free-sale and foreign certificates.',
	'p4.antes_3': 'Download the form and check the current fee on INVIMA’s website.',
	'p4.antes_4': 'Submit on INVIMA’s official platform. This tool sends nothing.',
	'p4.borrar': 'Delete everything and start over',
	'p4.borrar_confirmar': 'Delete the procedure and every file stored in this browser? This cannot be undone.',
	'p4.vacio': 'You haven’t added any files yet.',

	'aviso.renovacion_como_nueva': 'Your registration expires on {fecha}, less than 3 months away. Renewals must be filed 3 months before expiry; otherwise they are processed as a new registration (Decree 4725 art. 32). We adjusted the list.',
	'aviso.registro_vencido': 'The registration expired on {fecha}: it can no longer be renewed and a new registration is needed (Decree 4725 art. 32). We adjusted the list.',
	'aviso.registro_no_automatico': 'Classes IIb and III require a sanitary registration with full review (Decree 4725 art. 16); INVIMA has 90 business days to decide once the dossier is complete (art. 21 par. 2).',
	'aviso.cvl_reemplaza_estudios': 'For classes I, IIa and IIb, a free-sale certificate from a reference country (EU, USA, Canada, Japan or Australia) no more than one year old can replace the technical studies, sterilization, disposal and clinical studies (Decree 4725 art. 18 par. 3).',
	'aviso.tecnologia_controlada': 'Controlled-technology equipment needs a marketing permit (Decree 4725 arts. 23 and 24). We added the art. 24 documents. If it uses radiation, it also needs authorization from the competent authority.',
	'aviso.modificacion_limites': 'A registration can only be changed if the change doesn’t affect safety or effectiveness. Changes to design, material composition, energy source or manufacturing process require a new registration (Decree 4725 art. 30).',
	'aviso.modificacion_otro': 'For other changes, attach the technical or legal evidence under “Description of the change”.',

	'resumen.dm': 'Medical device',
	'resumen.importado': 'Imported',
	'resumen.nacional': 'Domestic',

	'pie.aviso': 'Guidance tool: it doesn’t replace professional review or reading the regulations in force, and it is not affiliated with INVIMA. Applications are filed only on INVIMA’s official platform.',
	'pie.fuentes': 'Requirements based on Decree 4725 of 2005 as amended and on INVIMA’s instructions and checklists, reviewed on {fecha}. Colombia’s Ministry of Health is drafting a decree that would replace it: always check the regulations in force.',
	'pie.autor': 'A personal project by',
	'pie.guardado': 'Your progress is saved only in this browser.',

	'indice.titulo': 'Índice del expediente',
	'indice.producto': 'Producto',
	'indice.tramite': 'Trámite',
	'indice.generado': 'Generado',
	'indice.estado_ok': 'Incluido',
	'indice.estado_falta': 'FALTA',
	'indice.estado_opcional': 'No incluido (si aplica)',
	'indice.pie': 'Generado con Registra, herramienta orientativa. Verifique la norma vigente antes de radicar.'
};

const DICCIONARIOS: Record<Idioma, Record<Clave, string>> = { es: ES, en: EN };

export const idioma = $state<{ actual: Idioma }>({ actual: 'en' });

/** Traduce una clave al idioma actual; `{x}` se reemplaza con `p.x`. */
export function t(clave: Clave, p: Record<string, string | number> = {}, lang: Idioma = idioma.actual): string {
	return DICCIONARIOS[lang][clave].replace(/\{(\w+)\}/g, (_, k) => String(p[k] ?? `{${k}}`));
}

export function tAviso(codigo: string, p: Record<string, string> = {}): string {
	return t(`aviso.${codigo}` as Clave, p);
}

/** Misma clave de localStorage que el portafolio y el clasificador. */
const CLAVE_IDIOMA = 'langChoice';

export function iniciarIdioma() {
	try {
		const guardado = localStorage.getItem(CLAVE_IDIOMA);
		if (guardado === 'es' || guardado === 'en') idioma.actual = guardado;
	} catch {
		/* almacenamiento bloqueado: se queda en inglés */
	}
	document.documentElement.lang = idioma.actual;
}

export function cambiarIdioma() {
	idioma.actual = idioma.actual === 'en' ? 'es' : 'en';
	document.documentElement.lang = idioma.actual;
	try {
		localStorage.setItem(CLAVE_IDIOMA, idioma.actual);
	} catch {
		/* sin almacenamiento */
	}
}
