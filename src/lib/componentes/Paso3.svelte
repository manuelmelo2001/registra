<script lang="ts">
	import { exp } from '$lib/estado.svelte';
	import { t } from '$lib/i18n.svelte';
	import Resumen from './Resumen.svelte';
	import ZonaArchivo from './ZonaArchivo.svelte';

	let soloFaltantes = $state(false);
	const total = $derived(exp.obligatorios.length);
	const pct = $derived(total ? Math.round((exp.listos / total) * 100) : 100);
	const visibles = $derived(soloFaltantes ? exp.filas.filter((f) => f.estado !== 'ok') : exp.filas);
</script>

<div class="card">
	<Resumen />
	<h2>{t('p3.titulo')}</h2>
	<p class="lead">{t('p3.lead')}</p>

	<div class="avance" role="group" aria-label={t('p3.avance', { hechos: exp.listos, total })}>
		<div class="avance-texto">
			<strong>{t('p3.avance', { hechos: exp.listos, total })}</strong>
			<span>{pct}%</span>
		</div>
		<div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}>
			<div class="relleno" style:width={`${pct}%`}></div>
		</div>
	</div>

	<label class="filtro">
		<input type="checkbox" bind:checked={soloFaltantes} />
		{t('p3.solo_faltantes')}
	</label>

	<ol class="lista">
		{#each visibles as fila (fila.requisito.id)}
			<ZonaArchivo {fila} />
		{/each}
	</ol>

	<div class="acciones">
		<button class="btn btn-ghost" type="button" onclick={() => exp.ir(2)}>← {t('pasos.2')}</button>
		<button class="btn btn-primary" type="button" onclick={() => exp.ir(4)}>{t('p3.continuar')} →</button>
	</div>
</div>

<style>
	.avance {
		position: sticky;
		top: 64px;
		z-index: 5;
		background: #fff;
		padding: 14px 0 12px;
		margin: 16px 0 4px;
		border-bottom: 1px solid var(--line);
	}
	.avance-texto {
		display: flex;
		justify-content: space-between;
		font-size: 0.92rem;
		margin-bottom: 8px;
	}
	.avance-texto span {
		font-weight: 700;
		color: var(--accent);
	}
	.barra {
		height: 10px;
		border-radius: 999px;
		background: var(--bg-alt);
		overflow: hidden;
	}
	.relleno {
		height: 100%;
		background: linear-gradient(90deg, var(--accent), #14a3ad);
		border-radius: 999px;
		transition: width 0.3s ease;
	}
	.filtro {
		display: inline-flex;
		gap: 8px;
		align-items: center;
		margin: 12px 0;
		font-size: 0.9rem;
		cursor: pointer;
		color: var(--ink-soft);
	}
	.filtro input {
		accent-color: var(--accent);
		width: 16px;
		height: 16px;
	}
	.lista {
		display: grid;
		gap: 10px;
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
