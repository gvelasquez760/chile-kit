#!/usr/bin/env node
// stdio entry point: `npx -y @gvelasquez760/chile-kit-mcp`.
// stdout carries the MCP protocol, so nothing else may be written to it.

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";

await createServer().connect(new StdioServerTransport());
