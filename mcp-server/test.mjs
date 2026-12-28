import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { PROMPTS, RESOURCES, TOOLS, createHttpServer, handleRpcMessage } from './index.mjs';

const serverPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.mjs');

test('initialize, tools/list, prompts/list, and resources/list expose all 17 Grade-A tools', async () => {
  const init = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2025-03-26', clientInfo: { name: 'test', version: '1.0' } },
  });
  assert.equal(init.result.serverInfo.name, 'poetsc-market-intelligence-mcp');
  assert.equal(init.result.serverInfo.version, '2.0.0');
  assert.equal(init.result.protocolVersion, '2025-03-26');
  assert.ok(init.result.capabilities.tools);
  assert.ok(init.result.capabilities.prompts);
  assert.ok(init.result.capabilities.resources);

  const list = await handleRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(list.result.tools.length, 17);
  assert.equal(list.result.tools.length, TOOLS.length);
  const seen = new Set();
  for (const t of list.result.tools) {
    assert.ok(!seen.has(t.name), `duplicate tool ${t.name}`);
    seen.add(t.name);
    assert.match(t.name, /^[a-z]+(_[a-z]+)+$/);
    assert.ok(t.description.length >= 120, `short description for ${t.name}`);
    assert.equal(t.inputSchema.type, 'object');
    assert.equal(t.inputSchema.additionalProperties, false);
    assert.ok(Object.keys(t.inputSchema.properties).length >= 3);
    assert.equal(t.annotations.readOnlyHint, true);
    assert.equal(t.annotations.destructiveHint, false);
    assert.equal(t.annotations.idempotentHint, true);
    assert.equal(t.annotations.openWorldHint, true);
    assert.ok(t.annotations.title);
  }

  const promptsList = await handleRpcMessage({ jsonrpc: '2.0', id: 3, method: 'prompts/list' });
  assert.equal(promptsList.result.prompts.length, PROMPTS.length);
  const promptGet = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 4,
    method: 'prompts/get',
    params: { name: 'company_due_diligence', arguments: { companyName: 'Stripe' } },
  });
  assert.match(promptGet.result.messages[0].content.text, /resolve_company_domain/);
  assert.match(promptGet.result.messages[0].content.text, /Stripe/);

  const resList = await handleRpcMessage({ jsonrpc: '2.0', id: 5, method: 'resources/list' });
  assert.equal(resList.result.resources.length, RESOURCES.length);
  const resRead = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 6,
    method: 'resources/read',
    params: { uri: 'poetsc://catalog' },
  });
  const catalog = JSON.parse(resRead.result.contents[0].text);
  assert.equal(catalog.toolCount, 17);
});

test('tools/call without APIFY_TOKEN returns helpful non-crashing error and supports legacy aliases', async () => {
  const res = await handleRpcMessage(
    { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'get_tennis_matches', arguments: { mode: 'rankings' } } },
    { token: '' },
  );
  assert.equal(res.result.isError, true);
  assert.match(res.result.content[0].text, /APIFY_TOKEN/);
  assert.match(res.result.content[0].text, /apify\.com\/poetsc\/tennis-results/);

  const legacy = await handleRpcMessage(
    { jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'get_options_greeks_gex', arguments: { tickers: ['NVDA'] } } },
    { token: '' },
  );
  assert.equal(legacy.result.isError, true);
  assert.match(legacy.result.content[0].text, /yahoo-finance-options-api/);
});

test('tools/call forwards exact JSON payload to Standby endpoint with Bearer auth', async () => {
  let capturedUrl = '';
  let capturedInit = null;
  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedInit = init;
    return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, items: [{ ticker: 'NVDA', netGex: 1200 }] }) };
  };
  const res = await handleRpcMessage(
    {
      jsonrpc: '2.0',
      id: 9,
      method: 'tools/call',
      params: { name: 'get_options_analytics', arguments: { tickers: ['NVDA'], mode: 'options', maxItems: 10 } },
    },
    { token: 'test-token-123', fetchImpl: mockFetch, transport: 'standby' },
  );
  assert.equal(capturedUrl, 'https://poetsc--yahoo-finance-options-api.apify.actor/');
  assert.equal(capturedInit.headers.Authorization, 'Bearer test-token-123');
  assert.deepEqual(JSON.parse(capturedInit.body), { tickers: ['NVDA'], mode: 'options', maxItems: 10 });
  assert.equal(res.result.isError, undefined);
  assert.match(res.result.content[0].text, /NVDA/);
});

test('Streamable HTTP transport handles GET /health, POST initialize, notifications, and tools/call with Bearer header', async () => {
  let seenAuth = '';
  const server = createHttpServer({
    fetchImpl: async (_url, init) => {
      seenAuth = init.headers.Authorization;
      return { ok: true, status: 200, text: async () => JSON.stringify({ count: 1, items: [{ ok: true }] }) };
    },
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const health = await fetch(`${base}/health`).then((r) => r.json());
    assert.equal(health.ok, true);
    assert.equal(health.tools, 17);

    const card = await fetch(`${base}/.well-known/mcp.json`).then((r) => r.json());
    assert.equal(card.registryName, 'io.github.poetsc/quant-hiring-seo-mcp');
    assert.equal(card.transport.endpoint, 'https://textpurify.com/mcp');
    assert.equal(card.tools.length, 17);

    const notif = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    });
    assert.equal(notif.status, 202);

    const listRes = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 10, method: 'tools/list' }),
    }).then((r) => r.json());
    assert.equal(listRes.result.tools.length, 17);

    const callRes = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer user-live-token' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 11,
        method: 'tools/call',
        params: { name: 'resolve_company_domain', arguments: { companies: ['Stripe'] } },
      }),
    }).then((r) => r.json());
    assert.equal(seenAuth, 'Bearer user-live-token');
    assert.equal(callRes.result.isError, undefined);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('stdio child process completes MCP initialize + tools/list end-to-end', async () => {
  const child = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'pipe'] });
  const responses = [];
  let buffer = '';

  const done = new Promise((resolve, reject) => {
    child.stdout.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (line.trim()) responses.push(JSON.parse(line));
      }
      if (responses.length >= 2) resolve();
    });
    child.on('error', reject);
    setTimeout(() => reject(new Error('MCP stdio timeout')), 5000);
  });

  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } }) + '\n');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) + '\n');
  await done;
  child.kill();

  assert.equal(responses[0].id, 1);
  assert.equal(responses[1].id, 2);
  assert.equal(responses[1].result.tools.length, 17);
});
