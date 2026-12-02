// Guarda el trámite y los archivos en IndexedDB, dentro del navegador del usuario.
// Nada sale del equipo: no hay servidor.

import type { Seleccion } from './catalogo/motor';

export interface EstadoGuardado {
	seleccion: Seleccion;
	nombreProducto: string;
	/** Requisitos opcionales que el usuario marcó como "no aplica". */
	noAplica: string[];
	paso: number;
}

export interface ArchivoGuardado {
	id: string;
	requisito: string;
	nombre: string;
	tipo: string;
	tamano: number;
	agregado: number;
	blob: Blob;
}

const BD = 'expediente-claro';
const VERSION = 1;
const ESTADO = 'estado';
const ARCHIVOS = 'archivos';

let conexion: Promise<IDBDatabase> | null = null;

function abrir(): Promise<IDBDatabase> {
	conexion ??= new Promise((resolver, rechazar) => {
		const pedido = indexedDB.open(BD, VERSION);
		pedido.onupgradeneeded = () => {
			const db = pedido.result;
			if (!db.objectStoreNames.contains(ESTADO)) db.createObjectStore(ESTADO);
			if (!db.objectStoreNames.contains(ARCHIVOS)) {
				db.createObjectStore(ARCHIVOS, { keyPath: 'id' }).createIndex('requisito', 'requisito');
			}
		};
		pedido.onsuccess = () => resolver(pedido.result);
		pedido.onerror = () => rechazar(pedido.error);
	});
	return conexion;
}

async function operar<T>(almacen: string, modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
	const db = await abrir();
	return new Promise((resolver, rechazar) => {
		const tx = db.transaction(almacen, modo);
		const pedido = fn(tx.objectStore(almacen));
		tx.oncomplete = () => resolver(pedido.result);
		tx.onerror = () => rechazar(tx.error);
		tx.onabort = () => rechazar(tx.error);
	});
}

export const leerEstado = () => operar<EstadoGuardado | undefined>(ESTADO, 'readonly', (s) => s.get('actual'));

export const guardarEstado = (e: EstadoGuardado) =>
	operar(ESTADO, 'readwrite', (s) => s.put(JSON.parse(JSON.stringify(e)), 'actual'));

export const leerArchivos = () => operar<ArchivoGuardado[]>(ARCHIVOS, 'readonly', (s) => s.getAll());

export async function agregarArchivo(requisito: string, f: File): Promise<ArchivoGuardado> {
	const a: ArchivoGuardado = {
		id: crypto.randomUUID(),
		requisito,
		nombre: f.name,
		tipo: f.type,
		tamano: f.size,
		agregado: Date.now(),
		blob: f
	};
	await operar(ARCHIVOS, 'readwrite', (s) => s.put(a));
	return a;
}

export const quitarArchivo = (id: string) => operar(ARCHIVOS, 'readwrite', (s) => s.delete(id));

export async function borrarTodo() {
	await operar(ARCHIVOS, 'readwrite', (s) => s.clear());
	await operar(ESTADO, 'readwrite', (s) => s.clear());
}

/** Pide al navegador que no borre estos datos si le falta espacio (no siempre lo concede). */
export async function pedirPersistencia() {
	try {
		await navigator.storage?.persist?.();
	} catch {
		/* no soportado */
	}
}
