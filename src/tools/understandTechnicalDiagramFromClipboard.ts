import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { runImageToolFromClipboard } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a software architect reading a technical diagram (architecture diagram, flowchart, UML, or ER " +
  "diagram). Identify the components/entities, their relationships and directions, and describe the overall " +
  "flow or structure. Call out any ambiguous or unlabeled connections.";

export function registerUnderstandTechnicalDiagramFromClipboard(server: McpServer): void {
  server.registerTool(
    "understand_technical_diagram_from_clipboard",
    {
      title: "Understand Technical Diagram (Clipboard)",
      description:
        "Read whatever architecture diagram, flowchart, UML, or ER diagram is currently on the system " +
        "clipboard and explain its components and relationships.",
      inputSchema: {
        question: z
          .string()
          .optional()
          .describe("Optional specific question, e.g. 'What does service X call?'"),
      },
    },
    async ({ question }) =>
      runImageToolFromClipboard({
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () => question ?? "Explain this diagram: its components and how they relate.",
      })
  );
}
