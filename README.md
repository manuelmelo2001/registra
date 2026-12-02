# Registra

**Organize your INVIMA sanitary registration dossier, right in your browser.** · [Español abajo](#español)

1. Pick the procedure: new registration, renewal or change; medical devices and biomedical equipment (Decree 4725/2005); risk class.
2. See only the requirements that apply. Each one shows a short explanation, common mistakes and the legal article it comes from.
3. Drag each file onto its requirement. The tool checks format and size and shows a progress bar.
4. Download a ZIP with numbered folders and a PDF index, ready to submit on INVIMA's platform.

Your documents are never uploaded: there is no server, and progress is stored in your browser (IndexedDB).

> Guidance tool. It doesn't replace professional review or the regulations in force, and it is not affiliated with INVIMA.

## Español

Organizador de expedientes para trámites ante el INVIMA que funciona 100 % en el navegador. Eliges el trámite, ves solo los requisitos que aplican (con explicación, errores típicos y artículo), arrastras cada archivo a su lugar y descargas un ZIP ordenado con índice en PDF. Tus documentos no se suben a ningún lado.

Los requisitos viven en [`src/lib/catalogo/requisitos.json`](src/lib/catalogo/requisitos.json) y se verificaron contra el normograma del INVIMA.

## Development

```
npm install
npm run dev
npm test
```

Project by [Manuel Melo](https://manuelmelo2001.github.io/).
