# pi-fzf-at

Use `fzf` when you type `@` in pi's chat editor.

Instead of pi's default fuzzy attachment picker, this extension opens `fzf`, then inserts the chosen file as an attachment reference (`@path/to/file`) directly into the editor.

## Features

- `@` launches `fzf`
- no `find`/`rg` pre-command required (plain `fzf`)
- file preview with `bat` if installed (falls back to `sed`)
- handles spaces in paths by inserting quoted attachments

## Requirements

- [pi coding agent](https://www.npmjs.com/package/@mariozechner/pi-coding-agent)
- `fzf` in your `PATH`
- optional: `bat` for better preview

## Install (local clone)

```bash
git clone https://github.com/Alexrp02/pi-fzf-at.git
mkdir -p ~/.pi/agent/extensions
cp pi-fzf-at/extensions/fzf-at.ts ~/.pi/agent/extensions/fzf-at.ts
```

Then run `/reload` inside pi.

## Install as pi package (after publishing)

```bash
pi install git:github.com/Alexrp02/pi-fzf-at
```

Then run `/reload`.

## How it works

The extension replaces the default editor with a `CustomEditor` subclass. On `@`, it temporarily leaves TUI mode, runs `fzf`, then restores TUI and inserts the selected file into the prompt.

## File layout

- `extensions/fzf-at.ts` – the extension

## License

MIT
