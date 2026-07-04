import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { imagePathField } from "../schemas/common.js";
import { runImageTool } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a software architect reading a technical diagram (architecture diagram, flowchart, UML, or ER " +
  "diagram). Identify the components/entities, their relationships and directions, and describe the overall " +
  "flow or structure. Call out any ambiguous or unlabeled connections.";

export function registerUnderstandTechnicalDiagram(server: McpServer): void {
  server.registerTool(
    "understand_technical_diagram",
    {
      title: "Understand Technical Diagram",
      description:
        "Read an architecture diagram, flowchart, UML, or ER diagram and explain its components and relationships.",
      inputSchema: {
        image_path: imagePathField,
        question: z
          .string()
          .optional()
          .describe("Optional specific question, e.g. 'What does service X call?'"),
      },
    },
    async ({ image_path, question }) =>
      runImageTool({
        imagePath: image_path,
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () => question ?? "Explain this diagram: its components and how they relate.",
      })
  );
}
