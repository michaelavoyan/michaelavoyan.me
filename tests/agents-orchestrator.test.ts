import {describe, expect, it} from 'vitest';
import {
  currentGitScope,
  normalizeScope,
  requireOrchestratorCaller,
} from '../.opencode/plugins/agents-orchestrator/runtime.js';
import {
  buildInitialReviewPrompt,
  normalizePrUrl,
  parsePrUrl,
  registerPrReviewWorkflow,
  type OrchestratorContext,
  type OrchestratorTool,
} from '../.opencode/plugins/agents-orchestrator/workflows/pr-review.js';
import {registerProductionTestWorkflow} from '../.opencode/plugins/agents-orchestrator/workflows/production-test.js';

function fakeContext(): {ctx: OrchestratorContext; tools: Map<string, OrchestratorTool>} {
  const tools = new Map<string, OrchestratorTool>();
  const store = new Map<string, unknown>();
  const ctx: OrchestratorContext = {
    location: {directory: '/tmp/michaelavoyan-me'},
    storage: {
      get: (key) => Promise.resolve(store.get(key) ?? null),
      set: (key, value) => {
        store.set(key, value);
        return Promise.resolve();
      },
      remove: (key) => {
        store.delete(key);
        return Promise.resolve();
      },
    },
    tool: {
      transform: (fn) => {
        fn({
          add: (definition) => {
            tools.set(definition.name, definition);
          },
        });
      },
    },
    session: {
      create: () => Promise.resolve({id: 'child-session'}),
      prompt: () => Promise.resolve(),
      remove: () => Promise.resolve(),
    },
  };
  return {ctx, tools};
}

describe('orchestrator runtime guards', () => {
  it('allows only the primary build session to start or continue runs', () => {
    expect(() => {
      requireOrchestratorCaller({agent: 'build'});
    }).not.toThrow();
    for (const context of [
      undefined,
      {},
      {agent: ''},
      {agent: 'developer'},
      {agent: 'code-reviewer'},
      {agent: 'code-reviewer '},
    ]) {
      expect(() => {
        requireOrchestratorCaller(context);
      }).toThrow(/not allowed/);
    }
  });

  it('normalizes scopes and validates PR URLs', () => {
    expect(normalizeScope('  main  ')).toBe('main');
    expect(normalizeScope('current', 'agent-workflows')).toBe('agent-workflows');
    expect(normalizeScope(undefined)).toBe('current');
    expect(parsePrUrl('https://github.com/michaelavoyan/michaelavoyan.me/pull/12')).toBe(
      'https://github.com/michaelavoyan/michaelavoyan.me/pull/12',
    );
    expect(parsePrUrl('no link here')).toBeNull();
    expect(normalizePrUrl('https://github.com/michaelavoyan/michaelavoyan.me/pull/4')).toBe(
      'https://github.com/michaelavoyan/michaelavoyan.me/pull/4',
    );
    expect(normalizePrUrl('https://example.com/pull/4')).toBeNull();
  });

  it('reads the current branch or detached sha as scope', async () => {
    const scope = await currentGitScope(process.cwd());
    expect(scope.length).toBeGreaterThan(0);
    expect(scope).not.toMatch(/\s/);
  });
});

describe('pr-review workflow registration', () => {
  it('registers open_pr and request_pr_review and rejects non-build callers', async () => {
    const {ctx, tools} = fakeContext();
    await registerPrReviewWorkflow(ctx);

    expect([...tools.keys()]).toEqual(['open_pr', 'request_pr_review']);
    const openPr = tools.get('open_pr');
    const requestReview = tools.get('request_pr_review');
    expect(openPr).toBeDefined();
    expect(requestReview).toBeDefined();

    await expect(
      openPr?.execute({title: 't', body: 'b', task: 'do it'}, {agent: 'developer'}),
    ).rejects.toThrow(/not allowed/);
    await expect(
      requestReview?.execute(
        {url: 'https://github.com/michaelavoyan/michaelavoyan.me/pull/1'},
        {agent: 'code-reviewer'},
      ),
    ).rejects.toThrow(/not allowed/);
  });

  it('builds a review prompt that carries the task and asks for an evidence verdict', () => {
    const prompt = buildInitialReviewPrompt({
      number: 7,
      url: 'https://github.com/michaelavoyan/michaelavoyan.me/pull/7',
      title: 'Test PR',
      branch: 'feature',
      base: 'main',
      task: 'Add a feature and prove it with tests',
    });
    expect(prompt).toContain('Test PR');
    expect(prompt).toContain('Add a feature and prove it with tests');
    expect(prompt).toContain('APPROVE, REQUEST_CHANGES, or NEEDS_INFO');
    expect(prompt).toContain('read-only');
  });
});

describe('production-test workflow registration', () => {
  it('registers production_test with a build-only guard', async () => {
    const {ctx, tools} = fakeContext();
    await registerProductionTestWorkflow(ctx);
    expect([...tools.keys()]).toEqual(['production_test']);
    const tool = tools.get('production_test');
    await expect(tool?.execute({}, {agent: 'developer'})).rejects.toThrow(/not allowed/);
  });
});
