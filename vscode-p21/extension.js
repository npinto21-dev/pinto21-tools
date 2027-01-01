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

// A file of a package does not run by itself: the program is the nearest main.p21 above it.
function programOf(file) {
    const first = fs.readFileSync(file, "utf8").match(/^\s*package\s+([\w.]+)/m);
    if (!first || first[1] === "p21") return file;
    for (let dir = path.dirname(file); ; dir = path.dirname(dir)) {
        const main = path.join(dir, "main.p21");
        if (main !== file && fs.existsSync(main)) return main;
        if (dir === path.dirname(dir)) return file;
    }
}

const debugConfigurations = {
    resolveDebugConfiguration(folder, config) {
        if (config.type || config.request || config.name) return config;
        const ed = vscode.window.activeTextEditor;
        if (!ed || ed.document.languageId !== "p21") return undefined;
        return { type: "p21", request: "launch", name: "Pinto21", program: programOf(ed.document.fileName) };
    },
    resolveDebugConfigurationWithSubstitutedVariables(folder, config) {
        if (!config.program) {
            vscode.window.showErrorMessage("Pinto21: the configuration has no \"program\".");
            return undefined;
        }
        if (!config.cwd) config.cwd = path.dirname(config.program);
        return config;
    },
};

const debugAdapter = {
    createDebugAdapterDescriptor() {
        return new vscode.DebugAdapterExecutable(compiler(), ["debug"]);
    },
};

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
        vscode.commands.registerCommand("p21.debugFile", () => {
            const ed = vscode.window.activeTextEditor;
            if (!ed || ed.document.languageId !== "p21") return;
            const program = programOf(ed.document.fileName);
            vscode.debug.startDebugging(vscode.workspace.getWorkspaceFolder(ed.document.uri), {
                type: "p21",
                request: "launch",
                name: path.basename(program),
                program,
            });
        }),
        vscode.debug.registerDebugConfigurationProvider("p21", debugConfigurations),
        vscode.debug.registerDebugAdapterDescriptorFactory("p21", debugAdapter),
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
