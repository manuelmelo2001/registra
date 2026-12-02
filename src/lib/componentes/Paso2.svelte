<script lang="ts">
	import { GRUPOS } from '$lib/catalogo/motor';
	import { exp } from '$lib/estado.svelte';
	import { idioma, t, tAviso } from '$lib/i18n.svelte';
	import Alternativas from './Alternativas.svelte';
	import Resumen from './Resumen.svelte';
	import VistaModelo from './VistaModelo.svelte';

	const lang = $derived(idioma.actual);
	const s = $derived(exp.seleccion);
	const grupos = $derived(
		GRUPOS.map((g) => ({ ...g, filas: exp.resultado.requisitos.filter((r) => r.grupo === g.id) })).filter((g) => g.filas.length > 0)
	);
	const numero = (id: string) => exp.filas.find((f) => f.requisito.id === id)?.numero;
	const extranjeros = $derived(s.origen === 'importado');
</script>

<div class="card">
	<Resumen />
	<h2>{t('p2.titulo')}</h2>
	<p class="lead">{t('p2.lead', { n: exp.filas.length })}</p>

	{#if exp.resultado.avisos.length}
		<div class="avisos">
			{#each exp.resultado.avisos as a}
				<p class="notice" class:warn={a.tipo === 'alerta'}>
					<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"
						><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 8v5M12 16.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg
					>
					<span>{tAviso(a.codigo, a.datos)}</span>
				</p>
			{/each}
		</div>
	{/if}

	{#if extranjeros && exp.resultado.tramiteEfectivo !== 'modificacion'}
		<div class="generales">
			<h3>{t('p2.generales')}</h3>
			<ul>
				<li>{t('p2.generales_1')}</li>
				<li>{t('p2.generales_2')}</li>
				<li>{t('p2.generales_3')}</li>
				<li>{t('p2.generales_4')}</li>
			</ul>
		</div>
	{/if}

	{#each grupos as g}
		<section class="grupo">
			<h3 class="titulo-grupo">{g[lang]}</h3>
			<ol>
				{#each g.filas as r (r.id)}
					{@const excluido = exp.noAplica.includes(r.id)}
					<li class="req" class:excluido>
						<div class="cabeza">
							<span class="n" aria-hidden="true">{excluido ? '–' : String(numero(r.id)).padStart(2, '0')}</span>
							<div class="cuerpo">
								<h4>{r.titulo[lang]}</h4>
								<div class="chips">
									{#if r.obligatorio}
										<span class="chip accent">{t('p2.obligatorio')}</span>
									{:else if r.recomendado}
										<span class="chip ok">{t('p2.recomendado')}</span>
									{:else}
										<span class="chip">{t('p2.si_aplica')}</span>
									{/if}
									{#if r.base === 'practica'}
										<span class="chip warn" title={t('p2.practica_det')}>{t('p2.practica')}</span>
									{/if}
								</div>
							</div>
						</div>
						<p class="que">{r.que_es[lang]}</p>
						<div class="modelo-fila"><VistaModelo requisito={r} /></div>
						{#if r.alternativas?.length}
							<div class="alt"><Alternativas lista={r.alternativas} /></div>
						{/if}
						{#if r.errores[lang].length}
							<div class="errores">
								<strong>{t('p2.errores')}</strong>
								<ul>
									{#each r.errores[lang] as e}<li>{e}</li>{/each}
								</ul>
							</div>
						{/if}
						<div class="pie-req">
							<span class="fuente">{t('p2.fuente')}: {r.fuente}</span>
							{#if !r.obligatorio}
								<label class="no-aplica">
									<input type="checkbox" checked={excluido} onchange={() => exp.alternarNoAplica(r.id)} />
									{t('p2.no_aplica')}
								</label>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
		</section>
	{/each}

	<div class="acciones">
		<button class="btn btn-ghost" type="button" onclick={() => exp.ir(1)}>← {t('p2.cambiar')}</button>
		<button class="btn btn-primary" type="button" onclick={() => exp.ir(3)}>{t('p2.continuar')} →</button>
	</div>
</div>

<style>
	.lead {
		margin-bottom: 20px;
	}
	.avisos {
		display: grid;
		gap: 10px;
		margin-bottom: 20px;
	}
	.generales {
		border: 1px dashed var(--line);
		border-radius: 12px;
		padding: 14px 16px;
		margin-bottom: 8px;
		font-size: 0.92rem;
	}
	.generales ul {
		list-style: disc;
		padding-left: 20px;
		margin-top: 6px;
		color: var(--ink-soft);
	}
	.grupo {
		margin-top: 28px;
	}
	.titulo-grupo {
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--muted);
		margin-bottom: 10px;
	}
	.grupo ol {
		display: grid;
		gap: 12px;
	}
	.req {
		border: 1px solid var(--line);
		border-radius: 12px;
		padding: 16px;
		background: #fff;
	}
	.req.excluido {
		opacity: 0.55;
		background: var(--bg-alt);
	}
	.cabeza {
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}
	.n {
		flex: none;
		font-family: var(--serif);
		font-weight: 600;
		font-size: 1.15rem;
		color: var(--accent);
		min-width: 28px;
	}
	.cuerpo {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 10px;
		align-items: center;
	}
	h4 {
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.35;
	}
	.chips {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
	}
	.que {
		margin: 8px 0 0 40px;
		color: var(--ink-soft);
		font-size: 0.93rem;
	}
	.alt,
	.modelo-fila {
		margin: 10px 0 0 40px;
	}
	.errores {
		margin: 10px 0 0 40px;
		padding: 10px 12px;
		border-radius: 10px;
		background: var(--warn-soft);
		font-size: 0.88rem;
		color: #5e3d00;
	}
	.errores ul {
		list-style: disc;
		padding-left: 18px;
		margin-top: 4px;
	}
	.pie-req {
		margin: 10px 0 0 40px;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px;
		font-size: 0.8rem;
		color: var(--muted);
	}
	.no-aplica {
		display: inline-flex;
		gap: 6px;
		align-items: center;
		cursor: pointer;
		color: var(--ink-soft);
		font-weight: 500;
	}
	.no-aplica input {
		accent-color: var(--accent);
	}
	@media (max-width: 560px) {
		.que,
		.modelo-fila,
		.alt,
		.errores,
		.pie-req {
			margin-left: 0;
		}
	}
	.acciones {
		margin-top: 28px;
		display: flex;
		justify-content: space-between;
		gap: 10px;
		flex-wrap: wrap;
	}
	@media (max-width: 560px) {
		.acciones .btn {
			flex: 1 1 100%;
		}
		.acciones .btn-primary {
			order: -1;
		}
	}
</style>
