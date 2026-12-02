# Registra

Organizador de expedientes de registro sanitario INVIMA (dispositivos médicos y equipos biomédicos, Decreto 4725 de 2005; sin IVD) que corre 100 % en el navegador. No hay servidor: los archivos del usuario se guardan en IndexedDB y se exportan como ZIP con índice en PDF. Se publica en GitHub Pages. El dueño es ingeniero biomédico, no programador: explícale en español simple lo que deba hacer fuera del código.

- Stack: SvelteKit 2 + Svelte 5 con `adapter-static`, JSZip y pdf-lib. Interfaz bilingüe (inglés por defecto) en `src/lib/i18n.svelte.ts`.
- Los requisitos son datos: `src/lib/catalogo/requisitos.json`. Cada uno cita su artículo del Dec. 4725/2005 o el documento del INVIMA del que sale, y sus alternativas aceptadas en la práctica. Toda condición nueva lleva su prueba en `motor.test.ts`.
- `docs/REVISION-REQUISITOS.md` (solo local, en .gitignore): decisiones regulatorias pendientes de validar por el dueño. No publicar: menciona criterios de un empleador anterior.
- Modelos por requisito (plantillas en Word y guías de documentos oficiales): `src/lib/catalogo/modelos.json`. Las guías nunca imitan documentos oficiales.
- La versión anterior con servidor (Supabase, Drive, Gmail, trabajador) quedó en la rama local `registra-servidor`. Su historial tiene datos de contacto: nunca subir `main`, `registra-servidor` ni `organizador-estatico` a GitHub; el repositorio público usa la rama `publico`, con historial propio.
- Comandos (en PowerShell usar `npm.cmd` si la política de scripts bloquea `npm`):
  - `npm test`: pruebas;
  - `npm run check`: tipos;
  - `npm run dev`: servidor local;
  - `npm run build`: sitio estático en `build/` (con `BASE_PATH=/registra` para GitHub Pages).
- Diseño: mismo estilo que manuelmelo2001.github.io (azul marino #0f1b2d, verde azulado #0e7c86, Inter y Fraunces).
