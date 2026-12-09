# Runs the published chile-kit MCP server over stdio (used by Glama to build and inspect it).
FROM node:26-slim

ARG CHILE_KIT_MCP_VERSION=1.1.1
RUN npm install --global --omit=dev "chile-kit-mcp@${CHILE_KIT_MCP_VERSION}" \
  && npm cache clean --force

USER node
ENTRYPOINT ["chile-kit-mcp"]
