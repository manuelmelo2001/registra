<script lang="ts">
	import { onMount } from 'svelte';
	import { exp } from '$lib/estado.svelte';
	import { t } from '$lib/i18n.svelte';
	import Paso1 from '$lib/componentes/Paso1.svelte';
	import Paso2 from '$lib/componentes/Paso2.svelte';
	import Paso3 from '$lib/componentes/Paso3.svelte';
	import Paso4 from '$lib/componentes/Paso4.svelte';

	onMount(() => {
		void exp.cargar();
	});

	const PASOS = [1, 2, 3, 4] as const;
</script>

<section class="hero">
	<div class="container">
		<p class="eyebrow">{t('hero.eyebrow')}</p>
		<h1>{t('hero.titulo')}</h1>
		<p class="lead">{t('hero.lead')}</p>
		<div class="privado">
			<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
				><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6zM9 12l2 2 4-4" /></svg
			>
			<div>
				<strong>{t('hero.privado')}</strong>
				<span>{t('hero.privado_det')}</span>
			</div>
		</div>
	</div>
</section>

<div class="container cuerpo">
	<ol class="stepper" aria-label={t('pasos.de', { n: exp.paso })}>
		{#each PASOS as n}
			{@const accesible = n === 1 || exp.elegido}
			<li class:actual={exp.paso === n} class:hecho={exp.paso > n}>
				<button type="button" disabled={!accesible} onclick={() => exp.ir(n)} aria-current={exp.paso === n ? 'step' : undefined}>
					<span class="num" aria-hidden="true">{exp.paso > n ? '✓' : n}</span>
					<span class="nombre">{t(`pasos.${n}`)}</span>
				</button>
			</li>
		{/each}
	</ol>

	{#if !exp.cargado}
		<div class="card cargando" aria-busy="true"></div>
	{:else if exp.paso === 1}
		<Paso1 />
	{:else if exp.paso === 2}
		<Paso2 />
	{:else if exp.paso === 3}
		<Paso3 />
	{:else}
		<Paso4 />
	{/if}
</div>

<style>
	.hero {
		padding: 56px 0 72px;
		background: linear-gradient(180deg, var(--accent-soft) 0%, var(--bg-alt) 100%);
	}
	.eyebrow {
		color: var(--accent);
		font-weight: 600;
		font-size: 0.9rem;
		margin-bottom: 10px;
	}
	h1 {
		max-width: 20ch;
		margin-bottom: 16px;
	}
	.hero .lead {
		font-size: 1.08rem;
	}
	.privado {
		display: inline-flex;
		gap: 12px;
		align-items: flex-start;
		margin-top: 24px;
		padding: 12px 16px;
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 12px;
		box-shadow: var(--shadow);
		max-width: 560px;
		color: var(--accent);
	}
	.privado div {
		display: flex;
		flex-direction: column;
		color: var(--ink);
		font-size: 0.92rem;
	}
	.privado span {
		color: var(--ink-soft);
	}
	.cuerpo {
		margin-top: -40px;
	}
	.stepper {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 8px;
		margin-bottom: 16px;
		counter-reset: paso;
	}
	.stepper button {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 12px;
		border-radius: 12px;
		border: 1px solid var(--line);
		background: #fff;
		cursor: pointer;
		text-align: left;
		box-shadow: var(--shadow);
	}
	.stepper button:disabled {
		cursor: not-allowed;
		opacity: 0.6;
	}
	.num {
		flex: none;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		font-weight: 700;
		font-size: 0.85rem;
		background: var(--bg-alt);
		color: var(--muted);
	}
	.nombre {
		font-weight: 600;
		font-size: 0.9rem;
	}
	.actual button {
		border-color: var(--accent);
	}
	.actual .num {
		background: var(--accent);
		color: #fff;
	}
	.hecho .num {
		background: var(--accent-soft);
		color: var(--accent-dark);
	}
	@media (max-width: 640px) {
		.stepper button {
			flex-direction: column;
			gap: 4px;
			padding: 8px 4px;
			text-align: center;
		}
		.nombre {
			font-size: 0.75rem;
		}
	}
	.cargando {
		min-height: 320px;
	}
</style>
