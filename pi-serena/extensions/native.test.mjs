import assert from 'node:assert/strict';
import { SerenaWorkerClient } from './worker.ts';

// Use an owned TypeScript/LSP fixture with proof.ts defining nativeBridgeProof.
const project = process.argv[2];
assert.ok(project, 'Pass the prepared native fixture project path');
process.env.SERENA_BRIDGE_WEB_DASHBOARD = '0';
process.env.SERENA_BRIDGE_OPEN_DASHBOARD = '0';
process.env.SERENA_LANGUAGE_BACKEND = '__pi_serena_missing_backend__';
const client = new SerenaWorkerClient();
try {
  const invalid = await client.request({ action: 'status', project, context: 'ide', includeAgent: true }, 10_000);
  assert.equal(invalid.ok, false, 'unknown backends must not silently fall back');
  await client.stop();
  process.env.SERENA_LANGUAGE_BACKEND = 'LSP';
  const status = await client.request({ action: 'status', project, context: 'ide', includeAgent: true }, 30_000);
  assert.equal(status.ok, true, status.error);
  assert.equal(status.languageBackend, 'LSP');
  assert.equal(status.dashboardUrl, null);
  assert.ok(status.activeTools.includes('find_symbol'), 'classic named tools must be active');
  const result = await client.request({
    action: 'call', project, context: 'ide', tool: 'find_symbol',
    params: { name_path_pattern: 'nativeBridgeProof', relative_path: 'proof.ts', include_body: false },
  }, 50_000);
  assert.equal(result.ok, true, result.error);
  const symbols = typeof result.result === 'string' ? JSON.parse(result.result) : result.result;
  assert.ok(Array.isArray(symbols) && symbols.some(s => s.name_path === 'nativeBridgeProof'), 'real symbol definition must be returned');
  console.log(JSON.stringify({ backendVersion: status.version, languageBackend: status.languageBackend, invalidBackendRejected: true, findSymbol: true }));
} finally {
  await client.stop();
}
