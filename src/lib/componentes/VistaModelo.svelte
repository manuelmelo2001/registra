<script lang="ts">
	import type { Idioma, Requisito } from '$lib/catalogo/motor';
	import { guiaDocx, idiomasDe, modeloDe, plantillaDocx, tramos } from '$lib/catalogo/modelos';
	import { descargar, nombreSeguro } from '$lib/exportar';
	import { idioma, t } from '$lib/i18n.svelte';

	let { requisito }: { requisito: Requisito } = $props();

	const modelo = $derived(modeloDe(requisito.id));
	const idiomasDoc = $derived(modelo?.tipo === 'plantilla' ? idiomasDe(modelo) : []);
	let langDoc = $state<Idioma>('es');
	let dialogo = $state<HTMLDialogElement>();
	let generando = $state(false);
	let error = $state('');

	function abrir() {
		error = '';
		langDoc = idiomasDoc.includes(idioma.actual) ? idioma.actual : 'es';
		dialogo?.showModal();
	}

	async function bajar() {
		if (!modelo) return;
		generando = true;
		error = '';
		try {
			if (modelo.tipo === 'plantilla') {
				descargar(await plantillaDocx(modelo, langDoc), `Modelo_${modelo.archivo}_${langDoc.toUpperCase()}.docx`);
			} else {
				const titulo = requisito.titulo[idioma.actual];
				descargar(await guiaDocx(modelo, titulo, idioma.actual), `Lista_de_verificacion_${nombreSeguro(requisito.titulo.es, 50)}.docx`);
			}
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			generando = false;
		}
	}
</script>

{#if modelo}
	<button type="button" class="btn-modelo" onclick={abrir}>
		<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"
			><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M6 2h8l4 4v16H6zM14 2v4h4M9 13h6M9 17h6" /></svg
		>
		{modelo.tipo === 'plantilla' ? t('m.ver_plantilla') : t('m.ver_guia')}
	</button>

	<dialog bind:this={dialogo} class="modal" aria-labelledby={`modelo-${requisito.id}`} onclick={(e) => e.target === dialogo && dialogo?.close()}>
		<div class="caja">
			<header>
				<div>
					<p class="kicker">{modelo.tipo === 'plantilla' ? t('m.plantilla') : t('m.guia')}</p>
					<h3 id={`modelo-${requisito.id}`}>{requisito.titulo[idioma.actual]}</h3>
					<p class="emisor">{t(`m.emisor.${modelo.emisor}`)}</p>
				</div>
				<button type="button" class="cerrar" onclick={() => dialogo?.close()} aria-label={t('m.cerrar')}>✕</button>
			</header>

			{#if modelo.tipo === 'plantilla'}
				<div class="barra">
					<p class="muted">{t('m.campos')}</p>
					{#if idiomasDoc.length > 1}
						<div class="idiomas" role="group" aria-label={t('m.idioma_doc')}>
							{#each idiomasDoc as l}
								<button type="button" class:activo={langDoc === l} aria-pressed={langDoc === l} onclick={() => (langDoc = l)}>{l === 'es' ? 'Español' : 'English'}</button>
							{/each}
						</div>
					{/if}
				</div>
				{#if modelo.emisor === 'fabricante' && idiomasDoc.length > 1}
					<p class="muted aviso-idioma">{t('m.fabricante_en')}</p>
				{/if}
				<div class="hoja" lang={langDoc}>
					{#each modelo.doc[langDoc] ?? [] as b}
						{#if b.t === 'tabla'}
							<div class="tabla-scroll">
								<table>
									<thead><tr>{#each b.cols as c}<th>{#each tramos(c) as s}{#if s.campo}<mark>{s.x}</mark>{:else}{s.x}{/if}{/each}</th>{/each}</tr></thead>
									<tbody>
										{#each b.filas as f}<tr>{#each f as c}<td>{#each tramos(c) as s}{#if s.campo}<mark>{s.x}</mark>{:else}{s.x}{/if}{/each}</td>{/each}</tr>{/each}
									</tbody>
								</table>
							</div>
						{:else if b.t === 'dest' || b.t === 'lista' || b.t === 'firma' || b.t === 'sticker'}
							<div class={`b-${b.t}`}>
								{#each b.x as l}
									<p>{#each tramos(l) as s}{#if s.campo}<mark>{s.x}</mark>{:else}{s.x}{/if}{/each}</p>
								{/each}
							</div>
						{:else}
							<p class={`b-${b.t}`}>{#each tramos(b.x as string) as s}{#if s.campo}<mark>{s.x}</mark>{:else}{s.x}{/if}{/each}</p>
						{/if}
					{/each}
				</div>
			{:else}
				<p class="muted">{t('m.guia_det')}</p>
				<div class="esquema">
					<div class="hoja hoja-guia" aria-hidden="true">
						<span class="marca">{t('m.ilustrativo')}</span>
						{#each modelo.zonas as z, i}
							<div class="zona"><span class="num">{i + 1}</span><span class="rayas"><i></i><i></i></span></div>
						{/each}
					</div>
					<ol class="leyenda">
						{#each modelo.zonas as z, i}
							<li><span class="num">{i + 1}</span><div><strong>{z.n[idioma.actual]}</strong><span>{z.d[idioma.actual]}</span></div></li>
						{/each}
					</ol>
				</div>
			{/if}

			<footer>
				{#if modelo.tipo === 'guia' && modelo.enlace}
					<a class="btn btn-ghost" href={modelo.enlace} target="_blank" rel="noopener">{t('m.abrir_sitio')} ↗</a>
				{/if}
				<button type="button" class="btn btn-primary" onclick={bajar} disabled={generando}>
					{generando ? t('p4.preparando') : modelo.tipo === 'plantilla' ? t('m.descargar_word') : t('m.descargar_lista')}
				</button>
			</footer>
			{#if error}<p class="notice danger" role="alert">{error}</p>{/if}
		</div>
	</dialog>
{/if}

<style>
	.btn-modelo {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		border: 1px solid var(--line);
		background: #fff;
		color: var(--accent-dark);
		font: 600 0.82rem var(--sans);
		padding: 5px 10px;
		border-radius: 999px;
		cursor: pointer;
	}
	.btn-modelo:hover {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.modal {
		border: 0;
		margin: auto;
		padding: 0;
		border-radius: 16px;
		width: min(860px, 94vw);
		max-height: 92vh;
		box-shadow: 0 24px 60px rgba(15, 27, 45, 0.3);
		color: var(--ink);
	}
	.modal::backdrop {
		background: rgba(15, 27, 45, 0.55);
	}
	.caja {
		padding: 22px 22px 20px;
		display: grid;
		gap: 14px;
	}
	header {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		align-items: flex-start;
	}
	.kicker {
		color: var(--accent);
		font-weight: 600;
		font-size: 0.8rem;
	}
	h3 {
		font-family: var(--serif);
		font-size: 1.3rem;
		line-height: 1.25;
	}
	.emisor {
		font-size: 0.85rem;
		color: var(--muted);
		margin-top: 2px;
	}
	.cerrar {
		border: 0;
		background: var(--bg-alt);
		width: 36px;
		height: 36px;
		border-radius: 50%;
		cursor: pointer;
		flex: none;
	}
	.barra {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}
	.idiomas {
		display: inline-flex;
		border: 1px solid var(--line);
		border-radius: 999px;
		overflow: hidden;
	}
	.idiomas button {
		border: 0;
		background: #fff;
		padding: 6px 14px;
		font: 600 0.82rem var(--sans);
		cursor: pointer;
		color: var(--muted);
	}
	.idiomas button.activo {
		background: var(--accent);
		color: #fff;
	}
	.aviso-idioma {
		margin-top: -6px;
	}
	.hoja {
		background: #fff;
		border: 1px solid var(--line);
		box-shadow: var(--shadow);
		border-radius: 6px;
		padding: 28px 30px;
		max-height: 52vh;
		overflow: auto;
		font-size: 0.88rem;
		line-height: 1.55;
	}
	.hoja p + p,
	.hoja div + p,
	.hoja p + div,
	.hoja div + div {
		margin-top: 8px;
	}
	mark {
		background: #fff1a8;
		color: inherit;
		padding: 0 2px;
		border-radius: 3px;
	}
	.b-membrete {
		font-weight: 700;
		border-bottom: 2px solid var(--ink);
		padding-bottom: 6px;
	}
	.b-asunto {
		font-weight: 700;
	}
	.b-h {
		font-weight: 700;
		margin-top: 14px !important;
	}
	.b-nota {
		color: var(--muted);
		font-size: 0.8rem;
		border-top: 1px dashed var(--line);
		padding-top: 6px;
	}
	.b-lista {
		padding-left: 18px;
	}
	.b-lista p {
		display: list-item;
		list-style: disc;
		margin-top: 2px !important;
	}
	.b-dest p,
	.b-firma p {
		margin-top: 0 !important;
	}
	.b-firma {
		margin-top: 22px !important;
		border-top: 1px solid var(--ink);
		width: min(260px, 100%);
		padding-top: 4px;
	}
	.b-sticker {
		border: 2px solid var(--ink);
		border-radius: 8px;
		padding: 10px 14px;
		width: min(360px, 100%);
		font-weight: 600;
	}
	.b-sticker p {
		margin-top: 2px !important;
	}
	.tabla-scroll {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8rem;
	}
	th,
	td {
		border: 1px solid var(--line);
		padding: 5px 7px;
		text-align: left;
		vertical-align: top;
	}
	th {
		background: var(--accent-soft);
	}
	.esquema {
		display: grid;
		grid-template-columns: minmax(180px, 240px) 1fr;
		gap: 18px;
		align-items: start;
	}
	@media (max-width: 620px) {
		.esquema {
			grid-template-columns: 1fr;
		}
		.hoja-guia {
			display: none;
		}
	}
	.hoja-guia {
		position: relative;
		min-height: 300px;
		padding: 18px 16px;
		display: grid;
		align-content: start;
		gap: 12px;
		overflow: hidden;
		max-height: none;
	}
	.marca {
		position: absolute;
		inset: 40% -20% auto;
		transform: rotate(-30deg);
		text-align: center;
		font-weight: 800;
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		color: rgba(179, 55, 47, 0.35);
		border: 2px solid rgba(179, 55, 47, 0.25);
		padding: 4px 0;
	}
	.zona {
		display: flex;
		gap: 8px;
		align-items: center;
		border: 1.5px dashed var(--accent);
		border-radius: 6px;
		padding: 7px;
		background: var(--accent-soft);
	}
	.rayas {
		flex: 1;
		display: grid;
		gap: 4px;
	}
	.rayas i {
		display: block;
		height: 5px;
		border-radius: 3px;
		background: rgba(14, 124, 134, 0.3);
	}
	.rayas i + i {
		width: 65%;
	}
	.num {
		flex: none;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: var(--accent);
		color: #fff;
		display: grid;
		place-items: center;
		font-size: 0.75rem;
		font-weight: 700;
	}
	.leyenda {
		display: grid;
		gap: 10px;
	}
	.leyenda li {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		font-size: 0.9rem;
	}
	.leyenda div {
		display: flex;
		flex-direction: column;
	}
	.leyenda span:not(.num) {
		color: var(--ink-soft);
		font-size: 0.85rem;
	}
	footer {
		display: flex;
		justify-content: flex-end;
		gap: 10px;
		flex-wrap: wrap;
	}
	@media (max-width: 560px) {
		footer .btn {
			flex: 1 1 100%;
		}
		.hoja {
			padding: 18px 16px;
		}
	}
</style>
