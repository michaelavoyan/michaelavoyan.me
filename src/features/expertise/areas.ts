export interface ExpertiseArea {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly bullets: readonly string[];
}

export interface ToolkitGroup {
  readonly term: string;
  readonly items: string;
}

export const EXPERTISE: readonly ExpertiseArea[] = [
  {
    id: 'exp-ai',
    title: 'AI engineering transformation',
    summary:
      'Moving a team from scattered AI experiments to agentic workflows with guardrails, shared conventions and measurable throughput. Adoption that survives contact with production.',
    bullets: [
      'Agentic development workflows and custom agents',
      'Skills, rules and prompt systems for teams',
      'AI-assisted code review and test generation',
      'CI/CD automation and quality guardrails',
      'AI adoption across engineering teams',
    ],
  },
  {
    id: 'exp-mobile',
    title: 'Mobile, frontend and cross-platform architecture',
    summary:
      'Native and shared codebases that stay maintainable after the first release: Kotlin Multiplatform, React Native, Android, iOS, and SDKs other teams can integrate without help.',
    bullets: [
      'Kotlin Multiplatform and shared domain layers',
      'Native Android and iOS architecture',
      'React Native apps and SDKs',
      'React frontend architecture and web SDKs',
      'SDK and API design for external consumers',
      'Performance, offline, streaming and DRM',
      'Legacy modernization and crash reduction',
    ],
  },
  {
    id: 'exp-lead',
    title: 'Engineering leadership and delivery',
    summary:
      'Teams of 2 to 20 engineers, standards that stick, and delivery that holds. Technical strategy, architecture ownership and the release discipline that keeps a roadmap honest.',
    bullets: [
      'Team design for 2–20 engineers',
      'Clean Architecture, SOLID and TDD standards',
      'Team leadership for 2–20 engineers across mobile, frontend and backend',
      'Technical strategy and architecture ownership',
      'Release management and delivery cadence',
      'Cross-functional work with product, QA and stakeholders',
    ],
  },
];

export const TOOLKIT: readonly ToolkitGroup[] = [
  {term: 'Languages', items: 'Kotlin, Java, Swift, Objective-C, JavaScript, TypeScript'},
  {
    term: 'Platforms',
    items: 'Android, iOS, Kotlin Multiplatform, React, React Native, Node.js',
  },
  {
    term: 'AI systems',
    items:
      'Multi-agent orchestration, custom agents and subagents, MCP, RAG, prompt and context engineering, human-in-the-loop review, evaluation and guardrails',
  },
  {
    term: 'AI development tools',
    items: 'Claude Code, OpenCode, GitHub Copilot, Cursor, Codex, Antigravity',
  },
  {term: 'Databases', items: 'MongoDB, MySQL, SQLite, Firestore'},
  {term: 'DevOps and build', items: 'GitHub Actions, Docker, CI/CD, Gradle'},
  {term: 'Management and collaboration', items: 'Jira, Confluence, Azure DevOps'},
];
