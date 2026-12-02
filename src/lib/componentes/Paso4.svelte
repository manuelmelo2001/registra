<script lang="ts">
	import { exp, hoyISO } from '$lib/estado.svelte';
	import { crearIndicePdf, crearZip, descargar, nombreArchivo, nombreCarpeta, nombreSeguro } from '$lib/exportar';
	import { idioma, t } from '$lib/i18n.svelte';
	import Resumen from './Resumen.svelte';

	let preparando = $state(false);
	let error = $state('');
	const conArchivos = $derived(exp.filas.filter((f) => f.archivos.length > 0));

	async function generar() {
		preparando = true;
		error = '';
		try {
			const s = exp.seleccion;
			const tramite = `${t(`p1.${exp.resultado.tramiteEfectivo}`, {}, 'es')} · ${t('resumen.dm', {}, 'es')} · ${t('p1.clase_prefijo', {}, 'es')} ${s.clase} · ${t(`p1.${s.origen}`, {}, 'es')}`;
			const indice = await crearIndicePdf({
				nombreProducto: exp.nombreProducto,
				tramite,
				fecha: hoyISO(),
				filas: exp.filas,
				etiquetas: {
					titulo: t('indice.titulo', {}, 'es'),
					producto: t('indice.producto', {}, 'es'),
					tramite: t('indice.tramite', {}, 'es'),
					generado: t('indice.generado', {}, 'es'),
					ok: t('indice.estado_ok', {}, 'es'),
					falta: t('indice.estado_falta', {}, 'es'),
					opcional: t('indice.estado_opcional', {}, 'es'),
					pie: t('indice.pie', {}, 'es'),
					aviso: t('pie.aviso', {}, 'es')
				}
			});
			const zip = await crearZip(exp.filas, indice);
			const base = nombreSeguro(exp.nombreProducto, 40) || 'expediente';
			descargar(zip, `Expediente_${base}_${hoyISO()}.zip`);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			preparando = false;
		}
	}

	async function reiniciar() {
		if (confirm(t('p4.borrar_confirmar'))) await exp.reiniciar();
	}
</script>

<div class="card">
	<Resumen />
	<h2>{t('p4.titulo')}</h2>

	{#if exp.faltantes.length === 0}
		<p class="notice">✓ {t('p4.completo')}</p>
	{:else}
		<div class="notice warn">
			<div>
				<p>{t('p4.incompleto', { n: exp.faltantes.length })}</p>
				<p class="faltan"><strong>{t('p4.faltan')}</strong></p>
				<ul>
					{#each exp.faltantes as f}
						<li>{String(f.numero).padStart(2, '0')} · {f.requisito.titulo[idioma.actual]}</li>
					{/each}
				</ul>
			</div>
		</div>
	{/if}

	<div class="descarga">
		<button class="btn btn-primary grande" type="button" onclick={generar} disabled={preparando}>
			<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"
				><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 4v12M7 11l5 5 5-5M4 20h16" /></svg
			>
			{preparando ? t('p4.preparando') : t('p4.descargar')}
		</button>
		{#if error}<p class="notice danger" role="alert">{error}</p>{/if}
	</div>

	<div class="columnas">
		<section>
			<h3>{t('p4.estructura')}</h3>
			<ul class="arbol">
				<li class="archivo">📄 {t('p4.indice')}</li>
				{#each conArchivos as f}
					<li class="carpeta">
						📁 {nombreCarpeta(f)}/
						<ul>
							{#each f.archivos as a, i}<li class="archivo">{nombreArchivo(f, i, a)}</li>{/each}
						</ul>
					</li>
				{:else}
					<li class="muted">{t('p4.vacio')}</li>
				{/each}
			</ul>
		</section>
		<section>
			<h3>{t('p4.antes')}</h3>
			<ul class="antes">
				<li>{t('p4.antes_1')}</li>
				<li>{t('p4.antes_2')}</li>
				<li>{t('p4.antes_3')}</li>
				<li>{t('p4.antes_4')}</li>
			</ul>
		</section>
	</div>

	<div class="acciones">
		<button class="btn btn-ghost" type="button" onclick={() => exp.ir(3)}>← {t('pasos.3')}</button>
		<button class="btn btn-danger" type="button" onclick={reiniciar}>{t('p4.borrar')}</button>
	</div>
</div>

<style>
	h2 {
		margin-bottom: 16px;
	}
	.notice.warn {
		display: block;
	}
	.faltan {
		margin-top: 8px;
	}
	.notice ul {
		list-style: disc;
		padding-left: 20px;
	}
	.descarga {
		margin: 24px 0;
		display: grid;
		gap: 10px;
		justify-items: start;
	}
	.btn.grande {
		min-height: 54px;
		padding: 0 28px;
		font-size: 1.02rem;
	}
	.columnas {
		display: grid;
		gap: 24px;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
	}
	h3 {
		margin-bottom: 10px;
	}
	.arbol {
		font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
		font-size: 0.8rem;
		background: var(--bg-alt);
		border-radius: 10px;
		padding: 12px 14px;
		overflow-x: auto;
		max-height: 420px;
		overflow-y: auto;
	}
	.arbol li {
		white-space: nowrap;
		line-height: 1.7;
	}
	.arbol ul {
		padding-left: 22px;
		color: var(--ink-soft);
	}
	.antes {
		list-style: decimal;
		padding-left: 20px;
		display: grid;
		gap: 6px;
		color: var(--ink-soft);
		font-size: 0.93rem;
	}
	.acciones {
		margin-top: 28px;
		display: flex;
		justify-content: space-between;
		gap: 10px;
		flex-wrap: wrap;
	}
	@media (max-width: 560px) {
		.acciones .btn,
		.btn.grande {
			width: 100%;
		}
		.descarga {
			justify-items: stretch;
		}
	}
</style>
