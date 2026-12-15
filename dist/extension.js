"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode = __toESM(require("vscode"));
function activate(context) {
  const disposable = vscode.commands.registerCommand("doi-to-bibtex.converter", async () => {
    const input = await vscode.window.showInputBox({
      prompt: "Enter the DOI or article URL",
      placeHolder: "e.g., 10.1126/science.1157784 or https://doi.org/10.1126/science.1157784",
      ignoreFocusOut: true
    });
    if (!input) return;
    const doiRegex = /10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+/i;
    const match = input.match(doiRegex);
    if (!match) {
      vscode.window.showErrorMessage("Could not identify a valid DOI in the input.");
      return;
    }
    const doi = match[0];
    await vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: `Fetching BibTeX for ${doi}...`,
      cancellable: false
    }, async () => {
      try {
        const response = await fetch(`https://doi.org/${doi}`, {
          headers: { "Accept": "application/x-bibtex" },
          redirect: "follow"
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
            const choice = await vscode.window.showWarningMessage(
              `The key "${newKey}" already exists in ${editor.document.fileName.split(/[\\/]/).pop()}. What would you like to do?`,
              { modal: true },
              "Insert anyway"
            );
            if (choice !== "Insert anyway") {
              return;
            }
          }
          await insertIntoBibFile(editor, bibtex);
          vscode.window.showInformationMessage(
            `BibTeX${newKey ? ` "${newKey}"` : ""} inserted at the end of ${editor.document.fileName.split(/[\\/]/).pop()}`
          );
        } else {
          const doc = await vscode.workspace.openTextDocument({
            content: bibtex,
            language: "bibtex"
          });
          await vscode.window.showTextDocument(doc);
          vscode.window.showInformationMessage(
            "No .bib file is active. BibTeX opened in a new document."
          );
        }
      } catch (error) {
        vscode.window.showErrorMessage(
          `Failed to fetch BibTeX: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    });
  });
  context.subscriptions.push(disposable);
}
function extractBibtexKey(bibtex) {
  const m = bibtex.match(/@\w+\s*\{\s*([^,\s{}]+)\s*,/);
  return m ? m[1] : null;
}
function bibtexKeyExists(fileContent, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`@\\w+\\s*\\{\\s*${escaped}\\s*,`);
  return re.test(fileContent);
}
async function insertIntoBibFile(editor, bibtex) {
  const doc = editor.document;
  const lastLine = doc.lineAt(doc.lineCount - 1);
  const hasContent = doc.lineCount > 1 || lastLine.text.trim().length > 0;
  const cleanBibtex = bibtex.trim();
  let insertion = cleanBibtex + "\n";
  if (hasContent) {
    insertion = (lastLine.text.trim().length === 0 ? "\n" : "\n\n") + insertion;
  }
  const success = await editor.edit((editBuilder) => {
    editBuilder.insert(lastLine.range.end, insertion);
  });
  if (!success) {
    throw new Error("Could not edit the .bib file (it may be read-only).");
  }
  await vscode.window.showTextDocument(doc, editor.viewColumn);
}
function deactivate() {
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
//# sourceMappingURL=extension.js.map
