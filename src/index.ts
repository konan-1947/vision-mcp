#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAllTools } from "./tools/index.js";

const server = new McpServer({ name: "vision-mcp", version: "0.1.0" });
registerAllTools(server);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("vision-mcp server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error starting vision-mcp:", err instanceof Error ? err.message : err);
  process.exit(1);
});
