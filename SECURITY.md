# Security policy

## Supported versions

| Package                            | Supported |
| ---------------------------------- | --------- |
| `@gvelasquez760/chile-kit` 1.x     | Yes       |
| `@gvelasquez760/chile-kit-mcp` 1.x | Yes       |

## Reporting a vulnerability

Please do not open a public issue. Report it privately through GitHub:
[Report a vulnerability](https://github.com/gvelasquez760/chile-kit/security/advisories/new)
(the repository's **Security** tab, then **Report a vulnerability**).

Include the affected package and version, a description of the issue and, if possible, a minimal reproduction.
You can expect an acknowledgement within 7 days. Once a fix is ready, it is released and the advisory is
published with credit to the reporter, unless you prefer to stay anonymous.

## Scope

chile-kit has no runtime dependencies and makes one kind of network request: `/indicators` (and the MCP
`get_indicators` tool) call `https://mindicador.cl/api` and, only when you configure `cmfSource` (or set
`CMF_API_KEY` for the MCP server), `https://api.cmfchile.cl`. The CMF key is sent in the query string, as
that API requires, and is masked in error messages; chile-kit never stores or logs it. Validation functions such as `isValidRut` check
syntax only and must not be relied on as proof of identity.
