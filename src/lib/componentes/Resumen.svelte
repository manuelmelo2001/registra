<script lang="ts">
	import { exp } from '$lib/estado.svelte';
	import { t } from '$lib/i18n.svelte';

	const s = $derived(exp.seleccion);
	const tramite = $derived(exp.resultado.tramiteEfectivo);
</script>

<div class="resumen">
	<span class="chip">{t(`p1.${tramite}`)}</span>
	<span class="chip">{t('p1.clase_prefijo')} {s.clase}</span>
	<span class="chip">{t(`resumen.${s.origen}`)}</span>
	{#if exp.nombreProducto}<span class="chip nombre">{exp.nombreProducto}</span>{/if}
</div>

<style>
	.resumen {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-bottom: 14px;
	}
	.nombre {
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
	}
</style>
