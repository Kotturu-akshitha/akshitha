import type { CareerOSState, SkillGapItem, SkillMilestone, StudyLog, ProofProject } from '../types';

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return formatLocalDate(d);
}

function isoDaysAgo(n: number, hour = 19): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 30, 0, 0);
  return d.toISOString();
}

export const ROLE_OPTIONS = [
  'Full-Stack AI Engineer',
  'Full-Stack Developer',
  'Data Analyst',
  'Product Manager',
  'ML Systems Engineer',
];

export const SEED_SKILLS: SkillMilestone[] = [
  {
    id: 'skill-ts-react',
    order: 1,
    title: 'TypeScript & Concurrent React',
    category: 'Frontend Systems',
    description:
      'Strict TypeScript modeling, React 19 state boundaries, streaming UI rendering, and accessible keyboard-first interfaces.',
    status: 'mastered',
    estimatedHours: 18,
    loggedHours: 18.5,
    subModules: [
      { id: 'sm-1-1', title: 'Discriminated unions & generic inference', estimatedHours: 4, completed: true },
      { id: 'sm-1-2', title: 'Async state, AbortController & optimistic UI', estimatedHours: 5, completed: true },
      { id: 'sm-1-3', title: 'Accessible focus management & keyboard shortcuts', estimatedHours: 4, completed: true },
      { id: 'sm-1-4', title: 'Incremental streaming text & token buffers', estimatedHours: 5, completed: true },
    ],
    resources: [
      { id: 'res-1-1', title: 'TypeScript Handbook: Narrowing', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html', type: 'Docs' },
      { id: 'res-1-2', title: 'React Docs: Synchronizing with Effects', url: 'https://react.dev/learn/synchronizing-with-effects', type: 'Docs' },
    ],
  },
  {
    id: 'skill-node-db',
    order: 2,
    title: 'Node.js APIs & Relational Data',
    category: 'Backend Architecture',
    description:
      'Express service boundaries, input validation, Postgres indexing, rate limiting, and resilient error contracts.',
    status: 'mastered',
    estimatedHours: 22,
    loggedHours: 21.0,
    subModules: [
      { id: 'sm-2-1', title: 'REST contracts, schema validation & middleware', estimatedHours: 5, completed: true },
      { id: 'sm-2-2', title: 'PostgreSQL indexing, transactions & joins', estimatedHours: 6, completed: true },
      { id: 'sm-2-3', title: 'Token-bucket rate limiting & idempotency keys', estimatedHours: 5, completed: true },
      { id: 'sm-2-4', title: 'Server-Sent Events (SSE) & stream backpressure', estimatedHours: 6, completed: true },
    ],
    resources: [
      { id: 'res-2-1', title: 'PostgreSQL Indexing Guide', url: 'https://www.postgresql.org/docs/current/indexes.html', type: 'Docs' },
      { id: 'res-2-2', title: 'MDN: Using Server-Sent Events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events', type: 'Guide' },
    ],
  },
  {
    id: 'skill-llm-structured',
    order: 3,
    title: 'LLM APIs, Structured Outputs & Streaming',
    category: 'AI Engineering',
    description:
      'Deterministic JSON schema enforcement, function calling loops, prompt versioning, and low-latency streaming UX.',
    status: 'in_progress',
    estimatedHours: 24,
    loggedHours: 14.5,
    subModules: [
      { id: 'sm-3-1', title: 'System instructions & strict JSON responseSchema', estimatedHours: 5, completed: true },
      { id: 'sm-3-2', title: 'Streaming SSE tokens from Express to React', estimatedHours: 6, completed: true },
      { id: 'sm-3-3', title: 'Multi-step function calling & tool error recovery', estimatedHours: 7, completed: false },
      { id: 'sm-3-4', title: 'Token budgeting, caching & retry backoff', estimatedHours: 6, completed: false },
    ],
    resources: [
      { id: 'res-3-1', title: 'Google AI: Structured Outputs Guide', url: 'https://ai.google.dev/gemini-api/docs/structured-output', type: 'Docs' },
      { id: 'res-3-2', title: 'Google AI: Function Calling', url: 'https://ai.google.dev/gemini-api/docs/function-calling', type: 'Docs' },
    ],
  },
  {
    id: 'skill-rag-vectors',
    order: 4,
    title: 'Vector Search & Production RAG',
    category: 'Retrieval Systems',
    description:
      'Document chunking strategies, pgvector hybrid search (BM25 + dense embeddings), reranking, and citation grounding.',
    status: 'in_progress',
    estimatedHours: 26,
    loggedHours: 7.5,
    subModules: [
      { id: 'sm-4-1', title: 'Semantic chunking & metadata filtering', estimatedHours: 6, completed: true },
      { id: 'sm-4-2', title: 'pgvector HNSW indexes & cosine similarity', estimatedHours: 6, completed: false },
      { id: 'sm-4-3', title: 'Hybrid keyword + vector Reciprocal Rank Fusion', estimatedHours: 8, completed: false },
      { id: 'sm-4-4', title: 'Inline citation verification & hallucination checks', estimatedHours: 6, completed: false },
    ],
    resources: [
      { id: 'res-4-1', title: 'pgvector Documentation', url: 'https://github.com/pgvector/pgvector', type: 'Docs' },
      { id: 'res-4-2', title: 'Google AI: Embeddings Guide', url: 'https://ai.google.dev/gemini-api/docs/embeddings', type: 'Docs' },
    ],
  },
  {
    id: 'skill-agents-evals',
    order: 5,
    title: 'Agentic Workflows & Evaluation Harnesses',
    category: 'Quality & Agents',
    description:
      'Building golden datasets, LLM-as-judge rubrics, latency/cost regression gates, and bounded tool-use loops.',
    status: 'not_started',
    estimatedHours: 22,
    loggedHours: 0,
    subModules: [
      { id: 'sm-5-1', title: 'Golden test sets & deterministic assertions', estimatedHours: 5, completed: false },
      { id: 'sm-5-2', title: 'Calibrated LLM-as-judge scoring rubrics', estimatedHours: 6, completed: false },
      { id: 'sm-5-3', title: 'Bounded agent state machines & human-in-the-loop', estimatedHours: 6, completed: false },
      { id: 'sm-5-4', title: 'CI prompt regression runner', estimatedHours: 5, completed: false },
    ],
    resources: [
      { id: 'res-5-1', title: 'Anthropic: Building Effective Agents', url: 'https://www.anthropic.com/research/building-effective-agents', type: 'Paper' },
      { id: 'res-5-2', title: 'OpenAI Evals Methodology', url: 'https://platform.openai.com/docs/guides/evals', type: 'Guide' },
    ],
  },
  {
    id: 'skill-prod-obs',
    order: 6,
    title: 'Deployment, Caching & AI Observability',
    category: 'Infrastructure',
    description:
      'Dockerized Cloud Run deployments, semantic prompt caching, structured trace spans, and cost/latency alerting.',
    status: 'not_started',
    estimatedHours: 18,
    loggedHours: 0,
    subModules: [
      { id: 'sm-6-1', title: 'Multi-stage Docker builds & health probes', estimatedHours: 4, completed: false },
      { id: 'sm-6-2', title: 'OpenTelemetry tracing for LLM spans', estimatedHours: 5, completed: false },
      { id: 'sm-6-3', title: 'Redis semantic caching & fallback routing', estimatedHours: 5, completed: false },
      { id: 'sm-6-4', title: 'Load testing streaming endpoints', estimatedHours: 4, completed: false },
    ],
    resources: [
      { id: 'res-6-1', title: 'Cloud Run Node.js Deployment', url: 'https://cloud.google.com/run/docs/quickstarts/build-and-deploy/deploy-nodejs-service', type: 'Docs' },
      { id: 'res-6-2', title: 'OpenTelemetry JS Getting Started', url: 'https://opentelemetry.io/docs/languages/js/getting-started/', type: 'Docs' },
    ],
  },
];

export const SEED_PROJECTS: ProofProject[] = [
  {
    id: 'proj-stream-ui',
    skillId: 'skill-ts-react',
    skillTitle: 'TypeScript & Concurrent React',
    title: 'Streaming Markdown Workspace UI',
    description:
      'Keyboard-first split-pane note editor with incremental SSE token buffering, syntax-highlighted code blocks, and zero-layout-shift rendering.',
    status: 'shipped',
    githubUrl: 'https://github.com/akshitha-dev/streaming-markdown-ui',
    liveDemoUrl: 'https://stream-notes-demo.vercel.app',
    deliverables: [
      { id: 'del-1-1', label: 'AbortController cleanup on rapid query switching', done: true },
      { id: 'del-1-2', label: 'Command palette with keyboard navigation', done: true },
      { id: 'del-1-3', label: 'Unit tests for incremental token parser', done: true },
    ],
    architectureNotes:
      'Batched token updates via requestAnimationFrame to keep 60fps scroll performance during 120 tok/s streams.',
    updatedAt: isoDaysAgo(14),
  },
  {
    id: 'proj-webhook-api',
    skillId: 'skill-node-db',
    skillTitle: 'Node.js APIs & Relational Data',
    title: 'Rate-Limited Webhook & Ledger API',
    description:
      'Idempotent Express + PostgreSQL ingestion service with sliding-window rate limits, dead-letter retries, and signature verification.',
    status: 'shipped',
    githubUrl: 'https://github.com/akshitha-dev/idempotent-webhook-ledger',
    liveDemoUrl: 'https://webhook-ledger.fly.dev',
    deliverables: [
      { id: 'del-2-1', label: 'HMAC SHA-256 signature verification middleware', done: true },
      { id: 'del-2-2', label: 'Composite index on (tenant_id, idempotency_key)', done: true },
      { id: 'del-2-3', label: 'Exponential backoff retry worker', done: true },
    ],
    architectureNotes:
      'Enforced serializable transaction guard for ledger writes; p99 latency under 18ms at 300 req/s.',
    updatedAt: isoDaysAgo(8),
  },
  {
    id: 'proj-study-synth',
    skillId: 'skill-llm-structured',
    skillTitle: 'LLM APIs, Structured Outputs & Streaming',
    title: 'Schema-Validated AI Study Synthesizer',
    description:
      'Turns raw lecture transcripts into typed study flashcards, prerequisite graphs, and tool-executed practice quizzes.',
    status: 'building',
    githubUrl: 'https://github.com/akshitha-dev/study-synthesizer',
    liveDemoUrl: '',
    deliverables: [
      { id: 'del-3-1', label: 'Strict JSON responseSchema extraction endpoint', done: true },
      { id: 'del-3-2', label: 'Streaming SSE progress events to client', done: true },
      { id: 'del-3-3', label: 'Tool-calling retry loop for malformed arguments', done: false },
    ],
    architectureNotes:
      'Currently wiring bounded retry middleware when tool calls return schema mismatches.',
    updatedAt: isoDaysAgo(1),
  },
  {
    id: 'proj-rag-copilot',
    skillId: 'skill-rag-vectors',
    skillTitle: 'Vector Search & Production RAG',
    title: 'Hybrid Semantic Docs Copilot',
    description:
      'Local-first engineering documentation assistant combining PostgreSQL full-text search with pgvector HNSW retrieval and inline source citations.',
    status: 'building',
    githubUrl: 'https://github.com/akshitha-dev/hybrid-docs-rag',
    liveDemoUrl: '',
    deliverables: [
      { id: 'del-4-1', label: 'AST-aware markdown chunker preserving headings', done: true },
      { id: 'del-4-2', label: 'Reciprocal Rank Fusion (BM25 + vector)', done: false },
      { id: 'del-4-3', label: 'Grounded citation click-through highlight', done: false },
    ],
    architectureNotes:
      'Markdown header splitter improved recall on API reference queries compared to fixed 500-token windows.',
    updatedAt: isoDaysAgo(2),
  },
  {
    id: 'proj-eval-harness',
    skillId: 'skill-agents-evals',
    skillTitle: 'Agentic Workflows & Evaluation Harnesses',
    title: 'Automated Prompt Regression Suite',
    description:
      'CLI + dashboard runner evaluating 50 golden test cases across latency, JSON validity, and rubric accuracy before deploying prompt changes.',
    status: 'not_started',
    githubUrl: '',
    liveDemoUrl: '',
    deliverables: [
      { id: 'del-5-1', label: '50-case JSONL golden dataset with expected traits', done: false },
      { id: 'del-5-2', label: 'Pairwise judge rubric with variance tracking', done: false },
      { id: 'del-5-3', label: 'GitHub Action PR diff summary comment', done: false },
    ],
    architectureNotes: '',
    updatedAt: isoDaysAgo(10),
  },
  {
    id: 'proj-obs-gateway',
    skillId: 'skill-prod-obs',
    skillTitle: 'Deployment, Caching & AI Observability',
    title: 'Edge-Cached Telemetry Gateway',
    description:
      'Production LLM proxy with OpenTelemetry span export, semantic cache hit metrics, and automatic fallback routing on 429/503.',
    status: 'not_started',
    githubUrl: '',
    liveDemoUrl: '',
    deliverables: [
      { id: 'del-6-1', label: 'Structured span logging (tokens, ttft, cost)', done: false },
      { id: 'del-6-2', label: 'Redis semantic similarity cache', done: false },
      { id: 'del-6-3', label: 'Containerized Cloud Run deployment', done: false },
    ],
    architectureNotes: '',
    updatedAt: isoDaysAgo(12),
  },
];

export const SEED_LOGS: StudyLog[] = [
  {
    id: 'log-1',
    date: daysAgo(0),
    timestamp: isoDaysAgo(0, 10),
    skillId: 'skill-llm-structured',
    skillTitle: 'LLM APIs, Structured Outputs & Streaming',
    subModuleTitle: 'Multi-step function calling & tool error recovery',
    durationMinutes: 50,
    mode: 'Deep Work',
    reflection:
      'Built a deterministic tool dispatcher that catches invalid argument types and feeds structured validation feedback back to the model in 1 retry turn.',
    confidence: 4,
  },
  {
    id: 'log-2',
    date: daysAgo(1),
    timestamp: isoDaysAgo(1, 20),
    skillId: 'skill-rag-vectors',
    skillTitle: 'Vector Search & Production RAG',
    subModuleTitle: 'pgvector HNSW indexes & cosine similarity',
    durationMinutes: 45,
    mode: 'Deep Work',
    reflection:
      'Tested HNSW m=16, ef_construction=64 on 12k doc chunks. Query p95 dropped from 48ms to 6ms, though filtered WHERE clauses need partial indexes.',
    confidence: 3,
  },
  {
    id: 'log-3',
    date: daysAgo(2),
    timestamp: isoDaysAgo(2, 19),
    skillId: 'skill-llm-structured',
    skillTitle: 'LLM APIs, Structured Outputs & Streaming',
    subModuleTitle: 'Streaming SSE tokens from Express to React',
    durationMinutes: 60,
    mode: 'Deep Work',
    reflection:
      'Wired Express SSE flush headers with ReadableStream reader on React. Learned why X-Accel-Buffering: no matters behind reverse proxies.',
    confidence: 5,
  },
  {
    id: 'log-4',
    date: daysAgo(3),
    timestamp: isoDaysAgo(3, 18),
    skillId: 'skill-rag-vectors',
    skillTitle: 'Vector Search & Production RAG',
    subModuleTitle: 'Semantic chunking & metadata filtering',
    durationMinutes: 50,
    mode: 'Pomodoro',
    reflection:
      'Wrote an AST-aware markdown splitter that keeps H2/H3 parent breadcrumbs attached to each chunk metadata object.',
    confidence: 4,
  },
  {
    id: 'log-5',
    date: daysAgo(4),
    timestamp: isoDaysAgo(4, 21),
    skillId: 'skill-llm-structured',
    skillTitle: 'LLM APIs, Structured Outputs & Streaming',
    subModuleTitle: 'System instructions & strict JSON responseSchema',
    durationMinutes: 40,
    mode: 'Pomodoro',
    reflection:
      'Compared loose prompt JSON instructions vs strict responseSchema enums. Schema enforcement eliminated post-parse key drift.',
    confidence: 5,
  },
  {
    id: 'log-6',
    date: daysAgo(5),
    timestamp: isoDaysAgo(5, 17),
    skillId: 'skill-node-db',
    skillTitle: 'Node.js APIs & Relational Data',
    subModuleTitle: 'Token-bucket rate limiting & idempotency keys',
    durationMinutes: 75,
    mode: 'Deep Work',
    reflection:
      'Finished the idempotent webhook project tests and deployed to Fly. Verified duplicate webhook replay returns cached 200 payload.',
    confidence: 5,
  },
  {
    id: 'log-7',
    date: daysAgo(7),
    timestamp: isoDaysAgo(7, 19),
    skillId: 'skill-node-db',
    skillTitle: 'Node.js APIs & Relational Data',
    subModuleTitle: 'PostgreSQL indexing, transactions & joins',
    durationMinutes: 65,
    mode: 'Deep Work',
    reflection:
      'Ran EXPLAIN ANALYZE on composite index ordering; putting high-cardinality tenant_id first avoided sequential scans.',
    confidence: 4,
  },
  {
    id: 'log-8',
    date: daysAgo(8),
    timestamp: isoDaysAgo(8, 16),
    skillId: 'skill-llm-structured',
    skillTitle: 'LLM APIs, Structured Outputs & Streaming',
    subModuleTitle: 'Streaming SSE tokens from Express to React',
    durationMinutes: 50,
    mode: 'Pomodoro',
    reflection:
      'Added reconnection backoff and partial chunk buffering when SSE frames split mid-JSON line.',
    confidence: 4,
  },
  {
    id: 'log-9',
    date: daysAgo(10),
    timestamp: isoDaysAgo(10, 20),
    skillId: 'skill-rag-vectors',
    skillTitle: 'Vector Search & Production RAG',
    subModuleTitle: 'Semantic chunking & metadata filtering',
    durationMinutes: 55,
    mode: 'Deep Work',
    reflection:
      'Benchmarked 400 vs 800 token windows; overlapping 60 tokens kept multi-paragraph code examples intact.',
    confidence: 4,
  },
  {
    id: 'log-10',
    date: daysAgo(12),
    timestamp: isoDaysAgo(12, 18),
    skillId: 'skill-ts-react',
    skillTitle: 'TypeScript & Concurrent React',
    subModuleTitle: 'Incremental streaming text & token buffers',
    durationMinutes: 80,
    mode: 'Deep Work',
    reflection:
      'Shipped Streaming Markdown Workspace UI with zero layout jitter and full keyboard navigation.',
    confidence: 5,
  },
  {
    id: 'log-11',
    date: daysAgo(14),
    timestamp: isoDaysAgo(14, 15),
    skillId: 'skill-ts-react',
    skillTitle: 'TypeScript & Concurrent React',
    subModuleTitle: 'Async state, AbortController & optimistic UI',
    durationMinutes: 60,
    mode: 'Pomodoro',
    reflection:
      'Fixed stale closure bug in search-as-you-type stream handler using AbortController signal.',
    confidence: 5,
  },
  {
    id: 'log-12',
    date: daysAgo(16),
    timestamp: isoDaysAgo(16, 20),
    skillId: 'skill-node-db',
    skillTitle: 'Node.js APIs & Relational Data',
    subModuleTitle: 'Server-Sent Events (SSE) & stream backpressure',
    durationMinutes: 70,
    mode: 'Deep Work',
    reflection:
      'Handled res.write drain events properly so slow consumers do not spike server memory.',
    confidence: 4,
  },
  {
    id: 'log-13',
    date: daysAgo(19),
    timestamp: isoDaysAgo(19, 19),
    skillId: 'skill-ts-react',
    skillTitle: 'TypeScript & Concurrent React',
    subModuleTitle: 'Discriminated unions & generic inference',
    durationMinutes: 50,
    mode: 'Pomodoro',
    reflection:
      'Refactored API state reducer to use exhaustive never checks across loading, error, and ready states.',
    confidence: 5,
  },
  {
    id: 'log-14',
    date: daysAgo(22),
    timestamp: isoDaysAgo(22, 18),
    skillId: 'skill-node-db',
    skillTitle: 'Node.js APIs & Relational Data',
    subModuleTitle: 'REST contracts, schema validation & middleware',
    durationMinutes: 55,
    mode: 'Deep Work',
    reflection:
      'Standardized Express error middleware with typed HTTP status codes and clean validation payloads.',
    confidence: 4,
  },
  {
    id: 'log-15',
    date: daysAgo(26),
    timestamp: isoDaysAgo(26, 17),
    skillId: 'skill-ts-react',
    skillTitle: 'TypeScript & Concurrent React',
    subModuleTitle: 'Accessible focus management & keyboard shortcuts',
    durationMinutes: 45,
    mode: 'Pomodoro',
    reflection:
      'Added roving tabindex and Escape restoration for modal drawers.',
    confidence: 4,
  },
  {
    id: 'log-16',
    date: daysAgo(31),
    timestamp: isoDaysAgo(31, 20),
    skillId: 'skill-node-db',
    skillTitle: 'Node.js APIs & Relational Data',
    subModuleTitle: 'PostgreSQL indexing, transactions & joins',
    durationMinutes: 60,
    mode: 'Deep Work',
    reflection:
      'Practiced CTE queries and window functions for time-series analytics.',
    confidence: 4,
  },
];

export const SEED_GAPS: SkillGapItem[] = [
  {
    id: 'gap-1',
    area: 'Tool-Use Error Recovery & Token Budgeting',
    currentBaseline: 'Comfortable with single-turn JSON schema extraction and SSE streaming',
    targetBenchmark: 'Resilient multi-step tool orchestration with bounded retries & cost telemetry',
    priority: 'High',
    gapHours: 10,
    recommendation: 'Complete the Schema-Validated Study Synthesizer retry loop and ship a live demo.',
  },
  {
    id: 'gap-2',
    area: 'Hybrid Retrieval & pgvector Tuning',
    currentBaseline: 'Implemented AST markdown chunking; early HNSW index experiments',
    targetBenchmark: 'Reciprocal Rank Fusion (BM25 + vector) with grounded inline citations',
    priority: 'High',
    gapHours: 18,
    recommendation: 'Pair pgvector HNSW queries with PostgreSQL tsvector full-text ranking this week.',
  },
  {
    id: 'gap-3',
    area: 'LLM Evaluation Harnesses & Regression Gates',
    currentBaseline: 'Manual prompt spot-checking in local dev',
    targetBenchmark: 'Automated 50+ case golden dataset with calibrated rubric scoring in CI',
    priority: 'Medium',
    gapHours: 22,
    recommendation: 'Begin the Prompt Regression Suite right after shipping the RAG Copilot.',
  },
  {
    id: 'gap-4',
    area: 'Production Tracing & Semantic Caching',
    currentBaseline: 'Standard Express console logging',
    targetBenchmark: 'OpenTelemetry LLM span tracing, TTFT budgets, and fallback model routing',
    priority: 'Foundation',
    gapHours: 18,
    recommendation: 'Instrument your RAG service with structured latency and token-cost spans.',
  },
];

export const INITIAL_SEED_STATE: CareerOSState = {
  profile: {
    name: 'Akshitha K.',
    targetRole: 'Full-Stack AI Engineer',
    currentLevel: 'Intermediate',
    timelineMonths: 6,
    weeklyTargetHours: 10,
    backgroundNote: 'Strong React & Express fundamentals; bridging into production RAG, tool orchestration, and LLM evals.',
    onboarded: true,
  },
  gapSummary:
    'You have mastered frontend streaming UIs and relational backend APIs. Closing the gap to Full-Stack AI Engineer now centers on resilient tool-calling, hybrid pgvector retrieval, and automated evaluation harnesses.',
  skillGaps: SEED_GAPS,
  skills: SEED_SKILLS,
  studyLogs: SEED_LOGS,
  projects: SEED_PROJECTS,
  coach: {
    headline: 'Finish Tool Error Recovery & Ship Study Synthesizer Demo',
    rationale:
      'You logged 50m today on multi-step function calling (confidence 4/5) and your Study Synthesizer project only needs the bounded retry loop and a live URL to move from Building to Shipped.',
    nextSkillId: 'skill-llm-structured',
    nextSkillTitle: 'LLM APIs, Structured Outputs & Streaming',
    nextSubModule: 'Multi-step function calling & tool error recovery',
    estimatedMinutes: 50,
    practiceProblem:
      'Write a 3-tool Express dispatcher (searchDocs, createFlashcard, quizUser) that validates tool arguments with Zod/TypeScript guards and returns a structured correction message on invalid payloads.',
    projectMilestone:
      'Check off the final deliverable on "Schema-Validated AI Study Synthesizer" and attach a live deployment URL.',
    readinessInsight:
      '2 of 6 core milestones mastered and 2 of 6 Proof-of-Work projects shipped; 61.5 focused hours logged toward 130h target.',
    generatedAt: isoDaysAgo(0, 11),
  },
};
