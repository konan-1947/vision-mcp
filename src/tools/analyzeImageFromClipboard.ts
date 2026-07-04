import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { runImageToolFromClipboard } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a general-purpose visual assistant for a software developer. " +
  "Describe the image clearly and concisely, or answer the user's specific question if one is provided.";

export function registerAnalyzeImageFromClipboard(server: McpServer): void {
  server.registerTool(
    "analyze_image_from_clipboard",
    {
      title: "Analyze Image (Clipboard)",
      description:
        "Describe or answer a question about whatever image is currently on the system clipboard " +
        "(e.g. a screenshot just copied). No file path needed.",
      inputSchema: {
        question: z
          .string()
          .optional()
          .describe(
            "Optional specific question about the image; if omitted, gives a general description."
          ),
      },
    },
    async ({ question }) =>
      runImageToolFromClipboard({
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () => question ?? "Describe this image.",
      })
  );
}
