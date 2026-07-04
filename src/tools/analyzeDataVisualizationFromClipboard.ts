import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { runImageToolFromClipboard } from "../services/imagePipeline.js";

const SYSTEM_PROMPT =
  "You are a data analyst reading a chart or dashboard. Identify the chart type, axes/legend, key values and " +
  "trends, and any notable outliers or insights. Do not invent precise numbers you cannot actually read.";

export function registerAnalyzeDataVisualizationFromClipboard(server: McpServer): void {
  server.registerTool(
    "analyze_data_visualization_from_clipboard",
    {
      title: "Analyze Data Visualization (Clipboard)",
      description:
        "Read whatever chart, graph, or dashboard screenshot is currently on the system clipboard and " +
        "extract key values, trends, and insights.",
      inputSchema: {
        question: z
          .string()
          .optional()
          .describe("Optional specific question about the chart/dashboard data."),
      },
    },
    async ({ question }) =>
      runImageToolFromClipboard({
        systemPrompt: SYSTEM_PROMPT,
        buildUserText: () => question ?? "Analyze this chart/dashboard and summarize the key insights.",
      })
  );
}
