# vision-mcp

An MCP (Model Context Protocol) stdio server that gives text-only AI coding CLIs — Claude Code, Cline, OpenCode, Cursor, or anything else that speaks MCP — the ability to "see" images. It proxies image files to [Groq](https://groq.com)'s free vision model (Llama 4 Scout) and returns a text description, so the calling assistant can reason about screenshots, diagrams, error dialogs, and UI mockups even when its own model has no multimodal capability.

## Security & privacy warning

**Images you pass to these tools are sent to Groq's API (a third-party service) for processing.** Do not use this tool on images containing secrets, credentials, API keys, or other sensitive personal data unless you accept that risk. This server does not add its own sandboxing beyond validating that the target file is a genuine image (see [Limits](#limits) below) — it runs with the same filesystem permissions as the process that launches it (your AI CLI), which already has full filesystem access on your machine. The server never logs image bytes, base64 payloads, or your API key.

## Prerequisites

- Node.js 20 or later
- A free Groq API key from [console.groq.com/keys](https://console.groq.com/keys)

## Install & build

```bash
npm install
npm run build
```

## Configure your MCP client

Add an entry to your MCP client's server config (exact file location varies by client — see your CLI's docs):

```json
{
  "mcpServers": {
    "vision-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/vision-mcp/dist/index.js"],
      "env": {
        "GROQ_API_KEY": "gsk_your_key_here"
      }
    }
  }
}
```

Restart your AI CLI after adding this config.

## Tools

| Tool | Purpose | Params |
|---|---|---|
| `analyze_image` | General description of an image, or answer a specific question about it | `image_path`, `question?` |
| `extract_text_from_screenshot` | OCR — verbatim text extraction from code/terminal/document screenshots | `image_path`, `context?` |
| `diagnose_error_screenshot` | Analyze a screenshot of an error/stack trace/crash dialog → likely cause & fix | `image_path`, `context?` |
| `understand_technical_diagram` | Read architecture diagrams, flowcharts, UML, or ER diagrams | `image_path`, `question?` |
| `analyze_data_visualization` | Read charts/dashboards, extract key values and insights | `image_path`, `question?` |
| `describe_ui` | Describe a UI screenshot's layout/components/style; ask for code to get a JSX/HTML+CSS sketch | `image_path`, `question?` |

Example: ask your AI CLI "use diagnose_error_screenshot on ./error.png, I was running `npm test`" and it will call the tool with `image_path: "./error.png"` and `context: "running npm test"`.

`image_path` may be absolute or relative — relative paths are resolved against the server process's working directory (normally your project root, as launched by your MCP client).

## Limits

- Allowed formats: `.png .jpg .jpeg .gif .webp .bmp`, verified by file content (magic bytes), not just the extension.
- Max local file size: 20MB.
- Effective size for the vision model: Groq's API only allows ~4MB for inline base64 images (its 20MB limit applies only to hosted image URLs, which this server does not use). In practice, keep images under ~3MB raw so they encode under that 4MB base64 cap — larger images are rejected before any API call is made, with a clear message.

## Troubleshooting

- **"GROQ_API_KEY environment variable is not set"** — add `GROQ_API_KEY` to the `env` block in your MCP client config and restart the client.
- **"IMAGE_TOO_LARGE_FOR_MODEL"** — resize or compress the image below ~3MB and try again.
- **"MAGIC_BYTE_MISMATCH"** — the file's actual content doesn't match a supported image format (e.g. a non-image file with an image-like extension); this is a deliberate safety check, not a bug.
- **"UNSUPPORTED_EXTENSION"** — convert the file to one of the allowed formats.

## Roadmap

Clipboard input (macOS/Linux/Windows) is intentionally out of scope for this version — the server currently only accepts image file paths. The `tools/` and `services/` layout is structured so clipboard support can be added later (a `services/clipboard.ts` producing image bytes, plus new `*_from_clipboard` tool variants) without needing to refactor the existing path-based tools.
