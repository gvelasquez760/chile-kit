#!/usr/bin/env node

// stdio entry point: `npx -y chile-kit-mcp`.
// stdout carries the MCP protocol, so nothing else may be written to it.
// Optional: CMF_API_KEY (free, from https://api.cmfchile.cl) adds the official
// CMF API as a fallback when mindicador.cl fails. The key is read, never stored.

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { cmfSource } from "chile-kit";
import { createServer } from "./server.js";

const apiKey = process.env.CMF_API_KEY?.trim();

await createServer({ fallback: apiKey ? cmfSource({ apiKey }) : undefined }).connect(
  new StdioServerTransport(),
);
