import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { CustomEditor } from "@mariozechner/pi-coding-agent";

function formatAtReference(path: string): string {
	if (/\s|"/.test(path)) {
		return `@"${path.replace(/"/g, '\\"')}" `;
	}
	return `@${path} `;
}

function runFzf(cwd: string): string | null {
	const tempDir = mkdtempSync(join(tmpdir(), "pi-fzf-"));
	const outFile = join(tempDir, "selection.txt");

	const command = [
		"fzf",
		"--height=40%",
		"--layout=reverse",
		"--border",
		"--preview",
		"'if command -v bat >/dev/null 2>&1; then bat --style=numbers --color=always --line-range=:200 -- {}; else sed -n \"1,200p\" -- {}; fi'",
		`> \"${outFile}\"`,
	].join(" ");

	try {
		const result = spawnSync("bash", ["-lc", command], {
			cwd,
			stdio: "inherit",
		});
		if (result.status !== 0) return null; // cancelled or error

		const picked = readFileSync(outFile, "utf8").trim();
		return picked.length > 0 ? picked : null;
	} finally {
		rmSync(tempDir, { recursive: true, force: true });
	}
}

class FzfAtEditor extends CustomEditor {
	private readonly cwd: string;

	constructor(tui: any, theme: any, keybindings: any, cwd: string) {
		super(tui, theme, keybindings);
		this.cwd = cwd;
	}

	override handleInput(data: string): void {
		if (data === "@") {
			this.tui.stop();
			try {
				const picked = runFzf(this.cwd);
				if (picked) this.insertTextAtCursor(formatAtReference(picked));
			} finally {
				this.tui.start();
				this.tui.requestRender(true);
			}
			return;
		}

		super.handleInput(data);
	}
}

export default function (pi: ExtensionAPI) {
	pi.on("session_start", (_event, ctx) => {
		ctx.ui.setEditorComponent((tui, theme, keybindings) =>
			new FzfAtEditor(tui, theme, keybindings, ctx.cwd)
		);
	});
}
