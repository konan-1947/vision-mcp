import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { runImageToolFromClipboard } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a debugging assistant. Identify the exact error message or stack trace shown, the likely root " +
  "cause, and a concrete suggested fix or next diagnostic step. Be specific about any file/line references " +
  "visible in the image.";

export function registerDiagnoseErrorScreenshotFromClipboard(server: McpServer): void {
  server.registerTool(
    "diagnose_error_screenshot_from_clipboard",
    {
      title: "Diagnose Error Screenshot (Clipboard)",
      description:
        "Analyze whatever screenshot of an error message, stack trace, or crash dialog is currently on the " +
        "system clipboard and suggest the cause and a fix.",
      inputSchema: {
        context: z
          .string()
          .optional()
          .describe(
            "Optional context: what you were doing when the error occurred, language/framework, etc."
          ),
      },
    },
    async ({ context }) =>
      runImageToolFromClipboard({
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () =>
          context
            ? `What is the error shown and how do I fix it? Context: ${context}`
            : "What is the error shown and how do I fix it?",
      })
  );
}
