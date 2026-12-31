import {readFileSync} from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {
  AGENT_NAMES,
  COMMON_GIT_SHELL_ALLOWS,
  DEVELOPER_EDIT_ALLOWS,
  DEVELOPER_GIT_SHELL_ALLOWS,
  DEVELOPER_SCRIPT_SHELL_ALLOWS,
  PRODUCTION_SHELL_ALLOWS,
  RELEASE_TAG_SHELL_ALLOWS,
  SECRET_RESOURCES,
  permissionsFor,
  updateAgentFile,
  type AgentName,
} from '../scripts/agent-policy.ts';

const repoRoot = path.resolve(import.meta.dirname, '..');

function allowedShell(agent: AgentName): string[] {
  return permissionsFor(agent)
    .filter((rule) => rule.action === 'shell' && rule.effect === 'allow')
    .map((rule) => rule.resource);
}

function allowedEdits(agent: AgentName): string[] {
  return permissionsFor(agent)
    .filter((rule) => rule.action === 'edit' && rule.effect === 'allow')
    .map((rule) => rule.resource);
}

describe('agent policy', () => {
  it('denies every agent the dangerous defaults', () => {
    for (const agent of AGENT_NAMES) {
      const rules = permissionsFor(agent);
      const exactDenies: readonly [string, string][] = [
        ['edit', '*'],
        ['subagent', '*'],
        ['webfetch', '*'],
        ['websearch', '*'],
        ['shell', '*'],
      ];
      for (const [action, resource] of exactDenies) {
        expect(rules).toContainEqual({action, resource, effect: 'deny'});
      }
    }
  });

  it('gives read-only specialists exactly the git metadata allowlist and no edits', () => {
    const expected: Record<string, string[]> = {
      'code-reviewer': [...COMMON_GIT_SHELL_ALLOWS],
      'security-reviewer': [...COMMON_GIT_SHELL_ALLOWS],
      'docs-reviewer': [...COMMON_GIT_SHELL_ALLOWS],
      'release-auditor': [...COMMON_GIT_SHELL_ALLOWS, ...RELEASE_TAG_SHELL_ALLOWS],
      'production-tester': [...PRODUCTION_SHELL_ALLOWS],
    };
    for (const [agent, shell] of Object.entries(expected)) {
      const name = agent as AgentName;
      expect(allowedEdits(name)).toEqual([]);
      expect(allowedShell(name)).toEqual(shell);
    }
    for (const tagCommand of RELEASE_TAG_SHELL_ALLOWS) {
      expect(tagCommand).not.toMatch(/\s-d\b|--delete|\s-f\b|--force|;/);
    }
    for (const command of PRODUCTION_SHELL_ALLOWS) {
      expect(command).toMatch(
        /^(HEALTH_URL=https:\/\/michaelavoyan-me\.pages\.dev |PRODUCTION_URL=https:\/\/michaelavoyan-me\.pages\.dev )?node \.?\/*scripts\/(health-check|production-smoke)\.ts( --no-browser)?$/,
      );
    }
  });

  it('scopes the developer helper to its exact edit and shell allowlists', () => {
    expect(allowedEdits('developer')).toEqual([...DEVELOPER_EDIT_ALLOWS]);
    expect(allowedEdits('developer')).toContain('tests/**');
    expect(allowedEdits('developer')).not.toContain('package.json');
    expect(allowedEdits('developer')).not.toContain('AGENTS.md');
    expect(allowedEdits('developer')).not.toContain('.github/**');
    expect(allowedShell('developer')).toEqual([
      ...DEVELOPER_GIT_SHELL_ALLOWS,
      ...DEVELOPER_SCRIPT_SHELL_ALLOWS,
    ]);
    expect(allowedShell('developer')).not.toContain('npm run deploy');
    expect(allowedShell('developer')).not.toContain('npm run health');
  });

  it('denies every secret resource for read, grep and glob in every agent', () => {
    for (const agent of AGENT_NAMES) {
      const rules = permissionsFor(agent);
      for (const action of ['read', 'grep', 'glob']) {
        const denied = rules
          .filter((rule) => rule.action === action && rule.effect === 'deny')
          .map((rule) => rule.resource);
        expect(denied).toEqual([...SECRET_RESOURCES]);
      }
    }
    expect(new Set(SECRET_RESOURCES).size).toBe(SECRET_RESOURCES.length);
  });

  it('keeps every .opencode/agents file synced with scripts/agent-policy.ts', () => {
    for (const agent of AGENT_NAMES) {
      const file = path.join(repoRoot, '.opencode', 'agents', `${agent}.md`);
      const text = readFileSync(file, 'utf8');
      const after = updateAgentFile(text, agent);
      expect(after, `${agent}.md permissions drifted`).toBe(text);
    }
  });
});
