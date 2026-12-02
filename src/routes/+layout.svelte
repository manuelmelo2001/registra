<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { cambiarIdioma, idioma, iniciarIdioma, t } from '$lib/i18n.svelte';
	import { REVISADO } from '$lib/catalogo/motor';

	let { children } = $props();

	onMount(iniciarIdioma);

	$effect(() => {
		document.title = t('meta.titulo');
		document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.descripcion'));
	});

	const fechaRevision = $derived(
		new Date(`${REVISADO}T12:00:00`).toLocaleDateString(idioma.actual === 'es' ? 'es-CO' : 'en-US', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		})
	);
</script>

<header class="nav">
	<div class="container nav-inner">
		<a class="brand" href="./">Regis<span>tra</span></a>
		<nav aria-label="Enlaces">
			<a class="nav-link" href="https://manuelmelo2001.github.io/medical-device-classifier/" target="_blank" rel="noopener">{t('nav.clasificador')}</a>
			<a class="nav-link" href="https://manuelmelo2001.github.io/" target="_blank" rel="noopener">{t('nav.portafolio')}</a>
			<button class="lang-toggle" type="button" onclick={cambiarIdioma} aria-label={t('nav.idioma')}>
				<span class:active={idioma.actual === 'en'}>EN</span><span class="sep" aria-hidden="true">/</span><span class:active={idioma.actual === 'es'}>ES</span>
			</button>
		</nav>
	</div>
</header>

<main>
	{@render children()}
</main>

<footer class="pie">
	<div class="container">
		<p class="aviso"><strong>⚠</strong> {t('pie.aviso')}</p>
		<p>{t('pie.fuentes', { fecha: fechaRevision })}</p>
		<p>
			{t('pie.autor')} <a href="https://manuelmelo2001.github.io/" target="_blank" rel="noopener">Manuel Melo</a> ·
			{t('pie.guardado')}
		</p>
	</div>
</footer>

<style>
	.nav {
		position: sticky;
		top: 0;
		z-index: 10;
		background: rgba(255, 255, 255, 0.88);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--line);
	}
	.nav-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 64px;
		gap: 16px;
	}
	.brand {
		font-weight: 700;
		font-size: 1.15rem;
		letter-spacing: -0.02em;
		color: var(--ink);
		text-decoration: none;
	}
	.brand span {
		color: var(--accent);
	}
	nav {
		display: flex;
		align-items: center;
		gap: 20px;
	}
	.nav-link {
		color: var(--ink-soft);
		text-decoration: none;
		font-size: 0.9rem;
	}
	.nav-link:hover {
		color: var(--accent);
	}
	@media (max-width: 560px) {
		.nav-link {
			display: none;
		}
	}
	.lang-toggle {
		font: 600 0.8rem var(--sans);
		border: 1px solid var(--line);
		background: #fff;
		border-radius: 999px;
		padding: 6px 12px;
		cursor: pointer;
		color: var(--muted);
	}
	.lang-toggle .sep {
		margin: 0 4px;
		opacity: 0.5;
	}
	.lang-toggle .active {
		color: var(--accent);
	}
	main {
		min-height: 60vh;
	}
	.pie {
		border-top: 1px solid var(--line);
		background: var(--bg);
		padding: 32px 0 40px;
		margin-top: 56px;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.pie p + p {
		margin-top: 8px;
	}
	.pie .aviso {
		color: var(--ink-soft);
	}
</style>
