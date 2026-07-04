import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAnalyzeImage } from "./analyzeImage.js";
import { registerExtractTextFromScreenshot } from "./extractTextFromScreenshot.js";
import { registerDiagnoseErrorScreenshot } from "./diagnoseErrorScreenshot.js";
import { registerUnderstandTechnicalDiagram } from "./understandTechnicalDiagram.js";
import { registerAnalyzeDataVisualization } from "./analyzeDataVisualization.js";
import { registerDescribeUi } from "./describeUi.js";

export function registerAllTools(server: McpServer): void {
  registerAnalyzeImage(server);
  registerExtractTextFromScreenshot(server);
  registerDiagnoseErrorScreenshot(server);
  registerUnderstandTechnicalDiagram(server);
  registerAnalyzeDataVisualization(server);
  registerDescribeUi(server);
}
