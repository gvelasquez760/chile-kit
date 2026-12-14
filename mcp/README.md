<div align="center">

<img src="https://gvelasquez760.github.io/chile-kit/logo.svg" alt="chile-kit logo" width="96" height="96">

# chile-kit-mcp

**MCP server with Chilean stuff for AI agents: validate RUT, format CLP, IVA, regions and communes, banks, live UF/UTM/dólar and Santiago dates.**

[![npm version](https://img.shields.io/npm/v/chile-kit-mcp)](https://www.npmjs.com/package/chile-kit-mcp)
[![npm downloads](https://img.shields.io/npm/dm/chile-kit-mcp)](https://www.npmjs.com/package/chile-kit-mcp)
[![Release](https://github.com/gvelasquez760/chile-kit/actions/workflows/release.yml/badge.svg)](https://github.com/gvelasquez760/chile-kit/actions/workflows/release.yml)
[![coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/gvelasquez760/chile-kit/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/gvelasquez760/chile-kit/blob/main/LICENSE)

[Docs](https://gvelasquez760.github.io/chile-kit/mcp/) · [chile-kit](https://github.com/gvelasquez760/chile-kit) · [llms.txt](https://gvelasquez760.github.io/chile-kit/llms.txt)

</div>

A stdio [Model Context Protocol](https://modelcontextprotocol.io) server built on the official SDK and on [chile-kit](https://github.com/gvelasquez760/chile-kit). No API keys, no configuration.

## Setup

**Claude Code**

```sh
claude mcp add chile-kit -- npx -y chile-kit-mcp
```

On native Windows, wrap `npx` in `cmd /c`: `claude mcp add chile-kit -- cmd /c npx -y chile-kit-mcp`, and in JSON configs use `"command": "cmd", "args": ["/c", "npx", "-y", "chile-kit-mcp"]`.

**Claude Desktop** (`claude_desktop_config.json`), **Cursor** (`.cursor/mcp.json` or `~/.cursor/mcp.json`) and most other MCP clients

```json
{
  "mcpServers": {
    "chile-kit": {
      "command": "npx",
      "args": ["-y", "chile-kit-mcp"]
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
      "args": ["-y", "chile-kit-mcp"]
    }
  }
}
```

Requires Node 22.12 or newer.

## Tools

| Tool                | Input                                                                     | Output                                                                                                     |
| ------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `validate_rut`      | `rut`                                                                     | `{ valid, normalized, formatted }`                                                                         |
| `rut_check_digit`   | `body` (digits, with or without dots)                                     | `{ body, checkDigit, rut }`                                                                                |
| `format_rut`        | `rut`                                                                     | `{ formatted, normalized, valid }`                                                                         |
| `format_clp`        | `amount`                                                                  | `{ formatted }`, e.g. `"$1.234.567"`                                                                       |
| `normalize_phone`   | `phone`                                                                   | `{ valid, e164, display }`                                                                                 |
| `whatsapp_link`     | `phone`, `text?`                                                          | `{ url }`                                                                                                  |
| `search_communes`   | `query`, `region?`, `limit?` (default 10)                                 | `{ communes }` with CUT code, slug and region (unknown region: error)                                      |
| `get_region`        | `region` (code or number, id, ISO, roman numeral, name or a commune name) | region with provinces and communes                                                                         |
| `list_banks`        | none                                                                      | `{ banks, accountTypes }` with CMF codes                                                                   |
| `iva_from_net`      | `net` (within ±`Number.MAX_SAFE_INTEGER`), `rate?`                        | `{ net, iva, gross }`                                                                                      |
| `iva_from_gross`    | `gross` (within ±`Number.MAX_SAFE_INTEGER`), `rate?`                      | `{ net, iva, gross }`                                                                                      |
| `get_indicators`    | `codes?` (`uf`, `utm`, `dolar`, `euro`), `date?`                          | `{ values, errors? }`: live values in pesos from mindicador.cl, plus an error per code that did not answer |
| `format_date_chile` | `date?` (instant or `YYYY-MM-DD`), `style?`                               | date and time in America/Santiago                                                                          |

Inputs are validated with zod and unknown arguments are rejected. Every tool declares an `outputSchema` and returns `structuredContent` plus the same JSON as text. Every tool is annotated read-only; only `get_indicators` touches the network. `get_indicators` returns the values that answered and an `errors` entry per code that did not (no dólar on weekends, for example); it is a tool error only when every code failed.

## Official CMF fallback

`get_indicators` reads [mindicador.cl](https://mindicador.cl), a free community service with no SLA. Set `CMF_API_KEY` (a free key from [api.cmfchile.cl](https://api.cmfchile.cl)) in the server's environment and it falls back to the official CMF API when mindicador fails:

```json
{
  "mcpServers": {
    "chile-kit": {
      "command": "npx",
      "args": ["-y", "chile-kit-mcp"],
      "env": { "CMF_API_KEY": "your-key" }
    }
  }
}
```

The key is only read from the environment; it is never logged or stored.

## Use it as a library

```ts
import { createServer } from "chile-kit-mcp";

const server = createServer(); // an McpServer: connect it to any transport
```

## Support

chile-kit is free and MIT-licensed. If it saves you time, you can support its maintenance on [Ko-fi](https://ko-fi.com/gvelasquez760).

Made by [Gary Velásquez](https://github.com/gvelasquez760).

## License

[MIT](https://github.com/gvelasquez760/chile-kit/blob/main/LICENSE) © Gary Velásquez
