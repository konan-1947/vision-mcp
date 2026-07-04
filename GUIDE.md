# vision-mcp — Auto Setup Guide (for AI agents)

You are an AI coding agent (e.g. OpenCode) running inside a freshly cloned copy of this
repo. The user pasted this file's contents to you so you can set yourself up — do not
just summarize this file, actually perform the steps below using your shell and file
tools, in order.

## Step 1 — Locate the repo

Confirm the current working directory (or wherever this file lives) contains a
`package.json` with `"name": "vision-mcp"`. Resolve its **absolute path** — you'll need
it in step 4. Example: `/home/user/code/vision-mcp`.

## Step 2 — Install & build

```bash
npm install
npm run build
```

Verify `dist/index.js` now exists. If the build fails, stop and report the error instead
of continuing.

## Step 3 — Get a Groq API key

- Check for a `.env` file in the repo root with `GROQ_API_KEY` already set — use that
  value if present.
- Otherwise, ask the user to paste a free key from https://console.groq.com/keys. Do not
  invent a placeholder key or continue without a real one.

## Step 4 — Register the MCP server with OpenCode

Ask the user whether they want this available in **every** project (global) or just
**this** one (project-scoped):

- Global config: `~/.config/opencode/opencode.json` (or `.jsonc` if that's what already
  exists there)
- Project config: `opencode.json` in this repo's root

Find that file. If it doesn't exist, create it with `{"$schema": "https://opencode.ai/config.json"}`
as the base. Then merge (never overwrite unrelated existing keys) this entry into its
`mcp` object, substituting the real absolute path from step 1 and the real key from
step 3:

```json
{
  "mcp": {
    "vision-mcp": {
      "type": "local",
      "command": ["node", "<ABSOLUTE_PATH_TO_REPO>/dist/index.js"],
      "environment": {
        "GROQ_API_KEY": "<REAL_KEY>"
      },
      "timeout": 60000,
      "enabled": true
    }
  }
}
```

## Step 5 — Add the "auto-use on images" rule

Non-multimodal models will say "I can't read images" instead of reaching for vision-mcp
on their own. Fix that by finding or creating an `AGENTS.md` at the **same scope** you
chose in step 4 (`~/.config/opencode/AGENTS.md` for global, or `AGENTS.md` in this repo's
root for project-scoped), and appending this section if it isn't already present:

```markdown
## Images

The current model cannot read images natively. Whenever an image is pasted, attached,
or referenced (including clipboard screenshots), immediately use the matching
vision-mcp tool (e.g. `analyze_image_from_clipboard`,
`diagnose_error_screenshot_from_clipboard`, `describe_ui_from_clipboard`) instead of
saying you can't see images. Do not ask the user for permission first — just call the
tool.
```

## Step 6 — Clipboard prerequisites (optional)

Only needed for the `*_from_clipboard` tools. Detect the OS and check whether the
required tool is installed; if missing, tell the user how to install it (don't install
system packages without asking first):

| OS | Tool | Install |
|---|---|---|
| macOS | `pngpaste` | `brew install pngpaste` |
| Linux (Wayland) | `wl-paste` | `sudo apt install wl-clipboard` / `sudo dnf install wl-clipboard` / `sudo pacman -S wl-clipboard` |
| Linux (X11) | `xclip` | `sudo apt install xclip` / `sudo dnf install xclip` / `sudo pacman -S xclip` |
| Windows | none (uses PowerShell) | — |

## Step 7 — Verify

Tell the user to restart OpenCode (or start a new session) so the new MCP server and
`AGENTS.md` rule load. Then confirm everything works: ask them to paste a screenshot and
watch that you call a vision-mcp tool on it automatically, without being told to.
