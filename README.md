# doi-to-bibtex

Extensão para VS Code que converte um DOI (ou URL do doi.org) em BibTeX diretamente no editor.

## Funcionalidades

- Busca o BibTeX diretamente no `doi.org` via Negociação de Conteúdo.
- Aceita DOI puro (ex.: `10.1126/science.1157784`) ou URL completa.
- Se houver um arquivo `.bib` ativo, insere a entrada no final do arquivo.
- Caso contrário, abre o BibTeX em um novo documento.
- Detecta chaves duplicadas antes de inserir no `.bib`.

## Uso

1. Abra a Paleta de Comandos (`Ctrl+Shift+P`).
2. Execute `DOI2Bib: DOI para BibTeX`.
3. Informe o DOI ou a URL do artigo.