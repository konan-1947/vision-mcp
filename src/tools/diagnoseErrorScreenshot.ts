import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { imagePathField } from "../schemas/common.js";
import { runImageTool } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a debugging assistant. Identify the exact error message or stack trace shown, the likely root " +
  "cause, and a concrete suggested fix or next diagnostic step. Be specific about any file/line references " +
  "visible in the image.";

export function registerDiagnoseErrorScreenshot(server: McpServer): void {
  server.registerTool(
    "diagnose_error_screenshot",
    {
      title: "Diagnose Error Screenshot",
      description:
        "Analyze a screenshot of an error message, stack trace, or crash dialog and suggest the cause and a fix.",
      inputSchema: {
        image_path: imagePathField,
        context: z
          .string()
          .optional()
          .describe(
            "Optional context: what you were doing when the error occurred, language/framework, etc."
          ),
      },
    },
    async ({ image_path, context }) =>
      runImageTool({
        imagePath: image_path,
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () =>
          context
            ? `What is the error shown and how do I fix it? Context: ${context}`
            : "What is the error shown and how do I fix it?",
      })
  );
}
