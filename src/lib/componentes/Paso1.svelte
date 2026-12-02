<script lang="ts">
	import { CARACTERISTICAS, CLASES, TIPOS_MODIFICACION } from '$lib/catalogo/motor';
	import { exp } from '$lib/estado.svelte';
	import { t } from '$lib/i18n.svelte';

	const s = exp.seleccion;
	const TRAMITES = ['nuevo', 'renovacion', 'modificacion'] as const;
	const ORIGENES = ['importado', 'nacional'] as const;
	let intento = $state(false);

	const faltaFecha = $derived(s.tramite === 'renovacion' && !s.vencimiento);
	const faltaCambio = $derived(s.tramite === 'modificacion' && s.modificaciones.length === 0);
	const valido = $derived(!faltaFecha && !faltaCambio);

	function alternar<T>(lista: T[], v: T) {
		const i = lista.indexOf(v);
		if (i >= 0) lista.splice(i, 1);
		else lista.push(v);
	}

	function continuar() {
		intento = true;
		if (!valido) return;
		exp.elegido = true;
		exp.ir(2);
	}

	$effect(() => {
		// Guarda cada cambio del formulario.
		JSON.stringify(s);
		exp.nombreProducto;
		exp.guardar();
	});
</script>

<form class="card" onsubmit={(e) => (e.preventDefault(), continuar())} novalidate>
	<h2>{t('p1.titulo')}</h2>
	<p class="muted alcance">{t('p1.alcance')}</p>

	<fieldset>
		<legend>{t('p1.tramite')}</legend>
		<div class="opciones tres">
			{#each TRAMITES as valor}
				<label class="opcion">
					<input type="radio" name="tramite" value={valor} bind:group={s.tramite} />
					<span>{t(`p1.${valor}`)}</span>
				</label>
			{/each}
		</div>
	</fieldset>

	<fieldset>
		<legend>{t('p1.clase')}</legend>
		<div class="opciones clases">
			{#each CLASES as c}
				<label class="opcion clase">
					<input type="radio" name="clase" value={c} bind:group={s.clase} />
					<span><small>{t('p1.clase_prefijo')}</small> {c}</span>
				</label>
			{/each}
		</div>
		<a class="ayuda-enlace" href="https://manuelmelo2001.github.io/medical-device-classifier/" target="_blank" rel="noopener">
			{t('p1.no_se_clase')} ↗
		</a>
	</fieldset>

	<fieldset>
		<legend>{t('p1.origen')}</legend>
		<div class="opciones dos">
			{#each ORIGENES as valor}
				<label class="opcion">
					<input type="radio" name="origen" value={valor} bind:group={s.origen} />
					<span>{t(`p1.${valor}`)}</span>
				</label>
			{/each}
		</div>
	</fieldset>

	{#if s.tramite !== 'modificacion'}
		<fieldset>
			<legend>{t('p1.caracteristicas')}</legend>
			<div class="checks">
				{#each CARACTERISTICAS as c}
					<label class="check">
						<input type="checkbox" checked={s.caracteristicas.includes(c)} onchange={() => alternar(s.caracteristicas, c)} />
						<span>{t(`p1.car.${c}`)}</span>
					</label>
				{/each}
			</div>
		</fieldset>
	{/if}

	{#if s.tramite === 'renovacion'}
		<fieldset class:error={intento && faltaFecha}>
			<legend><label for="vencimiento">{t('p1.vencimiento')}</label></legend>
			<input id="vencimiento" type="date" bind:value={s.vencimiento} aria-describedby="vencimiento-ayuda" required />
			<p id="vencimiento-ayuda" class="muted">{t('p1.vencimiento_ayuda')}</p>
		</fieldset>
	{/if}

	{#if s.tramite === 'modificacion'}
		<fieldset class:error={intento && faltaCambio}>
			<legend>{t('p1.modificaciones')}</legend>
			<div class="checks">
				{#each TIPOS_MODIFICACION as m}
					<label class="check">
						<input type="checkbox" checked={s.modificaciones.includes(m)} onchange={() => alternar(s.modificaciones, m)} />
						<span>{t(`p1.mod.${m}`)}</span>
					</label>
				{/each}
			</div>
		</fieldset>
	{/if}

	<fieldset>
		<legend><label for="nombre">{t('p1.nombre')}</label></legend>
		<input id="nombre" type="text" bind:value={exp.nombreProducto} maxlength="120" autocomplete="off" aria-describedby="nombre-ayuda" />
		<p id="nombre-ayuda" class="muted">{t('p1.nombre_ayuda')}</p>
	</fieldset>

	{#if intento && !valido}
		<p class="notice danger" role="alert">{t('p1.falta')}</p>
	{/if}

	<div class="acciones">
		<button class="btn btn-primary" type="submit">{t('p1.continuar')} →</button>
	</div>
</form>

<style>
	.alcance {
		margin-top: 2px;
	}
	fieldset {
		border: 0;
		margin-top: 24px;
	}
	legend {
		font-weight: 600;
		margin-bottom: 10px;
		font-size: 0.95rem;
	}
	fieldset.error legend {
		color: var(--danger);
	}
	.opciones {
		display: grid;
		gap: 10px;
	}
	.opciones.dos {
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
	}
	.opciones.tres {
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
	}
	.opciones.clases {
		grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
	}
	.opcion {
		position: relative;
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 52px;
		padding: 12px 14px;
		border: 1px solid var(--line);
		border-radius: 12px;
		background: #fff;
		cursor: pointer;
		font-weight: 500;
		transition:
			border-color 0.15s,
			background 0.15s;
	}
	.opcion:hover {
		border-color: var(--accent);
	}
	.opcion:has(input:checked) {
		border-color: var(--accent);
		background: var(--accent-soft);
		box-shadow: inset 0 0 0 1px var(--accent);
	}
	.opcion:has(input:focus-visible) {
		outline: 3px solid color-mix(in srgb, var(--accent) 45%, transparent);
		outline-offset: 2px;
	}
	.opcion input {
		accent-color: var(--accent);
		width: 18px;
		height: 18px;
		flex: none;
	}
	.opcion small {
		color: var(--muted);
		font-weight: 400;
	}
	.opcion.clase {
		justify-content: center;
		font-weight: 700;
		font-size: 1.05rem;
	}
	.opcion.clase input {
		position: absolute;
		opacity: 0;
	}
	.opcion.clase small {
		font-size: 0.75rem;
	}
	.ayuda-enlace {
		display: inline-block;
		margin-top: 10px;
		font-size: 0.9rem;
		font-weight: 600;
	}
	.checks {
		display: grid;
		gap: 8px;
	}
	.check {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		cursor: pointer;
	}
	.check input {
		margin-top: 4px;
		width: 18px;
		height: 18px;
		flex: none;
		accent-color: var(--accent);
	}
	input[type='date'],
	input[type='text'] {
		width: 100%;
		max-width: 420px;
		font-size: 16px;
		padding: 11px 12px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: #fff;
	}
	fieldset.error input {
		border-color: var(--danger);
	}
	fieldset .muted {
		margin-top: 6px;
	}
	.notice {
		margin-top: 20px;
	}
	.acciones {
		margin-top: 28px;
		display: flex;
		justify-content: flex-end;
	}
	@media (max-width: 560px) {
		.acciones .btn {
			width: 100%;
		}
	}
</style>
