# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

One-page static portfolio (pt-BR) for Rodrigo Macedo's Udemy courses. Plain HTML, CSS and JavaScript with no dependencies, linter or tests. It must keep working when `index.html` is opened directly via `file://`, so do not use `fetch` or ES modules.

## Commands

- `node gerar.js`: rewrites the generated parts of `index.html` from `cursos_udemy.json` and `perfil_udemy.json`. Run it after changing either JSON or the script.
- `bash baixar_capas.sh`: downloads the covers in the JSON that are missing from `capas/` (needs bash, curl and node).

To add, change or remove a course, follow the `atualizar-cursos` skill (`.claude/skills/atualizar-cursos/SKILL.md`).

## Architecture

- `gerar.js` replaces only what is between `<!-- gerado:nome -->` and `<!-- /gerado:nome -->` in `index.html` (summary, filters, count, course cards, profile, contact links, collection date). Never edit those parts by hand; everything else in the file is hand-written.
- Course themes (`TEMAS` in `gerar.js`) are our own grouping by Udemy id, because Udemy's `categoria` is too vague. The script validates the JSON first (theme, cover, language, required fields, `total_cursos`), lists every problem and leaves `index.html` untouched if there is any.
- `js/catalogo.js` does search, filters, sorting and pagination (15 per page, `POR_PAGINA`) by reading the `data-*` attributes that `gerar.js` writes on each card. A new filter or sort needs changes in both files. Without JavaScript, all courses show and `.so-js` controls are hidden.
- "Melhor avaliados" sorts by a weighted rating (`notaPonderada`), so courses with one or two reviews do not rank first.
- `foto.jpg` (Sobre section) and `capa.jpg` (portrait in the opening) are currently the same 200x200 image, so do not display them larger than that. There is no contact email; LinkedIn is the main contact.
- `imagem_local` in the JSON points to `capas/NN-slug.jpg`; all 56 covers (480x270) are there.
- `layouts/` holds the three mockups used to choose the design (option 1 was chosen). They are not part of the site.

## `cursos_udemy.json`

- `secoes`, `o_que_aprende`, `pre_requisitos` and `temas_da_grade` are `null` for 41 of the 56 courses, and `selo` for 35. Anything rendering them must handle that.
- `NN` in `imagem_local` is `ordem` padded to two digits, and the slug is the one in `url`. Reordering courses means keeping these in sync.
- Not all courses are in Portuguese (see `idioma`).
- Prices, ratings and student counts are a snapshot from `coletado_em`.

## Conventions

- Page text, CSS class names, custom properties, comments and JSON keys are in Portuguese (`.curso`, `.botao-contorno`, `--destaque`).
- Colors and font are the variables in `:root` at the top of `css/style.css`; change the visual identity there.
