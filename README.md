# doi-to-bibtex

A VS Code extension that converts a DOI (or a doi.org URL) to BibTeX directly in the editor.

## Features

- Retrieves BibTeX directly from `doi.org` using content negotiation.
- Accepts a DOI (e.g., `10.1126/science.1157784`) or a full URL.
- Inserts the entry at the end of the active `.bib` file, if one is open.
- Otherwise, opens the BibTeX entry in a new document.
- Checks for duplicate keys before inserting into a `.bib` file.

## Usage

1. Open the Command Palette (`Ctrl+Shift+P`).
2. Run `DOI2Bib: DOI to BibTeX`.
3. Enter the DOI or the article URL.