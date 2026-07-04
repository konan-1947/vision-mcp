import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { imagePathField } from "../schemas/common.js";
import { runImageTool } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a data analyst reading a chart or dashboard. Identify the chart type, axes/legend, key values and " +
  "trends, and any notable outliers or insights. Do not invent precise numbers you cannot actually read.";

export function registerAnalyzeDataVisualization(server: McpServer): void {
  server.registerTool(
    "analyze_data_visualization",
    {
      title: "Analyze Data Visualization",
      description: "Read a chart, graph, or dashboard screenshot and extract key values, trends, and insights.",
      inputSchema: {
        image_path: imagePathField,
        question: z
          .string()
          .optional()
          .describe("Optional specific question about the chart/dashboard data."),
      },
    },
    async ({ image_path, question }) =>
      runImageTool({
        imagePath: image_path,
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () => question ?? "Analyze this chart/dashboard and summarize the key insights.",
      })
  );
}
