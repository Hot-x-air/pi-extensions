import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

// Execute the actual bridge config function, not a second implementation.
test('the classic-tool bridge selects tools even when the user defaults to REPL', () => {
  const source = readFileSync(new URL('./worker.ts', import.meta.url), 'utf8');
  const body = source.match(/def load_bridge_config\(\) -> SerenaConfig:\n([\s\S]*?)\n\n# ---/)[0];
  const script = `
import os
from enum import Enum
from types import SimpleNamespace
class AgentInterface(Enum):
    TOOLS = 'tools'
    REPL = 'REPL'
class SerenaConfig:
    @staticmethod
    def from_config_file():
        return SimpleNamespace(agent_interface=AgentInterface.REPL)
def env_flag(name, default): return default
${body}
config = load_bridge_config()
assert config.agent_interface == AgentInterface.TOOLS, config.agent_interface
assert config.web_dashboard_open_on_launch is False
print('tools')
`;
  const result = spawnSync(process.env.SERENA_TEST_PYTHON || 'python3', ['-c', script], {
    encoding: 'utf8', timeout: 10000,
    env: { ...process.env, SERENA_LANGUAGE_BACKEND: '' },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'tools');
});
