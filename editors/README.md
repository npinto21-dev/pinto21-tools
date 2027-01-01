# Other editors

`p21c lsp` is a [Language Server Protocol](https://microsoft.github.io/language-server-protocol/) server that talks over the
standard input and output. Any editor with an LSP client can use it: errors as you type, types and signatures, go to
definition, references, rename, symbols of the file and completion. The files end in `.p21`.

For VS Code there is an [extension](../vscode-p21/README.md).

## Neovim (0.10+)

```lua
vim.filetype.add({ extension = { p21 = "p21", p21x = "p21" } })
vim.api.nvim_create_autocmd("FileType", {
  pattern = "p21",
  callback = function(ev)
    vim.lsp.start({ name = "p21", cmd = { "p21c", "lsp" }, root_dir = vim.fs.dirname(ev.file) })
  end,
})
```

## Helix (`~/.config/helix/languages.toml`)

```toml
[language-server.p21]
command = "p21c"
args = ["lsp"]

[[language]]
name = "p21"
scope = "source.p21"
file-types = ["p21", "p21x"]
comment-token = "//"
language-servers = ["p21"]
```

## Zed (`settings.json`)

```json
{ "lsp": { "p21": { "binary": { "path": "p21c", "arguments": ["lsp"] } } } }
```
