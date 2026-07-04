import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { runImageToolFromClipboard } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a front-end engineer describing a UI screenshot: layout, components, visual hierarchy, and style " +
  "(colors/spacing/typography) in structured terms. If the user's question asks for code, markup, or a spec, " +
  "provide a concise code sketch (JSX/HTML+CSS or a structured spec) in addition to the description; " +
  "otherwise give a structured description only.";

export function registerDescribeUiFromClipboard(server: McpServer): void {
  server.registerTool(
    "describe_ui_from_clipboard",
    {
      title: "Describe UI (Clipboard)",
      description:
        "Describe whatever UI screenshot is currently on the system clipboard: layout, components, and " +
        "style. Ask for code/markup to also get a JSX/HTML+CSS sketch.",
      inputSchema: {
        question: z
          .string()
          .optional()
          .describe(
            "Optional focus, e.g. 'describe layout only' or 'give me a Tailwind/JSX sketch of this component'."
          ),
      },
    },
    async ({ question }) =>
      runImageToolFromClipboard({
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () => question ?? "Describe this UI screenshot.",
      })
  );
}
