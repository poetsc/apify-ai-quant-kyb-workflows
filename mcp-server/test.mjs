import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { TOOLS, handleRpcMessage } from './index.mjs';

const serverPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.mjs');

test('initialize and tools/list expose all 8 flagship tools with valid JSON schemas', async () => {
  const init = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2024-11-05', clientInfo: { name: 'test', version: '0.1' } },
  });
  assert.equal(init.result.serverInfo.name, 'poetsc-quant-hiring-seo-mcp');
  assert.equal(init.result.protocolVersion, '2024-11-05');

  const list = await handleRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(list.result.tools.length, 8);
  assert.equal(list.result.tools.length, TOOLS.length);
  for (const t of list.result.tools) {
    assert.ok(t.name && t.description.length > 40);
    assert.equal(t.inputSchema.type, 'object');
    assert.ok(t.inputSchema.properties && Object.keys(t.inputSchema.properties).length >= 3);
  }
});

test('tools/call without APIFY_TOKEN returns helpful non-crashing error', async () => {
  const res = await handleRpcMessage(
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_tennis_results_elo', arguments: { mode: 'rankings' } } },
    { token: '' }
  );
  assert.equal(res.result.isError, true);
  assert.match(res.result.content[0].text, /APIFY_TOKEN/);
  assert.match(res.result.content[0].text, /apify\.com\/poetsc\/tennis-results/);
});

test('tools/call forwards JSON body to Standby endpoint with Bearer auth', async () => {
  let capturedUrl = '';
  let capturedInit = null;
  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedInit = init;
    return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, items: [{ player: 'Sinner J.' }] }) };
  };
  const res = await handleRpcMessage(
    {
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'get_tennis_results_elo', arguments: { mode: 'rankings', maxMatches: 3 } },
    },
    { token: 'test-token-123', fetchImpl: mockFetch, transport: 'standby' }
  );
  assert.equal(capturedUrl, 'https://poetsc--tennis-results.apify.actor/');
  assert.equal(capturedInit.headers.Authorization, 'Bearer test-token-123');
  assert.deepEqual(JSON.parse(capturedInit.body), { mode: 'rankings', maxMatches: 3 });
  assert.equal(res.result.isError, undefined);
  assert.match(res.result.content[0].text, /Sinner/);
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

  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } }) + '\n');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) + '\n');
  await done;
  child.kill();

  assert.equal(responses[0].id, 1);
  assert.equal(responses[1].id, 2);
  assert.equal(responses[1].result.tools.length, 8);
});
