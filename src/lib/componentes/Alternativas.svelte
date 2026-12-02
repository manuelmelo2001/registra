<script lang="ts">
	import { ETIQUETAS_FUENTE, type Alternativa } from '$lib/catalogo/motor';
	import { idioma, t } from '$lib/i18n.svelte';

	let { lista }: { lista: Alternativa[] | undefined } = $props();
</script>

{#if lista?.length}
	<div class="alternativas">
		<strong>
			<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"
				><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12l5 5 9-10" /></svg
			>
			{t('p2.alternativas')}
		</strong>
		<ul>
			{#each lista as a}
				<li>
					{a[idioma.actual]}
					{#if ETIQUETAS_FUENTE[a.fuente]}<span class="fuente">({ETIQUETAS_FUENTE[a.fuente][idioma.actual]})</span>{/if}
				</li>
			{/each}
		</ul>
	</div>
{/if}

<style>
	.alternativas {
		padding: 10px 12px;
		border-radius: 10px;
		background: var(--ok-soft);
		font-size: 0.88rem;
		color: #17472c;
	}
	strong {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--ok);
	}
	ul {
		list-style: disc;
		padding-left: 18px;
		margin-top: 4px;
	}
	li + li {
		margin-top: 3px;
	}
	.fuente {
		color: var(--muted);
		font-size: 0.8rem;
	}
</style>
