import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAnalyzeImage } from "./analyzeImage.js";
import { registerExtractTextFromScreenshot } from "./extractTextFromScreenshot.js";
import { registerDiagnoseErrorScreenshot } from "./diagnoseErrorScreenshot.js";
import { registerUnderstandTechnicalDiagram } from "./understandTechnicalDiagram.js";
import { registerAnalyzeDataVisualization } from "./analyzeDataVisualization.js";
import { registerDescribeUi } from "./describeUi.js";
import { registerAnalyzeImageFromClipboard } from "./analyzeImageFromClipboard.js";
import { registerExtractTextFromScreenshotFromClipboard } from "./extractTextFromScreenshotFromClipboard.js";
import { registerDiagnoseErrorScreenshotFromClipboard } from "./diagnoseErrorScreenshotFromClipboard.js";
import { registerUnderstandTechnicalDiagramFromClipboard } from "./understandTechnicalDiagramFromClipboard.js";
import { registerAnalyzeDataVisualizationFromClipboard } from "./analyzeDataVisualizationFromClipboard.js";
import { registerDescribeUiFromClipboard } from "./describeUiFromClipboard.js";

export function registerAllTools(server: McpServer): void {
  registerAnalyzeImage(server);
  registerExtractTextFromScreenshot(server);
  registerDiagnoseErrorScreenshot(server);
  registerUnderstandTechnicalDiagram(server);
  registerAnalyzeDataVisualization(server);
  registerDescribeUi(server);

  registerAnalyzeImageFromClipboard(server);
  registerExtractTextFromScreenshotFromClipboard(server);
  registerDiagnoseErrorScreenshotFromClipboard(server);
  registerUnderstandTechnicalDiagramFromClipboard(server);
  registerAnalyzeDataVisualizationFromClipboard(server);
  registerDescribeUiFromClipboard(server);
}
