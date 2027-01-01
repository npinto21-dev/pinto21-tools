# Pinto21 for VS Code

Support for `.p21` files:

- syntax highlighting;
- the language server of the compiler (`p21c lsp`): errors as you type, types, signatures and values of constants when you
  point at a name, go to definition, references, rename, symbols of the file and completion;
- **Pinto21: Run File**, the ▶ button at the top of the editor, runs the open file in a terminal, in the folder of the file;
- **Pinto21: Restart Language Server**, for after installing a new compiler.

## Install

It needs [Pinto21](https://github.com/npinto21-dev/pinto21-lang) and [Node.js](https://nodejs.org). In this folder:

```sh
npm install
npx @vscode/vsce package --allow-missing-repository
code --install-extension p21-0.5.1.vsix
```

`p21c` is looked for in `p21.compilerPath`, in the `PATH`, in `$P21_HOME/bin` and in `build/bin` of the open folders.

## Settings

| Setting | Starts as | |
|---|---|---|
| `p21.compilerPath` | `p21c` | path of the compiler |

The names declared at the top of a package have a style of their own, also inside `"%name"`: constants are in italic, and
variables in bold italic. Local names stay as they are. To change it, in `settings.json`:

```json
"editor.semanticTokenColorCustomizations": {
  "rules": {
    "variable.package:p21": { "foreground": "#E5C07B", "italic": true, "bold": true },
    "variable.package.readonly:p21": { "foreground": "#56B6C2", "italic": true }
  }
}
```

## License

MIT
