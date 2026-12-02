<script lang="ts">
	import { REGLAS_ARCHIVOS, type Requisito } from '$lib/catalogo/motor';
	import { exp } from '$lib/estado.svelte';
	import type { FilaExpediente } from '$lib/exportar';
	import { idioma, t } from '$lib/i18n.svelte';
	import Alternativas from './Alternativas.svelte';
	import VistaModelo from './VistaModelo.svelte';

	let { fila }: { fila: FilaExpediente } = $props();

	const r = $derived<Requisito>(fila.requisito);
	const formatos = $derived<string[]>(r.imagen ? REGLAS_ARCHIVOS.formatos_imagen : REGLAS_ARCHIVOS.formatos);
	const etiquetaFormatos = $derived(formatos.filter((f) => f !== 'jpeg').map((f) => f.toUpperCase()).join(', '));
	const accept = $derived(formatos.map((f) => `.${f}`).join(','));
	/** Límite habitual de la plataforma del INVIMA, en KB. */
	const MAX_KB = REGLAS_ARCHIVOS.max_kb;
	const kb = (bytes: number) => Math.ceil(bytes / 1024).toLocaleString('es-CO');

	let encima = $state(false);
	let errores = $state<string[]>([]);
	let guardando = $state(0);
	let input: HTMLInputElement;
	let abierto = $state(false);

	const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(1);
	const peso = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${mb(bytes)} MB`);

	async function recibir(lista: FileList | null) {
		if (!lista?.length) return;
		errores = [];
		for (const f of Array.from(lista)) {
			const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
			if (!formatos.includes(ext)) {
				errores.push(t('p3.error_formato', { nombre: f.name, formatos: etiquetaFormatos }));
				continue;
			}
			if (f.size === 0) {
				errores.push(t('p3.error_vacio', { nombre: f.name }));
				continue;
			}
			if (f.size > MAX_KB * 1024) {
				errores.push(t('p3.error_tamano', { nombre: f.name, kb: kb(f.size), max: MAX_KB.toLocaleString('es-CO') }));
				continue;
			}
			guardando++;
			try {
				await exp.agregar(r.id, f);
			} catch {
				errores.push(t('p3.error_guardar', { nombre: f.name }));
			} finally {
				guardando--;
			}
		}
		if (input) input.value = '';
	}

	function soltar(e: DragEvent) {
		e.preventDefault();
		encima = false;
		void recibir(e.dataTransfer?.files ?? null);
	}
</script>

<li class="fila" class:ok={fila.estado === 'ok'} class:falta={fila.estado === 'falta'}>
	<div class="cabeza">
		<span class="estado" aria-hidden="true">{fila.estado === 'ok' ? '✓' : String(fila.numero).padStart(2, '0')}</span>
		<div class="info">
			<h4>{r.titulo[idioma.actual]}</h4>
			<div class="meta">
				{#if fila.estado === 'ok'}
					<span class="chip ok">{t('p3.listo')}</span>
				{:else if fila.estado === 'falta'}
					<span class="chip danger">{t('p3.falta')}</span>
				{:else if r.recomendado}
					<span class="chip">{t('p2.recomendado')}</span>
				{:else}
					<span class="chip">{t('p3.opcional')}</span>
				{/if}
				<button type="button" class="btn-link detalle" aria-expanded={abierto} onclick={() => (abierto = !abierto)}>{t('p3.ver_detalle')}</button>
				<VistaModelo requisito={r} />
			</div>
		</div>
	</div>
	{#if abierto}
		<div class="detalle-texto">
			<p>{r.que_es[idioma.actual]}</p>
			<Alternativas lista={r.alternativas} />
			{#if r.errores[idioma.actual].length}
				<ul>
					{#each r.errores[idioma.actual] as e}<li>{e}</li>{/each}
				</ul>
			{/if}
		</div>
	{/if}

	{#if fila.archivos.length}
		<ul class="archivos">
			{#each fila.archivos as a (a.id)}
				<li>
					<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"
						><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M6 2h8l4 4v16H6zM14 2v4h4" /></svg
					>
					<span class="nombre" title={a.nombre}>{a.nombre}</span>
					<span class="peso">{peso(a.tamano)}</span>
					<button type="button" class="quitar" onclick={() => exp.quitar(a.id)} aria-label={`${t('p3.quitar')} ${a.nombre}`}>✕</button>
				</li>
			{/each}
		</ul>
	{/if}

	<label
		class="zona"
		class:encima
		ondragover={(e) => {
			e.preventDefault();
			encima = true;
		}}
		ondragleave={() => (encima = false)}
		ondrop={soltar}
	>
		<input bind:this={input} class="sr-only" type="file" multiple {accept} onchange={(e) => recibir(e.currentTarget.files)} />
		<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"
			><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg
		>
		<span>
			{#if guardando}…{:else}{t('p3.soltar')} <u>{t('p3.elegir')}</u>{/if}
			<small>{t('p3.formatos', { formatos: etiquetaFormatos, max: MAX_KB.toLocaleString('es-CO') })}</small>
		</span>
	</label>

	{#each errores as e}
		<p class="error" role="alert">{e}</p>
	{/each}
</li>

<style>
	.fila {
		border: 1px solid var(--line);
		border-left: 4px solid var(--line);
		border-radius: 12px;
		padding: 14px 16px;
		background: #fff;
	}
	.fila.ok {
		border-left-color: var(--ok);
	}
	.fila.falta {
		border-left-color: var(--danger);
	}
	.cabeza {
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}
	.estado {
		flex: none;
		width: 30px;
		height: 30px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		font-weight: 700;
		font-size: 0.8rem;
		background: var(--bg-alt);
		color: var(--muted);
	}
	.ok .estado {
		background: var(--ok-soft);
		color: var(--ok);
		font-size: 1rem;
	}
	.info {
		flex: 1;
		min-width: 0;
	}
	h4 {
		font-size: 0.98rem;
		font-weight: 600;
		line-height: 1.35;
	}
	.meta {
		display: flex;
		gap: 10px;
		align-items: center;
		margin-top: 4px;
		flex-wrap: wrap;
	}
	.detalle {
		font-size: 0.8rem;
	}
	.detalle-texto {
		margin: 10px 0 0 42px;
		font-size: 0.88rem;
		color: var(--ink-soft);
	}
	.detalle-texto ul {
		list-style: disc;
		padding-left: 18px;
		margin-top: 4px;
		color: #5e3d00;
	}
	.archivos {
		margin: 10px 0 0 42px;
		display: grid;
		gap: 6px;
	}
	.archivos li {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 0.88rem;
		padding: 6px 10px;
		background: var(--bg-alt);
		border-radius: 8px;
		color: var(--ink-soft);
	}
	.archivos .nombre {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--ink);
	}
	.peso {
		font-size: 0.78rem;
		color: var(--muted);
		white-space: nowrap;
	}
	.quitar {
		border: 0;
		background: none;
		cursor: pointer;
		color: var(--muted);
		width: 32px;
		height: 32px;
		border-radius: 8px;
		flex: none;
	}
	.quitar:hover {
		color: var(--danger);
		background: var(--danger-soft);
	}
	.zona {
		margin: 10px 0 0 42px;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 12px 14px;
		border: 1.5px dashed var(--line);
		border-radius: 10px;
		cursor: pointer;
		color: var(--accent);
		font-size: 0.9rem;
		transition:
			border-color 0.15s,
			background 0.15s;
	}
	.zona span {
		display: flex;
		flex-direction: column;
		color: var(--ink-soft);
	}
	.zona u {
		color: var(--accent);
		font-weight: 600;
	}
	.zona small {
		color: var(--muted);
		font-size: 0.78rem;
	}
	.zona:hover,
	.zona.encima {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.zona:has(input:focus-visible) {
		outline: 3px solid color-mix(in srgb, var(--accent) 45%, transparent);
	}
	.error {
		margin: 8px 0 0 42px;
		font-size: 0.85rem;
		color: var(--danger);
	}
	@media (max-width: 560px) {
		.detalle-texto,
		.archivos,
		.zona,
		.error {
			margin-left: 0;
		}
	}
</style>
