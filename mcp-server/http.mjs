#!/usr/bin/env node
import { SERVER_INFO, createHttpServer } from './index.mjs';

const port = Number(process.env.PORT || 3500);
const host = process.env.HOST || '127.0.0.1';
const server = createHttpServer();
server.listen(port, host, () => {
  console.log(`[${SERVER_INFO.name} v${SERVER_INFO.version}] Streamable HTTP MCP listening on http://${host}:${port}/mcp`);
});
