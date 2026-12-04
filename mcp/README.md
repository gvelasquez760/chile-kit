<div align="center">

<img src="https://gvelasquez760.github.io/chile-kit/logo.svg" alt="chile-kit logo" width="96" height="96">

# chile-kit-mcp

**MCP server with Chilean stuff for AI agents: validate RUT, format CLP, IVA, regions and communes, banks, live UF/UTM/dólar and Santiago dates.**

[![npm version](https://img.shields.io/npm/v/@gvelasquez760/chile-kit-mcp)](https://www.npmjs.com/package/@gvelasquez760/chile-kit-mcp)
[![CI](https://github.com/gvelasquez760/chile-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/gvelasquez760/chile-kit/actions/workflows/ci.yml)
[![coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/gvelasquez760/chile-kit/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/gvelasquez760/chile-kit/blob/main/LICENSE)

[Docs](https://gvelasquez760.github.io/chile-kit/mcp/) · [chile-kit](https://github.com/gvelasquez760/chile-kit) · [llms.txt](https://gvelasquez760.github.io/chile-kit/llms.txt)

</div>

A stdio [Model Context Protocol](https://modelcontextprotocol.io) server built on the official SDK and on [chile-kit](https://github.com/gvelasquez760/chile-kit). No API keys, no configuration.

## Setup

**Claude Code**

```sh
claude mcp add chile-kit -- npx -y @gvelasquez760/chile-kit-mcp
```

**Claude Desktop** (`claude_desktop_config.json`), **Cursor** (`.cursor/mcp.json` or `~/.cursor/mcp.json`) and most other MCP clients

```json
{
  "mcpServers": {
    "chile-kit": {
      "command": "npx",
      "args": ["-y", "@gvelasquez760/chile-kit-mcp"]
    }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "chile-kit": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@gvelasquez760/chile-kit-mcp"]
    }
  }
}
```

Requires Node 22.12 or newer.

## Tools

| Tool                | Input                                            | Output                                   |
| ------------------- | ------------------------------------------------ | ---------------------------------------- |
| `validate_rut`      | `rut`                                            | `{ valid, normalized, formatted }`       |
| `format_rut`        | `rut`                                            | `{ formatted, normalized, valid }`       |
| `format_clp`        | `amount`                                         | `{ formatted }`, e.g. `"$1.234.567"`     |
| `normalize_phone`   | `phone`                                          | `{ valid, e164, display }`               |
| `whatsapp_link`     | `phone`, `text?`                                 | `{ url }`                                |
| `search_communes`   | `query`, `region?`, `limit?` (default 10)        | communes with CUT code, slug and region  |
| `get_region`        | `region` (code, id, ISO, name or a commune name) | region with provinces and communes       |
| `list_banks`        | none                                             | `{ banks, accountTypes }` with CMF codes |
| `iva_from_net`      | `net`, `rate?`                                   | `{ net, iva, gross }`                    |
| `iva_from_gross`    | `gross`, `rate?`                                 | `{ net, iva, gross }`                    |
| `get_indicators`    | `codes?` (`uf`, `utm`, `dolar`, `euro`), `date?` | live values in pesos from mindicador.cl  |
| `format_date_chile` | `date?`, `style?`                                | date and time in America/Santiago        |

Inputs are validated with zod. A failed live lookup comes back as a tool error with the reason, so the agent can retry or explain.

## Use it as a library

```ts
import { createServer } from "@gvelasquez760/chile-kit-mcp";

const server = createServer(); // an McpServer: connect it to any transport
```

## Support

chile-kit is free and MIT-licensed. If it saves you time, you can support its maintenance on [Ko-fi](https://ko-fi.com/gvelasquez760).

## License

[MIT](https://github.com/gvelasquez760/chile-kit/blob/main/LICENSE) © Gary Velásquez
