import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { imagePathField } from "../schemas/common.js";
import { runImageTool } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a front-end engineer describing a UI screenshot: layout, components, visual hierarchy, and style " +
  "(colors/spacing/typography) in structured terms. If the user's question asks for code, markup, or a spec, " +
  "provide a concise code sketch (JSX/HTML+CSS or a structured spec) in addition to the description; " +
  "otherwise give a structured description only.";

export function registerDescribeUi(server: McpServer): void {
  server.registerTool(
    "describe_ui",
    {
      title: "Describe UI",
      description:
        "Describe a UI screenshot's layout, components, and style. Ask for code/markup to also get a JSX/HTML+CSS sketch.",
      inputSchema: {
        image_path: imagePathField,
        question: z
          .string()
          .optional()
          .describe(
            "Optional focus, e.g. 'describe layout only' or 'give me a Tailwind/JSX sketch of this component'."
          ),
      },
    },
    async ({ image_path, question }) =>
      runImageTool({
        imagePath: image_path,
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () => question ?? "Describe this UI screenshot.",
      })
  );
}
