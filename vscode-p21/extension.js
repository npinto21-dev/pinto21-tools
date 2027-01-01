const vscode = require("vscode");
const fs = require("fs");
const path = require("path");
const { LanguageClient } = require("vscode-languageclient/node");

let client;

function onPath(name) {
    return (process.env.PATH || "").split(path.delimiter).some((d) => d && fs.existsSync(path.join(d, name)));
}

function compiler() {
    const set = vscode.workspace.getConfiguration("p21").get("compilerPath");
    const exe = process.platform === "win32" ? "p21c.exe" : "p21c";
    if (set && set !== "p21c") return set;
    if (onPath(exe)) return "p21c";
    const cands = [];
    if (process.env.P21_HOME) cands.push(path.join(process.env.P21_HOME, "bin", exe));
    for (const f of vscode.workspace.workspaceFolders || []) {
        cands.push(path.join(f.uri.fsPath, "build", "bin", exe));
        cands.push(path.join(f.uri.fsPath, "pinto21", "build", "bin", exe));
    }
    return cands.find((c) => fs.existsSync(c)) || "p21c";
}

async function start(context) {
    client = new LanguageClient(
        "p21",
        "Pinto21",
        { command: compiler(), args: ["lsp"] },
        { documentSelector: [{ scheme: "file", language: "p21" }] }
    );
    try {
        await client.start();
    } catch (e) {
        vscode.window.showErrorMessage(
            `Pinto21: could not start '${compiler()} lsp' (${e.message}). Set p21.compilerPath.`
        );
    }
}

async function activate(context) {
    context.subscriptions.push(
        vscode.commands.registerCommand("p21.runFile", async () => {
            const ed = vscode.window.activeTextEditor;
            if (!ed || ed.document.languageId !== "p21") return;
            await ed.document.save();
            let term = vscode.window.terminals.find((t) => t.name === "Pinto21");
            if (!term) term = vscode.window.createTerminal("Pinto21");
            term.show(true);
            const q = (s) => `'${s.replace(/'/g, "'\\''")}'`;
            const dir = path.dirname(ed.document.fileName);
            term.sendText(`cd ${q(dir)} && ${q(compiler())} run ${q(path.basename(ed.document.fileName))}`);
        }),
        vscode.commands.registerCommand("p21.restartServer", async () => {
            if (client) await client.stop();
            await start(context);
        }),
        vscode.workspace.onDidChangeConfiguration(async (e) => {
            if (e.affectsConfiguration("p21.compilerPath")) {
                if (client) await client.stop();
                await start(context);
            }
        })
    );
    await start(context);
}

async function deactivate() {
    if (client) await client.stop();
}

module.exports = { activate, deactivate };
