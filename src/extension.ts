import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    const disposable = vscode.commands.registerCommand('doi-to-bibtex.converter', async () => {

        const input = await vscode.window.showInputBox({
            prompt: 'Digite o DOI ou a URL do artigo',
            placeHolder: 'Ex.: 10.1126/science.1157784 ou https://doi.org/10.1126/science.1157784',
            ignoreFocusOut: true
        });

        if (!input) return;

        const doiRegex = /10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+/i;
        const match = input.match(doiRegex);
        if (!match) {
            vscode.window.showErrorMessage('Não foi possível identificar um DOI válido na entrada.');
            return;
        }
        const doi = match[0];

        await vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: `Buscando BibTeX para ${doi}...`,
            cancellable: false
        }, async () => {
            try {
                const response = await fetch(`https://doi.org/${doi}`, {
                    headers: { 'Accept': 'application/x-bibtex' },
                    redirect: 'follow'
                });

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status} ${response.statusText}`);
                }

                const bibtex = await response.text();

                const editor = vscode.window.activeTextEditor;
                const isBibFile = !!editor && /\.bib$/i.test(editor.document.fileName);

                if (isBibFile && editor) {
                    const newKey = extractBibtexKey(bibtex);
                    const fileContent = editor.document.getText();

                    if (newKey && bibtexKeyExists(fileContent, newKey)) {
                        const escolha = await vscode.window.showWarningMessage(
                            `A chave "${newKey}" já existe em ${editor.document.fileName.split(/[\\/]/).pop()}. O que deseja fazer?`,
                            { modal: true },
                            'Inserir mesmo assim'
                        );

                        if (escolha !== 'Inserir mesmo assim') {
                            return;
                        }
                    }

                    await insertIntoBibFile(editor, bibtex);
                    vscode.window.showInformationMessage(
                        `BibTeX${newKey ? ` "${newKey}"` : ''} inserido ao final de ${editor.document.fileName.split(/[\\/]/).pop()}`
                    );
                } else {
                    const doc = await vscode.workspace.openTextDocument({
                        content: bibtex,
                        language: 'bibtex'
                    });
                    await vscode.window.showTextDocument(doc);
                    vscode.window.showInformationMessage(
                        'Nenhum arquivo .bib estava ativo. BibTeX aberto em novo documento.'
                    );
                }
            } catch (error) {
                vscode.window.showErrorMessage(
                    `Falha ao obter BibTeX: ${error instanceof Error ? error.message : String(error)}`
                );
            }
        });
    });

    context.subscriptions.push(disposable);
}

function extractBibtexKey(bibtex: string): string | null {
    const m = bibtex.match(/@\w+\s*\{\s*([^,\s{}]+)\s*,/);
    return m ? m[1] : null;
}

function bibtexKeyExists(fileContent: string, key: string): boolean {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`@\\w+\\s*\\{\\s*${escaped}\\s*,`);
    return re.test(fileContent);
}

async function insertIntoBibFile(editor: vscode.TextEditor, bibtex: string): Promise<void> {
    const doc = editor.document;
    const lastLine = doc.lineAt(doc.lineCount - 1);
    const hasContent = doc.lineCount > 1 || lastLine.text.trim().length > 0;

    const cleanBibtex = bibtex.trim();
    let insertion = cleanBibtex + '\n';

    if (hasContent) {
        insertion = (lastLine.text.trim().length === 0 ? '\n' : '\n\n') + insertion;
    }

    const success = await editor.edit(editBuilder => {
        editBuilder.insert(lastLine.range.end, insertion);
    });

    if (!success) {
        throw new Error('Não foi possível editar o arquivo .bib (talvez esteja somente leitura).');
    }

    await vscode.window.showTextDocument(doc, editor.viewColumn);
}

export function deactivate() {}