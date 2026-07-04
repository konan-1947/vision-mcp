import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { imagePathField } from "../schemas/common.js";
import { runImageTool } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a general-purpose visual assistant for a software developer. " +
  "Describe the image clearly and concisely, or answer the user's specific question if one is provided.";

export function registerAnalyzeImage(server: McpServer): void {
  server.registerTool(
    "analyze_image",
    {
      title: "Analyze Image",
      description:
        "Describe an image or answer a specific question about it. General-purpose vision tool " +
        "for when no more specific tool applies.",
      inputSchema: {
        image_path: imagePathField,
        question: z
          .string()
          .optional()
          .describe(
            "Optional specific question about the image; if omitted, gives a general description."
          ),
      },
    },
    async ({ image_path, question }) =>
      runImageTool({
        imagePath: image_path,
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () => question ?? "Describe this image.",
      })
  );
}
