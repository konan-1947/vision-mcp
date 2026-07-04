import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { imagePathField } from "../schemas/common.js";
import { runImageTool } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are an OCR specialist. Transcribe all visible text verbatim, preserving code indentation/structure " +
  "and terminal formatting exactly. Do not summarize or paraphrase. Use fenced code blocks for code or " +
  "terminal content.";

export function registerExtractTextFromScreenshot(server: McpServer): void {
  server.registerTool(
    "extract_text_from_screenshot",
    {
      title: "Extract Text From Screenshot",
      description:
        "OCR a screenshot (code, terminal output, or a document) and return the text verbatim.",
      inputSchema: {
        image_path: imagePathField,
        context: z
          .string()
          .optional()
          .describe(
            "Optional hint about what kind of text this is, e.g. 'terminal output' or 'code editor'."
          ),
      },
    },
    async ({ image_path, context }) =>
      runImageTool({
        imagePath: image_path,
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () =>
          context
            ? `Extract all text from this ${context} screenshot verbatim.`
            : "Extract all text from this screenshot verbatim.",
      })
  );
}
