declare module '*/agents-orchestrator/runtime.js' {
  export function requireOrchestratorCaller(context: {agent?: string} | undefined): void;
  export function normalizeScope(value: unknown, fallback?: string): string;
  export function currentGitScope(cwd: string, signal?: AbortSignal): Promise<string>;
  export function normalizePrUrl(value: unknown): string | null;
}

declare module '*/agents-orchestrator/workflows/pr-review.js' {
  export interface OrchestratorTool {
    name: string;
    execute: (
      input: Record<string, unknown>,
      context: {agent?: string; sessionID?: string},
    ) => Promise<{content: string}>;
  }

  export interface OrchestratorContext {
    location: {directory: string};
    storage: {
      get(key: string): Promise<unknown>;
      set(key: string, value: unknown): Promise<void>;
      remove(key: string): Promise<void>;
    };
    tool: {
      transform(
        fn: (editor: {add(definition: OrchestratorTool): void}) => void,
      ): Promise<void> | void;
    };
    session: {
      create(input: {parentID?: string; agent: string; title: string}): Promise<{id: string}>;
      prompt(input: {sessionID: string; text: string}): Promise<void>;
      remove(input: {sessionID: string}): Promise<void>;
    };
  }

  export function registerPrReviewWorkflow(ctx: OrchestratorContext): Promise<void>;
  export function parsePrUrl(text: unknown): string | null;
  export function normalizePrUrl(value: unknown): string | null;
  export function buildInitialReviewPrompt(state: Record<string, unknown>, extra?: string): string;
}

declare module '*/agents-orchestrator/workflows/production-test.js' {
  import type {OrchestratorContext} from '*/agents-orchestrator/workflows/pr-review.js';
  export function registerProductionTestWorkflow(ctx: OrchestratorContext): Promise<void>;
}

declare module '*/cloudflare/www-redirect/index.js' {
  const worker: {fetch(request: Request): Promise<Response>};
  export default worker;
}
