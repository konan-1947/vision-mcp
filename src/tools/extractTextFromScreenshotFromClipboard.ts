import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { runImageToolFromClipboard } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are an OCR specialist. Transcribe all visible text verbatim, preserving code indentation/structure " +
  "and terminal formatting exactly. Do not summarize or paraphrase. Use fenced code blocks for code or " +
  "terminal content.";

export function registerExtractTextFromScreenshotFromClipboard(server: McpServer): void {
  server.registerTool(
    "extract_text_from_screenshot_from_clipboard",
    {
      title: "Extract Text From Screenshot (Clipboard)",
      description:
        "OCR whatever screenshot (code, terminal output, or a document) is currently on the system clipboard " +
        "and return the text verbatim.",
      inputSchema: {
        context: z
          .string()
          .optional()
          .describe(
            "Optional hint about what kind of text this is, e.g. 'terminal output' or 'code editor'."
          ),
      },
    },
    async ({ context }) =>
      runImageToolFromClipboard({
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () =>
          context
            ? `Extract all text from this ${context} screenshot verbatim.`
            : "Extract all text from this screenshot verbatim.",
      })
  );
}
